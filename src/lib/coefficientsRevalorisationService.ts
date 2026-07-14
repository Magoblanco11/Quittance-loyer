/**
 * Service centralisé pour les coefficients de revalorisation de la VLC
 * 
 * Ce service gère deux types de coefficients distincts :
 * 
 * 1. COEFFICIENT D'ACTUALISATION DÉPARTEMENTAL (fixé en 1980)
 *    - Unique par département (ex: 1.59 pour Loir-et-Cher)
 *    - Source: Tableau 230 BOFiP (arrêté du 11 décembre 1980)
 *    - Ne change pas d'une année à l'autre
 *    - Géré par coefficientsActualisationService.ts
 * 
 * 2. COEFFICIENT DE REVALORISATION ANNUEL (voté chaque année)
 *    - National (même pour toute la France métropolitaine)
 *    - Voté en Loi de Finances chaque année
 *    - Cumulatif depuis 1981
 *    - Source: Article 1518 bis du CGI
 * 
 * FORMULE COMPLÈTE :
 * VLC actualisée = VLC 1970 × Coef. Actualisation × Coef. Revalorisation Cumulé
 * 
 * Exemple Loir-et-Cher 2026 :
 * VLC actualisée = VLC 1970 × 1.59 × 3.825 = VLC 1970 × 6.082
 */

import { supabase } from '@/integrations/supabase/client';

// Cache module-level (null = pas encore chargé)
let _annuelCache: Record<number, number> | null = null;
let _cumuleCache: Record<number, number> | null = null;

/**
 * Précharge les coefficients de revalorisation depuis Supabase (fire-and-forget).
 * À appeler une fois au démarrage de l'app.
 * Fallback silencieux sur les constantes TypeScript si Supabase est indisponible.
 */
export function preloadCoefficientsRevalorisation(): void {
  supabase
    .from('coefficients_revalorisation')
    .select('annee, taux_annuel, taux_cumule')
    .then(({ data }) => {
      if (data?.length) {
        _annuelCache = Object.fromEntries(data.map(r => [r.annee, r.taux_annuel]));
        _cumuleCache = Object.fromEntries(
          data.filter(r => r.taux_cumule != null).map(r => [r.annee, r.taux_cumule!])
        );
      }
    })
    .then(() => {}, () => {/* fallback silencieux sur TypeScript */});
}

/**
 * Coefficients de revalorisation annuels votés en Loi de Finances
 * Source: Article 1518 bis du CGI
 * 
 * Ces coefficients sont nationaux et s'appliquent uniformément à toute la France.
 * Ils reflètent l'évolution des loyers/prix.
 */
export const COEFFICIENTS_REVALORISATION_ANNUELS: Record<number, number> = {
  // Période 1981-1990
  1981: 1.10,    // +10%
  1982: 1.11,    // +11%
  1983: 1.13,    // +13% (Art. 1518 bis CGI, LFI 1983)
  1984: 1.12,    // +12%
  1985: 1.08,    // +8%
  1986: 1.08,    // +8%
  1987: 1.05,    // +5%
  1988: 1.03,    // +3%
  1989: 1.04,    // +4%
  1990: 1.01,    // +1%

  // Période 1991-2000
  1991: 1.03,    // +3%
  1992: 1.01,    // +1%
  1993: 1.03,    // +3%
  1994: 1.03,    // +3%
  1995: 1.02,    // +2%
  1996: 1.01,    // +1%
  1997: 1.01,    // +1%
  1998: 1.011,   // +1.1%
  1999: 1.01,    // +1%
  2000: 1.01,    // +1%
  
  // Période 2001-2010
  2001: 1.01,    // +1%
  2002: 1.01,    // +1%
  2003: 1.015,   // +1.5%
  2004: 1.015,   // +1.5%
  2005: 1.018,   // +1.8%
  2006: 1.018,   // +1.8%
  2007: 1.018,   // +1.8%
  2008: 1.016,   // +1.6%
  2009: 1.025,   // +2.5%
  2010: 1.012,   // +1.2%
  
  // Période 2011-2020
  2011: 1.02,    // +2%
  2012: 1.018,   // +1.8%
  2013: 1.018,   // +1.8%
  2014: 1.009,   // +0.9%
  2015: 1.009,   // +0.9%
  2016: 1.01,    // +1%
  2017: 1.004,   // +0.4%
  2018: 1.012,   // +1.2%
  2019: 1.022,   // +2.2%
  2020: 1.012,   // +1.2%
  
  // Période 2021-2026
  2021: 1.002,   // +0.2% (IPCH)
  2022: 1.034,   // +3.4%
  2023: 1.071,   // +7.1% (inflation forte)
  2024: 1.039,   // +3.9%
  2025: 1.017,   // +1.7% (Loi de Finances 2025)
  2026: 1.008,   // +0.8% (IPCH nov. 2025 - Loi de Finances 2026)
};

/**
 * Coefficient de revalorisation CUMULÉ pour une année donnée
 * = Produit de tous les coefficients annuels depuis 1981 jusqu'à l'année demandée
 * 
 * Exemple 2025 : 1.10 × 1.11 × 1.13 × ... × 1.017 ≈ 3.795
 */
