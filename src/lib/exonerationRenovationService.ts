/**
 * Service de calcul d'exonération de taxe foncière pour travaux de rénovation énergétique
 * Base légale : Art. 1383-0 B CGI (version en vigueur au 01/01/2025, modifié par LOI n°2023-1322 du 29/12/2023)
 * Source : Legifrance - Art. 1383-0 B du Code Général des Impôts
 * 
 * Conditions légales :
 * - Logement achevé AVANT le 1er janvier 1989 (date fixe, Art. 1383-0 B al. 1)
 * - Dépenses > 10 000 € TTC sur 1 an OU > 15 000 € TTC sur 3 ans (Art. 1383-0 B al. 2)
 * - Travaux éligibles au sens de l'Art. 200 quater CGI (dans sa version en vigueur)
 * - Exonération de 50% à 100% pendant 3 ans sur délibération communale
 * - Non renouvelable pendant 10 ans après expiration de l'exonération précédente
 */

// Constantes légales (Art. 1383-0 B CGI)
export const SEUIL_DEPENSES_1_AN = 10000;      // 10 000 € minimum sur 1 an
export const SEUIL_DEPENSES_3_ANS = 15000;     // 15 000 € minimum sur 3 ans
export const ANNEE_ACHEVEMENT_LIMITE = 1989;   // Logement achevé avant le 1er janvier 1989 (Art. 1383-0 B CGI)
export const DUREE_EXONERATION = 3;             // 3 ans d'exonération
export const DELAI_NON_RENOUVELLEMENT = 10;     // Non renouvelable pendant 10 ans

// Taux d'exonération possibles selon délibération communale
export const TAUX_EXONERATION_MIN = 50;         // 50% minimum
export const TAUX_EXONERATION_MAX = 100;        // 100% maximum

/**
 * Travaux éligibles (Art. 200 quater CGI, version en vigueur au 01/01/2025)
 * 
 * ATTENTION : La chaudière à condensation (gaz) a été retirée de la liste
 * des équipements éligibles depuis le 01/01/2024 (LFI 2024, Art. 200 quater I-1°-b supprimé).
 */
export const TRAVAUX_ELIGIBLES = [
  { id: 'isolation_murs', label: 'Isolation des murs', categorie: 'isolation' },
  { id: 'isolation_toiture', label: 'Isolation de la toiture', categorie: 'isolation' },
  { id: 'isolation_planchers', label: 'Isolation des planchers bas', categorie: 'isolation' },
  { id: 'fenetres', label: 'Fenêtres double/triple vitrage', categorie: 'isolation' },
  { id: 'pompe_chaleur', label: 'Pompe à chaleur (air/eau ou géothermique)', categorie: 'chauffage' },
  { id: 'chaudiere_biomasse', label: 'Chaudière biomasse', categorie: 'chauffage' },
  { id: 'vmc_double_flux', label: 'VMC double flux', categorie: 'ventilation' },
  { id: 'chauffe_eau_solaire', label: 'Chauffe-eau solaire', categorie: 'eau_chaude' },
  { id: 'chauffe_eau_thermodynamique', label: 'Chauffe-eau thermodynamique', categorie: 'eau_chaude' },
  { id: 'panneaux_solaires', label: 'Panneaux solaires photovoltaïques', categorie: 'production_energie' },
  { id: 'audit_energetique', label: 'Audit énergétique', categorie: 'diagnostic' },
  { id: 'regulation_chauffage', label: 'Régulation/programmation du chauffage', categorie: 'regulation' }
] as const;

export type TravauxEligibleId = typeof TRAVAUX_ELIGIBLES[number]['id'];

export interface TravauxData {
  travauxRealises: TravauxEligibleId[];
  montantTotalDepenses: number;
  anneeFinTravaux: number;                  // Année de paiement final
  periodeDepenses: '1_an' | '3_ans';        // Sur quelle période les dépenses ont été effectuées
  entrepriseRGE: boolean;                    // Travaux réalisés par entreprise RGE
}

export interface PropertyRenovationData {
  anneeConstruction: number;
  anneeAchevement?: number;                 // Si différent de construction
  taxeFonciereActuelle: number;
  codeInsee?: string;
  adresse?: string;
}

export interface ExonerationResult {
  eligible: boolean;
  raisonsIneligibilite: string[];
  economiePotentielle: number;              // Économie totale sur 3 ans
  economieAnnuelle: number;                 // Économie par an
  tauxExonerationEstime: number;            // 50-100% selon commune
  dureeExoneration: number;                 // 3 ans
  dateLimiteDeclaration: string;            // Date limite pour déposer la déclaration
  anneePremiereExoneration: number;         // Première année d'application
  piecesJustificatives: PieceJustificative[];
  conditionsRemplies: ConditionRemplie[];
  sourceJuridique: string;
}

export interface PieceJustificative {
  id: string;
  label: string;
  description: string;
  obligatoire: boolean;
}

export interface ConditionRemplie {
  condition: string;
  remplie: boolean;
  valeurAttendue: string;
  valeurConstatee: string;
}

