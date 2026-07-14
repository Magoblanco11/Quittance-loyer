/**
 * Service de calcul TH Résidence Secondaire
 * 
 * Base légale (Legifrance) :
 * - Art. 1407 CGI : Champ d'application de la taxe d'habitation (résidences secondaires uniquement depuis 2023)
 * - Art. 1407 ter CGI : Majoration de la TH en zone tendue (5% à 60%)
 * - Art. 1408 CGI : Redevables de la taxe d'habitation
 * - Art. 1409 à 1413 CGI : Base d'imposition (VLC)
 * - Art. 1414 B CGI : Exonération pour les personnes hébergées en EHPAD/maison de retraite
 * - Art. 232 CGI : Définition des zones tendues (décret n°2013-392)
 * 
 * Formule : TH = Base Imposable × Taux communal + Majoration éventuelle
 * où Base Imposable = VLC
 * 
 * Note : Depuis 2023, la TH sur la résidence principale est supprimée.
 * La TH ne s'applique plus qu'aux résidences secondaires et locaux meublés non affectés à l'habitation principale.
 */

// Taux de majoration en zone tendue (Art. 1407 ter CGI)
export const MAJORATION_MIN = 5;   // 5% minimum
export const MAJORATION_MAX = 60;  // 60% maximum

export interface THResSecondairePropertyData {
  vlc: number;                       // Valeur Locative Cadastrale
  tauxCommunalTH: number;            // Taux communal de TH (%)
  thPayee: number;                   // Montant TH payé
  codeInsee?: string;                // Code INSEE
  situationBien: 'standard' | 'meuble_tourisme' | 'chambre_hotes';
  zonetendue: boolean;               // Bien situé en zone tendue ?
  tauxMajoration?: number;           // Taux de majoration voté par la commune (5-60%)
  montantMajorationPayee?: number;   // Majoration figurant sur l'avis
}

export interface THResSecondaireEligibilite {
  hebergeEhpad: boolean;             // Propriétaire hébergé en EHPAD (Art. 1414 B)
  ancienResidencePrincipale: boolean; // L'ancien domicile est devenu résidence secondaire
  contraintesProfessionnelles: boolean; // Résidence secondaire pour raisons professionnelles
  residenceSecondaireParChoix: boolean;
}

export interface THResSecondaireResult {
  thCalculee: number;
  thPayee: number;
  difference: number;
  pourcentageEcart: number;
  baseImposable: number;
  tauxApplique: number;
  majorationApplicable: boolean;
  montantMajoration: number;
  argumentsContestation: ContestationArgument[];
  exonerationsApplicables: ExonerationApplicable[];
  sourceJuridique: string;
}

export interface ContestationArgument {
  id: string;
  titre: string;
  description: string;
  baseJuridique: string;
  force: 'forte' | 'moyenne' | 'faible';
}

export interface ExonerationApplicable {
  id: string;
  titre: string;
  description: string;
  baseJuridique: string;
  typeExoneration: 'totale' | 'partielle' | 'degrevement';
}

/**
 * Calcule la TH résidence secondaire et identifie les possibilités de contestation
 */
export function calculerTHResSecondaire(
  propertyData: THResSecondairePropertyData,
  eligibilite?: THResSecondaireEligibilite
): THResSecondaireResult {
  const { vlc, tauxCommunalTH, thPayee, zonetendue, tauxMajoration } = propertyData;

  // Base imposable = VLC (Art. 1409 CGI)
  const baseImposable = vlc;

  // Calcul TH de base
  const thBase = baseImposable * (tauxCommunalTH / 100);

  // Calcul de la majoration zone tendue (Art. 1407 ter CGI)
  let montantMajoration = 0;
  const majorationApplicable = zonetendue && (tauxMajoration ?? 0) > 0;

  if (majorationApplicable && tauxMajoration) {
    const tauxMajorationEffectif = Math.min(Math.max(tauxMajoration, MAJORATION_MIN), MAJORATION_MAX);
    montantMajoration = baseImposable * (tauxMajorationEffectif / 100);
  }

  const thCalculee = thBase + montantMajoration;

  // Différence
  const difference = thPayee - thCalculee;
  const pourcentageEcart = thPayee > 0 ? (difference / thPayee) * 100 : 0;

  // Arguments de contestation
  const argumentsContestation = genererArgumentsContestation(
    { thCalculee, thPayee, difference, vlc, zonetendue, montantMajoration },
    propertyData,
    eligibilite
  );

  // Exonérations applicables
  const exonerationsApplicables = identifierExonerations(propertyData, eligibilite);

  return {
    thCalculee: Math.round(thCalculee * 100) / 100,
    thPayee,
    difference: Math.round(difference * 100) / 100,
    pourcentageEcart: Math.round(pourcentageEcart * 10) / 10,
    baseImposable: Math.round(baseImposable * 100) / 100,
    tauxApplique: tauxCommunalTH,
    majorationApplicable,
    montantMajoration: Math.round(montantMajoration * 100) / 100,
    argumentsContestation,
    exonerationsApplicables,
    sourceJuridique: 'Art. 1407, 1407 ter, 1409 CGI (Legifrance)'
  };
}

/**
 * Génère les arguments de contestation
 */
