/**
 * Service de calcul TLV (Taxe sur les Logements Vacants) et THLV (Taxe d'Habitation sur les Logements Vacants)
 * 
 * Base légale (Legifrance) :
 * 
 * TLV — Art. 232 CGI :
 * - Applicable dans les communes en zone tendue (décret n°2013-392 du 10 mai 2013)
 * - Taux : 17% la première année de vacance, 34% les années suivantes
 * - Vacance = logement habitable inoccupé depuis au moins 1 an au 1er janvier
 * 
 * THLV — Art. 1407 bis CGI :
 * - Applicable dans les communes hors zone tendue sur délibération du conseil municipal
 * - Base = VLC × taux communal TH
 * 
 * Exonérations Art. 232 CGI :
 * - Logement occupé plus de 90 jours consécutifs au cours de l'année
 * - Logement mis en vente ou en location au prix du marché sans trouver preneur
 * - Logement nécessitant des travaux > 25% de la valeur vénale pour être habitable
 * - Vacance indépendante de la volonté du propriétaire (héritage en cours, etc.)
 * - Résidence secondaire meublée soumise à la TH
 */

// Taux TLV (Art. 232 CGI — modifié par LFI 2023)
export const TAUX_TLV_PREMIERE_ANNEE = 17;   // 17% la première année
export const TAUX_TLV_ANNEES_SUIVANTES = 34; // 34% les années suivantes

// Seuil de travaux pour exonération (Art. 232 CGI)
export const SEUIL_TRAVAUX_EXONERATION = 0.25; // 25% de la valeur vénale

export interface TLVPropertyData {
  vlc: number;                       // Valeur Locative Cadastrale
  valeurVenale?: number;             // Valeur vénale estimée du bien
  montantTaxePayee: number;          // Montant TLV ou THLV payé
  codeInsee?: string;                // Code INSEE
  zonetendue: boolean;               // Bien en zone tendue ?
  dureeVacanceMois: number;          // Durée de vacance en mois
  anneeDebutVacance: number;         // Année de début de la vacance
  tauxCommunalTH?: number;           // Taux communal TH (pour THLV hors zone tendue)
}

export interface TLVExonerationData {
  occupePlus90Jours: boolean;        // Occupé > 90 jours consécutifs
  misEnVenteOuLocation: boolean;     // Mis en vente/location au prix du marché
  travauxNecessaires: boolean;       // Travaux > 25% valeur vénale nécessaires
  montantTravauxEstime?: number;     // Montant des travaux nécessaires
  vacanceInvolontaire: boolean;      // Vacance indépendante de la volonté
  raisonVacance?: string;            // Description de la raison
  soumisATH: boolean;                // Déjà soumis à la TH (résidence secondaire meublée)
}

export interface TLVResult {
  typeTaxe: 'TLV' | 'THLV';
  taxeCalculee: number;
  taxePayee: number;
  difference: number;
  pourcentageEcart: number;
  tauxApplique: number;
  baseImposable: number;
  anneeVacance: number;              // Nombre d'années de vacance
  exonerationsApplicables: ExonerationTLV[];
  argumentsContestation: ContestationArgument[];
  sourceJuridique: string;
}

export interface ExonerationTLV {
  id: string;
  titre: string;
  description: string;
  baseJuridique: string;
  applicable: boolean;
  piecesRequises: string[];
}

export interface ContestationArgument {
  id: string;
  titre: string;
  description: string;
  baseJuridique: string;
  force: 'forte' | 'moyenne' | 'faible';
}

/**
 * Calcule la TLV ou THLV et identifie les motifs d'exonération
 */
export function calculerTLV(
  propertyData: TLVPropertyData,
  exonerationData?: TLVExonerationData
): TLVResult {
  const { vlc, montantTaxePayee, zonetendue, dureeVacanceMois, anneeDebutVacance, tauxCommunalTH } = propertyData;
  const anneeActuelle = new Date().getFullYear();
  const anneesVacance = anneeActuelle - anneeDebutVacance;

  const typeTaxe: 'TLV' | 'THLV' = zonetendue ? 'TLV' : 'THLV';

  let taxeCalculee: number;
  let tauxApplique: number;
  const baseImposable = vlc;

  if (typeTaxe === 'TLV') {
    // Art. 232 CGI : 17% première année, 34% années suivantes
    tauxApplique = anneesVacance <= 1 ? TAUX_TLV_PREMIERE_ANNEE : TAUX_TLV_ANNEES_SUIVANTES;
    taxeCalculee = baseImposable * (tauxApplique / 100);
  } else {
    // Art. 1407 bis CGI : taux communal TH
    tauxApplique = tauxCommunalTH ?? 0;
    taxeCalculee = baseImposable * (tauxApplique / 100);
  }

  const difference = montantTaxePayee - taxeCalculee;
  const pourcentageEcart = montantTaxePayee > 0 ? (difference / montantTaxePayee) * 100 : 0;

  // Exonérations
  const exonerationsApplicables = identifierExonerationsTLV(propertyData, exonerationData);

  // Arguments de contestation
  const argumentsContestation = genererArgumentsTLV(
    { taxeCalculee, montantTaxePayee, difference, typeTaxe, dureeVacanceMois },
    exonerationData
  );

  return {
    typeTaxe,
    taxeCalculee: Math.round(taxeCalculee * 100) / 100,
    taxePayee: montantTaxePayee,
    difference: Math.round(difference * 100) / 100,
    pourcentageEcart: Math.round(pourcentageEcart * 10) / 10,
    tauxApplique,
    baseImposable: Math.round(baseImposable * 100) / 100,
    anneeVacance: anneesVacance,
    exonerationsApplicables,
    argumentsContestation,
    sourceJuridique: typeTaxe === 'TLV'
      ? 'Art. 232 CGI (Legifrance, version en vigueur)'
      : 'Art. 1407 bis CGI (Legifrance, version en vigueur)'
  };
}

