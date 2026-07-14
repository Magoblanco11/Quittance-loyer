import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { CategoryAutodiagnostic } from "@/components/CategoryAutodiagnostic";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Home, Building, Euro, ArrowRight, ArrowLeft, Info, Calculator, FileText, CheckCircle2, AlertCircle, Save, Crown, Gem, Star, ThumbsUp, Minus, Wrench, AlertTriangle, XCircle, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { 
  VisualOptionSelector, 
  ETAT_ENTRETIEN_OPTIONS, 
  SITUATION_GENERALE_OPTIONS, 
  SITUATION_PARTICULIERE_OPTIONS 
} from "@/components/ui/VisualOptionSelector";

import { useNavigate, useSearchParams } from "react-router-dom";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { useToast } from "@/hooks/use-toast";
import { useUnsavedChangesWarning } from "@/hooks/useUnsavedChangesWarning";
import { supabase } from "@/integrations/supabase/client";
import {
  calculerVLCHabitation,
  HabitationPropertyData,
  VLCHabitationResult,
  CATEGORIES_HABITATION,
  COEFFICIENTS_ENTRETIEN,
  COEFFICIENTS_SITUATION_GENERALE,
  COEFFICIENTS_SITUATION_PARTICULIERE,
  getCoeffsDependances,
  getCoeffsDependancesIsolees,
  CATEGORIES_DEPENDANCES,
  type CategorieDependance,
} from "@/lib/vlcHabitationCalculations";
import { getDepartementDependancesOverride } from "@/lib/departementCoefficientsService";
import { getCoefficientActualisation, NOMS_DEPARTEMENTS, extractDepartementFromCodePostal } from "@/lib/coefficientsActualisationService";
import { FiscaliteTauxService } from "@/lib/fiscaliteTauxService";
import { CommunalTarifService, type TarifsDependances } from "@/lib/communalTarifService";
import { COEFFICIENT_REVALORISATION_2026 } from "@/lib/coefficientsRevalorisationService";
import { CrossSellSection } from "@/components/CrossSellSection";
import { INSEEService } from "@/lib/inseeService";
import TarifCommunalInfo from "@/components/TarifCommunalInfo";
import { InfoTooltip } from "@/components/ui/info-tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { saveLocalDossier, type LocalDossierFormData, type LocalDossierVLCResult } from "@/lib/localDossierService";
import { trackEvent, trackEmailSubmitted, trackContestationStarted } from "@/lib/analyticsService";
import { EmailInput } from "@/components/ui/EmailInput";
import { validateEmail, strictEmailSchema } from "@/lib/emailValidationSchema";

/**
 * Formulaire de calcul VLC 1970 pour LOCAUX D'HABITATION
 * (maisons, appartements)
 * 
 * ⚠️ NE PAS UTILISER pour les locaux professionnels (voir SimplifiedRVLForm)
 */

const CATEGORIES_TO_IMPRESSION: Record<string, string> = { '1': 'grand_luxe', '2': 'luxe', '3': 'tres_confortable', '4': 'confortable', '5': 'assez_confortable', '6': 'ordinaire', '7': 'mediocre', '8': 'tres_mediocre' };

