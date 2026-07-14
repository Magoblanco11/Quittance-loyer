/**
 * Service pour les coefficients d'actualisation départementaux
 * Basé sur le tableau 230 - Coefficients d'actualisation des valeurs locatives 1970
 *
 * Ces coefficients permettent de mettre à jour les VLC 1970 pour le calcul RVL
 */

import { supabase } from '@/integrations/supabase/client';

// Cache module-level (null = pas encore chargé)
let _coefCache: Record<string, number> | null = null;
let _nomCache: Record<string, string> | null = null;

/**
 * Précharge les coefficients depuis Supabase (fire-and-forget).
 * À appeler une fois au démarrage de l'app.
 * Fallback silencieux sur les constantes TypeScript si Supabase est indisponible.
 */
export function preloadCoefficientsActualisation(): void {
  supabase
    .from('coefficients_actualisation')
    .select('code_departement, nom_departement, coefficient')
    .then(({ data }) => {
      if (data?.length) {
        _coefCache = Object.fromEntries(data.map(r => [r.code_departement, r.coefficient]));
        _nomCache  = Object.fromEntries(data.map(r => [r.code_departement, r.nom_departement]));
      }
    })
    .then(() => {}, () => {/* fallback silencieux sur TypeScript */});
}

// Tableau 230 - Coefficients d'actualisation par département
// Source: Bulletin Officiel des Finances Publiques (BOFiP)
// Colonne: Locaux d'habitation, locaux professionnels et leurs dépendances (codes affectation H, K, P ou S)
export const COEFFICIENTS_ACTUALISATION_DEPARTEMENT: Record<string, number> = {
  // Métropole
  '01': 1.60, // Ain
  '02': 1.75, // Aisne
  '03': 1.60, // Allier
  '04': 1.65, // Alpes-de-Haute-Provence
  '05': 1.67, // Hautes-Alpes
  '06': 1.55, // Alpes-Maritimes
  '07': 1.59, // Ardèche
  '08': 1.72, // Ardennes
  '09': 1.56, // Ariège
  '10': 1.71, // Aube
  '11': 1.54, // Aude
  '12': 1.56, // Aveyron
  '13': 1.54, // Bouches-du-Rhône
  '14': 1.69, // Calvados
  '15': 1.52, // Cantal
  '16': 1.62, // Charente
  '17': 1.62, // Charente-Maritime
  '18': 1.67, // Cher
  '19': 1.58, // Corrèze
  '21': 1.68, // Côte-d'Or
  '22': 1.60, // Côtes-d'Armor
  '23': 1.52, // Creuse
  '24': 1.56, // Dordogne
  '25': 1.72, // Doubs
  '26': 1.62, // Drôme
  '27': 1.73, // Eure
  '28': 1.70, // Eure-et-Loir
  '29': 1.57, // Finistère
  '2A': 1.50, // Corse-du-Sud
  '2B': 1.50, // Haute-Corse
  '30': 1.58, // Gard
  '31': 1.65, // Haute-Garonne
  '32': 1.54, // Gers
  '33': 1.63, // Gironde
  '34': 1.58, // Hérault
  '35': 1.67, // Ille-et-Vilaine
  '36': 1.60, // Indre
  '37': 1.67, // Indre-et-Loire
  '38': 1.67, // Isère
  '39': 1.65, // Jura
  '40': 1.58, // Landes
  '41': 1.59, // Loir-et-Cher (Tableau 230 - Locaux H, K, P, S)
  '42': 1.66, // Loire
  '43': 1.57, // Haute-Loire
  '44': 1.67, // Loire-Atlantique
  '45': 1.64, // Loiret
  '46': 1.73, // Lot
  '47': 1.57, // Lot-et-Garonne
  '48': 1.50, // Lozère
  '49': 1.63, // Maine-et-Loire
  '50': 1.70, // Manche
  '51': 1.75, // Marne
  '52': 1.65, // Haute-Marne
  '53': 1.62, // Mayenne
  '54': 1.74, // Meurthe-et-Moselle
  '55': 1.68, // Meuse
  '56': 1.60, // Morbihan
  '57': 1.77, // Moselle
  '58': 1.58, // Nièvre
  '59': 1.80, // Nord
  '60': 1.79, // Oise
  '61': 1.64, // Orne
  '62': 1.77, // Pas-de-Calais
  '63': 1.62, // Puy-de-Dôme
  '64': 1.59, // Pyrénées-Atlantiques
  '65': 1.55, // Hautes-Pyrénées
  '66': 1.52, // Pyrénées-Orientales
  '67': 1.82, // Bas-Rhin
  '68': 1.80, // Haut-Rhin
  '69': 1.69, // Rhône
  '70': 1.68, // Haute-Saône
  '71': 1.63, // Saône-et-Loire
  '72': 1.66, // Sarthe
  '73': 1.62, // Savoie
  '74': 1.68, // Haute-Savoie
  '75': 1.89, // Paris
  '76': 1.74, // Seine-Maritime
  '77': 1.85, // Seine-et-Marne
  '78': 1.88, // Yvelines
  '79': 1.61, // Deux-Sèvres
  '80': 1.74, // Somme
  '81': 1.58, // Tarn
  '82': 1.57, // Tarn-et-Garonne
  '83': 1.56, // Var
  '84': 1.57, // Vaucluse
  '85': 1.64, // Vendée
  '86': 1.63, // Vienne
  '87': 1.60, // Haute-Vienne
  '88': 1.72, // Vosges
  '89': 1.65, // Yonne
  '90': 1.74, // Territoire de Belfort
  '91': 1.87, // Essonne
  '92': 1.90, // Hauts-de-Seine
  '93': 1.86, // Seine-Saint-Denis
  '94': 1.88, // Val-de-Marne
  '95': 1.86, // Val-d'Oise
  // DOM-TOM (coefficients spécifiques)
  '971': 1.50, // Guadeloupe
  '972': 1.50, // Martinique
  '973': 1.50, // Guyane
  '974': 1.50, // La Réunion
  '976': 1.50, // Mayotte
};

