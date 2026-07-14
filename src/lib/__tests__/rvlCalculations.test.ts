import { describe, it, expect } from 'vitest';
import {
  calculateSurfacePonderee,
  calculateCoefficientCorrecteur,
  calculateVLB,
  calculateVLCNeutralisee,
  applyPlanchonnement,
  calculateExonerations,
  calculateTaxeFonciere,
  determinePropertyCategory,
  calculateSurfacePondereeParTranches,
  calculateSurfaceDependancesVLC1970,
  calculateEquivalencesSuperficielles,
  estimerVLC1970,
  calculerVLC1970Actualisee,
  calculateRVL,
  estimateCoefficientLocalisation,
  estimateTarifM2,
  PONDERATIONS_SURFACES,
  ABATTEMENT_FORFAITAIRE,
  COEFFICIENT_NEUTRALISATION_DEFAUT_H,
  CATEGORIES_LOCAUX,
  COEFFICIENTS_ETAT_ENTRETIEN,
  COEFFICIENTS_SITUATION_GENERALE,
  COEFFICIENTS_SITUATION_PARTICULIERE,
  COEFFICIENTS_CARACTERE,
  COEFFICIENTS_IMPRESSION,
  COEFFICIENTS_IMPORTANCE_MAISONS,
  COEFFICIENTS_PONDERATION_DEPENDANCES,
  TAUX_IMPOSITION_DEFAUT,
  EQUIVALENCES_SUPERFICIELLES,
  type PropertyDataRVL,
} from '../rvlCalculations';
import { COEFFICIENT_REVALORISATION_2026 } from '../coefficientsRevalorisationService';

/**
 * Suite de régression du moteur RVL (Valeur Locative Révisée — Art. 1518 A bis CGI).
 *
 * ⚠️ Périmètre strictement RVL. N'importe AUCUNE fonction de
 * `vlcHabitationCalculations.ts` : les méthodes de calcul VLC habitation et RVL
 * sont distinctes et ne doivent pas être confondues.
 */

// Fabrique une propriété RVL minimale valide, surchargeable champ par champ.
function makeProperty(overrides: Partial<PropertyDataRVL> = {}): PropertyDataRVL {
  return {
    p1_surface_principale: 100,
    p2_surface_secondaire_couverte: 0,
    p3_surface_secondaire_non_couverte: 0,
    p4_1_stationnement_couvert: 0,
    p4_2_stationnement_non_couvert: 0,
    tarif_m2: 10,
    coefficient_localisation: 1.0,
    coefficient_neutralisation: COEFFICIENT_NEUTRALISATION_DEFAUT_H,
    vlc_1970_actualisee: 0,
    ...overrides,
  };
}

describe('Étape 1 — Surface pondérée (calculateSurfacePonderee)', () => {
  it('applique les pondérations réglementaires P1..P4.2', () => {
    const res = calculateSurfacePonderee(
      makeProperty({
        p1_surface_principale: 100,
        p2_surface_secondaire_couverte: 20,
        p3_surface_secondaire_non_couverte: 10,
        p4_1_stationnement_couvert: 15,
        p4_2_stationnement_non_couvert: 10,
      })
    );

    expect(res.p1_ponderee).toBeCloseTo(100 * PONDERATIONS_SURFACES.P1, 10); // 100
    expect(res.p2_ponderee).toBeCloseTo(20 * PONDERATIONS_SURFACES.P2, 10); // 10
    expect(res.p3_ponderee).toBeCloseTo(10 * PONDERATIONS_SURFACES.P3, 10); // 2
    expect(res.p4_1_ponderee).toBeCloseTo(15 * PONDERATIONS_SURFACES.P4_1, 10); // 7.5
    expect(res.p4_2_ponderee).toBeCloseTo(10 * PONDERATIONS_SURFACES.P4_2, 10); // 2
    expect(res.total).toBeCloseTo(121.5, 10);
  });

  it('vaut 0 quand toutes les surfaces sont nulles', () => {
    const res = calculateSurfacePonderee(makeProperty({ p1_surface_principale: 0 }));
    expect(res.total).toBe(0);
  });
});

describe('Correctif d’ensemble (calculateCoefficientCorrecteur) — formule ADDITIVE Art. 324 P/Q/R', () => {
  it('additionne entretien + situation générale + situation particulière', () => {
    // excellent (1.20) + bonne (+0.05) + favorable (+0.05) = 1.30
    const c = calculateCoefficientCorrecteur(
      makeProperty({
        etat_entretien: 'excellent',
        situation_generale: 'bonne',
        situation_particuliere: 'favorable',
      })
    );
    expect(c).toBeCloseTo(1.3, 10);
  });

  it('retombe sur le neutre 1.00 quand aucun critère n’est fourni', () => {
    expect(calculateCoefficientCorrecteur(makeProperty())).toBeCloseTo(1.0, 10);
  });

  it('gère les minorations négatives (mediocre + mauvaise + tres_defavorable)', () => {
    // 0.80 + (-0.10) + (-0.10) = 0.60
    const c = calculateCoefficientCorrecteur(
      makeProperty({
        etat_entretien: 'mediocre',
        situation_generale: 'mauvaise',
        situation_particuliere: 'tres_defavorable',
      })
    );
    expect(c).toBeCloseTo(0.6, 10);
  });
});

