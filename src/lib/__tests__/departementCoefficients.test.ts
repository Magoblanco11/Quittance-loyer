/**
 * TESTS — Codification départementale des coefficients de dépendances
 *
 * Département 91 (Essonne) : codification officielle communiquée par le SIP
 * (échange direct, 2026). Les overrides départementaux priment sur les tables
 * BOFiP (standard / grandes villes) — voir departementCoefficientsService.ts.
 */
import { describe, it, expect } from 'vitest';
import {
  getCoeffsDependances,
  getCoeffsDependancesIsolees,
  calculerSurfaceDependances,
  calculerDependancesIsolees,
  calculerVLCHabitation,
  COEFFICIENTS_DEPENDANCES_STANDARD,
  COEFFICIENTS_DEPENDANCES_GRANDES_VILLES,
  COEFFICIENTS_DEPENDANCES_ISOLEES,
  type HabitationPropertyData,
} from '../vlcHabitationCalculations';
import {
  getDepartementDependancesOverride,
  hasDepartementDependancesOverride,
} from '../departementCoefficientsService';

describe('getDepartementDependancesOverride', () => {
  it('retourne la codification du 91 (Essonne)', () => {
    const override = getDepartementDependancesOverride('91');
    expect(override).toBeDefined();
    expect(override?.libelle).toBe('Essonne');
    expect(hasDepartementDependancesOverride('91')).toBe(true);
  });

  it('retourne undefined pour un département sans codification, vide ou null', () => {
    expect(getDepartementDependancesOverride('75')).toBeUndefined();
    expect(getDepartementDependancesOverride('')).toBeUndefined();
    expect(getDepartementDependancesOverride(undefined)).toBeUndefined();
    expect(getDepartementDependancesOverride(null)).toBeUndefined();
    expect(hasDepartementDependancesOverride('75')).toBe(false);
  });
});

describe('getCoeffsDependances — override départemental 91', () => {
  const attendus91 = {
    caves: 0.40,
    greniers: 0.30,
    terrasses: 0.20,
    balcons: 0.20,
    garages_attenants: 0.60,
    remises: 0.40,
    buanderies: 0.40,
    veranda: 0.60,
    loggias: 0.30,
  };

  it('applique la codification 91 en zone standard', () => {
    expect(getCoeffsDependances(false, '91')).toEqual(attendus91);
  });

  it('applique la codification 91 même en grande agglomération (override zone-indépendant)', () => {
    expect(getCoeffsDependances(true, '91')).toEqual(attendus91);
  });

  it('sans département : tables de zone inchangées (régression)', () => {
    expect(getCoeffsDependances(false)).toEqual(COEFFICIENTS_DEPENDANCES_STANDARD);
    expect(getCoeffsDependances(true)).toEqual(COEFFICIENTS_DEPENDANCES_GRANDES_VILLES);
  });

  it('département inconnu : tables de zone inchangées', () => {
    expect(getCoeffsDependances(false, '75')).toEqual(COEFFICIENTS_DEPENDANCES_STANDARD);
    expect(getCoeffsDependances(true, '75')).toEqual(COEFFICIENTS_DEPENDANCES_GRANDES_VILLES);
  });
});

describe('getCoeffsDependancesIsolees — override départemental 91', () => {
  it('applique la codification 91 (garage détaché 0.50, cave/cellier/buanderie 0.40, terrasse 0.20)', () => {
    const coeffs = getCoeffsDependancesIsolees('91', false);
    expect(coeffs.garage_detache).toBe(0.50);
    expect(coeffs.cave_isolee).toBe(0.40);
    expect(coeffs.cellier_isole).toBe(0.40);
    expect(coeffs.buanderie_isolee).toBe(0.40);
    expect(coeffs.terrasse_isolee).toBe(0.20);
    expect(coeffs.terrasse_isolee_overridden).toBe(true);
    expect(coeffs.abri_jardin).toBe(0.40); // non surchargé — valeur BOFiP
  });

  it('91 en grande agglo : terrasse isolée reste à 0.20 (pas 0.50)', () => {
    const coeffs = getCoeffsDependancesIsolees('91', true);
    expect(coeffs.terrasse_isolee).toBe(0.20);
    expect(coeffs.terrasse_isolee_overridden).toBe(true);
  });

  it('sans département : valeurs BOFiP inchangées (régression)', () => {
    const standard = getCoeffsDependancesIsolees(undefined, false);
    expect(standard.garage_detache).toBe(COEFFICIENTS_DEPENDANCES_ISOLEES.garage_detache);
    expect(standard.buanderie_isolee).toBe(0.60);
    expect(standard.terrasse_isolee).toBe(0.20);
    expect(standard.terrasse_isolee_overridden).toBe(false);

    const grandeAgglo = getCoeffsDependancesIsolees(undefined, true);
    expect(grandeAgglo.terrasse_isolee).toBe(0.50);
  });
});

