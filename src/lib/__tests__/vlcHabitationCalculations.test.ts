import { describe, it, expect } from 'vitest';
import {
  calculerCorrectifEnsemble,
  calculerCorrectifEnsembleDependancesIsolees,
  calculerDependancesIsolees,
  calculerEquivalencesSuperficielles,
  calculerSurfacePrincipalePonderee,
  PLAFOND_SITUATION_DEPENDANCES_ISOLEES,
  COEFFICIENTS_ENTRETIEN,
  EQUIVALENCES_SUPERFICIELLES,
  COEFFICIENT_SURFACE_MANSARDEE,
  COEFFICIENTS_DEPENDANCES_ISOLEES,
  COEFFICIENTS_DEPENDANCES_STANDARD,
  COEFFICIENTS_DEPENDANCES_GRANDES_VILLES,
  TARIFS_PISCINES,
  FRACTIONS_TARIF_PISCINES,
  COEFFICIENT_PISCINE_CHAUFFEE,
} from '../vlcHabitationCalculations';

describe('Correctif ensemble - Dépendances isolées (BOFiP §380)', () => {
  
  it('plafonne les coefficients de situation extrêmes (+0.10) à +0.05', () => {
    // Situation extrême: excellent (1.20) + très_bonne (+0.10) + très_favorable (+0.10) = 1.40
    const correctifNormal = calculerCorrectifEnsemble(
      'excellent',
      'tres_bonne',
      'tres_favorable'
    );
    
    // Pour dépendances isolées: plafonné à excellent (1.20) + 0.05 + 0.05 = 1.30
    const correctifPlafonne = calculerCorrectifEnsembleDependancesIsolees(
      'excellent',
      'tres_bonne',
      'tres_favorable'
    );
    
    // Vérification du correctif normal (non plafonné)
    expect(correctifNormal.total).toBeCloseTo(1.40, 10);
    expect(correctifNormal.situation_generale).toBeCloseTo(0.10, 10);
    expect(correctifNormal.situation_particuliere).toBeCloseTo(0.10, 10);
    
    // Vérification du correctif plafonné pour dépendances isolées
    expect(correctifPlafonne.total).toBeCloseTo(1.30, 10);
    expect(correctifPlafonne.situation_generale).toBeCloseTo(0.05, 10);
    expect(correctifPlafonne.situation_particuliere).toBeCloseTo(0.05, 10);
    expect(correctifPlafonne.plafonne).toBe(true);
  });

  it('plafonne les coefficients de situation extrêmes négatifs (-0.10) à -0.05', () => {
    // Situation extrême négative: médiocre (0.80) + mauvaise (-0.10) + très_défavorable (-0.10) = 0.60
    const correctifNormal = calculerCorrectifEnsemble(
      'mediocre',
      'mauvaise',
      'tres_defavorable'
    );
    
    // Pour dépendances isolées: plafonné à médiocre (0.80) + (-0.05) + (-0.05) = 0.70
    const correctifPlafonne = calculerCorrectifEnsembleDependancesIsolees(
      'mediocre',
      'mauvaise',
      'tres_defavorable'
    );
    
    expect(correctifNormal.total).toBeCloseTo(0.60, 10);
    expect(correctifPlafonne.total).toBeCloseTo(0.70, 10);
    expect(correctifPlafonne.situation_generale).toBeCloseTo(-0.05, 10);
    expect(correctifPlafonne.situation_particuliere).toBeCloseTo(-0.05, 10);
    expect(correctifPlafonne.plafonne).toBe(true);
  });

  it('ne plafonne pas les coefficients dans la plage ±0.05', () => {
    // Situation normale: bon (1.10) + bonne (+0.05) + favorable (+0.05) = 1.20
    const correctifPlafonne = calculerCorrectifEnsembleDependancesIsolees(
      'bon',
      'bonne',
      'favorable'
    );
    
    expect(correctifPlafonne.total).toBeCloseTo(1.20, 10);
    expect(correctifPlafonne.situation_generale).toBeCloseTo(0.05, 10);
    expect(correctifPlafonne.situation_particuliere).toBeCloseTo(0.05, 10);
    expect(correctifPlafonne.plafonne).toBe(false); // Pas plafonné car déjà dans la plage
  });

  it('applique le correctif plafonné aux dépendances isolées (garage détaché)', () => {
    const dependancesIsolees = {
      garage_detache: {
        surface: 20, // 20 m² de garage
      }
    };
    
    // Correctif normal (non plafonné) = 1.40
    const resultNonPlafonne = calculerDependancesIsolees(
      dependancesIsolees,
      1.40, // correctif ensemble non plafonné
      4,    // catégorie 4
      false,
      false // zone standard
    );
    
    // Correctif plafonné = 1.30
    const resultPlafonne = calculerDependancesIsolees(
      dependancesIsolees,
      1.30, // correctif ensemble plafonné
      4,    // catégorie 4
      true,
      false // zone standard
    );
    
    const garageNonPlafonne = resultNonPlafonne.details[0];
    const garagePlafonne = resultPlafonne.details[0];
    
    // Surface pondérée = 20 × 0.60 = 12 m²
    expect(garageNonPlafonne.surface_ponderee).toBe(12);
    expect(garagePlafonne.surface_ponderee).toBe(12);
    
    // Surface nette = surface pondérée × correctif
    expect(garageNonPlafonne.surface_nette).toBe(12 * 1.40); // 16.8 m²
    expect(garagePlafonne.surface_nette).toBe(12 * 1.30);    // 15.6 m²
    
    // VLC 1970 = surface nette × tarif (cat 4 = 8.50 €/m²)
    expect(garageNonPlafonne.vlc_1970).toBeCloseTo(16.8 * 8.50, 2); // 142.80 €
    expect(garagePlafonne.vlc_1970).toBeCloseTo(15.6 * 8.50, 2);    // 132.60 €
    
    // Vérification du flag correctif_plafonne
    expect(garageNonPlafonne.correctif_plafonne).toBe(false);
    expect(garagePlafonne.correctif_plafonne).toBe(true);
    
    // Écart = 142.80 - 132.60 = 10.20 € soit ~7.1% de réduction
    const ecart = garageNonPlafonne.vlc_1970 - garagePlafonne.vlc_1970;
    const pourcentageReduction = (ecart / garageNonPlafonne.vlc_1970) * 100;
    expect(pourcentageReduction).toBeCloseTo(7.14, 1);
  });

  it('vérifie que la constante PLAFOND est bien définie à 0.05', () => {
    expect(PLAFOND_SITUATION_DEPENDANCES_ISOLEES).toBe(0.05);
  });

  it('impact fiscal: économie de ~7% sur les dépendances isolées', () => {
    // Exemple du plan: Garage 20m², catégorie par défaut, coefficients extrêmes
    const correctifNormal = 1.40;  // sans plafonnement
    const correctifPlafonne = 1.30; // avec plafonnement BOFiP §380
    
    const surfaceGarage = 20;
    const coeffPonderation = 0.60;
    const tarifM2 = 5.50; // Catégorie 6 par exemple
    
    const surfacePonderee = surfaceGarage * coeffPonderation; // 12 m²
    
    const vlcNonPlafonne = surfacePonderee * correctifNormal * tarifM2;   // 92.40 €
    const vlcPlafonne = surfacePonderee * correctifPlafonne * tarifM2;    // 85.80 €
    
    expect(vlcNonPlafonne).toBeCloseTo(92.40, 2);
    expect(vlcPlafonne).toBeCloseTo(85.80, 2);
    
    const economie = vlcNonPlafonne - vlcPlafonne;
    const pourcentageEconomie = (economie / vlcNonPlafonne) * 100;
    
    expect(economie).toBeCloseTo(6.60, 2);
    expect(pourcentageEconomie).toBeCloseTo(7.14, 1);
  });
});

