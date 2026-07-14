/**
 * ⚠️ FORMULE VERROUILLÉE - NE PAS MODIFIER SANS VALIDATION EXPLICITE
 * ======================================================================
 * Dernière vérification: 2026-02-01
 * Conforme au document Landing AI (IDL 2025-19-106-2)
 * Toute modification doit être validée par le propriétaire du projet
 * ======================================================================
 * 
 * Calcul de la Valeur Locative Cadastrale (VLC) - Méthode 1970
 * EXCLUSIVEMENT pour les locaux d'habitation (maisons, appartements)
 * 
 * ⚠️ NE PAS CONFONDRE avec la méthode RVL pour les locaux professionnels
 * 
 * Sources officielles:
 * - Instruction du 31 décembre 1970
 * - Articles 324 H, N, O, P, Q, R, S de l'annexe III au CGI
 * - Document IDL 2025-19-106-2
 */

import { getDepartementDependancesOverride } from './departementCoefficientsService';

// ============================================================
// INTERFACES
// ============================================================

export interface HabitationPropertyData {
  // Identification
  address: string;
  postal_code: string;
  city: string;
  code_insee?: string;
  property_type: 'maison' | 'appartement';
  
  // Indicateur de zone géographique (population ≥ 100 000 = grande agglomération)
  is_grande_agglomeration?: boolean;

  // Code département ('91', '75', …) — active une éventuelle codification
  // départementale des coefficients de dépendances (voir departementCoefficientsService.ts)
  departement?: string;
  
  // Surface principale (pièces d'habitation)
  surface_principale: number;           // Surface réelle en m²
  
  // Surface avec hauteur sous plafond < 1.80m (combles, mansardes)
  // BOFiP IF-TFB-20-10-20-50 §160 : coefficient de pondération 0.80
  surface_mansardee?: number;           // Surface hauteur < 1.80m en m²
  
  // Dépendances INCORPORÉES (Article 324 N annexe III CGI)
  // Ces dépendances sont reliées au bâtiment principal et n'ont PAS de coefficient d'importance
  dependances: {
    caves?: number;                     // Coefficient 0.40
    greniers?: number;                  // Coefficient 0.40
    terrasses?: number;                 // Coefficient 0.60
    balcons?: number;                   // Coefficient 0.60
    garages_attenants?: number;         // Coefficient 0.60
    remises?: number;                   // Coefficient 0.40
    buanderies?: number;                // Coefficient 0.40
    veranda?: number;                   // Coefficient 0.40 (standard) / 0.60 (grandes villes) — si non chauffée
    loggias?: number;                   // Loggia / terrasse couverte / pergola — aligné sur terrasses (0.30 en 91)
    grenier_amenageable?: boolean;      // Qualifie 'greniers' — utilisé si la codification départementale distingue simple/aménageable
  };
  
  // Dépendances ISOLÉES (Article 324 D annexe III CGI)
  // Ces dépendances sont séparées du bâtiment principal et sont évaluées distinctement
  dependances_isolees?: {
    garage_detache?: {
      surface: number;                  // Surface réelle en m²
      categorie?: number;               // Legacy : catégorie habitation (1-8) — fallback tarif, conservé pour anciens dossiers
      categorie_dependance?: CategorieDependance; // A/B/C/D — nomenclature dépendances DGFiP (nature_locaux="D")
      tarif_dependance_m2?: number;     // €/m² officiel de la catégorie, résolu par le formulaire depuis l'open data
    };
    piscine?: {
      surface: number;                  // Surface du bassin en m²
      chauffee: boolean;                // Coefficient 1.25 si chauffée
      categorie: 'AA' | 'A' | 'B' | 'C' | 'D';  // Nomenclature spéciale piscines
    };
    abri_jardin?: number;               // Surface en m² (seuil > 5m² pour être imposable)
    // Nouvelles dépendances isolées selon BOFiP IF-TFB-20-10-20-50
    cave_isolee?: number;               // Cave séparée du bâtiment (×0.40)
    cellier_isole?: number;             // Cellier séparé (×0.40)
    buanderie_isolee?: number;          // Buanderie séparée (×0.60 - intimement lié à l'habitation)
    terrasse_isolee?: number;           // Terrasse sur dépendance (×0.20 zone standard, ×0.50 grande agglo)
    autres?: Array<{
      description: string;
      surface: number;
      coefficient?: number;             // Coefficient de pondération, défaut 0.40
    }>;
  };
  
  // Catégorie du local (1 à 8) - Article 324 H
  categorie?: number;                   // Si connue, sinon calculée
  
  // Éléments de confort (Équivalences superficielles) - Instruction 1970
  confort: {
    eau_courante: boolean;              // +4 m²
    gaz: boolean;                       // +2 m²
    electricite: boolean;               // +2 m²
    tout_a_legout: boolean;             // +3 m²
    vide_ordures?: boolean;             // +2 m² (appartements uniquement)
    ascenseur?: boolean;                // +2 m² (appartements uniquement, immeuble collectif)
    baignoires: number;                 // +5 m² par baignoire
    douches: number;                    // +4 m² par douche
    lavabos: number;                    // +3 m² par lavabo
    wc: number;                         // +3 m² par WC
    pieces_chauffees: number;           // +2 m² par pièce chauffée
  };
  
  // Correctif d'ensemble (Articles 324 P, Q, R, S)
  etat_entretien: 'excellent' | 'bon' | 'assez_bon' | 'passable' | 'mediocre';
  situation_generale: 'tres_bonne' | 'bonne' | 'normale' | 'mediocre' | 'mauvaise';
  situation_particuliere: 'tres_favorable' | 'favorable' | 'normale' | 'defavorable' | 'tres_defavorable';
  
  // Caractéristiques pour déterminer la catégorie (si pas fournie)
  caractere_architectural?: 'exceptionnel' | 'tres_bon' | 'bon' | 'ordinaire' | 'mediocre';
  impression_ensemble?: 'grand_luxe' | 'luxe' | 'tres_confortable' | 'confortable' | 'assez_confortable' | 'ordinaire' | 'mediocre' | 'tres_mediocre';
  
  // Coefficients
  coefficient_actualisation?: number;   // Coefficient départemental (Tableau 230)
  
  // Tarif communal si connu
  tarif_communal_m2?: number;           // €/m² de la commune
  
  // Taux d'imposition
  taux_communal?: number;               // en %
  taux_intercommunal?: number;          // en %
  taux_ordures_menageres?: number;      // TEOM en %
  taux_gemapi?: number;                 // Taxe GEMAPI en %
  taux_tse?: number;                    // Taxe spéciale équipement en %
  
  // Taxe actuelle payée (pour comparaison)
  taxe_fonciere_actuelle?: number;
}

// Interface pour les résultats des dépendances isolées
export interface DependanceIsoleeResult {
  type: string;
  surface_reelle: number;
  coefficient_ponderation: number;
  surface_ponderee: number;
  correctif_ensemble: number;
  surface_nette: number;
  tarif_m2: number;
  vlc_1970: number;
  /** Indique si le correctif a été plafonné à ±0.05 (BOFiP §380) */
  correctif_plafonne?: boolean;
}

export interface VLCHabitationResult {
  // Catégorie du local
  categorie: {
    numero: number;
    libelle: string;
    tarif_reference: number;
  };
  
  // Étape 1: Surface pondérée partie principale
  surface_principale: {
    surface_reelle: number;
    surface_ponderee: number;
    details_tranches: Array<{
      tranche: string;
      surface: number;
      coefficient: number;
      resultat: number;
    }>;
  };
  
  // Étape 2: Surface pondérée dépendances INCORPORÉES
  surface_dependances: {
    total: number;
    details: Record<string, {
      surface: number;
      coefficient: number;
      surface_ponderee: number;
    }>;
  };
  
  // Étape 2b: Dépendances ISOLÉES (évaluées distinctement)
  dependances_isolees?: {
    details: DependanceIsoleeResult[];
    vlc_total: number;
  };
  
  // Étape 3: Surface pondérée brute
  surface_brute: number;
  
  // Étape 4: Correctif d'ensemble (formule ADDITIVE)
  correctif_ensemble: {
    coefficient_entretien: number;
    situation_generale: number;
    situation_particuliere: number;
    total: number;
  };
  
  // Étape 5: Surface pondérée nette
  surface_nette: number;
  
  // Étape 6: Équivalences superficielles
  equivalences_superficielles: {
    total: number;
    details: Record<string, number>;
  };
  
  // Étape 7: Surface pondérée totale
  surface_ponderee_totale: number;
  