/**
 * Vérifie l'éligibilité à l'exonération et calcule l'économie potentielle
 * Base légale : Art. 1383-0 B CGI
 */
export function verifierEligibilite(
  propertyData: PropertyRenovationData,
  travauxData: TravauxData,
  tauxExonerationCommune: number = TAUX_EXONERATION_MAX // Par défaut 100%
): ExonerationResult {
  const raisonsIneligibilite: string[] = [];
  const conditionsRemplies: ConditionRemplie[] = [];

  // 1. Vérification de l'ancienneté du logement
  // Art. 1383-0 B CGI : "logements achevés avant le 1er janvier 1989"
  const anneeReference = propertyData.anneeAchevement || propertyData.anneeConstruction;
  const achevementAvant1989 = anneeReference < ANNEE_ACHEVEMENT_LIMITE;

  conditionsRemplies.push({
    condition: 'Logement achevé avant le 1er janvier 1989',
    remplie: achevementAvant1989,
    valeurAttendue: `Achevé avant ${ANNEE_ACHEVEMENT_LIMITE}`,
    valeurConstatee: `Achevé en ${anneeReference}`
  });

  if (!achevementAvant1989) {
    raisonsIneligibilite.push(
      `Le logement doit être achevé avant le 1er janvier 1989 (Art. 1383-0 B CGI). ` +
      `Votre logement a été achevé en ${anneeReference}.`
    );
  }

  // 2. Vérification du montant des dépenses
  const seuilApplicable = travauxData.periodeDepenses === '1_an' 
    ? SEUIL_DEPENSES_1_AN 
    : SEUIL_DEPENSES_3_ANS;
  const depensesSuffisantes = travauxData.montantTotalDepenses >= seuilApplicable;

  conditionsRemplies.push({
    condition: 'Montant des dépenses',
    remplie: depensesSuffisantes,
    valeurAttendue: travauxData.periodeDepenses === '1_an' 
      ? `≥ ${SEUIL_DEPENSES_1_AN.toLocaleString('fr-FR')} € sur 1 an`
      : `≥ ${SEUIL_DEPENSES_3_ANS.toLocaleString('fr-FR')} € sur 3 ans`,
    valeurConstatee: `${travauxData.montantTotalDepenses.toLocaleString('fr-FR')} €`
  });

  if (!depensesSuffisantes) {
    raisonsIneligibilite.push(
      `Le montant des dépenses doit être supérieur à ${seuilApplicable.toLocaleString('fr-FR')} € ` +
      `sur ${travauxData.periodeDepenses === '1_an' ? '1 an' : '3 ans'}. ` +
      `Montant déclaré : ${travauxData.montantTotalDepenses.toLocaleString('fr-FR')} €.`
    );
  }

  // 3. Vérification des travaux éligibles
  const travauxValides = travauxData.travauxRealises.filter(t =>
    TRAVAUX_ELIGIBLES.some(te => te.id === t)
  );
  const auMoinsUnTravailEligible = travauxValides.length > 0;

  conditionsRemplies.push({
    condition: 'Travaux éligibles réalisés',
    remplie: auMoinsUnTravailEligible,
    valeurAttendue: 'Au moins 1 type de travaux éligible',
    valeurConstatee: `${travauxValides.length} type(s) de travaux`
  });

  if (!auMoinsUnTravailEligible) {
    raisonsIneligibilite.push(
      'Aucun travaux éligible n\'a été sélectionné. Les travaux doivent concerner ' +
      'l\'isolation thermique, le chauffage, la ventilation ou la production d\'énergie renouvelable.'
    );
  }

  // 4. Vérification entreprise RGE
  conditionsRemplies.push({
    condition: 'Entreprise RGE',
    remplie: travauxData.entrepriseRGE,
    valeurAttendue: 'Entreprise certifiée RGE',
    valeurConstatee: travauxData.entrepriseRGE ? 'Oui' : 'Non'
  });

  if (!travauxData.entrepriseRGE) {
    raisonsIneligibilite.push(
      'Les travaux doivent être réalisés par une entreprise certifiée RGE ' +
      '(Reconnu Garant de l\'Environnement).'
    );
  }

  // Détermination de l'éligibilité globale
  const eligible = raisonsIneligibilite.length === 0;

  // Calcul de l'économie potentielle
  const tauxEffectif = Math.min(Math.max(tauxExonerationCommune, TAUX_EXONERATION_MIN), TAUX_EXONERATION_MAX);
  const economieAnnuelle = eligible 
    ? propertyData.taxeFonciereActuelle * (tauxEffectif / 100)
    : 0;
  const economiePotentielle = economieAnnuelle * DUREE_EXONERATION;

  // Calcul des dates
  const anneePremiereExoneration = travauxData.anneeFinTravaux + 1;
  const dateLimiteDeclaration = `31 décembre ${travauxData.anneeFinTravaux}`;

  // Liste des pièces justificatives
  const piecesJustificatives = genererPiecesJustificatives(travauxData);

  return {
    eligible,
    raisonsIneligibilite,
    economiePotentielle: Math.round(economiePotentielle * 100) / 100,
    economieAnnuelle: Math.round(economieAnnuelle * 100) / 100,
    tauxExonerationEstime: tauxEffectif,
    dureeExoneration: DUREE_EXONERATION,
    dateLimiteDeclaration,
    anneePremiereExoneration,
    piecesJustificatives,
    conditionsRemplies,
    sourceJuridique: 'Art. 1383-0 B CGI (Legifrance, version 01/01/2025)'
  };
}

