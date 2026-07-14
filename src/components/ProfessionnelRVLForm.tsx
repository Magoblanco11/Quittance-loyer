import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Upload, MapPin, Home, Euro, FileText, ArrowRight, ArrowLeft, Maximize, Zap, Loader2, Check, Info, Camera, AlertCircle } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AddressAutocomplete } from "@/components/AddressAutocomplete";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { AuditService } from "@/lib/auditService";
import { estimateCoefficientLocalisation, estimateTarifM2, calculateRVL, estimerVLC1970, calculerVLC1970Actualisee } from "@/lib/rvlCalculations";
import { CommunalTarifService, CommunalTarifData } from "@/lib/communalTarifService";
import { getCoefficientActualisation, NOMS_DEPARTEMENTS } from "@/lib/coefficientsActualisationService";
import { FiscaliteTauxService } from "@/lib/fiscaliteTauxService";
import { Checkbox } from "@/components/ui/checkbox";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ValidationBadge } from "@/components/ui/ValidationBadge";
import { useFieldValidation } from "@/hooks/useFieldValidation";
import TarifCommunalInfo from "@/components/TarifCommunalInfo";
import { EmailInput } from "@/components/ui/EmailInput";
import { validateEmail } from "@/lib/emailValidationSchema";

/**
 * Formulaire de calcul RVL pour LOCAUX PROFESSIONNELS
 * (commerces, bureaux, locaux industriels)
 * 
 * ⚠️ NE PAS UTILISER pour les locaux d'habitation (voir HabitationVLCForm)
 */