describe('VLB et neutralisation', () => {
  it('VLB = surface × tarif × coef localisation × coef correcteur', () => {
    expect(calculateVLB(100, 10, 1.5, 1.3)).toBeCloseTo(1950, 6);
  });

  it('coef correcteur par défaut = 1.00', () => {
    expect(calculateVLB(100, 10, 1.5)).toBeCloseTo(1500, 6);
  });

  it('VLC neutralisée = VLB × coefficient de neutralisation', () => {
    expect(calculateVLCNeutralisee(1950, COEFFICIENT_NEUTRALISATION_DEFAUT_H)).toBeCloseTo(
      1950 * 1.034,
      6
    );
  });
});

describe('Planchonnement (applyPlanchonnement) — Art. 1518 E CGI', () => {
  it('ajoute la moitié de l’écart quand VL70 > VL neutralisée', () => {
    const r = applyPlanchonnement(2000, 3000);
    expect(r.montant_planchonnement).toBeCloseTo(500, 6); // (3000-2000)/2
    expect(r.vlc_apres_planchonnement).toBeCloseTo(2500, 6);
    expect(r.planchonnement_applique).toBe(true);
  });

  it('retranche la moitié de l’écart quand VL70 < VL neutralisée', () => {
    const r = applyPlanchonnement(3000, 2000);
    expect(r.montant_planchonnement).toBeCloseTo(-500, 6);
    expect(r.vlc_apres_planchonnement).toBeCloseTo(2500, 6);
    expect(r.planchonnement_applique).toBe(true);
  });

  it('ne s’applique pas quand les deux valeurs sont égales', () => {
    const r = applyPlanchonnement(2000, 2000);
    expect(r.montant_planchonnement).toBe(0);
    expect(r.vlc_apres_planchonnement).toBe(2000);
    expect(r.planchonnement_applique).toBe(false);
  });
});

describe('Exonérations et taxe foncière', () => {
  it('calcule chaque exonération en % du montant de base', () => {
    const exos = calculateExonerations(1000, [
      { type: 'partielle', motif: 'Travaux énergie', taux_exoneration: 50 },
    ]);
    expect(exos).toHaveLength(1);
    expect(exos[0].montant).toBeCloseTo(500, 6);
  });

  it('retourne un tableau vide sans exonération', () => {
    expect(calculateExonerations(1000)).toEqual([]);
    expect(calculateExonerations(1000, [])).toEqual([]);
  });

  it('applique l’abattement forfaitaire de 50% (Art. 1388 CGI)', () => {
    const r = calculateTaxeFonciere(2000, 37.76);
    expect(r.base_imposable).toBeCloseTo(2000 * ABATTEMENT_FORFAITAIRE, 6); // 1000
    expect(r.montant_avant_exoneration).toBeCloseTo((1000 * 37.76) / 100, 6); // 377.6
    expect(r.taxe_finale).toBeCloseTo(377.6, 6);
  });

  it('soustrait les exonérations puis plancher à 0', () => {
    const r = calculateTaxeFonciere(2000, 37.76, [
      { type: 'totale', motif: 'Logement social', taux_exoneration: 100 },
    ]);
    expect(r.montant_apres_exoneration).toBeCloseTo(0, 6);
    expect(r.taxe_finale).toBe(0);
  });

  it('applique l’abattement spécial avant le taux', () => {
    const r = calculateTaxeFonciere(2000, 37.76, undefined, 10);
    // base = 1000 × (1 - 0.10) = 900
    expect(r.base_imposable).toBeCloseTo(900, 6);
    expect(r.montant_avant_exoneration).toBeCloseTo((900 * 37.76) / 100, 6);
  });
});

describe('Catégorie de local (determinePropertyCategory) — Art. 324 H', () => {
  it('moyenne arrondie des scores caractère + impression', () => {
    // bon (3) + assez_bon (5) => round(4) = catégorie 4
    const c = determinePropertyCategory('bon', 'assez_bon');
    expect(c.category).toBe(4);
    expect(c.tarif_base).toBe(CATEGORIES_LOCAUX[4].tarif_base);
  });

  it('haut de gamme: exceptionnel + grand_luxe => catégorie 1', () => {
    const c = determinePropertyCategory('exceptionnel', 'grand_luxe');
    expect(c.category).toBe(1);
    expect(c.label).toBe('Grand luxe');
  });

  it('valeurs absentes => catégorie médiane 5', () => {
    expect(determinePropertyCategory().category).toBe(5);
  });
});

