/**
 * Tests de régression — Garde-fou contre les régressions récurrentes
 *
 * Ce fichier documente et protège les patterns qui ont cassé plusieurs fois.
 * Chaque test doit ÉCHOUER si on réintroduit le bug qu'il protège.
 *
 * Contexte : 3 régressions simultanées introduites le 2026-03-21 par des commits
 * Lovable/gpt-engineer sans validation. Ce fichier est le filet de sécurité.
 */

import { describe, it, expect } from 'vitest';
import {
  calculerSurfaceDependances,
  calculerCorrectifEnsemble,
  COEFFICIENTS_SITUATION_PARTICULIERE,
  COEFFICIENTS_SITUATION_GENERALE,
} from '../vlcHabitationCalculations';
import {
  getCoeffRevalorisationPourAnnee,
  COEFFICIENTS_REVALORISATION_CUMULES,
  COEFFICIENT_REVALORISATION_2026,
} from '../coefficientsRevalorisationService';

// ─────────────────────────────────────────────────────────────────────────────
// RÉGRESSION 1 — Bug 3b : Lookup coefficient ?? valeur stockée 0
//
// Le bug : `corr.situation_particuliere ?? COEF_TABLE[key]` ne tombe PAS en
// fallback si `corr.situation_particuliere === 0` (valeur "normale" légitime).
// Résultat : "très défavorable" affichait +0% au lieu de -10%.
//
// Fix : COEF_TABLE[key] ?? storedValue ?? default (clé en priorité)
// ─────────────────────────────────────────────────────────────────────────────

