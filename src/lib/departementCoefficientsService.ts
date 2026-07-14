/**
 * Coefficients de pondération des dépendances SPÉCIFIQUES PAR DÉPARTEMENT
 * ======================================================================
 * Certains Services des Impôts des Particuliers (SIP) appliquent une
 * codification départementale des coefficients de pondération qui prime
 * sur les tables générales BOFiP (standard / grandes villes).
 *
 * Source 91 (Essonne) : codification officielle communiquée par le SIP
 * de l'Essonne (échange direct, 2026). Ces valeurs remplacent les tables
 * BOFiP pour tout bien situé dans le département 91, indépendamment de
 * la taille de la commune.
 *
 * Module data-only : ne doit PAS importer vlcHabitationCalculations.ts
 * (le moteur de calcul importe ce module — éviter l'import circulaire).
 */

/** Clés des dépendances incorporées (identiques aux tables COEFFICIENTS_DEPENDANCES_*) */
export type DependanceIncorporeeKey =
  | 'caves'
  | 'greniers'
  | 'terrasses'
  | 'balcons'
  | 'garages_attenants'
  | 'remises'
  | 'buanderies'
  | 'veranda'
  | 'loggias';

/** Clés des dépendances isolées pouvant être surchargées par département */
export type DependanceIsoleeKey =
  | 'garage_detache'
  | 'abri_jardin'
  | 'cave_isolee'
  | 'cellier_isole'
  | 'buanderie_isolee'
  | 'terrasse_isolee';

export interface DepartementDependancesOverride {
  libelle: string;
  /** Référence documentaire de la codification */
  source: string;
  /** Dépendances incorporées — remplace la valeur de zone (standard / grande agglo) */
  dependances?: Partial<Record<DependanceIncorporeeKey, number>>;
  /** Coefficient du grenier AMÉNAGEABLE (remplace 'greniers' si le flag est coché) */
  grenier_amenageable?: number;
  /** Dépendances isolées — remplace COEFFICIENTS_DEPENDANCES_ISOLEES */
  dependances_isolees?: Partial<Record<DependanceIsoleeKey, number>>;
}

export const DEPARTEMENT_DEPENDANCES_OVERRIDES: Record<string, DepartementDependancesOverride> = {
  '91': {
    libelle: 'Essonne',
    source: 'Codification SIP 91 (échange direct, 2026)',
    dependances: {
      garages_attenants: 0.60, // Garage incorporé à la maison — identique au défaut, explicité
      caves: 0.40,             // Cave, cellier, buanderie : 0.40
      remises: 0.40,           // Cellier assimilé aux remises
      buanderies: 0.40,
      greniers: 0.30,          // Grenier simple non aménagé
      terrasses: 0.20,         // Balcon / terrasse : 0.20
      balcons: 0.20,
      loggias: 0.30,           // Loggia, terrasse couverte, pergola
      veranda: 0.60,           // Véranda non chauffée (chauffée = surface habitable)
    },
    grenier_amenageable: 0.60, // Grenier aménageable
    dependances_isolees: {
      garage_detache: 0.50,    // Garage non incorporé
      cave_isolee: 0.40,
      cellier_isole: 0.40,
      buanderie_isolee: 0.40,
      terrasse_isolee: 0.20,
    },
  },
};

/**
 * Retourne la codification départementale si elle existe.
 * @param departement Code département ('91', '75', …) — null/undefined/inconnu → undefined
 */
export function getDepartementDependancesOverride(
  departement?: string | null
): DepartementDependancesOverride | undefined {
  if (!departement) return undefined;
  return DEPARTEMENT_DEPENDANCES_OVERRIDES[departement];
}

export function hasDepartementDependancesOverride(departement?: string | null): boolean {
  return getDepartementDependancesOverride(departement) !== undefined;
}
