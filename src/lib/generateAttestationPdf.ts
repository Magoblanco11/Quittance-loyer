import { jsPDF } from 'jspdf';
import type { LocalDossierFormData, LocalDossierVLCResult } from './localDossierService';

export function generateAttestationPdf(
  formData: LocalDossierFormData,
  vlcResult: LocalDossierVLCResult
): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const today = new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  const estimatedTax = Math.round(vlcResult.taxe_fonciere_estimee || 0);
  const currentTax = Math.round(parseFloat(formData.taxe_fonciere_actuelle as string) || 0);

  // ── En-tête ───────────────────────────────────────────────────────────────
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('MaTaxeFoncière.fr', 14, 12);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('www.ma-taxe-fonciere.fr', 14, 20);
  doc.text(`Émis le ${today}`, 196, 20, { align: 'right' });

  // ── Titre ─────────────────────────────────────────────────────────────────
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('ATTESTATION DE CONFORMITÉ', 105, 46, { align: 'center' });
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text('Taxe Foncière sur les Propriétés Bâties', 105, 54, { align: 'center' });

  // ── Séparateur ────────────────────────────────────────────────────────────
  doc.setDrawColor(200, 200, 200);
  doc.line(14, 60, 196, 60);

  // ── Section : Bien analysé ────────────────────────────────────────────────
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Bien analysé', 14, 72);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const propertyTypeLabel = formData.propertyType === 'maison' ? 'Maison' : 'Appartement';
  const rows: [string, string][] = [
    ['Adresse',             formData.address || '—'],
    ['Commune',             `${formData.postalCode || ''} ${formData.city || ''}`.trim() || '—'],
    ['Type',                propertyTypeLabel],
    ['Surface principale',  `${formData.surface_principale || '—'} m²`],
    ['Catégorie cadastrale', formData.categorie ? `Catégorie ${formData.categorie}` : '—'],
    ['Année fiscale',       String(formData.taxYear || new Date().getFullYear())],
  ];

  let y = 80;
  rows.forEach(([label, value]) => {
    doc.setTextColor(100, 100, 100);
    doc.text(`${label} :`, 14, y);
    doc.setTextColor(0, 0, 0);
    doc.text(value, 80, y);
    y += 7;
  });

  // ── Séparateur ────────────────────────────────────────────────────────────
  y += 4;
  doc.setDrawColor(200, 200, 200);
  doc.line(14, y, 196, y);
  y += 10;

  // ── Section : Résultats du calcul ─────────────────────────────────────────
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 0, 0);
  doc.text('Résultats du calcul', 14, y);
  y += 10;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const calcRows: [string, string][] = [
    ['Valeur locative cadastrale 1970',  `${Math.round(vlcResult.vlc_1970 || 0)} €`],
    ['VLC actualisée (base imposable)',  `${Math.round(vlcResult.rvl_actualisee || 0)} €`],
    ['Taxe foncière estimée',            `${estimatedTax} €`],
    ['Taxe foncière déclarée',           `${currentTax} €`],
    ['Écart',                            `${Math.round(currentTax - estimatedTax)} €`],
  ];

  calcRows.forEach(([label, value]) => {
    doc.setTextColor(100, 100, 100);
    doc.text(`${label} :`, 14, y);
    doc.setTextColor(0, 0, 0);
    doc.text(value, 120, y, { align: 'right' });
    y += 7;
  });

  // ── Conclusion ────────────────────────────────────────────────────────────
  y += 6;
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(134, 239, 172);
  doc.roundedRect(14, y, 182, 22, 3, 3, 'FD');
  doc.setTextColor(22, 101, 52);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('\u2713  TAXE CONFORME', 105, y + 9, { align: 'center' });
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'Votre taxe foncière est cohérente avec les valeurs locatives cadastrales calculées.',
    105, y + 16, { align: 'center' }
  );

  // ── Références légales ────────────────────────────────────────────────────
  y += 34;
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text(
    "Calcul réalisé selon Art. 324 O\u2013R CGI (VLC 1970), Art. 1518 bis CGI (coefficient de revalorisation), Tableau 230 BOFiP (coefficient d'actualisation).",
    14, y, { maxWidth: 182 }
  );
  y += 10;
  doc.text(
    "Ce document est fourni à titre informatif. Il ne constitue pas un avis juridique ou fiscal. Les valeurs sont des estimations basées sur les données déclarées.",
    14, y, { maxWidth: 182 }
  );

  // ── Pied de page ──────────────────────────────────────────────────────────
  doc.setFillColor(245, 245, 245);
  doc.rect(0, 280, 210, 17, 'F');
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.text('www.ma-taxe-fonciere.fr  ·  contact@ma-taxe-fonciere.fr', 105, 288, { align: 'center' });
  doc.text(`Document généré le ${today}`, 105, 293, { align: 'center' });

  doc.save(`attestation-taxe-fonciere-${formData.postalCode || 'FR'}.pdf`);
}