function genererArgumentsContestation(
  resultats: {
    thCalculee: number;
    thPayee: number;
    difference: number;
    vlc: number;
    zonetendue: boolean;
    montantMajoration: number;
  },
  propertyData: THResSecondairePropertyData,
  eligibilite?: THResSecondaireEligibilite
): ContestationArgument[] {
  const args: ContestationArgument[] = [];

  // Erreur de calcul
  if (resultats.difference > 50) {
    args.push({
      id: 'erreur_calcul_th',
      titre: 'Erreur de calcul de la TH',
      description: `La TH calculée (${resultats.thCalculee.toFixed(2)} €) diffère de la TH payée (${resultats.thPayee.toFixed(2)} €), soit un écart de ${resultats.difference.toFixed(2)} €.`,
      baseJuridique: 'Art. 1409 CGI — La base d\'imposition de la TH est constituée par la valeur locative cadastrale',
      force: resultats.difference > 300 ? 'forte' : 'moyenne'
    });
  }

  // Contestation de la qualification zone tendue
  if (resultats.zonetendue && resultats.montantMajoration > 0) {
    args.push({
      id: 'majoration_zone_tendue',
      titre: 'Vérification de la majoration zone tendue',
      description: `Une majoration de ${resultats.montantMajoration.toFixed(2)} € est appliquée au titre de la zone tendue. Vérifiez que votre commune figure bien dans la liste du décret n°2013-392.`,
      baseJuridique: 'Art. 1407 ter CGI — La majoration s\'applique dans les communes classées en zone tendue par décret en Conseil d\'État',
      force: 'moyenne'
    });
  }

  // Erreur VLC
  if (resultats.vlc > 0) {
    args.push({
      id: 'erreur_vlc',
      titre: 'Contestation de la Valeur Locative Cadastrale',
      description: 'La VLC retenue peut être erronée (erreur de surface, de catégorie ou de coefficients). Une demande de vérification peut être effectuée.',
      baseJuridique: 'Art. 1409-1413 CGI — La base d\'imposition peut faire l\'objet d\'une réclamation contentieuse dans les délais de droit commun',
      force: 'moyenne'
    });
  }

  // EHPAD
  if (eligibilite?.hebergeEhpad) {
    args.push({
      id: 'exoneration_ehpad',
      titre: 'Exonération EHPAD/maison de retraite',
      description: 'En tant que personne hébergée durablement en EHPAD, vous pouvez bénéficier d\'une exonération de la TH sur votre ancien logement.',
      baseJuridique: 'Art. 1414 B CGI — Exonération de TH pour les personnes hébergées en établissement d\'accueil pour personnes âgées ou handicapées',
      force: 'forte'
    });
  }

  return args;
}

/**
 * Identifie les exonérations applicables
 */
function identifierExonerations(
  propertyData: THResSecondairePropertyData,
  eligibilite?: THResSecondaireEligibilite
): ExonerationApplicable[] {
  const exonerations: ExonerationApplicable[] = [];

  if (eligibilite?.hebergeEhpad) {
    exonerations.push({
      id: 'ehpad',
      titre: 'Exonération hébergement EHPAD',
      description: 'Les personnes qui quittent leur résidence principale pour être hébergées en EHPAD ou en maison de retraite peuvent être exonérées de la TH sur leur ancien logement.',
      baseJuridique: 'Art. 1414 B CGI',
      typeExoneration: 'totale'
    });
  }

  if (eligibilite?.contraintesProfessionnelles) {
    exonerations.push({
      id: 'contraintes_pro',
      titre: 'Dégrèvement pour contraintes professionnelles',
      description: 'Si vous êtes contraint de résider dans un lieu différent de votre propriété pour des raisons professionnelles, un dégrèvement gracieux peut être demandé.',
      baseJuridique: 'Art. L. 247 LPF — Demande gracieuse de dégrèvement',
      typeExoneration: 'degrevement'
    });
  }

  return exonerations;
}

/**
 * Estime l'économie potentielle
 */
export function estimerEconomieTH(
  thPayee: number,
  argumentsContestation: ContestationArgument[],
  exonerationsApplicables: ExonerationApplicable[]
): { economieMin: number; economieMax: number; probabiliteSucces: number } {
  if (argumentsContestation.length === 0 && exonerationsApplicables.length === 0) {
    return { economieMin: 0, economieMax: 0, probabiliteSucces: 0 };
  }

  // Exonération totale applicable = forte probabilité
  const exoTotale = exonerationsApplicables.some(e => e.typeExoneration === 'totale');
  if (exoTotale) {
    return {
      economieMin: Math.round(thPayee * 0.8),
      economieMax: thPayee,
      probabiliteSucces: 85
    };
  }

  const argumentsForts = argumentsContestation.filter(a => a.force === 'forte').length;
  const argumentsMoyens = argumentsContestation.filter(a => a.force === 'moyenne').length;

  let probabiliteSucces = 0;
  let tauxMin = 0;
  let tauxMax = 0;

  if (argumentsForts > 0) {
    probabiliteSucces = Math.min(75 + (argumentsForts * 5), 90);
    tauxMin = 40;
    tauxMax = 100;
  } else if (argumentsMoyens > 0) {
    probabiliteSucces = Math.min(35 + (argumentsMoyens * 10), 65);
    tauxMin = 15;
    tauxMax = 50;
  } else {
    probabiliteSucces = 20;
    tauxMin = 5;
    tauxMax = 25;
  }

  return {
    economieMin: Math.round(thPayee * (tauxMin / 100)),
    economieMax: Math.round(thPayee * (tauxMax / 100)),
    probabiliteSucces
  };
}