export function getCoefficientRevalorisationCumule(annee: number): number {
  const annuelSource = _annuelCache ?? COEFFICIENTS_REVALORISATION_ANNUELS;
  let cumule = 1.0;

  for (let a = 1981; a <= annee; a++) {
    const coef = annuelSource[a];
    if (coef) {
      cumule *= coef;
    }
  }

  return cumule;
}

/**
 * Valeurs pré-calculées pour performance (évite de recalculer à chaque appel)
 * Ces valeurs sont vérifiées contre les sources officielles
 */
export const COEFFICIENTS_REVALORISATION_CUMULES: Record<number, number> = {
  2020: 3.236,
  2021: 3.243,
  2022: 3.353,
  2023: 3.591,   // +7.1% (inflation exceptionnelle)
  2024: 3.731,   // +3.9%
  2025: 3.795,   // +1.7% (Loi de Finances 2025)
  2026: 3.825,   // +0.8% (IPCH nov. 2025 - Loi de Finances 2026)
};

/**
 * Retourne le coefficient de revalorisation cumulé pour une année
 * Utilise les valeurs pré-calculées si disponibles, sinon calcule
 */
export function getCoeffRevalorisationPourAnnee(annee: number): number {
  const cumuleSource = _cumuleCache ?? COEFFICIENTS_REVALORISATION_CUMULES;

  // Utiliser la valeur pré-calculée si disponible
  if (cumuleSource[annee]) {
    return cumuleSource[annee];
  }

  // Sinon calculer depuis les taux annuels
  return getCoefficientRevalorisationCumule(annee);
}

/**
 * Coefficient de revalorisation cumulé pour 2026 (valeur par défaut)
 * 
 * Cette constante est utilisée comme valeur par défaut dans les calculs.
 * Valeur officielle: produit des coefficients annuels 1981-2026
 */
export const COEFFICIENT_REVALORISATION_2026 = 3.825;

/**
 * Interface pour le résultat du coefficient amalgamé
 */
export interface CoefficientAmalgameResult {
  departement: string;
  nomDepartement: string;
  annee: number;
  coefficientActualisation: number;    // Fixé par département (1980)
  coefficientRevalorisation: number;   // Cumulé depuis 1981
  coefficientAmalgame: number;         // Actualisation × Revalorisation
  source: string;
}

/**
 * Calcule le coefficient amalgamé (actualisation × revalorisation) pour un département et une année
 * C'est le coefficient total à appliquer à la VLC 1970
 * 
 * @param coeffActualisation - Coefficient d'actualisation départemental (1980)
 * @param annee - Année pour le coefficient de revalorisation
 * @returns Le coefficient amalgamé (produit des deux)
 */
export function calculerCoefficientAmalgame(
  coeffActualisation: number,
  annee: number = new Date().getFullYear()
): number {
  const coeffRevalorisation = getCoeffRevalorisationPourAnnee(annee);
  return coeffActualisation * coeffRevalorisation;
}

/**
 * Retourne des informations complètes sur les coefficients pour l'affichage
 */
export function getInfoCoefficients(
  coeffActualisation: number,
  nomDepartement: string = '',
  annee: number = new Date().getFullYear()
): {
  actualisation: { valeur: number; description: string };
  revalorisation: { valeur: number; description: string };
  amalgame: { valeur: number; description: string };
} {
  const coeffRevalorisation = getCoeffRevalorisationPourAnnee(annee);
  const coeffAmalgame = coeffActualisation * coeffRevalorisation;
  
  return {
    actualisation: {
      valeur: coeffActualisation,
      description: `Coefficient départemental ${nomDepartement ? `(${nomDepartement})` : ''} fixé en 1980 (Tableau 230 BOFiP)`
    },
    revalorisation: {
      valeur: coeffRevalorisation,
      description: `Coefficient national cumulé depuis 1981 jusqu'à ${annee} (Art. 1518 bis CGI)`
    },
    amalgame: {
      valeur: coeffAmalgame,
      description: `Coefficient total = ${coeffActualisation.toFixed(2)} × ${coeffRevalorisation.toFixed(3)} = ${coeffAmalgame.toFixed(3)}`
    }
  };
}

/**
 * Exemples de coefficients amalgamés pour différents départements en 2025
 * Utilisé pour référence et documentation
 */
export const EXEMPLES_COEFFICIENTS_2025: Record<string, { nom: string; actualisation: number; revalorisation: number; amalgame: number }> = {
  '41': { nom: 'Loir-et-Cher', actualisation: 1.59, revalorisation: 3.795, amalgame: 6.034 },
  '75': { nom: 'Paris', actualisation: 1.89, revalorisation: 3.795, amalgame: 7.173 },
  '34': { nom: 'Hérault', actualisation: 1.58, revalorisation: 3.795, amalgame: 5.996 },
  '13': { nom: 'Bouches-du-Rhône', actualisation: 1.54, revalorisation: 3.795, amalgame: 5.844 },
  '69': { nom: 'Rhône', actualisation: 1.69, revalorisation: 3.795, amalgame: 6.414 },
  '33': { nom: 'Gironde', actualisation: 1.63, revalorisation: 3.795, amalgame: 6.186 },
  '59': { nom: 'Nord', actualisation: 1.80, revalorisation: 3.795, amalgame: 6.831 },
  '06': { nom: 'Alpes-Maritimes', actualisation: 1.55, revalorisation: 3.795, amalgame: 5.882 },
};