describe('calculerSurfaceDependances — département 91', () => {
  it('grenier simple non aménagé : 0.30 dans le 91', () => {
    const result = calculerSurfaceDependances({ greniers: 20 }, false, '91');
    expect(result.details.greniers.coefficient).toBe(0.30);
    expect(result.details.greniers.surface_ponderee).toBeCloseTo(6.0, 10);
  });

  it('grenier aménageable : 0.60 dans le 91', () => {
    const result = calculerSurfaceDependances({ greniers: 20, grenier_amenageable: true }, false, '91');
    expect(result.details.greniers.coefficient).toBe(0.60);
    expect(result.details.greniers.surface_ponderee).toBeCloseTo(12.0, 10);
  });

  it('flag grenier aménageable sans effet hors codification départementale', () => {
    const standard = calculerSurfaceDependances({ greniers: 20, grenier_amenageable: true }, false);
    expect(standard.details.greniers.coefficient).toBe(0.20);
    const grandeAgglo = calculerSurfaceDependances({ greniers: 20, grenier_amenageable: true }, true);
    expect(grandeAgglo.details.greniers.coefficient).toBe(0.40);
  });

  it('loggia : 0.20 standard / 0.50 grande agglo / 0.30 dans le 91', () => {
    expect(calculerSurfaceDependances({ loggias: 10 }, false).details.loggias.coefficient).toBe(0.20);
    expect(calculerSurfaceDependances({ loggias: 10 }, true).details.loggias.coefficient).toBe(0.50);
    const dept91 = calculerSurfaceDependances({ loggias: 10 }, false, '91');
    expect(dept91.details.loggias.coefficient).toBe(0.30);
    expect(dept91.details.loggias.surface_ponderee).toBeCloseTo(3.0, 10);
    expect(dept91.total).toBeCloseTo(3.0, 10);
  });

  it('balcon et terrasse : 0.20 dans le 91, véranda non chauffée : 0.60', () => {
    const result = calculerSurfaceDependances({ balcons: 10, terrasses: 10, veranda: 10 }, false, '91');
    expect(result.details.balcons.coefficient).toBe(0.20);
    expect(result.details.terrasses.coefficient).toBe(0.20);
    expect(result.details.veranda.coefficient).toBe(0.60);
  });

  it('cave / cellier (remises) / buanderie incorporés : 0.40 dans le 91', () => {
    const result = calculerSurfaceDependances({ caves: 10, remises: 10, buanderies: 10 }, false, '91');
    expect(result.details.caves.coefficient).toBe(0.40);
    expect(result.details.remises.coefficient).toBe(0.40);
    expect(result.details.buanderies.coefficient).toBe(0.40);
  });

  it('sans département : comportement historique inchangé (régression)', () => {
    const result = calculerSurfaceDependances({ caves: 10, greniers: 10, veranda: 10 }, false);
    expect(result.details.caves.coefficient).toBe(0.20);
    expect(result.details.greniers.coefficient).toBe(0.20);
    expect(result.details.veranda.coefficient).toBe(0.40);
  });
});

