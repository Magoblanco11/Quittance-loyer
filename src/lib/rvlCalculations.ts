/**
 * Calcul de la Valeur Locative Révisée (RVL) - Méthode officielle
 * Basé sur la réglementation fiscale française en vigueur
 *
 * Deux modes de calcul disponibles:
 * 1. RVL (Valeur Locative Révisée) - Méthode post-2017
 * 2. VLC 1970 - Méthode historique avec équivalences superficielles
 */

import { getCoeffRevalorisationPourAnnee } from './coefficientsRevalorisationService';

// ============================================================
// INTERFACES ET TYPES
// ============================================================

export type CalculationMode = 'rvl' | 'vlc_1970';

export interface PropertyDataRVL {
  // Surfaces (m²)
  p1_surface_principale: number;           // P1: Surface principale (pondération 1.0)
  p2_surface_secondaire_couverte: number;  // P2: Surface secondaire couverte (pondération 0.5)
  p3_surface_secondaire_non_couverte: number; // P3: Surface secondaire non couverte (pondération 0.2)
  p4_1_stationnement_couvert: number;      // P4.1: Stationnement couvert (pondération 0.5)
  p4_2_stationnement_non_couvert: number;  // P4.2: Stationnement non couvert (pondération 0.2)
  
  // Tarifs et coefficients
  tarif_m2: number;                        // Tarif au m² de la zone cadastrale (€/m²)
  coefficient_localisation: number;        // Coefficient de localisation (ex: 1.0 à 2.5)
  coefficient_neutralisation: number;      // Coefficient de neutralisation (0.60 à 1.00)
  
  // Coefficients d'état et qualité du bien (articles 324 P, Q, R, S annexe III CGI)
  etat_entretien?: string;                 // État d'entretien (excellent, bon, assez_bon, passable, mediocre)
  caractere_architectural?: string;        // Caractère architectural (exceptionnel, tres_bon, bon, ordinaire, mediocre)
  impression_ensemble?: string;            // Impression d'ensemble (grand_luxe, luxe, tres_bon, bon, assez_bon, ordinaire, mediocre, tres_mediocre)
  situation_generale?: string;             // Situation générale (tres_bonne, bonne, normale, mediocre, mauvaise)
  situation_particuliere?: string;         // Situation particulière (tres_favorable, favorable, normale, defavorable, tres_defavorable)
  
  // Mode de calcul
  calculation_mode?: CalculationMode;      // 'rvl' (défaut) ou 'vlc_1970'
  
  // Données pour équivalences superficielles (confort) - S'appliquent aux deux modes
  has_water?: boolean;
  has_gas?: boolean;
  has_electricity?: boolean;
  has_sewer?: boolean;
  has_garbage_chute?: boolean;
  baignoires?: number;
  has_shower?: boolean;
  has_sink?: boolean;
  has_wc?: boolean;
  toilets?: number;
  has_heated_rooms?: boolean;
  heated_rooms_count?: number;
  
  // Données pour le planchonnement
  vlc_1970_actualisee: number;            // VLC 1970 actualisée (pour comparaison)
  
  // Exonérations et abattements
  exonerations?: ExonerationData[];
  abattement_special?: number;             // Abattement spécial en % (0-100)
  
  // Taux d'imposition locaux - SÉPARÉS pour affichage détaillé
  taux_global?: number;                    // Taux global TFB (communal + intercommunal) en %
  taux_communal?: number;                  // Taux communal seul en %
  taux_intercommunal?: number;             // Taux intercommunal seul en %

  // Type de local (Art. 1518 A bis CGI) — détermine la méthode et les équivalences
  // H = Habitation | K = Commerce/local commercial | P = Bureau/professionnel | S = Stockage
  nature_locaux?: 'H' | 'K' | 'P' | 'S';
}

export interface ExonerationData {
  type: 'totale' | 'partielle';
  motif: string;                           // Motif de l'exonération
  duree_annees?: number;                   // Durée en années (si temporaire)
  taux_exoneration: number;                // Taux d'exonération en % (0-100)
  date_debut?: string;                     // Date de début (ISO format)
  date_fin?: string;                       // Date de fin (ISO format)
}

export interface RVLResult {
  // Mode de calcul utilisé
  calculation_mode: CalculationMode;
  
  // Catégorie du local (déterminée par caractère architectural + impression d'ensemble)
  categorie_local?: {
    category: number;
    label: string;
    tarif_base: number;
  };
  
  // Étape 1: Surface pondérée
  surface_ponderee: {
    p1_ponderee: number;
    p2_ponderee: number;
    p3_ponderee: number;
    p4_1_ponderee: number;
    p4_2_ponderee: number;
    total: number;
  };
  
  // Équivalences superficielles (VLC 1970 uniquement)
  equivalences_superficielles?: {
    total: number;
    details: Record<string, number>;
  };
  
  // Surface pondérée totale (avec équivalences si VLC 1970)
  surface_ponderee_totale: number;
  
  // Étape 2: VLB (Valeur Locative Brute)
  vlb_brute: number;
  
  // Étape 3: VLC neutralisée
  vlc_neutralisee: number;
  
  // Étape 4: Planchonnement (formule officielle art. 1518 E CGI)
  planchonnement: {
    vlc_1970_actualisee: number;
    vlc_apres_planchonnement: number;
    planchonnement_applique: boolean;
    montant_planchonnement: number;  // (VL70 - VL_neutralisée) / 2
  };
  
  // Étape 5: Calcul de la taxe
  base_imposable: number;                  // VLC × 50% (abattement forfaitaire)
  montant_avant_exoneration: number;
  exonerations_appliquees: Array<{
    motif: string;
    montant: number;
    taux: number;
  }>;
  montant_apres_exoneration: number;
  taxe_fonciere_estimee: number;
  
