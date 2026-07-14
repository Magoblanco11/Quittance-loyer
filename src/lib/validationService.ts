/**
 * Service de validation des données utilisateur contre les données officielles
 * Source : Document IDL 2025-19-106-2 via Landing AI
 */

import {
  COEFFICIENTS_ENTRETIEN,
  COEFFICIENTS_SITUATION_GENERALE,
  COEFFICIENTS_SITUATION_PARTICULIERE,
  PONDERATIONS,
  EQUIVALENCES_SUPERFICIELLES,
  COEFFICIENTS_IMPORTANCE_TRANCHES,
  FORMULES,
  REGLES_PLANCHONNEMENT,
  calculateOfficialCorrectifEnsemble,
  type OfficialDataItem,
} from './officialReferenceData';

export type ValidationStatus = 'valid' | 'warning' | 'invalid' | 'loading' | 'unknown';

export interface ValidationResult {
  status: ValidationStatus;
  isValid: boolean;
  userValue: number | string;
  officialValue?: number | string;
  sourceElement?: number;
  sourceDescription?: string;
  suggestion?: string;
  confidence: 'high' | 'medium' | 'low';
}

// Cache local pour éviter les recalculs
const validationCache = new Map<string, ValidationResult>();

/**
 * Génère une clé de cache unique
 */
function getCacheKey(type: string, value: unknown, context?: Record<string, unknown>): string {
  return `${type}:${JSON.stringify(value)}:${JSON.stringify(context || {})}`;
}

/**
 * Valide un coefficient d'entretien
 */
export function validateCoefficientEntretien(userKey: string): ValidationResult {
  const cacheKey = getCacheKey('entretien', userKey);
  if (validationCache.has(cacheKey)) {
    return validationCache.get(cacheKey)!;
  }

  const official = COEFFICIENTS_ENTRETIEN[userKey];
  
  if (!official) {
    const result: ValidationResult = {
      status: 'invalid',
      isValid: false,
      userValue: userKey,
      suggestion: `Valeur "${userKey}" non reconnue. Valeurs acceptées: ${Object.keys(COEFFICIENTS_ENTRETIEN).join(', ')}`,
      confidence: 'high',
    };
    validationCache.set(cacheKey, result);
    return result;
  }

  const result: ValidationResult = {
    status: 'valid',
    isValid: true,
    userValue: userKey,
    officialValue: official.value,
    sourceElement: official.element,
    sourceDescription: official.description,
    confidence: 'high',
  };
  validationCache.set(cacheKey, result);
  return result;
}

/**
 * Valide un coefficient de situation générale
 */
export function validateCoefficientSituationGenerale(userKey: string): ValidationResult {
  const cacheKey = getCacheKey('situation_generale', userKey);
  if (validationCache.has(cacheKey)) {
    return validationCache.get(cacheKey)!;
  }

  const official = COEFFICIENTS_SITUATION_GENERALE[userKey];
  
  if (!official) {
    const result: ValidationResult = {
      status: 'invalid',
      isValid: false,
      userValue: userKey,
      suggestion: `Valeur "${userKey}" non reconnue. Valeurs acceptées: ${Object.keys(COEFFICIENTS_SITUATION_GENERALE).join(', ')}`,
      confidence: 'high',
    };
    validationCache.set(cacheKey, result);
    return result;
  }

  const result: ValidationResult = {
    status: 'valid',
    isValid: true,
    userValue: userKey,
    officialValue: official.value,
    sourceElement: official.element,
    sourceDescription: official.description,
    confidence: 'high',
  };
  validationCache.set(cacheKey, result);
  return result;
}

/**
 * Valide un coefficient de situation particulière
 */
export function validateCoefficientSituationParticuliere(userKey: string): ValidationResult {
  const cacheKey = getCacheKey('situation_particuliere', userKey);
  if (validationCache.has(cacheKey)) {
    return validationCache.get(cacheKey)!;
  }

  const official = COEFFICIENTS_SITUATION_PARTICULIERE[userKey];
  
  if (!official) {
    const result: ValidationResult = {
      status: 'invalid',
      isValid: false,
      userValue: userKey,
      suggestion: `Valeur "${userKey}" non reconnue. Valeurs acceptées: ${Object.keys(COEFFICIENTS_SITUATION_PARTICULIERE).join(', ')}`,
      confidence: 'high',
    };
    validationCache.set(cacheKey, result);
    return result;
  }

  const result: ValidationResult = {
    status: 'valid',
    isValid: true,
    userValue: userKey,
    officialValue: official.value,
    sourceElement: official.element,
    sourceDescription: official.description,
    confidence: 'high',
  };
  validationCache.set(cacheKey, result);
  return result;
}

