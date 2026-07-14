/**
 * Données officielles extraites du document IDL 2025-19-106-2
 * Éléments 87 à 107 : Du "Schéma de la valeur locative" au "Calcul du montant de lissage"
 * 
 * Source unique de vérité pour toutes les validations
 */

export interface OfficialDataItem {
  value: number;
  element: number;
  description: string;
  pageReference?: string;
}

export interface FormulaReference {
  formula: string;
  type: 'ADDITIVE' | 'MULTIPLICATIVE';
  element: number;
  description: string;
}

export interface TrancheCoefficient {
  range: string;
  minM2: number;
  maxM2: number;
  coefficient: number;
  element: number;
}

// Élément 88-90 : Coefficients de pondération des surfaces
export const PONDERATIONS: Record<string, OfficialDataItem> = {
  P1: { value: 1.0, element: 88, description: "Surface principale (pièces de vie)" },
  P2: { value: 0.5, element: 89, description: "Surface secondaire couverte (garage, cave)" },
  P3: { value: 0.2, element: 89, description: "Surface secondaire non couverte (terrasse, balcon)" },
  P4_1: { value: 0.5, element: 90, description: "Parking couvert" },
  P4_2: { value: 0.2, element: 90, description: "Parking non couvert" },
};

// Élément 91-93 : Équivalences superficielles (en m²)
// SOURCE OFFICIELLE : Article 324 O, Annexe III du CGI
// https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037128009
export const EQUIVALENCES_SUPERFICIELLES: Record<string, OfficialDataItem> = {
  eau_courante: { value: 4, element: 91, description: "Eau courante" },
  electricite: { value: 2, element: 91, description: "Électricité" },
  gaz: { value: 2, element: 91, description: "Gaz" },
  chauffage_central: { value: 2, element: 92, description: "Chauffage central (par pièce chauffée)" },
  wc_interieur: { value: 3, element: 92, description: "WC intérieur" },
  salle_bain: { value: 5, element: 92, description: "Salle de bain/douche" },
  lavabo: { value: 3, element: 93, description: "Lavabo", pageReference: "Article 324 O CGI" },
  baignoire: { value: 5, element: 93, description: "Baignoire" },
  douche: { value: 4, element: 93, description: "Douche", pageReference: "Article 324 O CGI" },
  bidet: { value: 1, element: 93, description: "Bidet" },
  tout_egout: { value: 3, element: 93, description: "Tout-à-l'égout" },
  vide_ordures: { value: 3, element: 93, description: "Vide-ordures", pageReference: "Article 324 O CGI - CORRIGÉ" },
  ascenseur: { value: 2, element: 93, description: "Ascenseur (par étage au-dessus du 3ème)" },
};

// Élément 94-96 : Coefficients d'entretien
export const COEFFICIENTS_ENTRETIEN: Record<string, OfficialDataItem> = {
  excellent: { value: 1.20, element: 94, description: "État excellent - Construction neuve ou récemment rénovée" },
  bon: { value: 1.10, element: 94, description: "Bon état - Bien entretenu, réparations mineures" },
  assez_bon: { value: 1.00, element: 95, description: "Assez bon - État normal, usure visible" },
  passable: { value: 0.90, element: 95, description: "Passable - Travaux de rénovation nécessaires" },
  mediocre: { value: 0.80, element: 96, description: "Médiocre - Gros travaux nécessaires" },
};

// Élément 97-99 : Coefficients de situation générale
export const COEFFICIENTS_SITUATION_GENERALE: Record<string, OfficialDataItem> = {
  tres_bonne: { value: 0.10, element: 97, description: "Très bonne situation - Quartier prisé, vue exceptionnelle" },
  bonne: { value: 0.05, element: 97, description: "Bonne situation - Environnement agréable" },
  normale: { value: 0.00, element: 98, description: "Situation normale - Standard pour la commune" },
  mediocre: { value: -0.05, element: 98, description: "Situation médiocre - Environnement peu attractif" },
  mauvaise: { value: -0.10, element: 99, description: "Mauvaise situation - Nuisances importantes" },
};

// Élément 97-99 : Coefficients de situation particulière
export const COEFFICIENTS_SITUATION_PARTICULIERE: Record<string, OfficialDataItem> = {
  tres_favorable: { value: 0.10, element: 97, description: "Très favorable - Vue mer, parc, monument" },
  favorable: { value: 0.05, element: 97, description: "Favorable - Calme, lumineux, orientation sud" },
  neutre: { value: 0.00, element: 98, description: "Neutre - Sans particularité notable" },
  defavorable: { value: -0.05, element: 98, description: "Défavorable - Bruyant, sombre, vis-à-vis" },
  tres_defavorable: { value: -0.10, element: 99, description: "Très défavorable - Servitudes, nuisances graves" },
};