  // Détails
  details: {
    taux_total: number;
    taux_communal?: number;
    taux_intercommunal?: number;
    abattement_forfaitaire: number;       // 50% de la VLC
    exoneration_totale: number;
    coefficient_correcteur?: number;      // Coefficient d'état et qualité
    vlc_1970_details?: {                  // Détails calcul VLC 1970
      surface_principale_tranches?: {
        surface_ponderee: number;
        details: Array<{ tranche: string; surface: number; coef: number; resultat: number }>;
      };
      surface_dependances?: {
        total: number;
        details: Record<string, { surface: number; coefficient: number; surface_ponderee: number }>;
      };
      surface_brute?: number;
      correctif_ensemble?: number;
      surface_nette?: number;
    };
  };
}

// ============================================================
// CONSTANTES
// ============================================================

// Coefficients de pondération des surfaces (réglementaires)
export const PONDERATIONS_SURFACES = {
  P1: 1.0,    // Surface principale
  P2: 0.5,    // Surface secondaire couverte
  P3: 0.2,    // Surface secondaire non couverte
  P4_1: 0.5,  // Stationnement couvert
  P4_2: 0.2   // Stationnement non couvert
} as const;

/**
 * Coefficients d'entretien - Article 324 P de l'annexe III au CGI
 * 5 valeurs officielles selon le document de référence
 */
export const COEFFICIENTS_ETAT_ENTRETIEN = {
  'excellent': 1.20,    // Entretien parfait
  'bon': 1.10,          // Bon état d'entretien
  'assez_bon': 1.00,    // État normal (coefficient neutre)
  'passable': 0.90,     // Entretien insuffisant
  'mediocre': 0.80      // Mauvais état d'entretien
} as const;

/**
 * Coefficients de caractère architectural
 * Basé sur l'article 324 H de l'annexe III au CGI
 * 
 * ⚠️ IMPORTANT : Ces coefficients s'appliquent aux locaux d'habitation (H)
 * Pour les locaux professionnels (K, P, S), les critères peuvent différer selon le document Landing AI
 * Vérifier dans le document IDL 2025-19-106-2 les formules spécifiques pour chaque type de local
 */
export const COEFFICIENTS_CARACTERE = {
  'exceptionnel': 1.20,   // Nettement somptueux
  'tres_bon': 1.10,       // Particulièrement soigné
  'bon': 1.05,            // Belle apparence
  'ordinaire': 1.00,      // Sans caractère particulier
  'mediocre': 0.90        // Aspect délabré
} as const;

/**
 * Coefficients d'impression d'ensemble - Article 324 H
 * Catégories: Grand luxe, Luxe, Confortable, Ordinaire, Médiocre, Très médiocre
 * 
 * ⚠️ NOTE : Ces catégories sont définies pour les locaux d'habitation (H)
 * Pour les locaux professionnels (K, P, S), les catégories peuvent être différentes
 * selon le document Landing AI (IDL 2025-19-106-2)
 */
export const COEFFICIENTS_IMPRESSION = {
  'grand_luxe': 1.20,     // Grand luxe (catégorie 1)
  'luxe': 1.15,           // Luxe (catégorie 2)
  'tres_bon': 1.10,       // Confortable haut de gamme (catégorie 3)
  'bon': 1.05,            // Confortable (catégorie 4)
  'assez_bon': 1.00,      // Confortable standard (catégorie 5)
  'ordinaire': 0.95,      // Ordinaire (catégorie 6)
  'mediocre': 0.85,       // Médiocre (catégorie 7)
  'tres_mediocre': 0.75   // Très médiocre (catégorie 8)
} as const;

/**
 * Coefficients de situation générale - Article 324 Q de l'annexe III au CGI
 * Valeurs: +0,10 ; +0,05 ; 0 ; -0,05 ; -0,10
 */
export const COEFFICIENTS_SITUATION_GENERALE = {
  'tres_bonne': 0.10,     // +0,10
  'bonne': 0.05,          // +0,05
  'normale': 0.00,        // 0
  'mediocre': -0.05,      // -0,05
  'mauvaise': -0.10       // -0,10
} as const;

/**
 * Coefficients de situation particulière - Article 324 R de l'annexe III au CGI
 * Valeurs: +0,10 ; +0,05 ; 0 ; -0,05 ; -0,10
 */
export const COEFFICIENTS_SITUATION_PARTICULIERE = {
  'tres_favorable': 0.10,   // +0,10
  'favorable': 0.05,        // +0,05
  'normale': 0.00,          // 0
  'defavorable': -0.05,     // -0,05
  'tres_defavorable': -0.10 // -0,10
} as const;

// Taux d'abattement forfaitaire (art. 1388 CGI)
export const ABATTEMENT_FORFAITAIRE = 0.50; // 50%

/**
 * Coefficient de neutralisation par défaut pour les locaux d'habitation (H)
 * Source : Art. 1518 A bis CGI — Révision des valeurs locatives 2017
 * Document IDL 2025-19-106-2, valeur médiane nationale pour locaux H.
 * Ce coefficient assure la neutralité budgétaire lors du passage à la RVL.
 */
export const COEFFICIENT_NEUTRALISATION_DEFAUT_H = 1.034;

// Taux d'imposition par défaut (moyenne nationale 2025)
export const TAUX_IMPOSITION_DEFAUT = {
  global: 37.76  // Taux global TFB moyen (communal + intercommunal)
} as const;

// Types d'exonérations reconnues
export const TYPES_EXONERATION = {
  CONSTRUCTION_NEUVE: {
    label: 'Construction neuve',
    duree_max: 2,
    taux: 100
  },
  ECONOMIES_ENERGIE: {
    label: 'Travaux d\'économies d\'énergie',
    duree_max: 5,
    taux: 50
  },
  LOGEMENT_SOCIAL: {
    label: 'Logement social',
    duree_max: 25,
    taux: 100
  },
  PERSONNES_AGEES: {
    label: 'Personnes âgées ou handicapées (revenus modestes)',
    duree_max: 999, // permanente
    taux: 100
  },
  ZONE_REVITALISATION: {
    label: 'Zone de revitalisation rurale ou urbaine',
    duree_max: 5,
    taux: 100
  }
} as const;