export const ProfessionnelRVLForm = () => {
  const [step, setStep] = useState(1);
  const totalSteps = 6; // Bien, Surfaces RVL, Taxe, Détails, Exonérations, Confirmation
  const [searchParams] = useSearchParams();
  const prefillAddress = searchParams.get('address') ?? '';
  const [formData, setFormData] = useState({
    // Adresse
    address: prefillAddress,
    postalCode: '',
    city: '',
    propertyType: '',
    email: '',
    
    // Mode de calcul: RVL uniquement (Valeur Locative Révisée post-2017 - méthode en vigueur)
    calculation_mode: 'rvl' as const,
    
    // Surfaces RVL (m²)
    p1_surface_principale: '',
    p2_surface_secondaire_couverte: '',
    p3_surface_secondaire_non_couverte: '',
    p4_1_stationnement_couvert: '',
    p4_2_stationnement_non_couvert: '',
    
    // Taxe actuelle
    currentTax: '',
    taxYear: new Date().getFullYear().toString(),
    
    // Coefficients (auto-calculés mais modifiables)
    coefficient_localisation: '',
    coefficient_neutralisation: '0.80',        // Coefficient de neutralisation RVL (0.60 à 1.00)
    coefficient_actualisation: '',             // Coefficient d'actualisation départemental (Tableau 230 - ~1.50 à 1.90)
    tarif_m2: '',
    vlc_1970: '',                              // VLC 1970 originale (avant actualisation)
    vlc_1970_actualisee: '',                   // VLC 1970 × Coef. actualisation × Coef. revalorisation
    
    // Taux d'imposition (séparés pour affichage détaillé)
    taux_global: '',
    taux_communal: '',
    taux_intercommunal: '',
    taux_ordures_menageres: '',   // TEOM
    taux_gemapi: '',               // GEMAPI
    taux_tse: '',                  // TSE
    
    // Détails du bien - Équipements (utilisés pour VLC 1970 - équivalences superficielles)
    bathrooms: '1',
    toilets: '1',
    baignoires: '0',
    bidets: '0',
    heated_rooms_count: '0',
    has_water: false,
    has_electricity: false,
    has_gas: false,
    has_shower: false,
    has_sink: false,
    has_sewer: false,
    has_wc: false,
    has_garbage_chute: false,
    has_heated_rooms: false,
    piece_reception: false,
    has_jardin: false,
    
    // Détails du bien - État et caractéristiques (Articles 324 P, Q, R, S annexe III CGI)
    caractere_architectural: '',
    etat_construction: '',
    dimension_pieces: '',
    impression_ensemble: '',
    etat_entretien: '',
    situation_generale: '',           // Coefficient de situation générale
    situation_particuliere: '',
    
    // Exonérations (sélection multiple)
    selected_exonerations: [] as string[],
    
    // Document
    taxDocument: null as File | null,
  });

  const [validatedAddress, setValidatedAddress] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rvlEstimation, setRvlEstimation] = useState<any>(null);
  
  const [vlc1970EstimeeAutomatic, setVlc1970EstimeeAutomatic] = useState(false); // Track if VLC 1970 is estimated
  const navigate = useNavigate();
  const { toast } = useToast();

  // État pour stocker le département détecté
  const [detectedDepartement, setDetectedDepartement] = useState<{ code: string; nom: string; coefficient: number } | null>(null);

  // Hooks de validation en temps réel (éléments 94-99 du document IDL)
  const entretienValidation = useFieldValidation({
    type: 'entretien',
    value: formData.etat_entretien,
    enabled: !!formData.etat_entretien
  });

  const situationGeneraleValidation = useFieldValidation({
    type: 'situation_generale',
    value: formData.situation_generale,
    enabled: !!formData.situation_generale
  });

  const situationParticuliereValidation = useFieldValidation({
    type: 'situation_particuliere',
    value: formData.situation_particuliere,
    enabled: !!formData.situation_particuliere
  });

  // Auto-calculer les coefficients, récupérer le tarif communal et les taux de fiscalité locale
  useEffect(() => {
    const fetchCommunalData = async () => {
      if (validatedAddress?.codeInsee && formData.propertyType) {
        console.log('🔍 Récupération données communales pour INSEE:', validatedAddress.codeInsee);
        
        // Calculer le coefficient de localisation
        const coefLoc = estimateCoefficientLocalisation(formData.postalCode);
        
        // Récupérer le coefficient d'actualisation départemental (tableau 230)
        const coeffActualisation = getCoefficientActualisation(validatedAddress.codeInsee);
        if (coeffActualisation) {
          setDetectedDepartement({
            code: coeffActualisation.departement,
            nom: coeffActualisation.nomDepartement,
            coefficient: coeffActualisation.coefficient
          });
        }
        
        // Récupérer le tarif depuis l'API gouvernementale
        // Codes nature_locaux DGFiP : M/A = résidentiel, K = commerce, P = bureau/professionnel
        const natureLocaux = formData.propertyType === 'maison' ? 'M'
          : formData.propertyType === 'appartement' ? 'A'
          : formData.propertyType === 'commercial' ? 'K'
          : formData.propertyType === 'bureau' ? 'P'
          : 'K'; // défaut professionnel = commerce (K)
        const tarifData = await CommunalTarifService.getTarifByCodeInsee(
          validatedAddress.codeInsee,
          undefined,
          natureLocaux
        );
        
        // Récupérer les taux de fiscalité locale (communal + intercommunal)
        // Utiliser l'année précédente car les données fiscales sont publiées avec retard
        const exerciceFiscal = (parseInt(formData.taxYear) || new Date().getFullYear()) - 1;
        const fiscaliteData = await FiscaliteTauxService.getTauxByCodeInsee(
          validatedAddress.codeInsee,
          exerciceFiscal
        );
        
        // Utiliser le tarif API si disponible, sinon fallback sur estimation
        const tarif = tarifData?.tarif_m2 || estimateTarifM2(formData.postalCode, formData.propertyType);
        
        setFormData(prev => ({
          ...prev,
          coefficient_localisation: coefLoc.toFixed(2),
          tarif_m2: tarif.toFixed(2),
          taux_global: fiscaliteData?.tauxGlobalBati.toFixed(2) || prev.taux_global,
          taux_communal: fiscaliteData?.tauxCommunal.toFixed(2) || prev.taux_communal,
          taux_intercommunal: fiscaliteData?.tauxIntercommunal.toFixed(2) || prev.taux_intercommunal,
          // Taxes annexes (TEOM, GEMAPI, TSE)
          taux_ordures_menageres: fiscaliteData?.tauxTEOM ? fiscaliteData.tauxTEOM.toFixed(3) : prev.taux_ordures_menageres,
          taux_gemapi: fiscaliteData?.tauxGEMAPI ? fiscaliteData.tauxGEMAPI.toFixed(3) : prev.taux_gemapi,
          taux_tse: fiscaliteData?.tauxTSE ? fiscaliteData.tauxTSE.toFixed(3) : prev.taux_tse,
          // Le coefficient d'actualisation départemental (Tableau 230) sert à actualiser la VLC 1970
          // Il NE doit PAS être confondu avec le coefficient de neutralisation (0.60-1.00)
          coefficient_actualisation: coeffActualisation?.coefficient.toFixed(2) || prev.coefficient_actualisation
        }));

        console.log('📋 Taxes annexes récupérées - TEOM:', fiscaliteData?.tauxTEOM, '% | GEMAPI:', fiscaliteData?.tauxGEMAPI, '% | TSE:', fiscaliteData?.tauxTSE, '%');

        const messages = [];
        if (coeffActualisation) {
          messages.push(`Dept. ${coeffActualisation.nomDepartement}: coef. ${coeffActualisation.coefficient}`);
        }
        if (tarifData) {
          messages.push(`Tarif: ${tarif.toFixed(2)}€/m²`);
        }
        if (fiscaliteData) {
          messages.push(`Taux: ${fiscaliteData.tauxGlobalBati.toFixed(2)}%`);
        }
        
        if (messages.length > 0) {
          toast({
            title: "Données communales récupérées",
            description: messages.join(' • '),
          });
        }
      } else if (formData.postalCode && formData.propertyType) {
        // Fallback si pas de code INSEE
        const coefLoc = estimateCoefficientLocalisation(formData.postalCode);
        const tarif = estimateTarifM2(formData.postalCode, formData.propertyType);
        setFormData(prev => ({
          ...prev,
          coefficient_localisation: coefLoc.toFixed(2),
          tarif_m2: tarif.toFixed(2)
        }));
      }
    };

    fetchCommunalData();
  }, [validatedAddress, formData.postalCode, formData.propertyType, formData.taxYear]);

  // Auto-calculer la VLC 1970 actualisée
  // Si VLC 1970 fournie: utiliser la valeur réelle
  // Si VLC 1970 absente: estimer automatiquement basée sur la surface pondérée
  useEffect(() => {
    const coefActualisation = parseFloat(formData.coefficient_actualisation) || 0;
    const surfacePrincipale = parseFloat(formData.p1_surface_principale) || 0;
    
    if (formData.vlc_1970 && coefActualisation > 0) {
      // CAS 1: VLC 1970 fournie par l'utilisateur
      const vlc1970 = parseFloat(formData.vlc_1970);
      if (vlc1970 > 0) {
        const vlcActualisee = calculerVLC1970Actualisee(vlc1970, coefActualisation);
        setVlc1970EstimeeAutomatic(false);
        setFormData(prev => ({
          ...prev,
          vlc_1970_actualisee: vlcActualisee.toFixed(2)
        }));
      }
    } else if (surfacePrincipale > 0 && coefActualisation > 0 && formData.postalCode) {
      // CAS 2: Estimation automatique de la VLC 1970
      // Calculer la surface pondérée approximative
      const p2 = parseFloat(formData.p2_surface_secondaire_couverte) || 0;
      const p3 = parseFloat(formData.p3_surface_secondaire_non_couverte) || 0;
      const p4_1 = parseFloat(formData.p4_1_stationnement_couvert) || 0;
      const p4_2 = parseFloat(formData.p4_2_stationnement_non_couvert) || 0;
      
      const surfacePonderee = surfacePrincipale * 1.0 + p2 * 0.5 + p3 * 0.2 + p4_1 * 0.5 + p4_2 * 0.2;
      
      // Estimer la VLC 1970 originale
      const vlc1970Estimee = estimerVLC1970(surfacePonderee, formData.postalCode);
      
      // Calculer la VLC actualisée
      const vlcActualisee = calculerVLC1970Actualisee(vlc1970Estimee, coefActualisation);
      
      setVlc1970EstimeeAutomatic(true);
      setFormData(prev => ({
        ...prev,
        vlc_1970_actualisee: vlcActualisee.toFixed(2)
      }));
    }
  }, [
    formData.vlc_1970, 
    formData.coefficient_actualisation, 
    formData.p1_surface_principale,
    formData.p2_surface_secondaire_couverte,
    formData.p3_surface_secondaire_non_couverte,
    formData.p4_1_stationnement_couvert,
    formData.p4_2_stationnement_non_couvert,
    formData.postalCode
  ]);

  // Calculer l'estimation RVL en temps réel
  useEffect(() => {
    if (formData.p1_surface_principale && formData.tarif_m2 && formData.coefficient_localisation) {
      const p1 = parseFloat(formData.p1_surface_principale) || 0;
      const p2 = parseFloat(formData.p2_surface_secondaire_couverte) || 0;
      const p3 = parseFloat(formData.p3_surface_secondaire_non_couverte) || 0;
      const p4_1 = parseFloat(formData.p4_1_stationnement_couvert) || 0;
      const p4_2 = parseFloat(formData.p4_2_stationnement_non_couvert) || 0;
      
      if (p1 > 0) {
        const result = calculateRVL({
          p1_surface_principale: p1,
          p2_surface_secondaire_couverte: p2,
          p3_surface_secondaire_non_couverte: p3,
          p4_1_stationnement_couvert: p4_1,
          p4_2_stationnement_non_couvert: p4_2,
          tarif_m2: parseFloat(formData.tarif_m2),
          coefficient_localisation: parseFloat(formData.coefficient_localisation),
          coefficient_neutralisation: parseFloat(formData.coefficient_neutralisation),
          vlc_1970_actualisee: parseFloat(formData.vlc_1970_actualisee) || 0,
          taux_global: parseFloat(formData.taux_global) || 37.76,
          taux_communal: parseFloat(formData.taux_communal) || 0,
          taux_intercommunal: parseFloat(formData.taux_intercommunal) || 0,
          // Mode de calcul
          calculation_mode: formData.calculation_mode,
          // Coefficients d'état et qualité (articles 324 P, Q, R, S CGI)
          etat_entretien: formData.etat_entretien || undefined,
          caractere_architectural: formData.caractere_architectural || undefined,
          impression_ensemble: formData.impression_ensemble || undefined,
          situation_generale: formData.situation_generale || undefined,
          situation_particuliere: formData.situation_particuliere || undefined,
          // Équipements pour VLC 1970 (équivalences superficielles)
          has_water: formData.has_water,
          has_gas: formData.has_gas,
          has_electricity: formData.has_electricity,
          has_sewer: formData.has_sewer,
          has_garbage_chute: formData.has_garbage_chute,
          baignoires: parseInt(formData.baignoires) || 0,
          has_shower: formData.has_shower,
          has_sink: formData.has_sink,
          has_wc: formData.has_wc,
          toilets: parseInt(formData.toilets) || 1,
          has_heated_rooms: formData.has_heated_rooms,
          heated_rooms_count: parseInt(formData.heated_rooms_count) || 0,
          nature_locaux: formData.propertyType === 'maison' || formData.propertyType === 'appartement' ? 'H'
            : formData.propertyType === 'bureau' ? 'P'
            : 'K' as const
        });
        setRvlEstimation(result);

        // Alerte admin si taxe estimée = 0€
        if (result.taxe_fonciere_estimee === 0) {
          import('@/lib/adminAlertService').then(({ sendZeroTaxAlert }) => {
            sendZeroTaxAlert({
              formulaire: 'professionnel',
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
              surface_principale: parseFloat(formData.p1_surface_principale) || 0,
            });
          });
        }
      }
    }
  }, [
    formData.p1_surface_principale,
    formData.p2_surface_secondaire_couverte,
    formData.p3_surface_secondaire_non_couverte,
    formData.p4_1_stationnement_couvert,
    formData.p4_2_stationnement_non_couvert,
    formData.tarif_m2,
    formData.coefficient_localisation,
    formData.coefficient_neutralisation,
    formData.vlc_1970_actualisee,
    formData.taux_global,
    formData.calculation_mode,
    formData.etat_entretien,
    formData.caractere_architectural,
    formData.impression_ensemble,
    formData.situation_generale,
    formData.situation_particuliere,
    formData.has_water,
    formData.has_gas,
    formData.has_electricity,
    formData.has_sewer,
    formData.has_garbage_chute,
    formData.baignoires,
    formData.has_shower,
    formData.has_sink,
    formData.has_wc,
    formData.toilets,
    formData.has_heated_rooms,
    formData.heated_rooms_count
  ]);

  const handleInputChange = (field: string, value: string | boolean | string[]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, taxDocument: file }));
    }
  };

  const validateStep = () => {
    switch(step) {
      case 1:
        // Valider l'email
        const emailValidation = validateEmail(formData.email);
        if (!emailValidation.isValid) {
          toast({
            variant: "destructive",
            title: "Email invalide",
            description: emailValidation.error || "Veuillez entrer une adresse email valide"
          });
          return false;
        }
        if (!validatedAddress || !formData.propertyType || !formData.email) {
          toast({
            variant: "destructive",
            title: "Informations manquantes",
            description: "Veuillez compléter tous les champs obligatoires"
          });
          return false;
        }
        return true;
      case 2:
        if (!formData.p1_surface_principale || parseFloat(formData.p1_surface_principale) <= 0) {
          toast({
            variant: "destructive",
            title: "Surface principale manquante",
            description: "Veuillez renseigner la surface principale (P1)"
          });
          return false;
        }
        return true;
      case 3:
        if (!formData.currentTax || parseFloat(formData.currentTax) <= 0) {
          toast({
            variant: "destructive",
            title: "Montant de taxe manquant",
            description: "Veuillez renseigner le montant de votre taxe foncière actuelle"
          });
          return false;
        }
        return true;
      case 4:
        // Détails du bien - champs obligatoires (Articles 324 P, Q, R, S annexe III CGI)
        const requiredFields = [
          { field: 'caractere_architectural', label: 'Caractère architectural' },
          { field: 'etat_construction', label: 'État de construction' },
          { field: 'etat_entretien', label: 'État d\'entretien' },
          { field: 'dimension_pieces', label: 'Dimension des pièces' },
          { field: 'impression_ensemble', label: 'Impression d\'ensemble' },
          { field: 'situation_generale', label: 'Situation générale' },
          { field: 'situation_particuliere', label: 'Situation particulière' }
        ];
        const missingFields = requiredFields.filter(f => !formData[f.field as keyof typeof formData]);
        if (missingFields.length > 0) {
          toast({
            variant: "destructive",
            title: "Informations manquantes",
            description: `Veuillez renseigner : ${missingFields.map(f => f.label).join(', ')}`
          });
          return false;
        }
        return true;
      case 5:
        // Photos Street View - optionnel
        return true;
      case 6:
        // Exonérations optionnelles
        return true;
      case 7:
        // Confirmation
        return true;
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep()) {
      setStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;

    setIsSubmitting(true);

    try {
      const dossierId = crypto.randomUUID();
      console.log('📝 Création du dossier RVL avec ID:', dossierId);

      // Vérifier si l'utilisateur est authentifié
      const { data: { user } } = await supabase.auth.getUser();
      const currentUserId = user?.id || null;
      
      console.log('👤 User authenticated:', !!currentUserId);

      // Préparer les données d'exonération
      const exonerations = formData.selected_exonerations.length > 0 
        ? formData.selected_exonerations.map(type => ({
            type: 'partielle' as const,
            motif: type,
            taux_exoneration: 100 // Par défaut, à ajuster selon le type
          }))
        : undefined;

      // Calculer le RVL final
      const rvlResult = calculateRVL({
        p1_surface_principale: parseFloat(formData.p1_surface_principale),
        p2_surface_secondaire_couverte: parseFloat(formData.p2_surface_secondaire_couverte) || 0,
        p3_surface_secondaire_non_couverte: parseFloat(formData.p3_surface_secondaire_non_couverte) || 0,
        p4_1_stationnement_couvert: parseFloat(formData.p4_1_stationnement_couvert) || 0,
        p4_2_stationnement_non_couvert: parseFloat(formData.p4_2_stationnement_non_couvert) || 0,
        tarif_m2: parseFloat(formData.tarif_m2),
        coefficient_localisation: parseFloat(formData.coefficient_localisation),
        coefficient_neutralisation: parseFloat(formData.coefficient_neutralisation),
        vlc_1970_actualisee: parseFloat(formData.vlc_1970_actualisee) || 0,
        taux_global: parseFloat(formData.taux_global) || 37.76,
        taux_communal: parseFloat(formData.taux_communal) || 0,
        taux_intercommunal: parseFloat(formData.taux_intercommunal) || 0,
        // Mode de calcul
        calculation_mode: formData.calculation_mode,
        // Coefficients d'état et qualité (articles 324 P, Q, R, S CGI)
        etat_entretien: formData.etat_entretien || undefined,
        caractere_architectural: formData.caractere_architectural || undefined,
        impression_ensemble: formData.impression_ensemble || undefined,
        situation_generale: formData.situation_generale || undefined,
        situation_particuliere: formData.situation_particuliere || undefined,
        // Équipements pour VLC 1970 (équivalences superficielles)
        has_water: formData.has_water,
        has_gas: formData.has_gas,
        has_electricity: formData.has_electricity,
        has_sewer: formData.has_sewer,
        has_garbage_chute: formData.has_garbage_chute,
        baignoires: parseInt(formData.baignoires) || 0,
        has_shower: formData.has_shower,
        has_sink: formData.has_sink,
        has_wc: formData.has_wc,
        toilets: parseInt(formData.toilets) || 1,
        has_heated_rooms: formData.has_heated_rooms,
        heated_rooms_count: parseInt(formData.heated_rooms_count) || 0,
        exonerations,
        nature_locaux: formData.propertyType === 'maison' || formData.propertyType === 'appartement' ? 'H'
          : formData.propertyType === 'bureau' ? 'P'
          : 'K' as const
      });

      // Insérer dans la base de données
      const { error: dossierError } = await supabase
        .from('dossiers_taxe_fonciere')
        .insert([{
          user_id: currentUserId,
          email: formData.email,
          address: validatedAddress.address,
          postal_code: validatedAddress.postcode,
          city: validatedAddress.city,
          property_type: formData.propertyType,
          living_area: parseFloat(formData.p1_surface_principale),
          current_tax_amount: parseFloat(formData.currentTax),
          tax_year: parseInt(formData.taxYear),
          status: 'pending',
          // Équipements
          bathrooms: parseInt(formData.bathrooms) || 1,
          toilets: parseInt(formData.toilets) || 1,
          baignoires: parseInt(formData.baignoires) || 0,
          bidets: parseInt(formData.bidets) || 0,
          has_water: formData.has_water,
          has_electricity: formData.has_electricity,
          has_gas: formData.has_gas,
          has_shower: formData.has_shower,
          has_sink: formData.has_sink,
          has_sewer: formData.has_sewer,
          has_wc: formData.has_wc,
          has_garbage_chute: formData.has_garbage_chute,
          has_heated_rooms: formData.has_heated_rooms,
          piece_reception: formData.piece_reception,
          has_jardin: formData.has_jardin,
          // État et caractéristiques
          caractere_architectural: formData.caractere_architectural || null,
          etat_construction: formData.etat_construction || null,
          dimension_pieces: formData.dimension_pieces || null,
          impression_ensemble: formData.impression_ensemble || null,
          etat_entretien: formData.etat_entretien || null,
          situation_particuliere: formData.situation_particuliere || null,
          // Stocker les données RVL dans annexe_surfaces (JSON)
          annexe_surfaces: JSON.parse(JSON.stringify({
            rvl_method: true,
            p1_surface_principale: parseFloat(formData.p1_surface_principale),
            p2_surface_secondaire_couverte: parseFloat(formData.p2_surface_secondaire_couverte) || 0,
            p3_surface_secondaire_non_couverte: parseFloat(formData.p3_surface_secondaire_non_couverte) || 0,
            p4_1_stationnement_couvert: parseFloat(formData.p4_1_stationnement_couvert) || 0,
            p4_2_stationnement_non_couvert: parseFloat(formData.p4_2_stationnement_non_couvert) || 0,
            coefficient_localisation: parseFloat(formData.coefficient_localisation),
            coefficient_neutralisation: parseFloat(formData.coefficient_neutralisation),
            coefficient_actualisation: parseFloat(formData.coefficient_actualisation) || null,
            vlc_1970: parseFloat(formData.vlc_1970) || null,
            vlc_1970_actualisee: parseFloat(formData.vlc_1970_actualisee) || null,
            vlc_1970_estimee: vlc1970EstimeeAutomatic,  // Track if VLC 1970 was estimated
            tarif_m2: parseFloat(formData.tarif_m2),
            taux_global: parseFloat(formData.taux_global) || 37.76,
            // Coefficients d'état et qualité (Articles 324 P, Q, R, S annexe III CGI)
            caractere_architectural: formData.caractere_architectural || null,
            etat_construction: formData.etat_construction || null,
            dimension_pieces: formData.dimension_pieces || null,
            impression_ensemble: formData.impression_ensemble || null,
            etat_entretien: formData.etat_entretien || null,
            situation_generale: formData.situation_generale || null,
            situation_particuliere: formData.situation_particuliere || null,
            rvl_result: rvlResult,
            exonerations
          }))
        }])
        .select()
        .single();

      if (dossierError) {
        console.error('❌ Erreur création dossier:', dossierError);
        throw new Error(`Erreur lors de la création du dossier: ${dossierError.message}`);
      }

      const createdDossier = await supabase
        .from('dossiers_taxe_fonciere')
        .select('id')
        .eq('email', formData.email)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      const finalDossierId = createdDossier.data?.id || dossierId;

      // Upload document si fourni
      if (formData.taxDocument) {
        const taxDocFileName = `tax-document-${Date.now()}.${formData.taxDocument.name.split('.').pop()}`;
        const taxDocPath = `tax-documents/${finalDossierId}/${taxDocFileName}`;
        
        await supabase.storage
          .from('property-documents')
          .upload(taxDocPath, formData.taxDocument);

        await supabase
          .from('property_documents')
          .insert({
            property_id: finalDossierId,
            document_type: 'tax_notice',
            file_name: formData.taxDocument.name,
            file_path: taxDocPath,
            mime_type: formData.taxDocument.type,
            file_size: formData.taxDocument.size,
            processed: false
          });
      }

      // Créer le case_status
      await supabase
        .from('case_status')
        .insert({
          property_id: finalDossierId,
          status: 'analysis'
        });

      // Log audit
      await AuditService.logAction('dossier_created_rvl', {
        dossier_id: finalDossierId,
        email: formData.email,
        address: validatedAddress.address,
        current_tax: formData.currentTax,
        rvl_estimation: rvlResult.taxe_fonciere_estimee
      });

      // Envoyer email de vérification
      const { error: emailError } = await supabase.functions.invoke('send-verification-email', {
        body: {
          dossierId: finalDossierId,
          email: formData.email
        }
      });

      if (emailError) {
        console.error('Error sending verification email:', emailError);
      }

      toast({
        title: "Dossier créé avec succès !",
        description: "Redirection vers votre analyse..."
      });

      // Rediriger vers la page de comparaison
      setTimeout(() => {
        navigate(`/comparison/${finalDossierId}`);
      }, 1000);

    } catch (error) {
      console.error('❌ Erreur:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepInfo = () => {
    const steps = [
      { icon: <Home className="w-6 h-6" />, title: "Votre bien", description: "Informations de base" },
      { icon: <Maximize className="w-6 h-6" />, title: "Surfaces RVL", description: "Classification officielle" },
      { icon: <Euro className="w-6 h-6" />, title: "Taxe actuelle", description: "Montant et taux" },
      { icon: <Zap className="w-6 h-6" />, title: "Détails du bien", description: "Équipements et caractéristiques" },
      { icon: <Camera className="w-6 h-6" />, title: "Photos Street View", description: "Capture du bien (optionnel)" },
      { icon: <FileText className="w-6 h-6" />, title: "Exonérations", description: "Réductions applicables (optionnel)" },
      { icon: <Check className="w-6 h-6" />, title: "Confirmation", description: "Récapitulatif" }
    ];
    return steps[step - 1] || steps[0];
  };

  const stepInfo = getStepInfo();

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-medium text-muted-foreground">
            Étape {step} sur {totalSteps}
          </span>
          <span className="text-sm font-medium text-primary">
            {Math.round((step / totalSteps) * 100)}%
          </span>
        </div>
        <Progress value={(step / totalSteps) * 100} className="h-2" />
      </div>

      <Card className="shadow-elegant animate-fade-in">
        <CardHeader className="text-center pb-6">
          <div className="flex justify-center mb-4">
            <div className="p-4 rounded-full bg-primary/10 text-primary">
              {stepInfo.icon}
            </div>
          </div>
          <CardTitle className="text-3xl font-bold text-foreground mb-2">
            {stepInfo.title}
          </CardTitle>
          <p className="text-lg text-muted-foreground">
            {stepInfo.description}
          </p>
        </CardHeader>

        <CardContent className="space-y-6 px-8 pb-8">
          {/* STEP 1: Informations de base */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                <Label className="text-base">Adresse complète *</Label>
                <AddressAutocomplete
                  placeholder="Ex: 123 rue de la République, Paris"
                  value={formData.address}
                  onChange={(validated) => {
                    setValidatedAddress(validated);
                    setFormData(prev => ({
                      ...prev,
                      address: validated.address,
                      postalCode: validated.postcode,
                      city: validated.city
                    }));
                  }}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="propertyType" className="text-base">Type de bien *</Label>
                  <Select onValueChange={(value) => handleInputChange('propertyType', value)}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Choisir" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="house">🏡 Maison</SelectItem>
                      <SelectItem value="apartment">🏢 Appartement</SelectItem>
                      <SelectItem value="commercial">🏪 Commercial</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-base">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="votre@email.fr"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="h-12"
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Surfaces RVL */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              {/* Information sur la méthode RVL (seule méthode en vigueur) */}
              <div className="p-4 rounded-lg border bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-600" />
                  Méthode RVL (Valeur Locative Révisée)
                </h4>
                <p className="text-sm text-muted-foreground">
                  Cette méthode officielle en vigueur utilise 5 catégories de surfaces avec des pondérations différentes pour calculer votre taxe foncière de manière juste et conforme à la réglementation actuelle.
                </p>
              </div>

              <TooltipProvider>
                <div className="space-y-4">
                  {/* P1: Surface principale */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="p1" className="text-base font-semibold">P1 - Surface principale * (pondération 100%)</Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">Surface habitable principale : pièces de vie, chambres, cuisine, salle de bain...</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="relative">
                      <Input
                        id="p1"
                        type="number"
                        step="0.01"
                        placeholder="Ex: 85.50"
                        value={formData.p1_surface_principale}
                        onChange={(e) => handleInputChange('p1_surface_principale', e.target.value)}
                        className="h-12 text-base pr-12"
                        required
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">m²</span>
                    </div>
                  </div>

                  {/* P2: Surface secondaire couverte */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="p2" className="text-base font-semibold">P2 - Surface secondaire couverte (pondération 50%)</Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">Caves, greniers aménageables, combles, celliers, remises couvertes...</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="relative">
                      <Input
                        id="p2"
                        type="number"
                        step="0.01"
                        placeholder="Ex: 15.00"
                        value={formData.p2_surface_secondaire_couverte}
                        onChange={(e) => handleInputChange('p2_surface_secondaire_couverte', e.target.value)}
                        className="h-12 text-base pr-12"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">m²</span>
                    </div>
                  </div>

                  {/* P3: Surface secondaire non couverte */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="p3" className="text-base font-semibold">P3 - Surface secondaire non couverte (pondération 20%)</Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">Terrasses, balcons, loggias, toitures-terrasses accessibles...</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="relative">
                      <Input
                        id="p3"
                        type="number"
                        step="0.01"
                        placeholder="Ex: 10.00"
                        value={formData.p3_surface_secondaire_non_couverte}
                        onChange={(e) => handleInputChange('p3_surface_secondaire_non_couverte', e.target.value)}
                        className="h-12 text-base pr-12"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">m²</span>
                    </div>
                  </div>

                  {/* P4.1: Stationnement couvert */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="p4_1" className="text-base font-semibold">P4.1 - Stationnement couvert (pondération 50%)</Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">Garages fermés, boxes, places de parking couvertes...</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="relative">
                      <Input
                        id="p4_1"
                        type="number"
                        step="0.01"
                        placeholder="Ex: 20.00"
                        value={formData.p4_1_stationnement_couvert}
                        onChange={(e) => handleInputChange('p4_1_stationnement_couvert', e.target.value)}
                        className="h-12 text-base pr-12"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">m²</span>
                    </div>
                  </div>

                  {/* P4.2: Stationnement non couvert */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="p4_2" className="text-base font-semibold">P4.2 - Stationnement non couvert (pondération 20%)</Label>
                      <Tooltip>
                        <TooltipTrigger>
                          <Info className="w-4 h-4 text-muted-foreground" />
                        </TooltipTrigger>
                        <TooltipContent>
                          <p className="max-w-xs">Places de parking extérieures, emplacements non couverts...</p>
                        </TooltipContent>
                      </Tooltip>
                    </div>
                    <div className="relative">
                      <Input
                        id="p4_2"
                        type="number"
                        step="0.01"
                        placeholder="Ex: 12.00"
                        value={formData.p4_2_stationnement_non_couvert}
                        onChange={(e) => handleInputChange('p4_2_stationnement_non_couvert', e.target.value)}
                        className="h-12 text-base pr-12"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">m²</span>
                    </div>
                  </div>
                </div>
              </TooltipProvider>

              {/* Estimation en temps réel */}
              {rvlEstimation && (
                <div className="mt-6 p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 rounded-lg">
                  <h4 className="font-semibold mb-3 text-green-900 dark:text-green-100">Estimation RVL</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Surface pondérée totale:</span>
                      <p className="font-bold">{rvlEstimation.surface_ponderee.total.toFixed(2)} m²</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">VLC neutralisée:</span>
                      <p className="font-bold">{rvlEstimation.vlc_neutralisee.toFixed(2)} €</p>
                    </div>
                    <div className="col-span-2">
                      <span className="text-muted-foreground">Taxe foncière estimée:</span>
                      <p className="text-xl font-bold text-green-700 dark:text-green-400">
                        {rvlEstimation.taxe_fonciere_estimee.toFixed(2)} € / an
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Taxe actuelle et coefficients */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="space-y-4">
                <Label htmlFor="currentTax" className="text-base font-semibold">Montant de votre taxe foncière actuelle *</Label>
                <div className="relative">
                  <Euro className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <Input
                    id="currentTax"
                    type="number"
                    step="0.01"
                    placeholder="Ex: 1200"
                    value={formData.currentTax}
                    onChange={(e) => handleInputChange('currentTax', e.target.value)}
                    className="pl-11 h-12 text-base"
                    required
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">€</span>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Coefficients et tarifs (calculés automatiquement)</h3>
                <p className="text-sm text-muted-foreground">Ces valeurs sont estimées selon votre zone. Vous pouvez les ajuster si vous connaissez les valeurs exactes.</p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="coef_loc">Coefficient de localisation</Label>
                    <Input
                      id="coef_loc"
                      type="number"
                      step="0.01"
                      value={formData.coefficient_localisation}
                      onChange={(e) => handleInputChange('coefficient_localisation', e.target.value)}
                      className="h-10"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="tarif">Tarif au m² (€)</Label>
                    <Input
                      id="tarif"
                      type="number"
                      step="0.01"
                      value={formData.tarif_m2}
                      onChange={(e) => handleInputChange('tarif_m2', e.target.value)}
                      className="h-10"
                    />
                    {/* Indicateur source DGFIP compact */}
                    <TarifCommunalInfo 
                      codeInsee={validatedAddress?.codeInsee || null}
                      postalCode={formData.postalCode}
                      propertyCategory={formData.propertyType}
                      currentTarif={parseFloat(formData.tarif_m2) || undefined}
                      compact={true}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="coef_neut">Coefficient de neutralisation RVL</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            <p>Coefficient de neutralisation pour le calcul RVL. Valeur comprise entre 0.60 et 1.00.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Input
                      id="coef_neut"
                      type="number"
                      step="0.01"
                      min="0.60"
                      max="1.00"
                      value={formData.coefficient_neutralisation}
                      onChange={(e) => handleInputChange('coefficient_neutralisation', e.target.value)}
                      className="h-10"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="coef_actualisation">Coefficient d'actualisation (Tableau 230)</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            <p>Coefficient départemental du Tableau 230 pour actualiser la VLC 1970 (codes H, K, P, S).</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Input
                      id="coef_actualisation"
                      type="number"
                      step="0.01"
                      value={formData.coefficient_actualisation}
                      onChange={(e) => handleInputChange('coefficient_actualisation', e.target.value)}
                      className="h-10"
                    />
                    {detectedDepartement && (
                      <p className="text-xs text-muted-foreground">
                        📍 {detectedDepartement.nom} ({detectedDepartement.code}) - Coef. officiel: {detectedDepartement.coefficient}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="vlc_1970">VLC 1970 originale (€)</Label>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Info className="h-4 w-4 text-muted-foreground" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-sm">
                            <p className="font-semibold mb-1">Où trouver cette valeur ?</p>
                            <ul className="text-xs space-y-1">
                              <li>• Sur votre <strong>avis de taxe foncière</strong> (mention "base x taux")</li>
                              <li>• Dans votre <strong>relevé de propriété cadastrale</strong> (formulaire 6670)</li>
                              <li>• Auprès de votre <strong>centre des impôts fonciers</strong></li>
                            </ul>
                            <p className="text-xs mt-2 text-muted-foreground">Si non renseignée, une estimation sera calculée automatiquement.</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Input
                      id="vlc_1970"
                      type="number"
                      step="0.01"
                      placeholder="Optionnel - valeur d'origine"
                      value={formData.vlc_1970}
                      onChange={(e) => handleInputChange('vlc_1970', e.target.value)}
                      className="h-10"
                    />
                    <p className="text-xs text-muted-foreground">Valeur locative cadastrale de 1970 (non actualisée)</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label htmlFor="vlc_1970_actualisee">VLC 1970 actualisée (€)</Label>
                      {vlc1970EstimeeAutomatic && (
                        <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/30 dark:text-orange-400 dark:border-orange-800">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Estimée
                        </Badge>
                      )}
                    </div>
                    <Input
                      id="vlc_1970_actualisee"
                      type="number"
                      step="0.01"
                      placeholder="Calculée automatiquement"
                      value={formData.vlc_1970_actualisee}
                      onChange={(e) => {
                        handleInputChange('vlc_1970_actualisee', e.target.value);
                        setVlc1970EstimeeAutomatic(false); // User override
                      }}
                      className={`h-10 ${vlc1970EstimeeAutomatic ? 'border-orange-300 dark:border-orange-700' : ''}`}
                    />
                    <p className="text-xs text-muted-foreground">
                      {vlc1970EstimeeAutomatic 
                        ? "⚠️ Valeur estimée - Renseignez la VLC 1970 pour plus de précision"
                        : "VLC 1970 × Coef. actualisation × Coef. revalorisation (3.45)"
                      }
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Taux d'imposition locaux (optionnel)</h3>
                <div className="space-y-2">
                  <Label htmlFor="taux_global">Taux global TFB (%)</Label>
                  <Input
                    id="taux_global"
                    type="number"
                    step="0.01"
                    placeholder="37.76"
                    value={formData.taux_global}
                    onChange={(e) => handleInputChange('taux_global', e.target.value)}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">Taux communal + intercommunal pour les propriétés bâties</p>
                </div>
              </div>

              {/* Affichage source DGFIP détaillé - toujours affiché */}
              <TarifCommunalInfo 
                codeInsee={validatedAddress?.codeInsee || null}
                postalCode={formData.postalCode}
                propertyCategory={formData.propertyType}
                currentTarif={parseFloat(formData.tarif_m2) || undefined}
                onTarifLoaded={(data) => {
                  if (data && data.tarif_m2 && !formData.tarif_m2) {
                    handleInputChange('tarif_m2', data.tarif_m2.toFixed(2));
                  }
                }}
              />

              {/* Document upload */}
              <div className="space-y-2">
                <Label htmlFor="taxDoc">Avis de taxe foncière (optionnel)</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary/50 transition-colors">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <Input
                    id="taxDoc"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label htmlFor="taxDoc" className="cursor-pointer">
                    <span className="text-sm text-muted-foreground">
                      {formData.taxDocument ? formData.taxDocument.name : 'Cliquez pour télécharger votre avis de taxe'}
                    </span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Détails du bien */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 p-6 rounded-xl border border-blue-200 dark:border-blue-900 shadow-sm">
                <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-600" />
                  Informations complémentaires
                </h4>
                <p className="text-sm text-muted-foreground">
                  Ces détails permettent d'affiner l'analyse et sont utilisés pour le calcul VLC 1970 (optionnel).
                </p>
              </div>

              {/* Équipements sanitaires */}
              <Card className="border-2 border-primary/10 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 pb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <span className="text-2xl">🚿</span>
                    Équipements sanitaires
                  </h3>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bathrooms" className="text-base font-medium">Salles de bain</Label>
                      <Input
                        id="bathrooms"
                        type="number"
                        min="0"
                        value={formData.bathrooms}
                        onChange={(e) => handleInputChange('bathrooms', e.target.value)}
                        className="h-11 border-2 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="toilets" className="text-base font-medium">WC séparés</Label>
                      <Input
                        id="toilets"
                        type="number"
                        min="0"
                        value={formData.toilets}
                        onChange={(e) => handleInputChange('toilets', e.target.value)}
                        className="h-11 border-2 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="baignoires" className="text-base font-medium">Baignoires</Label>
                      <Input
                        id="baignoires"
                        type="number"
                        min="0"
                        value={formData.baignoires}
                        onChange={(e) => handleInputChange('baignoires', e.target.value)}
                        className="h-11 border-2 focus:border-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="bidets" className="text-base font-medium">Bidets</Label>
                      <Input
                        id="bidets"
                        type="number"
                        min="0"
                        value={formData.bidets}
                        onChange={(e) => handleInputChange('bidets', e.target.value)}
                        className="h-11 border-2 focus:border-primary"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Équipements généraux */}
              <Card className="border-2 border-primary/10 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 pb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <span className="text-2xl">⚡</span>
                    Équipements généraux
                  </h3>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_water ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_water', !formData.has_water)}
                    >
                      <Checkbox id="has_water" checked={formData.has_water} onCheckedChange={(checked) => handleInputChange('has_water', checked as boolean)} />
                      <Label htmlFor="has_water" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>💧</span><span>Eau courante</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_electricity ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_electricity', !formData.has_electricity)}
                    >
                      <Checkbox id="has_electricity" checked={formData.has_electricity} onCheckedChange={(checked) => handleInputChange('has_electricity', checked as boolean)} />
                      <Label htmlFor="has_electricity" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>⚡</span><span>Électricité</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_gas ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_gas', !formData.has_gas)}
                    >
                      <Checkbox id="has_gas" checked={formData.has_gas} onCheckedChange={(checked) => handleInputChange('has_gas', checked as boolean)} />
                      <Label htmlFor="has_gas" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🔥</span><span>Gaz de ville</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_shower ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_shower', !formData.has_shower)}
                    >
                      <Checkbox id="has_shower" checked={formData.has_shower} onCheckedChange={(checked) => handleInputChange('has_shower', checked as boolean)} />
                      <Label htmlFor="has_shower" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🚿</span><span>Douche</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_sink ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_sink', !formData.has_sink)}
                    >
                      <Checkbox id="has_sink" checked={formData.has_sink} onCheckedChange={(checked) => handleInputChange('has_sink', checked as boolean)} />
                      <Label htmlFor="has_sink" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🚰</span><span>Lavabo</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_sewer ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_sewer', !formData.has_sewer)}
                    >
                      <Checkbox id="has_sewer" checked={formData.has_sewer} onCheckedChange={(checked) => handleInputChange('has_sewer', checked as boolean)} />
                      <Label htmlFor="has_sewer" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🚽</span><span>Tout-à-l'égout</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_wc ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_wc', !formData.has_wc)}
                    >
                      <Checkbox id="has_wc" checked={formData.has_wc} onCheckedChange={(checked) => handleInputChange('has_wc', checked as boolean)} />
                      <Label htmlFor="has_wc" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🚻</span><span>WC intérieurs</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_garbage_chute ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_garbage_chute', !formData.has_garbage_chute)}
                    >
                      <Checkbox id="has_garbage_chute" checked={formData.has_garbage_chute} onCheckedChange={(checked) => handleInputChange('has_garbage_chute', checked as boolean)} />
                      <Label htmlFor="has_garbage_chute" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🗑️</span><span>Vide-ordures</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_heated_rooms ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_heated_rooms', !formData.has_heated_rooms)}
                    >
                      <Checkbox id="has_heated_rooms" checked={formData.has_heated_rooms} onCheckedChange={(checked) => handleInputChange('has_heated_rooms', checked as boolean)} />
                      <Label htmlFor="has_heated_rooms" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🌡️</span><span>Chauffage central</span>
                      </Label>
                    </div>
                    {formData.has_heated_rooms && (
                      <div className="col-span-2 space-y-2 pl-4 border-l-2 border-primary/30">
                        <Label htmlFor="heated_rooms_count" className="text-sm">Nombre de pièces chauffées (pour équivalences superficielles VLC 1970)</Label>
                        <Input
                          id="heated_rooms_count"
                          type="number"
                          min="0"
                          placeholder="Ex: 5"
                          value={formData.heated_rooms_count}
                          onChange={(e) => handleInputChange('heated_rooms_count', e.target.value)}
                          className="h-10 w-32"
                          onClick={(e) => e.stopPropagation()}
                        />
                        <p className="text-xs text-muted-foreground">+2m² par pièce chauffée (hors entrée, couloir, dégagement)</p>
                      </div>
                    )}
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.piece_reception ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('piece_reception', !formData.piece_reception)}
                    >
                      <Checkbox id="piece_reception" checked={formData.piece_reception} onCheckedChange={(checked) => handleInputChange('piece_reception', checked as boolean)} />
                      <Label htmlFor="piece_reception" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🛋️</span><span>Pièce de réception</span>
                      </Label>
                    </div>
                    <div
                      className={`relative flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                        formData.has_jardin ? 'bg-primary/10 border-primary/40 shadow-sm' : 'bg-card border-border hover:border-primary/30'
                      }`}
                      onClick={() => handleInputChange('has_jardin', !formData.has_jardin)}
                    >
                      <Checkbox id="has_jardin" checked={formData.has_jardin} onCheckedChange={(checked) => handleInputChange('has_jardin', checked as boolean)} />
                      <Label htmlFor="has_jardin" className="cursor-pointer font-medium text-sm flex items-center gap-2 w-full">
                        <span>🌳</span><span>Jardin</span>
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* État et caractéristiques */}
              <Card className="border-2 border-primary/10 shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="bg-gradient-to-r from-primary/5 to-primary/10 pb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <span className="text-2xl">🏛️</span>
                    État et caractéristiques
                  </h3>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="caractere_architectural" className="text-base font-medium">Caractère architectural *</Label>
                      <Select onValueChange={(value) => handleInputChange('caractere_architectural', value)}>
                        <SelectTrigger className="h-11 border-2">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="exceptionnel">⭐ Exceptionnel</SelectItem>
                          <SelectItem value="tres_bon">✨ Très bon</SelectItem>
                          <SelectItem value="bon">👍 Bon</SelectItem>
                          <SelectItem value="ordinaire">➖ Ordinaire</SelectItem>
                          <SelectItem value="mediocre">👎 Médiocre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="etat_construction" className="text-base font-medium">État de construction *</Label>
                      <Select onValueChange={(value) => handleInputChange('etat_construction', value)}>
                        <SelectTrigger className="h-11 border-2">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="neuf">🆕 Neuf</SelectItem>
                          <SelectItem value="tres_bon">✨ Très bon</SelectItem>
                          <SelectItem value="bon">👍 Bon</SelectItem>
                          <SelectItem value="moyen">➖ Moyen</SelectItem>
                          <SelectItem value="mediocre">👎 Médiocre</SelectItem>
                          <SelectItem value="mauvais">❌ Mauvais</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="etat_entretien" className="text-base font-medium">État d'entretien * (art. 324 P CGI)</Label>
                        {formData.etat_entretien && (
                          <ValidationBadge
                            status={entretienValidation.status}
                            sourceElement={entretienValidation.sourceElement}
                            sourceDescription={entretienValidation.sourceDescription}
                            suggestion={entretienValidation.suggestion}
                          />
                        )}
                      </div>
                      <Select onValueChange={(value) => handleInputChange('etat_entretien', value)}>
                        <SelectTrigger className="h-11 border-2">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="excellent">⭐ Excellent (coef. 1,20)</SelectItem>
                          <SelectItem value="bon">👍 Bon (coef. 1,10)</SelectItem>
                          <SelectItem value="assez_bon">✨ Assez bon (coef. 1,00)</SelectItem>
                          <SelectItem value="passable">➖ Passable (coef. 0,90)</SelectItem>
                          <SelectItem value="mediocre">👎 Médiocre (coef. 0,80)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dimension_pieces" className="text-base font-medium">Dimension des pièces *</Label>
                      <Select onValueChange={(value) => handleInputChange('dimension_pieces', value)}>
                        <SelectTrigger className="h-11 border-2">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tres_grandes">📐 Très grandes</SelectItem>
                          <SelectItem value="grandes">📏 Grandes</SelectItem>
                          <SelectItem value="normales">➖ Normales</SelectItem>
                          <SelectItem value="petites">📉 Petites</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="impression_ensemble" className="text-base font-medium">Impression d'ensemble * (art. 324 H CGI)</Label>
                      <Select onValueChange={(value) => handleInputChange('impression_ensemble', value)}>
                        <SelectTrigger className="h-11 border-2">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="grand_luxe">👑 Grand luxe (cat. 1)</SelectItem>
                          <SelectItem value="luxe">⭐ Luxe (cat. 2)</SelectItem>
                          <SelectItem value="tres_bon">✨ Très confortable (cat. 3)</SelectItem>
                          <SelectItem value="bon">👍 Confortable (cat. 4)</SelectItem>
                          <SelectItem value="assez_bon">➕ Assez confortable (cat. 5)</SelectItem>
                          <SelectItem value="ordinaire">➖ Ordinaire (cat. 6)</SelectItem>
                          <SelectItem value="mediocre">👎 Médiocre (cat. 7)</SelectItem>
                          <SelectItem value="tres_mediocre">❌ Très médiocre (cat. 8)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="situation_generale" className="text-base font-medium">Situation générale * (art. 324 Q CGI)</Label>
                        {formData.situation_generale && (
                          <ValidationBadge
                            status={situationGeneraleValidation.status}
                            sourceElement={situationGeneraleValidation.sourceElement}
                            sourceDescription={situationGeneraleValidation.sourceDescription}
                            suggestion={situationGeneraleValidation.suggestion}
                          />
                        )}
                      </div>
                      <Select onValueChange={(value) => handleInputChange('situation_generale', value)}>
                        <SelectTrigger className="h-11 border-2">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tres_bonne">⭐ Très bonne (+0,10)</SelectItem>
                          <SelectItem value="bonne">✨ Bonne (+0,05)</SelectItem>
                          <SelectItem value="normale">➖ Normale (0)</SelectItem>
                          <SelectItem value="mediocre">👎 Médiocre (-0,05)</SelectItem>
                          <SelectItem value="mauvaise">❌ Mauvaise (-0,10)</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">Environnement du quartier, transports, commodités...</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="situation_particuliere" className="text-base font-medium">Situation particulière * (art. 324 R CGI)</Label>
                        {formData.situation_particuliere && (
                          <ValidationBadge
                            status={situationParticuliereValidation.status}
                            sourceElement={situationParticuliereValidation.sourceElement}
                            sourceDescription={situationParticuliereValidation.sourceDescription}
                            suggestion={situationParticuliereValidation.suggestion}
                          />
                        )}
                      </div>
                      <Select onValueChange={(value) => handleInputChange('situation_particuliere', value)}>
                        <SelectTrigger className="h-11 border-2">
                          <SelectValue placeholder="Sélectionner" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tres_favorable">⭐ Très favorable (+0,10)</SelectItem>
                          <SelectItem value="favorable">✨ Favorable (+0,05)</SelectItem>
                          <SelectItem value="normale">➖ Normale (0)</SelectItem>
                          <SelectItem value="defavorable">👎 Défavorable (-0,05)</SelectItem>
                          <SelectItem value="tres_defavorable">❌ Très défavorable (-0,10)</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">Vue, exposition, calme, nuisances...</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}


          {/* STEP 5: Exonérations */}
          {step === 5 && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg border border-blue-200 dark:border-blue-900">
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Info className="w-5 h-5 text-blue-600" />
                  Êtes-vous éligible à une exonération de taxe foncière ?
                </h4>
                <p className="text-sm text-muted-foreground">
                  Vérifiez si vous faites partie de l'un de ces cas. Vous pouvez sélectionner plusieurs situations si applicable.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {/* Construction neuve */}
                <Card 
                  className={`cursor-pointer transition-all border-2 ${
                    formData.selected_exonerations.includes('construction_neuve') 
                      ? 'border-primary bg-primary/5 shadow-md' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    const current = formData.selected_exonerations;
                    const updated = current.includes('construction_neuve')
                      ? current.filter(e => e !== 'construction_neuve')
                      : [...current, 'construction_neuve'];
                    handleInputChange('selected_exonerations', updated);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Checkbox 
                        checked={formData.selected_exonerations.includes('construction_neuve')}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                          🏗️ Construction neuve ou reconstruction
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Exonération temporaire de 2 ans pour les constructions neuves, reconstructions ou additions de construction.
                        </p>
                        <div className="text-xs bg-muted/50 p-2 rounded">
                          <strong>Conditions :</strong> Construction achevée, déclaration dans les 90 jours
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Économies d'énergie */}
                <Card 
                  className={`cursor-pointer transition-all border-2 ${
                    formData.selected_exonerations.includes('economies_energie') 
                      ? 'border-primary bg-primary/5 shadow-md' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    const current = formData.selected_exonerations;
                    const updated = current.includes('economies_energie')
                      ? current.filter(e => e !== 'economies_energie')
                      : [...current, 'economies_energie'];
                    handleInputChange('selected_exonerations', updated);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Checkbox 
                        checked={formData.selected_exonerations.includes('economies_energie')}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                          ⚡ Travaux d'économies d'énergie
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Exonération temporaire de 3 à 5 ans pour les dépenses d'équipements favorisant les économies d'énergie.
                        </p>
                        <div className="text-xs bg-muted/50 p-2 rounded">
                          <strong>Conditions :</strong> Dépenses supérieures à 10 000€ (ou 15 000€), équipements éligibles installés après 2009
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Personnes âgées / handicapées */}
                <Card 
                  className={`cursor-pointer transition-all border-2 ${
                    formData.selected_exonerations.includes('personnes_agees') 
                      ? 'border-primary bg-primary/5 shadow-md' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    const current = formData.selected_exonerations;
                    const updated = current.includes('personnes_agees')
                      ? current.filter(e => e !== 'personnes_agees')
                      : [...current, 'personnes_agees'];
                    handleInputChange('selected_exonerations', updated);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Checkbox 
                        checked={formData.selected_exonerations.includes('personnes_agees')}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                          👴 Personnes âgées ou en situation de handicap
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Exonération totale ou dégrèvement selon ressources pour les personnes de plus de 75 ans ou titulaires de l'AAH, ASI ou ASPA.
                        </p>
                        <div className="text-xs bg-muted/50 p-2 rounded">
                          <strong>Conditions :</strong> Revenus inférieurs aux plafonds, occupation de l'habitation principale
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Logement social */}
                <Card 
                  className={`cursor-pointer transition-all border-2 ${
                    formData.selected_exonerations.includes('logement_social') 
                      ? 'border-primary bg-primary/5 shadow-md' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    const current = formData.selected_exonerations;
                    const updated = current.includes('logement_social')
                      ? current.filter(e => e !== 'logement_social')
                      : [...current, 'logement_social'];
                    handleInputChange('selected_exonerations', updated);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Checkbox 
                        checked={formData.selected_exonerations.includes('logement_social')}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                          🏘️ Logement social
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Exonération temporaire de 15 à 25 ans pour les logements sociaux neufs financés avec prêt aidé.
                        </p>
                        <div className="text-xs bg-muted/50 p-2 rounded">
                          <strong>Conditions :</strong> Logement social à usage locatif, financé avec prêt aidé de l'État
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Zone prioritaire */}
                <Card 
                  className={`cursor-pointer transition-all border-2 ${
                    formData.selected_exonerations.includes('zone_prioritaire') 
                      ? 'border-primary bg-primary/5 shadow-md' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    const current = formData.selected_exonerations;
                    const updated = current.includes('zone_prioritaire')
                      ? current.filter(e => e !== 'zone_prioritaire')
                      : [...current, 'zone_prioritaire'];
                    handleInputChange('selected_exonerations', updated);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Checkbox 
                        checked={formData.selected_exonerations.includes('zone_prioritaire')}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                          📍 Zone prioritaire de revitalisation
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Exonération temporaire pour les immeubles situés dans une zone de revitalisation rurale (ZRR) ou un quartier prioritaire.
                        </p>
                        <div className="text-xs bg-muted/50 p-2 rounded">
                          <strong>Conditions :</strong> Logement situé en ZRR ou QPV, sous conditions de ressources
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Agriculture bio */}
                <Card 
                  className={`cursor-pointer transition-all border-2 ${
                    formData.selected_exonerations.includes('agriculture_bio') 
                      ? 'border-primary bg-primary/5 shadow-md' 
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => {
                    const current = formData.selected_exonerations;
                    const updated = current.includes('agriculture_bio')
                      ? current.filter(e => e !== 'agriculture_bio')
                      : [...current, 'agriculture_bio'];
                    handleInputChange('selected_exonerations', updated);
                  }}
                >
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4">
                      <Checkbox 
                        checked={formData.selected_exonerations.includes('agriculture_bio')}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold text-base mb-2 flex items-center gap-2">
                          🌾 Propriétés agricoles biologiques
                        </h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          Exonération de 5 ans pour les terrains cultivés en agriculture biologique.
                        </p>
                        <div className="text-xs bg-muted/50 p-2 rounded">
                          <strong>Conditions :</strong> Exploitation certifiée en agriculture biologique
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {formData.selected_exonerations.length > 0 && (
                <div className="bg-green-50 dark:bg-green-950/20 p-4 rounded-lg border border-green-200 dark:border-green-900">
                  <p className="text-sm font-medium text-green-800 dark:text-green-200">
                    ✅ {formData.selected_exonerations.length} exonération(s) sélectionnée(s)
                  </p>
                  <p className="text-xs text-green-700 dark:text-green-300 mt-1">
                    Ces informations seront prises en compte dans votre analyse et dossier de contestation.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STEP 6: Confirmation */}
          {step === 6 && !isSubmitting && (
            <div className="space-y-6 animate-fade-in text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto">
                <Check className="w-8 h-8 text-green-600 dark:text-green-400" />
              </div>
              
              <div>
                <h3 className="text-2xl font-bold mb-2">Dossier créé avec succès !</h3>
                <p className="text-muted-foreground">
                  Vous allez recevoir un email de vérification à <strong>{formData.email}</strong>
                </p>
              </div>

              {rvlEstimation && (
                <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20">
                  <CardContent className="pt-6">
                    <h4 className="font-semibold mb-4">Estimation de votre taxe foncière (méthode RVL)</h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Taxe actuelle:</span>
                        <span className="font-bold">{parseFloat(formData.currentTax).toFixed(2)} €</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-muted-foreground">Taxe estimée (RVL):</span>
                        <span className="font-bold text-primary">{rvlEstimation.taxe_fonciere_estimee.toFixed(2)} €</span>
                      </div>
                      <div className="border-t pt-3">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Économie potentielle:</span>
                          <span className="text-xl font-bold text-green-600 dark:text-green-400">
                            {(parseFloat(formData.currentTax) - rvlEstimation.taxe_fonciere_estimee).toFixed(2)} €
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <p className="text-sm text-muted-foreground">
                Notre équipe va analyser votre dossier et vous enverr un rapport détaillé sous 48h.
              </p>
            </div>
          )}

          {/* Navigation buttons */}
          {step < 6 && (
            <div className="flex gap-4 pt-6 border-t">
              {step > 1 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={prevStep}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Retour
                </Button>
              )}
              
              {step < 5 && (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  Continuer
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}

              {step === 5 && (
                <Button
                  type="button"
                  onClick={handleSubmit}
                  className="flex-1"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Envoi en cours...
                    </>
                  ) : (
                    <>
                      Valider et envoyer
                      <Check className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