/**
 * Identifie les motifs d'exonération TLV applicables
 * Source : Art. 232 CGI, alinéas d'exonération
 */
function identifierExonerationsTLV(
  propertyData: TLVPropertyData,
  exonerationData?: TLVExonerationData
): ExonerationTLV[] {
  const exonerations: ExonerationTLV[] = [];

  // 1. Occupation > 90 jours
  exonerations.push({
    id: 'occupation_90j',
    titre: 'Logement occupé plus de 90 jours consécutifs',
    description: 'Le logement a été occupé pendant plus de 90 jours consécutifs au cours de l\'année de référence.',
    baseJuridique: 'Art. 232 CGI al. 2 — « Ne sont pas considérés comme vacants les logements détenus par les organismes HLM [...] et les logements qui sont occupés plus de quatre-vingt-dix jours consécutifs »',
    applicable: exonerationData?.occupePlus90Jours ?? false,
    piecesRequises: ['Justificatif d\'occupation (factures énergie, attestation d\'assurance habitation, etc.)']
  });

  // 2. Mise en vente/location au prix du marché
  exonerations.push({
    id: 'mise_vente_location',
    titre: 'Logement mis en vente ou en location',
    description: 'Le logement a été proposé à la vente ou à la location à des conditions de prix normales sans trouver preneur ou locataire.',
    baseJuridique: 'Art. 232 CGI — Exonération si le bien est offert à la location ou à la vente dans des conditions normales',
    applicable: exonerationData?.misEnVenteOuLocation ?? false,
    piecesRequises: [
      'Mandat d\'agence immobilière ou annonces de mise en vente/location',
      'Attestation de l\'agence confirmant l\'absence de preneur'
    ]
  });

  // 3. Travaux > 25% valeur vénale
  const travauxApplicable = exonerationData?.travauxNecessaires && 
    propertyData.valeurVenale && 
    exonerationData.montantTravauxEstime && 
    exonerationData.montantTravauxEstime >= propertyData.valeurVenale * SEUIL_TRAVAUX_EXONERATION;

  exonerations.push({
    id: 'travaux_importants',
    titre: 'Travaux dépassant 25% de la valeur vénale',
    description: 'Le logement nécessite des travaux d\'un montant supérieur à 25% de sa valeur vénale pour être rendu habitable.',
    baseJuridique: 'Art. 232 CGI — Exonération pour les logements nécessitant des travaux importants pour être habitables',
    applicable: travauxApplicable ?? false,
    piecesRequises: [
      'Devis détaillés des travaux nécessaires',
      'Estimation de la valeur vénale (notaire ou expert)',
      'Rapport de diagnostic technique si disponible'
    ]
  });

  // 4. Vacance involontaire
  exonerations.push({
    id: 'vacance_involontaire',
    titre: 'Vacance indépendante de la volonté du propriétaire',
    description: 'La vacance est due à des circonstances indépendantes de votre volonté (succession en cours, litige, sinistre, etc.).',
    baseJuridique: 'Art. 232 CGI — Exonération si la vacance est indépendante de la volonté du contribuable',
    applicable: exonerationData?.vacanceInvolontaire ?? false,
    piecesRequises: [
      'Justificatif de la situation (acte de succession, jugement, constat de sinistre, etc.)'
    ]
  });

  // 5. Déjà soumis à la TH
  exonerations.push({
    id: 'soumis_th',
    titre: 'Logement meublé soumis à la taxe d\'habitation',
    description: 'Le logement est un local meublé soumis à la taxe d\'habitation en tant que résidence secondaire. La TLV et la TH ne peuvent pas se cumuler.',
    baseJuridique: 'Art. 232 CGI — La TLV ne s\'applique pas aux logements soumis à la taxe d\'habitation',
    applicable: exonerationData?.soumisATH ?? false,
    piecesRequises: ['Avis de taxe d\'habitation du logement concerné']
  });

  return exonerations;
}