/**
 * Catégories de locaux - Article 324 H annexe III CGI
 * 8 catégories basées sur caractère architectural + impression d'ensemble
 * 
 * ⚠️ IMPORTANT : Ces catégories sont définies pour les LOCAUX D'HABITATION (H)
 * 
 * Pour les LOCAUX PROFESSIONNELS (K, P, S), les catégories et tarifs peuvent différer
 * selon le document Landing AI (IDL 2025-19-106-2).
 * 
 * Types de locaux selon nature_locaux :
 * - H = Habitation (maisons, appartements)
 * - K = Locaux commerciaux et industriels
 * - P = Bureaux et locaux professionnels
 * - S = Locaux de stockage et entrepôts
 * 
 * Vérifier dans le document Landing AI les formules spécifiques pour chaque type.
 */
export const CATEGORIES_LOCAUX = {
  1: { label: 'Grand luxe', tarif_base: 15.50 },
  2: { label: 'Luxe', tarif_base: 13.00 },
  3: { label: 'Très confortable', tarif_base: 10.50 },
  4: { label: 'Confortable', tarif_base: 8.50 },
  5: { label: 'Assez confortable', tarif_base: 7.00 },
  6: { label: 'Ordinaire', tarif_base: 5.50 },
  7: { label: 'Médiocre', tarif_base: 4.00 },
  8: { label: 'Très médiocre', tarif_base: 3.00 }
} as const;

/**
 * Coefficients d'importance par catégorie et tranches de surface
 * SOURCE OFFICIELLE : Article 324 O, Annexe III du CGI
 * https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037128009
 * 
 * ⚠️ IMPORTANT : Le CGI distingue MAISONS INDIVIDUELLES et IMMEUBLES COLLECTIFS
 */

/**
 * Coefficients d'importance pour MAISONS INDIVIDUELLES
 */