// Noms des départements pour affichage
export const NOMS_DEPARTEMENTS: Record<string, string> = {
  '01': 'Ain',
  '02': 'Aisne',
  '03': 'Allier',
  '04': 'Alpes-de-Haute-Provence',
  '05': 'Hautes-Alpes',
  '06': 'Alpes-Maritimes',
  '07': 'Ardèche',
  '08': 'Ardennes',
  '09': 'Ariège',
  '10': 'Aube',
  '11': 'Aude',
  '12': 'Aveyron',
  '13': 'Bouches-du-Rhône',
  '14': 'Calvados',
  '15': 'Cantal',
  '16': 'Charente',
  '17': 'Charente-Maritime',
  '18': 'Cher',
  '19': 'Corrèze',
  '21': 'Côte-d\'Or',
  '22': 'Côtes-d\'Armor',
  '23': 'Creuse',
  '24': 'Dordogne',
  '25': 'Doubs',
  '26': 'Drôme',
  '27': 'Eure',
  '28': 'Eure-et-Loir',
  '29': 'Finistère',
  '2A': 'Corse-du-Sud',
  '2B': 'Haute-Corse',
  '30': 'Gard',
  '31': 'Haute-Garonne',
  '32': 'Gers',
  '33': 'Gironde',
  '34': 'Hérault',
  '35': 'Ille-et-Vilaine',
  '36': 'Indre',
  '37': 'Indre-et-Loire',
  '38': 'Isère',
  '39': 'Jura',
  '40': 'Landes',
  '41': 'Loir-et-Cher',
  '42': 'Loire',
  '43': 'Haute-Loire',
  '44': 'Loire-Atlantique',
  '45': 'Loiret',
  '46': 'Lot',
  '47': 'Lot-et-Garonne',
  '48': 'Lozère',
  '49': 'Maine-et-Loire',
  '50': 'Manche',
  '51': 'Marne',
  '52': 'Haute-Marne',
  '53': 'Mayenne',
  '54': 'Meurthe-et-Moselle',
  '55': 'Meuse',
  '56': 'Morbihan',
  '57': 'Moselle',
  '58': 'Nièvre',
  '59': 'Nord',
  '60': 'Oise',
  '61': 'Orne',
  '62': 'Pas-de-Calais',
  '63': 'Puy-de-Dôme',
  '64': 'Pyrénées-Atlantiques',
  '65': 'Hautes-Pyrénées',
  '66': 'Pyrénées-Orientales',
  '67': 'Bas-Rhin',
  '68': 'Haut-Rhin',
  '69': 'Rhône',
  '70': 'Haute-Saône',
  '71': 'Saône-et-Loire',
  '72': 'Sarthe',
  '73': 'Savoie',
  '74': 'Haute-Savoie',
  '75': 'Paris',
  '76': 'Seine-Maritime',
  '77': 'Seine-et-Marne',
  '78': 'Yvelines',
  '79': 'Deux-Sèvres',
  '80': 'Somme',
  '81': 'Tarn',
  '82': 'Tarn-et-Garonne',
  '83': 'Var',
  '84': 'Vaucluse',
  '85': 'Vendée',
  '86': 'Vienne',
  '87': 'Haute-Vienne',
  '88': 'Vosges',
  '89': 'Yonne',
  '90': 'Territoire de Belfort',
  '91': 'Essonne',
  '92': 'Hauts-de-Seine',
  '93': 'Seine-Saint-Denis',
  '94': 'Val-de-Marne',
  '95': 'Val-d\'Oise',
  '971': 'Guadeloupe',
  '972': 'Martinique',
  '973': 'Guyane',
  '974': 'La Réunion',
  '976': 'Mayotte',
};

