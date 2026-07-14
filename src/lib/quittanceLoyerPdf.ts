import { jsPDF } from 'jspdf';

/**
 * Quittance de loyer — mentions obligatoires selon l'art. 21 de la loi
 * n° 89-462 du 6 juillet 1989 :
 *  - identité et adresse du bailleur
 *  - nom du locataire et adresse du logement loué
 *  - période concernée
 *  - détail des sommes versées (loyer hors charges / charges / total)
 *  - date du paiement, lieu et date d'établissement, signature du bailleur
 * En cas de paiement partiel, le bailleur délivre un reçu (et non une quittance).
 */
export interface QuittanceLoyerData {
  bailleurNom: string;
  bailleurAdresse: string;
  locataireNom: string;
  logementAdresse: string;
  mois: number; // 1–12
  annee: number;
  loyerHorsCharges: number;
  charges: number;
  datePaiement: string; // ISO yyyy-mm-dd
  lieuEtablissement: string;
  paiementPartiel: boolean;
  montantPartiel?: number;
}

export const MOIS_FR = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
] as const;

export function formatMontant(montant: number): string {
  return `${montant.toFixed(2).replace('.', ',')} €`;
}

export function getPeriodeLabel(mois: number, annee: number): string {
  const dernierJour = new Date(annee, mois, 0).getDate();
  return `du 1er ${MOIS_FR[mois - 1]} ${annee} au ${dernierJour} ${MOIS_FR[mois - 1]} ${annee}`;
}

export function getTotalQuittance(data: Pick<QuittanceLoyerData, 'loyerHorsCharges' | 'charges'>): number {
  return Math.round((data.loyerHorsCharges + data.charges) * 100) / 100;
}

function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric',
  });
}

export function generateQuittanceLoyerPdf(data: QuittanceLoyerData): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const total = getTotalQuittance(data);
  const montantRecu = data.paiementPartiel ? (data.montantPartiel ?? 0) : total;
  const titre = data.paiementPartiel ? 'REÇU DE PAIEMENT PARTIEL' : 'QUITTANCE DE LOYER';
  const periode = getPeriodeLabel(data.mois, data.annee);
  const moisLabel = `${MOIS_FR[data.mois - 1]} ${data.annee}`;

  // ── Titre ─────────────────────────────────────────────────────────────────
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(titre, 105, 24, { align: 'center' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text(`Période : ${moisLabel}`, 105, 32, { align: 'center' });

  // ── Bailleur / Locataire ──────────────────────────────────────────────────
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Bailleur', 14, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(doc.splitTextToSize(`${data.bailleurNom}\n${data.bailleurAdresse}`, 80), 14, 54);

  doc.setFont('helvetica', 'bold');
  doc.text('Locataire', 120, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(doc.splitTextToSize(`${data.locataireNom}\n${data.logementAdresse}`, 76), 120, 54);

  // ── Corps ─────────────────────────────────────────────────────────────────
  doc.setDrawColor(200, 200, 200);
  doc.line(14, 84, 196, 84);

  const corps = data.paiementPartiel
    ? `Je soussigné(e) ${data.bailleurNom}, bailleur du logement situé ${data.logementAdresse}, ` +
      `reconnais avoir reçu de ${data.locataireNom} la somme de ${formatMontant(montantRecu)} ` +
      `en paiement partiel du loyer et des charges pour la période ${periode}. ` +
      `Le solde restant dû au titre de cette période s'élève à ${formatMontant(Math.max(total - montantRecu, 0))}.`
    : `Je soussigné(e) ${data.bailleurNom}, bailleur du logement situé ${data.logementAdresse}, ` +
      `déclare avoir reçu de ${data.locataireNom} la somme de ${formatMontant(total)} ` +
      `au titre du paiement du loyer et des charges pour la période ${periode}, ` +
      `et lui en donne quittance, sous réserve de tous mes droits.`;

  doc.setFontSize(11);
  doc.text(doc.splitTextToSize(corps, 182), 14, 94);

  // ── Détail des sommes ─────────────────────────────────────────────────────
  let y = 128;
  doc.setFont('helvetica', 'bold');
  doc.text('Détail du règlement', 14, y);
  y += 8;
  doc.setFont('helvetica', 'normal');

  const lignes: [string, string][] = [
    ['Loyer hors charges', formatMontant(data.loyerHorsCharges)],
    ['Provisions pour charges', formatMontant(data.charges)],
  ];
  lignes.forEach(([label, value]) => {
    doc.setTextColor(100, 100, 100);
    doc.text(label, 14, y);
    doc.setTextColor(0, 0, 0);
    doc.text(value, 120, y, { align: 'right' });
    y += 7;
  });

  doc.setDrawColor(200, 200, 200);
  doc.line(14, y - 3, 120, y - 3);
  doc.setFont('helvetica', 'bold');
  doc.text('Total', 14, y + 2);
  doc.text(formatMontant(total), 120, y + 2, { align: 'right' });
  y += 9;

  if (data.paiementPartiel) {
    doc.text('Montant reçu', 14, y + 2);
    doc.text(formatMontant(montantRecu), 120, y + 2, { align: 'right' });
    y += 9;
  }

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 100, 100);
  doc.text('Date du paiement', 14, y + 2);
  doc.setTextColor(0, 0, 0);
  doc.text(formatDateFr(data.datePaiement), 120, y + 2, { align: 'right' });

  // ── Lieu, date, signature ─────────────────────────────────────────────────
  y += 24;
  doc.text(`Fait à ${data.lieuEtablissement}, le ${formatDateFr(data.datePaiement)}`, 14, y);
  y += 10;
  doc.text('Signature du bailleur :', 14, y);
  doc.setFont('helvetica', 'italic');
  doc.text(data.bailleurNom, 14, y + 14);

  // ── Mentions légales ──────────────────────────────────────────────────────
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  const mentions = [
    "Quittance délivrée gratuitement conformément à l'article 21 de la loi n° 89-462 du 6 juillet 1989.",
    'Cette quittance ne libère le locataire que pour la période indiquée et ne présume pas du paiement des termes antérieurs.',
  ];
  doc.text(doc.splitTextToSize(mentions.join(' '), 182), 14, 272);

  const slug = data.paiementPartiel ? 'recu-paiement' : 'quittance-loyer';
  doc.save(`${slug}-${data.annee}-${String(data.mois).padStart(2, '0')}.pdf`);
}
