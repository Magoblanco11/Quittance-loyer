/**
 * Système de calcul centralisé de la Valeur Locative Cadastrale
 * Basé sur la méthode 1970 officielle - Instruction du 31 décembre 1970
 */

// ============= INTERFACES =============

export interface PropertyData {
  address: string;
  postal_code: string;
  city: string;
  property_type: 'house' | 'apartment' | 'commercial';
  living_area: number;
  annexes_area: number;
  current_tax_amount: number;
  tax_year: number;
  bathrooms: number;
  toilets: number;
  // Données pour équivalences superficielles
  has_water?: boolean;
  has_gas?: boolean;
  has_electricity?: boolean;
  has_sewer?: boolean;
  has_garbage_chute?: boolean;
  baignoires?: number;
  has_shower?: boolean;
  has_sink?: boolean;
  has_wc?: boolean;
  has_heated_rooms?: boolean;
  heated_rooms_count?: number;
  // Données pour correctif d'ensemble
  // Art. 324 P Annexe III CGI : 5 états officiels uniquement
  etat_entretien?: 'excellent' | 'bon' | 'assez_bon' | 'passable' | 'mediocre';
  situation_generale?: number; // -0.10 à +0.10
  situation_particuliere?: number; // -0.15 à +0.15
  // Dépendances détaillées
  annexe_surfaces?: {
    terrasses?: number;
    balcons?: number;
    caves?: number;
    greniers?: number;
    parkings?: number;
    garages_attenant?: number;
    garages_isole?: number;
    boxes?: number;
    piscine?: number;
  };
}

export interface VLC1970Result {
  // Surfaces
  surface_principale_reelle: number;
  surface_principale_ponderee: number;
  surface_dependances_ponderee: number;
  equivalences_superficielles: number;
  surface_ponderee_totale: number;
  
  // Coefficients
  coefficient_importance: number;
  coefficient_entretien: number;
  coefficient_situation_generale: number;
  coefficient_situation_particuliere: number;
  correctif_ensemble: number;
  coefficient_ponderation_dependances: number;
  
  // Valeurs locatives
  tarif_m2: number;
  vlc_1970: number;
  coefficient_actualisation?: number;
  coefficient_revalorisation: number;
  vlc_actualisee: number;
  
  // Taxe
  taux_taxe_communale: number;
  taux_taxe_intercommunale: number;
  taxe_fonciere_estimee: number;
  
  // Détails des calculs
  details_equivalences: Record<string, number>;
  details_dependances: Record<string, { surface: number; coefficient: number; surface_ponderee: number }>;
}

export interface ModernVLCResult {
  average_rental_price: number;
  dpe_rating: string;
  dpe_coefficient: number;
  socio_coefficient: number;
  estimated_vlc: number;
  estimated_tax: number;
}

export interface ComparisonResult {
  vlc_1970: number;
  vlc_modern: number;
  overpayment_amount: number;
  overpayment_percentage: number;
  contest_probability: number;
  contest_recommended: boolean;
}

// ============= CONSTANTES OFFICIELLES =============

/**
 * Grille tarifaire 1970 par zone cadastrale (€/m²)
 * Source: Instruction du 31 décembre 1970
 */