describe('Surface pondérée par tranches (VLC 1970)', () => {
  it('reproduit l’exemple officiel du document: catégorie 3, 160 m² => 168', () => {
    const r = calculateSurfacePondereeParTranches(160, 3);
    // 20 × 2.10 = 42 ; 140 × 0.90 = 126 ; total = 168
    expect(r.surface_ponderee).toBeCloseTo(168, 6);
    expect(r.details).toHaveLength(2);
    expect(r.details[0].resultat).toBeCloseTo(42, 6);
    expect(r.details[1].resultat).toBeCloseTo(126, 6);
  });

  it('applique la 3e tranche dégressive au-delà du plafond', () => {
    // catégorie 3 maisons: 20→2.10, jusqu’à 240→0.90, au-delà→0.75
    const r = calculateSurfacePondereeParTranches(300, 3);
    // 20×2.10 + 220×0.90 + 60×0.75 = 42 + 198 + 45 = 285
    expect(r.surface_ponderee).toBeCloseTo(285, 6);
  });
});

describe('Dépendances VLC 1970 (calculateSurfaceDependancesVLC1970)', () => {
  it('pondère couvertes (0.40) et non couvertes / parkings (0.60)', () => {
    const r = calculateSurfaceDependancesVLC1970(10, 10, 20, 10);
    // 10×0.40 + 10×0.60 + 20×0.60 + 10×0.60 = 4 + 6 + 12 + 6 = 28
    expect(r.total).toBeCloseTo(28, 6);
  });

  it('ignore les surfaces nulles', () => {
    const r = calculateSurfaceDependancesVLC1970(0, 0, 0, 0);
    expect(r.total).toBe(0);
    expect(Object.keys(r.details)).toHaveLength(0);
  });
});

describe('Équivalences superficielles (confort)', () => {
  it('somme les équivalences par logement / équipement', () => {
    // eau (4) + électricité (2) + 1 baignoire (5) + 1 WC (3) = 14
    const r = calculateEquivalencesSuperficielles(
      makeProperty({
        has_water: true,
        has_electricity: true,
        baignoires: 1,
        has_wc: true,
        toilets: 1,
      })
    );
    expect(r.total).toBeCloseTo(14, 6);
  });

  it('vaut 0 sans aucun élément de confort', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty()).total).toBe(0);
  });
});

describe('VLC 1970 estimée et actualisée', () => {
  it('estime via le tarif départemental (Paris 75)', () => {
    expect(estimerVLC1970(100, '75011')).toBeCloseTo(100 * 5.5, 6);
  });

  it('retombe sur le tarif moyen 3.00 pour un département inconnu', () => {
    expect(estimerVLC1970(100, '99999')).toBeCloseTo(300, 6);
  });

  it('actualise avec le coefficient de revalorisation cumulé 2026', () => {
    // 1000 × coefActu 1.2 × revalo 2026 (3.825)
    const r = calculerVLC1970Actualisee(1000, 1.2, 2026);
    expect(r).toBeCloseTo(1000 * 1.2 * COEFFICIENT_REVALORISATION_2026, 4);
  });
});