  // Étape 8: VLC 1970 (partie principale + dépendances incorporées)
  vlc_1970: number;
  tarif_m2: number;
  
  // VLC 1970 TOTALE (incluant dépendances isolées)
  vlc_1970_totale: number;
  
  // Étape 9: VLC actualisée et revalorisée
  coefficient_actualisation: number;
  coefficient_revalorisation: number;
  vlc_actualisee: number;
  
  // Étape 10: Calcul taxe foncière
  base_imposable: number;                // VLC × 50% (abattement forfaitaire)
  taxes: {
    communale: { base: number; taux: number; montant: number };
    intercommunale: { base: number; taux: number; montant: number };
    ordures_menageres?: { base: number; taux: number; montant: number };
    gemapi?: { base: number; taux: number; montant: number };
    tse?: { base: number; taux: number; montant: number };
    /** Frais de gestion détaillés - Article 1641 CGI */
    frais_gestion: {
      communal: number;       // 3%
      intercommunal: number;  // 3%
      gemapi: number;         // 3%
      teom: number;           // 8%
      tse: number;            // 9%
      total: number;
    };
    /** @deprecated Utiliser frais_gestion.communal */
    frais_gestion_communal: number;
    /** @deprecated Utiliser frais_gestion.total - frais_gestion.communal */
    frais_gestion_autres: number;
  };
  taxe_fonciere_estimee: number;
  
  // Comparaison avec taxe actuelle
  comparaison?: {
    taxe_actuelle: number;
    difference: number;
    pourcentage_ecart: number;
    surpaiement_potentiel: boolean;
  };
}

// ============================================================
// CONSTANTES OFFICIELLES - LOCAUX D'HABITATION
// ============================================================

/**
 * Catégories de locaux d'habitation - Article 324 H annexe III CGI
 * 8 catégories définies par les caractéristiques de construction
 */
export const CATEGORIES_HABITATION = {
  1: { 
    libelle: 'Grand luxe', 
    tarif_reference: 15.50,
    description: 'Hauteur sous plafond > 3m, matériaux rares (marbre, boiseries précieuses), domotique intégrale',
    exemples: 'Hôtel particulier parisien, château habité, penthouse avec piscine privée',
  },
  2: { 
    libelle: 'Luxe', 
    tarif_reference: 13.00,
    description: 'Parquet massif, moulures, cheminées, hauteur > 2.80m, menuiseries bois ou alu haut de gamme',
    exemples: 'Haussmannien rénové, villa d\'architecte avec piscine, loft industriel haut de gamme',
  },
  3: { 
    libelle: 'Très confortable', 
    tarif_reference: 10.50,
    description: 'Double vitrage partout, cuisine équipée haut de gamme, salle de bain carrelée, volets roulants',
    exemples: 'Maison neuve RT2012/RE2020 haut de gamme, appartement standing en résidence récente',
  },
  4: { 
    libelle: 'Confortable', 
    tarif_reference: 8.50,
    description: 'Construction post-2000 ou rénovée, double vitrage, cuisine aménagée, chauffage central',
    exemples: 'Pavillon récent bien entretenu, appartement rénové en centre-ville',
  },
  5: { 
    libelle: 'Assez confortable', 
    tarif_reference: 7.00,
    description: 'Construction 1970-2000, équipements d\'origine fonctionnels, isolation moyenne',
    exemples: 'Pavillon de lotissement années 80-90, appartement dans résidence des années 90',
  },
  6: { 
    libelle: 'Ordinaire', 
    tarif_reference: 5.50,
    description: 'Construction basique, simple vitrage ou double récent, chauffage individuel, finitions standard',
    exemples: 'Logement social récent (< 20 ans), maison modeste, petit appartement fonctionnel',
  },
  7: { 
    libelle: 'Médiocre', 
    tarif_reference: 4.00,
    description: 'Avant 1970 non rénové, simple vitrage, chauffage d\'appoint, sanitaires anciens',
    exemples: 'Maison de bourg non rénovée, appartement ancien sans travaux depuis 30 ans',
  },
  8: {
    libelle: 'Très médiocre',
    tarif_reference: 3.00,
    description: 'Absence de chauffage fixe ou de salle d\'eau, plancher/toiture dégradés, humidité structurelle',
    exemples: 'Logement insalubre, bâtiment en ruine partielle, habitat sans confort',
  },
} as const;

/**
 * Catégories de DÉPENDANCES (garages, box, parkings) — nomenclature A/B/C/D
 * Dataset DGFiP descriptif-tarifs-des-locaux-d-habitation (nature_locaux="D") :
 * chaque commune publie une valeur locative au m² par catégorie de dépendance.
 * Lecture opérationnelle communiquée par le SIP 91, appliquée nationalement :
 * A = garage fermé, B = box, C = parking en sous-sol, D = parking extérieur.
 * NB : dans les procès-verbaux communaux, A–D sont des classes de qualité ;
 * ce mapping type→catégorie est la pratique administrative rapportée.
 * Surfaces forfaitaires indicatives retenues par l'administration :
 * place sous-sol 12 m², place handicapé 15 m², garage double 24 m², extérieur 12 m².
 */
export const CATEGORIES_DEPENDANCES = {
  A: { libelle: 'garage fermé', forfait_m2: 12 },
  B: { libelle: 'box', forfait_m2: 12 },
  C: { libelle: 'parking en sous-sol', forfait_m2: 12 },
  D: { libelle: 'parking extérieur', forfait_m2: 12 },
} as const;
export type CategorieDependance = keyof typeof CATEGORIES_DEPENDANCES;

/**
 * Coefficients d'importance par catégorie et tranches de surface
 * SOURCE OFFICIELLE : Article 324 O, Annexe III du CGI
 * https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037128009
 * 
 * ⚠️ IMPORTANT : Le CGI distingue MAISONS INDIVIDUELLES et IMMEUBLES COLLECTIFS
 * avec des coefficients différents pour chaque type.
 */

/**
 * Coefficients d'importance pour MAISONS INDIVIDUELLES
 * Article 324 O, Annexe III du CGI - Légifrance
 */