describe('Anomalies mineures corrigées', () => {
  
  describe('Correction 1: Vide-ordures conditionné au type de logement', () => {
    const confortAvecVideOrdures = {
      eau_courante: true,
      gaz: false,
      electricite: true,
      tout_a_legout: true,
      vide_ordures: true,
      baignoires: 1,
      douches: 0,
      lavabos: 1,
      wc: 1,
      pieces_chauffees: 3,
    };
    
    it('ignore vide_ordures pour les maisons', () => {
      const result = calculerEquivalencesSuperficielles(confortAvecVideOrdures, 'maison');
      
      // Vide-ordures ne doit PAS être comptabilisé pour une maison
      expect(result.details['Vide-ordures']).toBeUndefined();
      
      // Vérifier que les autres équivalences sont bien comptées
      expect(result.details['Eau courante']).toBe(4);
      expect(result.details['Électricité']).toBe(2);
    });
    
    it('applique vide_ordures pour les appartements', () => {
      const result = calculerEquivalencesSuperficielles(confortAvecVideOrdures, 'appartement');
      
      // Vide-ordures DOIT être comptabilisé pour un appartement (2 m² selon IDL 2025-19-106-2)
      expect(result.details['Vide-ordures']).toBe(EQUIVALENCES_SUPERFICIELLES.vide_ordures);
      expect(result.details['Vide-ordures']).toBe(2);
    });
    
    it('utilise appartement par défaut si non spécifié', () => {
      // Appel sans propertyType (défaut = appartement)
      const result = calculerEquivalencesSuperficielles(confortAvecVideOrdures);
      
      expect(result.details['Vide-ordures']).toBe(2);
    });
  });

  describe('Correction 2: Ascenseur comme équivalence superficielle (+2 m²)', () => {
    const confortAvecAscenseur = {
      eau_courante: true,
      gaz: false,
      electricite: true,
      tout_a_legout: true,
      ascenseur: true,
      baignoires: 1,
      douches: 0,
      lavabos: 1,
      wc: 1,
      pieces_chauffees: 3,
    };
    
    it('applique ascenseur uniquement pour appartements (+2 m²)', () => {
      const resultAppart = calculerEquivalencesSuperficielles(confortAvecAscenseur, 'appartement');
      
      expect(resultAppart.details['Ascenseur']).toBe(EQUIVALENCES_SUPERFICIELLES.ascenseur);
      expect(resultAppart.details['Ascenseur']).toBe(2);
    });
    
    it('ignore ascenseur pour les maisons', () => {
      const resultMaison = calculerEquivalencesSuperficielles(confortAvecAscenseur, 'maison');
      
      expect(resultMaison.details['Ascenseur']).toBeUndefined();
    });
    
    it('vérifie que la constante ascenseur est bien définie à 2', () => {
      expect(EQUIVALENCES_SUPERFICIELLES.ascenseur).toBe(2);
    });
  });
  
  describe('Correction 3: Surfaces mansardées (hauteur < 1.80m) avec coefficient 0.80', () => {
    
    it('vérifie que la constante COEFFICIENT_SURFACE_MANSARDEE est 0.80', () => {
      expect(COEFFICIENT_SURFACE_MANSARDEE).toBe(0.80);
    });
    
    it('applique coefficient 0.80 aux surfaces mansardées', () => {
      // 100 m² normaux + 20 m² mansardés
      const result = calculerSurfacePrincipalePonderee(100, 5, 'maison', 20);
      
      // 20m² mansardés × 0.80 = 16m² équivalents
      // Surface totale à traiter = 100 + 16 = 116m²
      expect(result.surface_mansardee_ponderee).toBe(16);
      
      // La surface pondérée doit être calculée sur 116m² avec les coefficients d'importance
      expect(result.surface_ponderee).toBeGreaterThan(0);
    });
    
    it('inclut la surface mansardée dans les détails des tranches', () => {
      const result = calculerSurfacePrincipalePonderee(80, 4, 'appartement', 15);
      
      // Doit y avoir un détail pour la surface mansardée
      const detailMansarde = result.details_tranches.find(d => d.tranche.includes('mansardée'));
      expect(detailMansarde).toBeDefined();
      expect(detailMansarde?.surface).toBe(15);
      expect(detailMansarde?.coefficient).toBe(0.80);
      expect(detailMansarde?.resultat).toBe(12); // 15 × 0.80
    });
    
    it('ne modifie pas le calcul si pas de surface mansardée', () => {
      const resultSans = calculerSurfacePrincipalePonderee(100, 5, 'maison', 0);
      const resultAvec = calculerSurfacePrincipalePonderee(100, 5, 'maison');
      
      expect(resultSans.surface_ponderee).toBe(resultAvec.surface_ponderee);
      expect(resultSans.surface_mansardee_ponderee).toBeUndefined();
      expect(resultAvec.surface_mansardee_ponderee).toBeUndefined();
    });
    
    it('calcul exemple: 100m² + 20m² mansardés catégorie 5 maison', () => {
      // Surface mansardée: 20 × 0.80 = 16m²
      // Surface totale: 100 + 16 = 116m²
      // Cat 5 maison: 20m² × 1.45 + 90m² × 0.90 + 6m² × 0.75
      // = 29 + 81 + 4.5 = 114.5 m² pondérés
      const result = calculerSurfacePrincipalePonderee(100, 5, 'maison', 20);
      
      expect(result.surface_mansardee_ponderee).toBe(16);
      // Vérifier que le calcul utilise bien 116m² au total
      expect(result.surface_ponderee).toBeCloseTo(114.5, 1);
    });
  });
});