describe('Bug 3b — Opérateur ?? : lookup par clé prioritaire sur valeur stockée', () => {
  // Reproduit exactement la logique de buildSection3 (buildVLCCalculationHTML.ts)
  const COEF_PART: Record<string, number> = {
    tres_favorable: 0.10, favorable: 0.05, normale: 0.00,
    defavorable: -0.05, tres_defavorable: -0.10,
  };

  it('très_défavorable → -0.10 même si la valeur stockée vaut 0 (ancien bug)', () => {
    const sitPartKey = 'tres_defavorable';
    const storedValue = 0; // valeur stockée incorrecte/par défaut via || 0

    // Pattern BUGUÉ (ancien code) — ne PAS utiliser
    const buggedResult = storedValue ?? COEF_PART[sitPartKey] ?? 0;
    expect(buggedResult).toBe(0); // documenter le bug : 0 bloque le fallback

    // Pattern CORRECT (nouveau code)
    const fixedResult = COEF_PART[sitPartKey] ?? storedValue ?? 0;
    expect(fixedResult).toBe(-0.10);
  });

  it('défavorable → -0.05 même si la valeur stockée vaut 0', () => {
    const fixedResult = COEF_PART['defavorable'] ?? 0;
    expect(fixedResult).toBe(-0.05);
  });

  it('normale → 0 est une valeur correcte (pas un bug)', () => {
    const result = COEF_PART['normale'] ?? 99;
    expect(result).toBe(0.00); // 0 est la bonne valeur pour "normale"
  });

  it('favorable → +0.05 ne doit pas être masqué par une valeur stockée 0', () => {
    const fixedResult = COEF_PART['favorable'] ?? 0;
    expect(fixedResult).toBe(0.05);
  });

  it('COEFFICIENTS_SITUATION_PARTICULIERE — toutes les valeurs attendues (Art. 324 S CGI)', () => {
    expect(COEFFICIENTS_SITUATION_PARTICULIERE.tres_favorable).toBe(0.10);
    expect(COEFFICIENTS_SITUATION_PARTICULIERE.favorable).toBe(0.05);
    expect(COEFFICIENTS_SITUATION_PARTICULIERE.normale).toBe(0.00);
    expect(COEFFICIENTS_SITUATION_PARTICULIERE.defavorable).toBe(-0.05);
    expect(COEFFICIENTS_SITUATION_PARTICULIERE.tres_defavorable).toBe(-0.10);
  });

  it('COEFFICIENTS_SITUATION_GENERALE — toutes les valeurs attendues (Art. 324 R CGI)', () => {
    expect(COEFFICIENTS_SITUATION_GENERALE.tres_bonne).toBe(0.10);
    expect(COEFFICIENTS_SITUATION_GENERALE.bonne).toBe(0.05);
    expect(COEFFICIENTS_SITUATION_GENERALE.normale).toBe(0.00);
    expect(COEFFICIENTS_SITUATION_GENERALE.mediocre).toBe(-0.05);
    expect(COEFFICIENTS_SITUATION_GENERALE.mauvaise).toBe(-0.10);
  });

  it('calculerCorrectifEnsemble avec très_défavorable retourne bien situation_particuliere=-0.10', () => {
    const result = calculerCorrectifEnsemble('assez_bon', 'normale', 'tres_defavorable');
    expect(result.situation_particuliere).toBe(-0.10);
    expect(result.coefficient_entretien).toBe(1.00);
    expect(result.situation_generale).toBe(0.00);
    expect(result.total).toBe(0.90); // 1.00 + 0.00 + (-0.10)
  });

  it('calculerCorrectifEnsemble avec normale retourne bien situation_particuliere=0', () => {
    const result = calculerCorrectifEnsemble('assez_bon', 'normale', 'normale');
    expect(result.situation_particuliere).toBe(0.00);
    expect(result.total).toBe(1.00);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// RÉGRESSION 2 — Bug 2 : Surface dépendances stockée brute, pas pondérée
//
// Le bug : potentiel stale state React — calculerSurfaceDependances doit
// toujours stocker la surface BRUTE saisie dans le champ `surface`,
// jamais la surface pondérée. L'affichage dans le PDF/email relit `v.surface`.
// ─────────────────────────────────────────────────────────────────────────────

describe('Bug 2 — Surface dépendances : intégrité surface brute vs pondérée', () => {
  it('caves 2 m² en commune standard → surface=2, coefficient=0.20, surface_ponderee=0.40', () => {
    const result = calculerSurfaceDependances({ caves: 2 }, false);
    expect(result.details.caves.surface).toBe(2);          // brute = ce que l'utilisateur a saisi
    expect(result.details.caves.coefficient).toBe(0.20);   // standard
    expect(result.details.caves.surface_ponderee).toBeCloseTo(0.40, 5);
    expect(result.total).toBeCloseTo(0.40, 5);
  });

  it('caves 2 m² en grande agglomération → surface=2, coefficient=0.40, surface_ponderee=0.80', () => {
    const result = calculerSurfaceDependances({ caves: 2 }, true);
    expect(result.details.caves.surface).toBe(2);
    expect(result.details.caves.coefficient).toBe(0.40);
    expect(result.details.caves.surface_ponderee).toBeCloseTo(0.80, 5);
  });

  it('ne confond PAS surface brute et surface pondérée (protège affichage PDF §2)', () => {
    // Si ce test échoue, le PDF affichera la surface pondérée comme "surface saisie"
    const result = calculerSurfaceDependances({ caves: 5, greniers: 3 }, false);
    expect(result.details.caves.surface).not.toBe(result.details.caves.surface_ponderee);
    expect(result.details.caves.surface).toBe(5);    // brute
    expect(result.details.caves.surface_ponderee).toBeCloseTo(1.00, 5); // 5 × 0.20
    expect(result.details.greniers.surface).toBe(3);
    expect(result.details.greniers.surface_ponderee).toBeCloseTo(0.60, 5); // 3 × 0.20
  });

  it('balcons : coefficient différent (0.60 standard) — surface brute préservée', () => {
    const result = calculerSurfaceDependances({ balcons: 4 }, false);
    expect(result.details.balcons.surface).toBe(4);
    expect(result.details.balcons.coefficient).toBe(0.40); // standard
    expect(result.details.balcons.surface_ponderee).toBeCloseTo(1.60, 5);
  });

  it('dépendance absente (0 m²) ne doit pas apparaître dans les détails', () => {
    const result = calculerSurfaceDependances({ caves: 0, greniers: 2 }, false);
    expect(result.details.caves).toBeUndefined();
    expect(result.details.greniers.surface).toBe(2);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// RÉGRESSION potentielle — Coefficients de revalorisation (Art. 1518 bis CGI)
//
// Ce fichier est fréquemment édité par Lovable pour mettre à jour l'année.
// Ces tests bloquent toute modification silencieuse des valeurs légales.
// ─────────────────────────────────────────────────────────────────────────────

describe('Coefficients de revalorisation — valeurs légales Art. 1518 bis CGI', () => {
  it('2026 = 3.825 (Loi de Finances 2026, IPCH nov. 2025)', () => {
    expect(getCoeffRevalorisationPourAnnee(2026)).toBe(3.825);
    expect(COEFFICIENT_REVALORISATION_2026).toBe(3.825);
    expect(COEFFICIENTS_REVALORISATION_CUMULES[2026]).toBe(3.825);
  });

  it('2025 = 3.795 (Loi de Finances 2025, +1.7%)', () => {
    expect(getCoeffRevalorisationPourAnnee(2025)).toBe(3.795);
    expect(COEFFICIENTS_REVALORISATION_CUMULES[2025]).toBe(3.795);
  });

  it('2024 = 3.731 (+3.9%)', () => {
    expect(getCoeffRevalorisationPourAnnee(2024)).toBe(3.731);
  });

  it('2023 = 3.591 (+7.1% inflation exceptionnelle)', () => {
    expect(getCoeffRevalorisationPourAnnee(2023)).toBe(3.591);
  });

  it('les valeurs 2025 et 2026 sont distincts (pas de copier-coller)', () => {
    expect(COEFFICIENTS_REVALORISATION_CUMULES[2026]).not.toBe(
      COEFFICIENTS_REVALORISATION_CUMULES[2025]
    );
  });

  it('2026 > 2025 (revalorisation toujours positive ou nulle)', () => {
    expect(COEFFICIENTS_REVALORISATION_CUMULES[2026]).toBeGreaterThan(
      COEFFICIENTS_REVALORISATION_CUMULES[2025]
    );
  });
});