/**
 * Valide une pondération de surface
 */
export function validatePonderation(type: 'P1' | 'P2' | 'P3' | 'P4_1' | 'P4_2', userValue: number): ValidationResult {
  const cacheKey = getCacheKey('ponderation', { type, userValue });
  if (validationCache.has(cacheKey)) {
    return validationCache.get(cacheKey)!;
  }

  const official = PONDERATIONS[type];
  
  if (!official) {
    const result: ValidationResult = {
      status: 'invalid',
      isValid: false,
      userValue,
      suggestion: `Type de pondération "${type}" non reconnu`,
      confidence: 'high',
    };
    validationCache.set(cacheKey, result);
    return result;
  }

  const isValid = Math.abs(userValue - official.value) < 0.001;
  
  const result: ValidationResult = {
    status: isValid ? 'valid' : 'invalid',
    isValid,
    userValue,
    officialValue: official.value,
    sourceElement: official.element,
    sourceDescription: official.description,
    suggestion: isValid ? undefined : `La valeur officielle est ${official.value}`,
    confidence: 'high',
  };
  validationCache.set(cacheKey, result);
  return result;
}

/**
 * Valide une équivalence superficielle
 */
export function validateEquivalenceSuperficielle(equipement: string, userValue: number): ValidationResult {
  const cacheKey = getCacheKey('equivalence', { equipement, userValue });
  if (validationCache.has(cacheKey)) {
    return validationCache.get(cacheKey)!;
  }

  const official = EQUIVALENCES_SUPERFICIELLES[equipement];
  
  if (!official) {
    const result: ValidationResult = {
      status: 'warning',
      isValid: true,
      userValue,
      suggestion: `Équipement "${equipement}" non trouvé dans les références officielles`,
      confidence: 'low',
    };
    validationCache.set(cacheKey, result);
    return result;
  }

  const isValid = Math.abs(userValue - official.value) < 0.001;
  
  const result: ValidationResult = {
    status: isValid ? 'valid' : 'invalid',
    isValid,
    userValue,
    officialValue: official.value,
    sourceElement: official.element,
    sourceDescription: official.description,
    suggestion: isValid ? undefined : `La valeur officielle est ${official.value} m²`,
    confidence: 'high',
  };
  validationCache.set(cacheKey, result);
  return result;
}

/**
 * Valide le calcul du correctif d'ensemble (formule ADDITIVE)
 */
export function validateCorrectifEnsemble(
  entretienKey: string,
  situationGeneraleKey: string,
  situationParticuliereKey: string,
  userResult: number
): ValidationResult {
  const cacheKey = getCacheKey('correctif_ensemble', { entretienKey, situationGeneraleKey, situationParticuliereKey, userResult });
  if (validationCache.has(cacheKey)) {
    return validationCache.get(cacheKey)!;
  }

  const official = calculateOfficialCorrectifEnsemble(entretienKey, situationGeneraleKey, situationParticuliereKey);
  
  if (!official.isValid) {
    const result: ValidationResult = {
      status: 'invalid',
      isValid: false,
      userValue: userResult,
      suggestion: official.details,
      confidence: 'high',
    };
    validationCache.set(cacheKey, result);
    return result;
  }

  const isValid = Math.abs(userResult - official.result) < 0.01;
  
  const result: ValidationResult = {
    status: isValid ? 'valid' : 'invalid',
    isValid,
    userValue: userResult,
    officialValue: official.result,
    sourceElement: FORMULES.correctif_ensemble.element,
    sourceDescription: `${FORMULES.correctif_ensemble.description}. ${official.details}`,
    suggestion: isValid ? undefined : `Résultat attendu: ${official.result} (formule ADDITIVE, pas multiplicative!)`,
    confidence: 'high',
  };
  validationCache.set(cacheKey, result);
  return result;
}