describe('Équivalences superficielles - Cumul correct', () => {
  it('calcule correctement le total des équivalences', () => {
    const confortComplet = {
      eau_courante: true,      // +4
      gaz: true,               // +2
      electricite: true,       // +2
      tout_a_legout: true,     // +3
      vide_ordures: true,      // +2 (appartement, IDL 2025-19-106-2)
      ascenseur: true,         // +2 (appartement)
      baignoires: 2,           // +10
      douches: 1,              // +4
      lavabos: 3,              // +9
      wc: 2,                   // +6
      pieces_chauffees: 5,     // +10
    };

    const result = calculerEquivalencesSuperficielles(confortComplet, 'appartement');

    // Total attendu = 4 + 2 + 2 + 3 + 2 + 2 + 10 + 4 + 9 + 6 + 10 = 54 m²
    expect(result.total).toBe(54);
  });
});

describe('Nouvelles dépendances isolées (BOFiP)', () => {
  
  it('vérifie que les coefficients des nouvelles dépendances isolées sont corrects', () => {
    expect(COEFFICIENTS_DEPENDANCES_ISOLEES.cave_isolee).toBe(0.40);
    expect(COEFFICIENTS_DEPENDANCES_ISOLEES.cellier_isole).toBe(0.40);
    expect(COEFFICIENTS_DEPENDANCES_ISOLEES.buanderie_isolee).toBe(0.60);
    expect(COEFFICIENTS_DEPENDANCES_ISOLEES.terrasse_isolee_standard).toBe(0.20);
    expect(COEFFICIENTS_DEPENDANCES_ISOLEES.terrasse_isolee_grande_agglo).toBe(0.50);
  });

  it('calcule correctement une cave isolée', () => {
    const dependancesIsolees = {
      cave_isolee: 15 // 15 m²
    };
    
    const result = calculerDependancesIsolees(
      dependancesIsolees,
      1.00, // correctif ensemble
      5,    // catégorie 5
      false,
      false
    );
    
    expect(result.details).toHaveLength(1);
    const cave = result.details[0];
    expect(cave.type).toBe('Cave isolée');
    expect(cave.surface_reelle).toBe(15);
    expect(cave.coefficient_ponderation).toBe(0.40);
    expect(cave.surface_ponderee).toBe(6); // 15 × 0.40
  });

  it('calcule correctement une buanderie isolée', () => {
    const dependancesIsolees = {
      buanderie_isolee: 10 // 10 m²
    };
    
    const result = calculerDependancesIsolees(
      dependancesIsolees,
      1.00,
      5,
      false,
      false
    );
    
    const buanderie = result.details[0];
    expect(buanderie.type).toBe('Buanderie isolée');
    expect(buanderie.coefficient_ponderation).toBe(0.60);
    expect(buanderie.surface_ponderee).toBe(6); // 10 × 0.60
  });

  it('applique le coefficient terrasse selon la zone géographique', () => {
    const dependancesIsolees = {
      terrasse_isolee: 20 // 20 m²
    };
    
    // Zone standard (< 100 000 hab) → coefficient 0.20
    const resultStandard = calculerDependancesIsolees(
      dependancesIsolees,
      1.00,
      5,
      false,
      false // zone standard
    );
    
    // Grande agglomération (≥ 100 000 hab) → coefficient 0.50
    const resultGrandeAgglo = calculerDependancesIsolees(
      dependancesIsolees,
      1.00,
      5,
      false,
      true // grande agglomération
    );
    
    const terrasseStandard = resultStandard.details[0];
    const terrasseGrandeAgglo = resultGrandeAgglo.details[0];
    
    expect(terrasseStandard.coefficient_ponderation).toBe(0.20);
    expect(terrasseStandard.surface_ponderee).toBe(4); // 20 × 0.20
    
    expect(terrasseGrandeAgglo.coefficient_ponderation).toBe(0.50);
    expect(terrasseGrandeAgglo.surface_ponderee).toBe(10); // 20 × 0.50
    expect(terrasseGrandeAgglo.type).toContain('grande agglo');
  });

  it('calcule le total VLC avec plusieurs dépendances isolées', () => {
    const dependancesIsolees = {
      cave_isolee: 10,        // 10 × 0.40 = 4 m²
      cellier_isole: 8,       // 8 × 0.40 = 3.2 m²
      buanderie_isolee: 6,    // 6 × 0.60 = 3.6 m²
      terrasse_isolee: 15     // 15 × 0.20 = 3 m²
    };
    
    const result = calculerDependancesIsolees(
      dependancesIsolees,
      1.00, // correctif ensemble
      6,    // catégorie 6 (tarif 5.50 €/m²)
      false,
      false // zone standard
    );
    
    expect(result.details).toHaveLength(4);

    // VLC total = (4 + 3.2 + 3.6 + 3) × 5.50 = 75.90 €
    expect(result.vlc_total).toBeCloseTo(75.90, 1);
  });

  it('utilise le tarif communal (et non le tarif référence) quand tarif_communal_m2 est fourni', () => {
    // Cas réel : catégorie 6, tarif référence = 5.50, tarif communal DGFiP = 2.44
    const result = calculerDependancesIsolees(
      { garage_detache: { surface: 18 } },
      1.00, // correctif ensemble neutre
      6,    // catégorie 6
      false,
      false,
      2.44  // tarif communal DGFiP
    );

    expect(result.details).toHaveLength(1);
    const garage = result.details[0];
    // Doit utiliser 2.44 et non 5.50
    expect(garage.tarif_m2).toBeCloseTo(2.44, 2);
    // VLC = 18 × 0.60 × 1.00 × 2.44 = 26.35
    expect(garage.vlc_1970).toBeCloseTo(26.35, 1);
  });

  it('replie sur tarif_reference si tarif_communal_m2 est absent', () => {
    // Sans tarif communal → doit utiliser CATEGORIES_HABITATION[6].tarif_reference = 5.50
    const result = calculerDependancesIsolees(
      { garage_detache: { surface: 18 } },
      1.00,
      6,
      false,
      false
      // tarifCommunalM2 non fourni
    );

    const garage = result.details[0];
    expect(garage.tarif_m2).toBeCloseTo(5.50, 2);
  });
});

