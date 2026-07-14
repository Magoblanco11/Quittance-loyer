/**
 * TESTS SNAPSHOT — PROTECTION DES COEFFICIENTS ET FORMULES
 *
 * Ce fichier verrouille toutes les tables de coefficients légaux.
 * Tout commit modifiant silencieusement une valeur fait échouer ces tests.
 *
 * Pour valider un changement légal intentionnel (ex : nouveaux coefficients 2027) :
 *   npx vitest run --update-snapshots
 * puis commiter le fichier .snap mis à jour avec un message explicite.
 *
 * Bases légales couvertes :
 *   - Art. 324 O-R annexe III CGI (VLC 1970)
 *   - Art. 1518 A bis CGI (RVL post-2017)
 *   - Art. 1518 bis CGI (coefficients de revalorisation annuels)
 *   - BOFiP IF-TFB-20-10-20-50 §160, §270-280, §380
 *   - Art. 232 CGI (TLV)
 *   - Art. 1383-0 B CGI (exonération rénovation)
 *   - Art. 1388, 1521-1522 CGI (TEOM)
 *   - Art. 1407 ter CGI (TH résidence secondaire)
 */

import { describe, it, expect } from 'vitest';

// ─── vlcCalculations.ts ───────────────────────────────────────────────────────
import {
  TARIFS_1970,
  COEFFICIENTS_IMPORTANCE_MAISONS,
  COEFFICIENTS_IMPORTANCE_COLLECTIFS,
  COEFFICIENTS_PONDERATION_DEPENDANCES,
  COEFFICIENTS_ENTRETIEN,
  EQUIVALENCES_SUPERFICIELLES,
  COEFFICIENT_REVALORISATION_2026 as COEF_REVALO_2026_VLC,
  COEFFICIENTS_ACTUALISATION,
  DEFAULT_TAX_RATES,
} from '../vlcCalculations';

// ─── vlcHabitationCalculations.ts ────────────────────────────────────────────
import {
  CATEGORIES_HABITATION,
  COEFFICIENTS_DEPENDANCES_STANDARD,
  COEFFICIENTS_DEPENDANCES_GRANDES_VILLES,
  COEFFICIENTS_DEPENDANCES_ISOLEES,
  TARIFS_PISCINES,
  COEFFICIENT_PISCINE_CHAUFFEE,
  COEFFICIENT_SURFACE_MANSARDEE,
  PLAFOND_SITUATION_DEPENDANCES_ISOLEES,
  COEFFICIENTS_SITUATION_GENERALE,
  COEFFICIENTS_SITUATION_PARTICULIERE,
  ABATTEMENT_FORFAITAIRE,
  FRAIS_GESTION,
  COEFFICIENT_REVALORISATION_2026 as COEF_REVALO_2026_HABITATION,
} from '../vlcHabitationCalculations';

// ─── rvlCalculations.ts ───────────────────────────────────────────────────────
import {
  PONDERATIONS_SURFACES,
  COEFFICIENTS_ETAT_ENTRETIEN,
  COEFFICIENTS_CARACTERE,
  COEFFICIENTS_IMPRESSION,
  COEFFICIENTS_SITUATION_GENERALE as RVL_SIT_GEN,
  COEFFICIENTS_SITUATION_PARTICULIERE as RVL_SIT_PAR,
  ABATTEMENT_FORFAITAIRE as RVL_ABATTEMENT,
  COEFFICIENT_NEUTRALISATION_DEFAUT_H,
} from '../rvlCalculations';

// ─── departementCoefficientsService.ts ───────────────────────────────────────
import {
  DEPARTEMENT_DEPENDANCES_OVERRIDES,
} from '../departementCoefficientsService';

// ─── coefficientsActualisationService.ts ─────────────────────────────────────
import {
  COEFFICIENTS_ACTUALISATION_DEPARTEMENT,
} from '../coefficientsActualisationService';

// ─── coefficientsRevalorisationService.ts ────────────────────────────────────
import {
  COEFFICIENTS_REVALORISATION_ANNUELS,
  COEFFICIENTS_REVALORISATION_CUMULES,
  COEFFICIENT_REVALORISATION_2026 as COEF_REVALO_2026_SERVICE,
} from '../coefficientsRevalorisationService';