/**
 * Valide les coefficients d'importance par tranches
 */
export function validateCoefficientImportanceTranches(
  category: number,
  surface: number,
  userResult: number
): ValidationResult {
  const cacheKey = getCacheKey('importance_tranches', { category, surface, userResult });
  if (validationCache.has(cacheKey)) {
    return validationCache.get(cacheKey)!;
  }

  const tranches = COEFFICIENTS_IMPORTANCE_TRANCHES[category];
  
  if (!tranches) {
    const result: ValidationResult = {
      status: 'warning',
      isValid: true,
      userValue: userResult,
      suggestion: `Catégorie ${category} non trouvée dans les références. Catégories valides: 1-8`,
      confidence: 'low',
    };
    validationCache.set(cacheKey, result);
    return result;
  }

  // Calcul officiel par tranches
  let officialResult = 0;
  let remainingSurface = surface;
  
  for (const tranche of tranches) {
    if (remainingSurface <= 0) break;
    
    const trancheSize = tranche.maxM2 - tranche.minM2;
    const surfaceInTranche = Math.min(remainingSurface, trancheSize);
    officialResult += surfaceInTranche * tranche.coefficient;
    remainingSurface -= surfaceInTranche;
  }

  const isValid = Math.abs(userResult - officialResult) < 0.1;
  
  const result: ValidationResult = {
    status: isValid ? 'valid' : 'invalid',
    isValid,
    userValue: userResult,
    officialValue: Math.round(officialResult * 100) / 100,
    sourceElement: tranches[0]?.element,
    sourceDescription: `Calcul par tranches pour catégorie ${category}`,
    suggestion: isValid ? undefined : `Surface pondérée attendue: ${officialResult.toFixed(2)} m²`,
    confidence: 'high',
  };
  validationCache.set(cacheKey, result);
  return result;
}

/**
 * Valide les règles de planchonnement
 */
export function validatePlanchonnement(
  rvl: number,
  vlc1970Actualisee: number
): ValidationResult {
  const ratio = rvl / vlc1970Actualisee;
  const plancher = REGLES_PLANCHONNEMENT.plancher;
  const plafond = REGLES_PLANCHONNEMENT.plafond;
  
  let status: ValidationStatus = 'valid';
  let suggestion: string | undefined;
  
  if (ratio < plancher.seuil!) {
    status = 'warning';
    suggestion = `La RVL (${rvl.toFixed(2)}€) est inférieure à 50% de la VLC 1970 actualisée. Le plancher de ${(vlc1970Actualisee * 0.5).toFixed(2)}€ sera appliqué.`;
  } else if (ratio > plafond.seuil!) {
    status = 'warning';
    suggestion = `La RVL (${rvl.toFixed(2)}€) dépasse 150% de la VLC 1970 actualisée. Le plafond de ${(vlc1970Actualisee * 1.5).toFixed(2)}€ sera appliqué.`;
  }

  return {
    status,
    isValid: status === 'valid',
    userValue: rvl,
    officialValue: status === 'valid' ? rvl : (ratio < 0.5 ? vlc1970Actualisee * 0.5 : vlc1970Actualisee * 1.5),
    sourceElement: plancher.element,
    sourceDescription: `${plancher.description} | ${plafond.description}`,
    suggestion,
    confidence: 'high',
  };
}

/**
 * Récupère toutes les valeurs officielles pour un type de donnée
 */
export function getOfficialValues(dataType: 'entretien' | 'situation_generale' | 'situation_particuliere' | 'ponderations' | 'equivalences'): Record<string, OfficialDataItem> {
  switch (dataType) {
    case 'entretien':
      return COEFFICIENTS_ENTRETIEN;
    case 'situation_generale':
      return COEFFICIENTS_SITUATION_GENERALE;
    case 'situation_particuliere':
      return COEFFICIENTS_SITUATION_PARTICULIERE;
    case 'ponderations':
      return PONDERATIONS;
    case 'equivalences':
      return EQUIVALENCES_SUPERFICIELLES;
    default:
      return {};
  }
}

/**
 * Efface le cache de validation
 */
export function clearValidationCache(): void {
  validationCache.clear();
}
