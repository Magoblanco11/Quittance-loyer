import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AddressAutocomplete } from '@/components/AddressAutocomplete';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Building, ArrowRight, ArrowLeft, CheckCircle2, XCircle, Info, 
  Scale, AlertTriangle, FileText, Loader2, MapPin 
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { SEOHead } from '@/components/SEOHead';
import {
  calculerTHResSecondaire,
  estimerEconomieTH,
  type THResSecondairePropertyData,
  type THResSecondaireEligibilite,
  type THResSecondaireResult
} from '@/lib/thResidenceSecondaireCalculations';
import { MINIMUM_OVERPAYMENT_AMOUNT, OVERPAYMENT_BELOW_THRESHOLD_MESSAGE } from '@/lib/contestationThresholds';

type Step = 'informations' | 'situation' | 'resultats';

interface ValidatedAddress {
  address: string;
  postcode: string;
  city: string;
  latitude: number;
  longitude: number;
  manual_address: boolean;
  codeInsee?: string;
}

const THResidenceSecondaire = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('informations');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Données formulaire
  const [address, setAddress] = useState<ValidatedAddress | null>(null);
  const [thPayee, setThPayee] = useState('');
  const [vlc, setVlc] = useState('');
  const [tauxCommunalTH, setTauxCommunalTH] = useState('');
  const [zonetendue, setZonetendue] = useState(false);
  const [tauxMajoration, setTauxMajoration] = useState('');
  const [situationBien, setSituationBien] = useState<'standard' | 'meuble_tourisme' | 'chambre_hotes'>('standard');

  // Éligibilité
  const [eligibilite, setEligibilite] = useState<THResSecondaireEligibilite>({
    hebergeEhpad: false,
    ancienResidencePrincipale: false,
    contraintesProfessionnelles: false,
    residenceSecondaireParChoix: true
  });

  // Résultats
  const [result, setResult] = useState<THResSecondaireResult | null>(null);

  // Pré-remplissage depuis le formulaire VLC (cross-sell)
  useEffect(() => {
    const raw = sessionStorage.getItem('vlc_crosssell_prefill');
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (data.address) setAddress(data.address);
      sessionStorage.removeItem('vlc_crosssell_prefill');
    } catch {}
  }, []);

  const handleLaunchContestation = async () => {
    if (!result || !address) return;
    setIsSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        sessionStorage.setItem('pending_contestation', JSON.stringify({
          service_type: 'th_residence_secondaire',
          data: { result, address, thPayee, vlc, tauxCommunalTH }
        }));
        toast.info('Connectez-vous pour continuer');
        navigate('/auth?redirect=/taxe-habitation-secondaire');
        return;
      }

      const { data: dossier, error } = await supabase
        .from('dossiers_taxe_fonciere')
        .insert({
          user_id: session.user.id,
          email: session.user.email || '',
          address: address.address,
          city: address.city,
          postal_code: address.postcode,
          property_type: 'appartement',
          current_tax_amount: parseFloat(thPayee),
          annexe_surfaces: {
            service_type: 'th_residence_secondaire',
            commission_rate: 0.30,
            th_result: result,
            eligibilite,
            address
          } as any
        })
        .select()
        .single();

      if (error) throw error;
      toast.success('Dossier créé avec succès');
      navigate(`/contestation/${dossier.id}`);
    } catch (error: any) {
      console.error('Erreur:', error);
      toast.error(error.message || 'Erreur lors de la création du dossier');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (step === 'informations') {
      if (!address || !thPayee || !vlc || !tauxCommunalTH) {
        toast.error('Veuillez remplir tous les champs obligatoires');
        return;
      }
      setStep('situation');
    } else if (step === 'situation') {
      const propertyData: THResSecondairePropertyData = {
        vlc: parseFloat(vlc),
        tauxCommunalTH: parseFloat(tauxCommunalTH),
        thPayee: parseFloat(thPayee),
        codeInsee: address?.codeInsee,
        situationBien,
        zonetendue,
        tauxMajoration: tauxMajoration ? parseFloat(tauxMajoration) : undefined
      };

      const thResult = calculerTHResSecondaire(propertyData, eligibilite);
      setResult(thResult);
      setStep('resultats');
    }
  };

  const handleBack = () => {
    if (step === 'situation') setStep('informations');
    else if (step === 'resultats') setStep('situation');
  };

  const renderStep = () => {
    switch (step) {
      case 'informations':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-primary" />
                  Informations sur le bien
                </CardTitle>
                <CardDescription>
                  Renseignez les informations de votre avis de taxe d'habitation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <AddressAutocomplete
                  value={address?.address}
                  onChange={setAddress}
                  label="Adresse du bien"
                  required
                />

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="th">Montant TH payé (€) *</Label>
                    <Input
                      id="th"
                      type="number"
                      placeholder="Ex: 800"
                      value={thPayee}
                      onChange={(e) => setThPayee(e.target.value)}
                      min="0"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="vlc">Valeur Locative Cadastrale (€) *</Label>
                    <Input
                      id="vlc"
                      type="number"
                      placeholder="Ex: 2500"
                      value={vlc}
                      onChange={(e) => setVlc(e.target.value)}
                      min="0"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="taux">Taux communal TH (%) *</Label>
                  <Input
                    id="taux"
                    type="number"
                    placeholder="Ex: 25.5"
                    value={tauxCommunalTH}
                    onChange={(e) => setTauxCommunalTH(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                  <p className="text-xs text-muted-foreground">
                    Indiqué sur votre avis d'imposition
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'situation':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Situation du bien
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <Label>Type de bien</Label>
                  <RadioGroup
                    value={situationBien}
                    onValueChange={(v: any) => setSituationBien(v)}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="standard" id="standard" />
                      <Label htmlFor="standard" className="font-normal">Résidence secondaire standard</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="meuble_tourisme" id="meuble" />
                      <Label htmlFor="meuble" className="font-normal">Meublé de tourisme</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="chambre_hotes" id="chambres" />
                      <Label htmlFor="chambres" className="font-normal">Chambre d'hôtes</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="zone-tendue"
                      checked={zonetendue}
                      onCheckedChange={(checked) => setZonetendue(checked as boolean)}
                    />
                    <Label htmlFor="zone-tendue" className="cursor-pointer">
                      Le bien est situé en zone tendue (Art. 1407 ter CGI)
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground ml-7">
                    Vérifiez sur <a href="https://www.service-public.fr/simulateur/calcul/zones-tendues" target="_blank" rel="noopener" className="text-primary underline">service-public.fr</a>
                  </p>
                </div>

                {zonetendue && (
                  <div className="space-y-2">
                    <Label htmlFor="majoration">Taux de majoration voté par la commune (%)</Label>
                    <Input
                      id="majoration"
                      type="number"
                      placeholder="Ex: 20 (entre 5% et 60%)"
                      value={tauxMajoration}
                      onChange={(e) => setTauxMajoration(e.target.value)}
                      min="5"
                      max="60"
                    />
                    <p className="text-xs text-muted-foreground">
                      Art. 1407 ter CGI — Majoration de 5% à 60% en zone tendue
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Situation personnelle</CardTitle>
                <CardDescription>Vérifiez si vous êtes éligible à une exonération</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="ehpad"
                    checked={eligibilite.hebergeEhpad}
                    onCheckedChange={(checked) => setEligibilite(prev => ({...prev, hebergeEhpad: checked as boolean}))}
                  />
                  <Label htmlFor="ehpad" className="cursor-pointer font-normal">
                    Je suis hébergé(e) en EHPAD ou maison de retraite (Art. 1414 B CGI)
                  </Label>
                </div>
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="contraintes-pro"
                    checked={eligibilite.contraintesProfessionnelles}
                    onCheckedChange={(checked) => setEligibilite(prev => ({...prev, contraintesProfessionnelles: checked as boolean}))}
                  />
                  <Label htmlFor="contraintes-pro" className="cursor-pointer font-normal">
                    Je réside ailleurs pour raisons professionnelles
                  </Label>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'resultats':
        if (!result) return null;
        const economie = estimerEconomieTH(result.thPayee, result.argumentsContestation, result.exonerationsApplicables);
        const hasContestation = result.argumentsContestation.length > 0 || result.exonerationsApplicables.length > 0;

        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-primary" />
                  Résultats de l'analyse
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">TH payée</p>
                    <p className="text-2xl font-bold">{result.thPayee.toFixed(2)} €</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">TH calculée</p>
                    <p className="text-2xl font-bold">{result.thCalculee.toFixed(2)} €</p>
                  </div>
                  <div className={`p-4 rounded-lg text-center ${result.difference > 0 ? 'bg-destructive/10' : 'bg-green-50'}`}>
                    <p className="text-sm text-muted-foreground">Différence</p>
                    <p className={`text-2xl font-bold ${result.difference > 0 ? 'text-destructive' : 'text-green-600'}`}>
                      {result.difference > 0 ? '+' : ''}{result.difference.toFixed(2)} €
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-muted/30 rounded-lg text-sm text-muted-foreground">
                  <strong>Base :</strong> {result.baseImposable.toFixed(2)} € | 
                  <strong> Taux :</strong> {result.tauxApplique}%
                  {result.majorationApplicable && (
                    <> | <strong>Majoration zone tendue :</strong> {result.montantMajoration.toFixed(2)} €</>
                  )}
                  <br />
                  <span className="text-xs">{result.sourceJuridique}</span>
                </div>
              </CardContent>
            </Card>

            {/* Exonérations applicables */}
            {result.exonerationsApplicables.length > 0 && (
              <Card className="border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="h-5 w-5" />
                    Exonérations applicables
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {result.exonerationsApplicables.map(exo => (
                    <div key={exo.id} className="p-4 border rounded-lg bg-green-50/50">
                      <h4 className="font-semibold">{exo.titre}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{exo.description}</p>
                      <p className="text-xs text-muted-foreground italic mt-2">📚 {exo.baseJuridique}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Arguments de contestation */}
            {result.argumentsContestation.length > 0 && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary">
                    <AlertTriangle className="h-5 w-5" />
                    Arguments de contestation
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.argumentsContestation.map(arg => (
                    <div key={arg.id} className="p-4 border rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold">{arg.titre}</h4>
                        <Badge variant={arg.force === 'forte' ? 'default' : 'secondary'}>
                          {arg.force === 'forte' ? 'Fort' : 'Moyen'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{arg.description}</p>
                      <p className="text-xs text-muted-foreground italic mt-2">📚 {arg.baseJuridique}</p>
                    </div>
                  ))}

                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertTitle className="text-green-800">Économie potentielle</AlertTitle>
                    <AlertDescription className="text-green-700">
                      💰 Entre <strong>{economie.economieMin} €</strong> et <strong>{economie.economieMax} €</strong> — 
                      Probabilité : <strong>{economie.probabiliteSucces}%</strong>
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            {/* CTA */}
            {hasContestation && result.difference >= MINIMUM_OVERPAYMENT_AMOUNT && (
              <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">Contestez votre TH résidence secondaire</h3>
                      <p className="text-sm text-muted-foreground">Commission de 30% uniquement en cas de remboursement</p>
                    </div>
                    <Button size="lg" className="gap-2" onClick={handleLaunchContestation} disabled={isSubmitting}>
                      {isSubmitting ? <><Loader2 className="h-4 w-4 animate-spin" />Création...</> : <><FileText className="h-4 w-4" />Lancer la contestation<ArrowRight className="h-4 w-4" /></>}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {!hasContestation && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Aucune anomalie détectée</AlertTitle>
                <AlertDescription>Votre TH semble correctement calculée.</AlertDescription>
              </Alert>
            )}
          </div>
        );
    }
  };

  const steps: Step[] = ['informations', 'situation', 'resultats'];
  const stepLabels = { informations: 'Informations', situation: 'Situation', resultats: 'Résultats' };

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead 
        title="Taxe d'Habitation Résidence Secondaire 2026 : Simulateur et Contestation"
        description="Calculez et vérifiez votre taxe d'habitation sur résidence secondaire : majoration zone tendue, exonérations et procédure de contestation. Simulateur gratuit."
      />
      <Header />

      <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <Badge variant="outline" className="mb-4">Art. 1407 / 1407 ter CGI</Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Taxe d'Habitation Résidence Secondaire</h1>
          <p className="text-lg text-muted-foreground">
            Vérifiez le calcul de votre taxe d'habitation et identifiez les exonérations applicables.
          </p>
        </div>
      </section>

      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-8">
            {steps.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 ${step === s ? 'text-primary' : 'text-muted-foreground'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${step === s ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {i + 1}
                  </div>
                  <span className="hidden md:inline text-sm">{stepLabels[s]}</span>
                </div>
                {i < steps.length - 1 && <div className="w-8 h-0.5 bg-muted" />}
              </React.Fragment>
            ))}
          </div>

          {renderStep()}

          <div className="flex justify-between mt-6">
            <Button variant="outline" onClick={handleBack} disabled={step === 'informations'} className="gap-2">
              <ArrowLeft className="h-4 w-4" />Précédent
            </Button>
            {step !== 'resultats' ? (
              <Button onClick={handleNext} className="gap-2">
                Suivant<ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="outline" onClick={() => navigate('/services')}>Retour aux services</Button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default THResidenceSecondaire;