// ─── tlvCalculations.ts ───────────────────────────────────────────────────────
import {
  TAUX_TLV_PREMIERE_ANNEE,
  TAUX_TLV_ANNEES_SUIVANTES,
  SEUIL_TRAVAUX_EXONERATION,
} from '../tlvCalculations';

// ─── teomCalculations.ts ─────────────────────────────────────────────────────
import {
  ABATTEMENT_BASE as TEOM_ABATTEMENT_BASE,
} from '../teomCalculations';

// ─── exonerationRenovationService.ts ─────────────────────────────────────────
import {
  SEUIL_DEPENSES_1_AN,
  SEUIL_DEPENSES_3_ANS,
  ANNEE_ACHEVEMENT_LIMITE,
  DUREE_EXONERATION,
  DELAI_NON_RENOUVELLEMENT,
  TAUX_EXONERATION_MIN,
  TAUX_EXONERATION_MAX,
  TRAVAUX_ELIGIBLES,
} from '../exonerationRenovationService';

// ─── thResidenceSecondaireCalculations.ts ─────────────────────────────────────
import {
  MAJORATION_MIN,
  MAJORATION_MAX,
} from '../thResidenceSecondaireCalculations';

// =============================================================================
// vlcCalculations.ts — Art. 324 O-R annexe III CGI
// =============================================================================

describe('vlcCalculations.ts — Art. 324 O-R annexe III CGI', () => {
  it('TARIFS_1970 — 8 catégories (€/m²)', () => {
    expect(TARIFS_1970).toMatchSnapshot();
  });

  it('COEFFICIENTS_IMPORTANCE_MAISONS — 8 catégories maisons', () => {
    expect(COEFFICIENTS_IMPORTANCE_MAISONS).toMatchSnapshot();
  });

  it('COEFFICIENTS_IMPORTANCE_COLLECTIFS — 8 catégories collectifs', () => {
    expect(COEFFICIENTS_IMPORTANCE_COLLECTIFS).toMatchSnapshot();
  });

  it('COEFFICIENTS_PONDERATION_DEPENDANCES — terrasse/cave/garage etc.', () => {
    expect(COEFFICIENTS_PONDERATION_DEPENDANCES).toMatchSnapshot();
  });

  it('COEFFICIENTS_ENTRETIEN — 5 états (excellent→médiocre)', () => {
    expect(COEFFICIENTS_ENTRETIEN).toMatchSnapshot();
  });

  it('EQUIVALENCES_SUPERFICIELLES — confort eau/gaz/équipements', () => {
    expect(EQUIVALENCES_SUPERFICIELLES).toMatchSnapshot();
  });

  it('COEFFICIENTS_ACTUALISATION — zones géographiques (paris/lyon/marseille/défaut)', () => {
    expect(COEFFICIENTS_ACTUALISATION).toMatchSnapshot();
  });

  it('DEFAULT_TAX_RATES — taux par défaut municipal/intercommunal', () => {
    expect(DEFAULT_TAX_RATES).toMatchSnapshot();
  });

  it('COEFFICIENT_REVALORISATION_2026 = 3.825 (Art. 1518 bis CGI)', () => {
    expect(COEF_REVALO_2026_VLC).toBe(3.825);
  });
});

// =============================================================================
// vlcHabitationCalculations.ts — BOFiP IF-TFB-20-10-20-50
// =============================================================================

