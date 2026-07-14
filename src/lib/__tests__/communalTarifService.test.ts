import { describe, it, expect } from 'vitest';
import {
  CommunalTarifService,
  type CategoryTarif,
  type DataSource,
  type TarifsDependances,
} from '../communalTarifService';

/**
 * Suite de garde-fous du service de tarifs communaux (€/m² — Art. 1496 CGI).
 *
 * ⚠️ Ces tarifs alimentent les valeurs locatives transmises aux impôts.
 * Toute mutation silencieuse de l'attribution légale ou des transformations
 * pures (parsing code INSEE, calcul de moyenne) doit faire échouer la CI.
 *
 * Périmètre = parties DÉTERMINISTES uniquement (aucun appel réseau). Les méthodes
 * `private static` sont présentes au runtime et accédées via bracket typé.
 */

// Accès typé aux helpers purs (private au sens TypeScript seulement).
const Svc = CommunalTarifService as unknown as {
  parseCodeInsee(
    codeInsee: string
  ): { departement: string; codeCommune: number; codeCommuneStr: string } | null;
  calculateAverageTarifFromCategories(categories: CategoryTarif[]): number;
  calculateAverageTarif(records: unknown[]): number;
};

describe('Attribution de la source officielle (snapshot légal)', () => {
  it('verrouille les métadonnées DGFIP transmises aux impôts', () => {
    const source: DataSource = CommunalTarifService.getSourceInfo();
    expect(source).toEqual({
      name: 'API Tarifs Locatifs DGFIP',
      producer: 'Direction Générale des Finances Publiques (DGFIP)',
      url: 'https://data.economie.gouv.fr',
      dataset: 'descriptif-tarifs-des-locaux-d-habitation_2024',
      license: 'Licence Ouverte v2.0 (Etalab)',
      legalBasis: 'Article 1496 du Code Général des Impôts',
      referenceDate: '1er janvier 1970 (métropole)',
    });
  });

  it('retourne une copie défensive (pas la constante interne)', () => {
    const a = CommunalTarifService.getSourceInfo();
    const b = CommunalTarifService.getSourceInfo();
    expect(a).not.toBe(b);
    expect(a).toEqual(b);
  });

  it('année du dataset = 2024 et cohérente avec le nom du dataset', () => {
    expect(CommunalTarifService.getDatasetYear()).toBe(2024);
    expect(CommunalTarifService.getSourceInfo().dataset).toContain('2024');
  });
});

describe('parseCodeInsee — département + commande commune', () => {
  it('cas standard: Paris 75056 => dept 75, commune 56, str "056"', () => {
    expect(Svc.parseCodeInsee('75056')).toEqual({
      departement: '75',
      codeCommune: 56,
      codeCommuneStr: '056',
    });
  });

  it('Corse 2A: 2A004 => dept "2A", commune 4, str "004"', () => {
    expect(Svc.parseCodeInsee('2A004')).toEqual({
      departement: '2A',
      codeCommune: 4,
      codeCommuneStr: '004',
    });
  });

  it('Corse 2B: 2B033 => dept "2B", commune 33, str "033"', () => {
    expect(Svc.parseCodeInsee('2B033')).toEqual({
      departement: '2B',
      codeCommune: 33,
      codeCommuneStr: '033',
    });
  });

  it('DOM: 97411 => dept "97", str "411" (2 premiers chiffres = département)', () => {
    expect(Svc.parseCodeInsee('97411')).toEqual({
      departement: '97',
      codeCommune: 411,
      codeCommuneStr: '411',
    });
  });

  it('retourne null pour un code trop court (< 4 caractères)', () => {
    expect(Svc.parseCodeInsee('750')).toBeNull();
    expect(Svc.parseCodeInsee('')).toBeNull();
  });

  it('retourne null quand le code commune n’est pas numérique', () => {
    expect(Svc.parseCodeInsee('75XYZ')).toBeNull();
  });
});

describe('calculateAverageTarifFromCategories — moyenne €/m²', () => {
  const cat = (vl: number): CategoryTarif => ({
    categorie: '5',
    vl_au_m2: vl,
    nature_locaux: 'M',
  });

  it('moyenne simple de catégories valides', () => {
    expect(Svc.calculateAverageTarifFromCategories([cat(10), cat(20)])).toBe(15);
  });

  it('arrondit à 2 décimales', () => {
    // (10 + 10 + 11) / 3 = 10.333… => 10.33
    expect(Svc.calculateAverageTarifFromCategories([cat(10), cat(10), cat(11)])).toBe(10.33);
  });

  it('ignore les tarifs nuls ou négatifs', () => {
    expect(Svc.calculateAverageTarifFromCategories([cat(10), cat(0), cat(-5)])).toBe(10);
  });

  it('retourne 0 pour une liste vide ou sans tarif valide', () => {
    expect(Svc.calculateAverageTarifFromCategories([])).toBe(0);
    expect(Svc.calculateAverageTarifFromCategories([cat(0), cat(-1)])).toBe(0);
  });
});