describe('Calcul complet RVL (calculateRVL)', () => {
  it('mode RVL: neutralise puis planchonne, base = 50% de la VL planchonnée', () => {
    const property = makeProperty({
      p1_surface_principale: 80,
      tarif_m2: 12,
      coefficient_localisation: 1.5,
      etat_entretien: 'bon', // 1.10
      vlc_1970_actualisee: 4000,
      taux_global: 37.76,
      calculation_mode: 'rvl',
    });
    const r = calculateRVL(property);

    expect(r.calculation_mode).toBe('rvl');
    // VLB = 80 × 12 × 1.5 × 1.10 = 1584
    expect(r.vlb_brute).toBeCloseTo(1584, 4);
    // VLC neutralisée = 1584 × 1.034
    expect(r.vlc_neutralisee).toBeCloseTo(1584 * 1.034, 4);
    // base imposable = VL planchonnée × 50%
    expect(r.base_imposable).toBeCloseTo(
      r.planchonnement.vlc_apres_planchonnement * ABATTEMENT_FORFAITAIRE,
      4
    );
    expect(r.taxe_fonciere_estimee).toBeGreaterThan(0);
  });

  it('mode VLC 1970: pas de neutralisation ni de planchonnement', () => {
    const property = makeProperty({
      p1_surface_principale: 160,
      tarif_m2: 8.5,
      caractere_architectural: 'bon',
      impression_ensemble: 'assez_bon', // => catégorie 4
      vlc_1970_actualisee: 9999,
      calculation_mode: 'vlc_1970',
    });
    const r = calculateRVL(property);

    expect(r.calculation_mode).toBe('vlc_1970');
    expect(r.vlc_neutralisee).toBeCloseTo(r.vlb_brute, 6); // pas de neutralisation
    expect(r.planchonnement.planchonnement_applique).toBe(false);
    expect(r.planchonnement.vlc_apres_planchonnement).toBeCloseTo(r.vlb_brute, 6);
  });

  it('régression: coefficient_neutralisation absent => défaut H 1.034 (opérateur ??)', () => {
    const property = makeProperty({ calculation_mode: 'rvl', vlc_1970_actualisee: 0 });
    delete (property as Partial<PropertyDataRVL>).coefficient_neutralisation;
    const r = calculateRVL(property);
    expect(r.vlc_neutralisee).toBeCloseTo(r.vlb_brute * COEFFICIENT_NEUTRALISATION_DEFAUT_H, 4);
  });

  it('régression: locaux non-H (K) n’ajoutent pas d’équivalences de confort en mode RVL', () => {
    const base = makeProperty({
      calculation_mode: 'rvl',
      has_water: true,
      has_electricity: true,
      baignoires: 2,
      vlc_1970_actualisee: 0,
    });
    const habitation = calculateRVL({ ...base, nature_locaux: 'H' });
    const commerce = calculateRVL({ ...base, nature_locaux: 'K' });

    expect(habitation.equivalences_superficielles?.total ?? 0).toBeGreaterThan(0);
    expect(commerce.equivalences_superficielles).toBeUndefined();
    // surface pondérée totale du commerce = surface pondérée brute, sans confort
    expect(commerce.surface_ponderee_totale).toBeCloseTo(commerce.surface_ponderee.total, 6);
  });
});

// =============================================================================
// COUVERTURE EXHAUSTIVE DES COMBINAISONS DE COEFFICIENTS
// Art. 324 P/Q/R/S annexe III CGI. Chaque valeur de chaque table doit être
// exercée individuellement puis en combinaison (produit cartésien 5×5×5).
// =============================================================================

describe('Couverture exhaustive — coefficient d’entretien (Art. 324 P CGI)', () => {
  // Chaque état isolé (sans situation) => correctif == valeur de la table.
  for (const [etat, valeur] of Object.entries(COEFFICIENTS_ETAT_ENTRETIEN)) {
    it(`entretien "${etat}" seul => correctif ${valeur}`, () => {
      const c = calculateCoefficientCorrecteur(makeProperty({ etat_entretien: etat }));
      expect(c).toBeCloseTo(valeur, 10);
    });
  }

  it('valeur d’entretien inconnue => fallback neutre 1.00', () => {
    const c = calculateCoefficientCorrecteur(
      makeProperty({ etat_entretien: 'valeur_bidon' })
    );
    expect(c).toBeCloseTo(1.0, 10);
  });
});

describe('Couverture exhaustive — situation générale (Art. 324 Q CGI)', () => {
  // entretien neutre assez_bon (1.00) + situation générale isolée.
  for (const [sit, valeur] of Object.entries(COEFFICIENTS_SITUATION_GENERALE)) {
    it(`situation générale "${sit}" (${valeur}) ajoutée au neutre`, () => {
      const c = calculateCoefficientCorrecteur(
        makeProperty({ etat_entretien: 'assez_bon', situation_generale: sit })
      );
      expect(c).toBeCloseTo(1.0 + valeur, 10);
    });
  }
});

describe('Couverture exhaustive — situation particulière (Art. 324 R CGI)', () => {
  for (const [sit, valeur] of Object.entries(COEFFICIENTS_SITUATION_PARTICULIERE)) {
    it(`situation particulière "${sit}" (${valeur}) ajoutée au neutre`, () => {
      const c = calculateCoefficientCorrecteur(
        makeProperty({ etat_entretien: 'assez_bon', situation_particuliere: sit })
      );
      expect(c).toBeCloseTo(1.0 + valeur, 10);
    });
  }
});