/**
 * Génère les arguments de contestation TLV
 */
function genererArgumentsTLV(
  resultats: {
    taxeCalculee: number;
    montantTaxePayee: number;
    difference: number;
    typeTaxe: 'TLV' | 'THLV';
    dureeVacanceMois: number;
  },
  exonerationData?: TLVExonerationData
): ContestationArgument[] {
  const args: ContestationArgument[] = [];

  // Erreur de calcul
  if (resultats.difference > 50) {
    args.push({
      id: 'erreur_calcul_tlv',
      titre: `Erreur de calcul de la ${resultats.typeTaxe}`,
      description: `La taxe calculée (${resultats.taxeCalculee.toFixed(2)} €) diffère de la taxe payée (${resultats.montantTaxePayee.toFixed(2)} €), soit un écart de ${resultats.difference.toFixed(2)} €.`,
      baseJuridique: resultats.typeTaxe === 'TLV' 
        ? 'Art. 232 CGI — Vérification de la base imposable et du taux applicable'
        : 'Art. 1407 bis CGI — Vérification de la base imposable',
      force: resultats.difference > 200 ? 'forte' : 'moyenne'
    });
  }

  // Vacance < 1 an
  if (resultats.dureeVacanceMois < 12) {
    args.push({
      id: 'vacance_insuffisante',
      titre: 'Durée de vacance inférieure à 1 an',
      description: `Le logement est vacant depuis ${resultats.dureeVacanceMois} mois. La TLV n'est due que pour les logements vacants depuis au moins 1 an au 1er janvier de l'année d'imposition.`,
      baseJuridique: 'Art. 232 CGI al. 1 — « La taxe est applicable aux logements vacants depuis au moins une année, au 1er janvier de l\'année d\'imposition »',
      force: 'forte'
    });
  }

  // Exonérations applicables = arguments forts
  if (exonerationData) {
    if (exonerationData.occupePlus90Jours) {
      args.push({
        id: 'occupation_argument',
        titre: 'Logement occupé plus de 90 jours',
        description: 'Le logement a été occupé plus de 90 jours consécutifs, il ne peut être qualifié de vacant.',
        baseJuridique: 'Art. 232 CGI al. 2',
        force: 'forte'
      });
    }

    if (exonerationData.misEnVenteOuLocation) {
      args.push({
        id: 'vente_location_argument',
        titre: 'Mise en vente/location à prix normal',
        description: 'Le bien a été proposé à la vente ou à la location dans des conditions normales de marché.',
        baseJuridique: 'Art. 232 CGI — Condition d\'exonération',
        force: 'forte'
      });
    }

    if (exonerationData.vacanceInvolontaire) {
      args.push({
        id: 'vacance_involontaire_argument',
        titre: 'Vacance indépendante de la volonté',
        description: exonerationData.raisonVacance || 'La vacance est due à des circonstances indépendantes de la volonté du propriétaire.',
        baseJuridique: 'Art. 232 CGI — Condition d\'exonération pour vacance involontaire',
        force: 'forte'
      });
    }

    if (exonerationData.soumisATH) {
      args.push({
        id: 'cumul_th_tlv',
        titre: 'Double imposition TH + TLV',
        description: 'Le logement est déjà soumis à la taxe d\'habitation. La TLV et la TH ne sont pas cumulables sur un même local.',
        baseJuridique: 'Art. 232 CGI — Non-cumul TLV et TH',
        force: 'forte'
      });
    }
  }

  return args;
}

/**
 * Estime l'économie potentielle
 */
export function estimerEconomieTLV(
  taxePayee: number,
  argumentsContestation: ContestationArgument[],
  exonerationsApplicables: ExonerationTLV[]
): { economieMin: number; economieMax: number; probabiliteSucces: number } {
  const exoApplicables = exonerationsApplicables.filter(e => e.applicable);

  if (argumentsContestation.length === 0 && exoApplicables.length === 0) {
    return { economieMin: 0, economieMax: 0, probabiliteSucces: 0 };
  }

  // Exonération applicable = fort potentiel
  if (exoApplicables.length > 0) {
    return {
      economieMin: Math.round(taxePayee * 0.7),
      economieMax: taxePayee,
      probabiliteSucces: Math.min(75 + (exoApplicables.length * 5), 95)
    };
  }

  const argumentsForts = argumentsContestation.filter(a => a.force === 'forte').length;

  if (argumentsForts > 0) {
    return {
      economieMin: Math.round(taxePayee * 0.5),
      economieMax: taxePayee,
      probabiliteSucces: Math.min(70 + (argumentsForts * 5), 90)
    };
  }

  return {
    economieMin: Math.round(taxePayee * 0.1),
    economieMax: Math.round(taxePayee * 0.4),
    probabiliteSucces: 30
  };
}
