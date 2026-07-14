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
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Trash2, ArrowRight, ArrowLeft, Scale, AlertTriangle, CheckCircle2, Info, Calculator, FileText, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { FiscaliteTauxService } from '@/lib/fiscaliteTauxService';
import { supabase } from '@/integrations/supabase/client';
import { 
  calculerTEOM, 
  estimerEconomie,
  type TEOMPropertyData,
  type ServiceQuestions,
  type TEOMResult 
} from '@/lib/teomCalculations';
import { MINIMUM_OVERPAYMENT_AMOUNT, OVERPAYMENT_BELOW_THRESHOLD_MESSAGE } from '@/lib/contestationThresholds';
import { SEOHead } from '@/components/SEOHead';

type Step = 'adresse' | 'service' | 'resultats';

interface ValidatedAddress {
  address: string;
  postcode: string;
  city: string;
  latitude: number;
  longitude: number;
  manual_address: boolean;
  codeInsee?: string;
}

const TEOM = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('adresse');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Données du formulaire
  const [address, setAddress] = useState<ValidatedAddress | null>(null);
  const [teomPayee, setTeomPayee] = useState<string>('');
  const [vlcActualisee, setVlcActualisee] = useState<string>('');
  const [tauxTEOM, setTauxTEOM] = useState<number | null>(null);

  // Questions sur le service
  const [serviceQuestions, setServiceQuestions] = useState<ServiceQuestions>({
    collecteEffectuee: true,
    frequenceCollecte: 'hebdomadaire',
    distancePointCollecte: 'proche'
  });

  // Résultats
  const [result, setResult] = useState<TEOMResult | null>(null);

  // Restaurer le formulaire après redirect auth
  useEffect(() => {
    const raw = sessionStorage.getItem('pending_contestation');
    if (!raw) return;
    try {
      const { service_type, data } = JSON.parse(raw);
      if (service_type === 'teom') {
        if (data.address) setAddress(data.address);
        if (data.serviceQuestions) setServiceQuestions(data.serviceQuestions);
        if (data.teomPayee != null) setTeomPayee(data.teomPayee);
        if (data.vlcActualisee != null) setVlcActualisee(data.vlcActualisee);
        if (data.tauxTEOM != null) setTauxTEOM(data.tauxTEOM);
        if (data.result) setResult(data.result);
        sessionStorage.removeItem('pending_contestation');
      }
    } catch {}
  }, []);

  // Pré-remplissage depuis le formulaire VLC (cross-sell)
  useEffect(() => {
    const raw = sessionStorage.getItem('vlc_crosssell_prefill');
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (data.address) setAddress(data.address);
      if (data.vlcActualisee != null) setVlcActualisee(String(data.vlcActualisee));
      sessionStorage.removeItem('vlc_crosssell_prefill');
    } catch {}
  }, []);

  // Fonction pour lancer la contestation
  const handleLaunchContestation = async () => {
    if (!result || !address) return;
    
    setIsSubmitting(true);
    
    try {
      // 1. Vérifier authentification
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // Sauvegarder l'état pour reprise après auth
        sessionStorage.setItem('pending_contestation', JSON.stringify({
          service_type: 'teom',
          data: { result, address, serviceQuestions, teomPayee, vlcActualisee, tauxTEOM }
        }));
        toast.info('Connectez-vous pour continuer');
        navigate('/auth?redirect=/teom');
        return;
      }

      // 2. Créer le dossier
      const insertData = {
        user_id: session.user.id,
        email: session.user.email || '',
        address: address.address,
        city: address.city,
        postal_code: address.postcode,
        property_type: 'appartement',
        current_tax_amount: parseFloat(teomPayee),
        annexe_surfaces: {
          service_type: 'teom',
          commission_rate: 0.30,
          teom_result: result,
          serviceQuestions,
          address,
          vlcActualisee: parseFloat(vlcActualisee),
          tauxTEOM
        } as any
      };

      const { data: dossier, error } = await supabase
        .from('dossiers_taxe_fonciere')
        .insert(insertData)
        .select()
        .single();

      if (error) throw error;

      // 3. Naviguer vers contestation
      toast.success('Dossier créé avec succès');
      navigate(`/contestation/${dossier.id}`);
    } catch (error: any) {
      console.error('Erreur création dossier:', error);
      toast.error(error.message || 'Erreur lors de la création du dossier');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Gérer le changement d'adresse
  const handleAddressChange = async (validatedAddress: ValidatedAddress) => {
    setAddress(validatedAddress);
    
    // Récupérer le taux TEOM automatiquement
    if (validatedAddress.codeInsee) {
      setIsLoading(true);
      try {
        const fiscaliteData = await FiscaliteTauxService.getTauxByCodeInsee(validatedAddress.codeInsee);
        if (fiscaliteData && fiscaliteData.tauxTEOM > 0) {
          setTauxTEOM(fiscaliteData.tauxTEOM);
          toast.success(`Taux TEOM récupéré : ${fiscaliteData.tauxTEOM}%`);
        } else {
          toast.info('Taux TEOM non disponible pour cette commune');
        }
      } catch (error) {
        console.error('Erreur récupération taux:', error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Validation et passage à l'étape suivante
  const handleNext = () => {
    if (step === 'adresse') {
      if (!address || !teomPayee || !vlcActualisee) {
        toast.error('Veuillez remplir tous les champs obligatoires');
        return;
      }
      setStep('service');
    } else if (step === 'service') {
      // Calcul des résultats
      if (!tauxTEOM) {
        toast.error('Le taux TEOM n\'a pas pu être récupéré');
        return;
      }

      const propertyData: TEOMPropertyData = {
        vlcActualisee: parseFloat(vlcActualisee),
        teomPayee: parseFloat(teomPayee),
        tauxTEOM,
        codeInsee: address?.codeInsee
      };

      const teomResult = calculerTEOM(propertyData, serviceQuestions);
      setResult(teomResult);
      setStep('resultats');
    }
  };

  const handleBack = () => {
    if (step === 'service') setStep('adresse');
    else if (step === 'resultats') setStep('service');
  };

  const renderStep = () => {
    switch (step) {
      case 'adresse':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5 text-primary" />
                Étape 1 : Informations sur votre bien
              </CardTitle>
              <CardDescription>
                Entrez les informations de votre avis de taxe foncière
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <AddressAutocomplete
                value={address?.address}
                onChange={handleAddressChange}
                label="Adresse du bien"
                required
              />

              {tauxTEOM !== null && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Taux TEOM de votre commune</AlertTitle>
                  <AlertDescription>
                    {tauxTEOM}% (récupéré automatiquement)
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="teom">Montant TEOM payé (€) *</Label>
                  <Input
                    id="teom"
                    type="number"
                    placeholder="Ex: 350"
                    value={teomPayee}
                    onChange={(e) => setTeomPayee(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                  <p className="text-xs text-muted-foreground">
                    Montant indiqué sur votre avis d'imposition
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vlc">Valeur Locative Cadastrale Actualisée (€) *</Label>
                  <Input
                    id="vlc"
                    type="number"
                    placeholder="Ex: 1500"
                    value={vlcActualisee}
                    onChange={(e) => setVlcActualisee(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                  <p className="text-xs text-muted-foreground">
                    Valeur locative cadastrale de votre bien
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      case 'service':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trash2 className="h-5 w-5 text-primary" />
                Étape 2 : Service de collecte
              </CardTitle>
              <CardDescription>
                Décrivez le service de collecte dont vous bénéficiez
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>La collecte des ordures est-elle effectuée à votre adresse ?</Label>
                <RadioGroup
                  value={serviceQuestions.collecteEffectuee ? 'oui' : 'non'}
                  onValueChange={(v) => setServiceQuestions(prev => ({
                    ...prev,
                    collecteEffectuee: v === 'oui'
                  }))}
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="oui" id="collecte-oui" />
                    <Label htmlFor="collecte-oui" className="font-normal">Oui, régulièrement</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="non" id="collecte-non" />
                    <Label htmlFor="collecte-non" className="font-normal">Non, aucun service</Label>
                  </div>
                </RadioGroup>
              </div>

              {serviceQuestions.collecteEffectuee && (
                <>
                  <div className="space-y-3">
                    <Label>Fréquence de la collecte</Label>
                    <RadioGroup
                      value={serviceQuestions.frequenceCollecte}
                      onValueChange={(v: any) => setServiceQuestions(prev => ({
                        ...prev,
                        frequenceCollecte: v
                      }))}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="quotidienne" id="freq-quot" />
                        <Label htmlFor="freq-quot" className="font-normal">Quotidienne</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="hebdomadaire" id="freq-hebd" />
                        <Label htmlFor="freq-hebd" className="font-normal">1 à 2 fois par semaine</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="bi-hebdomadaire" id="freq-bi" />
                        <Label htmlFor="freq-bi" className="font-normal">Toutes les 2 semaines</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="mensuelle" id="freq-mens" />
                        <Label htmlFor="freq-mens" className="font-normal">Mensuelle ou moins</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-3">
                    <Label>Distance jusqu'au point de collecte le plus proche</Label>
                    <RadioGroup
                      value={serviceQuestions.distancePointCollecte}
                      onValueChange={(v: any) => setServiceQuestions(prev => ({
                        ...prev,
                        distancePointCollecte: v
                      }))}
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="proche" id="dist-proche" />
                        <Label htmlFor="dist-proche" className="font-normal">Devant le domicile</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="moins_200m" id="dist-200" />
                        <Label htmlFor="dist-200" className="font-normal">Moins de 200 mètres</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="200m_500m" id="dist-500" />
                        <Label htmlFor="dist-500" className="font-normal">Entre 200 et 500 mètres</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="plus_500m" id="dist-plus" />
                        <Label htmlFor="dist-plus" className="font-normal">Plus de 500 mètres</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        );

      case 'resultats':
        if (!result) return null;
        
        const economie = estimerEconomie(result.teomPayee, result.argumentsContestation);
        const hasContestationPotential = result.argumentsContestation.length > 0;

        return (
          <div className="space-y-6">
            {/* Résumé des calculs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scale className="h-5 w-5 text-primary" />
                  Résultats de l'analyse
                </CardTitle>
                <CardDescription>
                  Comparaison entre votre TEOM payée et le calcul théorique
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">TEOM payée</p>
                    <p className="text-2xl font-bold">{result.teomPayee.toFixed(2)} €</p>
                  </div>
                  <div className="p-4 bg-muted/50 rounded-lg text-center">
                    <p className="text-sm text-muted-foreground">TEOM calculée</p>
                    <p className="text-2xl font-bold">{result.teomCalculee.toFixed(2)} €</p>
                  </div>
                  <div className={`p-4 rounded-lg text-center ${result.difference > 0 ? 'bg-destructive/10' : 'bg-green-50'}`}>
                    <p className="text-sm text-muted-foreground">Différence</p>
                    <p className={`text-2xl font-bold ${result.difference > 0 ? 'text-destructive' : 'text-green-600'}`}>
                      {result.difference > 0 ? '+' : ''}{result.difference.toFixed(2)} €
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {result.pourcentageEcart > 0 ? '+' : ''}{result.pourcentageEcart.toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-muted/30 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    <strong>Base imposable :</strong> {result.baseImposable.toFixed(2)} € (Valeur Locative Cadastrale × 50%)
                    {' | '}
                    <strong>Taux TEOM :</strong> {result.tauxTEOM}%
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Source juridique : {result.sourceJuridique}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Arguments de contestation */}
            {hasContestationPotential && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-primary">
                    <AlertTriangle className="h-5 w-5" />
                    Arguments de contestation identifiés
                  </CardTitle>
                  <CardDescription>
                    {result.argumentsContestation.length} argument(s) identifié(s) pour contester votre TEOM
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {result.argumentsContestation.map((arg) => (
                    <div key={arg.id} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold">{arg.titre}</h4>
                            <Badge variant={arg.force === 'forte' ? 'default' : 'secondary'}>
                              {arg.force === 'forte' ? 'Argument fort' : 'Argument moyen'}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {arg.description}
                          </p>
                          <p className="text-xs text-muted-foreground italic">
                            📚 {arg.baseJuridique}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Estimation économie */}
                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <AlertTitle className="text-green-800">Économie potentielle estimée</AlertTitle>
                    <AlertDescription className="text-green-700">
                      <div className="mt-2 space-y-1">
                        <p>
                          💰 Entre <strong>{economie.economieMin} €</strong> et <strong>{economie.economieMax} €</strong>
                        </p>
                        <p>
                          📊 Probabilité de succès estimée : <strong>{economie.probabiliteSucces}%</strong>
                        </p>
                      </div>
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            )}

            {/* Si pas de contestation possible */}
            {!hasContestationPotential && (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>Aucune anomalie détectée</AlertTitle>
                <AlertDescription>
                  Votre TEOM semble correctement calculée. Aucun argument de contestation n'a été identifié.
                </AlertDescription>
              </Alert>
            )}

            {/* Bouton CTA */}
            {hasContestationPotential && result.difference >= MINIMUM_OVERPAYMENT_AMOUNT && (
              <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold">Contestez votre TEOM</h3>
                      <p className="text-sm text-muted-foreground">
                        Commission de 30% uniquement en cas de remboursement obtenu
                      </p>
                    </div>
                    <Button 
                      size="lg" 
                      className="gap-2"
                      onClick={handleLaunchContestation}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Création du dossier...
                        </>
                      ) : (
                        <>
                          <FileText className="h-4 w-4" />
                          Lancer la contestation
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {hasContestationPotential && result.difference > 0 && result.difference < MINIMUM_OVERPAYMENT_AMOUNT && (
              <Alert className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
                <Info className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800 dark:text-amber-200">
                  {OVERPAYMENT_BELOW_THRESHOLD_MESSAGE}
                </AlertDescription>
              </Alert>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead title="TEOM : Contestez votre Taxe d'Ordures Ménagères" description="Vérifiez le calcul de votre TEOM et contestez les erreurs. Simulateur gratuit basé sur les taux officiels de votre commune." />
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 via-background to-accent/5 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="outline" className="mb-4">
              Art. 1520-1526 CGI
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Contestez votre TEOM
            </h1>
            <p className="text-lg text-muted-foreground">
              La Taxe d'Enlèvement des Ordures Ménagères peut être contestée si le service 
              n'est pas rendu ou si la base de calcul est erronée.
            </p>
          </div>
        </div>
      </section>

      {/* Contenu principal */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          {/* Indicateur d'étapes */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {(['adresse', 'service', 'resultats'] as Step[]).map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 ${step === s ? 'text-primary' : 'text-muted-foreground'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${step === s ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                    {i + 1}
                  </div>
                  <span className="hidden md:inline text-sm">
                    {s === 'adresse' && 'Informations'}
                    {s === 'service' && 'Service'}
                    {s === 'resultats' && 'Résultats'}
                  </span>
                </div>
                {i < 2 && <div className="w-8 h-0.5 bg-muted" />}
              </React.Fragment>
            ))}
          </div>

          {/* Contenu de l'étape */}
          {renderStep()}

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={step === 'adresse'}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Précédent
            </Button>

            {step !== 'resultats' && (
              <Button onClick={handleNext} disabled={isLoading} className="gap-2">
                {isLoading ? 'Chargement...' : 'Suivant'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}

            {step === 'resultats' && (
              <Button variant="outline" onClick={() => navigate('/services')}>
                Retour aux services
              </Button>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default TEOM;