/**
 * Génère la liste des pièces justificatives requises
 */
function genererPiecesJustificatives(travauxData: TravauxData): PieceJustificative[] {
  const pieces: PieceJustificative[] = [
    {
      id: 'factures_travaux',
      label: 'Factures des travaux',
      description: 'Factures détaillées mentionnant le montant TTC, la nature des travaux et les dates',
      obligatoire: true
    },
    {
      id: 'attestation_rge',
      label: 'Attestation RGE de l\'entreprise',
      description: 'Certificat de qualification RGE de l\'entreprise ayant réalisé les travaux',
      obligatoire: true
    },
    {
      id: 'justificatif_propriete',
      label: 'Justificatif de propriété',
      description: 'Titre de propriété ou attestation notariée',
      obligatoire: true
    },
    {
      id: 'declaration_h1_h2',
      label: 'Déclaration H1 ou H2',
      description: 'Formulaire de déclaration du logement auprès des impôts',
      obligatoire: true
    },
    {
      id: 'avis_taxe_fonciere',
      label: 'Avis de taxe foncière N-1',
      description: 'Dernier avis de taxe foncière reçu',
      obligatoire: true
    }
  ];

  // Ajout de pièces spécifiques selon les travaux
  if (travauxData.travauxRealises.includes('audit_energetique')) {
    pieces.push({
      id: 'rapport_audit',
      label: 'Rapport d\'audit énergétique',
      description: 'Rapport complet de l\'audit réalisé par un professionnel certifié',
      obligatoire: false
    });
  }

  if (travauxData.travauxRealises.some(t => 
    ['pompe_chaleur', 'chaudiere_biomasse', 'panneaux_solaires'].includes(t)
  )) {
    pieces.push({
      id: 'attestation_conformite',
      label: 'Attestation de conformité',
      description: 'Attestation de conformité de l\'installation (Consuel pour le photovoltaïque)',
      obligatoire: false
    });
  }

  return pieces;
}

/**
 * Calcule l'économie pour différents taux d'exonération
 */
export function calculerEconomiesParTaux(
  taxeFonciereActuelle: number
): { taux: number; economieAnnuelle: number; economieTotale: number }[] {
  const tauxPossibles = [50, 60, 70, 80, 90, 100];
  
  return tauxPossibles.map(taux => ({
    taux,
    economieAnnuelle: Math.round(taxeFonciereActuelle * (taux / 100) * 100) / 100,
    economieTotale: Math.round(taxeFonciereActuelle * (taux / 100) * DUREE_EXONERATION * 100) / 100
  }));
}

/**
 * Vérifie si la commune a adopté une délibération activant l'exonération (Art. 1383-0 B CGI).
 *
 * ⚠️ NON CONNECTÉ — La base nationale des délibérations locales n'est pas encore disponible
 * en open data. Cette fonction retourne un résultat indéterminé (`exonerationActive: null`)
 * pour indiquer que l'état réel de la délibération est inconnu.
 *
 * L'appelant doit inviter l'utilisateur à vérifier auprès de sa mairie ou du service
 * des impôts fonciers (SIP) si sa commune a bien voté la délibération.
 */
export async function verifierDeliberationCommune(
  codeInsee: string
): Promise<{ exonerationActive: boolean | null; tauxApplicable: number; dateDeliberation?: string }> {
  console.log(`🏛️ Délibération commune ${codeInsee} : donnée non disponible (source non connectée)`);

  return {
    exonerationActive: null,   // null = inconnu, pas une hypothèse optimiste
    tauxApplicable: TAUX_EXONERATION_MIN, // Taux minimal légal (50%) comme base prudente
    dateDeliberation: undefined,
  };
}

/**
 * Formate le résumé de l'éligibilité pour affichage
 */
export function formaterResumeEligibilite(result: ExonerationResult): string {
  if (result.eligible) {
    return `✅ Éligible à une exonération de ${result.tauxExonerationEstime}% pendant ${result.dureeExoneration} ans.\n` +
      `Économie potentielle : ${result.economiePotentielle.toLocaleString('fr-FR')} € (${result.economieAnnuelle.toLocaleString('fr-FR')} €/an).\n` +
      `Date limite de déclaration : ${result.dateLimiteDeclaration}`;
  } else {
    return `❌ Non éligible à l'exonération.\n\nRaisons :\n• ${result.raisonsIneligibilite.join('\n• ')}`;
  }
}
