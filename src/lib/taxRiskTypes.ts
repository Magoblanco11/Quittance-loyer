/**
 * Types et interfaces pour l'algorithme TaxRisk Score
 * Évalue le risque de surpaiement fiscal d'un bien immobilier (0-100)
 */

// ============= ENTRÉES =============

export interface TaxRiskInput {
  // Données VLC
  vlc1970: number;
  vlcModerne: number;
  coefficientEntretien: number;
  coefficientSituationGenerale: number;
  coefficientSituationParticuliere: number;
  categorie: number;
  surfaceDeclaree: number;
  surfaceMesuree?: number;
  
  // Données DPE
  etiquetteEnergie?: string;  // A-G
  etiquetteGES?: string;
  consommationEnergie?: number;
  anneeConstruction?: number;
  
  // Contexte géographique
  codePostal: string;
  codeInsee?: string;
  ville?: string;
  
  // Caractéristiques
  typeLogement: 'maison' | 'appartement';
  tauxCommunal?: number;
  tauxIntercommunal?: number;
  taxeFonciereActuelle?: number;
  
  // Équipements déclarés
  nombreBaignoires?: number;
  nombreDouches?: number;
  nombreWC?: number;
  piecesChauffeesDeclarees?: number;
}

// ============= SORTIES =============

export interface TaxRiskScore {
  score: number;                    // 0-100
  niveau: 'faible' | 'modéré' | 'élevé' | 'critique';
  
  // Décomposition par dimension
  dimensions: {
    vlc: DimensionScore;            // max 40 pts
    dpe: DimensionScore;            // max 20 pts
    patterns: DimensionScore;       // max 25 pts
    marche: DimensionScore;         // max 15 pts
  };
  
  // Indicateurs détaillés
  indicateurs: {
    ecartVLCPourcentage: number;
    economiePotentielle: number;
    probabiliteSucces: number;
    anomaliesDetectees: Anomalie[];
  };
  
  // Recommandations
  recommandations: string[];
  argumentsContestation: string[];
  
  // Métadonnées
  calculatedAt: string;
  version: string;
}

export interface DimensionScore {
  score: number;
  maxScore: number;
  pourcentage: number;
  details: string[];
  facteurs: FacteurRisque[];
}

export interface FacteurRisque {
  nom: string;
  contribution: number;
  gravite: 'info' | 'warning' | 'danger';
  explication: string;
  reference?: string; // Article de loi ou source
}

export interface Anomalie {
  type: string;
  description: string;
  gravite: 'info' | 'warning' | 'danger';
  impact: number;
}

// ============= PATTERNS =============

export interface CasePatternMatch {
  patternId: string;
  errorType: string;
  matchScore: number;
  successRate: number;
  averageSavings: number;
  recommendedActions: string[];
}

// ============= CONSTANTES =============

export const TAXRISK_CONFIG = {
  version: '1.0.0',
  
  // Poids des dimensions
  weights: {
    vlc: 40,
    dpe: 20,
    patterns: 25,
    marche: 15,
  },
  
  // Seuils de niveau
  thresholds: {
    faible: 25,
    modere: 50,
    eleve: 75,
    critique: 100,
  },
  
  // Seuils d'anomalies
  anomalies: {
    ecartVLCMinimum: 10, // %
    ecartSurfaceMinimum: 5, // %
    ageVetusteSeuil: 30, // années
    coefficientEntretienAnormal: 1.1,
  },
  
  // Mapping DPE vers catégorie attendue
  dpeCategorieCibles: {
    'A': [1, 2, 3],
    'B': [2, 3, 4],
    'C': [3, 4, 5],
    'D': [4, 5, 6],
    'E': [5, 6, 7],
    'F': [6, 7, 8],
    'G': [7, 8],
  } as Record<string, number[]>,
} as const;

// ============= RECOMMANDATIONS =============

export const RECOMMANDATIONS_TEMPLATES = {
  coefficient_entretien: {
    titre: "Coefficient d'entretien surévalué",
    actions: [
      "Demander une révision du coefficient d'entretien",
      "Fournir des photos attestant de l'état réel du bien",
      "Joindre des devis de travaux ou factures récentes",
    ],
  },
  ecart_vlc: {
    titre: "Écart significatif VLC 1970/Moderne",
    actions: [
      "Contester la valeur locative cadastrale",
      "Demander une révision de la catégorie cadastrale",
      "Solliciter une visite du bien par le cadastre",
    ],
  },
  incoherence_dpe: {
    titre: "Incohérence DPE/Fiscalité",
    actions: [
      "Joindre le DPE comme preuve de l'état énergétique",
      "Demander la prise en compte de la performance énergétique",
      "Contester la catégorie au vu de la consommation réelle",
    ],
  },
  anomalie_surface: {
    titre: "Anomalie de surface",
    actions: [
      "Faire vérifier le mesurage par un géomètre",
      "Contester la surface déclarée au cadastre",
      "Demander une nouvelle évaluation sur place",
    ],
  },
  vetuste_non_refletee: {
    titre: "Vétusté non prise en compte",
    actions: [
      "Demander l'application d'un coefficient de vétusté",
      "Fournir des documents attestant de l'ancienneté",
      "Contester le coefficient de situation",
    ],
  },
} as const;

// ============= ARGUMENTS LÉGAUX =============

export const ARGUMENTS_LEGAUX = {
  article_324_O: "Conformément à l'article 324 O de l'annexe III du CGI, les coefficients d'importance doivent refléter la réalité du bien.",
  article_324_P: "L'article 324 P prévoit un coefficient d'entretien devant correspondre à l'état réel du bien.",
  article_1498: "L'article 1498 du CGI impose que la valeur locative corresponde au loyer normal du bien.",
  article_1517: "L'article 1517 permet la rectification de la valeur locative en cas d'erreur matérielle.",
  jurisprudence_CE: "La jurisprudence du Conseil d'État impose une évaluation individualisée de chaque bien.",
} as const;