describe('vlcHabitationCalculations.ts — BOFiP IF-TFB-20-10-20-50', () => {
  it('CATEGORIES_HABITATION — 8 catégories avec tarif_reference et tarif_communal', () => {
    expect(CATEGORIES_HABITATION).toMatchSnapshot();
  });

  it('COEFFICIENTS_DEPENDANCES_STANDARD — zones < 100k hab (§160)', () => {
    expect(COEFFICIENTS_DEPENDANCES_STANDARD).toMatchSnapshot();
  });

  it('COEFFICIENTS_DEPENDANCES_GRANDES_VILLES — zones ≥ 100k hab (§280)', () => {
    expect(COEFFICIENTS_DEPENDANCES_GRANDES_VILLES).toMatchSnapshot();
  });

  it('COEFFICIENTS_DEPENDANCES_ISOLEES — dépendances détachées (Art. 324 D)', () => {
    expect(COEFFICIENTS_DEPENDANCES_ISOLEES).toMatchSnapshot();
  });

  it('TARIFS_PISCINES — par catégorie', () => {
    expect(TARIFS_PISCINES).toMatchSnapshot();
  });

  it('COEFFICIENTS_SITUATION_GENERALE — très_bonne/bonne/normale/médiocre/mauvaise', () => {
    expect(COEFFICIENTS_SITUATION_GENERALE).toMatchSnapshot();
  });

  it('COEFFICIENTS_SITUATION_PARTICULIERE — très_favorable→très_défavorable', () => {
    expect(COEFFICIENTS_SITUATION_PARTICULIERE).toMatchSnapshot();
  });

  it('PLAFOND_SITUATION_DEPENDANCES_ISOLEES = 0.05 (BOFiP §380)', () => {
    expect(PLAFOND_SITUATION_DEPENDANCES_ISOLEES).toBe(0.05);
  });

  it('COEFFICIENT_SURFACE_MANSARDEE', () => {
    expect(COEFFICIENT_SURFACE_MANSARDEE).toMatchSnapshot();
  });

  it('COEFFICIENT_PISCINE_CHAUFFEE', () => {
    expect(COEFFICIENT_PISCINE_CHAUFFEE).toMatchSnapshot();
  });

  it('ABATTEMENT_FORFAITAIRE (RVL)', () => {
    expect(ABATTEMENT_FORFAITAIRE).toMatchSnapshot();
  });

  it('FRAIS_GESTION', () => {
    expect(FRAIS_GESTION).toMatchSnapshot();
  });

  it('COEFFICIENT_REVALORISATION_2026 = 3.825', () => {
    expect(COEF_REVALO_2026_HABITATION).toBe(3.825);
  });

  // Invariants critiques — valeurs nommées littéralement
  it('garage_attenant = 0.60 dans zones standard (§160 BOFiP)', () => {
    expect(COEFFICIENTS_DEPENDANCES_STANDARD.garages_attenants).toBe(0.60);
  });

  it('garage_detache = 0.60 dans dépendances isolées (Art. 324 D)', () => {
    expect(COEFFICIENTS_DEPENDANCES_ISOLEES.garage_detache).toBe(0.60);
  });

  it('cave grandes villes = 0.40, standard = 0.20 (§280 BOFiP)', () => {
    expect(COEFFICIENTS_DEPENDANCES_GRANDES_VILLES.caves).toBe(0.40);
    expect(COEFFICIENTS_DEPENDANCES_STANDARD.caves).toBe(0.20);
  });

  it('terrasse grandes villes = 0.50, standard = 0.20', () => {
    expect(COEFFICIENTS_DEPENDANCES_GRANDES_VILLES.terrasses).toBe(0.50);
    expect(COEFFICIENTS_DEPENDANCES_STANDARD.terrasses).toBe(0.20);
  });

  it('loggia grandes villes = 0.50, standard = 0.20 (alignée sur terrasses)', () => {
    expect(COEFFICIENTS_DEPENDANCES_GRANDES_VILLES.loggias).toBe(0.50);
    expect(COEFFICIENTS_DEPENDANCES_STANDARD.loggias).toBe(0.20);
  });
});

// =============================================================================
// departementCoefficientsService.ts — Codifications départementales (SIP)
// =============================================================================
describe('departementCoefficientsService.ts — codifications départementales', () => {
  it('DEPARTEMENT_DEPENDANCES_OVERRIDES — codification SIP 91 (Essonne)', () => {
    expect(DEPARTEMENT_DEPENDANCES_OVERRIDES).toMatchSnapshot();
  });

  it('91 : garage détaché = 0.50, grenier simple = 0.30 / aménageable = 0.60', () => {
    expect(DEPARTEMENT_DEPENDANCES_OVERRIDES['91'].dependances_isolees?.garage_detache).toBe(0.50);
    expect(DEPARTEMENT_DEPENDANCES_OVERRIDES['91'].dependances?.greniers).toBe(0.30);
    expect(DEPARTEMENT_DEPENDANCES_OVERRIDES['91'].grenier_amenageable).toBe(0.60);
  });
});