// Élément 100-102 : Formule du correctif d'ensemble
export const FORMULES: Record<string, FormulaReference> = {
  correctif_ensemble: {
    formula: "Coefficient_Entretien + Situation_Générale + Situation_Particulière",
    type: "ADDITIVE",
    element: 100,
    description: "Le correctif d'ensemble est la SOMME (addition) des trois coefficients, PAS leur produit"
  },
  surface_ponderee: {
    formula: "(P1 × 1.0) + (P2 × 0.5) + (P3 × 0.2) + (P4.1 × 0.5) + (P4.2 × 0.2)",
    type: "ADDITIVE",
    element: 88,
    description: "Surface pondérée totale = somme des surfaces par leur coefficient"
  },
  vlc_1970: {
    formula: "(Surface_Pondérée + Équivalences) × Correctif_Ensemble × Tarif_m²",
    type: "MULTIPLICATIVE",
    element: 101,
    description: "Valeur Locative Cadastrale 1970"
  },
};

/**
 * Coefficients d'importance par catégorie et tranches de surface
 * SOURCE OFFICIELLE : Article 324 O, Annexe III du CGI
 * https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000037128009
 * 
 * ⚠️ IMPORTANT : Le CGI distingue MAISONS INDIVIDUELLES et IMMEUBLES COLLECTIFS
 */

// Coefficients pour MAISONS INDIVIDUELLES
export const COEFFICIENTS_IMPORTANCE_MAISONS: Record<number, TrancheCoefficient[]> = {
  1: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 3.00, element: 103 }, { range: "21-400", minM2: 21, maxM2: 400, coefficient: 0.90, element: 103 }],
  2: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 2.50, element: 103 }, { range: "21-320", minM2: 21, maxM2: 320, coefficient: 0.90, element: 103 }],
  3: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 2.10, element: 103 }, { range: "21-240", minM2: 21, maxM2: 240, coefficient: 0.90, element: 103 }],
  4: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.70, element: 104 }, { range: "21-160", minM2: 21, maxM2: 160, coefficient: 0.90, element: 104 }],
  5: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.45, element: 104 }, { range: "21-110", minM2: 21, maxM2: 110, coefficient: 0.90, element: 104 }],
  6: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.30, element: 105 }, { range: "21-80", minM2: 21, maxM2: 80, coefficient: 0.90, element: 105 }],
  7: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.20, element: 105 }, { range: "21-60", minM2: 21, maxM2: 60, coefficient: 0.90, element: 105 }],
  8: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.10, element: 105 }, { range: "21-40", minM2: 21, maxM2: 40, coefficient: 0.90, element: 105 }],
};

// Coefficients pour LOCAUX DES IMMEUBLES COLLECTIFS (appartements)
export const COEFFICIENTS_IMPORTANCE_COLLECTIFS: Record<number, TrancheCoefficient[]> = {
  1: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 2.60, element: 103 }, { range: "21-350", minM2: 21, maxM2: 350, coefficient: 0.90, element: 103 }],
  2: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 2.20, element: 103 }, { range: "21-260", minM2: 21, maxM2: 260, coefficient: 0.90, element: 103 }],
  3: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.90, element: 103 }, { range: "21-200", minM2: 21, maxM2: 200, coefficient: 0.90, element: 103 }],
  4: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.60, element: 104 }, { range: "21-140", minM2: 21, maxM2: 140, coefficient: 0.90, element: 104 }],
  5: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.35, element: 104 }, { range: "21-90", minM2: 21, maxM2: 90, coefficient: 0.90, element: 104 }],
  6: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.25, element: 105 }, { range: "21-70", minM2: 21, maxM2: 70, coefficient: 0.90, element: 105 }],
  7: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.15, element: 105 }, { range: "21-50", minM2: 21, maxM2: 50, coefficient: 0.90, element: 105 }],
  8: [{ range: "0-20", minM2: 0, maxM2: 20, coefficient: 1.05, element: 105 }, { range: "21-30", minM2: 21, maxM2: 30, coefficient: 0.90, element: 105 }],
};

/**
 * @deprecated Utilisez COEFFICIENTS_IMPORTANCE_MAISONS ou COEFFICIENTS_IMPORTANCE_COLLECTIFS
 * Conservé pour compatibilité - utilise les coefficients MAISONS par défaut
 */
export const COEFFICIENTS_IMPORTANCE_TRANCHES = COEFFICIENTS_IMPORTANCE_MAISONS;