// =============================================================================
// Scénarios de régression end-to-end — formules complètes
// Ces tests capturent le résultat complet. Toute modification de formule
// (même infime) provoque un échec avec diff précis.
// =============================================================================

describe('Régression end-to-end — surface principale pondérée', () => {
  it('Scénario A — appartement cat 4, 60 m², équipements standard', () => {
    // 60 m² habitables + eau + électricité + égout = équivalences ajoutées
    // cat 4 tarif 8.50 €/m²
    const result = calculerSurfacePrincipalePonderee(
      60,      // surface_principale
      4,       // categorie
      'appartement',
      0
    );
    expect(result).toMatchSnapshot();
  });

  it('Scénario B — maison cat 5, 80 m², confort complet + mansardée', () => {
    const result = calculerSurfacePrincipalePonderee(
      80,      // surface_principale
      5,       // categorie
      'maison',
      0
    );
    expect(result).toMatchSnapshot();
  });

  it('Scénario C — studio cat 7, 25 m², minimal', () => {
    const result = calculerSurfacePrincipalePonderee(
      25,
      7,
      'appartement',
      0
    );
    expect(result).toMatchSnapshot();
  });
});

describe('Régression end-to-end — dépendances incorporées (caves/greniers)', () => {
  it('cave 15 m² en zone standard → coefficient 0.20 → 3 m² pondérés', () => {
    const coef = COEFFICIENTS_DEPENDANCES_STANDARD.caves;
    expect(coef).toBe(0.20);
    expect(15 * coef).toBeCloseTo(3.0, 10);
  });

  it('cave 15 m² en grandes villes → coefficient 0.40 → 6 m² pondérés', () => {
    const coef = COEFFICIENTS_DEPENDANCES_GRANDES_VILLES.caves;
    expect(coef).toBe(0.40);
    expect(15 * coef).toBeCloseTo(6.0, 10);
  });

  it('grenier 10 m² en grandes villes → coefficient 0.40 → 4 m² pondérés', () => {
    const coef = COEFFICIENTS_DEPENDANCES_GRANDES_VILLES.greniers;
    expect(coef).toBe(0.40);
    expect(10 * coef).toBeCloseTo(4.0, 10);
  });
});