// =============================================================================
// rvlCalculations.ts — Art. 1518 A bis CGI
// =============================================================================

describe('rvlCalculations.ts — Art. 1518 A bis CGI', () => {
  it('PONDERATIONS_SURFACES — P1/P2/P3/P4', () => {
    expect(PONDERATIONS_SURFACES).toMatchSnapshot();
  });

  it('COEFFICIENTS_ETAT_ENTRETIEN — 5 états', () => {
    expect(COEFFICIENTS_ETAT_ENTRETIEN).toMatchSnapshot();
  });

  it('COEFFICIENTS_CARACTERE — architectural', () => {
    expect(COEFFICIENTS_CARACTERE).toMatchSnapshot();
  });

  it('COEFFICIENTS_IMPRESSION — 8 niveaux', () => {
    expect(COEFFICIENTS_IMPRESSION).toMatchSnapshot();
  });

  it('COEFFICIENTS_SITUATION_GENERALE (RVL)', () => {
    expect(RVL_SIT_GEN).toMatchSnapshot();
  });

  it('COEFFICIENTS_SITUATION_PARTICULIERE (RVL)', () => {
    expect(RVL_SIT_PAR).toMatchSnapshot();
  });

  it('ABATTEMENT_FORFAITAIRE (RVL) = 0.50', () => {
    expect(RVL_ABATTEMENT).toBe(0.50);
  });

  it('COEFFICIENT_NEUTRALISATION_DEFAUT_H = 1.034', () => {
    expect(COEFFICIENT_NEUTRALISATION_DEFAUT_H).toBe(1.034);
  });
});

// =============================================================================
// coefficientsActualisationService.ts — 95 départements + DOM-TOM
// =============================================================================

describe('coefficientsActualisationService.ts — 95 départements + DOM-TOM', () => {
  it('COEFFICIENTS_ACTUALISATION_DEPARTEMENT — table complète', () => {
    expect(COEFFICIENTS_ACTUALISATION_DEPARTEMENT).toMatchSnapshot();
  });

  // Invariants clés nommés (repères faciles pour un auditeur)
  it('Paris (75) = 1.89', () => {
    expect(COEFFICIENTS_ACTUALISATION_DEPARTEMENT['75']).toBe(1.89);
  });

  it('Hauts-de-Seine (92) = 1.90 (plus élevé de France métro)', () => {
    expect(COEFFICIENTS_ACTUALISATION_DEPARTEMENT['92']).toBe(1.90);
  });

  it('DOM-TOM = 1.50 (uniformes)', () => {
    expect(COEFFICIENTS_ACTUALISATION_DEPARTEMENT['971']).toBe(1.50); // Guadeloupe
    expect(COEFFICIENTS_ACTUALISATION_DEPARTEMENT['972']).toBe(1.50); // Martinique
    expect(COEFFICIENTS_ACTUALISATION_DEPARTEMENT['973']).toBe(1.50); // Guyane
    expect(COEFFICIENTS_ACTUALISATION_DEPARTEMENT['974']).toBe(1.50); // La Réunion
  });
});

// =============================================================================
// coefficientsRevalorisationService.ts — Art. 1518 bis CGI (historique 1981→2026)
// =============================================================================

describe('coefficientsRevalorisationService.ts — Art. 1518 bis CGI', () => {
  it('COEFFICIENTS_REVALORISATION_ANNUELS — 1981→2026', () => {
    expect(COEFFICIENTS_REVALORISATION_ANNUELS).toMatchSnapshot();
  });

  it('COEFFICIENTS_REVALORISATION_CUMULES — 2020→2026', () => {
    expect(COEFFICIENTS_REVALORISATION_CUMULES).toMatchSnapshot();
  });

  it('COEFFICIENT_REVALORISATION_2026 = 3.825', () => {
    expect(COEF_REVALO_2026_SERVICE).toBe(3.825);
  });

  // Valeurs récentes critiques
  it('revalorisation 2025 = 1.017', () => {
    expect(COEFFICIENTS_REVALORISATION_ANNUELS[2025]).toBe(1.017);
  });

  it('revalorisation 2026 = 1.008', () => {
    expect(COEFFICIENTS_REVALORISATION_ANNUELS[2026]).toBe(1.008);
  });

  it('cumulé 2026 = 3.825', () => {
    expect(COEFFICIENTS_REVALORISATION_CUMULES[2026]).toBe(3.825);
  });
});