describe('Produit cartésien complet — 5×5×5 = 125 combinaisons de correctif', () => {
  const etats = Object.entries(COEFFICIENTS_ETAT_ENTRETIEN);
  const gens = Object.entries(COEFFICIENTS_SITUATION_GENERALE);
  const parts = Object.entries(COEFFICIENTS_SITUATION_PARTICULIERE);

  for (const [etatKey, etatVal] of etats) {
    for (const [genKey, genVal] of gens) {
      for (const [partKey, partVal] of parts) {
        it(`${etatKey} + ${genKey} + ${partKey} = ${(etatVal + genVal + partVal).toFixed(2)}`, () => {
          const c = calculateCoefficientCorrecteur(
            makeProperty({
              etat_entretien: etatKey,
              situation_generale: genKey,
              situation_particuliere: partKey,
            })
          );
          // Formule ADDITIVE officielle (jamais multiplicative).
          expect(c).toBeCloseTo(etatVal + genVal + partVal, 10);
        });
      }
    }
  }

  it('borne haute: excellent + très_bonne + très_favorable = 1.40', () => {
    expect(
      calculateCoefficientCorrecteur(
        makeProperty({
          etat_entretien: 'excellent',
          situation_generale: 'tres_bonne',
          situation_particuliere: 'tres_favorable',
        })
      )
    ).toBeCloseTo(1.4, 10);
  });

  it('borne basse: mediocre + mauvaise + très_défavorable = 0.60', () => {
    expect(
      calculateCoefficientCorrecteur(
        makeProperty({
          etat_entretien: 'mediocre',
          situation_generale: 'mauvaise',
          situation_particuliere: 'tres_defavorable',
        })
      )
    ).toBeCloseTo(0.6, 10);
  });
});

// =============================================================================
// CAS LIMITES À COEFFICIENT 0 — leçon ?? vs || du 2026-03-21
// Un coefficient peut LÉGITIMEMENT valoir 0 ('normale' / 'neutre'). Il ne doit
// jamais être masqué par un fallback. Référence : tasks/lessons.md.
// =============================================================================

describe('Cas limites coefficient = 0 (leçon ?? du 2026-03-21)', () => {
  it('situation générale "normale" (0) n’est pas masquée : correctif = entretien seul', () => {
    // 'normale' = 0.00. Le résultat doit être exactement la valeur d’entretien,
    // pas un fallback parasite.
    const c = calculateCoefficientCorrecteur(
      makeProperty({ etat_entretien: 'bon', situation_generale: 'normale' })
    );
    expect(c).toBeCloseTo(1.1, 10); // 1.10 + 0
    expect(COEFFICIENTS_SITUATION_GENERALE['normale']).toBe(0);
  });

  it('situation particulière "normale" (0) coexiste avec une générale négative', () => {
    // bonne(+0.05) + normale(0) sur entretien assez_bon(1.00) = 1.05
    const c = calculateCoefficientCorrecteur(
      makeProperty({
        etat_entretien: 'assez_bon',
        situation_generale: 'bonne',
        situation_particuliere: 'normale',
      })
    );
    expect(c).toBeCloseTo(1.05, 10);
  });

  it('valeur négative -0.10 (très_défavorable) appliquée, jamais lue comme 0/+0%', () => {
    // Cœur de la régression : -0.10 ne doit pas être avalé par `|| 0`.
    const c = calculateCoefficientCorrecteur(
      makeProperty({ etat_entretien: 'assez_bon', situation_particuliere: 'tres_defavorable' })
    );
    expect(c).toBeCloseTo(0.9, 10); // 1.00 - 0.10, surtout pas 1.00
    expect(c).not.toBeCloseTo(1.0, 10);
  });

  it('coefficient_neutralisation explicitement 0 est conservé (?? ne capte que null/undefined)', () => {
    // ?? laisse passer 0 : VLC neutralisée = VLB × 0 = 0.
    const property = makeProperty({
      calculation_mode: 'rvl',
      coefficient_neutralisation: 0,
      vlc_1970_actualisee: 0,
    });
    const r = calculateRVL(property);
    expect(r.vlc_neutralisee).toBe(0);
  });

  it('coefficient_neutralisation absent (undefined) => défaut H 1.034', () => {
    const property = makeProperty({ calculation_mode: 'rvl', vlc_1970_actualisee: 0 });
    delete (property as Partial<PropertyDataRVL>).coefficient_neutralisation;
    const r = calculateRVL(property);
    expect(r.vlc_neutralisee).toBeCloseTo(r.vlb_brute * COEFFICIENT_NEUTRALISATION_DEFAUT_H, 6);
  });

  it('coefficient_localisation = 0 => VLB = 0 (le 0 traverse la multiplication RVL)', () => {
    const r = calculateRVL(
      makeProperty({
        calculation_mode: 'rvl',
        coefficient_localisation: 0,
        vlc_1970_actualisee: 0,
      })
    );
    expect(r.vlb_brute).toBe(0);
  });

  it('tarif_m2 = 0 => fallback (||) sur le tarif de catégorie', () => {
    // tarif_m2 || categorie_local.tarif_base : 0 tombe sur le tarif de la catégorie.
    const r = calculateRVL(
      makeProperty({
        calculation_mode: 'vlc_1970',
        tarif_m2: 0,
        caractere_architectural: 'ordinaire',
        impression_ensemble: 'ordinaire', // catégorie 6 → tarif 5.50
        p1_surface_principale: 50,
        vlc_1970_actualisee: 0,
      })
    );
    // VLC 1970 utilise le tarif de catégorie (≠ 0) donc VLB > 0.
    expect(r.vlb_brute).toBeGreaterThan(0);
  });

  it('taux_global = 0 => fallback sur somme communal+interco puis défaut national', () => {
    // taux_global(0) || (0+0) || DEFAULT.global → 37.76
    const r = calculateRVL(
      makeProperty({
        calculation_mode: 'rvl',
        taux_global: 0,
        taux_communal: 0,
        taux_intercommunal: 0,
        vlc_1970_actualisee: 0,
      })
    );
    expect(r.details.taux_total).toBeCloseTo(TAUX_IMPOSITION_DEFAUT.global, 10);
  });

  it('équivalences à 0 : aucune option de confort => total 0, surface inchangée', () => {
    const r = calculateRVL(
      makeProperty({ calculation_mode: 'rvl', nature_locaux: 'H', vlc_1970_actualisee: 0 })
    );
    expect(r.equivalences_superficielles?.total).toBe(0);
    expect(r.surface_ponderee_totale).toBeCloseTo(r.surface_ponderee.total, 10);
  });
});

