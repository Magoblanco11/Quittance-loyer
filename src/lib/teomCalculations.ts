/**
 * Service de calcul TEOM (Taxe d'Enlèvement des Ordures Ménagères)
 * 
 * Base légale :
 * - Art. 1520 CGI : Institution de la TEOM par les communes ou EPCI
 * - Art. 1521 CGI : Exonérations de plein droit (usines, bâtiments ruraux, locaux État/collectivités)
 * - Art. 1522 CGI : Exonérations et réductions sur délibération
 * - Art. 1522 bis CGI : Part incitative (tarification incitative)
 * - Art. 1388 CGI : Abattement de 50% sur la base (commun taxe foncière et TEOM)
 * 
 * Source : Legifrance, Code Général des Impôts (version en vigueur)
 * 
 * Formule : TEOM = Base Imposable × Taux TEOM
 * où Base Imposable = VLC Actualisée × 50% (abattement Art. 1388 CGI)
 */

// Abattement standard sur la base (Art. 1388 CGI — même que taxe foncière)
export const ABATTEMENT_BASE = 0.5; // 50%

export interface TEOMPropertyData {
  vlcActualisee: number;        // VLC actualisée du bien
  teomPayee: number;            // Montant TEOM figurant sur l'avis
  tauxTEOM: number;             // Taux TEOM de la commune (%)
  codeInsee?: string;           // Code INSEE de la commune
}

export interface ServiceQuestions {
  collecteEffectuee: boolean;           // La collecte est-elle effectuée ?
  frequenceCollecte: 'quotidienne' | 'hebdomadaire' | 'bi-hebdomadaire' | 'mensuelle' | 'jamais';
  distancePointCollecte: 'proche' | 'moins_200m' | '200m_500m' | 'plus_500m';
  problemes?: string[];                  // Problèmes signalés
}

export interface TEOMResult {
  teomCalculee: number;           // TEOM recalculée
  teomPayee: number;              // TEOM effectivement payée
  difference: number;             // Différence (positif = trop-perçu)
  pourcentageEcart: number;       // Écart en pourcentage
  baseImposable: number;          // Base imposable (VLC × 50%)
  tauxTEOM: number;               // Taux TEOM utilisé
  argumentsContestation: ContestationArgument[];
  sourceJuridique: string;
}

export interface ContestationArgument {
  id: string;
  titre: string;
  description: string;
  baseJuridique: string;
  force: 'forte' | 'moyenne' | 'faible';
}

/**
 * Calcule la TEOM et identifie les possibilités de contestation
 * Formule : VLC actualisée × 50% (Art. 1388 CGI) × taux TEOM (Art. 1520 CGI)
 */
export function calculerTEOM(
  propertyData: TEOMPropertyData,
  serviceQuestions?: ServiceQuestions
): TEOMResult {
  const { vlcActualisee, teomPayee, tauxTEOM } = propertyData;

  // Calcul de la base imposable (50% de la VLC — Art. 1388 CGI)
  const baseImposable = vlcActualisee * ABATTEMENT_BASE;

  // Calcul de la TEOM
  const teomCalculee = baseImposable * (tauxTEOM / 100);

  // Différence
  const difference = teomPayee - teomCalculee;
  const pourcentageEcart = teomPayee > 0 ? (difference / teomPayee) * 100 : 0;

  // Génération des arguments de contestation
  const argumentsContestation = genererArgumentsContestation(
    {
      teomCalculee,
      teomPayee,
      difference,
      vlcActualisee
    },
    serviceQuestions
  );

  return {
    teomCalculee: Math.round(teomCalculee * 100) / 100,
    teomPayee,
    difference: Math.round(difference * 100) / 100,
    pourcentageEcart: Math.round(pourcentageEcart * 10) / 10,
    baseImposable: Math.round(baseImposable * 100) / 100,
    tauxTEOM,
    argumentsContestation,
    sourceJuridique: 'Art. 1520 et 1388 CGI (Legifrance)'
  };
}

/**
 * Génère les arguments de contestation basés sur l'analyse
 * Sources juridiques vérifiées sur Legifrance
 */