// =============================================================================
// tlvCalculations.ts — Art. 232 CGI (Taxe sur logements vacants)
// =============================================================================

describe('tlvCalculations.ts — Art. 232 CGI', () => {
  it('TAUX_TLV_PREMIERE_ANNEE = 17 (17% — valeur entière dans le code)', () => {
    expect(TAUX_TLV_PREMIERE_ANNEE).toBe(17);
  });

  it('TAUX_TLV_ANNEES_SUIVANTES = 34 (34% — valeur entière dans le code)', () => {
    expect(TAUX_TLV_ANNEES_SUIVANTES).toBe(34);
  });

  it('SEUIL_TRAVAUX_EXONERATION', () => {
    expect(SEUIL_TRAVAUX_EXONERATION).toMatchSnapshot();
  });
});

// =============================================================================
// teomCalculations.ts — Art. 1388, 1521-1522 CGI
// =============================================================================

describe('teomCalculations.ts — Art. 1388, 1521-1522 CGI', () => {
  it('ABATTEMENT_BASE = 0.5 (50%)', () => {
    expect(TEOM_ABATTEMENT_BASE).toBe(0.5);
  });
});

// =============================================================================
// exonerationRenovationService.ts — Art. 1383-0 B CGI
// =============================================================================

describe('exonerationRenovationService.ts — Art. 1383-0 B CGI', () => {
  it('SEUIL_DEPENSES_1_AN = 10000 €', () => {
    expect(SEUIL_DEPENSES_1_AN).toBe(10000);
  });

  it('SEUIL_DEPENSES_3_ANS = 15000 €', () => {
    expect(SEUIL_DEPENSES_3_ANS).toBe(15000);
  });

  it('ANNEE_ACHEVEMENT_LIMITE = 1989', () => {
    expect(ANNEE_ACHEVEMENT_LIMITE).toBe(1989);
  });

  it('DUREE_EXONERATION = 3 ans', () => {
    expect(DUREE_EXONERATION).toBe(3);
  });

  it('DELAI_NON_RENOUVELLEMENT = 10 ans', () => {
    expect(DELAI_NON_RENOUVELLEMENT).toBe(10);
  });

  it('TAUX_EXONERATION_MIN et MAX (valeurs stockées dans le code)', () => {
    expect(TAUX_EXONERATION_MIN).toMatchSnapshot();
    expect(TAUX_EXONERATION_MAX).toMatchSnapshot();
  });

  it('TRAVAUX_ELIGIBLES — liste complète des travaux éligibles', () => {
    expect(TRAVAUX_ELIGIBLES).toMatchSnapshot();
  });
});

// =============================================================================
// thResidenceSecondaireCalculations.ts — Art. 1407 ter CGI
// =============================================================================

describe('thResidenceSecondaireCalculations.ts — Art. 1407 ter CGI', () => {
  it('MAJORATION_MIN = 5 (5% — valeur entière dans le code)', () => {
    expect(MAJORATION_MIN).toBe(5);
  });

  it('MAJORATION_MAX = 60 (60% — valeur entière dans le code)', () => {
    expect(MAJORATION_MAX).toBe(60);
  });
});

// =============================================================================
// Cohérence inter-fichiers — les constantes 2026 doivent être identiques
// =============================================================================

describe('Cohérence inter-fichiers — coefficient 2026', () => {
  it('COEFFICIENT_REVALORISATION_2026 identique dans vlcCalculations, vlcHabitationCalculations et coefficientsRevalorisationService', () => {
    expect(COEF_REVALO_2026_VLC).toBe(COEF_REVALO_2026_HABITATION);
    expect(COEF_REVALO_2026_VLC).toBe(COEF_REVALO_2026_SERVICE);
    expect(COEF_REVALO_2026_VLC).toBe(3.825);
  });
});
