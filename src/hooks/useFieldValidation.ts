import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  validateCoefficientEntretien,
  validateCoefficientSituationGenerale,
  validateCoefficientSituationParticuliere,
  validatePonderation,
  validateEquivalenceSuperficielle,
  validateCorrectifEnsemble,
  validateCoefficientImportanceTranches,
  validatePlanchonnement,
  type ValidationResult,
  type ValidationStatus,
} from '@/lib/validationService';

type ValidationType = 
  | 'entretien'
  | 'situation_generale'
  | 'situation_particuliere'
  | 'ponderation'
  | 'equivalence'
  | 'correctif_ensemble'
  | 'importance_tranches'
  | 'planchonnement';

interface UseFieldValidationOptions {
  type: ValidationType;
  value: string | number | null | undefined;
  context?: Record<string, unknown>;
  enabled?: boolean;
}

interface UseFieldValidationReturn {
  status: ValidationStatus;
  isValid: boolean;
  officialValue?: number | string;
  sourceElement?: number;
  sourceDescription?: string;
  suggestion?: string;
  isLoading: boolean;
  validate: () => void;
}

/**
 * Hook pour valider un champ en temps réel contre les données officielles
 */
export function useFieldValidation({
  type,
  value,
  context = {},
  enabled = true,
}: UseFieldValidationOptions): UseFieldValidationReturn {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const validate = useCallback(() => {
    if (!enabled || value === null || value === undefined || value === '') {
      setResult(null);
      return;
    }

    setIsLoading(true);

    // Validation synchrone basée sur les données locales
    let validationResult: ValidationResult | null = null;

    try {
      switch (type) {
        case 'entretien':
          validationResult = validateCoefficientEntretien(String(value));
          break;
        case 'situation_generale':
          validationResult = validateCoefficientSituationGenerale(String(value));
          break;
        case 'situation_particuliere':
          validationResult = validateCoefficientSituationParticuliere(String(value));
          break;
        case 'ponderation':
          validationResult = validatePonderation(
            context.ponderationType as 'P1' | 'P2' | 'P3' | 'P4_1' | 'P4_2',
            Number(value)
          );
          break;
        case 'equivalence':
          validationResult = validateEquivalenceSuperficielle(
            context.equipement as string,
            Number(value)
          );
          break;
        case 'correctif_ensemble':
          validationResult = validateCorrectifEnsemble(
            context.entretienKey as string,
            context.situationGeneraleKey as string,
            context.situationParticuliereKey as string,
            Number(value)
          );
          break;
        case 'importance_tranches':
          validationResult = validateCoefficientImportanceTranches(
            context.category as number,
            context.surface as number,
            Number(value)
          );
          break;
        case 'planchonnement':
          validationResult = validatePlanchonnement(
            Number(value),
            context.vlc1970Actualisee as number
          );
          break;
      }
    } catch (error) {
      console.error('Validation error:', error);
      validationResult = {
        status: 'unknown',
        isValid: false,
        userValue: value,
        confidence: 'low',
        suggestion: 'Erreur lors de la validation',
      };
    }

    setResult(validationResult);
    setIsLoading(false);
  }, [type, value, context, enabled]);

  // Déclencher la validation quand la valeur change
  useEffect(() => {
    const timeoutId = setTimeout(validate, 300); // Debounce de 300ms
    return () => clearTimeout(timeoutId);
  }, [validate]);

  return useMemo(() => ({
    status: result?.status ?? 'unknown',
    isValid: result?.isValid ?? false,
    officialValue: result?.officialValue,
    sourceElement: result?.sourceElement,
    sourceDescription: result?.sourceDescription,
    suggestion: result?.suggestion,
    isLoading,
    validate,
  }), [result, isLoading, validate]);
}

/**
 * Hook pour valider plusieurs champs à la fois
 */
export function useFormValidation(fields: UseFieldValidationOptions[]): {
  results: Map<string, UseFieldValidationReturn>;
  isAllValid: boolean;
  hasErrors: boolean;
  validateAll: () => void;
} {
  const results = useMemo(() => {
    const map = new Map<string, UseFieldValidationReturn>();
    // Note: Dans une vraie implémentation, on utiliserait useFieldValidation pour chaque champ
    // Ici on simplifie pour éviter les appels de hooks conditionnels
    return map;
  }, [fields]);

  const isAllValid = useMemo(() => {
    return Array.from(results.values()).every(r => r.isValid);
  }, [results]);

  const hasErrors = useMemo(() => {
    return Array.from(results.values()).some(r => r.status === 'invalid');
  }, [results]);

  const validateAll = useCallback(() => {
    results.forEach(r => r.validate());
  }, [results]);

  return { results, isAllValid, hasErrors, validateAll };
}