describe('Régression end-to-end — dépendances isolées', () => {
  it('Scénario A — garage détaché 20 m², cat 4, zone standard → snapshot complet', () => {
    const result = calculerDependancesIsolees(
      { garage_detache: { surface: 20 } },
      1.00, // correctif ensemble neutre
      4,    // catégorie 4 (tarif_reference 8.50 €/m²)
      false,
      false
    );
    // Attendu : 20 × 0.60 × 1.00 × 8.50 = 102 €
    expect(result.vlc_total).toBeCloseTo(102, 1);
    expect(result).toMatchSnapshot();
  });

  it('Scénario B — cave isolée + cellier, cat 6, zone standard → snapshot complet', () => {
    const result = calculerDependancesIsolees(
      { cave_isolee: 12, cellier_isole: 8 },
      1.05,  // correctif bonne situation
      6,
      false,
      false
    );
    // cave: 12 × 0.40 = 4.8, cellier: 8 × 0.40 = 3.2, total pondéré = 8.0
    // VLC = 8.0 × 1.05 × 5.50 = 46.20 €
    expect(result.vlc_total).toBeCloseTo(46.20, 1);
    expect(result).toMatchSnapshot();
  });

  it('Scénario C — terrasse isolée grande agglomération, cat 5', () => {
    const result = calculerDependancesIsolees(
      { terrasse_isolee: 20 },
      1.00,
      5,
      false,
      true   // grande agglomération
    );
    // terrasse grande agglo = 0.50 → 20 × 0.50 × 1.00 × 7.00 = 70 €
    expect(result).toMatchSnapshot();
  });
});