export const TARIFS_1970: Record<string, number> = {
  // Catégorie 1
  'cat1': 15.50,
  // Catégorie 2
  'cat2': 13.00,
  // Catégorie 3
  'cat3': 10.00,
  // Catégorie 4
  'cat4': 8.50,
  // Catégorie 5
  'cat5': 7.00,
  // Catégorie 6
  'cat6': 5.50,
  // Catégorie 7
  'cat7': 4.00,
  // Catégorie 8
  'cat8': 3.00,
  // Par défaut (moyen)
  'default': 8.50,
};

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
export const COEFFICIENTS_IMPORTANCE_MAISONS: Record<string, Array<{ max: number; coef: number }>> = {
  'cat1': [{ max: 20, coef: 3.00 }, { max: 400, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat2': [{ max: 20, coef: 2.50 }, { max: 320, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat3': [{ max: 20, coef: 2.10 }, { max: 240, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat4': [{ max: 20, coef: 1.70 }, { max: 160, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat5': [{ max: 20, coef: 1.45 }, { max: 110, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat6': [{ max: 20, coef: 1.30 }, { max: 80, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat7': [{ max: 20, coef: 1.20 }, { max: 60, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat8': [{ max: 20, coef: 1.10 }, { max: 40, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'default': [{ max: 20, coef: 2.10 }, { max: 240, coef: 0.90 }, { max: Infinity, coef: 0.75 }]
};

/**
 * Coefficients d'importance pour LOCAUX DES IMMEUBLES COLLECTIFS (appartements)
 */
export const COEFFICIENTS_IMPORTANCE_COLLECTIFS: Record<string, Array<{ max: number; coef: number }>> = {
  'cat1': [{ max: 20, coef: 2.60 }, { max: 350, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat2': [{ max: 20, coef: 2.20 }, { max: 260, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat3': [{ max: 20, coef: 1.90 }, { max: 200, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat4': [{ max: 20, coef: 1.60 }, { max: 140, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat5': [{ max: 20, coef: 1.35 }, { max: 90, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat6': [{ max: 20, coef: 1.25 }, { max: 70, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat7': [{ max: 20, coef: 1.15 }, { max: 50, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'cat8': [{ max: 20, coef: 1.05 }, { max: 30, coef: 0.90 }, { max: Infinity, coef: 0.75 }],
  'default': [{ max: 20, coef: 1.90 }, { max: 200, coef: 0.90 }, { max: Infinity, coef: 0.75 }]
};

/**
 * @deprecated Utilisez COEFFICIENTS_IMPORTANCE_MAISONS ou COEFFICIENTS_IMPORTANCE_COLLECTIFS
 * Conservé pour compatibilité - utilise les coefficients MAISONS par défaut
 */
export const COEFFICIENTS_IMPORTANCE = COEFFICIENTS_IMPORTANCE_MAISONS;

/**
 * Sélectionne le tableau de coefficients approprié selon le type de logement
 */
export function getCoefficientsImportance(propertyType: 'house' | 'apartment' | 'commercial'): Record<string, Array<{ max: number; coef: number }>> {
  return propertyType === 'apartment' ? COEFFICIENTS_IMPORTANCE_COLLECTIFS : COEFFICIENTS_IMPORTANCE_MAISONS;
}

/**
 * Coefficients de pondération pour les dépendances
 * Source: Instruction du 31 décembre 1970
 */
export const COEFFICIENTS_PONDERATION_DEPENDANCES: Record<string, number> = {
  terrasse: 0.60,
  balcon: 0.60,
  cave: 0.40,
  grenier: 0.40,
  parking: 0.60,
  garage_attenant: 0.60,
  garage_isole: 1.00,
  box: 0.60,
  piscine: 1.00,
};

/**
 * Coefficients d'entretien - Article 324 P de l'annexe III au CGI
 */
export const COEFFICIENTS_ENTRETIEN: Record<string, number> = {
  excellent: 1.20,
  bon: 1.10,
  assez_bon: 1.00,
  passable: 0.90,
  mediocre: 0.80,
};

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
};

/**
 * Coefficient de revalorisation cumulé 2025
 * Source: Article 1518 bis CGI - Loi de Finances 2025
 * 
 * ⚠️ ATTENTION : Ce coefficient est le produit cumulé des coefficients annuels depuis 1981
 * Il s'applique APRÈS le coefficient d'actualisation départemental
 * 
 * Formule complète : VLC actualisée = VLC 1970 × Coef.Actualisation(dept) × Coef.Revalorisation(cumulé)
 * 
 * @see src/lib/coefficientsRevalorisationService.ts pour les détails et l'historique complet
 */
export const COEFFICIENT_REVALORISATION_2026 = 3.825;

/**
 * Coefficients d'actualisation par zone (exemples)
 * À compléter selon la zone géographique
 */
export const COEFFICIENTS_ACTUALISATION: Record<string, { min: number; max: number }> = {
  'paris': { min: 1.85, max: 2.23 },
  'lyon': { min: 1.63, max: 2.04 },
  'marseille': { min: 1.45, max: 1.85 },
  'default': { min: 1.50, max: 1.80 },
};

/**
 * Taux de taxe foncière moyens (à personnaliser par commune)
 */
export const DEFAULT_TAX_RATES = {
  municipal: 0.012,      // 1.2% taux moyen communal
  intermunicipal: 0.008, // 0.8% taux moyen intercommunal
};

// ============= FONCTIONS DE CALCUL =============

/**
 * Calcule la surface pondérée selon le coefficient d'importance par catégorie et tranches de surface
 * Formule officielle (IDL 2025 p.24-25, art. 324 O annexe III CGI):
 *
 * ⚠️ Art. 324 O distingue MAISONS INDIVIDUELLES et IMMEUBLES COLLECTIFS.
 * Passer propertyType pour sélectionner la bonne table de coefficients.
 *
 * Exemple catégorie 3, surface 160 m² (maison) :
 * - 20 premiers m² × 2.1 = 42
 * - De 21 à 240 m² (140 m²) × 0.9 = 126
 * - Total surface pondérée: 168 m²
 */
export function calculateSurfacePondereeImportance(
  category: string,
  surface: number,
  propertyType: 'house' | 'apartment' | 'commercial' = 'house'
): { surface_ponderee: number; coefficient_moyen: number } {
  const table = getCoefficientsImportance(propertyType);
  const coeffs = table[category] || table['default'] || COEFFICIENTS_IMPORTANCE['default'];
  
  let surface_ponderee = 0;
  let remaining_surface = surface;
  let prev_max = 0;
  
  for (const tranche of coeffs) {
    const tranche_surface = Math.min(remaining_surface, tranche.max - prev_max);
    if (tranche_surface <= 0) break;
    
    surface_ponderee += tranche_surface * tranche.coef;
    remaining_surface -= tranche_surface;
    prev_max = tranche.max;
  }
  
  // Coefficient moyen pour référence
  const coefficient_moyen = surface > 0 ? surface_ponderee / surface : 1;
  
  return { surface_ponderee, coefficient_moyen };
}

/**
 * @deprecated Utilisez calculateSurfacePondereeImportance à la place
 * Retourne uniquement un coefficient pour compatibilité avec l'ancien code
 */
export function calculateCoefficientImportance(
  category: string,
  surface: number
): number {
  const result = calculateSurfacePondereeImportance(category, surface);
  return result.coefficient_moyen;
}

/**
 * Calcule les équivalences superficielles (confort)
 */
export function calculateEquivalencesSuperficielles(
  property: PropertyData
): { total: number; details: Record<string, number> } {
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
    details['Lavabo et appareils sanitaires'] = EQUIVALENCES_SUPERFICIELLES.par_equipement.lavabo;
    total += EQUIVALENCES_SUPERFICIELLES.par_equipement.lavabo;
  }
  
  if (property.has_wc) {
    const count = property.toilets || 1;
    const value = count * EQUIVALENCES_SUPERFICIELLES.par_equipement.wc;
    details[`WC (${count})`] = value;
    total += value;
  }
  
  // Par pièce chauffée (sauf pièces annexes: entrée, couloir, dégagement, dressing)
  if (property.has_heated_rooms && property.heated_rooms_count) {
    const value = property.heated_rooms_count * EQUIVALENCES_SUPERFICIELLES.par_piece.chauffage;
    details[`Chauffage (${property.heated_rooms_count} pièces)`] = value;
    total += value;
  }
  
  return { total, details };
}

/**
 * Calcule le correctif d'ensemble
 * Formule officielle ADDITIVE (IDL 2025-19-106-2 p.24):
 * Correctif d'ensemble = Coefficient d'entretien + Situation générale + Situation particulière
 * 
 * Exemple document: 1,20 + 0 + 0,05 = 1,25
 */
export function calculateCorrectifEnsemble(
  coefficient_entretien: number,
  situation_generale: number,
  situation_particuliere: number
): number {
  return coefficient_entretien + situation_generale + situation_particuliere;
}

/**
 * Calcule la surface pondérée des dépendances
 */
export function calculateSurfaceDependances(
  annexe_surfaces?: PropertyData['annexe_surfaces']
): { 
  total: number; 
  details: Record<string, { surface: number; coefficient: number; surface_ponderee: number }> 
} {
  const details: Record<string, { surface: number; coefficient: number; surface_ponderee: number }> = {};
  let total = 0;
  
  if (!annexe_surfaces) return { total: 0, details: {} };
  
  // Terrasses
  if (annexe_surfaces.terrasses) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.terrasse;
    const surface_ponderee = annexe_surfaces.terrasses * coef;
    details['Terrasses'] = { 
      surface: annexe_surfaces.terrasses, 
      coefficient: coef, 
      surface_ponderee 
    };
    total += surface_ponderee;
  }
  
  // Balcons
  if (annexe_surfaces.balcons) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.balcon;
    const surface_ponderee = annexe_surfaces.balcons * coef;
    details['Balcons'] = { 
      surface: annexe_surfaces.balcons, 
      coefficient: coef, 
      surface_ponderee 
    };
    total += surface_ponderee;
  }
  
  // Caves
  if (annexe_surfaces.caves) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.cave;
    const surface_ponderee = annexe_surfaces.caves * coef;
    details['Caves'] = { 
      surface: annexe_surfaces.caves, 
      coefficient: coef, 
      surface_ponderee 
    };
    total += surface_ponderee;
  }
  
  // Greniers
  if (annexe_surfaces.greniers) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.grenier;
    const surface_ponderee = annexe_surfaces.greniers * coef;
    details['Greniers'] = { 
      surface: annexe_surfaces.greniers, 
      coefficient: coef, 
      surface_ponderee 
    };
    total += surface_ponderee;
  }
  
  // Parkings
  if (annexe_surfaces.parkings) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.parking;
    const surface_ponderee = annexe_surfaces.parkings * coef;
    details['Parkings'] = { 
      surface: annexe_surfaces.parkings, 
      coefficient: coef, 
      surface_ponderee 
    };
    total += surface_ponderee;
  }
  
  // Garages attenants
  if (annexe_surfaces.garages_attenant) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.garage_attenant;
    const surface_ponderee = annexe_surfaces.garages_attenant * coef;
    details['Garages attenants'] = { 
      surface: annexe_surfaces.garages_attenant, 
      coefficient: coef, 
      surface_ponderee 
    };
    total += surface_ponderee;
  }
  
  // Boxes
  if (annexe_surfaces.boxes) {
    const coef = COEFFICIENTS_PONDERATION_DEPENDANCES.box;
    const surface_ponderee = annexe_surfaces.boxes * coef;
    details['Boxes'] = { 
      surface: annexe_surfaces.boxes, 
      coefficient: coef, 
      surface_ponderee 
    };
    total += surface_ponderee;
  }
  
  // Note: Les garages isolés et piscines sont évalués distinctement
  
  return { total, details };
}

/**
 * Calcule la VLC selon la méthode 1970 officielle
 * 
 * Formule complète (IDL 2025-19-106-2 p.24-25):
 * 1. Surface pondérée partie principale = Calcul par tranches avec coef. d'importance
 * 2. Surface pondérée brute = Partie principale + Dépendances pondérées
 * 3. Surface pondérée nette = Surface brute × Correctif d'ensemble (ADDITIF)
 * 4. Surface pondérée totale = Surface nette + Équivalences superficielles
 * 5. VLC 1970 = Surface pondérée totale × Tarif au m²
 * 6. VLC actualisée = VLC 1970 × Coef. actualisation zone × Coef. revalorisation
 */
export function calculateVLC1970(
  property: PropertyData,
  options: {
    category?: string;
    tarif_m2?: number;
    coefficient_actualisation?: number;
  } = {}
): VLC1970Result {
  
  // 1. Surface pondérée de la partie principale (selon catégorie et tranches de surface)
  // Art. 324 O CGI : les coefficients diffèrent selon maison individuelle ou immeuble collectif
  const category = options.category || 'cat4';
  const importanceResult = calculateSurfacePondereeImportance(
    category, property.living_area, property.property_type
  );
  const surface_principale_ponderee = importanceResult.surface_ponderee;
  const coefficient_importance = importanceResult.coefficient_moyen;

  // 2. Surface pondérée des dépendances
  const dependances = calculateSurfaceDependances(property.annexe_surfaces);
  const surface_dependances_ponderee = dependances.total;

  // 3. Correctif d'ensemble (formule ADDITIVE)
  // Fallback 1.00 (assez_bon) si valeur non reconnue — évite NaN
  const coefficient_entretien = COEFFICIENTS_ENTRETIEN[property.etat_entretien || 'assez_bon'] ?? 1.00;
  const situation_generale = property.situation_generale || 0;
  const situation_particuliere = property.situation_particuliere || 0;
  const correctif_ensemble = calculateCorrectifEnsemble(
    coefficient_entretien,
    situation_generale,
    situation_particuliere
  );
  
  // 5. Équivalences superficielles
  const equivalences = calculateEquivalencesSuperficielles(property);
  
  // 6. Surface pondérée totale
  const surface_ponderee_nette = (surface_principale_ponderee + surface_dependances_ponderee) * correctif_ensemble;
  const surface_ponderee_totale = surface_ponderee_nette + equivalences.total;
  
  // 7. Tarif au m²
  const tarif_m2 = options.tarif_m2 || TARIFS_1970[category] || TARIFS_1970['default'];
  
  // 8. VLC 1970
  const vlc_1970 = surface_ponderee_totale * tarif_m2;
  
  // 9. VLC actualisée
  const coefficient_actualisation = options.coefficient_actualisation || 
    (COEFFICIENTS_ACTUALISATION['default'].min + COEFFICIENTS_ACTUALISATION['default'].max) / 2;
  const coefficient_revalorisation = COEFFICIENT_REVALORISATION_2026;
  const vlc_actualisee = vlc_1970 * coefficient_actualisation * coefficient_revalorisation;
  
  // 10. Taxe foncière estimée
  const taux_taxe_communale = DEFAULT_TAX_RATES.municipal;
  const taux_taxe_intercommunale = DEFAULT_TAX_RATES.intermunicipal;
  const taxe_fonciere_estimee = vlc_actualisee * (taux_taxe_communale + taux_taxe_intercommunale);
  
  return {
    // Surfaces
    surface_principale_reelle: property.living_area,
    surface_principale_ponderee,
    surface_dependances_ponderee,
    equivalences_superficielles: equivalences.total,
    surface_ponderee_totale,
    
    // Coefficients
    coefficient_importance,
    coefficient_entretien,
    coefficient_situation_generale: situation_generale,
    coefficient_situation_particuliere: situation_particuliere,
    correctif_ensemble,
    coefficient_ponderation_dependances: 1.0, // Pour compatibilité
    
    // Valeurs locatives
    tarif_m2,
    vlc_1970,
    coefficient_actualisation,
    coefficient_revalorisation,
    vlc_actualisee,
    
    // Taxe
    taux_taxe_communale,
    taux_taxe_intercommunale,
    taxe_fonciere_estimee,
    
    // Détails
    details_equivalences: equivalences.details,
    details_dependances: dependances.details,
  };
}

/**
 * Calcule la VLC moderne basée sur le marché
 */
export function calculateModernVLC(
  property: PropertyData,
  options: {
    averageRentalPrice?: number;
    dpeRating?: string;
    socioEconomicScore?: number;
  } = {}
): ModernVLCResult {
  
  const DPE_COEFFICIENTS: Record<string, number> = {
    'A': 1.2,
    'B': 1.1,
    'C': 1.0,
    'D': 0.95,
    'E': 0.9,
    'F': 0.8,
    'G': 0.7
  };
  
  // Prix de location moyen (à récupérer via DVF/API externe)
  const avgRentalPrice = options.averageRentalPrice || estimateRentalPrice(property.postal_code);
  
  // VLC de base = loyer annuel
  let estimatedVLC = property.living_area * avgRentalPrice * 12;
  
  // Ajustement DPE
  const dpeRating = options.dpeRating || 'D';
  const dpeCoeff = DPE_COEFFICIENTS[dpeRating] || 1.0;
  estimatedVLC *= dpeCoeff;
  
  // Ajustement socio-économique
  const socioScore = options.socioEconomicScore || 50;
  const socioCoeff = Math.max(0.5, Math.min(1.5, socioScore / 50));
  estimatedVLC *= socioCoeff;
  
  // Taxe estimée (2% en moyenne)
  const estimatedTax = estimatedVLC * 0.02;
  
  return {
    average_rental_price: avgRentalPrice,
    dpe_rating: dpeRating,
    dpe_coefficient: dpeCoeff,
    socio_coefficient: socioCoeff,
    estimated_vlc: estimatedVLC,
    estimated_tax: estimatedTax
  };
}

/**
 * Compare les deux méthodes de calcul
 */
export function compareVLC(vlc1970: VLC1970Result, vlcModern: ModernVLCResult): ComparisonResult {
  const overpaymentAmount = Math.max(0, vlc1970.taxe_fonciere_estimee - vlcModern.estimated_tax);
  const overpaymentPercentage = vlc1970.taxe_fonciere_estimee > 0 
    ? (overpaymentAmount / vlc1970.taxe_fonciere_estimee) * 100 
    : 0;
  
  const contestProbability = calculateContestProbability(overpaymentPercentage);
  
  return {
    vlc_1970: vlc1970.vlc_actualisee,
    vlc_modern: vlcModern.estimated_vlc,
    overpayment_amount: overpaymentAmount,
    overpayment_percentage: overpaymentPercentage,
    contest_probability: contestProbability,
    contest_recommended: overpaymentPercentage > 10
  };
}

/**
 * Calcule la probabilité de succès d'une contestation
 */
export function calculateContestProbability(overpaymentPercentage: number): number {
  if (overpaymentPercentage < 5) return 10;
  if (overpaymentPercentage < 10) return 40;
  if (overpaymentPercentage < 20) return 70;
  if (overpaymentPercentage < 30) return 85;
  return 95;
}

// ============= FONCTIONS UTILITAIRES =============

/**
 * Estime le prix de location moyen par département
 * Version simplifiée - sera remplacée par API DVF/SeLoger
 */
function estimateRentalPrice(postalCode: string): number {
  const priceMap: Record<string, number> = {
    '75': 25, // Paris
    '92': 22, // Hauts-de-Seine
    '93': 16, // Seine-Saint-Denis
    '94': 17, // Val-de-Marne
    '69': 15, // Lyon
    '13': 14, // Marseille
    '06': 18, // Alpes-Maritimes
    '33': 13, // Gironde
    '31': 12, // Haute-Garonne
    '41': 8,  // Loir-et-Cher
  };
  
  const department = postalCode.substring(0, 2);
  return priceMap[department] || 10; // Prix par défaut
}