export const HabitationVLCForm = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 5; // 5 étapes : Adresse, Surfaces, Confort, Caractéristiques, Résultats + validation
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillAddress = searchParams.get('address') ?? '';
  const crossSellRef = useRef<HTMLDivElement>(null);
  const adminNotifiedRef = useRef(false);
  const resultTrackedRef = useRef(false);
  const notifyAdminTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const { toast } = useToast();
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Récupérer l'utilisateur authentifié
  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setCurrentUser(user);
    };
    getUser();
  }, []);

  // Point 1: Scroll en haut du formulaire à chaque changement d'étape
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  // Auto-valider l'adresse pré-remplie depuis la landing page
  useEffect(() => {
    if (!prefillAddress) return;
    const autoValidate = async () => {
      try {
        // Parse "RUE, CP VILLE" → parties séparées pour validateAddress (BAN sans autocomplete=1)
        const parts = prefillAddress.split(', ');
        const street = parts[0] ?? prefillAddress;
        const rest = parts[1] ?? '';
        const spaceIdx = rest.indexOf(' ');
        const postalCode = spaceIdx > 0 ? rest.slice(0, spaceIdx) : '';
        const city = spaceIdx > 0 ? rest.slice(spaceIdx + 1) : rest;

        const r = await INSEEService.validateAddress(street, postalCode || undefined, city || undefined);
        if (r) {
          handleAddressValidated({
            address: r.adresse,
            postcode: r.codePostal,
            postalCode: r.codePostal,
            city: r.ville,
            latitude: r.latitude,
            longitude: r.longitude,
            manual_address: false,
            codeInsee: r.codeInsee,
          });
        }
      } catch (e) {
        console.error('Auto-validation adresse landing page:', e);
      }
    };
    autoValidate();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // État du formulaire
  const [formData, setFormData] = useState({
    // Étape 1: Adresse
    address: prefillAddress,
    postalCode: '',
    city: '',
    propertyType: 'maison' as 'maison' | 'appartement',
    email: '',
    
    // Étape 2: Surfaces - Partie principale
    surface_principale: '',
    surface_mansardee: '',  // Surface avec hauteur < 1.80m (combles, mansardes)
    
    // Étape 2: Dépendances INCORPORÉES (reliées au bâtiment)
    caves: '',
    greniers: '',
    grenier_amenageable: false,  // Grenier aménageable (coefficient distinct selon codification départementale, ex. SIP 91)
    terrasses: '',
    balcons: '',
    garages_attenants: '',
    remises: '',
    buanderies: '',
    veranda: '',
    loggias: '',                 // Loggia / terrasse couverte / pergola

    // Étape 2: Dépendances ISOLÉES (séparées du bâtiment)
    garage_detache: '',
    garage_detache_categorie: '',  // Legacy 1-8 (aucune UI, conservé pour anciens dossiers)
    garage_detache_type: '' as '' | CategorieDependance,  // A/B/C/D — nomenclature dépendances DGFiP
    piscine_surface: '',
    piscine_chauffee: false,
    piscine_categorie: 'C' as 'AA' | 'A' | 'B' | 'C' | 'D',
    piscine_fixee_au_sol: true,
    abri_jardin: '',
    cave_isolee: '',           // NOUVEAU
    cellier_isole: '',         // NOUVEAU
    buanderie_isolee: '',      // NOUVEAU
    terrasse_isolee: '',       // NOUVEAU
    
    // Étape 3: Confort (équivalences superficielles)
    eau_courante: true,
    gaz: false,
    electricite: true,
    tout_a_legout: true,
    vide_ordures: false,
    ascenseur: false,       // +2 m² (appartements uniquement)
    baignoires: '0',
    douches: '0',
    lavabos: '0',
    wc: '0',
    pieces_chauffees: '0',
    
    // Étape 4: Caractéristiques et état
    categorie: '' as string,
    caractere_architectural: 'ordinaire',
    impression_ensemble: 'ordinaire',
    etat_entretien: 'assez_bon',
    situation_generale: 'normale',
    situation_particuliere: 'normale',
    
    // Coefficients
    coefficient_actualisation: '',
    tarif_communal_m2: '',
    
    // Taux d'imposition
    taux_communal: '',
    taux_intercommunal: '',
    taux_ordures_menageres: '',
    taux_gemapi: '',
    taux_tse: '',
    
    // Taxe actuelle
    taxe_fonciere_actuelle: '',
    taxYear: new Date().getFullYear().toString(),
  });

  const [validatedAddress, setValidatedAddress] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vlcResult, setVlcResult] = useState<VLCHabitationResult | null>(null);
  const [detectedDepartement, setDetectedDepartement] = useState<{ code: string; nom: string; coefficient: number } | null>(null);
  
  const [isSaved, setIsSaved] = useState(false);
  const [showSavedBadge, setShowSavedBadge] = useState(false);
  const [displayedSavings, setDisplayedSavings] = useState(0);
  const [isCalculating, setIsCalculating] = useState(false);
  
  // État pour la détection automatique de zone géographique (grande agglomération)
  const [communePopulation, setCommunePopulation] = useState<number | null>(null);
  const [isGrandeAgglomeration, setIsGrandeAgglomeration] = useState(false);
  // Tarifs officiels des dépendances de la commune (dataset DGFiP nature_locaux="D", cat. A/B/C/D)
  const [tarifsDependancesD, setTarifsDependancesD] = useState<TarifsDependances | null>(null);
  const [autodiagAnswers, setAutodiagAnswers] = useState<Record<string, string>>({});
  const [dpeClasse, setDpeClasse] = useState('');
  const [fiscalDataError, setFiscalDataError] = useState(false);
  const [tarifNationalFallback, setTarifNationalFallback] = useState(false);

  // Code département pour la codification des coefficients de dépendances (ex. SIP 91).
  // Priorité : département détecté via INSEE, sinon extraction depuis le code postal.
  const departementCode = useMemo(() => {
    if (detectedDepartement?.code) return detectedDepartement.code;
    const fromCodePostal = extractDepartementFromCodePostal(formData.postalCode);
    return fromCodePostal || undefined;
  }, [detectedDepartement, formData.postalCode]);

  // Coefficients affichés dans le formulaire — même source que le calcul
  // (getCoeffsDependances / getCoeffsDependancesIsolees), garantit affichage = calcul
  const coeffsDep = useMemo(
    () => getCoeffsDependances(isGrandeAgglomeration, departementCode),
    [isGrandeAgglomeration, departementCode]
  );
  const coeffsIso = useMemo(
    () => getCoeffsDependancesIsolees(departementCode, isGrandeAgglomeration),
    [departementCode, isGrandeAgglomeration]
  );
  const departementOverride = useMemo(
    () => getDepartementDependancesOverride(departementCode),
    [departementCode]
  );

  // Tarif dépendance résolu pour le type de garage/parking sélectionné (affichage
  // et calcul partagent CommunalTarifService.resolveTarifDependance → jamais de divergence)
  const garageTarifResolu = formData.garage_detache_type
    ? CommunalTarifService.resolveTarifDependance(tarifsDependancesD, formData.garage_detache_type)
    : null;

  // Sélecteur de type de garage/parking (nomenclature A/B/C/D) + tarif résolu —
  // partagé entre le bloc appartement (section B) et le bloc maison (section C)
  const renderGarageTypeSelector = () => (
    <div className="space-y-1">
      <Select
        value={formData.garage_detache_type || 'none'}
        onValueChange={(v) => handleInputChange('garage_detache_type', v === 'none' ? '' : v)}
      >
        <SelectTrigger className="h-8 text-xs max-w-[280px]">
          <SelectValue placeholder="Type de garage / parking (optionnel)" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="none">Non précisé (tarif habitation)</SelectItem>
          <SelectItem value="A">Garage fermé (cat. A)</SelectItem>
          <SelectItem value="B">Box (cat. B)</SelectItem>
          <SelectItem value="C">Parking en sous-sol (cat. C)</SelectItem>
          <SelectItem value="D">Parking extérieur (cat. D)</SelectItem>
        </SelectContent>
      </Select>
      {formData.garage_detache_type && (
        <p className="text-xs text-muted-foreground">
          Surface forfaitaire usuelle : {CATEGORIES_DEPENDANCES[formData.garage_detache_type].forfait_m2} m²
          (place handicapé 15 m², garage double 24 m²)
          {!(parseFloat(formData.garage_detache) > 0) && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-5 px-2 ml-1 text-xs"
              onClick={() => handleInputChange('garage_detache', String(CATEGORIES_DEPENDANCES[formData.garage_detache_type as CategorieDependance].forfait_m2))}
            >
              Utiliser {CATEGORIES_DEPENDANCES[formData.garage_detache_type].forfait_m2} m²
            </Button>
          )}
        </p>
      )}
      {formData.garage_detache_type && parseFloat(formData.garage_detache) > 0 && (
        garageTarifResolu ? (
          <p className="text-xs text-green-700 dark:text-green-400">
            {garageTarifResolu.source === 'categorie' ? (
              <>✓ Tarif dépendance DGFiP : <strong>{garageTarifResolu.tarif.toFixed(2)} €/m²</strong> (cat. {formData.garage_detache_type} — {CATEGORIES_DEPENDANCES[formData.garage_detache_type].libelle})</>
            ) : (
              <>Tarif dépendance DGFiP (moyenne de la commune, cat. {formData.garage_detache_type} non tarifée) : <strong>{garageTarifResolu.tarif.toFixed(2)} €/m²</strong></>
            )}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">
            Tarif dépendance non disponible pour cette commune — le tarif habitation communal est utilisé.
          </p>
        )
      )}
    </div>
  );

  // Détecter si le formulaire a des données non sauvegardées
  const hasUnsavedChanges = useMemo(() => {
    // Ne pas alerter si le formulaire vient d'être sauvegardé
    if (isSaved) return false;
    
    // Vérifier si l'utilisateur a commencé à remplir le formulaire
    const hasAddress = formData.address.trim() !== '' || formData.city.trim() !== '';
    const hasSurface = formData.surface_principale !== '' && parseFloat(formData.surface_principale) > 0;
    
    return hasAddress || hasSurface;
  }, [formData.address, formData.city, formData.surface_principale, isSaved]);

  // Activer l'alerte de navigation
  useUnsavedChangesWarning(
    hasUnsavedChanges,
    "Attention ! Vous avez des données de formulaire non sauvegardées. Si vous quittez cette page, vos informations seront perdues. Voulez-vous vraiment quitter ?"
  );

  // Auto-récupérer les données fiscales et la population quand l'adresse est validée
  useEffect(() => {
    const fetchFiscalData = async () => {
      if (validatedAddress?.codeInsee) {
        console.log('🔍 Récupération données fiscales pour INSEE:', validatedAddress.codeInsee);
        setFiscalDataError(false);
        setTarifNationalFallback(false);

        try {
          // Récupérer la population de la commune (pour coefficients dépendances)
          const population = await INSEEService.getPopulationByCodeInsee(validatedAddress.codeInsee);
          setCommunePopulation(population);
          const grandeAgglo = INSEEService.isGrandeAgglomeration(population);
          setIsGrandeAgglomeration(grandeAgglo);
          
          console.log(
            `📍 Commune: ${validatedAddress.city || validatedAddress.ville} | ` +
            `Population: ${population?.toLocaleString() || 'N/A'} | ` +
            `Grande agglomération: ${grandeAgglo ? 'Oui' : 'Non'}`
          );
          
          // Coefficient d'actualisation départemental
          const coeffActualisation = getCoefficientActualisation(validatedAddress.codeInsee);
          if (coeffActualisation) {
            setDetectedDepartement({
              code: coeffActualisation.departement,
              nom: coeffActualisation.nomDepartement,
              coefficient: coeffActualisation.coefficient
            });
            setFormData(prev => ({
              ...prev,
              coefficient_actualisation: coeffActualisation.coefficient.toFixed(2)
            }));
          }
          
          // Taux de fiscalité locale (incluant TEOM, GEMAPI, TSE)
          // Utiliser exercice fiscal = taxYear ou fallback 2024
          const exerciceFiscal = parseInt(formData.taxYear) || new Date().getFullYear();
          let fiscaliteData = await FiscaliteTauxService.getTauxByCodeInsee(validatedAddress.codeInsee, exerciceFiscal);
          
          // Fallback: essayer 2024 si pas de données pour l'exercice demandé
          if (!fiscaliteData && exerciceFiscal !== 2024) {
            console.log('⚠️ Pas de données fiscales pour', exerciceFiscal, ', tentative avec 2024...');
            fiscaliteData = await FiscaliteTauxService.getTauxByCodeInsee(validatedAddress.codeInsee, 2024);
          }
          
          if (fiscaliteData) {
            console.log('📋 Taxes annexes récupérées - TEOM:', fiscaliteData.tauxTEOM, '% | GEMAPI:', fiscaliteData.tauxGEMAPI, '% | TSE:', fiscaliteData.tauxTSE, '%');
            setFormData(prev => ({
              ...prev,
              taux_communal: fiscaliteData.tauxCommunal.toFixed(2),
              taux_intercommunal: fiscaliteData.tauxIntercommunal.toFixed(2),
              taux_ordures_menageres: fiscaliteData.tauxTEOM > 0 ? fiscaliteData.tauxTEOM.toFixed(3) : '',
              taux_gemapi: fiscaliteData.tauxGEMAPI > 0 ? fiscaliteData.tauxGEMAPI.toFixed(3) : '',
              taux_tse: fiscaliteData.tauxTSE > 0 ? fiscaliteData.tauxTSE.toFixed(3) : ''
            }));
          } else {
            console.warn('⚠️ Aucune donnée fiscale trouvée pour', validatedAddress.codeInsee);
            setFiscalDataError(true);
          }

          // Tarif officiel DGFIP €/m² par commune (source: dataset descriptif-tarifs-des-locaux-d-habitation)
          // On passe la catégorie numérique (1-8) et le code nature (M=maison, A=appartement)
          const natureCode = formData.propertyType === 'maison' ? 'M' : 'A';
          const tarifData = await CommunalTarifService.getTarifByCodeInsee(
            validatedAddress.codeInsee,
            formData.categorie || undefined,
            natureCode,
            validatedAddress.city || undefined
          );
          if (tarifData?.tarif_m2) {
            console.log('🏠 Tarif DGFIP commune récupéré:', tarifData.tarif_m2, '€/m² (', tarifData.reliability, ')');
            setFormData(prev => ({
              ...prev,
              tarif_communal_m2: tarifData.tarif_m2.toFixed(2)
            }));
          } else {
            console.log('ℹ️ Pas de tarif communal DGFIP, utilisation du tarif national de référence par catégorie');
            setTarifNationalFallback(true);
          }
        } catch (error) {
          console.error('❌ Erreur récupération données fiscales:', error);
          setFiscalDataError(true);
        }
      }
    };
    
    fetchFiscalData();
  // formData.taxYear, formData.categorie, formData.propertyType : recharger les taux quand ces valeurs changent
  }, [validatedAddress, formData.propertyType, formData.taxYear, formData.categorie]);

  // Calculer la VLC quand on arrive à l'étape 5 avec animation "Calcul en cours"
  useEffect(() => {
    if (step === 5) {
      setIsCalculating(true);
      const timer = setTimeout(() => {
        calculateVLC();
        setIsCalculating(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [step]);

  // Notification admin dès que le résultat s'affiche (pas seulement au clic "Lancer ma réclamation")
  // — capte aussi les prospects qui consultent leur résultat sans poursuivre.
  // Debounce : laisse le recalcul automatique (taux DGFiP async, useEffect ci-dessous) se stabiliser
  // avant d'envoyer, pour notifier avec les chiffres définitifs. Garde anti-doublon : un seul envoi/session.
  useEffect(() => {
    if (step !== 5 || isCalculating || !vlcResult || adminNotifiedRef.current) return;

    if (notifyAdminTimerRef.current) clearTimeout(notifyAdminTimerRef.current);
    notifyAdminTimerRef.current = setTimeout(() => {
      adminNotifiedRef.current = true;
      const taxes = vlcResult.taxes ? {
        communale: vlcResult.taxes.communale?.montant,
        taux_communal: vlcResult.taxes.communale?.taux,
        intercommunale: vlcResult.taxes.intercommunale?.montant,
        taux_intercommunal: vlcResult.taxes.intercommunale?.taux,
        teom: vlcResult.taxes.ordures_menageres?.montant,
        taux_teom: vlcResult.taxes.ordures_menageres?.taux,
        gemapi: vlcResult.taxes.gemapi?.montant,
        taux_gemapi: vlcResult.taxes.gemapi?.taux,
        tse: vlcResult.taxes.tse?.montant,
        taux_tse: vlcResult.taxes.tse?.taux,
        frais_gestion: (vlcResult.taxes.frais_gestion_communal || 0) + (vlcResult.taxes.frais_gestion_autres || 0),
      } : null;

      supabase.functions.invoke('notify-calc-admin', {
        body: {
          address: formData.address,
          city: formData.city,
          postalCode: formData.postalCode,
          email: formData.email || null,
          categorie: formData.categorie || null,
          etat_entretien: formData.etat_entretien || null,
          taxYear: formData.taxYear ? Number(formData.taxYear) : null,
          taxe_fonciere_actuelle: formData.taxe_fonciere_actuelle ? Number(formData.taxe_fonciere_actuelle) : null,
          taxe_fonciere_estimee: vlcResult.taxe_fonciere_estimee,
          vlc_1970: vlcResult.vlc_1970 ?? null,
          vlc_actualisee: vlcResult.vlc_actualisee,
          surface_ponderee_totale: vlcResult.surface_ponderee_totale,
          tarif_m2: vlcResult.tarif_m2 ?? null,
          surpaiement_potentiel: vlcResult.comparaison.surpaiement_potentiel,
          difference: vlcResult.comparaison.difference ?? null,
          propertyType: formData.propertyType || null,
          taxes,
        },
      }).catch(() => {});
    }, 4000);

    return () => {
      if (notifyAdminTimerRef.current) clearTimeout(notifyAdminTimerRef.current);
    };
  }, [step, isCalculating, vlcResult]);

  // Tracking funnel : résultat affiché (un seul événement par session de formulaire)
  useEffect(() => {
    if (step !== 5 || isCalculating || !vlcResult || resultTrackedRef.current) return;
    resultTrackedRef.current = true;
    trackEvent('vlc_result_shown', {
      form: 'vlc_habitation',
      surpaiement_potentiel: vlcResult.comparaison?.surpaiement_potentiel ?? false,
      difference: vlcResult.comparaison?.difference ?? null,
    });
  }, [step, isCalculating, vlcResult]);

  // Recalculer automatiquement quand les taux fiscaux arrivent (fix race condition)
  useEffect(() => {
    if (step >= 5 && (parseFloat(formData.taux_communal) > 0 || parseFloat(formData.taux_intercommunal) > 0)) {
      console.log('🔄 Recalcul VLC suite à mise à jour des taux fiscaux');
      calculateVLC();
    }
  }, [formData.taux_communal, formData.taux_intercommunal, formData.taux_ordures_menageres, formData.taux_gemapi, formData.taux_tse]);

  // Refetch category-specific tariff when the user selects their property category (step 4)
  useEffect(() => {
    if (!validatedAddress?.codeInsee || !formData.categorie) return;
    CommunalTarifService.getTarifByCodeInsee(
      validatedAddress.codeInsee,
      formData.categorie,
      formData.propertyType === 'maison' ? 'M' : 'A',
      validatedAddress.city || undefined
    ).then(tarifData => {
      if (tarifData?.tarif_m2) {
        console.log('🏠 Tarif DGFIP affiné par catégorie', formData.categorie, ':', tarifData.tarif_m2, '€/m²');
        setFormData(prev => ({ ...prev, tarif_communal_m2: tarifData.tarif_m2.toFixed(2) }));
      }
    });
  }, [validatedAddress, formData.categorie, formData.propertyType]);

  // Recalculer automatiquement quand les champs clés changent pendant l'étape 5
  useEffect(() => {
    if (step < 5) return;
    calculateVLC();
  }, [
    formData.caves, formData.greniers, formData.grenier_amenageable, formData.terrasses, formData.balcons,
    formData.garages_attenants, formData.remises, formData.buanderies, formData.veranda, formData.loggias,
    formData.garage_detache, formData.garage_detache_type, tarifsDependancesD,
    formData.surface_principale, formData.surface_mansardee,
    formData.etat_entretien, formData.situation_generale, formData.situation_particuliere,
  ]);

  // Tarifs dépendances DGFiP (nature_locaux="D") de la commune — effet dédié keyed
  // uniquement sur le code INSEE (l'effet adresse principal re-run sur propertyType/
  // catégorie et multiplierait les appels). Le flag cancelled neutralise la réponse
  // d'une adresse précédente si l'utilisateur re-valide entre-temps.
  useEffect(() => {
    if (!validatedAddress?.codeInsee) {
      setTarifsDependancesD(null);
      return;
    }
    let cancelled = false;
    CommunalTarifService.getTarifsDependancesParCategorie(validatedAddress.codeInsee)
      .then((tarifs) => { if (!cancelled) setTarifsDependancesD(tarifs); })
      .catch(() => { if (!cancelled) setTarifsDependancesD(null); });
    return () => { cancelled = true; };
  }, [validatedAddress?.codeInsee]);

  // Animation du compteur pour les économies
  useEffect(() => {
    if (vlcResult?.comparaison?.surpaiement_potentiel && vlcResult.comparaison.difference > 0) {
      const targetValue = vlcResult.comparaison.difference;
      const duration = 1500; // 1.5 secondes
      const steps = 60;
      const increment = targetValue / steps;
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= targetValue) {
          setDisplayedSavings(targetValue);
          clearInterval(timer);
        } else {
          setDisplayedSavings(current);
        }
      }, duration / steps);
      
      return () => clearInterval(timer);
    }
  }, [vlcResult]);

  // Show saved badge temporarily
  const showSavedIndicator = () => {
    setShowSavedBadge(true);
    setTimeout(() => setShowSavedBadge(false), 3000);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    showSavedIndicator(); // Show save indicator on change
  };

  const handleAddressValidated = (addressData: any) => {
    setValidatedAddress(addressData);
    setFormData(prev => ({
      ...prev,
      address: addressData.address || '',
      postalCode: addressData.postalCode || addressData.postcode || '',
      city: addressData.city || addressData.ville || '',
      tarif_communal_m2: ''
    }));
  };

  const calculateVLC = () => {
    // Construction des dépendances isolées si renseignées
    const dependancesIsolees: HabitationPropertyData['dependances_isolees'] = {};
    
    if (parseFloat(formData.garage_detache) > 0) {
      const garageType = formData.garage_detache_type || undefined;
      const tarifDependanceResolu = garageType
        ? CommunalTarifService.resolveTarifDependance(tarifsDependancesD, garageType)
        : null;
      dependancesIsolees.garage_detache = {
        surface: parseFloat(formData.garage_detache),
        categorie: formData.garage_detache_categorie ? parseInt(formData.garage_detache_categorie) : undefined, // legacy
        categorie_dependance: garageType,
        tarif_dependance_m2: tarifDependanceResolu?.tarif,
      };
    }
    
    if (parseFloat(formData.piscine_surface) > 0 && formData.piscine_fixee_au_sol !== false) {
      dependancesIsolees.piscine = {
        surface: parseFloat(formData.piscine_surface),
        chauffee: formData.piscine_chauffee,
        categorie: formData.piscine_categorie
      };
    }
    
    if (parseFloat(formData.abri_jardin) > 0) {
      dependancesIsolees.abri_jardin = parseFloat(formData.abri_jardin);
    }

    // Nouvelles dépendances isolées
    if (parseFloat(formData.cave_isolee) > 0) {
      dependancesIsolees.cave_isolee = parseFloat(formData.cave_isolee);
    }
    if (parseFloat(formData.cellier_isole) > 0) {
      dependancesIsolees.cellier_isole = parseFloat(formData.cellier_isole);
    }
    if (parseFloat(formData.buanderie_isolee) > 0) {
      dependancesIsolees.buanderie_isolee = parseFloat(formData.buanderie_isolee);
    }
    if (parseFloat(formData.terrasse_isolee) > 0) {
      dependancesIsolees.terrasse_isolee = parseFloat(formData.terrasse_isolee);
    }

    const propertyData: HabitationPropertyData = {
      address: formData.address,
      postal_code: formData.postalCode,
      city: formData.city,
      code_insee: validatedAddress?.codeInsee,
      property_type: formData.propertyType,
      is_grande_agglomeration: isGrandeAgglomeration,  // Coefficients dépendances selon zone
      departement: departementCode,                    // Codification départementale (ex. SIP 91)
      surface_principale: parseFloat(formData.surface_principale) || 0,
      dependances: {
        caves: parseFloat(formData.caves) || 0,
        greniers: parseFloat(formData.greniers) || 0,
        grenier_amenageable: formData.grenier_amenageable,
        terrasses: parseFloat(formData.terrasses) || 0,
        balcons: parseFloat(formData.balcons) || 0,
        garages_attenants: parseFloat(formData.garages_attenants) || 0,
        remises: parseFloat(formData.remises) || 0,
        buanderies: parseFloat(formData.buanderies) || 0,
        veranda: parseFloat(formData.veranda) || 0,
        loggias: parseFloat(formData.loggias) || 0,
      },
      dependances_isolees: Object.keys(dependancesIsolees).length > 0 ? dependancesIsolees : undefined,
      categorie: formData.categorie ? parseInt(formData.categorie) : undefined,
      confort: {
        eau_courante: formData.eau_courante,
        gaz: formData.gaz,
        electricite: formData.electricite,
        tout_a_legout: formData.tout_a_legout,
        vide_ordures: formData.vide_ordures,
        ascenseur: formData.ascenseur,
        baignoires: parseInt(formData.baignoires) || 0,
        douches: parseInt(formData.douches) || 0,
        lavabos: parseInt(formData.lavabos) || 0,
        wc: parseInt(formData.wc) || 0,
        pieces_chauffees: parseInt(formData.pieces_chauffees) || 0,
      },
      surface_mansardee: parseFloat(formData.surface_mansardee) || 0,
      etat_entretien: formData.etat_entretien as any,
      situation_generale: formData.situation_generale as any,
      situation_particuliere: formData.situation_particuliere as any,
      caractere_architectural: formData.caractere_architectural as any,
      impression_ensemble: CATEGORIES_TO_IMPRESSION[formData.categorie] || formData.impression_ensemble as any,
      coefficient_actualisation: parseFloat(formData.coefficient_actualisation) || 1.00,
      tarif_communal_m2: parseFloat(formData.tarif_communal_m2) || undefined,
      taux_communal: parseFloat(formData.taux_communal) || 0,
      taux_intercommunal: parseFloat(formData.taux_intercommunal) || 0,
      taux_ordures_menageres: parseFloat(formData.taux_ordures_menageres) || 0,
      taux_gemapi: parseFloat(formData.taux_gemapi) || 0,
      taux_tse: parseFloat(formData.taux_tse) || 0,
      taxe_fonciere_actuelle: parseFloat(formData.taxe_fonciere_actuelle) || undefined,
    };

    const result = calculerVLCHabitation(propertyData);
    setVlcResult(result);

    // Alerte admin si taxe estimée = 0€
    if (result.taxe_fonciere_estimee === 0) {
      import('@/lib/adminAlertService').then(({ sendZeroTaxAlert }) => {
        sendZeroTaxAlert({
          formulaire: 'habitation',
          address: formData.address,
          postal_code: formData.postalCode,
          city: formData.city,
          code_insee: validatedAddress?.codeInsee,
          taux_communal: parseFloat(formData.taux_communal) || 0,
          taux_intercommunal: parseFloat(formData.taux_intercommunal) || 0,
          taux_teom: parseFloat(formData.taux_ordures_menageres) || 0,
          taux_gemapi: parseFloat(formData.taux_gemapi) || 0,
          taux_tse: parseFloat(formData.taux_tse) || 0,
          coefficient_actualisation: parseFloat(formData.coefficient_actualisation) || 0,
          taxe_fonciere_estimee: 0,
          annee_fiscale: formData.taxYear,
          surface_principale: parseFloat(formData.surface_principale) || 0,
          user_id: currentUser?.id,
        });
      });
    }
  };


  const handleSubmit = async () => {
    if (!vlcResult) return;
    
    setIsSubmitting(true);
    try {
      // Préparer les données du formulaire pour la sauvegarde locale
      const localFormData: LocalDossierFormData = {
        address: formData.address,
        postalCode: formData.postalCode,
        city: formData.city,
        propertyType: formData.propertyType,
        email: formData.email,
        surface_principale: formData.surface_principale,
        caves: formData.caves,
        greniers: formData.greniers,
        grenier_amenageable: formData.grenier_amenageable,
        terrasses: formData.terrasses,
        balcons: formData.balcons,
        garages_attenants: formData.garages_attenants,
        remises: formData.remises,
        buanderies: formData.buanderies,
        veranda: formData.veranda,
        loggias: formData.loggias,
        garage_detache: formData.garage_detache,
        piscine_surface: formData.piscine_surface,
        piscine_chauffee: formData.piscine_chauffee,
        abri_jardin: formData.abri_jardin,
        eau_courante: formData.eau_courante,
        gaz: formData.gaz,
        electricite: formData.electricite,
        tout_a_legout: formData.tout_a_legout,
        vide_ordures: formData.vide_ordures,
        ascenseur: formData.ascenseur,
        baignoires: formData.baignoires,
        douches: formData.douches,
        lavabos: formData.lavabos,
        wc: formData.wc,
        pieces_chauffees: formData.pieces_chauffees,
        // Dépendances isolées complètes
        cave_isolee: formData.cave_isolee,
        cellier_isole: formData.cellier_isole,
        buanderie_isolee: formData.buanderie_isolee,
        terrasse_isolee: formData.terrasse_isolee,
        garage_detache_categorie: formData.garage_detache_categorie,
        garage_detache_type: formData.garage_detache_type,
        piscine_categorie: formData.piscine_categorie,
        // Surfaces
        surface_mansardee: formData.surface_mansardee,
        // Caractéristiques
        categorie: formData.categorie,
        caractere_architectural: formData.caractere_architectural,
        impression_ensemble: CATEGORIES_TO_IMPRESSION[formData.categorie] || formData.impression_ensemble,
        etat_entretien: formData.etat_entretien,
        situation_generale: formData.situation_generale,
        situation_particuliere: formData.situation_particuliere,
        dpeClasse: dpeClasse,
        taxe_fonciere_actuelle: formData.taxe_fonciere_actuelle,
        taxYear: formData.taxYear,
      };

      // Préparer les résultats VLC
      const localVlcResult: LocalDossierVLCResult = {
        surface_ponderee_totale: vlcResult.surface_ponderee_totale,
        correctif_ensemble: vlcResult.correctif_ensemble?.total || 1,
        vlb_1970: vlcResult.vlc_1970 / (vlcResult.correctif_ensemble?.total || 1),
        vlc_1970: vlcResult.vlc_1970,
        rvl_actualisee: vlcResult.vlc_actualisee,
        base_imposition: vlcResult.vlc_actualisee * 0.5,
        taxe_fonciere_estimee: vlcResult.taxe_fonciere_estimee,
        categorie: vlcResult.categorie?.numero,
        tarif_m2: vlcResult.tarif_m2,
        // Détails du correctif d'ensemble (nécessaires pour le PDF §3)
        correctif_ensemble_details: {
          entretien: vlcResult.correctif_ensemble?.coefficient_entretien || 1,
          situation_generale: vlcResult.correctif_ensemble?.situation_generale || 0,
          situation_particuliere: vlcResult.correctif_ensemble?.situation_particuliere || 0,
          total: vlcResult.correctif_ensemble?.total || 1,
        },
        // Détail des taxes (format attendu par PDF §7)
        taxes: vlcResult.taxes ? {
          communale: vlcResult.taxes.communale?.montant,
          taux_communal: vlcResult.taxes.communale?.taux,
          intercommunale: vlcResult.taxes.intercommunale?.montant,
          taux_intercommunal: vlcResult.taxes.intercommunale?.taux,
          teom: vlcResult.taxes.ordures_menageres?.montant,
          taux_teom: vlcResult.taxes.ordures_menageres?.taux,
          gemapi: vlcResult.taxes.gemapi?.montant,
          taux_gemapi: vlcResult.taxes.gemapi?.taux,
          tse: vlcResult.taxes.tse?.montant,
          taux_tse: vlcResult.taxes.tse?.taux,
          frais_gestion: (vlcResult.taxes.frais_gestion_communal || 0) + (vlcResult.taxes.frais_gestion_autres || 0),
        } : undefined,
        // Surface principale pondérée avec détail des tranches (pour PDF §1)
        surface_principale: {
          surface_reelle: vlcResult.surface_principale.surface_reelle,
          surface_ponderee: vlcResult.surface_principale.surface_ponderee,
          details_tranches: vlcResult.surface_principale.details_tranches,
        },
        // Dépendances incorporées (pour PDF §2)
        surface_dependances: vlcResult.surface_dependances,
        // Dépendances isolées et équivalences (pour PDF §2bis et §4)
        dependances_isolees: vlcResult.dependances_isolees,
        equivalences_superficielles: vlcResult.equivalences_superficielles,
        // Coefficient d'actualisation (pour PDF §6)
        coefficient_actualisation: vlcResult.coefficient_actualisation,
        coefficient_revalorisation: vlcResult.coefficient_revalorisation,
        // Store abandon reason if gap is negative (user pays less than estimate)
        ...(vlcResult.comparaison && vlcResult.comparaison.difference < 0
          ? { abandon_reason: 'ecart_negatif' }
          : {}),
      };

      // Sauvegarder localement
      const localId = saveLocalDossier({
        formData: localFormData,
        vlcResult: localVlcResult,
        photos: [],
      });

      // Marquer comme sauvegardé pour désactiver l'alerte de navigation
      setIsSaved(true);

      toast({
        title: "Analyse sauvegardée",
        description: "Votre dossier est enregistré sur cet appareil.",
      });

      // Non-surtaxé : email de parrainage
      if (formData.email && !vlcResult.comparaison.surpaiement_potentiel) {
        supabase.functions.invoke('send-referral-email', {
          body: { email: formData.email },
        }).catch(() => {});
      }
      // Prospect surtaxé : persisté côté serveur par notify-calc-admin (service role)
      // Notification admin déjà envoyée dès l'affichage du résultat (cf. useEffect step===5 ci-dessus,
      // ligne ~329) — pas de second envoi ici pour éviter les doublons.

      // Navigation : contestation directe si surpaiement, comparaison locale sinon
      if (vlcResult.comparaison.surpaiement_potentiel) {
        trackContestationStarted(localId);
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          navigate(`/auth?redirect=/sync-and-contest/${localId}`);
        } else {
          navigate(`/sync-and-contest/${localId}`);
        }
      } else {
        trackEvent('local_comparison_viewed', { form: 'vlc_habitation', local_id: localId });
        navigate(`/comparison/local/${localId}`);
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue lors de l'enregistrement.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    if (step < totalSteps) {
      trackEvent('funnel_step_completed', { form: 'vlc_habitation', step });
      if (step === 1) {
        trackEmailSubmitted('vlc_habitation_form');
      }
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        // Vérifie que l'adresse a été validée (soit via formData, soit via validatedAddress)
        const hasAddress = validatedAddress || (formData.address && formData.postalCode && formData.city);
        const hasValidEmail = formData.email && strictEmailSchema.safeParse(formData.email).success;
        return Boolean(hasAddress && hasValidEmail);
      case 2:
        return parseFloat(formData.surface_principale) > 0;
      case 3:
        // Tous les champs numériques de confort doivent être renseignés (0 est valide)
        const requiredComfortFields = ['baignoires', 'douches', 'lavabos', 'wc', 'pieces_chauffees'];
        return requiredComfortFields.every(field => formData[field as keyof typeof formData] !== '');
      case 4:
        // Point 6: Taxe foncière obligatoire pour comparaison
        return formData.etat_entretien && 
               formData.situation_generale && 
               formData.situation_particuliere &&
               parseFloat(formData.taxe_fonciere_actuelle) > 0;
      case 5:
        // Résultats : VLC doit être calculée
        return vlcResult !== null;
      case 6:
        // Étape finale : VLC doit être disponible
        return vlcResult !== null;
      default:
        return false;
    }
  };

  const progressPercentage = (step / totalSteps) * 100;

  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6 pb-24">
      {/* Header with saved indicator */}
      <div className="text-center space-y-2 relative">
        {showSavedBadge && (
          <div className="absolute top-0 right-0 flex items-center gap-1 bg-success/10 text-success px-3 py-1 rounded-full text-sm animate-fade-in">
            <Save className="w-3 h-3" />
            Brouillon sauvegardé ✓
          </div>
        )}
        <Badge variant="outline" className="text-sm">
          <Home className="w-4 h-4 mr-1" />
          Locaux d'habitation - Méthode Valeur Locative Cadastrale 1970
        </Badge>
        <h1 className="text-2xl font-bold">Calculez votre taxe foncière</h1>
        <p className="text-muted-foreground">
          Méthode officielle pour maisons et appartements
        </p>
      </div>

      {/* Progress */}
      <div className="space-y-3">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Étape {step} sur {totalSteps}</span>
          <span>{Math.round(progressPercentage)}%</span>
        </div>
        <Progress value={progressPercentage} className="h-3" />
        <div className="flex justify-between">
          {['Adresse', 'Surfaces', 'Confort', 'Caractéristiques', 'Résultats', 'Validation'].map((label, index) => {
            const stepNum = index + 1;
            const isActive = step === stepNum;
            const isDone = step > stepNum;
            return (
              <div key={label} className="flex flex-col items-center gap-1">
                <div className={cn(
                  "w-3 h-3 rounded-full transition-all duration-300",
                  isActive && "bg-primary scale-125 ring-2 ring-primary/30",
                  isDone && "bg-primary",
                  !isActive && !isDone && "bg-muted-foreground/30"
                )} />
                <span className={cn(
                  "text-[10px] hidden sm:block transition-colors",
                  isActive && "text-primary font-semibold",
                  isDone && "text-primary",
                  !isActive && !isDone && "text-muted-foreground"
                )}>{label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Étape 1: Adresse */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="w-5 h-5 text-primary" />
              Votre bien immobilier
            </CardTitle>
            <CardDescription>
              Identifiez votre propriété pour récupérer les données fiscales
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label>Type de bien</Label>
                <InfoTooltip>
                      <p className="font-semibold mb-1">Article 324 O du CGI</p>
                      <p className="text-xs">Les coefficients d'importance diffèrent selon le type de logement :</p>
                      <ul className="text-xs mt-1 space-y-1">
                        <li><strong>Maison :</strong> Cat. 3 → 2.10 (0-20m²)</li>
                        <li><strong>Appartement :</strong> Cat. 3 → 1.90 (0-20m²)</li>
                      </ul>
                      <p className="text-xs mt-1 text-muted-foreground">Source: Légifrance</p>
                </InfoTooltip>
              </div>
              <Select
                value={formData.propertyType}
                onValueChange={(v) => handleInputChange('propertyType', v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="maison">Maison individuelle</SelectItem>
                  <SelectItem value="appartement">Appartement</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label>Adresse du bien</Label>
                <InfoTooltip icon={<HelpCircle className="w-4 h-4" />}>
                      <p className="font-semibold mb-1">Pourquoi cette info ?</p>
                      <p className="text-xs">Pour récupérer automatiquement les taux d'imposition communaux officiels (DGFiP) et le coefficient d'actualisation départemental.</p>
                </InfoTooltip>
              </div>
              <AddressAutocomplete
                onChange={handleAddressValidated}
                value={formData.address}
              />
              {formData.address && !validatedAddress && (
                <p className="text-sm text-amber-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  Sélectionnez votre adresse dans la liste déroulante pour continuer.
                </p>
              )}
            </div>

            {validatedAddress && (
              <div className="bg-success/10 border border-success/20 rounded-lg p-4">
                <div className="flex items-center gap-2 text-success font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  Adresse validée
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {validatedAddress.address}, {validatedAddress.postalCode} {validatedAddress.city}
                </p>
                {validatedAddress.codeInsee && (
                  <p className="text-xs text-muted-foreground">
                    Code INSEE: {validatedAddress.codeInsee}
                  </p>
                )}
              </div>
            )}

            {detectedDepartement && (
              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                <div className="text-sm">
                  <span className="font-medium">Département détecté:</span> {detectedDepartement.nom} ({detectedDepartement.code})
                </div>
                <div className="text-sm">
                  <span className="font-medium">Coefficient d'actualisation:</span> {detectedDepartement.coefficient.toFixed(2)}
                </div>
              </div>
            )}

            {/* Affichage de la zone géographique détectée (pour coefficients dépendances) */}
            {communePopulation !== null && validatedAddress && (
              <Alert className={`mt-2 ${isGrandeAgglomeration ? 'border-primary bg-primary/5' : 'border-muted bg-muted/30'}`}>
                <Info className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  <span className="font-medium">{validatedAddress.city || validatedAddress.ville}</span>
                  {' '}({communePopulation.toLocaleString()} habitants) — 
                  {isGrandeAgglomeration 
                    ? <span className="text-primary font-medium"> Grande agglomération (coefficients dépendances majorés)</span>
                    : <span className="text-muted-foreground"> Zone standard (coefficients dépendances standard)</span>}
                </AlertDescription>
              </Alert>
            )}

            {/* Point 2: TarifCommunalInfo masqué pour l'utilisateur final (données internes DGFIP) */}
            {/* <TarifCommunalInfo 
              codeInsee={validatedAddress?.codeInsee}
              postalCode={formData.postalCode}
              propertyType={formData.propertyType}
            /> */}

            <div className="space-y-2">
              <EmailInput
                label={<>Email (pour recevoir votre analyse) <span className="text-destructive">*</span></>}
                value={formData.email}
                onChange={(value) => handleInputChange('email', value)}
                placeholder="votre@email.com"
                required
                showValidation
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Étape 2: Surfaces */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-5 h-5 text-primary" />
              Surfaces du bien
            </CardTitle>
            <CardDescription>
              Renseignez les surfaces selon leur catégorie (Article 324 D, N du CGI)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Section A: Partie principale */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">A</Badge>
                <Label className="text-base font-semibold">Surface principale (hauteur ≥ 1,80 m)</Label>
                <InfoTooltip icon={<HelpCircle className="w-4 h-4" />}>
                      <p className="font-semibold mb-1">Pourquoi cette info ?</p>
                      <p className="text-xs">Nécessaire pour calculer la valeur locative cadastrale selon la méthode officielle (Article 324 O, Annexe III du CGI).</p>
                </InfoTooltip>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={formData.surface_principale}
                  onChange={(e) => handleInputChange('surface_principale', e.target.value)}
                  placeholder="Ex: 91"
                  className="max-w-[150px]"
                />
                <span className="text-muted-foreground">m²</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Surface habitable avec hauteur sous plafond d'au moins 1,80 m.
                <strong> Ne pas inclure les parties mansardées</strong> (à renseigner ci-dessous).
              </p>
              
              {/* Surface mansardée (hauteur < 1.80m) - BOFiP §160 */}
              <div className="mt-4 p-3 bg-muted/30 rounded-lg space-y-2">
                <Label className="text-sm flex items-center gap-2">
                  Surface sous 1,80 m de hauteur (en plus de la surface principale)
                  <InfoTooltip>
                        <p className="font-semibold mb-1">BOFiP IF-TFB-20-10-20-50 §160</p>
                        <p className="text-xs">Les surfaces avec hauteur sous plafond inférieure à 1,80 m
                        (combles aménagés, parties mansardées) sont pondérées à 80%
                        de leur valeur.</p>
                  </InfoTooltip>
                </Label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    value={formData.surface_mansardee}
                    onChange={(e) => handleInputChange('surface_mansardee', e.target.value)}
                    placeholder="0"
                    className="max-w-[120px]"
                  />
                  <span className="text-xs text-muted-foreground">m²</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Combles aménagés, parties mansardées. Cette surface est <strong>ajoutée</strong> à la surface principale avec un coefficient de ×0.80.
                </p>
              </div>
              
              {/* Récapitulatif des surfaces */}
              {(parseFloat(formData.surface_principale) > 0 || parseFloat(formData.surface_mansardee) > 0) && (
                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Calculator className="w-4 h-4 text-primary" />
                    <span className="font-medium text-sm">Récapitulatif des surfaces</span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Surface principale (≥ 1,80 m)</span>
                      <span className="font-mono">{formData.surface_principale || 0} m²</span>
                    </div>
                    {parseFloat(formData.surface_mansardee) > 0 && (
                      <>
                        <div className="flex justify-between text-muted-foreground">
                          <span>Surface mansardée (&lt; 1,80 m)</span>
                          <span className="font-mono">{formData.surface_mansardee} m² × 0.80 = {(parseFloat(formData.surface_mansardee) * 0.80).toFixed(1)} m²</span>
                        </div>
                        <div className="border-t pt-1 mt-1 flex justify-between font-semibold">
                          <span>Surface pondérée totale</span>
                          <span className="font-mono text-primary">
                            {(parseFloat(formData.surface_principale || '0') + parseFloat(formData.surface_mansardee || '0') * 0.80).toFixed(1)} m²
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Section B: Dépendances incorporées */}
            <div className="space-y-4 border-t pt-6">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">B</Badge>
                <Label className="text-base font-semibold">Dépendances incorporées (reliées au bâtiment)</Label>
                <InfoTooltip>
                      <p className="font-semibold mb-1">Article 324 N du CGI</p>
                      <p className="text-xs">Ces dépendances sont directement reliées au bâtiment principal. Elles ne bénéficient pas du coefficient d'importance mais ont leur propre coefficient de pondération.</p>
                </InfoTooltip>
              </div>

              {departementOverride && (
                <Alert className="bg-blue-50 dark:bg-blue-950/30 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-xs">
                    <strong>Barème départemental appliqué : {departementOverride.libelle} ({departementCode})</strong> — coefficients de pondération officiels communiqués par le service des impôts du département.
                  </AlertDescription>
                </Alert>
              )}

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm">Caves</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.caves}
                      onChange={(e) => handleInputChange('caves', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m²</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm flex items-center gap-1">
                    Greniers
                    <InfoTooltip>
                      <p className="font-semibold mb-1">Grenier simple ou aménageable ?</p>
                      <p className="text-xs">Certains départements (dont l'Essonne) distinguent le grenier simple non aménagé du grenier aménageable (plancher porteur, accès praticable, hauteur suffisante), pondéré plus fortement. Cochez la case si votre grenier est aménageable.</p>
                    </InfoTooltip>
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.greniers}
                      onChange={(e) => handleInputChange('greniers', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">
                      m² × {(formData.grenier_amenageable && departementOverride?.grenier_amenageable !== undefined
                        ? departementOverride.grenier_amenageable
                        : coeffsDep.greniers).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2 pt-1">
                    <Checkbox
                      id="grenier_amenageable"
                      checked={formData.grenier_amenageable}
                      onCheckedChange={(c) => handleInputChange('grenier_amenageable', c === true)}
                    />
                    <Label htmlFor="grenier_amenageable" className="text-xs text-muted-foreground">Grenier aménageable</Label>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm flex items-center gap-1">
                    Garages attenants
                    <InfoTooltip>
                      <p className="font-semibold mb-1">Surfaces forfaitaires parking (repères administration)</p>
                      <p className="text-xs">Place en sous-sol : 12 m² (cat. C) · place handicapé : 15 m² · garage double : 24 m² · place extérieure : 12 m² (cat. D). Nomenclature : A = garage, B = box, C = parking en sous-sol, D = parking extérieur. À titre indicatif pour vérifier la surface retenue par l'administration.</p>
                    </InfoTooltip>
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.garages_attenants}
                      onChange={(e) => handleInputChange('garages_attenants', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m² × {coeffsDep.garages_attenants.toFixed(2)}</span>
                  </div>
                </div>

                {formData.propertyType === 'appartement' && (
                  <div className="space-y-1">
                    <Label className="text-sm flex items-center gap-1">
                      Box / Garage dans un bâtiment séparé
                      <InfoTooltip>
                        <p className="font-semibold mb-1">Dépendance isolée (Art. 324 D CGI)</p>
                        <p className="text-xs">Box fermé ou place de parking couverte situé dans un immeuble distinct de votre résidence. Ne pas confondre avec le parking en sous-sol du même immeuble (= "Garages attenants" ci-dessus).</p>
                        <p className="text-xs mt-1">Surfaces forfaitaires retenues par l'administration : sous-sol 12 m² (cat. C) · handicapé 15 m² · double 24 m² · extérieur 12 m² (cat. D). Nomenclature : A = garage, B = box, C = sous-sol, D = extérieur.</p>
                      </InfoTooltip>
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={formData.garage_detache}
                        onChange={(e) => handleInputChange('garage_detache', e.target.value)}
                        placeholder="0"
                        className="max-w-[100px]"
                      />
                      <span className="text-xs text-muted-foreground">m² × {coeffsIso.garage_detache.toFixed(2)}</span>
                    </div>
                    {renderGarageTypeSelector()}
                    <p className="text-xs text-muted-foreground">Le plus fréquent en immeuble : Box (cat. B)</p>
                  </div>
                )}

                <div className="space-y-1">
                  <Label className="text-sm">Terrasses</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.terrasses}
                      onChange={(e) => handleInputChange('terrasses', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m²</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm">Balcons</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.balcons}
                      onChange={(e) => handleInputChange('balcons', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m²</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm">Remises</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.remises}
                      onChange={(e) => handleInputChange('remises', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m²</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm">Buanderies</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.buanderies}
                      onChange={(e) => handleInputChange('buanderies', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m²</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm">Véranda <span className="text-muted-foreground text-xs">(non chauffée)</span></Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.veranda}
                      onChange={(e) => handleInputChange('veranda', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m² × {coeffsDep.veranda.toFixed(2)}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-sm flex items-center gap-1">
                    Loggia / terrasse couverte / pergola
                    <InfoTooltip>
                      <p className="font-semibold mb-1">Qu'est-ce qu'une loggia ?</p>
                      <p className="text-xs">La <strong>loggia</strong> est un espace couvert en retrait de la façade, clos sur trois côtés et ouvert sur l'extérieur (non vitré, non fermé). À ne pas confondre avec le balcon, qui est en saillie de la façade. Comptez ici aussi les terrasses couvertes et pergolas.</p>
                    </InfoTooltip>
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      value={formData.loggias}
                      onChange={(e) => handleInputChange('loggias', e.target.value)}
                      placeholder="0"
                      className="max-w-[100px]"
                    />
                    <span className="text-xs text-muted-foreground">m² × {coeffsDep.loggias.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <Alert className="mt-3">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <strong>Véranda chauffée ?</strong> Si votre véranda est raccordée au chauffage central et habitable à l'année, incluez sa surface dans la <strong>surface principale</strong> ci-dessus — elle n'est alors pas une dépendance.
                </AlertDescription>
              </Alert>
            </div>

            {/* Section C: Dépendances isolées */}
            {formData.propertyType === 'maison' && (
              <div className="space-y-4 border-t pt-6">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs bg-amber-50 border-amber-200">C</Badge>
                  <Label className="text-base font-semibold">Dépendances isolées (évaluées distinctement)</Label>
                  <InfoTooltip>
                        <p className="font-semibold mb-1">Article 324 D du CGI</p>
                        <p className="text-xs">Ces dépendances sont séparées du bâtiment principal et sont évaluées distinctement avec leur propre Valeur Locative Cadastrale. Elles ne font pas partie de la surface pondérée principale.</p>
                  </InfoTooltip>
                </div>
                
                {/* Note explicative incorporées vs isolées */}
                <Alert className="bg-blue-50 dark:bg-blue-950/30 border-blue-200">
                  <Info className="h-4 w-4 text-blue-600" />
                  <AlertDescription className="text-xs">
                    <p className="font-medium mb-1">Différence entre dépendances incorporées et isolées</p>
                    <ul className="space-y-1 text-muted-foreground">
                      <li>• <strong>Section B (incorporées) :</strong> Reliées au bâtiment principal (ex: cave sous la maison, garage attenant)</li>
                      <li>• <strong>Section C (isolées) :</strong> Séparées physiquement du bâtiment (ex: garage détaché, cave dans un bâtiment annexe)</li>
                    </ul>
                    <p className="mt-2 text-amber-600 dark:text-amber-400 font-medium">⚠️ Ne pas compter deux fois la même surface !</p>
                  </AlertDescription>
                </Alert>
                
                <p className="text-xs text-muted-foreground">
                  Ces constructions sont évaluées séparément et ajoutées à la VLC totale.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Garage détaché */}
                  <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                    <Label className="text-sm font-medium flex items-center gap-1">
                      Garage détaché
                      <InfoTooltip>
                        <p className="font-semibold mb-1">Surfaces forfaitaires parking (repères administration)</p>
                        <p className="text-xs">Place en sous-sol : 12 m² (cat. C) · place handicapé : 15 m² · garage double : 24 m² · place extérieure : 12 m² (cat. D). Nomenclature : A = garage, B = box, C = parking en sous-sol, D = parking extérieur. À titre indicatif pour vérifier la surface retenue par l'administration.</p>
                      </InfoTooltip>
                    </Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={formData.garage_detache}
                        onChange={(e) => handleInputChange('garage_detache', e.target.value)}
                        placeholder="0"
                        className="max-w-[100px]"
                      />
                      <span className="text-xs text-muted-foreground">m² × {coeffsIso.garage_detache.toFixed(2)}</span>
                    </div>
                    {renderGarageTypeSelector()}
                  </div>

                  {/* Piscine */}
                  <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                    <Label className="text-sm font-medium">Piscine</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={formData.piscine_surface}
                        onChange={(e) => handleInputChange('piscine_surface', e.target.value)}
                        placeholder="0"
                        className="max-w-[100px]"
                      />
                      <span className="text-xs text-muted-foreground">m² de bassin</span>
                    </div>

                    {parseFloat(formData.piscine_surface) > 0 && (
                      <div className="space-y-3">
                        {/* Type de fixation — détermine l'imposition à la taxe foncière (art. 1381 CGI) */}
                        <div className="space-y-2">
                          <Label className="text-sm font-medium">Type de piscine</Label>
                          <p className="text-[11px] text-muted-foreground">Seules les piscines fixées au sol (enterrées ou semi-enterrées) sont soumises à la taxe foncière (art. 1381 CGI). Une piscine hors-sol démontable sans maçonnerie n'est pas imposable.</p>
                          <RadioGroup
                            value={formData.piscine_fixee_au_sol ? "fixee" : "hors_sol"}
                            onValueChange={(v) => handleInputChange('piscine_fixee_au_sol', v === "fixee")}
                            className="space-y-1"
                          >
                            <label
                              htmlFor="piscine-fixee"
                              className={cn(
                                "flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-all",
                                formData.piscine_fixee_au_sol
                                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                                  : "border-border hover:border-primary/40"
                              )}
                            >
                              <RadioGroupItem value="fixee" id="piscine-fixee" />
                              <div>
                                <span className="text-sm font-medium">Enterrée ou semi-enterrée</span>
                                <p className="text-xs text-muted-foreground">Fixée au sol, ne peut être déplacée sans être détruite → imposable</p>
                              </div>
                            </label>
                            <label
                              htmlFor="piscine-hors-sol"
                              className={cn(
                                "flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-all",
                                !formData.piscine_fixee_au_sol
                                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                                  : "border-border hover:border-primary/40"
                              )}
                            >
                              <RadioGroupItem value="hors_sol" id="piscine-hors-sol" />
                              <div>
                                <span className="text-sm font-medium">Hors-sol démontable</span>
                                <p className="text-xs text-muted-foreground">Déplaçable sans maçonnerie → non soumise à la taxe foncière</p>
                              </div>
                            </label>
                          </RadioGroup>
                        </div>

                        {formData.piscine_fixee_au_sol && (
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Checkbox
                                id="piscine_chauffee"
                                checked={formData.piscine_chauffee}
                                onCheckedChange={(c) => handleInputChange('piscine_chauffee', c)}
                              />
                              <Label htmlFor="piscine_chauffee" className="text-sm">Piscine chauffée</Label>
                            </div>
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Catégorie de la piscine</Label>
                              <p className="text-[11px] text-muted-foreground">La catégorie (A = meilleure qualité, D = plus basique) correspond à la qualité de construction du bassin, telle qu'évaluée par le service des impôts. En cas de doute, choisissez <strong>C</strong> (la plus répandue).</p>
                              <RadioGroup
                                value={formData.piscine_categorie}
                                onValueChange={(v) => handleInputChange('piscine_categorie', v)}
                                className="space-y-2"
                              >
                                {[
                                  { value: "AA", label: "AA – Prestige", desc: "Piscine d'exception : débordement, mosaïque ou pierre naturelle, pool house équipé, éclairage intégré, domotique. Moins de 1% des piscines — hors-nomenclature standard DGFiP" },
                                  { value: "A", label: "A – Haut de gamme", desc: "Forme sur mesure, carrelage ou liner armé haut de gamme, local technique complet, nage à contre-courant, volet automatique" },
                                  { value: "B", label: "B – Bonne qualité", desc: "Béton ou coque polyester avec margelles en pierre naturelle, volet roulant, filtration automatique. Finitions soignées" },
                                  { value: "C", label: "C – Standard (la plus courante)", desc: "Coque polyester ou béton standard, margelles béton, filtration classique. Équipement de base correct" },
                                  { value: "D", label: "D – Entrée de gamme", desc: "Kit préfabriqué enterré ou semi-enterré, bassin bas de gamme, équipement minimal, sans volet ni local technique dédié" },
                                ].map((cat) => (
                                  <label
                                    key={cat.value}
                                    htmlFor={`piscine-cat-${cat.value}`}
                                    className={cn(
                                      "flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all",
                                      formData.piscine_categorie === cat.value
                                        ? "border-primary bg-primary/5 ring-1 ring-primary"
                                        : "border-border hover:border-primary/40"
                                    )}
                                  >
                                    <RadioGroupItem value={cat.value} id={`piscine-cat-${cat.value}`} className="mt-0.5" />
                                    <div className="flex-1 min-w-0">
                                      <span className="text-sm font-medium">{cat.label}</span>
                                      <p className="text-xs text-muted-foreground mt-0.5">{cat.desc}</p>
                                    </div>
                                  </label>
                                ))}
                              </RadioGroup>
                              <p className="text-[10px] text-muted-foreground italic">La majorité des piscines privées sont classées B ou C.</p>
                            </div>
                          </div>
                        )}

                        {!formData.piscine_fixee_au_sol && (
                          <p className="text-[11px] text-amber-600 font-medium">Cette piscine hors-sol n'est pas soumise à la taxe foncière et ne sera pas incluse dans le calcul.</p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Abri de jardin */}
                  <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                    <Label className="text-sm font-medium">Abri de jardin / Remise isolée</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        value={formData.abri_jardin}
                        onChange={(e) => handleInputChange('abri_jardin', e.target.value)}
                        placeholder="0"
                        className="max-w-[100px]"
                      />
                      <span className="text-xs text-muted-foreground">m²</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Imposable uniquement si {">"}5 m². Coefficient : ×{coeffsIso.abri_jardin.toFixed(2)}
                    </p>
                  </div>
                </div>

                {/* Autres dépendances isolées - Nouvelles catégories */}
                <div className="space-y-3 p-4 border rounded-lg bg-muted/30 mt-4">
                  <Label className="text-sm font-medium">Autres dépendances isolées (BOFiP)</Label>
                  <p className="text-xs text-muted-foreground mb-3">
                    Dépendances séparées du bâtiment principal, dans un bâtiment annexe.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Cave isolée (×{coeffsIso.cave_isolee.toFixed(2)})</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={formData.cave_isolee}
                          onChange={(e) => handleInputChange('cave_isolee', e.target.value)}
                          placeholder="0"
                          className="max-w-[100px]"
                        />
                        <span className="text-xs text-muted-foreground">m²</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Cellier isolé (×{coeffsIso.cellier_isole.toFixed(2)})</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={formData.cellier_isole}
                          onChange={(e) => handleInputChange('cellier_isole', e.target.value)}
                          placeholder="0"
                          className="max-w-[100px]"
                        />
                        <span className="text-xs text-muted-foreground">m²</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">Buanderie isolée (×{coeffsIso.buanderie_isolee.toFixed(2)})</Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={formData.buanderie_isolee}
                          onChange={(e) => handleInputChange('buanderie_isolee', e.target.value)}
                          placeholder="0"
                          className="max-w-[100px]"
                        />
                        <span className="text-xs text-muted-foreground">m²</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs text-muted-foreground">
                        Terrasse isolée (×{coeffsIso.terrasse_isolee.toFixed(2)})
                      </Label>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={formData.terrasse_isolee}
                          onChange={(e) => handleInputChange('terrasse_isolee', e.target.value)}
                          placeholder="0"
                          className="max-w-[100px]"
                        />
                        <span className="text-xs text-muted-foreground">m²</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Étape 3: Confort */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5 text-primary" />
              Éléments de confort
            </CardTitle>
            <CardDescription>
              Ces équipements ajoutent des "équivalences superficielles" à la surface pondérée
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Installations */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Installations (par logement)</Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="eau_courante"
                    checked={formData.eau_courante}
                    onCheckedChange={(c) => handleInputChange('eau_courante', c)}
                  />
                  <Label htmlFor="eau_courante" className="text-sm">Eau courante (+4 m²)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="electricite"
                    checked={formData.electricite}
                    onCheckedChange={(c) => handleInputChange('electricite', c)}
                  />
                  <Label htmlFor="electricite" className="text-sm">Électricité (+2 m²)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="gaz"
                    checked={formData.gaz}
                    onCheckedChange={(c) => handleInputChange('gaz', c)}
                  />
                  <Label htmlFor="gaz" className="text-sm">Gaz (+2 m²)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="tout_a_legout"
                    checked={formData.tout_a_legout}
                    onCheckedChange={(c) => handleInputChange('tout_a_legout', c)}
                  />
                  <Label htmlFor="tout_a_legout" className="text-sm">Tout à l'égout (+3 m²)</Label>
                </div>
                {formData.propertyType === 'appartement' && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="vide_ordures"
                      checked={formData.vide_ordures}
                      onCheckedChange={(c) => handleInputChange('vide_ordures', c)}
                    />
                    <Label htmlFor="vide_ordures" className="text-sm">Vide-ordures (+3 m²)</Label>
                  </div>
                )}
                {formData.propertyType === 'appartement' && (
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="ascenseur"
                      checked={formData.ascenseur}
                      onCheckedChange={(c) => handleInputChange('ascenseur', c)}
                    />
                    <Label htmlFor="ascenseur" className="text-sm">Ascenseur (+2 m²)</Label>
                  </div>
                )}
              </div>
            </div>

            {/* Équipements sanitaires */}
            <div className="space-y-3">
              <Label className="text-base font-semibold">Équipements sanitaires</Label>
              <p className="text-sm text-muted-foreground">
                Comptez le nombre total de chaque équipement dans l'ensemble de votre logement. Par exemple, si vous avez 1 baignoire dans la salle de bain principale et 1 douche dans la salle d'eau, indiquez 1 baignoire et 1 douche.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <Label className="text-sm flex flex-col items-start gap-1">
                    <span>Baignoire(s)</span>
                    <Badge variant="destructive" className="text-xs w-fit">Obligatoire</Badge>
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.baignoires}
                    onChange={(e) => handleInputChange('baignoires', e.target.value)}
                    placeholder="0"
                    className="max-w-[80px]"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm flex flex-col items-start gap-1">
                    <span>Douche(s)</span>
                    <Badge variant="destructive" className="text-xs w-fit">Obligatoire</Badge>
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.douches}
                    onChange={(e) => handleInputChange('douches', e.target.value)}
                    placeholder="0"
                    className="max-w-[80px]"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm flex flex-col items-start gap-1">
                    <span>Lavabo(s)</span>
                    <Badge variant="destructive" className="text-xs w-fit">Obligatoire</Badge>
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.lavabos}
                    onChange={(e) => handleInputChange('lavabos', e.target.value)}
                    placeholder="0"
                    className="max-w-[80px]"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-sm flex flex-col items-start gap-1">
                    <span>WC</span>
                    <Badge variant="destructive" className="text-xs w-fit">Obligatoire</Badge>
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={formData.wc}
                    onChange={(e) => handleInputChange('wc', e.target.value)}
                    placeholder="0"
                    className="max-w-[80px]"
                  />
                </div>
              </div>
            </div>

            {/* Point 5: Chauffage avec description clarifiée */}
            <div className="space-y-2">
              <Label className="text-base font-semibold flex flex-col items-start gap-1">
                <span>Nombre de pièces chauffées</span>
                <Badge variant="destructive" className="text-xs w-fit">Obligatoire</Badge>
              </Label>
              <p className="text-sm text-muted-foreground mb-2">
                Comptez chaque pièce équipée d'un système de chauffage fixe
                (radiateur, plancher chauffant, poêle, insert...).
                Chaque pièce chauffée ajoute +2 m² d'équivalence superficielle (Art. 324 O CGI).
              </p>
              <Alert className="mb-2">
                <Info className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <strong>Cuisine ouverte :</strong> une cuisine ouverte sur le séjour (cuisine « américaine ») n'est pas considérée comme une pièce distincte — ne la comptez pas séparément.
                </AlertDescription>
              </Alert>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  value={formData.pieces_chauffees}
                  onChange={(e) => handleInputChange('pieces_chauffees', e.target.value)}
                  placeholder="0"
                  className="max-w-[100px]"
                />
                <span className="text-sm text-muted-foreground">pièces chauffées</span>
              </div>
            </div>

          </CardContent>
        </Card>
      )}

      {/* Étape 4: Caractéristiques */}
      {step === 4 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              Caractéristiques du bien
            </CardTitle>
            <CardDescription>
              Ces éléments déterminent la catégorie et le correctif d'ensemble (Art. 324 P, Q, R, S CGI)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Catégorie du local - Grille visuelle */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Label className="text-base font-semibold">Catégorie du local (1-8)</Label>
                <InfoTooltip>
                      <p className="font-semibold mb-1">Article 324 H du CGI</p>
                      <p className="text-sm">C'est le "standing" de votre logement, noté de 1 (très luxueux) à 8 (très modeste). Cette note détermine le prix de base au m² utilisé pour calculer votre taxe.</p>
                </InfoTooltip>
              </div>

              <RadioGroup
                value={formData.categorie}
                onValueChange={(v) => handleInputChange('categorie', v)}
                className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-4 gap-3"
              >
                {Object.entries(CATEGORIES_HABITATION).map(([num, cat]) => {
                  const isSelected = formData.categorie === num;
                  const isMostCommon = num === '5' || num === '6';
                  const catIcons: Record<string, React.ReactNode> = {
                    '1': <Crown className="w-5 h-5" />,
                    '2': <Gem className="w-5 h-5" />,
                    '3': <Star className="w-5 h-5" />,
                    '4': <ThumbsUp className="w-5 h-5" />,
                    '5': <Home className="w-5 h-5" />,
                    '6': <Minus className="w-5 h-5" />,
                    '7': <Wrench className="w-5 h-5" />,
                    '8': <AlertTriangle className="w-5 h-5" />,
                  };

                  return (
                    <div key={num} className="relative">
                      <RadioGroupItem value={num} id={`cat-${num}`} className="sr-only" />
                      <Label htmlFor={`cat-${num}`} className="cursor-pointer block">
                        <Card className={cn(
                          "p-3 h-full transition-all duration-200 hover:shadow-md",
                          "flex flex-col items-center text-center gap-1.5",
                          isSelected
                            ? "border-primary bg-primary/5 ring-2 ring-primary ring-offset-2"
                            : "border-border hover:border-primary/50"
                        )}>
                          {isMostCommon && (
                            <Badge variant="secondary" className="absolute -top-2 right-2 text-[10px] px-1.5 py-0">
                              Le plus courant
                            </Badge>
                          )}
                          <div className={cn(
                            "w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold",
                            isSelected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                          )}>
                            {catIcons[num]}
                          </div>
                          <span className="font-semibold text-xs">
                            Cat. {num}
                          </span>
                          <span className={cn(
                            "font-medium text-sm",
                            isSelected ? "text-primary" : "text-foreground"
                          )}>
                            {cat.libelle}
                          </span>
                          <span className="text-[11px] text-muted-foreground line-clamp-2">
                            {cat.description}
                          </span>
                          {(cat.description || cat.exemples) && (
                            <Popover>
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-primary/70 hover:text-primary p-1 -m-1 touch-manipulation transition-colors"
                                  aria-label="Voir les détails"
                                >
                                  <Info className="w-4 h-4" />
                                </button>
                              </PopoverTrigger>
                              <PopoverContent className="max-w-xs text-xs space-y-1" side="top">
                                <p>{cat.description}</p>
                                {cat.exemples && <p className="text-muted-foreground italic">{cat.exemples}</p>}
                              </PopoverContent>
                            </Popover>
                          )}
                          {/* Barre de fréquence */}
                          {(() => {
                            const freq: Record<string, { label: string; pct: number }> = {
                              '1': { label: '< 1%', pct: 1 },
                              '2': { label: '< 1%', pct: 1 },
                              '3': { label: '~3%', pct: 3 },
                              '4': { label: '~10%', pct: 10 },
                              '5': { label: '~35%', pct: 35 },
                              '6': { label: '~40%', pct: 40 },
                              '7': { label: '~10%', pct: 10 },
                              '8': { label: '< 2%', pct: 2 },
                            };
                            const f = freq[num];
                            return (
                              <div className="w-full mt-1 hidden sm:block">
                                <div className="flex items-center gap-1.5">
                                  <div className="flex-1 h-1 rounded-full bg-muted overflow-hidden">
                                    <div
                                      className="h-full rounded-full bg-primary/40"
                                      style={{ width: `${Math.min(f.pct * 2.5, 100)}%` }}
                                    />
                                  </div>
                                  <span className="text-[9px] text-muted-foreground/60 whitespace-nowrap">{f.label}</span>
                                </div>
                              </div>
                            );
                          })()}
                        </Card>
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>

              {/* Auto-diagnostic guidé */}
              <CategoryAutodiagnostic
                onApply={(cat) => handleInputChange('categorie', cat)}
                onAnswersChange={setAutodiagAnswers}
              />

              {/* Classe DPE optionnelle */}
              <div className="space-y-2">
                <Label className="text-sm">Classe DPE (si connue)</Label>
                <Select value={dpeClasse} onValueChange={setDpeClasse}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Je ne sais pas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unknown">Je ne sais pas</SelectItem>
                    <SelectItem value="A">A</SelectItem>
                    <SelectItem value="B">B</SelectItem>
                    <SelectItem value="C">C</SelectItem>
                    <SelectItem value="D">D</SelectItem>
                    <SelectItem value="E">E</SelectItem>
                    <SelectItem value="F">F</SelectItem>
                    <SelectItem value="G">G</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Avertissement de cohérence catégorie vs construction/DPE */}
              {(parseInt(formData.categorie) >= 6) && (
                autodiagAnswers.annee === 'apres2000' || ['A', 'B', 'C'].includes(dpeClasse)
              ) && (
                <Alert className="border-orange-300 bg-orange-50 dark:bg-orange-950/30 dark:border-orange-700">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-sm text-orange-800 dark:text-orange-300">
                    Vous avez indiqué une catégorie modeste ({formData.categorie}) mais votre bien semble récent ou performant énergétiquement. Les constructions post-2000 ou avec un DPE A-C correspondent généralement aux catégories 4 ou 5. Vérifiez votre choix.
                  </AlertDescription>
                </Alert>
              )}

              {/* Aide contextuelle */}
              <Alert className="bg-muted/50 border-muted-foreground/20">
                <HelpCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <p className="font-semibold mb-1">Comment choisir sa catégorie ?</p>
                  <ul className="space-y-0.5 text-muted-foreground">
                    <li>• Quel est l'âge et le style du bâtiment ?</li>
                    <li>• Quel est le niveau de finitions (matériaux, menuiseries) ?</li>
                    <li>• Quels équipements de confort sont présents ?</li>
                  </ul>
                  <p className="mt-1.5 text-primary font-medium">💡 Les catégories 5 et 6 concernent la majorité des logements en France.</p>
                </AlertDescription>
              </Alert>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Caractère architectural */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Label>Caractère architectural</Label>
                  <InfoTooltip>
                        <p className="font-semibold mb-1">Caractère architectural</p>
                        <p className="text-sm">Évalue le style et la qualité de construction de votre logement : matériaux nobles (pierre de taille, boiseries), éléments décoratifs (moulures, cheminées), qualité des finitions. Un pavillon standard = "Ordinaire", un immeuble haussmannien = "Bon" à "Très bon".</p>
                  </InfoTooltip>
                </div>
                <Select
                  value={formData.caractere_architectural}
                  onValueChange={(v) => handleInputChange('caractere_architectural', v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="exceptionnel">Exceptionnel</SelectItem>
                    <SelectItem value="tres_bon">Très bon</SelectItem>
                    <SelectItem value="bon">Bon</SelectItem>
                    <SelectItem value="ordinaire">Ordinaire</SelectItem>
                    <SelectItem value="mediocre">Médiocre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Impression d'ensemble supprimée — redondante avec la catégorie cadastrale */}
            </div>

            {/* Correctif d'ensemble */}
            <div className="bg-secondary/30 rounded-lg p-4 space-y-4">
              <h4 className="font-semibold">Correctif d'ensemble</h4>
              <p className="text-sm text-muted-foreground">
                Ces 3 critères influencent directement le montant de votre taxe foncière. Évaluez votre bien tel qu'il est réellement aujourd'hui — une évaluation trop haute comme trop basse faussera le calcul.
              </p>
              
              <div className="space-y-8">
                {/* État d'entretien - Cartes visuelles */}
                <div>
                  <VisualOptionSelector
                    label="État d'entretien du bien"
                    options={ETAT_ENTRETIEN_OPTIONS}
                    value={formData.etat_entretien}
                    onChange={(v) => handleInputChange('etat_entretien', v)}
                    tooltip={{
                      title: "Article 324 P - Coefficient d'entretien",
                      content: (
                        <>
                          <p className="text-xs">Évalue l'état de conservation du bien selon l'Annexe III au CGI.</p>
                          <p className="text-xs mt-1 text-muted-foreground">Plus l'état est dégradé, plus la valeur locative diminue.</p>
                        </>
                      ),
                    }}
                    columns={5}
                  />

                  {/* Indicateur d'impact coefficient entretien */}
                  {formData.etat_entretien && (
                    <div className="mt-2 p-3 bg-muted/50 rounded-md border border-border">
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0" />
                        {(() => {
                          const coef = COEFFICIENTS_ENTRETIEN[formData.etat_entretien as keyof typeof COEFFICIENTS_ENTRETIEN] ?? 1.00;
                          if (coef > 1) return `Ce choix applique un coefficient de ${coef.toFixed(2)} qui augmente la valeur locative de votre bien.`;
                          if (coef < 1) return `Ce choix applique un coefficient de ${coef.toFixed(2)} qui diminue la valeur locative de votre bien.`;
                          return `Ce choix applique un coefficient neutre (${coef.toFixed(2)}) qui ne modifie pas la valeur locative.`;
                        })()}
                      </p>
                    </div>
                  )}
                  {formData.etat_entretien === 'mediocre' && (
                    <Alert variant="destructive" className="mt-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Attention : État d'entretien très dégradé</strong>
                        <p className="mt-1">
                          Un état "Gros travaux" (coefficient 0.80) nécessite impérativement des preuves 
                          photographiques pour être accepté par l'administration fiscale.
                        </p>
                        <p className="mt-1 font-medium">
                          Vous devrez fournir au minimum 3 photos montrant les défauts à l'étape Photos.
                        </p>
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* Situation générale - Cartes visuelles */}
                <VisualOptionSelector
                  label="Situation générale (environnement)"
                  options={SITUATION_GENERALE_OPTIONS}
                  value={formData.situation_generale}
                  onChange={(v) => handleInputChange('situation_generale', v)}
                  tooltip={{
                    title: "Article 324 Q - Situation générale",
                    content: (
                      <>
                        <p className="text-xs">Apprécie l'environnement global : commerces, transports, qualité du quartier.</p>
                        <p className="text-xs mt-1 text-muted-foreground">Source: Annexe III au CGI</p>
                      </>
                    ),
                  }}
                  columns={5}
                />

                {/* Indicateur d'impact situation générale */}
                {formData.situation_generale && (
                  <div className="mt-2 p-3 bg-muted/50 rounded-md border border-border">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      {(() => {
                        const coef = COEFFICIENTS_SITUATION_GENERALE[formData.situation_generale as keyof typeof COEFFICIENTS_SITUATION_GENERALE] ?? 0;
                        if (coef > 0) return `Ce choix ajoute +${(coef * 100).toFixed(0)}% à la valeur locative.`;
                        if (coef < 0) return `Ce choix retire ${(coef * 100).toFixed(0)}% de la valeur locative.`;
                        return `Ce choix ne modifie pas la valeur locative (neutre).`;
                      })()}
                    </p>
                  </div>
                )}

                {/* Situation particulière - Cartes visuelles */}
                <VisualOptionSelector
                  label="Situation particulière (caractéristiques du logement)"
                  options={SITUATION_PARTICULIERE_OPTIONS}
                  value={formData.situation_particuliere}
                  onChange={(v) => handleInputChange('situation_particuliere', v)}
                  tooltip={{
                    title: "Article 324 R - Situation particulière",
                    content: (
                      <>
                        <p className="text-xs">Évalue les caractéristiques propres au logement : vue, orientation, luminosité, nuisances.</p>
                        <p className="text-xs mt-1 text-muted-foreground">Source: Annexe III au CGI</p>
                      </>
                    ),
                  }}
                  columns={5}
                />

                {/* Indicateur d'impact situation particulière */}
                {formData.situation_particuliere && (
                  <div className="mt-2 p-3 bg-muted/50 rounded-md border border-border">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 shrink-0" />
                      {(() => {
                        const coef = COEFFICIENTS_SITUATION_PARTICULIERE[formData.situation_particuliere as keyof typeof COEFFICIENTS_SITUATION_PARTICULIERE] ?? 0;
                        if (coef > 0) return `Ce choix ajoute +${(coef * 100).toFixed(0)}% à la valeur locative.`;
                        if (coef < 0) return `Ce choix retire ${(coef * 100).toFixed(0)}% de la valeur locative.`;
                        return `Ce choix ne modifie pas la valeur locative (neutre).`;
                      })()}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Coefficients de valorisation — masqué côté client, données conservées pour calculs/PDF/admin */}
            <div className="space-y-4 hidden">
              <h4 className="font-semibold">Coefficients de valorisation VLC</h4>
              
              {/* Explication des coefficients */}
              <Alert className="bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800">
                <Info className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-sm">
                  <p className="font-semibold mb-1">Formule de calcul :</p>
                  <p className="text-xs">VLC actualisée = VLC 1970 × <strong>Coef. Actualisation</strong> (département, fixé en 1980) × <strong>Coef. Revalorisation</strong> (national, cumulé depuis 1981)</p>
                </AlertDescription>
              </Alert>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Coefficient d'actualisation départemental */}
                <div className="space-y-2 p-3 bg-secondary/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">Coef. Actualisation</Label>
                    <InfoTooltip>
                          <p className="font-semibold mb-1">Coefficient d'actualisation départemental</p>
                          <p className="text-xs mb-1">Fixé une fois en 1980 par arrêté ministériel (Tableau 230 BOFiP).</p>
                          <p className="text-xs mb-1">Ce coefficient est propre à chaque département et ne change jamais.</p>
                          {detectedDepartement && (
                            <p className="text-xs font-semibold mt-2">
                              {detectedDepartement.nom} ({detectedDepartement.code}) : {detectedDepartement.coefficient.toFixed(2)}
                            </p>
                          )}
                    </InfoTooltip>
                  </div>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.coefficient_actualisation}
                    onChange={(e) => handleInputChange('coefficient_actualisation', e.target.value)}
                    className="text-center font-mono"
                  />
                  {detectedDepartement && (
                    <p className="text-xs text-muted-foreground text-center">
                      {detectedDepartement.nom} ({detectedDepartement.code})
                    </p>
                  )}
                </div>
                
                {/* Coefficient de revalorisation cumulé */}
                <div className="space-y-2 p-3 bg-secondary/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">Coef. Revalorisation 2026</Label>
                    <InfoTooltip>
                          <p className="font-semibold mb-1">Coefficient de revalorisation national (cumulé)</p>
                          <p className="text-xs mb-1">Voté chaque année en Loi de Finances (Article 1518 bis CGI).</p>
                          <p className="text-xs mb-1">Ce coefficient est national et identique pour toute la France.</p>
                          <p className="text-xs mb-1">Il représente le produit de tous les coefficients annuels depuis 1981.</p>
                          <p className="text-xs font-semibold mt-2">2026 : {COEFFICIENT_REVALORISATION_2026} (incluant +0.8% pour 2026)</p>
                    </InfoTooltip>
                  </div>
                  <div className="text-center py-2 bg-muted/50 rounded font-mono text-lg">
                    {COEFFICIENT_REVALORISATION_2026}
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    National (Loi de Finances)
                  </p>
                </div>
                
                {/* Coefficient amalgamé (calculé) */}
                <div className="space-y-2 p-3 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-semibold">Coef. Total (amalgamé)</Label>
                    <InfoTooltip>
                          <p className="font-semibold mb-1">Coefficient amalgamé (total)</p>
                          <p className="text-xs mb-1">= Actualisation × Revalorisation</p>
                          <p className="text-xs mb-1">C'est le multiplicateur total appliqué à la Valeur Locative Cadastrale 1970.</p>
                          {formData.coefficient_actualisation && (
                            <p className="text-xs font-semibold mt-2">
                              {parseFloat(formData.coefficient_actualisation).toFixed(2)} × {COEFFICIENT_REVALORISATION_2026} = {(parseFloat(formData.coefficient_actualisation) * COEFFICIENT_REVALORISATION_2026).toFixed(3)}
                            </p>
                          )}
                    </InfoTooltip>
                  </div>
                  <div className="text-center py-2 bg-primary/20 rounded font-mono text-lg font-bold text-primary">
                    {formData.coefficient_actualisation 
                      ? (parseFloat(formData.coefficient_actualisation) * COEFFICIENT_REVALORISATION_2026).toFixed(3) 
                      : '—'}
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    Calculé automatiquement
                  </p>
                </div>
              </div>
            </div>
            
            {/* Section "Taux d'imposition" masquée pour l'utilisateur
                Les données sont récupérées automatiquement en arrière-plan via FiscaliteTauxService
                et stockées dans formData pour les calculs de taxe foncière.
                
                Champs concernés : tarif_communal_m2, taux_communal, taux_intercommunal,
                                   taux_ordures_menageres, taux_gemapi, taux_tse
                
                Source : API data.economie.gouv.fr/fiscalite-locale-des-particuliers (DGFiP)
                Licence : Licence Ouverte v2.0 (Etalab)
                Conformité : Articles 1411, 1520, 1530 bis, 1607 bis CGI
            */}

            {/* Point 6: Taxe foncière obligatoire */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                Taxe foncière actuellement payée
                <Badge variant="destructive" className="text-xs">Obligatoire</Badge>
                <InfoTooltip icon={<HelpCircle className="w-4 h-4" />}>
                      <p className="font-semibold mb-1">Pourquoi cette info ?</p>
                      <p className="text-xs">Permet de comparer avec notre estimation et détecter un éventuel surcoût sur votre taxe foncière.</p>
                </InfoTooltip>
              </Label>
              <p className="text-sm text-muted-foreground mb-2">
                Montant indiqué sur votre avis d'imposition de taxe foncière.
              </p>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={formData.taxe_fonciere_actuelle}
                  onChange={(e) => handleInputChange('taxe_fonciere_actuelle', e.target.value)}
                  placeholder="Ex: 900"
                  className="max-w-[150px]"
                />
                <span className="text-muted-foreground">€/an</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Étape 5: Animation "Calcul en cours" */}
      {step === 5 && isCalculating && (
        <Card>
          <CardContent className="py-16">
            <div className="flex flex-col items-center gap-6 animate-fade-in">
              <div className="relative">
                <Calculator className="w-12 h-12 text-primary animate-pulse-glow" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold">Analyse en cours…</h3>
                <p className="text-muted-foreground text-sm max-w-md">
                  Nous calculons votre valeur locative cadastrale selon la méthode officielle de 1970 et comparons avec votre taxe actuelle.
                </p>
              </div>
              <div className="w-64">
                <Progress value={66} className="h-2 animate-pulse" />
              </div>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-success" /> Données récupérées</span>
                <span className="flex items-center gap-1"><Calculator className="w-3 h-3 text-primary animate-spin" /> Calcul VLC…</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Étape 5: Résultats */}
      {step === 5 && !isCalculating && vlcResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-primary" />
              Résultat de votre analyse
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Alerte si taux fiscaux indisponibles */}
            {fiscalDataError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Taux fiscaux indisponibles pour cette commune/année. L'estimation de taxe foncière peut être incomplète (0€). Vous pouvez saisir les taux manuellement à l'étape précédente.
                </AlertDescription>
              </Alert>
            )}
            {tarifNationalFallback && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Le tarif €/m² spécifique à votre commune n'est pas encore disponible dans notre base. Le calcul utilise le <strong>tarif national de référence par catégorie cadastrale</strong> (source DGFIP). L'estimation reste représentative mais peut légèrement différer du montant réel.
                </AlertDescription>
              </Alert>
            )}

            {vlcResult.comparaison && (() => {
              const diff = vlcResult.comparaison.difference;
              const isSurpaiement = vlcResult.comparaison.surpaiement_potentiel && diff > 0;
              const isSousPaiement = diff < 0;

              if (isSurpaiement) {
                const etatLabels: Record<string, string> = {
                  excellent: 'Comme neuf', bon: 'Bien entretenu', assez_bon: 'Assez bon',
                  mediocre: 'Médiocre', tres_mediocre: 'Très médiocre',
                };
                const typeLabel = formData.propertyType === 'appartement' ? 'Appartement' : 'Maison';
                const etatLabel = etatLabels[formData.etat_entretien] || formData.etat_entretien;

                return (
                  <>
                    {/* Résumé du bien */}
                    <div className="bg-muted/40 rounded-lg px-4 py-3 text-sm space-y-0.5">
                      <p className="font-medium text-foreground">{formData.address}, {formData.postalCode} {formData.city}</p>
                      <p className="text-muted-foreground">{typeLabel} · {formData.surface_principale} m² · Cat. {formData.categorie} · {etatLabel} · {formData.taxYear}</p>
                    </div>

                    {/* Layout deux colonnes : contenu gauche + illustration droite */}
                    <div className="flex gap-6 items-start">

                      {/* Colonne contenu */}
                      <div className="flex-1 space-y-5 min-w-0">

                        {/* Hero chiffré */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-muted/50 rounded-xl p-4 text-center">
                            <div className="text-xs text-muted-foreground mb-1">Taxe actuelle</div>
                            <div className="text-2xl font-bold">
                              {vlcResult.comparaison.taxe_actuelle.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €
                            </div>
                          </div>
                          <div className="bg-destructive/10 rounded-xl p-4 text-center">
                            <div className="text-xs text-muted-foreground mb-1">Trop payé/an</div>
                            <div className="text-2xl font-bold text-destructive">
                              ~{diff.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {vlcResult.comparaison.pourcentage_ecart.toFixed(1)}% de la taxe
                            </div>
                          </div>
                        </div>

                        {/* Vision 10 ans + délai */}
                        <div className="bg-destructive/5 border border-destructive/20 rounded-lg px-4 py-3 space-y-1">
                          <p className="text-base font-bold text-destructive">
                            = {(diff * 10).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} € laissés à l'État sur 10 ans
                          </p>
                          <p className="text-xs text-muted-foreground">
                            soit {diff.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €/an · une seule contestation vous protège pour toute la durée
                          </p>
                          <p className="text-sm font-medium text-destructive pt-1">
                            ⏱ Délai légal de réclamation : <strong>31 décembre {formData.taxYear}</strong>
                          </p>
                        </div>

                        {/* Comment ça marche */}
                        <div className="space-y-3">
                          <p className="text-sm font-semibold text-foreground">Comment ça marche</p>
                          {[
                            { n: '1', title: 'Vous signez un mandat (2 min)', desc: 'On agit en votre nom auprès du service des impôts. Aucune démarche à faire de votre côté.' },
                            { n: '2', title: 'On envoie la réclamation', desc: 'Courrier officiel avec dossier complet. Délai de réponse légal : 6 mois.' },
                            { n: '3', title: 'Vous recevez le dégrèvement', desc: 'En cas de succès, réduction directe sur votre taxe. On perçoit 30% du gain, uniquement si on gagne.' },
                          ].map(({ n, title, desc }) => (
                            <div key={n} className="flex gap-3 items-start">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">{n}</span>
                              <div>
                                <p className="text-sm font-medium text-foreground">{title}</p>
                                <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Garanties */}
                        <div className="grid grid-cols-3 gap-2 text-center">
                          {[
                            { icon: '🛡️', title: '0 € si on ne gagne pas', desc: 'Honoraires uniquement en cas de succès' },
                            { icon: '↩️', title: 'Annulable 14 jours', desc: 'Vous changez d\'avis ? On arrête, sans frais' },
                            { icon: '📋', title: 'Aucune démarche', desc: 'Courriers, suivi, relances — on s\'en occupe' },
                          ].map(({ icon, title, desc }) => (
                            <div key={title} className="bg-muted/40 rounded-xl p-3 space-y-1">
                              <div className="text-xl">{icon}</div>
                              <p className="text-xs font-semibold text-foreground leading-tight">{title}</p>
                              <p className="text-xs text-muted-foreground leading-tight">{desc}</p>
                            </div>
                          ))}
                        </div>

                        {/* Comparatif seul vs. avec nous */}
                        <div className="space-y-2">
                          <p className="text-sm font-semibold text-foreground">En solo vs. avec nous</p>
                          <div className="rounded-xl border overflow-hidden text-xs">
                            <div className="grid grid-cols-2 bg-muted/60 font-semibold text-center">
                              <div className="px-3 py-2 border-r text-muted-foreground">Seul</div>
                              <div className="px-3 py-2 text-primary">Avec Ma Taxe Foncière</div>
                            </div>
                            {[
                              ['Identifier la base légale (CGI, LPF)', 'On s\'en charge ✅'],
                              ['Rédiger le courrier conforme', 'On s\'en charge ✅'],
                              ['Suivre le dossier, relancer le SIP', 'On s\'en charge ✅'],
                              ['Risque de rejet pour vice de forme', 'Dossier vérifié ✅'],
                              ['~30 heures de démarches', '2 minutes de votre temps ✅'],
                            ].map(([left, right], i) => (
                              <div key={i} className={`grid grid-cols-2 ${i % 2 === 0 ? 'bg-background' : 'bg-muted/20'}`}>
                                <div className="px-3 py-2 border-r text-muted-foreground">{left}</div>
                                <div className="px-3 py-2 text-primary font-medium">{right}</div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* CTA principal */}
                        <div className="space-y-2">
                          <Button size="lg" className="w-full min-h-[56px] text-base" onClick={handleSubmit} disabled={isSubmitting}>
                            {isSubmitting ? 'Enregistrement...' : (
                              <>✅ Lancer ma réclamation <ArrowRight className="w-4 h-4 ml-2" /></>
                            )}
                          </Button>
                          <p className="text-muted-foreground text-center text-sm">
                            0€ si on ne gagne pas · 30% du gain uniquement · Annulable 14 jours
                          </p>
                          <p className="text-xs text-center text-muted-foreground">
                            Délai légal : 31 décembre {formData.taxYear} — après cette date, la réclamation n'est plus recevable.
                          </p>
                        </div>

                        {/* Ne rien faire — déprioritisé */}
                        <div className="rounded-lg border border-dashed border-muted-foreground/30 p-3 opacity-50">
                          <div className="flex items-start gap-2">
                            <span className="text-sm mt-0.5">❌</span>
                            <div>
                              <p className="text-xs font-medium text-foreground">Ne rien faire</p>
                              <p className="text-xs text-muted-foreground">
                                Vous continuez à payer {diff.toLocaleString('fr-FR', { maximumFractionDigits: 0 })} €/an de trop,
                                soit {(diff * 10).toLocaleString('fr-FR', { maximumFractionDigits: 0 })} € perdus sur 10 ans.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Note données imprécises */}
                        <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg px-4 py-3 text-sm text-muted-foreground">
                          💡 Vos données n'étaient pas exactes ? Pas de problème — refaîtes une analyse quand vous aurez toutes les bonnes données.
                        </div>

                      </div>{/* fin colonne contenu */}

                      {/* Illustration accompagnement — desktop uniquement */}
                      <div className="hidden md:flex w-40 flex-shrink-0 flex-col items-center justify-start pt-4">
                        <div className="sticky top-6 flex flex-col items-center gap-2">
                          <svg viewBox="0 0 160 240" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto" aria-hidden="true">
                            {/* Conseiller */}
                            <circle cx="52" cy="32" r="20" fill="hsl(220,91%,42%)" opacity="0.18"/>
                            <circle cx="52" cy="32" r="13" fill="hsl(220,91%,42%)" opacity="0.35"/>
                            <rect x="36" y="56" width="32" height="44" rx="12" fill="hsl(220,91%,42%)" opacity="0.22"/>
                            {/* Bras tendu vers le document */}
                            <path d="M68 72 Q90 58 108 68" stroke="hsl(220,91%,42%)" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.4"/>
                            <circle cx="110" cy="69" r="6" fill="hsl(220,91%,42%)" opacity="0.4"/>
                            {/* Jambes conseiller */}
                            <rect x="39" y="98" width="11" height="32" rx="6" fill="hsl(220,91%,42%)" opacity="0.18"/>
                            <rect x="53" y="98" width="11" height="32" rx="6" fill="hsl(220,91%,42%)" opacity="0.18"/>

                            {/* Document partagé */}
                            <rect x="74" y="80" width="30" height="38" rx="4" fill="white" stroke="hsl(220,91%,42%)" strokeWidth="1.5" opacity="0.9"/>
                            <line x1="80" y1="91" x2="98" y2="91" stroke="hsl(220,91%,42%)" strokeWidth="1.2" opacity="0.45"/>
                            <line x1="80" y1="99" x2="98" y2="99" stroke="hsl(220,91%,42%)" strokeWidth="1.2" opacity="0.45"/>
                            <line x1="80" y1="107" x2="91" y2="107" stroke="hsl(220,91%,42%)" strokeWidth="1.2" opacity="0.45"/>
                            {/* Checkmark sur le doc */}
                            <circle cx="88" cy="132" r="11" fill="hsl(220,91%,42%)" opacity="0.13"/>
                            <path d="M83 132 L87 136 L94 125" stroke="hsl(220,91%,42%)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.65"/>

                            {/* Client */}
                            <circle cx="116" cy="118" r="18" fill="hsl(220,91%,42%)" opacity="0.12"/>
                            <circle cx="116" cy="118" r="12" fill="hsl(220,91%,42%)" opacity="0.28"/>
                            <rect x="102" y="137" width="28" height="38" rx="11" fill="hsl(220,91%,42%)" opacity="0.18"/>
                            {/* Jambes client */}
                            <rect x="105" y="173" width="10" height="28" rx="5" fill="hsl(220,91%,42%)" opacity="0.15"/>
                            <rect x="117" y="173" width="10" height="28" rx="5" fill="hsl(220,91%,42%)" opacity="0.15"/>

                            {/* Étincelles */}
                            <circle cx="148" cy="42" r="3.5" fill="hsl(220,91%,42%)" opacity="0.28"/>
                            <circle cx="22" cy="78" r="2.5" fill="hsl(220,91%,42%)" opacity="0.2"/>
                            <circle cx="150" cy="160" r="3" fill="hsl(220,91%,42%)" opacity="0.22"/>
                            <circle cx="138" cy="88" r="2" fill="hsl(220,91%,42%)" opacity="0.2"/>
                          </svg>
                          <p className="text-center text-xs text-muted-foreground leading-tight px-1">
                            Nous gérons tout<br/>à votre place
                          </p>
                        </div>
                      </div>

                    </div>{/* fin layout deux colonnes */}
                  </>
                );
              }

              // --- Cas non-surpaiement (code existant inchangé) ---
              let bgClass = 'bg-success/10 border border-success/20';
              let title = '✅ Taxe conforme';
              let description: string | null = null;

              if (isSousPaiement) {
                bgClass = 'bg-blue-50 border border-blue-200 dark:bg-blue-950/30 dark:border-blue-800';
                title = 'ℹ️ Taxe inférieure à notre estimation';
                description = "Au vu des informations fournies, votre taxe actuelle semble inférieure à ce qu'elle devrait être selon notre calcul. Nous ne recommandons pas de réclamation. Si vous pensez malgré tout payer trop, vérifiez bien les informations saisies dans le formulaire (surface, catégorie, dépendances).";
              }

              return (
                <>
                  {/* Taxe estimée — seule valeur visible (cas non-surpaiement) */}
                  <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-8 text-center">
                    <div className="text-sm text-muted-foreground mb-1">Taxe foncière estimée</div>
                    <div className="text-4xl font-bold text-primary">
                      {vlcResult.taxe_fonciere_estimee.toFixed(2)} €
                    </div>
                  </div>

                  <div className={`rounded-lg p-4 ${bgClass}`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">{title}</div>
                        <div className="text-sm text-muted-foreground">
                          Écart: {diff >= 0 ? '+' : ''}{diff.toFixed(2)} € ({vlcResult.comparaison.pourcentage_ecart.toFixed(1)}%)
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">Taxe actuelle</div>
                        <div className="font-bold">{vlcResult.comparaison.taxe_actuelle.toFixed(2)} €</div>
                      </div>
                    </div>
                    {description && (
                      <p className="mt-3 text-sm text-muted-foreground">{description}</p>
                    )}
                  </div>

                  <div ref={crossSellRef}>
                    <CrossSellSection
                      formData={formData}
                      validatedAddress={validatedAddress}
                      vlcActualisee={vlcResult.vlc_actualisee}
                      dpeClasse={dpeClasse}
                      isSurpaiement={false}
                    />
                  </div>
                </>
              );
            })()}

          </CardContent>
        </Card>
      )}


      {/* Navigation — sticky bottom bar, toujours visible sur mobile */}
      <div className="sticky bottom-0 z-10 bg-background/95 backdrop-blur-sm border-t flex justify-between items-center py-3 -mx-4 px-4">
        <Button
          variant="outline"
          size="lg"
          onClick={prevStep}
          disabled={step === 1}
          className="min-h-[48px]"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Précédent
        </Button>

        {step < totalSteps ? (
          <Button size="lg" onClick={nextStep} disabled={!canProceed()} className="min-h-[48px]">
            {step === 1 && "Valider mon adresse"}
            {step === 2 && "Valider mes surfaces"}
            {step === 3 && "Valider le confort"}
            {step === 4 && "Voir mes résultats"}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        ) : vlcResult && !vlcResult.comparaison?.surpaiement_potentiel ? (
          <div className="flex flex-col items-end gap-0.5">
            <Button
              size="lg"
              variant="outline"
              className="min-h-[48px]"
              onClick={() => crossSellRef.current?.scrollIntoView({ behavior: 'smooth' })}
            >
              Découvrir nos autres services
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default HabitationVLCForm;