describe('calculerDependancesIsolees — département 91', () => {
  it('garage détaché : 0.50 dans le 91 (0.60 sinon)', () => {
    const deps = { garage_detache: { surface: 20 } };
    const dept91 = calculerDependancesIsolees(deps, 1.0, 4, false, false, undefined, '91');
    expect(dept91.details[0].coefficient_ponderation).toBe(0.50);
    expect(dept91.details[0].surface_ponderee).toBeCloseTo(10.0, 10);

    const standard = calculerDependancesIsolees(deps, 1.0, 4, false, false);
    expect(standard.details[0].coefficient_ponderation).toBe(0.60);
  });

  it('buanderie isolée : 0.40 dans le 91 (0.60 sinon)', () => {
    const deps = { buanderie_isolee: 10 };
    const dept91 = calculerDependancesIsolees(deps, 1.0, 4, false, false, undefined, '91');
    expect(dept91.details[0].coefficient_ponderation).toBe(0.40);

    const standard = calculerDependancesIsolees(deps, 1.0, 4, false, false);
    expect(standard.details[0].coefficient_ponderation).toBe(0.60);
  });

  it('terrasse isolée dans le 91 en grande agglo : 0.20, sans mention "(grande agglo)"', () => {
    const deps = { terrasse_isolee: 10 };
    const dept91 = calculerDependancesIsolees(deps, 1.0, 4, false, true, undefined, '91');
    expect(dept91.details[0].coefficient_ponderation).toBe(0.20);
    expect(dept91.details[0].type).toBe('Terrasse isolée');

    const grandeAgglo = calculerDependancesIsolees(deps, 1.0, 4, false, true);
    expect(grandeAgglo.details[0].coefficient_ponderation).toBe(0.50);
    expect(grandeAgglo.details[0].type).toBe('Terrasse isolée (grande agglo)');
  });

  it('cave et cellier isolés : 0.40 dans le 91 (identiques au BOFiP)', () => {
    const deps = { cave_isolee: 10, cellier_isole: 10 };
    const dept91 = calculerDependancesIsolees(deps, 1.0, 4, false, false, undefined, '91');
    expect(dept91.details.find(d => d.type === 'Cave isolée')?.coefficient_ponderation).toBe(0.40);
    expect(dept91.details.find(d => d.type === 'Cellier isolé')?.coefficient_ponderation).toBe(0.40);
  });
});

describe('calculerDependancesIsolees — tarif dépendance officiel (nature_locaux="D", cat. A/B/C/D)', () => {
  it('le tarif D de la catégorie prime sur le tarif habitation communal', () => {
    const deps = {
      garage_detache: { surface: 12, categorie_dependance: 'B' as const, tarif_dependance_m2: 2.44 },
    };
    const result = calculerDependancesIsolees(deps, 1.0, 4, false, false, 3.94);
    expect(result.details[0].tarif_m2).toBe(2.44);
    expect(result.details[0].type).toBe('Garage détaché (cat. B — box)');
    // 12 m² × 0.60 × 1.0 × 2.44
    expect(result.details[0].vlc_1970).toBeCloseTo(12 * 0.60 * 2.44, 10);
  });

  it('sans tarif D : repli sur le tarif habitation communal (comportement historique)', () => {
    const deps = { garage_detache: { surface: 12, categorie_dependance: 'B' as const } };
    const result = calculerDependancesIsolees(deps, 1.0, 4, false, false, 3.94);
    expect(result.details[0].tarif_m2).toBe(3.94);
    expect(result.details[0].type).toBe('Garage détaché (cat. B — box)');
  });

  it('sans tarif communal : repli sur le tarif national de la catégorie legacy (1-8)', () => {
    const deps = { garage_detache: { surface: 12, categorie: 4 } };
    const result = calculerDependancesIsolees(deps, 1.0, 5, false, false);
    expect(result.details[0].tarif_m2).toBe(8.50); // CATEGORIES_HABITATION[4].tarif_reference
  });

  it('tarif_dependance_m2 = 0 est ignoré (garde > 0, règle CLAUDE.md sur ??)', () => {
    const deps = {
      garage_detache: { surface: 12, categorie_dependance: 'C' as const, tarif_dependance_m2: 0 },
    };
    const result = calculerDependancesIsolees(deps, 1.0, 4, false, false, 3.94);
    expect(result.details[0].tarif_m2).toBe(3.94);
  });

  it('département 91 : pondération 0.50 se compose avec le tarif D', () => {
    const deps = {
      garage_detache: { surface: 24, categorie_dependance: 'A' as const, tarif_dependance_m2: 3.10 },
    };
    const result = calculerDependancesIsolees(deps, 1.0, 4, false, false, 3.94, '91');
    expect(result.details[0].coefficient_ponderation).toBe(0.50);
    expect(result.details[0].surface_ponderee).toBeCloseTo(12, 10);
    expect(result.details[0].vlc_1970).toBeCloseTo(24 * 0.50 * 3.10, 10);
    expect(result.details[0].type).toBe('Garage détaché (cat. A — garage fermé)');
  });

  it('régression : garage sans les nouveaux champs → résultat strictement identique', () => {
    const deps = { garage_detache: { surface: 20 } };
    const result = calculerDependancesIsolees(deps, 1.10, 4, false, false, 3.94);
    expect(result.details[0]).toEqual({
      type: 'Garage détaché',
      surface_reelle: 20,
      coefficient_ponderation: 0.60,
      surface_ponderee: 12,
      correctif_ensemble: 1.10,
      surface_nette: 12 * 1.10,
      tarif_m2: 3.94,
      vlc_1970: 12 * 1.10 * 3.94,
      correctif_plafonne: false,
    });
  });
});

