// Builder partagé des emails de relance SIP — modèle 4+4.
//
// Deux phases distinctes de 4 relances chacune :
//   Phase 1 : réclamation envoyée, numéro de dossier SIP encore inconnu.
//             Ton « vérification / absence de réponse », cadence J+7 ouvrés.
//   Phase 2 : numéro de dossier SIP enregistré (instruction confirmée).
//             Ton « suivi d'instruction », cadence J+10 calendaires.
//
// Utilisé par `cron-relances-sip` (automatique) et `send-relance-sip` (manuel)
// pour garantir un contenu identique. Ne pas dupliquer le template ailleurs.

export const MANDATAIRE = {
  nom: "MaTaxeFoncière.fr",
  responsable: "Nicolas Trochoux",
  siret: "938 243 334 00019",
  siege: "71-73 avenue d'Italie, 75013 Paris",
  email: "reclamations@ma-taxe-fonciere.fr",
};

/** Nombre maximal de relances par phase. Au-delà → mise en pause. */
export const MAX_RELANCES_PAR_PHASE = 4;

export function formatDateFR(d: Date | string): string {
  return new Date(d).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** J+`daysToAdd`, décalé au lundi si le résultat tombe un week-end. */
export function nextBusinessWeekday(base: Date, daysToAdd: number): Date {
  const result = new Date(base.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  const day = result.getDay();
  if (day === 6) result.setDate(result.getDate() + 2);
  if (day === 0) result.setDate(result.getDate() + 1);
  return result;
}

export interface RelanceEmailContext {
  phase: 1 | 2;
  relanceNum: number; // 1..4 au sein de la phase
  ref: string;
  numeroDossierSip?: string;
  taxYear: number;
  adresseBien: string;
  dateEnvoiOriginal: string;
  dateDelaiLegal: string; // 6 mois depuis date_envoi (Art. R*198-10 LPF)
  derniereRelanceDate?: string;
  centreNom: string;
  mandantNom?: string;
  taxeActuelle?: number;
  taxeEstimee?: number;
  ecartAnnuel?: number;
  ecartPercent?: number;
}

interface LevelContent {
  subject: string;
  alertBlock: string;
  intro: string;
  specificBody: string;
  cloture: string;
}

function buildPhase1(ctx: RelanceEmailContext, mandantStr: string, previousStr: string): LevelContent {
  const { relanceNum, ref, taxYear, dateEnvoiOriginal, dateDelaiLegal, derniereRelanceDate } = ctx;

  if (relanceNum === 1) {
    return {
      subject: `[Relance] Vérification réception — Réclamation TF ${taxYear} — Réf. ${ref}`,
      alertBlock: "",
      intro: `Nous nous permettons de vous contacter afin de nous assurer de la bonne réception de notre réclamation contentieuse, déposée le <strong>${dateEnvoiOriginal}</strong> auprès de votre service.`,
      specificBody: `
        <p>Il est possible que ce courrier soit en cours d'enregistrement ou d'attribution à un agent instructeur. Nous ne souhaitons pas alourdir votre charge de travail, mais la préservation des droits de ${mandantStr} impose que nous disposions d'une confirmation de prise en charge.</p>
        <p>Nous vous remercions de bien vouloir :</p>
        <ol>
          <li>Confirmer la réception et l'enregistrement de notre dossier de réclamation ;</li>
          <li>Nous indiquer si des pièces complémentaires seraient nécessaires à l'instruction ;</li>
          <li>Nous communiquer, si possible, un délai prévisionnel de traitement.</li>
        </ol>`,
      cloture: `Nous demeurons entièrement disponibles pour faciliter l'instruction de ce dossier et vous remercions par avance de votre retour.`,
    };
  }

  if (relanceNum === 2) {
    return {
      subject: `[2ème relance] Réclamation contentieuse TF ${taxYear} — Réf. ${ref}`,
      alertBlock: `
        <div style="background:#FFF7ED;border-left:4px solid #F97316;padding:14px 18px;margin:20px 0;border-radius:0 6px 6px 0;">
          <p style="margin:0;font-size:13px;color:#9A3412;font-weight:600;">Aucune réponse reçue à ce jour</p>
          <p style="margin:6px 0 0;font-size:13px;color:#9A3412;">Notre réclamation du ${dateEnvoiOriginal} et notre première relance ${derniereRelanceDate ? `du ${derniereRelanceDate}` : ""} sont restées sans accusé de réception ni réponse de votre part.</p>
        </div>`,
      intro: `Nous revenons vers vous pour la deuxième fois concernant ${previousStr}, à ce jour sans réponse de votre service.`,
      specificBody: `
        <p>Nous comprenons que vos services instruisent un volume important de dossiers. Cependant, l'absence prolongée d'accusé de réception nous contraint à renouveler notre demande afin de préserver les droits et les délais de ${mandantStr}.</p>
        <p>Nous vous sollicitons pour obtenir :</p>
        <ol>
          <li>Un accusé de réception formel de notre réclamation contentieuse ;</li>
          <li>L'identifiant ou le numéro de dossier attribué par votre service ;</li>
          <li>Une estimation du délai de traitement.</li>
        </ol>`,
      cloture: `Nous nous tenons à votre disposition pour tout renseignement complémentaire et espérons pouvoir résoudre ce dossier dans les meilleurs délais.`,
    };
  }

  if (relanceNum === 3) {
    return {
      subject: `[3ème relance] Délai réglementaire — Réclamation TF ${taxYear} — Réf. ${ref}`,
      alertBlock: `
        <div style="background:#FEF9C3;border:2px solid #EAB308;border-radius:8px;padding:16px;margin:20px 0;">
          <p style="margin:0;font-size:13px;font-weight:700;color:#713F12;">⚠ Rappel du délai réglementaire (Art. R*198-10 LPF)</p>
          <p style="margin:8px 0 0;font-size:13px;color:#713F12;">Le délai de six mois imparti à l'administration pour statuer sur cette réclamation expire le <strong>${dateDelaiLegal}</strong>. À défaut de décision expresse, ${mandantStr} acquiert le droit de saisir la juridiction administrative compétente.</p>
        </div>`,
      intro: `Nous nous permettons d'attirer respectueusement votre attention sur les délais légaux applicables à notre réclamation du <strong>${dateEnvoiOriginal}</strong>, à ce jour sans réponse malgré ${relanceNum - 1} relances successives.`,
      specificBody: `
        <p>Conformément à l'<strong>article R*198-10 du Livre des Procédures Fiscales</strong>, l'administration dispose d'un délai de six mois pour statuer sur une réclamation contentieuse. L'expiration de ce délai sans décision expresse constitue une décision implicite de rejet et ouvre droit au recours devant le tribunal administratif.</p>
        <p>Dans ce contexte, nous vous demandons de bien vouloir, dans les meilleurs délais :</p>
        <ol>
          <li>Confirmer la réception et l'instruction de notre dossier ;</li>
          <li>Nous communiquer l'état d'avancement et une date prévisionnelle de décision ;</li>
          <li>Nous indiquer si un entretien téléphonique ou une rencontre pourrait faciliter le traitement.</li>
        </ol>
        <p>Notre souhait demeure de parvenir à une résolution amiable et rapide de ce dossier, dans le respect des droits de toutes les parties.</p>`,
      cloture: `Nous vous remercions de l'attention que vous voudrez bien porter à ce dossier et restons disponibles pour tout échange.`,
    };
  }

  // relanceNum === 4 — urgence pré-contentieux, dernière relance phase 1
  return {
    subject: `[Relance N°4 — Urgente] Réclamation contentieuse TF ${taxYear} — Réf. ${ref}`,
    alertBlock: `
      <div style="background:#FEE2E2;border:2px solid #DC2626;border-radius:8px;padding:16px;margin:20px 0;">
        <p style="margin:0;font-size:13px;font-weight:700;color:#7F1D1D;">⚠ Situation nécessitant une réponse urgente</p>
        <p style="margin:8px 0 0;font-size:13px;color:#7F1D1D;">Malgré <strong>${relanceNum - 1} relances</strong> successives depuis le ${dateEnvoiOriginal}, nous n'avons reçu aucun accusé de réception ni réponse à ce dossier. Le délai réglementaire de six mois (Art. R*198-10 LPF) expire le <strong>${dateDelaiLegal}</strong>.</p>
      </div>`,
    intro: `Ce courrier constitue notre <strong>${relanceNum}ème relance</strong> concernant notre réclamation contentieuse du ${dateEnvoiOriginal}, à ce jour sans réponse de votre service.`,
    specificBody: `
      <p>Nonobstant nos démarches répétées, aucune confirmation de réception, aucun numéro de dossier et aucune décision ne nous ont été communiqués à ce jour.</p>
      <p>Nous vous demandons donc, avec la plus grande urgence, de bien vouloir :</p>
      <ol>
        <li>Confirmer immédiatement la réception et l'enregistrement de notre réclamation ;</li>
        <li>Nous transmettre une décision ou, à défaut, une date ferme de décision ;</li>
        <li>Prendre toute mesure propre à éviter que ${mandantStr} ne soit contraint de saisir le tribunal administratif compétent.</li>
      </ol>
      <p>Nous souhaitons sincèrement régler cette situation à l'amiable. Si une erreur d'acheminement ou une difficulté technique est à l'origine de l'absence de réponse, nous demeurons disponibles pour vous re-transmettre l'intégralité du dossier dans les meilleurs délais.</p>`,
    cloture: `Dans l'attente d'un retour que nous espérons prochain, nous vous prions d'agréer l'assurance de notre parfaite considération.`,
  };
}

function buildPhase2(ctx: RelanceEmailContext, mandantStr: string, previousStr: string): LevelContent {
  const { relanceNum, ref, taxYear, dateEnvoiOriginal, dateDelaiLegal, derniereRelanceDate, numeroDossierSip } = ctx;
  const sipRef = numeroDossierSip ? ` sous la référence ${numeroDossierSip}` : "";

  if (relanceNum === 1) {
    return {
      subject: `[Relance] Avancement instruction — Réclamation TF ${taxYear} — Réf. ${ref}`,
      alertBlock: `
        <div style="background:#EFF6FF;border-left:4px solid #3B82F6;padding:14px 18px;margin:20px 0;border-radius:0 6px 6px 0;">
          <p style="margin:0;font-size:13px;color:#1E40AF;font-weight:600;">Dossier enregistré — En attente de décision</p>
          <p style="margin:6px 0 0;font-size:13px;color:#1E40AF;">Votre service a bien pris en charge notre réclamation contentieuse du ${dateEnvoiOriginal}${sipRef}. Nous n'avons toutefois pas encore reçu de mise à jour sur l'avancement de l'instruction.</p>
        </div>`,
      intro: `Nous nous permettons de vous contacter concernant notre réclamation contentieuse du <strong>${dateEnvoiOriginal}</strong>, dont nous avons bien pris note de la prise en charge par vos services${sipRef}.`,
      specificBody: `
        <p>Nous ne souhaitons pas alourdir votre charge de travail, mais la préservation des droits et des délais de ${mandantStr} nous impose de faire le point sur l'avancement de ce dossier.</p>
        <p>Nous vous remercions de bien vouloir :</p>
        <ol>
          <li>Nous confirmer l'état d'avancement de l'instruction ;</li>
          <li>Nous indiquer si des pièces complémentaires seraient nécessaires ;</li>
          <li>Nous communiquer, si possible, un délai prévisionnel de traitement.</li>
        </ol>`,
      cloture: `Nous demeurons entièrement disponibles pour faciliter l'instruction de ce dossier et vous remercions par avance de votre retour.`,
    };
  }

  if (relanceNum === 2) {
    return {
      subject: `[2ème relance] Suivi instruction — Réclamation TF ${taxYear} — Réf. ${ref}`,
      alertBlock: `
        <div style="background:#FFF7ED;border-left:4px solid #F97316;padding:14px 18px;margin:20px 0;border-radius:0 6px 6px 0;">
          <p style="margin:0;font-size:13px;color:#9A3412;font-weight:600;">Instruction en cours — Décision en attente</p>
          <p style="margin:6px 0 0;font-size:13px;color:#9A3412;">Nous avons bien pris note de la prise en charge de ce dossier par vos services. Cependant, aucune décision ni information sur l'avancement ne nous a été communiquée à ce jour.</p>
        </div>`,
      intro: `Nous revenons vers vous pour la deuxième fois concernant ${previousStr}, en attente d'une mise à jour sur l'avancement de l'instruction.`,
      specificBody: `
        <p>Nous comprenons que vos services instruisent un volume important de dossiers. La préservation des droits et des délais de ${mandantStr} nous impose cependant de solliciter un retour sur ce dossier.</p>
        <p>Nous vous sollicitons pour obtenir :</p>
        <ol>
          <li>Une confirmation du statut actuel du dossier ;</li>
          <li>Une estimation du délai de traitement et de décision ;</li>
          <li>L'indication de toute pièce complémentaire utile à l'instruction.</li>
        </ol>`,
      cloture: `Nous restons entièrement disponibles pour faciliter le traitement de ce dossier et vous remercions de votre attention.`,
    };
  }

  if (relanceNum === 3) {
    return {
      subject: `[3ème relance] Délai réglementaire — Réclamation TF ${taxYear} — Réf. ${ref}`,
      alertBlock: `
        <div style="background:#FEF9C3;border:2px solid #EAB308;border-radius:8px;padding:16px;margin:20px 0;">
          <p style="margin:0;font-size:13px;font-weight:700;color:#713F12;">⚠ Rappel du délai réglementaire (Art. R*198-10 LPF)</p>
          <p style="margin:8px 0 0;font-size:13px;color:#713F12;">Le délai de six mois imparti à l'administration pour statuer expire le <strong>${dateDelaiLegal}</strong>. À défaut de décision expresse, ${mandantStr} acquiert le droit de saisir la juridiction administrative compétente.</p>
        </div>`,
      intro: `Nous nous permettons d'attirer respectueusement votre attention sur les délais légaux applicables à notre réclamation du <strong>${dateEnvoiOriginal}</strong>, dont nous avons bien pris note de la prise en charge par vos services${sipRef}.`,
      specificBody: `
        <p>Conformément à l'<strong>article R*198-10 du Livre des Procédures Fiscales</strong>, l'administration dispose d'un délai de six mois pour statuer sur une réclamation contentieuse. L'expiration de ce délai sans décision expresse constitue une décision implicite de rejet et ouvre droit au recours devant le tribunal administratif.</p>
        <p>Dans ce contexte, nous vous demandons de bien vouloir, dans les meilleurs délais :</p>
        <ol>
          <li>Nous confirmer la date prévisionnelle de décision sur ce dossier ;</li>
          <li>Nous communiquer l'état d'avancement de l'instruction ;</li>
          <li>Nous indiquer si un entretien téléphonique pourrait accélérer le traitement.</li>
        </ol>
        <p>Notre souhait demeure de parvenir à une résolution amiable et rapide de ce dossier, dans le respect des droits de toutes les parties.</p>`,
      cloture: `Nous vous remercions de l'attention que vous voudrez bien porter à ce dossier et restons disponibles pour tout échange.`,
    };
  }

  // relanceNum === 4 — demande de date ferme, dernière relance phase 2
  return {
    subject: `[Relance N°4] Point d'avancement — Réclamation TF ${taxYear} — Réf. ${ref}`,
    alertBlock: `
      <div style="background:#FFF7ED;border-left:4px solid #F97316;padding:14px 18px;margin:20px 0;border-radius:0 6px 6px 0;">
        <p style="margin:0;font-size:13px;color:#9A3412;font-weight:600;">Délai d'instruction inhabituellement long</p>
        <p style="margin:6px 0 0;font-size:13px;color:#9A3412;">Il s'est écoulé un temps conséquent depuis le dépôt de notre réclamation le ${dateEnvoiOriginal}. Malgré <strong>${relanceNum - 1} contacts</strong> successifs, nous n'avons pas encore reçu de décision ni de date prévisionnelle.</p>
      </div>`,
    intro: `Ce courrier constitue notre <strong>${relanceNum}ème relance</strong> concernant notre réclamation contentieuse du ${dateEnvoiOriginal}, enregistrée par votre service${sipRef}.`,
    specificBody: `
      <p>Nous comprenons que les délais d'instruction peuvent varier en fonction de la charge de vos services, et nous n'ignorons pas les contraintes qui sont les vôtres. Cependant, le délai écoulé depuis notre dépôt initial nous conduit à solliciter respectueusement une réponse plus précise sur ce dossier.</p>
      <p>Nous vous serions reconnaissants de bien vouloir :</p>
      <ol>
        <li>Nous communiquer une date ferme ou une fourchette prévisionnelle pour la décision ;</li>
        <li>Nous confirmer que ce dossier est bien en cours d'examen actif ;</li>
        <li>Nous indiquer si un échange direct avec votre service pourrait accélérer le traitement.</li>
      </ol>
      <p>Notre souhait est de trouver une issue favorable dans les meilleures conditions pour toutes les parties.</p>`,
    cloture: `Nous vous remercions sincèrement de l'attention que vous voudrez bien porter à ce dossier et vous prions d'agréer l'expression de notre parfaite considération.`,
  };
}

export function buildRelanceEmail(ctx: RelanceEmailContext): { subject: string; html: string; text: string } {
  const {
    phase, relanceNum, ref, numeroDossierSip, taxYear, adresseBien,
    dateEnvoiOriginal, dateDelaiLegal, centreNom, mandantNom,
  } = ctx;

  const mandantStr = mandantNom ? `notre mandant ${mandantNom}` : "notre mandant";
  const previousStr = ctx.derniereRelanceDate
    ? `notre réclamation initiale du ${dateEnvoiOriginal} et notre relance du ${ctx.derniereRelanceDate}`
    : `notre réclamation contentieuse du ${dateEnvoiOriginal}`;

  const savingsBlock = (ctx.ecartAnnuel && ctx.ecartAnnuel > 0 && ctx.taxeActuelle && ctx.taxeEstimee)
    ? `
    <div style="background:#F0F9FF;border:1px solid #BAE6FD;border-radius:8px;padding:16px;margin:16px 0;">
      <p style="margin:0 0 6px;font-size:13px;color:#64748B;font-weight:600;">Objet de la réclamation</p>
      <p style="margin:0 0 4px;font-size:13px;">Taxe foncière déclarée : <strong>${ctx.taxeActuelle.toFixed(2)} €</strong></p>
      <p style="margin:0 0 4px;font-size:13px;">Base taxable contestée : <strong>${ctx.taxeEstimee.toFixed(2)} €</strong></p>
      <p style="margin:0;font-size:14px;font-weight:700;color:#0369A1;">
        Dégrèvement demandé : ${ctx.ecartAnnuel.toFixed(2)} €${ctx.ecartPercent ? ` (${ctx.ecartPercent.toFixed(0)}%)` : ""}
      </p>
    </div>`
    : "";

  const { subject, alertBlock, intro, specificBody, cloture } =
    phase === 2 ? buildPhase2(ctx, mandantStr, previousStr) : buildPhase1(ctx, mandantStr, previousStr);

  const phaseLabel = phase === 2 ? "Phase 2 — instruction" : "Phase 1 — accusé de réception";

  const refBox = `
    <div style="background:#F8FAFC;border-left:4px solid #2563EB;padding:14px 18px;margin:20px 0;border-radius:0 6px 6px 0;font-size:13px;line-height:1.8;">
      <strong>Réf. interne MaTaxeFoncière :</strong> ${ref}<br>
      ${numeroDossierSip ? `<strong>Réf. dossier SIP :</strong> ${numeroDossierSip}<br>` : ""}
      <strong>Bien concerné :</strong> ${adresseBien}<br>
      <strong>Taxe Foncière :</strong> Année ${taxYear}<br>
      <strong>Date d'envoi initial :</strong> ${dateEnvoiOriginal}<br>
      <strong>Relance :</strong> ${relanceNum}/${MAX_RELANCES_PAR_PHASE} (${phaseLabel})
    </div>`;

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1E293B;margin:0;padding:20px;line-height:1.7;background:#F1F5F9;">
  <div style="max-width:640px;margin:0 auto;">

    <div style="background:#1E3A5F;color:#fff;padding:20px 24px;border-radius:8px 8px 0 0;">
      <p style="margin:0 0 4px;font-size:12px;opacity:0.7;text-transform:uppercase;letter-spacing:0.5px;">Relance N°${relanceNum} — ${phaseLabel}</p>
      <h2 style="margin:0;font-size:18px;">Réclamation contentieuse — Taxe Foncière ${taxYear}</h2>
      <p style="margin:6px 0 0;font-size:13px;opacity:0.85;">${adresseBien}</p>
    </div>

    <div style="background:#fff;padding:28px 24px;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 8px 8px;">

      <p style="margin:0 0 16px;"><strong>À l'attention de ${centreNom}</strong></p>
      <p style="margin:0 0 16px;">Madame, Monsieur,</p>
      <p style="margin:0 0 16px;">${intro}</p>

      ${refBox}
      ${savingsBlock}
      ${alertBlock}
      ${specificBody}

      <p style="margin:16px 0;">${cloture}</p>

      <p style="margin:24px 0 8px;">
        <strong>${MANDATAIRE.responsable}</strong><br>
        ${MANDATAIRE.nom}<br>
        Mandataire fiscal agréé — SIRET : ${MANDATAIRE.siret}<br>
        ${MANDATAIRE.siege}<br>
        <a href="mailto:${MANDATAIRE.email}" style="color:#2563EB;">${MANDATAIRE.email}</a>
      </p>

      <hr style="border:none;border-top:1px solid #E2E8F0;margin:24px 0;">
      <p style="margin:0;font-size:11px;color:#94A3B8;line-height:1.6;">
        Ce message est envoyé automatiquement au nom de notre mandant propriétaire du bien susmentionné,
        en vertu du mandat de représentation fiscale dûment signé et conservé dans nos dossiers.<br>
        Relance N°${relanceNum} (${phaseLabel}) — Générée le ${new Date().toLocaleDateString("fr-FR")} — Réf. ${ref}
      </p>
    </div>

  </div>
</body>
</html>`;

  const text = `RELANCE N°${relanceNum} (${phaseLabel}) — Réclamation contentieuse TF ${taxYear}
À l'attention de ${centreNom}
Réf. interne MaTaxeFoncière : ${ref}${numeroDossierSip ? `\nRéf. dossier SIP : ${numeroDossierSip}` : ""}

Madame, Monsieur,

Bien concerné : ${adresseBien}
Taxe Foncière : Année ${taxYear}
Date d'envoi initial : ${dateEnvoiOriginal}
${ctx.ecartAnnuel ? `Dégrèvement demandé : ${ctx.ecartAnnuel.toFixed(2)} €` : ""}

Cette relance automatique fait suite à l'absence de réponse à nos précédents courriers.
Nous vous remercions de bien vouloir confirmer la réception de ce dossier et nous communiquer l'avancement de son instruction.

Délai réglementaire (Art. R*198-10 LPF) : ${dateDelaiLegal}

${MANDATAIRE.responsable}
${MANDATAIRE.nom} — SIRET : ${MANDATAIRE.siret}
${MANDATAIRE.siege}
${MANDATAIRE.email}`;

  return { subject, html, text };
}