export const COEFFICIENTS_IMPORTANCE_MAISONS: Record<number, Array<{ limite: number; coefficient: number }>> = {
  1: [
    { limite: 20, coefficient: 3.00 },
    { limite: 400, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  2: [
    { limite: 20, coefficient: 2.50 },
    { limite: 320, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  3: [
    { limite: 20, coefficient: 2.10 },
    { limite: 240, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  4: [
    { limite: 20, coefficient: 1.70 },
    { limite: 160, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  5: [
    { limite: 20, coefficient: 1.45 },
    { limite: 110, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  6: [
    { limite: 20, coefficient: 1.30 },
    { limite: 80, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  7: [
    { limite: 20, coefficient: 1.20 },
    { limite: 60, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  8: [
    { limite: 20, coefficient: 1.10 },
    { limite: 40, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
};

/**
 * Coefficients d'importance pour LOCAUX DES IMMEUBLES COLLECTIFS (appartements)
 * Article 324 O, Annexe III du CGI - Légifrance
 */
export const COEFFICIENTS_IMPORTANCE_COLLECTIFS: Record<number, Array<{ limite: number; coefficient: number }>> = {
  1: [
    { limite: 20, coefficient: 2.60 },
    { limite: 350, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  2: [
    { limite: 20, coefficient: 2.20 },
    { limite: 260, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  3: [
    { limite: 20, coefficient: 1.90 },
    { limite: 200, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  4: [
    { limite: 20, coefficient: 1.60 },
    { limite: 140, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  5: [
    { limite: 20, coefficient: 1.35 },
    { limite: 90, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  6: [
    { limite: 20, coefficient: 1.25 },
    { limite: 70, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  7: [
    { limite: 20, coefficient: 1.15 },
    { limite: 50, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
  8: [
    { limite: 20, coefficient: 1.05 },
    { limite: 30, coefficient: 0.90 },
    { limite: Infinity, coefficient: 0.75 }
  ],
};

/**
 * Sélectionne le tableau de coefficients approprié selon le type de logement
 */
export function getCoefficientsImportance(typeLogement: 'maison' | 'appartement'): Record<number, Array<{ limite: number; coefficient: number }>> {
  return typeLogement === 'maison' ? COEFFICIENTS_IMPORTANCE_MAISONS : COEFFICIENTS_IMPORTANCE_COLLECTIFS;
}

/**
 * Coefficients de pondération des dépendances INCORPORÉES
 * Article 324 N annexe III CGI + BOFiP-IF-TFB-20-10-20-50 §270-280
 * 
 * IMPORTANT: Les coefficients varient selon la taille de la commune
 * - Zone STANDARD (< 100 000 hab): coefficients réduits (0.20 pour caves/greniers/terrasses)
 * - GRANDES VILLES (≥ 100 000 hab): coefficients majorés (0.40-0.50)
 * 
 * Source BOFiP: "le coefficient 0,2 doit être retenu pour les éléments généralement 
 * de vaste superficie, édifiés dans les communes rurales"
 */

/**
 * Coefficients pour zones STANDARD (population < 100 000 habitants)
 * Valeurs par défaut conformes au BOFiP pour communes rurales/standard
 */
export const COEFFICIENTS_DEPENDANCES_STANDARD = {
  caves: 0.20,
  greniers: 0.20,
  terrasses: 0.20,
  balcons: 0.40,
  garages_attenants: 0.60,
  remises: 0.20,
  buanderies: 0.60,  // "intimement liés à l'habitation" → 0.60
  veranda: 0.40,     // Véranda non chauffée — BOFiP IF-TFB-20-10-20-50 §270
  loggias: 0.20,     // Loggia / terrasse couverte / pergola — aligné sur terrasses
} as const;

/**
 * Coefficients pour GRANDES AGGLOMÉRATIONS (population ≥ 100 000 habitants)
 * Valeurs majorées conformes au BOFiP pour "grandes villes"
 */
export const COEFFICIENTS_DEPENDANCES_GRANDES_VILLES = {
  caves: 0.40,
  greniers: 0.40,
  terrasses: 0.50,
  balcons: 0.60,
  garages_attenants: 0.60,
  remises: 0.40,
  buanderies: 0.60,
  veranda: 0.60,     // Véranda non chauffée — BOFiP IF-TFB-20-10-20-50 §270
  loggias: 0.50,     // Loggia / terrasse couverte / pergola — aligné sur terrasses
} as const;

/**
 * @deprecated Utiliser getCoeffsDependances(isGrandeAgglomeration) à la place
 * Conservé pour rétrocompatibilité - valeurs STANDARD par défaut
 */
export const COEFFICIENTS_DEPENDANCES = COEFFICIENTS_DEPENDANCES_STANDARD;

/**
 * Retourne les coefficients de dépendances selon la zone géographique,
 * en appliquant la codification départementale si elle existe.
 * Précédence : override départemental (SIP) > table de zone (BOFiP).
 * @param isGrandeAgglomeration true si population ≥ 100 000 habitants
 * @param departement Code département ('91', …) — optionnel
 */
export function getCoeffsDependances(
  isGrandeAgglomeration: boolean,
  departement?: string
): Record<keyof typeof COEFFICIENTS_DEPENDANCES_STANDARD, number> {
  const base = isGrandeAgglomeration
    ? COEFFICIENTS_DEPENDANCES_GRANDES_VILLES
    : COEFFICIENTS_DEPENDANCES_STANDARD;
  const override = getDepartementDependancesOverride(departement)?.dependances;
  return override ? { ...base, ...override } : base;
}

/**
 * Coefficients de pondération des dépendances ISOLÉES
 * Article 324 D annexe III CGI + BOFiP IF-TFB-20-10-20-50
 */
export const COEFFICIENTS_DEPENDANCES_ISOLEES = {
  garage_detache: 0.60,           // Même coefficient qu'un garage attenant
  abri_jardin: 0.40,              // Comme une remise
  cave_isolee: 0.40,              // Cave séparée du bâtiment
  cellier_isole: 0.40,            // Cellier séparé
  buanderie_isolee: 0.60,         // Buanderie séparée (intimement lié à l'habitation)
  terrasse_isolee_standard: 0.20, // Terrasse isolée (zone < 100 000 hab)
  terrasse_isolee_grande_agglo: 0.50, // Terrasse isolée (zone ≥ 100 000 hab)
  autres: 0.40,                   // Défaut pour autres dépendances
} as const;

/**
 * Résout les coefficients des dépendances isolées, en appliquant la
 * codification départementale si elle existe.
 * Précédence : override départemental (SIP) > table BOFiP (avec variante
 * grande agglo pour la terrasse isolée).
 * `terrasse_isolee_overridden` indique si le coefficient terrasse provient
 * de l'override (dans ce cas la mention "grande agglo" n'a plus de sens).
 */
export function getCoeffsDependancesIsolees(
  departement?: string,
  isGrandeAgglomeration: boolean = false
): {
  garage_detache: number;
  abri_jardin: number;
  cave_isolee: number;
  cellier_isole: number;
  buanderie_isolee: number;
  terrasse_isolee: number;
  terrasse_isolee_overridden: boolean;
  autres: number;
} {
  const override = getDepartementDependancesOverride(departement)?.dependances_isolees;
  const terrasseBase = isGrandeAgglomeration
    ? COEFFICIENTS_DEPENDANCES_ISOLEES.terrasse_isolee_grande_agglo
    : COEFFICIENTS_DEPENDANCES_ISOLEES.terrasse_isolee_standard;
  return {
    garage_detache: override?.garage_detache ?? COEFFICIENTS_DEPENDANCES_ISOLEES.garage_detache,
    abri_jardin: override?.abri_jardin ?? COEFFICIENTS_DEPENDANCES_ISOLEES.abri_jardin,
    cave_isolee: override?.cave_isolee ?? COEFFICIENTS_DEPENDANCES_ISOLEES.cave_isolee,
    cellier_isole: override?.cellier_isole ?? COEFFICIENTS_DEPENDANCES_ISOLEES.cellier_isole,
    buanderie_isolee: override?.buanderie_isolee ?? COEFFICIENTS_DEPENDANCES_ISOLEES.buanderie_isolee,
    terrasse_isolee: override?.terrasse_isolee ?? terrasseBase,
    terrasse_isolee_overridden: override?.terrasse_isolee !== undefined,
    autres: COEFFICIENTS_DEPENDANCES_ISOLEES.autres,
  };
}

/**
 * Tarifs de FALLBACK pour les PISCINES (nomenclature 4 catégories A-D + AA hors-nomenclature)
 * Utilisés UNIQUEMENT si le tarif communal (procès-verbal d'évaluation) n'est pas disponible.
 *
 * ⚠️ BASE LÉGALE : La loi exige le tarif communal fixé par la Commission Communale des Impôts
 * (Art. 324 G, Annex III CGI + procès-verbal d'évaluation communale). Ces tarifs fixes sont
 * des estimations nationales moyennes — ils varient en réalité par commune.
 * Source : Banque des Territoires, Méthode de révision des VLF, E163/2019.
 */
export const TARIFS_PISCINES = {
  AA: { libelle: 'Très grand luxe', tarif: 6.00 },
  A: { libelle: 'Grand luxe', tarif: 5.00 },
  B: { libelle: 'Confortable', tarif: 4.00 },
  C: { libelle: 'Ordinaire', tarif: 3.00 },
  D: { libelle: 'Économique', tarif: 2.00 },
} as const;

/**
 * Fractions du tarif résidentiel communal par catégorie piscine.
 * Utilisées quand le tarif communal (tarifCommunalM2) est connu.
 * Formule : tarif_piscine = tarifCommunalM2 × fraction[catégorie]
 *
 * Calibrage : à Nantes, tarif résidentiel ~12 €/m² → tarif piscine ~5 €/m² (≈ 42%).
 * En pratique DGFiP : piscine représente 28-50% du tarif résidentiel selon qualité.
 * La catégorie AA (hors-nomenclature officielle) est mappée vers A.
 */
export const FRACTIONS_TARIF_PISCINES: Record<string, number> = {
  AA: 0.50, // mappé vers A pour le calcul légal
  A:  0.50,
  B:  0.40,
  C:  0.35,
  D:  0.28,
};

/**
 * Coefficient de majoration pour piscine chauffée.
 * ⚠️ BASE LÉGALE NON VÉRIFIÉE : Ce coefficient ne figure pas dans les textes
 * officiels accessibles (CGI Annex III Art. 324 D-X, BOFiP IF-TFB-20-10-20-50).
 * Le coefficient de pondération légal pour une dépendance isolée est 1,00 (Art. 324 N).
 * Origine probable : instruction interne DGFiP du 31/12/1970 (non numérisée)
 * ou pratique administrative locale. À confirmer auprès d'un inspecteur des
 * impôts fonciers avant usage dans un dossier de réclamation.
 */
export const COEFFICIENT_PISCINE_CHAUFFEE = 1.25;

/**
 * Équivalences superficielles (éléments de confort)
 * SOURCE OFFICIELLE : Article 324 O, Annexe III du CGI
 * https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037128009
 */
export const EQUIVALENCES_SUPERFICIELLES = {
  // Par logement
  eau_courante: 4,
  gaz: 2,
  electricite: 2,
  tout_a_legout: 3,
  vide_ordures: 2,      // ✅ 2 m² selon IDL 2025-19-106-2 (Élément 93) + officialReferenceData.ts
  ascenseur: 2,         // ✅ +2 m² par logement desservi (BOFiP IF-TFB-20-10-20-50)
  // Par équipement
  baignoire: 5,
  douche: 4,
  lavabo: 3,
  wc: 3,
  // Par pièce chauffée
  chauffage: 2,
} as const;

/**
 * Coefficient de pondération pour surfaces mansardées
 * BOFiP IF-TFB-20-10-20-50 §160 : Les surfaces avec hauteur sous plafond
 * inférieure à 1,80 m doivent être pondérées au coefficient 0,80.
 */
export const COEFFICIENT_SURFACE_MANSARDEE = 0.80;

/**
 * Coefficients d'entretien - Article 324 P annexe III CGI
 * 5 valeurs officielles
 */
export const COEFFICIENTS_ENTRETIEN = {
  excellent: 1.20,
  bon: 1.10,
  assez_bon: 1.00,
  passable: 0.90,
  mediocre: 0.80,
} as const;

/**
 * Coefficients de situation générale - Article 324 Q annexe III CGI
 */
export const COEFFICIENTS_SITUATION_GENERALE = {
  tres_bonne: 0.10,
  bonne: 0.05,
  normale: 0.00,
  mediocre: -0.05,
  mauvaise: -0.10,
} as const;

/**
 * Coefficients de situation particulière - Article 324 R annexe III CGI
 */
export const COEFFICIENTS_SITUATION_PARTICULIERE = {
  tres_favorable: 0.10,
  favorable: 0.05,
  normale: 0.00,
  defavorable: -0.05,
  tres_defavorable: -0.10,
} as const;

/**
 * Plafond des coefficients de situation pour les dépendances isolées
 * BOFiP IF-TFB-20-10-20-50 §380 : Les coefficients extrêmes (±0.10) ne
 * s'appliquent pas aux dépendances évaluées distinctement
 */
export const PLAFOND_SITUATION_DEPENDANCES_ISOLEES = 0.05;

/**
 * Coefficient de revalorisation cumulé 2025 - Loi de Finances 2025
 * 
 * Ce coefficient est le produit cumulé des coefficients annuels depuis 1981.
 * Il est NATIONAL (identique pour toute la France métropolitaine).
 * 
 * Pour obtenir le coefficient total (amalgamé) :
 * Coefficient Amalgamé = Actualisation (département) × Revalorisation (national cumulé)
 * 
 * Exemple Loir-et-Cher (41) en 2025 :
 * - Actualisation : 1.59 (fixé en 1980, Tableau 230 BOFiP)
 * - Revalorisation : 3.795 (cumulé 1981-2025)
 * - Amalgamé : 1.59 × 3.795 = 6.034
 *
 * @see src/lib/coefficientsRevalorisationService.ts pour l'historique complet
 */
export const COEFFICIENT_REVALORISATION_2026 = 3.825;

/**
 * Abattement forfaitaire - Article 1388 CGI
 */
export const ABATTEMENT_FORFAITAIRE = 0.50; // 50%

/**
 * Frais de gestion - Article 1641 CGI
 * Source: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000049982017
 * 
 * Taux différenciés selon le type de taxe :
 * - 3% : Taxe communale, intercommunale (EPCI), GEMAPI, TEOM incitative
 * - 8% : TEOM standard (sans part incitative)
 * - 9% : TSE (Taxe Spéciale d'Équipement)
 */
export const FRAIS_GESTION = {
  // Taux 3% (Article 1641 I-A)
  communal: 0.03,         // Taxe communale
  intercommunal: 0.03,    // Taxe intercommunale (EPCI)
  gemapi: 0.03,           // GEMAPI
  teom_incitative: 0.03,  // TEOM avec part incitative
  
  // Taux 8% (Article 1641 I-B)
  teom_standard: 0.08,    // TEOM sans part incitative
  
  // Taux 9% (Article 1641 I-C)
  tse: 0.09,              // Taxe Spéciale d'Équipement
} as const;

// ============================================================
// FONCTIONS DE CALCUL
// ============================================================

/**
 * Détermine la catégorie du local basée sur les caractéristiques
 */
export function determinerCategorie(
  caractereArchitectural?: string,
  impressionEnsemble?: string
): { numero: number; libelle: string; tarif_reference: number } {
  const scoreCaractere: Record<string, number> = {
    exceptionnel: 1, tres_bon: 2, bon: 3, ordinaire: 5, mediocre: 7
  };
  const scoreImpression: Record<string, number> = {
    grand_luxe: 1, luxe: 2, tres_confortable: 3, confortable: 4,
    assez_confortable: 5, ordinaire: 6, mediocre: 7, tres_mediocre: 8
  };
  
  const sc = caractereArchitectural ? (scoreCaractere[caractereArchitectural] || 5) : 5;
  const si = impressionEnsemble ? (scoreImpression[impressionEnsemble] || 5) : 5;
  
  const numero = Math.round((sc + si) / 2) as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  const cat = CATEGORIES_HABITATION[numero];
  
  return { numero, libelle: cat.libelle, tarif_reference: cat.tarif_reference };
}

/**
 * Calcule la surface pondérée de la partie principale par tranches
 * Selon Article 324 O annexe III CGI
 * 
 * Prend en compte les surfaces mansardées (hauteur < 1.80m) avec coefficient 0.80
 * conformément au BOFiP IF-TFB-20-10-20-50 §160.
 * 
 * @param surfaceReelle Surface réelle en m² (hauteur ≥ 1.80m)
 * @param categorie Catégorie du local (1-8)
 * @param typeLogement Type de logement ('maison' ou 'appartement')
 * @param surfaceMansardee Surface avec hauteur < 1.80m en m² (combles, mansardes)
 */
export function calculerSurfacePrincipalePonderee(
  surfaceReelle: number,
  categorie: number,
  typeLogement: 'maison' | 'appartement' = 'maison',
  surfaceMansardee: number = 0
): { 
  surface_ponderee: number; 
  details_tranches: Array<{ tranche: string; surface: number; coefficient: number; resultat: number }>;
  surface_mansardee_ponderee?: number;
} {
  const coefficientsTable = getCoefficientsImportance(typeLogement);
  const tranches = coefficientsTable[categorie] || coefficientsTable[4];
  const details: Array<{ tranche: string; surface: number; coefficient: number; resultat: number }> = [];
  
  // Calcul de la surface mansardée pondérée (coefficient 0.80 appliqué AVANT les coefficients d'importance)
  // BOFiP §160 : "Les surfaces avec hauteur sous plafond inférieure à 1,80 m doivent être pondérées au coefficient 0,80"
  const surfaceMansardeePonderee = surfaceMansardee * COEFFICIENT_SURFACE_MANSARDEE;
  
  // Surface totale à traiter = surface normale + surface mansardée (déjà pondérée à 0.80)
  const surfaceTotale = surfaceReelle + surfaceMansardeePonderee;
  
  let surfacePonderee = 0;
  let surfaceRestante = surfaceTotale;
  let limitePrecedente = 0;
  
  for (const tranche of tranches) {
    const surfaceTranche = Math.min(surfaceRestante, tranche.limite - limitePrecedente);
    if (surfaceTranche <= 0) break;
    
    const resultat = surfaceTranche * tranche.coefficient;
    surfacePonderee += resultat;
    
    const labelTranche = limitePrecedente === 0
      ? `0-${tranche.limite === Infinity ? '∞' : tranche.limite} m²`
      : `${limitePrecedente + 1}-${tranche.limite === Infinity ? '∞' : tranche.limite} m²`;
    
    details.push({
      tranche: labelTranche,
      surface: surfaceTranche,
      coefficient: tranche.coefficient,
      resultat
    });
    
    surfaceRestante -= surfaceTranche;
    limitePrecedente = tranche.limite;
  }
  
  // Ajouter un détail pour la surface mansardée si présente
  if (surfaceMansardee > 0) {
    details.unshift({
      tranche: `Surface mansardée (×${COEFFICIENT_SURFACE_MANSARDEE})`,
      surface: surfaceMansardee,
      coefficient: COEFFICIENT_SURFACE_MANSARDEE,
      resultat: surfaceMansardeePonderee
    });
  }
  
  return { 
    surface_ponderee: surfacePonderee, 
    details_tranches: details,
    ...(surfaceMansardee > 0 ? { surface_mansardee_ponderee: surfaceMansardeePonderee } : {})
  };
}

/**
 * Calcule la surface pondérée des dépendances
 * Selon Article 324 N annexe III CGI + BOFiP §270-280
 * 
 * @param dependances Les surfaces des dépendances incorporées
 * @param isGrandeAgglomeration true si commune ≥ 100 000 habitants (coefficients majorés)
 * @param departement Code département — active la codification départementale (ex. SIP 91)
 */
export function calculerSurfaceDependances(
  dependances: HabitationPropertyData['dependances'],
  isGrandeAgglomeration: boolean = false,
  departement?: string
): { total: number; details: Record<string, { surface: number; coefficient: number; surface_ponderee: number }>; isGrandeAgglomeration: boolean } {
  const coefficients = { ...getCoeffsDependances(isGrandeAgglomeration, departement) };

  // Grenier aménageable : coefficient distinct si la codification départementale le prévoit
  // (ex. SIP 91 : grenier simple 0.30 / aménageable 0.60). Sans codification, le flag est
  // enregistré mais sans effet sur le coefficient.
  const coeffGrenierAmenageable = getDepartementDependancesOverride(departement)?.grenier_amenageable;
  if (dependances.grenier_amenageable && coeffGrenierAmenageable !== undefined) {
    coefficients.greniers = coeffGrenierAmenageable;
  }

  const details: Record<string, { surface: number; coefficient: number; surface_ponderee: number }> = {};
  let total = 0;

  const types: Array<keyof typeof coefficients> = [
    'caves', 'greniers', 'terrasses', 'balcons', 'garages_attenants', 'remises', 'buanderies', 'veranda', 'loggias'
  ];

  for (const type of types) {
    const surface = dependances[type];
    if (surface && surface > 0) {
      const coefficient = coefficients[type];
      const surfacePonderee = surface * coefficient;
      details[type] = { surface, coefficient, surface_ponderee: surfacePonderee };
      total += surfacePonderee;
    }
  }
  
  return { total, details, isGrandeAgglomeration };
}

/**
 * Calcule les équivalences superficielles (éléments de confort)
 * 
 * @param confort Éléments de confort du logement
 * @param propertyType Type de logement ('maison' ou 'appartement')
 *                     Certaines équivalences (vide-ordures, ascenseur) ne s'appliquent qu'aux appartements
 */
export function calculerEquivalencesSuperficielles(
  confort: HabitationPropertyData['confort'],
  propertyType: 'maison' | 'appartement' = 'appartement'
): { total: number; details: Record<string, number> } {
  const details: Record<string, number> = {};
  let total = 0;
  
  // Par logement
  if (confort.eau_courante) {
    details['Eau courante'] = EQUIVALENCES_SUPERFICIELLES.eau_courante;
    total += EQUIVALENCES_SUPERFICIELLES.eau_courante;
  }
  if (confort.gaz) {
    details['Gaz'] = EQUIVALENCES_SUPERFICIELLES.gaz;
    total += EQUIVALENCES_SUPERFICIELLES.gaz;
  }
  if (confort.electricite) {
    details['Électricité'] = EQUIVALENCES_SUPERFICIELLES.electricite;
    total += EQUIVALENCES_SUPERFICIELLES.electricite;
  }
  if (confort.tout_a_legout) {
    details['Tout à l\'égout'] = EQUIVALENCES_SUPERFICIELLES.tout_a_legout;
    total += EQUIVALENCES_SUPERFICIELLES.tout_a_legout;
  }
  
  // Vide-ordures UNIQUEMENT pour appartements (équipement d'immeuble collectif)
  if (confort.vide_ordures && propertyType === 'appartement') {
    details['Vide-ordures'] = EQUIVALENCES_SUPERFICIELLES.vide_ordures;
    total += EQUIVALENCES_SUPERFICIELLES.vide_ordures;
  }
  
  // Ascenseur UNIQUEMENT pour appartements (équipement d'immeuble collectif)
  // BOFiP IF-TFB-20-10-20-50 : +2 m² par logement desservi
  if (confort.ascenseur && propertyType === 'appartement') {
    details['Ascenseur'] = EQUIVALENCES_SUPERFICIELLES.ascenseur;
    total += EQUIVALENCES_SUPERFICIELLES.ascenseur;
  }
  
  // Par équipement
  if (confort.baignoires > 0) {
    const val = confort.baignoires * EQUIVALENCES_SUPERFICIELLES.baignoire;
    details[`Baignoire(s) ×${confort.baignoires}`] = val;
    total += val;
  }
  if (confort.douches > 0) {
    const val = confort.douches * EQUIVALENCES_SUPERFICIELLES.douche;
    details[`Douche(s) ×${confort.douches}`] = val;
    total += val;
  }
  if (confort.lavabos > 0) {
    const val = confort.lavabos * EQUIVALENCES_SUPERFICIELLES.lavabo;
    details[`Lavabo(s) ×${confort.lavabos}`] = val;
    total += val;
  }
  if (confort.wc > 0) {
    const val = confort.wc * EQUIVALENCES_SUPERFICIELLES.wc;
    details[`WC ×${confort.wc}`] = val;
    total += val;
  }
  
  // Par pièce chauffée
  if (confort.pieces_chauffees > 0) {
    const val = confort.pieces_chauffees * EQUIVALENCES_SUPERFICIELLES.chauffage;
    details[`Chauffage (${confort.pieces_chauffees} pièces)`] = val;
    total += val;
  }
  
  return { total, details };
}

/**
 * Calcule le correctif d'ensemble
 * Formule ADDITIVE (Article 324 S annexe III CGI):
 * Correctif = Coefficient entretien + Situation générale + Situation particulière
 */
export function calculerCorrectifEnsemble(
  etatEntretien: string,
  situationGenerale: string,
  situationParticuliere: string
): { coefficient_entretien: number; situation_generale: number; situation_particuliere: number; total: number } {
  const coefEntretien = COEFFICIENTS_ENTRETIEN[etatEntretien as keyof typeof COEFFICIENTS_ENTRETIEN] || 1.00;
  const sitGenerale = COEFFICIENTS_SITUATION_GENERALE[situationGenerale as keyof typeof COEFFICIENTS_SITUATION_GENERALE] || 0;
  const sitParticuliere = COEFFICIENTS_SITUATION_PARTICULIERE[situationParticuliere as keyof typeof COEFFICIENTS_SITUATION_PARTICULIERE] || 0;
  
  return {
    coefficient_entretien: coefEntretien,
    situation_generale: sitGenerale,
    situation_particuliere: sitParticuliere,
    total: coefEntretien + sitGenerale + sitParticuliere
  };
}

/**
 * Calcule le correctif d'ensemble PLAFONNÉ pour les dépendances isolées
 * BOFiP IF-TFB-20-10-20-50 §380 : Les coefficients de situation extrêmes
 * (±0.10) ne s'appliquent pas aux dépendances évaluées distinctement.
 * Les valeurs sont plafonnées à ±0.05.
 * 
 * Exception : Les pièces indépendantes et chambres de service relèvent
 * de la classification générale et ne sont pas concernées par ce plafonnement.
 */
export function calculerCorrectifEnsembleDependancesIsolees(
  etatEntretien: string,
  situationGenerale: string,
  situationParticuliere: string
): { 
  coefficient_entretien: number; 
  situation_generale: number; 
  situation_particuliere: number; 
  total: number;
  plafonne: boolean;
} {
  const coefEntretien = COEFFICIENTS_ENTRETIEN[etatEntretien as keyof typeof COEFFICIENTS_ENTRETIEN] || 1.00;
  
  // Récupérer les valeurs originales
  const sitGeneraleOriginale = COEFFICIENTS_SITUATION_GENERALE[situationGenerale as keyof typeof COEFFICIENTS_SITUATION_GENERALE] || 0;
  const sitParticuliereOriginale = COEFFICIENTS_SITUATION_PARTICULIERE[situationParticuliere as keyof typeof COEFFICIENTS_SITUATION_PARTICULIERE] || 0;
  
  // Plafonner les valeurs à ±0.05 (exclure les extrêmes ±0.10)
  const plafond = PLAFOND_SITUATION_DEPENDANCES_ISOLEES;
  const sitGenerale = Math.max(-plafond, Math.min(plafond, sitGeneraleOriginale));
  const sitParticuliere = Math.max(-plafond, Math.min(plafond, sitParticuliereOriginale));
  
  const plafonne = sitGeneraleOriginale !== sitGenerale || sitParticuliereOriginale !== sitParticuliere;
  
  return {
    coefficient_entretien: coefEntretien,
    situation_generale: sitGenerale,
    situation_particuliere: sitParticuliere,
    total: coefEntretien + sitGenerale + sitParticuliere,
    plafonne
  };
}

/**
 * Calcule les dépendances ISOLÉES (Article 324 D annexe III CGI)
 * Ces dépendances sont évaluées distinctement du bâtiment principal
 * 
 * @param dependances_isolees Les dépendances isolées à calculer
 * @param correctifEnsemble Le correctif d'ensemble (plafonné à ±0.05 pour situation)
 * @param categoriePrincipale La catégorie du local principal (pour déterminer les tarifs)
 * @param correctifPlafonne Indique si le correctif a été plafonné (BOFiP §380)
 * @param isGrandeAgglomeration true si commune ≥ 100 000 habitants (pour terrasses)
 * @param tarifCommunalM2 Tarif communal €/m² si connu
 * @param departement Code département — active la codification départementale (ex. SIP 91)
 */
export function calculerDependancesIsolees(
  dependances_isolees: HabitationPropertyData['dependances_isolees'],
  correctifEnsemble: number,
  categoriePrincipale: number,
  correctifPlafonne: boolean = false,
  isGrandeAgglomeration: boolean = false,
  tarifCommunalM2?: number,
  departement?: string
): { details: DependanceIsoleeResult[]; vlc_total: number } {
  if (!dependances_isolees) {
    return { details: [], vlc_total: 0 };
  }

  const coeffsIsolees = getCoeffsDependancesIsolees(departement, isGrandeAgglomeration);
  const details: DependanceIsoleeResult[] = [];
  let vlcTotal = 0;

  // 1. Garage détaché
  if (dependances_isolees.garage_detache && dependances_isolees.garage_detache.surface > 0) {
    const garage = dependances_isolees.garage_detache;
    const categorie = garage.categorie || categoriePrincipale;
    // Tarif dépendance officiel (dataset DGFiP nature_locaux="D", par catégorie A/B/C/D)
    // Garde > 0 explicite : un tarif de 0 €/m² est invalide, il ne doit pas court-circuiter le repli
    const tarifDependance = garage.tarif_dependance_m2 && garage.tarif_dependance_m2 > 0
      ? garage.tarif_dependance_m2
      : undefined;
    const tarifCategorie = tarifDependance
      ?? tarifCommunalM2
      ?? CATEGORIES_HABITATION[categorie as keyof typeof CATEGORIES_HABITATION]?.tarif_reference
      ?? 5.50;

    const surfaceReelle = garage.surface;
    const coeffPonderation = coeffsIsolees.garage_detache;
    const surfacePonderee = surfaceReelle * coeffPonderation;
    const surfaceNette = surfacePonderee * correctifEnsemble;
    const vlc1970 = surfaceNette * tarifCategorie;

    details.push({
      type: garage.categorie_dependance
        ? `Garage détaché (cat. ${garage.categorie_dependance} — ${CATEGORIES_DEPENDANCES[garage.categorie_dependance].libelle})`
        : 'Garage détaché',
      surface_reelle: surfaceReelle,
      coefficient_ponderation: coeffPonderation,
      surface_ponderee: surfacePonderee,
      correctif_ensemble: correctifEnsemble,
      surface_nette: surfaceNette,
      tarif_m2: tarifCategorie,
      vlc_1970: vlc1970,
      correctif_plafonne: correctifPlafonne
    });
    vlcTotal += vlc1970;
  }

  // 2. Piscine
  // Tarif légal = tarif communal × fraction par catégorie (procès-verbal d'évaluation communale).
  // Si tarif communal inconnu → fallback sur TARIFS_PISCINES (estimations nationales).
  if (dependances_isolees.piscine && dependances_isolees.piscine.surface > 0) {
    const piscine = dependances_isolees.piscine;
    const tarifPiscine = tarifCommunalM2
      ? tarifCommunalM2 * (FRACTIONS_TARIF_PISCINES[piscine.categorie] ?? 0.35)
      : TARIFS_PISCINES[piscine.categorie]?.tarif || 3.00;
    const coeffChauffage = piscine.chauffee ? COEFFICIENT_PISCINE_CHAUFFEE : 1.00;

    const surfaceReelle = piscine.surface;
    const coeffPonderation = coeffChauffage;
    const surfacePonderee = surfaceReelle * coeffPonderation;
    const surfaceNette = surfacePonderee * correctifEnsemble;
    const vlc1970 = surfaceNette * tarifPiscine;

    details.push({
      type: `Piscine ${piscine.chauffee ? 'chauffée' : ''} (Cat. ${piscine.categorie})`,
      surface_reelle: surfaceReelle,
      coefficient_ponderation: coeffPonderation,
      surface_ponderee: surfacePonderee,
      correctif_ensemble: correctifEnsemble,
      surface_nette: surfaceNette,
      tarif_m2: tarifPiscine,
      vlc_1970: vlc1970,
      correctif_plafonne: correctifPlafonne
    });
    vlcTotal += vlc1970;
  }

  // 3. Abri de jardin (seulement si > 5m²)
  if (dependances_isolees.abri_jardin && dependances_isolees.abri_jardin > 5) {
    const surfaceReelle = dependances_isolees.abri_jardin;
    const coeffPonderation = coeffsIsolees.abri_jardin;
    const surfacePonderee = surfaceReelle * coeffPonderation;
    const surfaceNette = surfacePonderee * correctifEnsemble;
    const tarifCategorie = tarifCommunalM2 ?? CATEGORIES_HABITATION[categoriePrincipale as keyof typeof CATEGORIES_HABITATION]?.tarif_reference ?? 5.50;
    const vlc1970 = surfaceNette * tarifCategorie;

    details.push({
      type: 'Abri de jardin',
      surface_reelle: surfaceReelle,
      coefficient_ponderation: coeffPonderation,
      surface_ponderee: surfacePonderee,
      correctif_ensemble: correctifEnsemble,
      surface_nette: surfaceNette,
      tarif_m2: tarifCategorie,
      vlc_1970: vlc1970,
      correctif_plafonne: correctifPlafonne
    });
    vlcTotal += vlc1970;
  }

  // 4. Cave isolée
  if (dependances_isolees.cave_isolee && dependances_isolees.cave_isolee > 0) {
    const surfaceReelle = dependances_isolees.cave_isolee;
    const coeffPonderation = coeffsIsolees.cave_isolee;
    const surfacePonderee = surfaceReelle * coeffPonderation;
    const surfaceNette = surfacePonderee * correctifEnsemble;
    const tarifCategorie = tarifCommunalM2 ?? CATEGORIES_HABITATION[categoriePrincipale as keyof typeof CATEGORIES_HABITATION]?.tarif_reference ?? 5.50;
    const vlc1970 = surfaceNette * tarifCategorie;

    details.push({
      type: 'Cave isolée',
      surface_reelle: surfaceReelle,
      coefficient_ponderation: coeffPonderation,
      surface_ponderee: surfacePonderee,
      correctif_ensemble: correctifEnsemble,
      surface_nette: surfaceNette,
      tarif_m2: tarifCategorie,
      vlc_1970: vlc1970,
      correctif_plafonne: correctifPlafonne
    });
    vlcTotal += vlc1970;
  }

  // 5. Cellier isolé
  if (dependances_isolees.cellier_isole && dependances_isolees.cellier_isole > 0) {
    const surfaceReelle = dependances_isolees.cellier_isole;
    const coeffPonderation = coeffsIsolees.cellier_isole;
    const surfacePonderee = surfaceReelle * coeffPonderation;
    const surfaceNette = surfacePonderee * correctifEnsemble;
    const tarifCategorie = tarifCommunalM2 ?? CATEGORIES_HABITATION[categoriePrincipale as keyof typeof CATEGORIES_HABITATION]?.tarif_reference ?? 5.50;
    const vlc1970 = surfaceNette * tarifCategorie;

    details.push({
      type: 'Cellier isolé',
      surface_reelle: surfaceReelle,
      coefficient_ponderation: coeffPonderation,
      surface_ponderee: surfacePonderee,
      correctif_ensemble: correctifEnsemble,
      surface_nette: surfaceNette,
      tarif_m2: tarifCategorie,
      vlc_1970: vlc1970,
      correctif_plafonne: correctifPlafonne
    });
    vlcTotal += vlc1970;
  }

  // 6. Buanderie isolée
  if (dependances_isolees.buanderie_isolee && dependances_isolees.buanderie_isolee > 0) {
    const surfaceReelle = dependances_isolees.buanderie_isolee;
    const coeffPonderation = coeffsIsolees.buanderie_isolee;
    const surfacePonderee = surfaceReelle * coeffPonderation;
    const surfaceNette = surfacePonderee * correctifEnsemble;
    const tarifCategorie = tarifCommunalM2 ?? CATEGORIES_HABITATION[categoriePrincipale as keyof typeof CATEGORIES_HABITATION]?.tarif_reference ?? 5.50;
    const vlc1970 = surfaceNette * tarifCategorie;

    details.push({
      type: 'Buanderie isolée',
      surface_reelle: surfaceReelle,
      coefficient_ponderation: coeffPonderation,
      surface_ponderee: surfacePonderee,
      correctif_ensemble: correctifEnsemble,
      surface_nette: surfaceNette,
      tarif_m2: tarifCategorie,
      vlc_1970: vlc1970,
      correctif_plafonne: correctifPlafonne
    });
    vlcTotal += vlc1970;
  }

  // 7. Terrasse isolée (coefficient variable selon zone géographique)
  if (dependances_isolees.terrasse_isolee && dependances_isolees.terrasse_isolee > 0) {
    const surfaceReelle = dependances_isolees.terrasse_isolee;
    const coeffPonderation = coeffsIsolees.terrasse_isolee;
    // La mention "grande agglo" n'a de sens que si le coefficient de zone a réellement été appliqué
    const mentionGrandeAgglo = isGrandeAgglomeration && !coeffsIsolees.terrasse_isolee_overridden;
    const surfacePonderee = surfaceReelle * coeffPonderation;
    const surfaceNette = surfacePonderee * correctifEnsemble;
    const tarifCategorie = tarifCommunalM2 ?? CATEGORIES_HABITATION[categoriePrincipale as keyof typeof CATEGORIES_HABITATION]?.tarif_reference ?? 5.50;
    const vlc1970 = surfaceNette * tarifCategorie;

    details.push({
      type: `Terrasse isolée${mentionGrandeAgglo ? ' (grande agglo)' : ''}`,
      surface_reelle: surfaceReelle,
      coefficient_ponderation: coeffPonderation,
      surface_ponderee: surfacePonderee,
      correctif_ensemble: correctifEnsemble,
      surface_nette: surfaceNette,
      tarif_m2: tarifCategorie,
      vlc_1970: vlc1970,
      correctif_plafonne: correctifPlafonne
    });
    vlcTotal += vlc1970;
  }

  // 8. Autres dépendances isolées
  if (dependances_isolees.autres && dependances_isolees.autres.length > 0) {
    for (const autre of dependances_isolees.autres) {
      if (autre.surface > 0) {
        const surfaceReelle = autre.surface;
        const coeffPonderation = autre.coefficient || coeffsIsolees.autres;
        const surfacePonderee = surfaceReelle * coeffPonderation;
        const surfaceNette = surfacePonderee * correctifEnsemble;
        const tarifCategorie = tarifCommunalM2 ?? CATEGORIES_HABITATION[categoriePrincipale as keyof typeof CATEGORIES_HABITATION]?.tarif_reference ?? 5.50;
        const vlc1970 = surfaceNette * tarifCategorie;

        details.push({
          type: autre.description || 'Autre dépendance',
          surface_reelle: surfaceReelle,
          coefficient_ponderation: coeffPonderation,
          surface_ponderee: surfacePonderee,
          correctif_ensemble: correctifEnsemble,
          surface_nette: surfaceNette,
          tarif_m2: tarifCategorie,
          vlc_1970: vlc1970,
          correctif_plafonne: correctifPlafonne
        });
        vlcTotal += vlc1970;
      }
    }
  }

  return { details, vlc_total: vlcTotal };
}

/**
 * Calcul principal de la VLC pour un local d'habitation
 * Méthode officielle 1970
 */
export function calculerVLCHabitation(
  property: HabitationPropertyData
): VLCHabitationResult {
  // 1. Déterminer la catégorie du local
  const categorie = property.categorie
    ? { numero: property.categorie, ...CATEGORIES_HABITATION[property.categorie as keyof typeof CATEGORIES_HABITATION] }
    : determinerCategorie(property.caractere_architectural, property.impression_ensemble);
  
  // 2. Surface pondérée partie principale (avec type de logement pour coefficients corrects)
  // Inclut les surfaces mansardées (hauteur < 1.80m) avec coefficient 0.80 (BOFiP §160)
  const surfacePrincipale = calculerSurfacePrincipalePonderee(
    property.surface_principale,
    categorie.numero,
    property.property_type,
    property.surface_mansardee || 0
  );
  
  // 3. Surface pondérée dépendances INCORPORÉES (avec coefficients selon zone,
  //    et codification départementale si elle existe — ex. SIP 91)
  const isGrandeAgglomeration = property.is_grande_agglomeration || false;
  const surfaceDependances = calculerSurfaceDependances(property.dependances, isGrandeAgglomeration, property.departement);
  
  // 4. Surface brute = principale + dépendances incorporées
  const surfaceBrute = surfacePrincipale.surface_ponderee + surfaceDependances.total;
  
  // 5. Correctif d'ensemble
  // ⚠️ VALIDATION : Cette formule est validée contre le document Landing AI (IDL 2025-19-106-2)
  // Formule ADDITIVE : Coefficient_Entretien + Situation_Générale + Situation_Particulière
  const correctifEnsemble = calculerCorrectifEnsemble(
    property.etat_entretien,
    property.situation_generale,
    property.situation_particuliere
  );
  
  // 6. Surface nette = Surface brute × Correctif d'ensemble
  // ⚠️ NOTE : Le correctif est MULTIPLICATIF ici (surface × correctif)
  // mais le correctif lui-même est calculé de manière ADDITIVE (voir ci-dessus)
  const surfaceNette = surfaceBrute * correctifEnsemble.total;
  
  // 7. Équivalences superficielles (avec type de logement pour vide-ordures et ascenseur)
  const equivalences = calculerEquivalencesSuperficielles(property.confort, property.property_type);
  
  // 8. Surface pondérée totale = Surface nette + Équivalences
  const surfacePondereeTotale = surfaceNette + equivalences.total;
  
  // 9. VLC 1970 (partie principale + dépendances incorporées)
  const tarifM2 = property.tarif_communal_m2 || categorie.tarif_reference;
  const vlc1970 = surfacePondereeTotale * tarifM2;
  
  // 10. Calcul des dépendances ISOLÉES (évaluées distinctement)
  // BOFiP §380 : Coefficients de situation plafonnés à ±0.05 pour dépendances isolées
  const correctifDependancesIsolees = calculerCorrectifEnsembleDependancesIsolees(
    property.etat_entretien,
    property.situation_generale,
    property.situation_particuliere
  );
  const dependancesIsolees = calculerDependancesIsolees(
    property.dependances_isolees,
    correctifDependancesIsolees.total,
    categorie.numero,
    correctifDependancesIsolees.plafonne,
    isGrandeAgglomeration,
    property.tarif_communal_m2,
    property.departement
  );
  
  // 11. VLC 1970 TOTALE = VLC partie principale + VLC dépendances isolées
  const vlc1970Totale = vlc1970 + dependancesIsolees.vlc_total;
  
  // 12. VLC actualisée = VLC 1970 TOTALE × Coef. actualisation × Coef. revalorisation
  const coeffActualisation = property.coefficient_actualisation || 1.00;
  const coeffRevalorisation = COEFFICIENT_REVALORISATION_2026;
  const vlcActualisee = vlc1970Totale * coeffActualisation * coeffRevalorisation;
  
  // 13. Base imposable = VLC × 50% (abattement forfaitaire)
  const baseImposable = vlcActualisee * ABATTEMENT_FORFAITAIRE;
  
  // 14. Calcul des taxes
  const tauxCommunal = property.taux_communal || 0;
  const tauxIntercommunal = property.taux_intercommunal || 0;
  const tauxOM = property.taux_ordures_menageres || 0;
  const tauxGEMAPI = property.taux_gemapi || 0;
  const tauxTSE = property.taux_tse || 0;
  
  const taxeCommunale = baseImposable * (tauxCommunal / 100);
  const taxeIntercommunale = baseImposable * (tauxIntercommunal / 100);
  const taxeOM = tauxOM > 0 ? baseImposable * (tauxOM / 100) : 0;
  const taxeGEMAPI = tauxGEMAPI > 0 ? baseImposable * (tauxGEMAPI / 100) : 0;
  const taxeTSE = tauxTSE > 0 ? baseImposable * (tauxTSE / 100) : 0;
  
  // Frais de gestion - Article 1641 CGI (taux différenciés)
  const fraisGestionCommunal = taxeCommunale * FRAIS_GESTION.communal;           // 3%
  const fraisGestionIntercommunal = taxeIntercommunale * FRAIS_GESTION.intercommunal; // 3%
  const fraisGestionGEMAPI = taxeGEMAPI * FRAIS_GESTION.gemapi;                  // 3%
  const fraisGestionTEOM = taxeOM * FRAIS_GESTION.teom_standard;                 // 8%
  const fraisGestionTSE = taxeTSE * FRAIS_GESTION.tse;                           // 9%
  
  const fraisGestionTotal = fraisGestionCommunal + fraisGestionIntercommunal + 
                            fraisGestionGEMAPI + fraisGestionTEOM + fraisGestionTSE;
  
  // Rétrocompatibilité : fraisGestionAutres = total - communal
  const fraisGestionAutres = fraisGestionTotal - fraisGestionCommunal;
  
  // Taxe foncière totale
  const taxeFonciereEstimee = taxeCommunale + taxeIntercommunale + taxeOM + taxeGEMAPI + taxeTSE + fraisGestionTotal;
  
  // Comparaison avec taxe actuelle
  let comparaison: VLCHabitationResult['comparaison'];
  if (property.taxe_fonciere_actuelle && property.taxe_fonciere_actuelle > 0) {
    const difference = property.taxe_fonciere_actuelle - taxeFonciereEstimee;
    const pourcentageEcart = (difference / property.taxe_fonciere_actuelle) * 100;
    comparaison = {
      taxe_actuelle: property.taxe_fonciere_actuelle,
      difference,
      pourcentage_ecart: pourcentageEcart,
      surpaiement_potentiel: difference > 50 // Seuil de 50€
    };
  }
  
  return {
    categorie: {
      numero: categorie.numero,
      libelle: categorie.libelle,
      tarif_reference: categorie.tarif_reference
    },
    surface_principale: {
      surface_reelle: property.surface_principale,
      surface_ponderee: surfacePrincipale.surface_ponderee,
      details_tranches: surfacePrincipale.details_tranches
    },
    surface_dependances: surfaceDependances,
    dependances_isolees: dependancesIsolees.vlc_total > 0 ? dependancesIsolees : undefined,
    surface_brute: surfaceBrute,
    correctif_ensemble: correctifEnsemble,
    surface_nette: surfaceNette,
    equivalences_superficielles: equivalences,
    surface_ponderee_totale: surfacePondereeTotale,
    vlc_1970: vlc1970,
    tarif_m2: tarifM2,
    vlc_1970_totale: vlc1970Totale,
    coefficient_actualisation: coeffActualisation,
    coefficient_revalorisation: coeffRevalorisation,
    vlc_actualisee: vlcActualisee,
    base_imposable: baseImposable,
    taxes: {
      communale: { base: baseImposable, taux: tauxCommunal, montant: taxeCommunale },
      intercommunale: { base: baseImposable, taux: tauxIntercommunal, montant: taxeIntercommunale },
      ordures_menageres: tauxOM > 0 ? { base: baseImposable, taux: tauxOM, montant: taxeOM } : undefined,
      gemapi: tauxGEMAPI > 0 ? { base: baseImposable, taux: tauxGEMAPI, montant: taxeGEMAPI } : undefined,
      tse: tauxTSE > 0 ? { base: baseImposable, taux: tauxTSE, montant: taxeTSE } : undefined,
      frais_gestion: {
        communal: fraisGestionCommunal,
        intercommunal: fraisGestionIntercommunal,
        gemapi: fraisGestionGEMAPI,
        teom: fraisGestionTEOM,
        tse: fraisGestionTSE,
        total: fraisGestionTotal
      },
      frais_gestion_communal: fraisGestionCommunal,
      frais_gestion_autres: fraisGestionAutres
    },
    taxe_fonciere_estimee: taxeFonciereEstimee,
    comparaison
  };
}

/**
 * Génère un résumé textuel du calcul pour le rapport
 */
export function genererResumeCalcul(result: VLCHabitationResult): string {
  return `
CALCUL VLC 1970 - LOCAL D'HABITATION

1. CATÉGORIE DU LOCAL
   Catégorie ${result.categorie.numero} : ${result.categorie.libelle}
   Tarif de référence : ${result.categorie.tarif_reference.toFixed(2)} €/m²

2. SURFACE PONDÉRÉE PARTIE PRINCIPALE
   Surface réelle : ${result.surface_principale.surface_reelle} m²
   Surface pondérée : ${result.surface_principale.surface_ponderee.toFixed(2)} m²
   ${result.surface_principale.details_tranches.map(t => 
     `   - ${t.tranche} : ${t.surface} m² × ${t.coefficient} = ${t.resultat.toFixed(2)} m²`
   ).join('\n')}

3. SURFACE PONDÉRÉE DÉPENDANCES
   Total : ${result.surface_dependances.total.toFixed(2)} m²
   ${Object.entries(result.surface_dependances.details).map(([k, v]) => 
     `   - ${k} : ${v.surface} m² × ${v.coefficient} = ${v.surface_ponderee.toFixed(2)} m²`
   ).join('\n')}

4. SURFACE BRUTE
   ${result.surface_brute.toFixed(2)} m² (principale + dépendances)

5. CORRECTIF D'ENSEMBLE (formule ADDITIVE)
   Coefficient entretien : ${result.correctif_ensemble.coefficient_entretien.toFixed(2)}
   Situation générale : ${result.correctif_ensemble.situation_generale >= 0 ? '+' : ''}${result.correctif_ensemble.situation_generale.toFixed(2)}
   Situation particulière : ${result.correctif_ensemble.situation_particuliere >= 0 ? '+' : ''}${result.correctif_ensemble.situation_particuliere.toFixed(2)}
   TOTAL CORRECTIF : ${result.correctif_ensemble.total.toFixed(2)}

6. SURFACE NETTE
   ${result.surface_nette.toFixed(2)} m² (brute × correctif)

7. ÉQUIVALENCES SUPERFICIELLES
   Total : ${result.equivalences_superficielles.total.toFixed(2)} m²
   ${Object.entries(result.equivalences_superficielles.details).map(([k, v]) => 
     `   - ${k} : +${v} m²`
   ).join('\n')}

8. SURFACE PONDÉRÉE TOTALE
   ${result.surface_ponderee_totale.toFixed(2)} m² (nette + équivalences)

9. VLC 1970
   ${result.surface_ponderee_totale.toFixed(2)} m² × ${result.tarif_m2.toFixed(2)} €/m² = ${result.vlc_1970.toFixed(2)} €

10. VLC ACTUALISÉE
    VLC 1970 × Coef. actualisation × Coef. revalorisation
    ${result.vlc_1970.toFixed(2)} × ${result.coefficient_actualisation.toFixed(2)} × ${result.coefficient_revalorisation.toFixed(2)} = ${result.vlc_actualisee.toFixed(2)} €

11. TAXE FONCIÈRE
    Base imposable (VLC × 50%) : ${result.base_imposable.toFixed(2)} €
    
    Taxes :
    - Communale : ${result.taxes.communale.montant.toFixed(2)} € (${result.taxes.communale.taux}%)
    - Intercommunale : ${result.taxes.intercommunale.montant.toFixed(2)} € (${result.taxes.intercommunale.taux}%)
    ${result.taxes.ordures_menageres ? `- TEOM : ${result.taxes.ordures_menageres.montant.toFixed(2)} € (${result.taxes.ordures_menageres.taux}%)` : ''}
    ${result.taxes.gemapi ? `- GEMAPI : ${result.taxes.gemapi.montant.toFixed(2)} € (${result.taxes.gemapi.taux}%)` : ''}
    ${result.taxes.tse ? `- TSE : ${result.taxes.tse.montant.toFixed(2)} € (${result.taxes.tse.taux}%)` : ''}
    
    Frais de gestion :
    - Communal (3%) : ${result.taxes.frais_gestion_communal.toFixed(2)} €
    - Autres (8%) : ${result.taxes.frais_gestion_autres.toFixed(2)} €
    
    TAXE FONCIÈRE ESTIMÉE : ${result.taxe_fonciere_estimee.toFixed(2)} €

${result.comparaison ? `
12. COMPARAISON AVEC TAXE ACTUELLE
    Taxe actuelle payée : ${result.comparaison.taxe_actuelle.toFixed(2)} €
    Différence : ${result.comparaison.difference >= 0 ? '+' : ''}${result.comparaison.difference.toFixed(2)} €
    Écart : ${result.comparaison.pourcentage_ecart.toFixed(1)}%
    ${result.comparaison.surpaiement_potentiel ? '⚠️ SURPAIEMENT POTENTIEL DÉTECTÉ' : ''}
` : ''}
  `.trim();
}