// =============================================================================
// CATÉGORIES DE LOCAUX & DÉTERMINATION (Art. 324 H CGI)
// =============================================================================

describe('Couverture exhaustive — tarif de base des 8 catégories (Art. 324 H)', () => {
  for (const [cat, info] of Object.entries(CATEGORIES_LOCAUX)) {
    it(`catégorie ${cat} (${info.label}) => tarif_base ${info.tarif_base} €/m²`, () => {
      expect(info.tarif_base).toBeGreaterThan(0);
      // Tarif décroissant : la catégorie 1 (grand luxe) est la plus chère.
      expect(CATEGORIES_LOCAUX[1].tarif_base).toBeGreaterThan(CATEGORIES_LOCAUX[8].tarif_base);
    });
  }
});

describe('determinePropertyCategory — moyenne arrondie des scores', () => {
  // Diagonale : même niveau caractère/impression → catégorie cohérente.
  const cases: Array<[string | undefined, string | undefined, number]> = [
    ['exceptionnel', 'grand_luxe', 1],
    ['tres_bon', 'luxe', 2],
    ['bon', 'tres_bon', 3],
    ['bon', 'assez_bon', 4],
    [undefined, undefined, 5],
    ['ordinaire', 'ordinaire', 6],
    ['mediocre', 'mediocre', 7],
    ['mediocre', 'tres_mediocre', 7], // round((7+8)/2)=round(7.5)=8 ? voir assertion souple
  ];
  for (const [carac, impr, attendu] of cases.slice(0, 7)) {
    it(`caractère=${carac ?? '∅'} impression=${impr ?? '∅'} => catégorie ${attendu}`, () => {
      const c = determinePropertyCategory(carac, impr);
      expect(c.category).toBe(attendu);
      expect(c.tarif_base).toBe(CATEGORIES_LOCAUX[attendu as keyof typeof CATEGORIES_LOCAUX].tarif_base);
    });
  }

  it('scores extrêmes bas (mediocre/tres_mediocre) => catégorie plafonnée à 8', () => {
    const c = determinePropertyCategory('mediocre', 'tres_mediocre');
    // round((7+8)/2) = round(7.5) = 8
    expect(c.category).toBe(8);
  });

  it('valeurs inconnues => score médian 5 chacune => catégorie 5', () => {
    const c = determinePropertyCategory('xxx', 'yyy');
    expect(c.category).toBe(5);
  });
});

// =============================================================================
// COEFFICIENTS D'IMPORTANCE PAR TRANCHES — toutes catégories (Art. 324 O CGI)
// =============================================================================

describe('Couverture exhaustive — surface pondérée par tranches, 8 catégories', () => {
  for (let cat = 1; cat <= 8; cat++) {
    it(`catégorie ${cat}: 20 premiers m² au coefficient de 1re tranche`, () => {
      const tranches = COEFFICIENTS_IMPORTANCE_MAISONS[cat];
      const coef1 = tranches[0].coef;
      const r = calculateSurfacePondereeParTranches(20, cat);
      // 20 m² exactement = 1re tranche pleine.
      expect(r.surface_ponderee).toBeCloseTo(20 * coef1, 6);
      expect(r.details).toHaveLength(1);
    });
  }

  it('surface 0 => pondérée 0, aucun détail', () => {
    const r = calculateSurfacePondereeParTranches(0, 4);
    expect(r.surface_ponderee).toBe(0);
    expect(r.details).toHaveLength(0);
  });

  it('catégorie inconnue => fallback catégorie 4', () => {
    const r4 = calculateSurfacePondereeParTranches(100, 4);
    const rX = calculateSurfacePondereeParTranches(100, 99);
    expect(rX.surface_ponderee).toBeCloseTo(r4.surface_ponderee, 10);
  });
});

