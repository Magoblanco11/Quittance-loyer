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
import { Textarea } from '@/components/ui/textarea';
import { 
  DoorClosed, ArrowRight, ArrowLeft, CheckCircle2, Info, 
  Scale, AlertTriangle, FileText, Loader2 
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { SEOHead } from '@/components/SEOHead';
import {
  calculerTLV,
  estimerEconomieTLV,
  TAUX_TLV_PREMIERE_ANNEE,
  TAUX_TLV_ANNEES_SUIVANTES,
  type TLVPropertyData,
  type TLVExonerationData,
  type TLVResult
} from '@/lib/tlvCalculations';
import { MINIMUM_OVERPAYMENT_AMOUNT, OVERPAYMENT_BELOW_THRESHOLD_MESSAGE } from '@/lib/contestationThresholds';

type Step = 'informations' | 'exonerations' | 'resultats';

interface ValidatedAddress {
  address: string;
  postcode: string;
  city: string;
  latitude: number;
  longitude: number;
  manual_address: boolean;
  codeInsee?: string;
}

const TaxeLogementVacant = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('informations');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Données formulaire
  const [address, setAddress] = useState<ValidatedAddress | null>(null);
  const [montantTaxePayee, setMontantTaxePayee] = useState('');
  const [vlc, setVlc] = useState('');
  const [zonetendue, setZonetendue] = useState(true);
  const [dureeVacanceMois, setDureeVacanceMois] = useState('');
  const [anneeDebutVacance, setAnneeDebutVacance] = useState('');
  const [valeurVenale, setValeurVenale] = useState('');
  const [tauxCommunalTH, setTauxCommunalTH] = useState('');

  // Exonérations
  const [exonerationData, setExonerationData] = useState<TLVExonerationData>({
    occupePlus90Jours: false,
    misEnVenteOuLocation: false,
    travauxNecessaires: false,
    vacanceInvolontaire: false,
    soumisATH: false,
    raisonVacance: ''
  });
  const [montantTravauxEstime, setMontantTravauxEstime] = useState('');

  // Résultats
  const [result, setResult] = useState<TLVResult | null>(null);

  // Restaurer le formulaire après redirect auth
  useEffect(() => {
    const raw = sessionStorage.getItem('pending_contestation');
    if (!raw) return;
    try {
      const { service_type, data } = JSON.parse(raw);
      if (service_type === 'tlv') {
        if (data.address) setAddress(data.address);
        if (data.result) setResult(data.result);
        sessionStorage.removeItem('pending_contestation');
      }
    } catch {}
  }, []);

  const handleLaunchContestation = async () => {
    if (!result || !address) return;
    setIsSubmitting(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        sessionStorage.setItem('pending_contestation', JSON.stringify({
          service_type: 'tlv',
          data: { result, address }
        }));
        toast.info('Connectez-vous pour continuer');
        navigate('/auth?redirect=/taxe-logement-vacant');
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
          current_tax_amount: parseFloat(montantTaxePayee),
          annexe_surfaces: {
            service_type: 'tlv',
            commission_rate: 0.30,
            tlv_result: result,
            exonerationData,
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
      if (!address || !montantTaxePayee || !vlc || !dureeVacanceMois || !anneeDebutVacance) {
        toast.error('Veuillez remplir tous les champs obligatoires');
        return;
      }
      setStep('exonerations');
    } else if (step === 'exonerations') {
      const propertyData: TLVPropertyData = {
        vlc: parseFloat(vlc),
        valeurVenale: valeurVenale ? parseFloat(valeurVenale) : undefined,
        montantTaxePayee: parseFloat(montantTaxePayee),
        codeInsee: address?.codeInsee,
        zonetendue,
        dureeVacanceMois: parseInt(dureeVacanceMois),
        anneeDebutVacance: parseInt(anneeDebutVacance),
        tauxCommunalTH: tauxCommunalTH ? parseFloat(tauxCommunalTH) : undefined
      };

      const exoData: TLVExonerationData = {
        ...exonerationData,
        montantTravauxEstime: montantTravauxEstime ? parseFloat(montantTravauxEstime) : undefined
      };

      const tlvResult = calculerTLV(propertyData, exoData);
      setResult(tlvResult);
      setStep('resultats');
    }
  };

  const handleBack = () => {
    if (step === 'exonerations') setStep('informations');
    else if (step === 'resultats') setStep('exonerations');
  };

  const renderStep = () => {
    switch (step) {
      case 'informations':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DoorClosed className="h-5 w-5 text-primary" />
                  Informations sur le logement vacant
                </CardTitle>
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
                    <Label>Montant de la taxe payée (€) *</Label>
                    <Input type="number" placeholder="Ex: 500" value={montantTaxePayee} onChange={(e) => setMontantTaxePayee(e.target.value)} min="0" />
                  </div>
                  <div className="space-y-2">
                    <Label>Valeur Locative Cadastrale (€) *</Label>
                    <Input type="number" placeholder="Ex: 2000" value={vlc} onChange={(e) => setVlc(e.target.value)} min="0" />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Durée de vacance (mois) *</Label>
                    <Input type="number" placeholder="Ex: 18" value={dureeVacanceMois} onChange={(e) => setDureeVacanceMois(e.target.value)} min="0" />
                  </div>
                  <div className="space-y-2">
                    <Label>Année de début de vacance *</Label>
                    <Input type="number" placeholder="Ex: 2024" value={anneeDebutVacance} onChange={(e) => setAnneeDebutVacance(e.target.value)} min="2010" max={new Date().getFullYear()} />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label>Type de taxe applicable</Label>
                  <RadioGroup value={zonetendue ? 'tlv' : 'thlv'} onValueChange={(v) => setZonetendue(v === 'tlv')}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="tlv" id="tlv" />
                      <Label htmlFor="tlv" className="font-normal">
                        TLV — Zone tendue (Art. 232 CGI) — {TAUX_TLV_PREMIERE_ANNEE}% / {TAUX_TLV_ANNEES_SUIVANTES}%
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="thlv" id="thlv" />
                      <Label htmlFor="thlv" className="font-normal">
                        THLV — Hors zone tendue (Art. 1407 bis CGI) — taux communal
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                {!zonetendue && (
                  <div className="space-y-2">
                    <Label>Taux communal TH (%)</Label>
                    <Input type="number" placeholder="Ex: 25" value={tauxCommunalTH} onChange={(e) => setTauxCommunalTH(e.target.value)} min="0" step="0.01" />
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Valeur vénale estimée du bien (€)</Label>
                  <Input type="number" placeholder="Ex: 150000" value={valeurVenale} onChange={(e) => setValeurVenale(e.target.value)} min="0" />
                  <p className="text-xs text-muted-foreground">Optionnel — utile pour vérifier l'exonération travaux &gt; 25%</p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'exonerations':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Motifs d'exonération (Art. 232 CGI)
              </CardTitle>
              <CardDescription>
                Cochez les situations qui s'appliquent à votre cas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-start space-x-3">
                <Checkbox id="occupe90" checked={exonerationData.occupePlus90Jours} onCheckedChange={(c) => setExonerationData(prev => ({...prev, occupePlus90Jours: c as boolean}))} />
                <div>
                  <Label htmlFor="occupe90" className="cursor-pointer">Le logement a été occupé plus de 90 jours consécutifs</Label>
                  <p className="text-xs text-muted-foreground">Art. 232 CGI al. 2</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Checkbox id="vente" checked={exonerationData.misEnVenteOuLocation} onCheckedChange={(c) => setExonerationData(prev => ({...prev, misEnVenteOuLocation: c as boolean}))} />
                <div>
                  <Label htmlFor="vente" className="cursor-pointer">Le bien est mis en vente ou en location au prix du marché</Label>
                  <p className="text-xs text-muted-foreground">Sans trouver preneur ou locataire</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Checkbox id="travaux" checked={exonerationData.travauxNecessaires} onCheckedChange={(c) => setExonerationData(prev => ({...prev, travauxNecessaires: c as boolean}))} />
                <div>
                  <Label htmlFor="travaux" className="cursor-pointer">Le logement nécessite des travaux importants (&gt; 25% de la valeur vénale)</Label>
                  <p className="text-xs text-muted-foreground">Pour être rendu habitable</p>
                </div>
              </div>

              {exonerationData.travauxNecessaires && (
                <div className="ml-7 space-y-2">
                  <Label>Montant estimé des travaux nécessaires (€)</Label>
                  <Input type="number" placeholder="Ex: 40000" value={montantTravauxEstime} onChange={(e) => setMontantTravauxEstime(e.target.value)} min="0" />
                </div>
              )}

              <div className="flex items-start space-x-3">
                <Checkbox id="involontaire" checked={exonerationData.vacanceInvolontaire} onCheckedChange={(c) => setExonerationData(prev => ({...prev, vacanceInvolontaire: c as boolean}))} />
                <div>
                  <Label htmlFor="involontaire" className="cursor-pointer">La vacance est indépendante de ma volonté</Label>
                  <p className="text-xs text-muted-foreground">Succession en cours, litige, sinistre, etc.</p>
                </div>
              </div>

              {exonerationData.vacanceInvolontaire && (
                <div className="ml-7 space-y-2">
                  <Label>Précisez la raison</Label>
                  <Textarea
                    placeholder="Ex: Succession en cours depuis le décès de..."
                    value={exonerationData.raisonVacance || ''}
                    onChange={(e) => setExonerationData(prev => ({...prev, raisonVacance: e.target.value}))}
                  />
                </div>
              )}

              <div className="flex items-start space-x-3">
                <Checkbox id="soumis-th" checked={exonerationData.soumisATH} onCheckedChange={(c) => setExonerationData(prev => ({...prev, soumisATH: c as boolean}))} />
                <div>
                  <Label htmlFor="soumis-th" className="cursor-pointer">Ce logement est déjà soumis à la taxe d'habitation</Label>
                  <p className="text-xs text-muted-foreground">La TLV et la TH ne sont pas cumulables</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'resultats':
        if (!result) return null;
        const exoApplicables = result.exonerationsApplicables.filter(e => e.applicable);
        const economie = estimerEconomieTLV(result.taxePayee, result.argumentsContestation, result.exonerationsApplicables);
        const hasContestation = result.argumentsContestation.length > 0 || exoApplicables.length > 0;

        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-primary" />
                  Résultats — {result.typeTaxe}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">{result.typeTaxe} payée</p>
                    <p className="text-2xl font-bold">{result.taxePayee.toFixed(2)} €</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">{result.typeTaxe} calculée</p>
                    <p className="text-2xl font-bold">{result.taxeCalculee.toFixed(2)} €</p>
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
                  <strong> Taux :</strong> {result.tauxApplique}% | 
                  <strong> Vacance :</strong> {result.anneeVacance} an(s)
                  <br /><span className="text-xs">{result.sourceJuridique}</span>
                </div>
              </CardContent>
            </Card>

            {/* Exonérations applicables */}
            {exoApplicables.length > 0 && (
              <Card className="border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-700">
                    <CheckCircle2 className="h-5 w-5" />
                    Exonérations applicables ({exoApplicables.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {exoApplicables.map(exo => (
                    <div key={exo.id} className="p-4 border rounded-lg bg-green-50/50">
                      <h4 className="font-semibold">{exo.titre}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{exo.description}</p>
                      <p className="text-xs text-muted-foreground italic mt-2">📚 {exo.baseJuridique}</p>
                      {exo.piecesRequises.length > 0 && (
                        <div className="mt-2">
                          <p className="text-xs font-medium">Pièces à fournir :</p>
                          <ul className="text-xs text-muted-foreground list-disc list-inside">
                            {exo.piecesRequises.map((p, i) => <li key={i}>{p}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Arguments */}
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
            {hasContestation && (
              <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">Contestez votre {result.typeTaxe}</h3>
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
                <AlertDescription>Votre {result.typeTaxe} semble correctement calculée.</AlertDescription>
              </Alert>
            )}
          </div>
        );
    }
  };

  const steps: Step[] = ['informations', 'exonerations', 'resultats'];
  const stepLabels = { informations: 'Informations', exonerations: 'Exonérations', resultats: 'Résultats' };

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead
        title="TLV / THLV : Contester la taxe logements vacants — Art. 232"
        description="Vérifiez si votre taxe sur les logements vacants est correcte. Identifiez les motifs d'exonération et contestez. Simulateur gratuit."
      />
      <Header />

      <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <Badge variant="outline" className="mb-4">Art. 232 / 1407 bis CGI</Badge>
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Taxe sur les Logements Vacants</h1>
          <p className="text-lg text-muted-foreground">
            TLV (zone tendue) ou THLV (hors zone tendue) — Vérifiez vos droits à exonération.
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
              <Button onClick={handleNext} className="gap-2">Suivant<ArrowRight className="h-4 w-4" /></Button>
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

export default TaxeLogementVacant;
