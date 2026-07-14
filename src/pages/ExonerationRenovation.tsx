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
import { Progress } from '@/components/ui/progress';
import { 
  Leaf, ArrowRight, ArrowLeft, CheckCircle2, XCircle, Info, 
  FileText, Download, Euro, Calendar, Building, Wrench, Loader2 
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { SEOHead } from '@/components/SEOHead';
import {
  verifierEligibilite,
  calculerEconomiesParTaux,
  TRAVAUX_ELIGIBLES,
  SEUIL_DEPENSES_1_AN,
  SEUIL_DEPENSES_3_ANS,
  ANNEE_ACHEVEMENT_LIMITE,
  DUREE_EXONERATION,
  type TravauxData,
  type PropertyRenovationData,
  type ExonerationResult,
  type TravauxEligibleId
} from '@/lib/exonerationRenovationService';
import { MINIMUM_OVERPAYMENT_AMOUNT, OVERPAYMENT_BELOW_THRESHOLD_MESSAGE } from '@/lib/contestationThresholds';

type Step = 'eligibilite' | 'adresse' | 'resultats' | 'dossier';

interface ValidatedAddress {
  address: string;
  postcode: string;
  city: string;
  latitude: number;
  longitude: number;
  manual_address: boolean;
  codeInsee?: string;
}

const ExonerationRenovation = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('eligibilite');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Données du formulaire - Éligibilité
  const [anneeConstruction, setAnneeConstruction] = useState<string>('');
  const [travauxSelectionnes, setTravauxSelectionnes] = useState<TravauxEligibleId[]>([]);
  const [montantDepenses, setMontantDepenses] = useState<string>('');
  const [periodeDepenses, setPeriodeDepenses] = useState<'1_an' | '3_ans'>('1_an');
  const [anneeFinTravaux, setAnneeFinTravaux] = useState<string>(String(new Date().getFullYear()));
  const [entrepriseRGE, setEntrepriseRGE] = useState<boolean>(true);

  // Données du formulaire - Adresse
  const [address, setAddress] = useState<ValidatedAddress | null>(null);
  const [taxeFonciere, setTaxeFonciere] = useState<string>('');

  // Résultats
  const [result, setResult] = useState<ExonerationResult | null>(null);

  // Pré-remplissage depuis le formulaire VLC (cross-sell)
  useEffect(() => {
    const raw = sessionStorage.getItem('vlc_crosssell_prefill');
    if (!raw) return;
    try {
      const data = JSON.parse(raw);
      if (data.address) setAddress(data.address);
      if (data.taxe_fonciere_actuelle) setTaxeFonciere(data.taxe_fonciere_actuelle);
      sessionStorage.removeItem('vlc_crosssell_prefill');
    } catch {}
  }, []);

  // Fonction pour commander le dossier
  const handleOrderDossier = async () => {
    if (!result || !address || !result.eligible) return;
    
    // Garde-fou seuil minimum
    if (result.economiePotentielle < MINIMUM_OVERPAYMENT_AMOUNT) {
      toast.error(OVERPAYMENT_BELOW_THRESHOLD_MESSAGE);
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 1. Vérifier authentification
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // Sauvegarder l'état pour reprise après auth
        sessionStorage.setItem('pending_contestation', JSON.stringify({
          service_type: 'exoneration_renovation',
          data: { 
            result, 
            address, 
            taxeFonciere,
            travauxSelectionnes,
            montantDepenses,
            periodeDepenses,
            anneeFinTravaux,
            entrepriseRGE,
            anneeConstruction
          }
        }));
        toast.info('Connectez-vous pour continuer');
        navigate('/auth?redirect=/exoneration-renovation');
        return;
      }

      // 2. Créer le dossier
      const insertData = {
        user_id: session.user.id,
        email: session.user.email || '',
        address: address.address,
        city: address.city,
        postal_code: address.postcode,
        property_type: 'maison',
        current_tax_amount: parseFloat(taxeFonciere),
        annexe_surfaces: {
          service_type: 'exoneration_renovation',
          commission_rate: 0.20,
          exoneration_result: {
            eligible: result.eligible,
            economiePotentielle: result.economiePotentielle,
            economieAnnuelle: result.economieAnnuelle,
            tauxExonerationEstime: result.tauxExonerationEstime,
            dureeExoneration: result.dureeExoneration,
            dateLimiteDeclaration: result.dateLimiteDeclaration,
            anneePremiereExoneration: result.anneePremiereExoneration
          },
          travauxData: {
            travauxRealises: travauxSelectionnes,
            montantTotalDepenses: parseFloat(montantDepenses),
            anneeFinTravaux: parseInt(anneeFinTravaux),
            periodeDepenses,
            entrepriseRGE
          },
          propertyData: {
            anneeConstruction: parseInt(anneeConstruction),
            taxeFonciereActuelle: parseFloat(taxeFonciere),
            adresse: `${address.address}, ${address.postcode} ${address.city}`
          },
          address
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

  // Toggle travaux
  const toggleTravail = (id: TravauxEligibleId) => {
    setTravauxSelectionnes(prev =>
      prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]
    );
  };

  // Validation et passage à l'étape suivante
  const handleNext = () => {
    if (step === 'eligibilite') {
      if (!anneeConstruction || travauxSelectionnes.length === 0 || !montantDepenses || !anneeFinTravaux) {
        toast.error('Veuillez remplir tous les champs obligatoires');
        return;
      }
      setStep('adresse');
    } else if (step === 'adresse') {
      if (!address || !taxeFonciere) {
        toast.error('Veuillez remplir tous les champs obligatoires');
        return;
      }

      // Calcul des résultats
      const propertyData: PropertyRenovationData = {
        anneeConstruction: parseInt(anneeConstruction),
        taxeFonciereActuelle: parseFloat(taxeFonciere),
        codeInsee: address.codeInsee,
        adresse: `${address.address}, ${address.postcode} ${address.city}`
      };

      const travauxData: TravauxData = {
        travauxRealises: travauxSelectionnes,
        montantTotalDepenses: parseFloat(montantDepenses),
        anneeFinTravaux: parseInt(anneeFinTravaux),
        periodeDepenses,
        entrepriseRGE
      };

      const eligibiliteResult = verifierEligibilite(propertyData, travauxData);
      setResult(eligibiliteResult);
      setStep('resultats');
    } else if (step === 'resultats') {
      if (result?.eligible) {
        setStep('dossier');
      }
    }
  };

  const handleBack = () => {
    if (step === 'adresse') setStep('eligibilite');
    else if (step === 'resultats') setStep('adresse');
    else if (step === 'dossier') setStep('resultats');
  };

  // Calcul du seuil applicable pour l'indicateur
  const seuilApplicable = periodeDepenses === '1_an' ? SEUIL_DEPENSES_1_AN : SEUIL_DEPENSES_3_ANS;
  const progressMontant = montantDepenses 
    ? Math.min((parseFloat(montantDepenses) / seuilApplicable) * 100, 100) 
    : 0;

  const renderStep = () => {
    switch (step) {
      case 'eligibilite':
        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-primary" />
                  Informations sur le logement
                </CardTitle>
                <CardDescription>
                  Le logement doit être achevé avant le 1er janvier {ANNEE_ACHEVEMENT_LIMITE} (Art. 1383-0 B CGI)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="annee">Année de construction / achèvement *</Label>
                  <Input
                    id="annee"
                    type="number"
                    placeholder="Ex: 1985"
                    value={anneeConstruction}
                    onChange={(e) => setAnneeConstruction(e.target.value)}
                    min="1800"
                    max={ANNEE_ACHEVEMENT_LIMITE - 1}
                  />
                  {anneeConstruction && parseInt(anneeConstruction) >= ANNEE_ACHEVEMENT_LIMITE && (
                    <p className="text-sm text-destructive">
                      ⚠️ Le logement doit être achevé avant le 1er janvier {ANNEE_ACHEVEMENT_LIMITE}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-primary" />
                  Travaux réalisés
                </CardTitle>
                <CardDescription>
                  Sélectionnez les types de travaux de rénovation énergétique effectués
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-3">
                  {TRAVAUX_ELIGIBLES.map((travail) => (
                    <div
                      key={travail.id}
                      className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors
                        ${travauxSelectionnes.includes(travail.id) 
                          ? 'border-primary bg-primary/5' 
                          : 'border-border hover:border-primary/50'}`}
                      onClick={() => toggleTravail(travail.id)}
                    >
                      <Checkbox
                        checked={travauxSelectionnes.includes(travail.id)}
                        onCheckedChange={() => toggleTravail(travail.id)}
                      />
                      <Label className="cursor-pointer font-normal">{travail.label}</Label>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center space-x-3">
                  <Checkbox
                    id="rge"
                    checked={entrepriseRGE}
                    onCheckedChange={(checked) => setEntrepriseRGE(checked as boolean)}
                  />
                  <Label htmlFor="rge" className="cursor-pointer">
                    Travaux réalisés par une entreprise certifiée RGE *
                  </Label>
                </div>
                {!entrepriseRGE && (
                  <Alert variant="destructive" className="mt-2">
                    <XCircle className="h-4 w-4" />
                    <AlertDescription>
                      Les travaux doivent être réalisés par une entreprise RGE pour être éligibles.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Euro className="h-5 w-5 text-primary" />
                  Montant des dépenses
                </CardTitle>
                <CardDescription>
                  Les seuils varient selon la période de dépenses
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <Label>Période des dépenses</Label>
                  <RadioGroup
                    value={periodeDepenses}
                    onValueChange={(v: '1_an' | '3_ans') => setPeriodeDepenses(v)}
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="1_an" id="periode-1" />
                      <Label htmlFor="periode-1" className="font-normal">
                        Sur 1 an (seuil : {SEUIL_DEPENSES_1_AN.toLocaleString('fr-FR')} €)
                      </Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="3_ans" id="periode-3" />
                      <Label htmlFor="periode-3" className="font-normal">
                        Sur 3 ans (seuil : {SEUIL_DEPENSES_3_ANS.toLocaleString('fr-FR')} €)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="montant">Montant total TTC des dépenses (€) *</Label>
                  <Input
                    id="montant"
                    type="number"
                    placeholder={`Ex: ${seuilApplicable + 5000}`}
                    value={montantDepenses}
                    onChange={(e) => setMontantDepenses(e.target.value)}
                    min="0"
                    step="100"
                  />
                  <div className="space-y-1">
                    <Progress value={progressMontant} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {progressMontant >= 100 
                        ? '✅ Seuil atteint' 
                        : `${Math.round(progressMontant)}% du seuil minimum`}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="annee-fin">Année de paiement final *</Label>
                  <Input
                    id="annee-fin"
                    type="number"
                    placeholder="Ex: 2024"
                    value={anneeFinTravaux}
                    onChange={(e) => setAnneeFinTravaux(e.target.value)}
                    min="2020"
                    max={new Date().getFullYear()}
                  />
                  <p className="text-xs text-muted-foreground">
                    L'exonération s'appliquera à partir de {parseInt(anneeFinTravaux) + 1 || '...'}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'adresse':
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5 text-primary" />
                Adresse et taxe foncière
              </CardTitle>
              <CardDescription>
                Renseignez l'adresse du bien et votre taxe foncière actuelle
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <AddressAutocomplete
                value={address?.address}
                onChange={setAddress}
                label="Adresse du bien"
                required
              />

              <div className="space-y-2">
                <Label htmlFor="taxe">Montant actuel de la taxe foncière (€/an) *</Label>
                <Input
                  id="taxe"
                  type="number"
                  placeholder="Ex: 1500"
                  value={taxeFonciere}
                  onChange={(e) => setTaxeFonciere(e.target.value)}
                  min="0"
                  step="1"
                />
                <p className="text-xs text-muted-foreground">
                  Montant annuel indiqué sur votre dernier avis de taxe foncière
                </p>
              </div>

              {taxeFonciere && (
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Économie potentielle</AlertTitle>
                  <AlertDescription>
                    Avec une exonération à 100% pendant {DUREE_EXONERATION} ans :<br />
                    <strong>{(parseFloat(taxeFonciere) * DUREE_EXONERATION).toLocaleString('fr-FR')} €</strong> d'économie totale
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        );

      case 'resultats':
        if (!result) return null;

        return (
          <div className="space-y-6">
            {/* Résultat principal */}
            <Card className={result.eligible ? 'border-green-200 bg-green-50/50' : 'border-destructive/30 bg-destructive/5'}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.eligible ? (
                    <>
                      <CheckCircle2 className="h-6 w-6 text-green-600" />
                      <span className="text-green-800">Vous êtes éligible !</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-6 w-6 text-destructive" />
                      <span className="text-destructive">Non éligible</span>
                    </>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {result.eligible ? (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="p-4 bg-white rounded-lg border text-center">
                        <p className="text-sm text-muted-foreground">Économie totale</p>
                        <p className="text-2xl font-bold text-green-600">
                          {result.economiePotentielle.toLocaleString('fr-FR')} €
                        </p>
                        <p className="text-xs text-muted-foreground">sur {result.dureeExoneration} ans</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border text-center">
                        <p className="text-sm text-muted-foreground">Économie annuelle</p>
                        <p className="text-2xl font-bold">
                          {result.economieAnnuelle.toLocaleString('fr-FR')} €
                        </p>
                        <p className="text-xs text-muted-foreground">par an</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border text-center">
                        <p className="text-sm text-muted-foreground">Taux d'exonération</p>
                        <p className="text-2xl font-bold text-primary">{result.tauxExonerationEstime}%</p>
                        <p className="text-xs text-muted-foreground">selon délibération</p>
                      </div>
                    </div>

                    <Alert>
                      <Calendar className="h-4 w-4" />
                      <AlertTitle>Dates importantes</AlertTitle>
                      <AlertDescription>
                        <ul className="mt-2 space-y-1">
                          <li>📅 Date limite de déclaration : <strong>{result.dateLimiteDeclaration}</strong></li>
                          <li>📅 Première année d'exonération : <strong>{result.anneePremiereExoneration}</strong></li>
                        </ul>
                      </AlertDescription>
                    </Alert>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-muted-foreground">
                      Votre demande ne remplit pas toutes les conditions requises :
                    </p>
                    <ul className="space-y-2">
                      {result.raisonsIneligibilite.map((raison, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <XCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                          <span className="text-sm">{raison}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Conditions vérifiées */}
            <Card>
              <CardHeader>
                <CardTitle>Vérification des conditions</CardTitle>
                <CardDescription>Art. 1383-0-B CGI</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.conditionsRemplies.map((condition, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        {condition.remplie ? (
                          <CheckCircle2 className="h-5 w-5 text-green-600" />
                        ) : (
                          <XCircle className="h-5 w-5 text-destructive" />
                        )}
                        <div>
                          <p className="font-medium">{condition.condition}</p>
                          <p className="text-xs text-muted-foreground">
                            Requis : {condition.valeurAttendue}
                          </p>
                        </div>
                      </div>
                      <Badge variant={condition.remplie ? 'default' : 'destructive'}>
                        {condition.valeurConstatee}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Simulation des économies par taux */}
            {result.eligible && taxeFonciere && (
              <Card>
                <CardHeader>
                  <CardTitle>Simulation selon le taux communal</CardTitle>
                  <CardDescription>
                    Le taux d'exonération varie entre 50% et 100% selon la délibération de votre commune
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                    {calculerEconomiesParTaux(parseFloat(taxeFonciere)).map((sim) => (
                      <div 
                        key={sim.taux} 
                        className={`p-3 rounded-lg text-center border 
                          ${sim.taux === result.tauxExonerationEstime ? 'border-primary bg-primary/5' : ''}`}
                      >
                        <p className="text-sm font-medium">{sim.taux}%</p>
                        <p className="text-lg font-bold">{sim.economieTotale.toLocaleString('fr-FR')} €</p>
                        <p className="text-xs text-muted-foreground">sur 3 ans</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        );

      case 'dossier':
        if (!result || !result.eligible) return null;

        return (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Pièces justificatives requises
                </CardTitle>
                <CardDescription>
                  Documents à fournir pour votre demande d'exonération
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {result.piecesJustificatives.map((piece) => (
                    <div key={piece.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                      <Checkbox id={piece.id} />
                      <div className="flex-1">
                        <Label htmlFor={piece.id} className="cursor-pointer">
                          {piece.label}
                          {piece.obligatoire && <span className="text-destructive ml-1">*</span>}
                        </Label>
                        <p className="text-xs text-muted-foreground mt-1">
                          {piece.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>Rappel</AlertTitle>
              <AlertDescription>
                La déclaration doit être déposée avant le <strong>{result.dateLimiteDeclaration}</strong> 
                {' '}auprès du centre des impôts fonciers dont dépend votre bien.
              </AlertDescription>
            </Alert>

            <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold">Constituez votre dossier avec nous</h3>
                    <p className="text-sm text-muted-foreground">
                      Commission de 20% sur les économies réalisées
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Soit environ {Math.round(result.economiePotentielle * 0.2).toLocaleString('fr-FR')} € 
                      pour une économie de {result.economiePotentielle.toLocaleString('fr-FR')} €
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                      <Download className="h-4 w-4" />
                      Télécharger le guide
                    </Button>
                    <Button 
                      className="gap-2"
                      onClick={handleOrderDossier}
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
                          Commander le dossier
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  const stepLabels = {
    eligibilite: 'Éligibilité',
    adresse: 'Adresse',
    resultats: 'Résultats',
    dossier: 'Dossier'
  };

  const steps: Step[] = ['eligibilite', 'adresse', 'resultats', 'dossier'];

  return (
    <div className="min-h-screen bg-background pt-16">
      <SEOHead title="Exonération Taxe Foncière Rénovation — Art. 1383-0-B" description="Jusqu'à 100% d'exonération de taxe foncière pendant 3 ans après des travaux de rénovation énergétique. Vérifiez votre éligibilité gratuitement." />
      <Header />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-green-50 via-background to-primary/5 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="outline" className="mb-4 border-green-300 text-green-700">
              Art. 1383-0-B CGI
            </Badge>
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Exonération de taxe foncière
            </h1>
            <p className="text-lg text-muted-foreground">
              Bénéficiez d'une exonération de 50% à 100% pendant 3 ans après des travaux 
              de rénovation énergétique.
            </p>
          </div>
        </div>
      </section>

      {/* Contenu principal */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          {/* Indicateur d'étapes */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {steps.map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 ${step === s ? 'text-primary' : 'text-muted-foreground'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                    ${step === s ? 'bg-primary text-primary-foreground' : 
                      steps.indexOf(step) > i ? 'bg-green-100 text-green-600' : 'bg-muted'}`}>
                    {steps.indexOf(step) > i ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                  </div>
                  <span className="hidden md:inline text-sm">{stepLabels[s]}</span>
                </div>
                {i < steps.length - 1 && <div className="w-8 h-0.5 bg-muted" />}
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
              disabled={step === 'eligibilite'}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Précédent
            </Button>

            {step !== 'dossier' && (
              <Button 
                onClick={handleNext} 
                disabled={isLoading || (step === 'resultats' && !result?.eligible)} 
                className="gap-2"
              >
                {isLoading ? 'Chargement...' : step === 'resultats' ? 'Constituer mon dossier' : 'Suivant'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}

            {step === 'dossier' && (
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

export default ExonerationRenovation;