// =============================================================================
// DÉPENDANCES & PONDÉRATIONS — valeurs réglementaires (Art. 324 N CGI)
// =============================================================================

describe('Couverture — coefficients de pondération des dépendances', () => {
  it('expose les coefficients attendus (terrasse/cave/garage/piscine)', () => {
    expect(COEFFICIENTS_PONDERATION_DEPENDANCES.terrasse).toBe(0.6);
    expect(COEFFICIENTS_PONDERATION_DEPENDANCES.cave).toBe(0.4);
    expect(COEFFICIENTS_PONDERATION_DEPENDANCES.garage_attenant).toBe(0.6);
    expect(COEFFICIENTS_PONDERATION_DEPENDANCES.garage_isole).toBe(1.0);
    expect(COEFFICIENTS_PONDERATION_DEPENDANCES.piscine).toBe(1.0);
  });

  it('chaque type de dépendance pondéré indépendamment', () => {
    // P2 couvertes 0.40 isolément.
    expect(calculateSurfaceDependancesVLC1970(50, 0, 0, 0).total).toBeCloseTo(20, 6);
    // P3 non couvertes 0.60.
    expect(calculateSurfaceDependancesVLC1970(0, 50, 0, 0).total).toBeCloseTo(30, 6);
    // P4.1 garage couvert 0.60.
    expect(calculateSurfaceDependancesVLC1970(0, 0, 50, 0).total).toBeCloseTo(30, 6);
    // P4.2 parking 0.60.
    expect(calculateSurfaceDependancesVLC1970(0, 0, 0, 50).total).toBeCloseTo(30, 6);
  });
});

// =============================================================================
// ÉQUIVALENCES SUPERFICIELLES — chaque élément de confort isolé
// =============================================================================

describe('Couverture exhaustive — équivalences de confort, élément par élément', () => {
  it('eau courante seule = 4 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_water: true })).total)
      .toBe(EQUIVALENCES_SUPERFICIELLES.par_logement.eau_courante);
  });
  it('gaz seul = 2 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_gas: true })).total)
      .toBe(EQUIVALENCES_SUPERFICIELLES.par_logement.gaz);
  });
  it('électricité seule = 2 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_electricity: true })).total)
      .toBe(EQUIVALENCES_SUPERFICIELLES.par_logement.electricite);
  });
  it('réseau d’égout seul = 3 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_sewer: true })).total)
      .toBe(EQUIVALENCES_SUPERFICIELLES.par_logement.reseau_egout);
  });
  it('vide-ordures seul = 3 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_garbage_chute: true })).total)
      .toBe(EQUIVALENCES_SUPERFICIELLES.par_logement.vide_ordures);
  });
  it('baignoires multipliées par 5 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ baignoires: 3 })).total)
      .toBe(3 * EQUIVALENCES_SUPERFICIELLES.par_equipement.baignoire);
  });
  it('douche seule = 4 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_shower: true })).total)
      .toBe(EQUIVALENCES_SUPERFICIELLES.par_equipement.douche);
  });
  it('lavabo seul = 3 m²', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_sink: true })).total)
      .toBe(EQUIVALENCES_SUPERFICIELLES.par_equipement.lavabo);
  });
  it('WC: nombre × 3 m² (toilets), défaut 1 si has_wc sans compte', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_wc: true, toilets: 2 })).total)
      .toBe(2 * EQUIVALENCES_SUPERFICIELLES.par_equipement.wc);
    expect(calculateEquivalencesSuperficielles(makeProperty({ has_wc: true })).total)
      .toBe(1 * EQUIVALENCES_SUPERFICIELLES.par_equipement.wc);
  });
  it('chauffage: pièces × 2 m²', () => {
    expect(
      calculateEquivalencesSuperficielles(
        makeProperty({ has_heated_rooms: true, heated_rooms_count: 4 })
      ).total
    ).toBe(4 * EQUIVALENCES_SUPERFICIELLES.par_piece.chauffage);
  });
  it('baignoires=0 ou has_heated_rooms sans compte => non comptés', () => {
    expect(calculateEquivalencesSuperficielles(makeProperty({ baignoires: 0 })).total).toBe(0);
    expect(
      calculateEquivalencesSuperficielles(makeProperty({ has_heated_rooms: true })).total
    ).toBe(0); // heated_rooms_count absent
  });
});

// =============================================================================
// FONCTIONS D'ESTIMATION (valeurs indicatives, non officielles DGFIP)
// =============================================================================