describe('calculerVLCHabitation — propagation du département', () => {
  const baseProperty: HabitationPropertyData = {
    address: '1 rue de la Mairie',
    postal_code: '91000',
    city: 'Évry-Courcouronnes',
    property_type: 'maison',
    surface_principale: 100,
    categorie: 5,
    dependances: {
      greniers: 20,
      loggias: 10,
      veranda: 10,
    },
    dependances_isolees: {
      garage_detache: { surface: 20 },
    },
    confort: {
      eau_courante: true,
      gaz: false,
      electricite: true,
      tout_a_legout: true,
      baignoires: 1,
      douches: 0,
      lavabos: 1,
      wc: 1,
      pieces_chauffees: 4,
    },
    etat_entretien: 'bon',
    situation_generale: 'normale',
    situation_particuliere: 'normale',
  };

  it('avec departement=91 : coefficients SIP appliqués', () => {
    const result = calculerVLCHabitation({ ...baseProperty, departement: '91' });
    expect(result.surface_dependances.details.greniers.coefficient).toBe(0.30);
    expect(result.surface_dependances.details.loggias.coefficient).toBe(0.30);
    expect(result.surface_dependances.details.veranda.coefficient).toBe(0.60);
    expect(result.dependances_isolees.details[0].coefficient_ponderation).toBe(0.50);
  });

  it('avec departement=91 et grenier aménageable : 0.60', () => {
    const result = calculerVLCHabitation({
      ...baseProperty,
      departement: '91',
      dependances: { ...baseProperty.dependances, grenier_amenageable: true },
    });
    expect(result.surface_dependances.details.greniers.coefficient).toBe(0.60);
  });

  it('sans departement : coefficients BOFiP inchangés (régression)', () => {
    const result = calculerVLCHabitation(baseProperty);
    expect(result.surface_dependances.details.greniers.coefficient).toBe(0.20);
    expect(result.surface_dependances.details.loggias.coefficient).toBe(0.20);
    expect(result.surface_dependances.details.veranda.coefficient).toBe(0.40);
    expect(result.dependances_isolees.details[0].coefficient_ponderation).toBe(0.60);
  });

  it('end-to-end : logement au tarif habitation, garage au tarif dépendance D', () => {
    const result = calculerVLCHabitation({
      ...baseProperty,
      tarif_communal_m2: 3.94,
      dependances_isolees: {
        garage_detache: { surface: 12, categorie_dependance: 'B', tarif_dependance_m2: 2.44 },
      },
    });
    expect(result.tarif_m2).toBe(3.94); // partie principale
    expect(result.dependances_isolees.details[0].tarif_m2).toBe(2.44); // garage au tarif D
    expect(result.vlc_1970_totale).toBeCloseTo(
      result.vlc_1970 + result.dependances_isolees.vlc_total, 6
    );
  });

  it('avec departement=91 vs sans : seule la pondération des dépendances change', () => {
    const sans = calculerVLCHabitation(baseProperty);
    const avec = calculerVLCHabitation({ ...baseProperty, departement: '91' });
    // Surface principale et équivalences identiques
    expect(avec.surface_principale.surface_ponderee).toBe(sans.surface_principale.surface_ponderee);
    expect(avec.equivalences_superficielles.total).toBe(sans.equivalences_superficielles.total);
    // Dépendances : greniers 20×0.30 + loggias 10×0.30 + véranda 10×0.60 = 15
    expect(avec.surface_dependances.total).toBeCloseTo(15.0, 10);
    // vs standard : 20×0.20 + 10×0.20 + 10×0.40 = 10
    expect(sans.surface_dependances.total).toBeCloseTo(10.0, 10);
  });
});
