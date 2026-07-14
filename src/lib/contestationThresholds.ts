/**
 * Seuil minimum de surpraiement pour autoriser la contestation.
 * Marge de sécurité : les taux 2025 pouvant ne pas être parfaitement exacts,
 * on bloque la contestation en dessous de ce montant pour éviter qu'elle
 * joue en défaveur de l'utilisateur.
 */
export const MINIMUM_OVERPAYMENT_AMOUNT = 50; // en euros

export const OVERPAYMENT_BELOW_THRESHOLD_MESSAGE =
  "L'écart entre votre taxe actuelle et notre estimation est inférieur à 50 €. " +
  "Ce montant est trop faible pour garantir que la contestation joue en votre faveur, " +
  "compte tenu des marges de calcul. Nous vous recommandons de ne pas contester dans ce cas.";