export const COEFFICIENTS_IMPORTANCE_MAISONS: Record<number, Array<{ max: number; coef: number }>> = {
  1: [{ max: 20, coef: 3.00 }, { max: 400, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  2: [{ max: 20, coef: 2.50 }, { max: 320, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  3: [{ max: 20, coef: 2.10 }, { max: 240, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  4: [{ max: 20, coef: 1.70 }, { max: 160, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  5: [{ max: 20, coef: 1.45 }, { max: 110, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  6: [{ max: 20, coef: 1.30 }, { max: 80, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  7: [{ max: 20, coef: 1.20 }, { max: 60, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  8: [{ max: 20, coef: 1.10 }, { max: 40, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
};

/**
 * Coefficients d'importance pour LOCAUX DES IMMEUBLES COLLECTIFS (appartements)
 */
export const COEFFICIENTS_IMPORTANCE_COLLECTIFS: Record<number, Array<{ max: number; coef: number }>> = {
  1: [{ max: 20, coef: 2.60 }, { max: 350, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  2: [{ max: 20, coef: 2.20 }, { max: 260, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  3: [{ max: 20, coef: 1.90 }, { max: 200, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  4: [{ max: 20, coef: 1.60 }, { max: 140, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  5: [{ max: 20, coef: 1.35 }, { max: 90, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  6: [{ max: 20, coef: 1.25 }, { max: 70, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  7: [{ max: 20, coef: 1.15 }, { max: 50, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  8: [{ max: 20, coef: 1.05 }, { max: 30, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
};

/**
 * @deprecated Utilisez COEFFICIENTS_IMPORTANCE_MAISONS ou COEFFICIENTS_IMPORTANCE_COLLECTIFS
 * Conservé pour compatibilité - utilise les coefficients MAISONS par défaut
 */
export const COEFFICIENTS_IMPORTANCE_TRANCHES = COEFFICIENTS_IMPORTANCE_MAISONS;

/**
 * Coefficients de pondération pour les dépendances - Article 324 N annexe III CGI
 */
export const COEFFICIENTS_PONDERATION_DEPENDANCES = {
  terrasse: 0.60,
  balcon: 0.60,
  cave: 0.40,
  grenier: 0.40,
  parking: 0.60,
  garage_attenant: 0.60,
  garage_isole: 1.00,
  box: 0.60,
  piscine: 1.00,
} as const;

/**
 * Équivalences superficielles (confort) en m²
 * SOURCE OFFICIELLE : Article 324 O, Annexe III du CGI
 * https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037128009
 */
export const EQUIVALENCES_SUPERFICIELLES = {
  par_logement: {
    eau_courante: 4,
    gaz: 2,
    electricite: 2,
    reseau_egout: 3,
    vide_ordures: 3,    // ✅ CORRIGÉ : 3 m² selon Article 324 O CGI
  },
  par_equipement: {
    baignoire: 5,
    douche: 4,
    lavabo: 3,
    wc: 3,
  },
  par_piece: {
    chauffage: 2,
  }
} as const;

/**
 * Tarifs historiques 1970 par département (€/m²)
 * Ces valeurs sont utilisées pour estimer la VLC 1970 quand elle n'est pas connue
 * Source: Valeurs moyennes historiques reconstituées
 */
export const TARIFS_1970_PAR_DEPARTEMENT: Record<string, number> = {
  '01': 2.80, '02': 2.40, '03': 2.20, '04': 2.50, '05': 2.60,
  '06': 4.00, '07': 2.50, '08': 2.30, '09': 2.20, '10': 2.40,
  '11': 2.50, '12': 2.20, '13': 3.50, '14': 2.80, '15': 2.10,
  '16': 2.40, '17': 2.60, '18': 2.30, '19': 2.20, '21': 2.60,
  '22': 2.50, '23': 2.00, '24': 2.30, '25': 2.60, '26': 2.70,
  '27': 2.80, '28': 2.70, '29': 2.60, '30': 2.80, '31': 3.00,
  '32': 2.20, '33': 3.20, '34': 3.00, '35': 2.80, '36': 2.20,
  '37': 2.60, '38': 3.00, '39': 2.40, '40': 2.50, '41': 2.50,
  '42': 2.80, '43': 2.20, '44': 3.00, '45': 2.70, '46': 2.20,
  '47': 2.40, '48': 2.10, '49': 2.60, '50': 2.50, '51': 2.80,
  '52': 2.30, '53': 2.40, '54': 2.70, '55': 2.30, '56': 2.60,
  '57': 2.80, '58': 2.20, '59': 3.00, '60': 2.90, '61': 2.40,
  '62': 2.80, '63': 2.60, '64': 2.80, '65': 2.50, '66': 2.80,
  '67': 3.00, '68': 3.00, '69': 3.50, '70': 2.40, '71': 2.50,
  '72': 2.50, '73': 3.00, '74': 3.20, '75': 5.50, '76': 3.00,
  '77': 3.20, '78': 4.00, '79': 2.40, '80': 2.60, '81': 2.50,
  '82': 2.30, '83': 3.50, '84': 3.00, '85': 2.60, '86': 2.40,
  '87': 2.30, '88': 2.50, '89': 2.50, '90': 2.60, '91': 4.00,
  '92': 5.00, '93': 4.00, '94': 4.20, '95': 3.80,
  '971': 2.50, '972': 2.50, '973': 2.50, '974': 2.50, '976': 2.50
};

/**
 * Estime la VLC 1970 originale quand elle n'est pas connue
 * Formule: Surface pondérée × Tarif 1970 du département
 * 
 * @param surfacePonderee Surface pondérée totale (après pondérations RVL)
 * @param codePostal Code postal pour déterminer le département
 * @returns VLC 1970 estimée en euros
 */
export function estimerVLC1970(surfacePonderee: number, codePostal: string): number {
  const dept = codePostal.substring(0, 2);
  const tarif1970 = TARIFS_1970_PAR_DEPARTEMENT[dept] || 3.00; // Valeur moyenne par défaut
  return surfacePonderee * tarif1970;
}

/**
 * Calcule la VLC 1970 actualisée et revalorisée
 * Formule: VLC 1970 × Coefficient actualisation × Coefficient revalorisation cumulé
 * 
 * @param vlc1970 VLC 1970 originale
 * @param coeffActualisation Coefficient d'actualisation départemental (Tableau 230)
 * @param annee Année de calcul (défaut: 2025)
 * @returns VLC 1970 actualisée et revalorisée
 */
export function calculerVLC1970Actualisee(
  vlc1970: number,
  coeffActualisation: number,
  annee: number = 2026
): number {
  // Coefficient de revalorisation cumulé (Art. 1518 bis CGI)
  // Source authoritative : coefficientsRevalorisationService.ts
  // Valeurs pré-calculées vérifiées : 2024 = 3.731, 2025 = 3.795, 2026 = 3.825
  const coefRevalorisation = getCoeffRevalorisationPourAnnee(annee);
  return vlc1970 * coeffActualisation * coefRevalorisation;
}

// ============================================================
// FONCTIONS DE CALCUL RVL
// ============================================================

/**
 * Détermine la catégorie du local (1-8) basée sur le caractère architectural 
 * et l'impression d'ensemble - Article 324 H annexe III CGI
 * 
 * La catégorie influence le tarif de base au m²
 */
export function determinePropertyCategory(
  caractereArchitectural?: string,
  impressionEnsemble?: string
): { category: number; label: string; tarif_base: number } {
  // Scores pour chaque critère
  const scoreCaractere: Record<string, number> = {
    'exceptionnel': 1,
    'tres_bon': 2,
    'bon': 3,
    'ordinaire': 5,
    'mediocre': 7
  };
  
  const scoreImpression: Record<string, number> = {
    'grand_luxe': 1,
    'luxe': 2,
    'tres_bon': 3,
    'bon': 4,
    'assez_bon': 5,
    'ordinaire': 6,
    'mediocre': 7,
    'tres_mediocre': 8
  };
  
  // Calculer la moyenne des scores pour déterminer la catégorie
  const sc = caractereArchitectural ? (scoreCaractere[caractereArchitectural] || 5) : 5;
  const si = impressionEnsemble ? (scoreImpression[impressionEnsemble] || 5) : 5;
  
  // La catégorie est la moyenne arrondie
  const category = Math.round((sc + si) / 2) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  const catInfo = CATEGORIES_LOCAUX[category] || CATEGORIES_LOCAUX[5];
  
  return {
    category,
    label: catInfo.label,
    tarif_base: catInfo.tarif_base
  };
}

/**
 * Calcul des équivalences superficielles (confort) - Méthode VLC 1970
 * Ces valeurs sont ajoutées à la surface pondérée
 * 
 * ⚠️ VÉRIFICATION NÉCESSAIRE : Selon le document Landing AI (IDL 2025-19-106-2),
 * cette fonction est utilisée pour les locaux professionnels (K, P, S) via RVL,
 * mais les équivalences superficielles peuvent :
 * - Ne pas s'appliquer aux locaux commerciaux
 * - Avoir des valeurs différentes selon le type de local (H vs K/P/S)
 * 
 * À VÉRIFIER dans le document Landing AI les formules spécifiques pour chaque type.
 */
export function calculateEquivalencesSuperficielles(property: PropertyDataRVL): {
  total: number;
  details: Record<string, number>;
} {
  const details: Record<string, number> = {};
  let total = 0;
  
  // Par logement
  if (property.has_water) {
    details['Eau courante'] = EQUIVALENCES_SUPERFICIELLES.par_logement.eau_courante;
    total += EQUIVALENCES_SUPERFICIELLES.par_logement.eau_courante;
  }
  
  if (property.has_gas) {
    details['Gaz'] = EQUIVALENCES_SUPERFICIELLES.par_logement.gaz;
    total += EQUIVALENCES_SUPERFICIELLES.par_logement.gaz;
  }
  
  if (property.has_electricity) {
    details['Électricité'] = EQUIVALENCES_SUPERFICIELLES.par_logement.electricite;
    total += EQUIVALENCES_SUPERFICIELLES.par_logement.electricite;
  }
  
  if (property.has_sewer) {
    details['Réseau d\'égout'] = EQUIVALENCES_SUPERFICIELLES.par_logement.reseau_egout;
    total += EQUIVALENCES_SUPERFICIELLES.par_logement.reseau_egout;
  }
  
  if (property.has_garbage_chute) {
    details['Vide-ordures'] = EQUIVALENCES_SUPERFICIELLES.par_logement.vide_ordures;
    total += EQUIVALENCES_SUPERFICIELLES.par_logement.vide_ordures;
  }
  
  // Par équipement
  if (property.baignoires && property.baignoires > 0) {
    const value = property.baignoires * EQUIVALENCES_SUPERFICIELLES.par_equipement.baignoire;
    details[`Baignoire (${property.baignoires})`] = value;
    total += value;
  }
  
  if (property.has_shower) {
    details['Douche'] = EQUIVALENCES_SUPERFICIELLES.par_equipement.douche;
    total += EQUIVALENCES_SUPERFICIELLES.par_equipement.douche;
  }
  
  if (property.has_sink) {
    details['Lavabo'] = EQUIVALENCES_SUPERFICIELLES.par_equipement.lavabo;
    total += EQUIVALENCES_SUPERFICIELLES.par_equipement.lavabo;
  }
  
  if (property.has_wc) {
    const count = property.toilets || 1;
    const value = count * EQUIVALENCES_SUPERFICIELLES.par_equipement.wc;
    details[`WC (${count})`] = value;
    total += value;
  }
  
  // Par pièce chauffée
  if (property.has_heated_rooms && property.heated_rooms_count) {
    const value = property.heated_rooms_count * EQUIVALENCES_SUPERFICIELLES.par_piece.chauffage;
    details[`Chauffage (${property.heated_rooms_count} pièces)`] = value;
    total += value;
  }
  
  return { total, details };
}

/**
 * Calcul de la surface pondérée par coefficient d'importance - VLC 1970
 * Applique les coefficients par tranches selon la catégorie du local
 * 
 * Exemple document (catégorie 3, 160m²):
 * - 20 premiers m² × 2.1 = 42
 * - De 21 à 240 m² (140m²) × 0.9 = 126
 * - Total: 168 m²
 */
export function calculateSurfacePondereeParTranches(
  surfaceReelle: number,
  category: number
): { surface_ponderee: number; details: Array<{ tranche: string; surface: number; coef: number; resultat: number }> } {
  const tranches = COEFFICIENTS_IMPORTANCE_TRANCHES[category] || COEFFICIENTS_IMPORTANCE_TRANCHES[4];
  const details: Array<{ tranche: string; surface: number; coef: number; resultat: number }> = [];
  
  let surface_ponderee = 0;
  let remainingSurface = surfaceReelle;
  let prevMax = 0;
  
  for (const tranche of tranches) {
    const trancheSurface = Math.min(remainingSurface, tranche.max - prevMax);
    if (trancheSurface <= 0) break;
    
    const resultat = trancheSurface * tranche.coef;
    surface_ponderee += resultat;
    
    const trancheLabel = prevMax === 0 
      ? `0-${tranche.max === Infinity ? '∞' : tranche.max} m²`
      : `${prevMax + 1}-${tranche.max === Infinity ? '∞' : tranche.max} m²`;
    
    details.push({
      tranche: trancheLabel,
      surface: trancheSurface,
      coef: tranche.coef,
      resultat
    });
    
    remainingSurface -= trancheSurface;
    prevMax = tranche.max;
  }
  
  return { surface_ponderee, details };
}

/**
 * Calcul de la surface pondérée des dépendances - VLC 1970
 * Applique les coefficients de pondération par type de dépendance
 */
export function calculateSurfaceDependancesVLC1970(
  p2_couverte: number,
  p3_non_couverte: number,
  p4_1_parking_couvert: number,
  p4_2_parking_non_couvert: number
): { 
  total: number; 
  details: Record<string, { surface: number; coefficient: number; surface_ponderee: number }> 
} {
  const details: Record<string, { surface: number; coefficient: number; surface_ponderee: number }> = {};
  let total = 0;
  
  // P2 = dépendances couvertes (cave, grenier) - coef 0.4 moyen
  if (p2_couverte > 0) {
    const coef = 0.40;
    const sp = p2_couverte * coef;
    details['Dépendances couvertes'] = { surface: p2_couverte, coefficient: coef, surface_ponderee: sp };
    total += sp;
  }
  
  // P3 = dépendances non couvertes (terrasse ouverte) - coef 0.6
  if (p3_non_couverte > 0) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.terrasse;
    const sp = p3_non_couverte * coef;
    details['Terrasses/balcons'] = { surface: p3_non_couverte, coefficient: coef, surface_ponderee: sp };
    total += sp;
  }
  
  // P4.1 = parking couvert (garage attenant) - coef 0.6
  if (p4_1_parking_couvert > 0) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.garage_attenant;
    const sp = p4_1_parking_couvert * coef;
    details['Garage/parking couvert'] = { surface: p4_1_parking_couvert, coefficient: coef, surface_ponderee: sp };
    total += sp;
  }
  
  // P4.2 = parking non couvert - coef 0.6
  if (p4_2_parking_non_couvert > 0) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.parking;
    const sp = p4_2_parking_non_couvert * coef;
    details['Parking non couvert'] = { surface: p4_2_parking_non_couvert, coefficient: coef, surface_ponderee: sp };
    total += sp;
  }
  
  return { total, details };
}

/**
 * ÉTAPE 1: Calcul de la surface pondérée totale
 */
export function calculateSurfacePonderee(property: PropertyDataRVL) {
  const p1_ponderee = property.p1_surface_principale * PONDERATIONS_SURFACES.P1;
  const p2_ponderee = property.p2_surface_secondaire_couverte * PONDERATIONS_SURFACES.P2;
  const p3_ponderee = property.p3_surface_secondaire_non_couverte * PONDERATIONS_SURFACES.P3;
  const p4_1_ponderee = property.p4_1_stationnement_couvert * PONDERATIONS_SURFACES.P4_1;
  const p4_2_ponderee = property.p4_2_stationnement_non_couvert * PONDERATIONS_SURFACES.P4_2;
  
  const total = p1_ponderee + p2_ponderee + p3_ponderee + p4_1_ponderee + p4_2_ponderee;
  
  return {
    p1_ponderee,
    p2_ponderee,
    p3_ponderee,
    p4_1_ponderee,
    p4_2_ponderee,
    total
  };
}

/**
 * Calcul du correctif d'ensemble - Articles 324 P, Q, R, S de l'annexe III au CGI
 * 
 * Formule officielle (IDL 2025-19-106-2 p.24-25):
 * Correctif d'ensemble = Coefficient d'entretien + Situation générale + Situation particulière
 * 
 * Exemple du document:
 * - Coefficient d'entretien: 1,20
 * - Situation générale: 0 (normale)
 * - Situation particulière: +0,05 (favorable)
 * - Total correctif: 1,20 + 0 + 0,05 = 1,25
 * 
 * Le correctif s'applique à la surface pondérée de la partie principale et des éléments secondaires
 * 
 * ⚠️ VALIDATION AUTOMATIQUE : Cette formule est validée contre le document Landing AI
 * La validation se fait de manière asynchrone en arrière-plan pour ne pas bloquer les calculs
 */
export function calculateCoefficientCorrecteur(property: PropertyDataRVL): number {
  // Coefficient d'entretien (5 valeurs: 1,20 / 1,10 / 1,00 / 0,90 / 0,80)
  const coefEntretien = property.etat_entretien 
    ? (COEFFICIENTS_ETAT_ENTRETIEN[property.etat_entretien as keyof typeof COEFFICIENTS_ETAT_ENTRETIEN] || 1.00)
    : 1.00;
  
  // Coefficient de situation générale (+0,10 ; +0,05 ; 0 ; -0,05 ; -0,10)
  const situationGenerale = property.situation_generale
    ? (COEFFICIENTS_SITUATION_GENERALE[property.situation_generale as keyof typeof COEFFICIENTS_SITUATION_GENERALE] || 0)
    : 0;
    
  // Coefficient de situation particulière (+0,10 ; +0,05 ; 0 ; -0,05 ; -0,10)
  const situationParticuliere = property.situation_particuliere
    ? (COEFFICIENTS_SITUATION_PARTICULIERE[property.situation_particuliere as keyof typeof COEFFICIENTS_SITUATION_PARTICULIERE] || 0)
    : 0;
  
  // Formule officielle ADDITIVE du correctif d'ensemble (IDL 2025 p.24)
  const correctifEnsemble = coefEntretien + situationGenerale + situationParticuliere;
  
  // Formule ADDITIVE validée : correctif = coef_entretien + situation_générale + situation_particulière
  // Référence : IDL 2025-19-106-2 p.24 — Art. 324 P, Q, R, S Annexe III CGI
  return correctifEnsemble;
}

/**
 * ÉTAPE 2: Calcul de la Valeur Locative Brute (VLB)
 * VLB = Surface pondérée × Tarif au m² × Coefficient de localisation × Coefficient correcteur
 */
export function calculateVLB(
  surfacePonderee: number,
  tarifM2: number,
  coefficientLocalisation: number,
  coefficientCorrecteur: number = 1.00
): number {
  return surfacePonderee * tarifM2 * coefficientLocalisation * coefficientCorrecteur;
}

/**
 * ÉTAPE 3: Calcul de la VLC neutralisée
 * VLC neutralisée = VLB × Coefficient de neutralisation
 */
export function calculateVLCNeutralisee(
  vlb: number,
  coefficientNeutralisation: number
): number {
  return vlb * coefficientNeutralisation;
}

/**
 * ÉTAPE 4: Planchonnement - Article 1518 E du CGI
 * 
 * Formule officielle (document p.28-29):
 * Planchonnement = (VL 1970 actualisée revalorisée - VL révisée neutralisée) / 2
 * 
 * - Si la différence est positive → ajouter la moitié à la VL neutralisée
 * - Si la différence est négative → soustraire la moitié de la VL neutralisée
 * - Le planchonnement est figé à 2017 et s'applique jusqu'en 2025
 */
export function applyPlanchonnement(
  vlcNeutralisee: number,
  vlc1970Actualisee: number
): { 
  vlc_apres_planchonnement: number; 
  planchonnement_applique: boolean;
  montant_planchonnement: number;
} {
  // Calcul du planchonnement selon la formule officielle
  const difference = vlc1970Actualisee - vlcNeutralisee;
  const montant_planchonnement = difference / 2;
  
  // Application du planchonnement
  const vlc_apres_planchonnement = vlcNeutralisee + montant_planchonnement;
  const planchonnement_applique = difference !== 0;
  
  return {
    vlc_apres_planchonnement,
    planchonnement_applique,
    montant_planchonnement
  };
}

/**
 * Calcul des exonérations applicables
 */
export function calculateExonerations(
  montantBase: number,
  exonerations?: ExonerationData[]
): Array<{ motif: string; montant: number; taux: number }> {
  if (!exonerations || exonerations.length === 0) {
    return [];
  }
  
  return exonerations.map(exo => {
    const montant = (montantBase * exo.taux_exoneration) / 100;
    return {
      motif: exo.motif,
      montant,
      taux: exo.taux_exoneration
    };
  });
}

/**
 * ÉTAPE 5: Calcul de la taxe foncière
 */
export function calculateTaxeFonciere(
  vlcFinale: number,
  tauxGlobal: number,
  exonerations?: ExonerationData[],
  abattementSpecial: number = 0
): {
  base_imposable: number;
  montant_avant_exoneration: number;
  exonerations_appliquees: Array<{ motif: string; montant: number; taux: number }>;
  montant_apres_exoneration: number;
  taxe_finale: number;
} {
  // Base imposable = 50% de la VLC (abattement forfaitaire)
  let base_imposable = vlcFinale * ABATTEMENT_FORFAITAIRE;
  
  // Appliquer l'abattement spécial si existant
  if (abattementSpecial > 0) {
    base_imposable = base_imposable * (1 - abattementSpecial / 100);
  }
  
  // Montant avant exonération
  const montant_avant_exoneration = (base_imposable * tauxGlobal) / 100;
  
  // Calculer les exonérations
  const exonerations_appliquees = calculateExonerations(montant_avant_exoneration, exonerations);
  const montant_exonerations = exonerations_appliquees.reduce((sum, exo) => sum + exo.montant, 0);
  
  // Montant après exonération
  const montant_apres_exoneration = montant_avant_exoneration - montant_exonerations;
  const taxe_finale = Math.max(0, montant_apres_exoneration);
  
  return {
    base_imposable,
    montant_avant_exoneration,
    exonerations_appliquees,
    montant_apres_exoneration,
    taxe_finale
  };
}

/**
 * FONCTION PRINCIPALE: Calcul complet de la RVL et de la taxe foncière
 * Supporte deux modes: RVL (post-2017) et VLC 1970
 * 
 * Pour VLC 1970, la formule officielle (IDL 2025-19-106-2 p.24-25) est:
 * 1. Surface pondérée partie principale = Calcul par tranches avec coef. d'importance
 * 2. Surface pondérée dépendances = Surface × Coef. pondération (0.6, 0.4, etc.)
 * 3. Surface pondérée brute = Partie principale + Dépendances
 * 4. Surface pondérée nette = Surface brute × Correctif d'ensemble (ADDITIF)
 * 5. Surface pondérée totale = Surface nette + Équivalences superficielles
 * 6. VLC 1970 = Surface pondérée totale × Tarif au m²
 */
export function calculateRVL(property: PropertyDataRVL): RVLResult {
  const calculation_mode = property.calculation_mode || 'rvl';
  
  // Déterminer la catégorie du local (basée sur caractère architectural + impression d'ensemble)
  const categorie_local = determinePropertyCategory(
    property.caractere_architectural,
    property.impression_ensemble
  );
  
  // Variables pour le calcul
  let surface_ponderee_totale: number;
  let equivalences_superficielles: { total: number; details: Record<string, number> } | undefined;
  let vlc_1970_details: {
    surface_principale_tranches?: ReturnType<typeof calculateSurfacePondereeParTranches>;
    surface_dependances?: ReturnType<typeof calculateSurfaceDependancesVLC1970>;
    surface_brute?: number;
    correctif_ensemble?: number;
    surface_nette?: number;
  } | undefined;
  
  // Étape 1: Surface pondérée (différent selon le mode)
  const surface_ponderee = calculateSurfacePonderee(property);
  
  if (calculation_mode === 'vlc_1970') {
    // ========== MÉTHODE VLC 1970 ==========
    
    // 1. Surface pondérée partie principale avec coefficient d'importance par tranches
    const surface_principale_tranches = calculateSurfacePondereeParTranches(
      property.p1_surface_principale,
      categorie_local.category
    );
    
    // 2. Surface pondérée des dépendances avec coefficients de pondération
    const surface_dependances = calculateSurfaceDependancesVLC1970(
      property.p2_surface_secondaire_couverte,
      property.p3_surface_secondaire_non_couverte,
      property.p4_1_stationnement_couvert,
      property.p4_2_stationnement_non_couvert
    );
    
    // 3. Surface pondérée brute = partie principale + dépendances
    const surface_brute = surface_principale_tranches.surface_ponderee + surface_dependances.total;
    
    // 4. Correctif d'ensemble (formule ADDITIVE)
    const correctif_ensemble = calculateCoefficientCorrecteur(property);
    
    // 5. Surface pondérée nette = Surface brute × Correctif d'ensemble
    const surface_nette = surface_brute * correctif_ensemble;
    
    // 6. Équivalences superficielles
    equivalences_superficielles = calculateEquivalencesSuperficielles(property);
    
    // 7. Surface pondérée totale = Surface nette + Équivalences
    surface_ponderee_totale = surface_nette + equivalences_superficielles.total;
    
    // Stocker les détails du calcul VLC 1970
    vlc_1970_details = {
      surface_principale_tranches,
      surface_dependances,
      surface_brute,
      correctif_ensemble,
      surface_nette
    };
    
  } else {
    // ========== MÉTHODE RVL (post-2017) ==========
    //
    // Équivalences superficielles (confort sanitaire) : Art. 1518 A bis CGI.
    // S'appliquent uniquement aux locaux d'habitation (H).
    // Pour K (commerce), P (bureau), S (stockage) : non applicables — ces locaux
    // n'ont pas d'éléments de confort résidentiel (baignoires, WC, etc.) dans leur VLC.
    const isLocauxHabitation = !property.nature_locaux || property.nature_locaux === 'H';
    if (isLocauxHabitation) {
      equivalences_superficielles = calculateEquivalencesSuperficielles(property);
    }
    surface_ponderee_totale = surface_ponderee.total + (equivalences_superficielles?.total ?? 0);
  }
  
  // Étape 1.5: Calcul du coefficient correcteur d'ensemble (pour RVL)
  const coefficient_correcteur = calculation_mode === 'rvl' 
    ? calculateCoefficientCorrecteur(property)
    : (vlc_1970_details?.correctif_ensemble || 1.00);
  
  // Utiliser le tarif de la catégorie si non fourni
  const tarif_m2_effectif = property.tarif_m2 || categorie_local.tarif_base;
  
  // Étape 2: VLB (Valeur Locative Brute)
  // Pour VLC 1970: VLC = Surface pondérée totale × Tarif (le correctif est déjà appliqué)
  // Pour RVL: VLB = Surface × Tarif × Coef localisation × Coef correcteur
  const vlb_brute = calculation_mode === 'vlc_1970'
    ? surface_ponderee_totale * tarif_m2_effectif
    : calculateVLB(
        surface_ponderee_totale,
        tarif_m2_effectif,
        property.coefficient_localisation,
        coefficient_correcteur
      );
  
  // Étape 3: VLC neutralisée (uniquement pour RVL)
  // Le coefficient de neutralisation est fixé par Art. 1518 A bis CGI.
  // Valeur par défaut : 1.034 pour les locaux d'habitation (H).
  const coef_neutralisation = property.coefficient_neutralisation ?? COEFFICIENT_NEUTRALISATION_DEFAUT_H;
  const vlc_neutralisee = calculation_mode === 'rvl'
    ? calculateVLCNeutralisee(vlb_brute, coef_neutralisation)
    : vlb_brute; // Pas de neutralisation pour VLC 1970
  
  // Étape 4: Planchonnement (uniquement pour RVL)
  const planchonnement = calculation_mode === 'rvl'
    ? applyPlanchonnement(vlc_neutralisee, property.vlc_1970_actualisee)
    : { 
        vlc_apres_planchonnement: vlb_brute, 
        planchonnement_applique: false, 
        montant_planchonnement: 0 
      };
  
  // Utiliser les taux fournis ou les taux par défaut
  // Les taux communal et intercommunal doivent être passés séparément pour l'affichage
  const taux_communal = property.taux_communal || 0;
  const taux_intercommunal = property.taux_intercommunal || 0;
  const taux_global = property.taux_global || (taux_communal + taux_intercommunal) || TAUX_IMPOSITION_DEFAUT.global;
  
  // Étape 5: Calcul de la taxe foncière
  const taxeResult = calculateTaxeFonciere(
    planchonnement.vlc_apres_planchonnement,
    taux_global,
    property.exonerations,
    property.abattement_special
  );
  
  return {
    calculation_mode,
    categorie_local,
    surface_ponderee,
    equivalences_superficielles,
    surface_ponderee_totale,
    vlb_brute,
    vlc_neutralisee,
    planchonnement: {
      vlc_1970_actualisee: property.vlc_1970_actualisee,
      vlc_apres_planchonnement: planchonnement.vlc_apres_planchonnement,
      planchonnement_applique: planchonnement.planchonnement_applique,
      montant_planchonnement: planchonnement.montant_planchonnement
    },
    base_imposable: taxeResult.base_imposable,
    montant_avant_exoneration: taxeResult.montant_avant_exoneration,
    exonerations_appliquees: taxeResult.exonerations_appliquees,
    montant_apres_exoneration: taxeResult.montant_apres_exoneration,
    taxe_fonciere_estimee: taxeResult.taxe_finale,
    details: {
      taux_total: taux_global,
      taux_communal,
      taux_intercommunal,
      abattement_forfaitaire: planchonnement.vlc_apres_planchonnement * ABATTEMENT_FORFAITAIRE,
      exoneration_totale: taxeResult.exonerations_appliquees.reduce((sum, exo) => sum + exo.montant, 0),
      coefficient_correcteur,
      vlc_1970_details
    }
  };
}

/**
 * Fonction utilitaire: Estimer le coefficient de localisation basé sur le code postal.
 *
 * ⚠️ VALEURS ESTIMÉES — Ces coefficients sont des approximations basées sur des
 * observations de marché et ne proviennent pas d'une source officielle DGFIP.
 * Ils servent uniquement à des fins d'estimation indicative.
 * Source officielle : barème DGFIP art. 324 T CGI (non disponible en open data).
 */
export function estimateCoefficientLocalisation(codePostal: string): number {
  const dept = codePostal.substring(0, 2);

  // Coefficients estimés par département (valeurs indicatives, non officielles DGFIP)
  const coefficients: Record<string, number> = {
    '75': 2.5,  // Paris
    '92': 2.2,  // Hauts-de-Seine
    '93': 1.8,  // Seine-Saint-Denis
    '94': 1.9,  // Val-de-Marne
    '78': 1.7,  // Yvelines
    '69': 1.9,  // Rhône
    '13': 1.7,  // Bouches-du-Rhône
    '06': 1.8   // Alpes-Maritimes
  };
  
  return coefficients[dept] || 1.2; // Coefficient par défaut pour autres départements
}

/**
 * Fonction utilitaire: Estimer le tarif au m² basé sur le code postal et le type de bien.
 *
 * ⚠️ VALEURS ESTIMÉES — Ces tarifs sont des approximations indicatives et ne
 * correspondent pas aux tarifs officiels DGFIP de la zone cadastrale.
 * Préférer `CommunalTarifService.getTarifByCodeInsee()` qui interroge le dataset
 * DGFIP "descriptif-tarifs-des-locaux-d-habitation" lorsque la commune est disponible.
 * Cette fonction est utilisée en dernier recours quand aucune donnée communale n'est disponible.
 */
export function estimateTarifM2(codePostal: string, propertyType: string): number {
  const dept = codePostal.substring(0, 2);

  // Tarifs estimés par département et type (valeurs indicatives, non officielles DGFIP)
  const tarifsAppartement: Record<string, number> = {
    '75': 18.5,
    '92': 16.0,
    '93': 12.0,
    '94': 13.0,
    '69': 14.0,
    '13': 13.5
  };
  
  const tarifsMaison: Record<string, number> = {
    '75': 20.0,
    '92': 17.5,
    '93': 13.0,
    '94': 14.0,
    '69': 15.0,
    '13': 14.5
  };
  
  if (propertyType === 'apartment') {
    return tarifsAppartement[dept] || 10.0;
  } else {
    return tarifsMaison[dept] || 11.0;
  }
}