function genererArgumentsContestation(
  resultats: {
    teomCalculee: number;
    teomPayee: number;
    difference: number;
    vlcActualisee: number;
  },
  serviceQuestions?: ServiceQuestions
): ContestationArgument[] {
  const arguments_: ContestationArgument[] = [];

  // 1. Argument sur la différence de calcul (erreur de base imposable)
  if (resultats.difference > 50) {
    arguments_.push({
      id: 'erreur_calcul',
      titre: 'Erreur de calcul de la base imposable',
      description: `La TEOM calculée (${resultats.teomCalculee.toFixed(2)} €) diffère significativement de la TEOM payée (${resultats.teomPayee.toFixed(2)} €), soit un écart de ${resultats.difference.toFixed(2)} €. Cela peut indiquer une erreur dans la VLC retenue par l'administration.`,
      baseJuridique: 'Art. 1520 CGI — La TEOM est calculée sur la base de la valeur locative cadastrale retenue pour la taxe foncière (Art. 1388 CGI)',
      force: resultats.difference > 200 ? 'forte' : 'moyenne'
    });
  }

  // 2. Arguments liés au service de collecte
  if (serviceQuestions) {
    // Service non rendu — exonération de plein droit
    if (!serviceQuestions.collecteEffectuee) {
      arguments_.push({
        id: 'service_non_rendu',
        titre: 'Absence de service de collecte',
        description: 'Votre habitation ne bénéficie d\'aucun service de collecte des ordures ménagères. La TEOM n\'est due que si le service est effectivement organisé et rendu.',
        baseJuridique: 'Art. 1520 al. 1 CGI — La TEOM est établie en vue de pourvoir aux dépenses du service de collecte. Jurisprudence CE, 31 mars 2014, n°368111 : la TEOM n\'est pas due pour les locaux non desservis.',
        force: 'forte'
      });
    }

    // Fréquence insuffisante
    if (serviceQuestions.frequenceCollecte === 'mensuelle' || serviceQuestions.frequenceCollecte === 'jamais') {
      arguments_.push({
        id: 'service_insuffisant',
        titre: 'Service de collecte insuffisant',
        description: `La fréquence de collecte (${serviceQuestions.frequenceCollecte}) est nettement inférieure à la normale, justifiant une réduction de la TEOM.`,
        baseJuridique: 'Art. 1520 CGI — La taxe est proportionnée au service rendu. Jurisprudence TA : un service manifestement insuffisant peut justifier un dégrèvement partiel.',
        force: 'moyenne'
      });
    }

    // Distance au point de collecte
    if (serviceQuestions.distancePointCollecte === 'plus_500m') {
      arguments_.push({
        id: 'distance_collecte',
        titre: 'Point de collecte trop éloigné',
        description: 'Le point de collecte le plus proche est situé à plus de 500 mètres de votre habitation, ce qui constitue un service dégradé.',
        baseJuridique: 'Jurisprudence administrative — L\'éloignement excessif du point de collecte peut caractériser un service non rendu au sens de l\'Art. 1520 CGI.',
        force: 'moyenne'
      });
    }
  }

  return arguments_;
}

/**
 * Estime l'économie potentielle en cas de contestation réussie
 */
export function estimerEconomie(
  teomPayee: number,
  argumentsContestation: ContestationArgument[]
): { economieMin: number; economieMax: number; probabiliteSucces: number } {
  if (argumentsContestation.length === 0) {
    return { economieMin: 0, economieMax: 0, probabiliteSucces: 0 };
  }

  // Évaluation basée sur la force des arguments
  const argumentsForts = argumentsContestation.filter(a => a.force === 'forte').length;
  const argumentsMoyens = argumentsContestation.filter(a => a.force === 'moyenne').length;

  let probabiliteSucces = 0;
  let tauxReductionMin = 0;
  let tauxReductionMax = 0;

  if (argumentsForts > 0) {
    probabiliteSucces = Math.min(80 + (argumentsForts * 5), 95);
    tauxReductionMin = 50;
    tauxReductionMax = 100;
  } else if (argumentsMoyens > 0) {
    probabiliteSucces = Math.min(40 + (argumentsMoyens * 10), 70);
    tauxReductionMin = 20;
    tauxReductionMax = 50;
  } else {
    probabiliteSucces = 20;
    tauxReductionMin = 10;
    tauxReductionMax = 30;
  }

  return {
    economieMin: Math.round(teomPayee * (tauxReductionMin / 100)),
    economieMax: Math.round(teomPayee * (tauxReductionMax / 100)),
    probabiliteSucces
  };
}