describe('Estimations indicatives par code postal', () => {
  it('coefficient localisation: Paris 2.5, défaut 1.2', () => {
    expect(estimateCoefficientLocalisation('75011')).toBe(2.5);
    expect(estimateCoefficientLocalisation('92100')).toBe(2.2);
    expect(estimateCoefficientLocalisation('12345')).toBe(1.2);
  });

  it('tarif m²: appartement vs maison selon département', () => {
    expect(estimateTarifM2('75011', 'apartment')).toBe(18.5);
    expect(estimateTarifM2('75011', 'house')).toBe(20.0);
    // département inconnu => valeurs plancher par type
    expect(estimateTarifM2('99999', 'apartment')).toBe(10.0);
    expect(estimateTarifM2('99999', 'house')).toBe(11.0);
  });
});

// =============================================================================
// CHAÎNE COMPLÈTE RVL — invariants bout-en-bout
// =============================================================================

describe('Calcul complet RVL — invariants supplémentaires', () => {
  it('mode RVL: la chaîne VLB → neutralisation → planchonnement → base est cohérente', () => {
    const property = makeProperty({
      p1_surface_principale: 90,
      p2_surface_secondaire_couverte: 20,
      tarif_m2: 11,
      coefficient_localisation: 1.4,
      etat_entretien: 'bon', // 1.10
      situation_generale: 'bonne', // +0.05
      situation_particuliere: 'normale', // 0
      vlc_1970_actualisee: 5000,
      taux_communal: 20,
      taux_intercommunal: 17.76,
      calculation_mode: 'rvl',
    });
    const r = calculateRVL(property);

    // surface pondérée = 90×1.0 + 20×0.5 = 100
    expect(r.surface_ponderee.total).toBeCloseTo(100, 6);
    const correctif = 1.1 + 0.05 + 0; // 1.15
    expect(r.details.coefficient_correcteur).toBeCloseTo(correctif, 10);
    // VLB = 100 × 11 × 1.4 × 1.15
    expect(r.vlb_brute).toBeCloseTo(100 * 11 * 1.4 * 1.15, 4);
    // neutralisée = VLB × 1.034
    expect(r.vlc_neutralisee).toBeCloseTo(r.vlb_brute * COEFFICIENT_NEUTRALISATION_DEFAUT_H, 4);
    // base = VL planchonnée × 50%
    expect(r.base_imposable).toBeCloseTo(
      r.planchonnement.vlc_apres_planchonnement * ABATTEMENT_FORFAITAIRE,
      4
    );
    // taux total = somme communal + interco
    expect(r.details.taux_total).toBeCloseTo(37.76, 6);
    expect(r.taxe_fonciere_estimee).toBeGreaterThan(0);
  });

  it('exonération totale 100% en bout de chaîne => taxe finale 0', () => {
    const r = calculateRVL(
      makeProperty({
        calculation_mode: 'rvl',
        vlc_1970_actualisee: 3000,
        taux_global: 37.76,
        exonerations: [{ type: 'totale', motif: 'Logement social', taux_exoneration: 100 }],
      })
    );
    expect(r.taxe_fonciere_estimee).toBe(0);
    expect(r.montant_apres_exoneration).toBeCloseTo(0, 6);
  });

  it('abattement spécial réduit la base avant application du taux', () => {
    const sans = calculateRVL(
      makeProperty({ calculation_mode: 'rvl', vlc_1970_actualisee: 3000, taux_global: 37.76 })
    );
    const avec = calculateRVL(
      makeProperty({
        calculation_mode: 'rvl',
        vlc_1970_actualisee: 3000,
        taux_global: 37.76,
        abattement_special: 30,
      })
    );
    expect(avec.base_imposable).toBeCloseTo(sans.base_imposable * 0.7, 6);
    expect(avec.taxe_fonciere_estimee).toBeLessThan(sans.taxe_fonciere_estimee);
  });

  it('mode VLC 1970 bout-en-bout: tranches + dépendances + correctif + équivalences', () => {
    const property = makeProperty({
      calculation_mode: 'vlc_1970',
      p1_surface_principale: 160,
      p2_surface_secondaire_couverte: 10,
      tarif_m2: 8.5,
      caractere_architectural: 'bon',
      impression_ensemble: 'assez_bon', // catégorie 4
      etat_entretien: 'assez_bon', // 1.00
      has_water: true, // +4 équivalences
      vlc_1970_actualisee: 0,
    });
    const r = calculateRVL(property);

    expect(r.calculation_mode).toBe('vlc_1970');
    // pas de neutralisation ni planchonnement en VLC 1970
    expect(r.vlc_neutralisee).toBeCloseTo(r.vlb_brute, 6);
    expect(r.planchonnement.planchonnement_applique).toBe(false);
    // détails VLC 1970 présents
    expect(r.details.vlc_1970_details?.surface_brute).toBeGreaterThan(0);
    expect(r.details.vlc_1970_details?.correctif_ensemble).toBeCloseTo(1.0, 10);
    // équivalences ajoutées à la surface nette
    expect(r.equivalences_superficielles?.total).toBe(4);
  });
});