describe('calculateAverageTarif (legacy) — parsing brut DGFIP', () => {
  it('moyenne des tarifs numériques bruts', () => {
    expect(Svc.calculateAverageTarif([{ vl_au_m2: 10 }, { vl_au_m2: 20 }])).toBe(15);
  });

  it('reconnaît les variantes de nom de champ', () => {
    const avg = Svc.calculateAverageTarif([
      { vl_au_m2: 10 },
      { VL_au_m2: 20 },
      { 'Valeur locative au m²': 30 },
    ]);
    expect(avg).toBe(20);
  });

  it('accepte les chaînes décimales à point', () => {
    expect(Svc.calculateAverageTarif([{ vl_au_m2: '1.50' }, { vl_au_m2: '2.50' }])).toBe(2);
  });

  it('LIMITATION CONNUE: ignore les décimales à virgule française (isNaN court-circuite replace)', () => {
    // '1,50' => isNaN('1,50') === true => filtré avant le replace(',','.'). Documenté
    // comme garde-fou: ne PAS supposer que la méthode legacy parse le format FR.
    expect(Svc.calculateAverageTarif([{ vl_au_m2: '1,50' }, { vl_au_m2: '2,50' }])).toBe(0);
  });

  it('filtre les valeurs ≤ 0 et retourne 0 si rien de valide', () => {
    expect(Svc.calculateAverageTarif([{ vl_au_m2: 0 }, { vl_au_m2: -3 }])).toBe(0);
    expect(Svc.calculateAverageTarif([])).toBe(0);
  });
});

// =============================================================================
// Tarifs dépendances (nature_locaux="D") — catégories A/B/C/D
// =============================================================================

const dep = (categorie: string, vl: number): CategoryTarif => ({
  categorie,
  vl_au_m2: vl,
  nature_locaux: 'D',
});

describe('normalizeCategorieDependance — nomenclature A/B/C/D', () => {
  it('match exact A/B/C/D', () => {
    expect(CommunalTarifService.normalizeCategorieDependance('A')).toBe('A');
    expect(CommunalTarifService.normalizeCategorieDependance('B')).toBe('B');
    expect(CommunalTarifService.normalizeCategorieDependance('C')).toBe('C');
    expect(CommunalTarifService.normalizeCategorieDependance('D')).toBe('D');
  });

  it('normalise casse et espaces', () => {
    expect(CommunalTarifService.normalizeCategorieDependance(' b ')).toBe('B');
    expect(CommunalTarifService.normalizeCategorieDependance('c')).toBe('C');
  });

  it('accepte un préfixe strict (libellé accolé)', () => {
    expect(CommunalTarifService.normalizeCategorieDependance('C - PARKING')).toBe('C');
    expect(CommunalTarifService.normalizeCategorieDependance('B (BOX)')).toBe('B');
  });

  it('rejette les sous-classes ambiguës et les valeurs inconnues', () => {
    expect(CommunalTarifService.normalizeCategorieDependance('D2')).toBeNull();
    expect(CommunalTarifService.normalizeCategorieDependance('AB')).toBeNull();
    expect(CommunalTarifService.normalizeCategorieDependance('1')).toBeNull();
    expect(CommunalTarifService.normalizeCategorieDependance('X')).toBeNull();
    expect(CommunalTarifService.normalizeCategorieDependance('')).toBeNull();
  });
});

describe('buildTarifsDependances — agrégation par catégorie', () => {
  it('quatre catégories A-D → parCategorie complet, reliability official', () => {
    const result = CommunalTarifService.buildTarifsDependances([
      dep('A', 3.10), dep('B', 2.44), dep('C', 1.80), dep('D', 1.20),
    ]);
    expect(result.parCategorie).toEqual({ A: 3.10, B: 2.44, C: 1.80, D: 1.20 });
    // (3.10+2.44+1.80+1.20)/4 = 2.135 → 2.13 (Math.round sur flottant : 213.4999…)
    expect(result.moyenne).toBeCloseTo(2.13, 2);
    expect(result.reliability).toBe('official');
  });

  it('séries multiples d\'une même catégorie → moyenne arrondie à 2 décimales', () => {
    const result = CommunalTarifService.buildTarifsDependances([
      dep('B', 4.10), dep('B', 4.30),
    ]);
    expect(result.parCategorie.B).toBe(4.20);
  });

  it('filtre les vl_au_m2 nuls, négatifs ou non finis', () => {
    const result = CommunalTarifService.buildTarifsDependances([
      dep('A', 3.00), dep('B', 0), dep('C', -1), dep('D', NaN),
    ]);
    expect(result.parCategorie).toEqual({ A: 3.00 });
    expect(result.moyenne).toBe(3.00);
  });

  it('catégories toutes inconnues → parCategorie vide, moyenne servie, reliability estimated', () => {
    const result = CommunalTarifService.buildTarifsDependances([
      dep('1', 2.00), dep('X', 4.00),
    ]);
    expect(result.parCategorie).toEqual({});
    expect(result.moyenne).toBe(3.00);
    expect(result.reliability).toBe('estimated');
  });

  it('liste vide → moyenne undefined, reliability none', () => {
    const result = CommunalTarifService.buildTarifsDependances([]);
    expect(result.parCategorie).toEqual({});
    expect(result.moyenne).toBeUndefined();
    expect(result.reliability).toBe('none');
  });
});

describe('resolveTarifDependance — chaîne de repli', () => {
  const tarifs: TarifsDependances = {
    parCategorie: { B: 2.44 },
    moyenne: 2.10,
    reliability: 'official',
  };

  it('catégorie tarifée → tarif exact, source categorie', () => {
    expect(CommunalTarifService.resolveTarifDependance(tarifs, 'B')).toEqual({
      tarif: 2.44,
      source: 'categorie',
    });
  });

  it('catégorie absente → moyenne de la commune, source moyenne', () => {
    expect(CommunalTarifService.resolveTarifDependance(tarifs, 'C')).toEqual({
      tarif: 2.10,
      source: 'moyenne',
    });
  });

  it('aucune donnée → null (l\'appelant retombe sur le tarif habitation)', () => {
    expect(CommunalTarifService.resolveTarifDependance(null, 'A')).toBeNull();
    expect(
      CommunalTarifService.resolveTarifDependance(
        { parCategorie: {}, moyenne: undefined, reliability: 'none' },
        'A'
      )
    ).toBeNull();
  });
});