// Élément 106-107 : Règles de planchonnement/lissage
export const REGLES_PLANCHONNEMENT: Record<string, OfficialDataItem & { seuil?: number }> = {
  plancher: {
    value: 0.5,
    element: 106,
    description: "Plancher minimal : la RVL ne peut être inférieure à 50% de la VLC 1970 actualisée",
    seuil: 0.5,
  },
  plafond: {
    value: 1.5,
    element: 106,
    description: "Plafond maximal : la RVL ne peut dépasser 150% de la VLC 1970 actualisée",
    seuil: 1.5,
  },
  lissage_annuel: {
    value: 0.10,
    element: 107,
    description: "Lissage progressif : variation maximale de 10% par an",
    seuil: 0.10,
  },
};

// Mapping des valeurs de formulaire vers les clés de coefficient
export const FORM_VALUE_MAPPINGS = {
  etat_entretien: {
    excellent: 'excellent',
    bon: 'bon',
    assez_bon: 'assez_bon',
    passable: 'passable',
    mediocre: 'mediocre',
  },
  situation_generale: {
    tres_bonne: 'tres_bonne',
    bonne: 'bonne',
    normale: 'normale',
    mediocre: 'mediocre',
    mauvaise: 'mauvaise',
  },
  situation_particuliere: {
    tres_favorable: 'tres_favorable',
    favorable: 'favorable',
    neutre: 'neutre',
    defavorable: 'defavorable',
    tres_defavorable: 'tres_defavorable',
  },
};

/**
 * Récupère la valeur officielle d'un coefficient d'entretien
 */
export function getOfficialEntretienValue(key: string): OfficialDataItem | undefined {
  return COEFFICIENTS_ENTRETIEN[key];
}

/**
 * Récupère la valeur officielle d'un coefficient de situation générale
 */
export function getOfficialSituationGeneraleValue(key: string): OfficialDataItem | undefined {
  return COEFFICIENTS_SITUATION_GENERALE[key];
}

/**
 * Récupère la valeur officielle d'un coefficient de situation particulière
 */
export function getOfficialSituationParticuliereValue(key: string): OfficialDataItem | undefined {
  return COEFFICIENTS_SITUATION_PARTICULIERE[key];
}

/**
 * Récupère la valeur officielle d'une équivalence superficielle
 */
export function getOfficialEquivalenceValue(key: string): OfficialDataItem | undefined {
  return EQUIVALENCES_SUPERFICIELLES[key];
}

/**
 * Récupère les tranches de coefficient d'importance pour une catégorie
 */
export function getOfficialImportanceTranches(category: number): TrancheCoefficient[] | undefined {
  return COEFFICIENTS_IMPORTANCE_TRANCHES[category];
}

/**
 * Vérifie si une formule utilise la bonne méthode (additive vs multiplicative)
 */
export function isFormulaTypeValid(formulaName: string, expectedType: 'ADDITIVE' | 'MULTIPLICATIVE'): boolean {
  const formula = FORMULES[formulaName];
  return formula?.type === expectedType;
}

/**
 * Calcule le correctif d'ensemble selon la formule officielle ADDITIVE
 * 
 * ⚠️ SOURCE DE VÉRITÉ : Cette fonction utilise les valeurs extraites du document Landing AI
 * Toute modification doit être validée contre le document IDL 2025-19-106-2
 */
export function calculateOfficialCorrectifEnsemble(
  entretienKey: string,
  situationGeneraleKey: string,
  situationParticuliereKey: string
): { result: number; isValid: boolean; details: string } {
  const entretien = COEFFICIENTS_ENTRETIEN[entretienKey];
  const sitGen = COEFFICIENTS_SITUATION_GENERALE[situationGeneraleKey];
  const sitPart = COEFFICIENTS_SITUATION_PARTICULIERE[situationParticuliereKey];

  if (!entretien || !sitGen || !sitPart) {
    return { result: 0, isValid: false, details: "Coefficients non trouvés" };
  }

  // Formule ADDITIVE officielle (élément 100)
  // ⚠️ IMPORTANT : Cette formule est ADDITIVE (somme), pas multiplicative
  // Vérifié contre le document Landing AI (IDL 2025-19-106-2)
  const result = entretien.value + sitGen.value + sitPart.value;
  
  return {
    result: Math.round(result * 100) / 100,
    isValid: true,
    details: `${entretien.value} + ${sitGen.value} + ${sitPart.value} = ${result.toFixed(2)} (Formule ADDITIVE - Élément 100 - Validé contre document Landing AI)`
  };
}