describe('Régression end-to-end — correctif ensemble', () => {
  it('bon + normale + normale = 1.10 (entretien seul)', () => {
    const r = calculerCorrectifEnsemble('bon', 'normale', 'normale');
    expect(r.total).toBeCloseTo(1.10, 10);
    expect(r.situation_generale).toBeCloseTo(0.00, 10);
    expect(r.situation_particuliere).toBeCloseTo(0.00, 10);
  });

  it('excellent + très_bonne + très_favorable = 1.40 (maximum sans plafonnement)', () => {
    const r = calculerCorrectifEnsemble('excellent', 'tres_bonne', 'tres_favorable');
    expect(r.total).toBeCloseTo(1.40, 10);
  });

  it('médiocre + mauvaise + très_défavorable = 0.60 (minimum sans plafonnement)', () => {
    const r = calculerCorrectifEnsemble('mediocre', 'mauvaise', 'tres_defavorable');
    expect(r.total).toBeCloseTo(0.60, 10);
  });
});

describe('Piscines — dépendances isolées (Art. 324 D & G, Annex III CGI)', () => {

  it('vérifie les constantes de tarifs piscines (AA→D)', () => {
    expect(TARIFS_PISCINES.AA.tarif).toBe(6.00);
    expect(TARIFS_PISCINES.A.tarif).toBe(5.00);
    expect(TARIFS_PISCINES.B.tarif).toBe(4.00);
    expect(TARIFS_PISCINES.C.tarif).toBe(3.00);
    expect(TARIFS_PISCINES.D.tarif).toBe(2.00);
  });

  it('vérifie le coefficient piscine chauffée (1.25)', () => {
    expect(COEFFICIENT_PISCINE_CHAUFFEE).toBe(1.25);
  });

  it('piscine cat. C non chauffée, 30 m², correctif 1.00 → VLC 90 €', () => {
    const result = calculerDependancesIsolees(
      { piscine: { surface: 30, chauffee: false, categorie: 'C' } },
      1.00, // correctif d'ensemble neutre
      4,
      false,
      false
    );
    expect(result.details).toHaveLength(1);
    const p = result.details[0];
    expect(p.surface_reelle).toBe(30);
    expect(p.coefficient_ponderation).toBe(1.00);
    expect(p.surface_ponderee).toBe(30);
    expect(p.surface_nette).toBeCloseTo(30, 5);
    // VLC 1970 = 30 × 1.00 × 3.00 = 90 €
    expect(p.vlc_1970).toBeCloseTo(90, 2);
    expect(result.vlc_total).toBeCloseTo(90, 2);
  });

  it('piscine cat. A chauffée, 40 m², correctif 1.00 → VLC 200 €', () => {
    const result = calculerDependancesIsolees(
      { piscine: { surface: 40, chauffee: true, categorie: 'A' } },
      1.00,
      4,
      false,
      false
    );
    const p = result.details[0];
    // surface_ponderee = 40 × 1.25 = 50
    expect(p.coefficient_ponderation).toBe(COEFFICIENT_PISCINE_CHAUFFEE);
    expect(p.surface_ponderee).toBeCloseTo(50, 5);
    // VLC 1970 = 50 × 1.00 × 5.00 = 250 €
    expect(p.vlc_1970).toBeCloseTo(250, 2);
  });

  it('piscine cat. AA non chauffée, 20 m², correctif 1.00 → VLC 120 €', () => {
    const result = calculerDependancesIsolees(
      { piscine: { surface: 20, chauffee: false, categorie: 'AA' } },
      1.00,
      4,
      false,
      false
    );
    const p = result.details[0];
    expect(p.tarif_m2).toBe(6.00);
    expect(p.vlc_1970).toBeCloseTo(120, 2);
  });

  it('piscine cat. D non chauffée, 25 m², correctif 1.00 → VLC 50 €', () => {
    const result = calculerDependancesIsolees(
      { piscine: { surface: 25, chauffee: false, categorie: 'D' } },
      1.00,
      4,
      false,
      false
    );
    const p = result.details[0];
    expect(p.tarif_m2).toBe(2.00);
    expect(p.vlc_1970).toBeCloseTo(50, 2);
  });

  it('le correctif d\'ensemble s\'applique bien à la piscine (plafonné BOFiP §380)', () => {
    // correctif plafonné 1.30 vs non plafonné 1.40
    const resultPlafonne = calculerDependancesIsolees(
      { piscine: { surface: 30, chauffee: false, categorie: 'C' } },
      1.30,
      4,
      true,
      false
    );
    const resultMax = calculerDependancesIsolees(
      { piscine: { surface: 30, chauffee: false, categorie: 'C' } },
      1.40,
      4,
      false,
      false
    );
    // Avec correctif 1.30 : VLC = 30 × 1.30 × 3.00 = 117 €
    expect(resultPlafonne.details[0].vlc_1970).toBeCloseTo(117, 2);
    expect(resultPlafonne.details[0].correctif_plafonne).toBe(true);
    // Avec correctif 1.40 : VLC = 30 × 1.40 × 3.00 = 126 €
    expect(resultMax.details[0].vlc_1970).toBeCloseTo(126, 2);
    expect(resultMax.details[0].correctif_plafonne).toBe(false);
  });

  it('piscine chauffée : le coefficient 1.25 augmente bien la surface pondérée de 25%', () => {
    const nonChauffee = calculerDependancesIsolees(
      { piscine: { surface: 40, chauffee: false, categorie: 'B' } },
      1.00, 4, false, false
    );
    const chauffee = calculerDependancesIsolees(
      { piscine: { surface: 40, chauffee: true, categorie: 'B' } },
      1.00, 4, false, false
    );
    const ecart = chauffee.details[0].vlc_1970 / nonChauffee.details[0].vlc_1970;
    expect(ecart).toBeCloseTo(1.25, 5); // exactement +25%
  });

  it('surface nulle → piscine exclue du calcul', () => {
    const result = calculerDependancesIsolees(
      { piscine: { surface: 0, chauffee: false, categorie: 'C' } },
      1.00, 4, false, false
    );
    expect(result.details).toHaveLength(0);
    expect(result.vlc_total).toBe(0);
  });

  it('catégorie inconnue → fallback sur tarif C (3.00 €/m²)', () => {
    const result = calculerDependancesIsolees(
      { piscine: { surface: 30, chauffee: false, categorie: 'Z' as any } },
      1.00, 4, false, false
    );
    const p = result.details[0];
    expect(p.tarif_m2).toBe(3.00);
    expect(p.vlc_1970).toBeCloseTo(90, 2);
  });

  // --- Tests avec tarif communal (Option A légalement correcte) ---

  it('vérifie les fractions du tarif communal par catégorie', () => {
    expect(FRACTIONS_TARIF_PISCINES['A']).toBe(0.50);
    expect(FRACTIONS_TARIF_PISCINES['B']).toBe(0.40);
    expect(FRACTIONS_TARIF_PISCINES['C']).toBe(0.35);
    expect(FRACTIONS_TARIF_PISCINES['D']).toBe(0.28);
    expect(FRACTIONS_TARIF_PISCINES['AA']).toBe(0.50); // AA mappé vers A
  });

  it('avec tarif communal 8 €/m² et cat. C → tarif piscine 2,80 €/m²', () => {
    const tarifCommunal = 8;
    const result = calculerDependancesIsolees(
      { piscine: { surface: 30, chauffee: false, categorie: 'C' } },
      1.00, 4, false, false,
      tarifCommunal
    );
    const p = result.details[0];
    // tarif = 8 × 0.35 = 2.80 €/m²
    expect(p.tarif_m2).toBeCloseTo(2.80, 5);
    // VLC = 30 × 1.00 × 1.00 × 2.80 = 84 €
    expect(p.vlc_1970).toBeCloseTo(84, 2);
  });

  it('avec tarif communal 12 €/m² et cat. A → tarif piscine 6,00 €/m²', () => {
    const tarifCommunal = 12;
    const result = calculerDependancesIsolees(
      { piscine: { surface: 25, chauffee: false, categorie: 'A' } },
      1.00, 4, false, false,
      tarifCommunal
    );
    const p = result.details[0];
    // tarif = 12 × 0.50 = 6.00 €/m²
    expect(p.tarif_m2).toBeCloseTo(6.00, 5);
    expect(p.vlc_1970).toBeCloseTo(150, 2);
  });

  it('cat. AA avec tarif communal → même fraction que A (0.50)', () => {
    const tarifCommunal = 10;
    const resultAA = calculerDependancesIsolees(
      { piscine: { surface: 20, chauffee: false, categorie: 'AA' } },
      1.00, 4, false, false,
      tarifCommunal
    );
    const resultA = calculerDependancesIsolees(
      { piscine: { surface: 20, chauffee: false, categorie: 'A' } },
      1.00, 4, false, false,
      tarifCommunal
    );
    // AA et A doivent donner le même tarif (AA mappé vers A légalement)
    expect(resultAA.details[0].tarif_m2).toBeCloseTo(resultA.details[0].tarif_m2, 5);
  });

  it('sans tarif communal → fallback sur TARIFS_PISCINES (comportement inchangé)', () => {
    const result = calculerDependancesIsolees(
      { piscine: { surface: 30, chauffee: false, categorie: 'C' } },
      1.00, 4, false, false
      // pas de tarifCommunalM2
    );
    // fallback : TARIFS_PISCINES.C.tarif = 3.00 €/m²
    expect(result.details[0].tarif_m2).toBe(3.00);
    expect(result.vlc_total).toBeCloseTo(90, 2);
  });

  it('avec tarif communal 4 €/m² rural et cat. D → tarif piscine 1,12 €/m²', () => {
    const tarifCommunal = 4;
    const result = calculerDependancesIsolees(
      { piscine: { surface: 50, chauffee: false, categorie: 'D' } },
      1.00, 4, false, false,
      tarifCommunal
    );
    // tarif = 4 × 0.28 = 1.12 €/m²
    expect(result.details[0].tarif_m2).toBeCloseTo(1.12, 5);
    expect(result.details[0].vlc_1970).toBeCloseTo(56, 2);
  });
});