/**
 * Extrait le code département à partir du code INSEE
 * Le code INSEE est composé de 5 chiffres: les 2 premiers sont le département
 * (sauf Corse 2A/2B et DOM-TOM qui ont 3 chiffres)
 */
export function extractDepartementFromCodeInsee(codeInsee: string): string {
  if (!codeInsee || codeInsee.length < 2) {
    return '';
  }
  
  // DOM-TOM: codes commençant par 97
  if (codeInsee.startsWith('97')) {
    return codeInsee.substring(0, 3);
  }
  
  // Corse: codes commençant par 2A ou 2B
  if (codeInsee.startsWith('2A') || codeInsee.startsWith('2B')) {
    return codeInsee.substring(0, 2);
  }
  
  // Métropole: les 2 premiers chiffres
  return codeInsee.substring(0, 2);
}

/**
 * Extrait le code département à partir du code postal
 */
export function extractDepartementFromCodePostal(codePostal: string): string {
  if (!codePostal || codePostal.length < 2) {
    return '';
  }
  
  // DOM-TOM: codes postaux commençant par 97
  if (codePostal.startsWith('97')) {
    return codePostal.substring(0, 3);
  }
  
  // Corse: 20000-20999 -> 2A pour Corse-du-Sud (20000-20190), 2B pour Haute-Corse (20200-20999)
  if (codePostal.startsWith('20')) {
    const cp = parseInt(codePostal);
    if (cp >= 20000 && cp <= 20190) {
      return '2A';
    }
    return '2B';
  }
  
  // Métropole: les 2 premiers chiffres
  return codePostal.substring(0, 2);
}

export interface CoefficientActualisationResult {
  departement: string;
  nomDepartement: string;
  coefficient: number;
  source: 'tableau_230';
}

/**
 * Récupère le coefficient d'actualisation pour un code INSEE donné
 */
export function getCoefficientActualisation(codeInsee: string): CoefficientActualisationResult | null {
  const departement = extractDepartementFromCodeInsee(codeInsee);
  
  if (!departement) {
    console.warn('⚠️ Impossible d\'extraire le département du code INSEE:', codeInsee);
    return null;
  }
  
  const coefSource = _coefCache ?? COEFFICIENTS_ACTUALISATION_DEPARTEMENT;
  const nomSource  = _nomCache  ?? NOMS_DEPARTEMENTS;

  const coefficient = coefSource[departement];
  const nomDepartement = nomSource[departement];

  if (!coefficient) {
    console.warn('⚠️ Coefficient d\'actualisation non trouvé pour le département:', departement);
    return null;
  }

  console.log(`✅ Coefficient d'actualisation pour ${nomDepartement} (${departement}): ${coefficient}`);

  return {
    departement,
    nomDepartement: nomDepartement || departement,
    coefficient,
    source: 'tableau_230'
  };
}

/**
 * Récupère le coefficient d'actualisation à partir d'un code postal
 */
export function getCoefficientActualisationByCodePostal(codePostal: string): CoefficientActualisationResult | null {
  const departement = extractDepartementFromCodePostal(codePostal);
  
  if (!departement) {
    console.warn('⚠️ Impossible d\'extraire le département du code postal:', codePostal);
    return null;
  }
  
  const coefSource = _coefCache ?? COEFFICIENTS_ACTUALISATION_DEPARTEMENT;
  const nomSource  = _nomCache  ?? NOMS_DEPARTEMENTS;

  const coefficient = coefSource[departement];
  const nomDepartement = nomSource[departement];

  if (!coefficient) {
    console.warn('⚠️ Coefficient d\'actualisation non trouvé pour le département:', departement);
    return null;
  }

  return {
    departement,
    nomDepartement: nomDepartement || departement,
    coefficient,
    source: 'tableau_230'
  };
}
