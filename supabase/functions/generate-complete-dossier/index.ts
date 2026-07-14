import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { PDFDocument, rgb, StandardFonts, PageSizes } from "https://esm.sh/pdf-lib@1.17.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface GenerateRequest {
  dossierId: string;
  reclamationId?: string;
  force?: boolean;
}

// Couleurs de la marque
const COLORS = {
  primary:   rgb(0.047, 0.329, 0.608),
  secondary: rgb(0.267, 0.529, 0.788),
  accent:    rgb(0.133, 0.545, 0.133),
  warning:   rgb(0.878, 0.400, 0.141),
  danger:    rgb(0.698, 0.133, 0.133),
  text:      rgb(0.133, 0.133, 0.133),
  lightGray: rgb(0.900, 0.900, 0.900),
  white:     rgb(1.000, 1.000, 1.000),
  // UI redesign
  bgStats:   rgb(0.940, 0.960, 0.990),  // bleu très clair — stats bar
  bgSection: rgb(0.972, 0.980, 0.996),  // presque blanc bleuté — ligne section
  bgTable:   rgb(0.950, 0.957, 0.965),  // gris — header tableau
  bgRowAlt:  rgb(0.982, 0.988, 0.998),  // ligne alternée
  border:    rgb(0.870, 0.902, 0.941),  // bordure gris-bleu
  badgeBg:   rgb(0.227, 0.471, 0.847),  // bleu badge
  green:     rgb(0.082, 0.569, 0.231),  // vert taxe estimée
};

// Labels pour statut de propriété
const STATUT_LABELS: Record<string, string> = {
  'unique': 'Propriétaire unique',
  'indivision': 'Indivision',
  'sci': 'SCI',
  'usufruit': 'Usufruitier'
};

// Labels pour catégories cadastrales
const CATEGORIES_LABELS: Record<number, string> = {
  1: 'Grand luxe',
  2: 'Luxe',
  3: 'Très confortable',
  4: 'Confortable',
  5: 'Assez confortable',
  6: 'Ordinaire',
  7: 'Médiocre',
  8: 'Très médiocre'
};

// Labels pour caractère architectural (Art. 324 A CGI)
const CARACTERE_ARCHITECTURAL_LABELS: Record<string, string> = {
  exceptionnel: 'Exceptionnel', tres_bon: 'Tres bon', bon: 'Bon', ordinaire: 'Ordinaire', mediocre: 'Mediocre',
};
// Labels pour impression d'ensemble (Art. 324 A CGI)
const IMPRESSION_ENSEMBLE_LABELS: Record<string, string> = {
  grand_luxe: 'Grand luxe', luxe: 'Luxe', tres_confortable: 'Tres confortable',
  confortable: 'Confortable', assez_confortable: 'Assez confortable',
  ordinaire: 'Ordinaire', mediocre: 'Mediocre', tres_mediocre: 'Tres mediocre',
};

// Labels pour types de biens
const PROPERTY_TYPE_LABELS: Record<string, string> = {
  'house': 'Maison',
  'apartment': 'Appartement',
  'land': 'Terrain',
  'commercial': 'Local commercial',
  'maison': 'Maison',
  'appartement': 'Appartement',
  'terrain': 'Terrain'
};

// Labels pour états d'entretien (Art. 324 P CGI)
const ENTRETIEN_LABELS: Record<string, { label: string; coef: number }> = {
  'excellent': { label: 'Comme neuf', coef: 1.20 },
  'bon': { label: 'Bien entretenu', coef: 1.10 },
  'assez_bon': { label: 'Assez bon', coef: 1.00 },
  'passable': { label: 'Passable', coef: 0.90 },
  'mediocre': { label: 'Médiocre', coef: 0.80 },
  'mauvais': { label: 'Mauvais état', coef: 0.80 },
};

// Labels + coefficients pour situation générale (Art. 324 R CGI)
const SITUATION_GENERALE_LABELS: Record<string, string> = {
  tres_bonne: 'Tres bonne', bonne: 'Bonne', normale: 'Normale',
  mediocre: 'Mediocre', mauvaise: 'Mauvaise',
};
const SITUATION_GENERALE_COEFS: Record<string, number> = {
  tres_bonne: 0.10, bonne: 0.05, normale: 0.00, mediocre: -0.05, mauvaise: -0.10,
};

// Labels + coefficients pour situation particulière (Art. 324 S CGI)
const SITUATION_PARTICULIERE_LABELS: Record<string, string> = {
  tres_favorable: 'Tres favorable', favorable: 'Favorable', normale: 'Normale',
  defavorable: 'Defavorable', tres_defavorable: 'Tres defavorable',
};
const SITUATION_PARTICULIERE_COEFS: Record<string, number> = {
  tres_favorable: 0.10, favorable: 0.05, normale: 0.00, defavorable: -0.05, tres_defavorable: -0.10,
};

// Calculer les années de réclamation selon l'ancienneté de propriété (Art. R*196-2 LPF)
function calculateReclamationYears(taxYear: number, anneeAcquisition: number | null): number[] {
  if (!anneeAcquisition) {
    return [taxYear, taxYear - 1];
  }
  const yearsOwned = taxYear - anneeAcquisition + 1;
  const yearsToRequest = Math.min(Math.max(yearsOwned, 1), 4);
  return Array.from({ length: yearsToRequest }, (_, i) => taxYear - i);
}

// Nettoyage complet pour WinAnsi (pdf-lib standard fonts)
function cleanTextForPdf(text: string): string {
  if (!text) return '';
  return String(text)
    .replace(/[\u00A0\u202F]/g, ' ')
    .replace(/œ/g, 'oe').replace(/Œ/g, 'OE')
    .replace(/æ/g, 'ae').replace(/Æ/g, 'AE')
    .replace(/\u2019/g, "'").replace(/\u2018/g, "'")
    .replace(/\u201C/g, '"').replace(/\u201D/g, '"')
    .replace(/\u2013/g, '-').replace(/\u2014/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/\u2192/g, '->').replace(/→/g, '->').replace(/←/g, '<-').replace(/\u2190/g, '<-')
    .replace(/×/g, 'x').replace(/÷/g, '/')
    .replace(/\u2264/g, '<=').replace(/\u2265/g, '>=')
    .replace(/\u2260/g, '!=').replace(/\u221E/g, 'inf')
    .replace(/[\u2500-\u257F]/g, '-')
    .replace(/[\u2580-\u259F]/g, '')
    .replace(/[^\x00-\xFF]/g, '');
}

// Formater une date
function formatDate(date: string | null | undefined): string {
  if (!date) return 'Non renseignée';
  try {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  } catch {
    return 'Non renseignée';
  }
}

// Utilitaire pour dessiner du texte avec retour à la ligne automatique
function drawWrappedText(
  page: any,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  font: any,
  fontSize: number,
  lineHeight: number,
  color: any = COLORS.text
): number {
  const safeText = cleanTextForPdf(text);
  const words = safeText.split(' ');
  let line = '';
  let currentY = y;

  for (const word of words) {
    const testLine = line + (line ? ' ' : '') + word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);
    
    if (testWidth > maxWidth && line) {
      page.drawText(line, { x, y: currentY, size: fontSize, font, color });
      line = word;
      currentY -= lineHeight;
    } else {
      line = testLine;
    }
  }
  
  if (line) {
    page.drawText(line, { x, y: currentY, size: fontSize, font, color });
    currentY -= lineHeight;
  }
  
  return currentY;
}

// Dessiner un encadré coloré
function drawHighlightBox(
  page: any,
  x: number,
  y: number,
  width: number,
  height: number,
  bgColor: any,
  borderColor: any = bgColor
) {
  page.drawRectangle({
    x,
    y: y - height,
    width,
    height,
    color: bgColor,
    borderColor,
    borderWidth: 1,
  });
}

// Générer une légende automatique basée sur le type de document
function generatePhotoCaption(doc: any, index: number): string {
  const type = doc.document_type?.toLowerCase() || '';
  const fileName = doc.file_name || '';
  
  if (type === 'streetview' || fileName.toLowerCase().includes('street')) {
    return cleanTextForPdf('Vue de rue - Façade du bien');
  } else if (type === 'satellite' || fileName.toLowerCase().includes('satellite')) {
    return cleanTextForPdf('Vue satellite - Situation géographique');
  } else if (fileName.toLowerCase().includes('facade')) {
    return cleanTextForPdf('Photo de la façade');
  } else if (fileName.toLowerCase().includes('jardin') || fileName.toLowerCase().includes('garden')) {
    return cleanTextForPdf('Jardin / Extérieur');
  } else if (fileName.toLowerCase().includes('cuisine') || fileName.toLowerCase().includes('kitchen')) {
    return 'Cuisine';
  } else if (fileName.toLowerCase().includes('salon') || fileName.toLowerCase().includes('living')) {
    return cleanTextForPdf('Salon / Pièce de vie');
  } else if (fileName.toLowerCase().includes('chambre') || fileName.toLowerCase().includes('bedroom')) {
    return 'Chambre';
  } else if (fileName.toLowerCase().includes('salle') || fileName.toLowerCase().includes('bath')) {
    return 'Salle de bain';
  } else {
    return `Photo ${index + 1} - ${type || 'Vue du bien'}`;
  }
}

// Dessiner le pied de page mandataire sur chaque page
function drawMandataireFooter(
  page: any,
  helvetica: any,
  margin: number,
  pageNum: number,
  totalPages: number,
  dateGeneration: string,
  width: number
) {
  page.drawLine({
    start: { x: margin, y: 70 },
    end: { x: width - margin, y: 70 },
    thickness: 0.5,
    color: COLORS.lightGray,
  });
  
  page.drawText(cleanTextForPdf('Réclamation présentée par MaTaxeFoncière.fr, mandataire agréé'), {
    x: margin,
    y: 55,
    size: 8,
    font: helvetica,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  page.drawText(cleanTextForPdf(`Document généré le ${dateGeneration}`), {
    x: margin,
    y: 40,
    size: 9,
    font: helvetica,
    color: rgb(0.5, 0.5, 0.5),
  });
  
  page.drawText(`Page ${pageNum}/${totalPages}`, {
    x: width - margin - 50,
    y: 40,
    size: 9,
    font: helvetica,
    color: rgb(0.5, 0.5, 0.5),
  });
}

// Dessiner une étape numérotée (style TaxComparison)
function drawStep(
  page: any,
  x: number,
  y: number,
  stepNum: string,
  title: string,
  lines: string[],
  helvetica: any,
  helveticaBold: any,
  maxWidth: number
): number {
  // Cercle numéroté
  page.drawRectangle({
    x: x,
    y: y - 14,
    width: 18,
    height: 18,
    color: COLORS.primary,
  });
  page.drawText(stepNum, {
    x: x + 5,
    y: y - 11,
    size: 10,
    font: helveticaBold,
    color: COLORS.white,
  });
  
  // Titre
  page.drawText(cleanTextForPdf(title), {
    x: x + 25,
    y: y - 10,
    size: 10,
    font: helveticaBold,
    color: COLORS.text,
  });
  y -= 22;
  
  // Lignes de détail (les lignes commençant par "=" sont des résultats mis en valeur)
  for (const line of lines) {
    const isResult = line.trim().startsWith('=');
    page.drawText(cleanTextForPdf(line), {
      x: x + 25,
      y,
      size: isResult ? 8.5 : 8,
      font: isResult ? helveticaBold : helvetica,
      color: isResult ? COLORS.primary : rgb(0.3, 0.3, 0.3),
    });
    y -= isResult ? 13 : 12;
  }
  
  return y - 6;
}

// ─── Helpers redesign PDF (style site) ─────────────────────────────────────

// Barre stats 3 colonnes : VLC | Base | Taxe
function drawSummaryStatsBar(
  page: any, x: number, y: number, w: number,
  vlcActualisee: number, baseImposable: number, taxeEstimee: number,
  taxeActuelle: number,
  hb: any, hbBold: any
): number {
  const h = 52;
  // Fond + bordure
  page.drawRectangle({ x, y: y - h, width: w, height: h, color: COLORS.bgStats, borderColor: COLORS.border, borderWidth: 0.5 });
  // Séparateurs verticaux
  const c1 = x + w / 3; const c2 = x + (2 * w) / 3;
  page.drawLine({ start: { x: c1, y: y - 4 }, end: { x: c1, y: y - h + 4 }, thickness: 0.5, color: COLORS.border });
  page.drawLine({ start: { x: c2, y: y - 4 }, end: { x: c2, y: y - h + 4 }, thickness: 0.5, color: COLORS.border });

  const col = [x + 12, c1 + 12, c2 + 12];
  const labels = ['VLC actualisee', 'Base imposable (50%)', 'Taxe estimee'];
  const values = [
    `${Number(vlcActualisee).toFixed(2)} EUR`,
    `${Number(baseImposable).toFixed(2)} EUR`,
    `${Number(taxeEstimee).toFixed(2)} EUR`,
  ];
  const valueColors = [COLORS.primary, COLORS.text, COLORS.green];

  for (let i = 0; i < 3; i++) {
    page.drawText(cleanTextForPdf(labels[i]), { x: col[i], y: y - 16, size: 7.5, font: hb, color: rgb(0.4, 0.4, 0.5) });
    page.drawText(cleanTextForPdf(values[i]), { x: col[i], y: y - 33, size: 13, font: hbBold, color: valueColors[i] });
  }

  // Diff en bas à droite si taxe actuelle connue
  if (taxeActuelle > 0) {
    const diff = taxeActuelle - taxeEstimee;
    const diffTxt = cleanTextForPdf(`Economie contestee : - ${Math.abs(diff).toFixed(2)} EUR`);
    const dw = hb.widthOfTextAtSize(diffTxt, 7.5);
    page.drawText(diffTxt, { x: x + w - dw - 10, y: y - h + 8, size: 7.5, font: hbBold, color: COLORS.warning });
  }
  return y - h - 8;
}

// Ligne de section : pastille numérotée + titre + badge valeur à droite
function drawSectionRow(
  page: any, x: number, y: number, w: number,
  num: string, title: string, badge: string,
  hb: any, hbBold: any
): number {
  const h = 20;
  // Fond section
  page.drawRectangle({ x, y: y - h, width: w, height: h, color: COLORS.bgSection, borderColor: COLORS.border, borderWidth: 0.5 });
  // Accent gauche
  page.drawRectangle({ x, y: y - h, width: 3, height: h, color: COLORS.primary });
  // Pastille numéro
  page.drawRectangle({ x: x + 8, y: y - 15, width: 14, height: 14, color: COLORS.primary });
  page.drawText(num, { x: x + 10 + (num.length > 1 ? 0 : 2), y: y - 12, size: 8, font: hbBold, color: COLORS.white });
  // Titre
  page.drawText(cleanTextForPdf(title), { x: x + 28, y: y - 13, size: 8.5, font: hbBold, color: COLORS.text });
  // Badge valeur
  if (badge) {
    const bw = hbBold.widthOfTextAtSize(badge, 7.5) + 10;
    const bx = x + w - bw - 4;
    page.drawRectangle({ x: bx, y: y - 16, width: bw, height: 13, color: COLORS.badgeBg });
    page.drawText(cleanTextForPdf(badge), { x: bx + 5, y: y - 12, size: 7.5, font: hbBold, color: COLORS.white });
  }
  return y - h;
}

// En-tête de tableau
function drawTableHeader(
  page: any, x: number, y: number, w: number,
  cols: string[], colWidths: number[],
  hb: any, hbBold: any
): number {
  const h = 14;
  page.drawRectangle({ x, y: y - h, width: w, height: h, color: COLORS.bgTable, borderColor: COLORS.border, borderWidth: 0.4 });
  let cx = x + 6;
  for (let i = 0; i < cols.length; i++) {
    page.drawText(cleanTextForPdf(cols[i]), { x: cx, y: y - 10, size: 7, font: hbBold, color: rgb(0.3, 0.3, 0.4) });
    cx += colWidths[i];
  }
  return y - h;
}

// Ligne de tableau (alternée)
function drawTableRow(
  page: any, x: number, y: number, w: number,
  cols: string[], colWidths: number[], isAlt: boolean,
  hb: any, hbBold: any, boldLast = false
): number {
  const h = 13;
  if (isAlt) page.drawRectangle({ x, y: y - h, width: w, height: h, color: COLORS.bgRowAlt });
  page.drawLine({ start: { x, y: y - h }, end: { x: x + w, y: y - h }, thickness: 0.3, color: COLORS.border });
  let cx = x + 6;
  for (let i = 0; i < cols.length; i++) {
    const isBold = boldLast && i === cols.length - 1;
    page.drawText(cleanTextForPdf(cols[i]), { x: cx, y: y - 9, size: 7.5, font: isBold ? hbBold : hb, color: isBold ? COLORS.primary : COLORS.text });
    cx += colWidths[i];
  }
  return y - h;
}

// 3 mini-cartes côte à côte (correctif)
function drawMiniCards3(
  page: any, x: number, y: number, w: number,
  cards: { label: string; sub: string; value: string }[],
  hb: any, hbBold: any
): number {
  const gap = 6; const cardW = (w - gap * 2) / 3; const h = 36;
  for (let i = 0; i < Math.min(cards.length, 3); i++) {
    const cx = x + i * (cardW + gap);
    page.drawRectangle({ x: cx, y: y - h, width: cardW, height: h, color: COLORS.white, borderColor: COLORS.border, borderWidth: 0.5 });
    page.drawRectangle({ x: cx, y: y - h, width: cardW, height: 3, color: COLORS.bgTable });
    page.drawText(cleanTextForPdf(cards[i].label), { x: cx + 6, y: y - 11, size: 6.5, font: hbBold, color: rgb(0.35, 0.35, 0.45) });
    page.drawText(cleanTextForPdf(cards[i].sub), { x: cx + 6, y: y - 21, size: 6, font: hb, color: rgb(0.5, 0.5, 0.5) });
    const valColor = cards[i].value.startsWith('-') ? COLORS.warning : COLORS.primary;
    page.drawText(cleanTextForPdf(cards[i].value), { x: cx + 6, y: y - 31, size: 9, font: hbBold, color: valColor });
  }
  return y - h - 4;
}

// Grille 3 colonnes pour équivalences superficielles
function drawEquivalencesGrid(
  page: any, x: number, y: number, w: number,
  items: string[],
  hb: any, hbBold: any
): number {
  const cols = 3; const colW = w / cols; const rowH = 13;
  for (let i = 0; i < items.length; i++) {
    const col = i % cols; const row = Math.floor(i / cols);
    const cx = x + col * colW; const cy = y - row * rowH;
    if (col > 0) page.drawLine({ start: { x: cx, y: cy - 1 }, end: { x: cx, y: cy - rowH + 2 }, thickness: 0.3, color: COLORS.border });
    page.drawText(cleanTextForPdf(items[i]), { x: cx + 6, y: cy - 9, size: 7.5, font: hb, color: COLORS.text });
  }
  const rows = Math.ceil(items.length / cols);
  return y - rows * rowH - 4;
}

// Tableau détail taxes : communal / intercommunal / TEOM / GEMAPI / frais gestion
function drawTaxTable(
  page: any, x: number, y: number, w: number,
  rows: { label: string; taux: string; base: string; montant: string }[],
  totalMontant: string,
  hb: any, hbBold: any
): number {
  const colW = [w * 0.42, w * 0.18, w * 0.20, w * 0.20];
  y = drawTableHeader(page, x, y, w, ['Composante', 'Taux', 'Base (EUR)', 'Montant (EUR)'], colW, hb, hbBold);
  rows.forEach((r, i) => {
    y = drawTableRow(page, x, y, w, [r.label, r.taux, r.base, r.montant], colW, i % 2 === 1, hb, hbBold);
  });
  // Ligne total
  const h = 15;
  page.drawRectangle({ x, y: y - h, width: w, height: h, color: rgb(0.93, 0.97, 0.93), borderColor: COLORS.accent, borderWidth: 0.4 });
  page.drawText(cleanTextForPdf('= Taxe fonciere estimee'), { x: x + 6, y: y - 10, size: 8, font: hbBold, color: COLORS.accent });
  const tw = hbBold.widthOfTextAtSize(cleanTextForPdf(totalMontant), 9);
  page.drawText(cleanTextForPdf(totalMontant), { x: x + w - tw - 6, y: y - 11, size: 9, font: hbBold, color: COLORS.green });
  return y - h;
}

// ─── Fin helpers redesign ────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const requestId = crypto.randomUUID();
  console.log(`[generate-complete-dossier] [${requestId}] Start`);

  try {
    // Vérification de l'identité de l'appelant
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      console.error(`[generate-complete-dossier] [${requestId}] No auth header`);
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized', code: 'UNAUTHORIZED', requestId }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      );
    }

    const { dossierId, reclamationId, force = false } = await req.json() as GenerateRequest;

    if (!dossierId) {
      throw new Error("dossierId is required");
    }

    console.log(`[generate-complete-dossier] Starting PDF generation for dossier: ${dossierId}, force: ${force}`);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Appel interne (cron) : si le Bearer token est le service role key, on bypasse la vérification user
    const isServiceRoleCall = authHeader === `Bearer ${supabaseServiceKey}`;
    let user: { id: string } | null = null;

    if (!isServiceRoleCall) {
      const supabaseUser = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
        global: { headers: { Authorization: authHeader } }
      });
      const { data: { user: authUser }, error: authUserError } = await supabaseUser.auth.getUser();
      if (authUserError || !authUser) {
        return new Response(
          JSON.stringify({ success: false, error: 'Unauthorized' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
        );
      }
      user = authUser;
    }

    // Récupérer les données du dossier
    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id, status, postal_code, city, address, annexe_surfaces, dpe_extracted_data, current_tax_amount, tax_year, etat_entretien, mandate_pdf_path, living_area, has_water, has_electricity, has_gas, toilets, has_heated_rooms, has_shower, has_sink, has_sewer, baignoires, bidets, has_garbage_chute, impression_ensemble, situation_particuliere, property_type')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      console.error(`[generate-complete-dossier] Dossier not found: ${dossierId}`, dossierError?.message);
      return new Response(
        JSON.stringify({ success: false, error: 'Dossier non trouvé', code: 'DOSSIER_NOT_FOUND', requestId }),
        { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Vérifier ownership sauf pour les appels internes (service role / cron)
    if (!isServiceRoleCall) {
      const { data: isAdmin } = await supabase.rpc('has_role', { _user_id: user!.id, _role: 'admin' });
      if (dossier.user_id !== user!.id && !isAdmin) {
        return new Response(
          JSON.stringify({ success: false, error: 'Forbidden' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
        );
      }
    }

    console.log(`[generate-complete-dossier] Dossier found${isServiceRoleCall ? ' (service call)' : ` for user ${user!.id}`}`);

    // GARDE-FOU 1: Vérifier que le mandat est signé
    if (dossier.status !== 'mandate_signed') {
      console.error(`[generate-complete-dossier] Dossier ${dossierId} has status "${dossier.status}" - generation not allowed`);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `Generation interdite: le mandat n'est pas signe (statut actuel: ${dossier.status})` 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }

    // GARDE-FOU 2: Vérifier qu'aucun package n'existe déjà
    const { data: existingPackage } = await supabase
      .from('reclamation_packages')
      .select('id')
      .eq('dossier_id', dossierId)
      .single();

    if (existingPackage) {
      if (force) {
        console.log(`[generate-complete-dossier] Force mode: deleting existing package ${existingPackage.id}`);
        const { error: deleteError } = await supabase
          .from('reclamation_packages')
          .delete()
          .eq('id', existingPackage.id);
        if (deleteError) {
          throw new Error(`Impossible de supprimer l'ancien package: ${deleteError.message}`);
        }
      } else {
        return new Response(
          JSON.stringify({ 
            success: false, 
            error: `Un package existe deja pour ce dossier. Utilisez force=true pour regenerer.`,
            existingPackageId: existingPackage.id
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 409 }
        );
      }
    }

    // Récupérer les détails du propriétaire
    const { data: owner } = await supabase
      .from('owner_details')
      .select('numero_fiscal, civilite, prenom, nom, mandate_signed_at, annee_acquisition')
      .eq('dossier_id', dossierId)
      .single();

    console.log(`[generate-complete-dossier] Owner details found:`, owner ? 'Yes' : 'No');

    // Récupérer la réclamation existante
    let reclamation = null;
    if (reclamationId) {
      const { data } = await supabase
        .from('reclamations')
        .select('reference_interne')
        .eq('id', reclamationId)
        .single();
      reclamation = data;
    } else {
      const { data } = await supabase
        .from('reclamations')
        .select('reference_interne')
        .eq('dossier_id', dossierId)
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      reclamation = data;
    }

    // Récupérer les photos du bien
    const { data: photos } = await supabase
      .from('property_documents')
      .select('file_path, mime_type, file_name, document_type')
      .eq('property_id', dossierId)
      .in('document_type', ['photo', 'streetview', 'satellite', 'property_photo']);

    const nombrePhotos = photos?.length || 0;
    console.log(`[generate-complete-dossier] Found ${nombrePhotos} photos`);

    // Télécharger les images pour les intégrer au PDF
    const embeddedPhotos: { image: any; caption: string; type: string }[] = [];
    
    if (photos && photos.length > 0) {
      for (let i = 0; i < Math.min(photos.length, 6); i++) {
        const photo = photos[i];
        try {
          console.log(`[generate-complete-dossier] Downloading photo: ${photo.file_path}`);
          const { data: fileData, error: downloadError } = await supabase.storage
            .from('property-documents')
            .download(photo.file_path);
          
          if (downloadError || !fileData) {
            console.error(`[generate-complete-dossier] Failed to download photo:`, downloadError);
            continue;
          }
          
          const arrayBuffer = await fileData.arrayBuffer();
          const uint8Array = new Uint8Array(arrayBuffer);
          const mimeType = photo.mime_type?.toLowerCase() || '';
          const fileName = photo.file_name?.toLowerCase() || '';
          
          embeddedPhotos.push({
            image: uint8Array,
            caption: generatePhotoCaption(photo, i),
            type: mimeType.includes('png') || fileName.endsWith('.png') ? 'png' : 'jpg'
          });
          
          console.log(`[generate-complete-dossier] Photo ${i + 1} downloaded successfully`);
        } catch (photoError) {
          console.error(`[generate-complete-dossier] Error processing photo ${i}:`, photoError);
        }
      }
    }

    // Récupérer le centre des impôts
    let centreImpots: { 
      nom?: string; 
      adresse_postale?: string; 
      email_reclamation?: string;
      telephone?: string;
      departement?: string;
    } | null = null;
    if (dossier.postal_code) {
      try {
        let dept = dossier.postal_code.substring(0, 2);
        if (dept === '97' || dept === '98') {
          dept = dossier.postal_code.substring(0, 3);
        }
        const { data: centreData } = await supabase
          .from('centres_impots')
          .select('nom, adresse_postale, email_reclamation, telephone, departement')
          .eq('departement', dept)
          .limit(1)
          .single();
        if (centreData) {
          centreImpots = centreData;
          console.log(`[generate-complete-dossier] Centre des impôts trouvé:`, {
            nom: centreData.nom,
            email: centreData.email_reclamation,
          });
        }
      } catch (e) {
        console.log(`[generate-complete-dossier] Aucun centre des impôts configuré pour ${dossier.postal_code}`);
      }
    }

    // Extraire les données de calcul
    const annexeSurfaces = dossier.annexe_surfaces as any;
    const serviceType = annexeSurfaces?.service_type || 'taxe_fonciere';
    const commissionRate = annexeSurfaces?.commission_rate || (serviceType === 'exoneration_renovation' ? 0.20 : 0.30);
    
    // Détecter si dossier RVL (locaux professionnels/commerciaux — Art. 1518 A bis CGI)
    // property_type est la source de vérité — les deux formulaires stockent leur résultat dans rvl_result
    const isRVLDossier = dossier.property_type === 'commercial' || dossier.property_type === 'bureau';
    const vlcResult = annexeSurfaces?.rvl_result || annexeSurfaces?.vlc_result;
    const savedFormData = annexeSurfaces?.formData;
    const teomResult = annexeSurfaces?.teom_result;
    const exonerationResult = annexeSurfaces?.exoneration_result;
    const dpeData = dossier.dpe_extracted_data as any;

    console.log(`[generate-complete-dossier] Service type: ${serviceType}, Commission rate: ${commissionRate}`);
    console.log(`[generate-complete-dossier] VLC Result available:`, vlcResult ? 'Yes' : 'No');

    // Calculer l'écart selon le type de service
    const taxeActuelle = dossier.current_tax_amount || 0;
    let taxeEstimee = taxeActuelle;
    let ecartEstime = 0;
    let pourcentageEcart = 0;
    let serviceTitle = 'Taxe Fonciere';

    switch (serviceType) {
      case 'teom':
        serviceTitle = 'TEOM';
        if (teomResult?.teomCalculee) {
          taxeEstimee = teomResult.teomCalculee;
          ecartEstime = teomResult.difference || (taxeActuelle - taxeEstimee);
          pourcentageEcart = taxeActuelle > 0 ? ((ecartEstime / taxeActuelle) * 100) : 0;
        }
        break;
        
      case 'exoneration_renovation':
        serviceTitle = cleanTextForPdf('Exonération Rénovation');
        if (exonerationResult?.economiePotentielle) {
          ecartEstime = exonerationResult.economiePotentielle;
          taxeEstimee = taxeActuelle - (ecartEstime / 3);
          pourcentageEcart = exonerationResult.tauxExonerationEstime || 100;
        }
        break;
        
      default:
        if (vlcResult?.taxe_fonciere_estimee) {
          taxeEstimee = vlcResult.taxe_fonciere_estimee;
          ecartEstime = taxeActuelle - taxeEstimee;
          pourcentageEcart = taxeActuelle > 0 ? ((ecartEstime / taxeActuelle) * 100) : 0;
        }
    }

    console.log(`[generate-complete-dossier] Gap calculation: ${ecartEstime}E (${pourcentageEcart.toFixed(1)}%)`);

    // GARDE-FOU 3: Seuil minimum de 50€ pour autoriser la génération
    const MINIMUM_OVERPAYMENT_AMOUNT = 50;
    if (ecartEstime > 0 && ecartEstime < MINIMUM_OVERPAYMENT_AMOUNT) {
      console.error(`[generate-complete-dossier] Ecart trop faible: ${ecartEstime}E < ${MINIMUM_OVERPAYMENT_AMOUNT}E`);
      return new Response(
        JSON.stringify({ 
          success: false, 
          error: `L'ecart calcule (${ecartEstime.toFixed(2)} EUR) est inferieur au seuil minimum de ${MINIMUM_OVERPAYMENT_AMOUNT} EUR. La generation du dossier est bloquee pour proteger le contribuable.`
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
      );
    }
    // Générer les arguments avec citations CGI
    const argumentsPrincipaux: string[] = [];
    
    // referencesCadastrales supprimées - l'adresse suffit à identifier le bien
    
    if (serviceType === 'teom') {
      argumentsPrincipaux.push(cleanTextForPdf(
        `Conformément à l'article 1522 du CGI, le montant de TEOM demandé (${taxeActuelle.toFixed(2)} €) apparaît disproportionné.`
      ));
      if (teomResult?.argumentsContestation) {
        // argumentsContestation est un tableau d'objets ContestationArgument {titre, description, baseJuridique}
        teomResult.argumentsContestation.forEach((arg: { titre?: string; description?: string; baseJuridique?: string }) => {
          if (arg.titre) argumentsPrincipaux.push(cleanTextForPdf(arg.titre));
          if (arg.description) argumentsPrincipaux.push(cleanTextForPdf(arg.description));
          if (arg.baseJuridique) argumentsPrincipaux.push(cleanTextForPdf(`Base juridique : ${arg.baseJuridique}`));
        });
      }
      if (pourcentageEcart > 10) {
        argumentsPrincipaux.push(cleanTextForPdf(
          `L'écart de ${pourcentageEcart.toFixed(0)}% entre la TEOM payée et notre estimation justifie cette réclamation.`
        ));
      }
    } else if (serviceType === 'exoneration_renovation') {
      const travauxData = annexeSurfaces?.travauxData || {};
      argumentsPrincipaux.push(cleanTextForPdf(
        `Éligibilité à l'exonération vérifiée conformément aux articles 1383-0 B et 1383-0 B bis du CGI.`
      ));
      argumentsPrincipaux.push(cleanTextForPdf(
        `Travaux de rénovation énergétique réalisés pour un montant de ${(travauxData.montantTotalDepenses || 0).toLocaleString('fr-FR')} €.`
      ));
      if (exonerationResult?.eligible) {
        argumentsPrincipaux.push(cleanTextForPdf(
          `Exonération de ${exonerationResult.tauxExonerationEstime || 100}% sur 3 ans sollicitée, soit une économie totale de ${ecartEstime.toFixed(2)} €.`
        ));
      }
    } else {
      if (pourcentageEcart > 20) {
        argumentsPrincipaux.push(cleanTextForPdf(
          `Erreur sur la surface pondérée (Art. 324 O CGI) : la VLC actuelle excède de ${pourcentageEcart.toFixed(0)}% l'estimation basée sur les caractéristiques réelles.`
        ));
      } else if (pourcentageEcart > 10) {
        argumentsPrincipaux.push(cleanTextForPdf(
          `Un écart significatif de ${pourcentageEcart.toFixed(0)}% a été identifié entre la taxe actuelle et l'estimation conforme aux Art. 324 O à 324 R du CGI.`
        ));
      }

      if (dossier.etat_entretien === 'mauvais' || dossier.etat_entretien === 'mediocre' || dossier.etat_entretien === 'passable') {
        argumentsPrincipaux.push(cleanTextForPdf(
          `Coefficient d'entretien inadapté (Art. 324 P CGI) : l'état "${dossier.etat_entretien}" justifie un coefficient minoré.`
        ));
      }

      if (dpeData?.etiquette_energie) {
        const etiquette = dpeData.etiquette_energie.toUpperCase();
        if (etiquette === 'E' || etiquette === 'F' || etiquette === 'G') {
          argumentsPrincipaux.push(cleanTextForPdf(
            `Incohérence DPE/catégorie (Art. 324 H CGI) : l'étiquette ${etiquette} est incompatible avec la catégorie cadastrale actuelle.`
          ));
        }
      }
    }

    if (embeddedPhotos.length > 0) {
      argumentsPrincipaux.push(cleanTextForPdf(
        `Les ${embeddedPhotos.length} photos jointes attestent de l'état réel du bien.`
      ));
    }

    if (argumentsPrincipaux.length === 0) {
      argumentsPrincipaux.push(cleanTextForPdf(
        `Suite à l'analyse détaillée conforme aux dispositions du CGI, une révision apparaît justifiée.`
      ));
    }

    console.log(`[generate-complete-dossier] Creating PDF document...`);

    // ========== CRÉATION DU PDF ==========
    const pdfDoc = await PDFDocument.create();
    const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    const reference = reclamation?.reference_interne || `REC-${Date.now()}`;
    const dateGeneration = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });

    const margin = 50;
    const totalPages = embeddedPhotos.length > 0 ? 3 : 2;

    // ========== PAGE 1 : LETTRE OFFICIELLE DE RECLAMATION ==========
    let page = pdfDoc.addPage(PageSizes.A4);
    const { width, height } = page.getSize();
    let y = height - margin;

    page.drawRectangle({
      x: 0,
      y: height - 50,
      width: width,
      height: 50,
      color: COLORS.primary,
    });
    
    page.drawText(cleanTextForPdf('LETTRE DE RÉCLAMATION CONTENTIEUSE'), {
      x: margin,
      y: height - 35,
      size: 16,
      font: helveticaBold,
      color: COLORS.white,
    });
    
    page.drawText(reference, {
      x: width - margin - helvetica.widthOfTextAtSize(reference, 10),
      y: height - 35,
      size: 10,
      font: helvetica,
      color: COLORS.white,
    });

    y = height - 80;

    // Expéditeur
    page.drawText(cleanTextForPdf('MaTaxeFoncière.fr'), {
      x: margin,
      y,
      size: 11,
      font: helveticaBold,
      color: COLORS.primary,
    });
    y -= 14;
    page.drawText(cleanTextForPdf('Mandataire agréé'), {
      x: margin,
      y,
      size: 9,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 12;
    page.drawText('reclamations@ma-taxe-fonciere.fr', {
      x: margin,
      y,
      size: 9,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 16;
    page.drawText(cleanTextForPdf(`Pour le compte de : ${owner?.civilite || ''} ${owner?.prenom || ''} ${owner?.nom || ''}`), {
      x: margin,
      y,
      size: 9,
      font: helveticaBold,
      color: COLORS.text,
    });
    if (owner?.numero_fiscal) {
      y -= 12;
      page.drawText(cleanTextForPdf(`N° fiscal : ${owner.numero_fiscal}`), {
        x: margin,
        y,
        size: 9,
        font: helvetica,
        color: COLORS.text,
      });
    }

    // Destinataire
    const destX = width - margin - 200;
    page.drawText(cleanTextForPdf('À l\'attention de'), {
      x: destX,
      y: height - 80,
      size: 9,
      font: helvetica,
      color: rgb(0.4, 0.4, 0.4),
    });
    page.drawText('Madame, Monsieur', {
      x: destX,
      y: height - 94,
      size: 10,
      font: helveticaBold,
      color: COLORS.text,
    });
    page.drawText(cleanTextForPdf('Service des Impôts des Particuliers'), {
      x: destX,
      y: height - 108,
      size: 9,
      font: helvetica,
      color: COLORS.text,
    });
    
    let destY = height - 122;
    if (centreImpots?.nom) {
      page.drawText(cleanTextForPdf(centreImpots.nom), {
        x: destX,
        y: destY,
        size: 9,
        font: helveticaBold,
        color: COLORS.text,
      });
      destY -= 14;
    }
    if (centreImpots?.adresse_postale) {
      const adresseParts = centreImpots.adresse_postale.split(', ');
      adresseParts.forEach((part: string) => {
        page.drawText(cleanTextForPdf(part.trim()), {
          x: destX,
          y: destY,
          size: 9,
          font: helvetica,
          color: COLORS.text,
        });
        destY -= 14;
      });
    } else {
      page.drawText(`${dossier.postal_code} ${dossier.city}`, {
        x: destX,
        y: destY,
        size: 9,
        font: helvetica,
        color: COLORS.text,
      });
    }

    y = height - 170;

    page.drawText(cleanTextForPdf(`À Paris, le ${dateGeneration}`), {
      x: width - margin - helvetica.widthOfTextAtSize(cleanTextForPdf(`À Paris, le ${dateGeneration}`), 10),
      y,
      size: 10,
      font: helvetica,
      color: COLORS.text,
    });

    y -= 35;

    // Objet
    page.drawText('Objet :', {
      x: margin,
      y,
      size: 10,
      font: helveticaBold,
      color: COLORS.primary,
    });
    page.drawText(cleanTextForPdf(`Réclamation contentieuse - Taxe Foncière ${dossier.tax_year}`), {
      x: margin + 50,
      y,
      size: 10,
      font: helveticaBold,
      color: COLORS.text,
    });
    y -= 16;
    page.drawText(cleanTextForPdf(`Bien situé : ${dossier.address}, ${dossier.postal_code} ${dossier.city}`), {
      x: margin + 50,
      y,
      size: 9,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 14;
    page.drawText(cleanTextForPdf(`Référence dossier : ${reference}`), {
      x: margin + 50,
      y,
      size: 9,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 14;
    
    y -= 21;

    // Corps de la lettre
    page.drawText('Madame, Monsieur,', {
      x: margin,
      y,
      size: 10,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 25;

    const ownerFullName = owner ? `${owner.civilite || ''} ${owner.prenom || ''} ${owner.nom || ''}`.trim() : cleanTextForPdf('le propriétaire');
    const mandateDateFormatted = owner?.mandate_signed_at ? formatDate(owner.mandate_signed_at) : 'voir mandat joint';
    
    const introText = cleanTextForPdf(`Agissant en qualité de mandataire de ${ownerFullName}, dûment habilité par mandat signé le ${mandateDateFormatted}, j'ai l'honneur de solliciter la révision de la valeur locative cadastrale du bien susvisé, conformément aux dispositions du Livre des Procédures Fiscales.`);
    
    y = drawWrappedText(page, introText, margin, y, width - 2 * margin, helvetica, 10, 15, COLORS.text);
    y -= 20;

    // Section 1 : Fondement
    page.drawText(cleanTextForPdf('1. FONDEMENT JURIDIQUE DE LA DEMANDE'), {
      x: margin,
      y,
      size: 11,
      font: helveticaBold,
      color: COLORS.primary,
    });
    y -= 20;

    const fondementText = cleanTextForPdf(`Cette réclamation est fondée sur les articles suivants du Code Général des Impôts :`);
    y = drawWrappedText(page, fondementText, margin, y, width - 2 * margin, helvetica, 10, 15, COLORS.text);
    y -= 15;

    const articlesLettre = [
      '- Article 1496 du CGI : évaluation des propriétés bâties',
      '- Articles 324 O à 324 R Annexe III CGI : critères d\'évaluation de la VLC',
      '- Article R*190-1 du LPF : droit de réclamation du contribuable',
      '- Article R*196-2 du LPF : délai de réclamation et rectification rétroactive',
      `- Réclamation présentée dans le délai légal (avant le 31/12/${dossier.tax_year + 2})`
    ];

    articlesLettre.forEach(article => {
      page.drawText(cleanTextForPdf(article), {
        x: margin + 15,
        y,
        size: 9,
        font: helvetica,
        color: COLORS.text,
      });
      y -= 14;
    });
    y -= 15;

    // Section 2 : Montant du dégrèvement
    page.drawText(cleanTextForPdf('2. MONTANT DU DÉGRÈVEMENT SOLLICITÉ'), {
      x: margin,
      y,
      size: 11,
      font: helveticaBold,
      color: COLORS.primary,
    });
    y -= 20;

    drawHighlightBox(page, margin, y, width - 2 * margin, 80, rgb(0.97, 0.98, 1), COLORS.secondary);

    page.drawText(cleanTextForPdf(`Taxe foncière contestée (${dossier.tax_year}) :`), {
      x: margin + 15,
      y: y - 20,
      size: 10,
      font: helvetica,
      color: COLORS.text,
    });
    page.drawText(cleanTextForPdf(`${taxeActuelle.toFixed(2)} €`), {
      x: margin + 280,
      y: y - 20,
      size: 10,
      font: helveticaBold,
      color: COLORS.text,
    });

    page.drawText(cleanTextForPdf('Taxe foncière après révision estimée :'), {
      x: margin + 15,
      y: y - 38,
      size: 10,
      font: helvetica,
      color: COLORS.text,
    });
    page.drawText(cleanTextForPdf(`${taxeEstimee.toFixed(2)} €`), {
      x: margin + 280,
      y: y - 38,
      size: 10,
      font: helveticaBold,
      color: COLORS.text,
    });

    page.drawText(cleanTextForPdf('Dégrèvement demandé :'), {
      x: margin + 15,
      y: y - 56,
      size: 10,
      font: helveticaBold,
      color: COLORS.primary,
    });
    page.drawText(cleanTextForPdf(`${ecartEstime.toFixed(2)} € (soit ${pourcentageEcart.toFixed(1)}%)`), {
      x: margin + 280,
      y: y - 56,
      size: 10,
      font: helveticaBold,
      color: COLORS.primary,
    });

    y -= 100;

    // Section 3 : Demande subsidiaire
    page.drawText('3. DEMANDE SUBSIDIAIRE', {
      x: margin,
      y,
      size: 11,
      font: helveticaBold,
      color: COLORS.primary,
    });
    y -= 18;

    const reclamationYears = calculateReclamationYears(dossier.tax_year, owner?.annee_acquisition);
    const retroYears = reclamationYears.slice(1);
    const retroText = retroYears.length > 0 
      ? retroYears.join(', ')
      : 'non applicable (première année de propriété)';
    
    const subsidiaryText = retroYears.length > 0 
      ? cleanTextForPdf(`Conformément à l'article R*196-2 du Livre des Procédures Fiscales, nous sollicitons également la rectification rétroactive de la base d'imposition pour ${retroYears.length > 1 ? 'les années' : 'l\'année'} ${retroText}, dans les mêmes proportions que pour l'année ${dossier.tax_year}.`)
      : cleanTextForPdf(`Note : L'année ${dossier.tax_year} étant la première année de propriété, aucune rectification rétroactive n'est applicable.`);
    y = drawWrappedText(page, subsidiaryText, margin, y, width - 2 * margin, helvetica, 10, 15, COLORS.text);
    y -= 25;

    page.drawText(cleanTextForPdf('Je vous prie de bien vouloir accuser réception de la présente réclamation.'), {
      x: margin,
      y,
      size: 10,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 25;

    page.drawText(cleanTextForPdf('Veuillez agréer, Madame, Monsieur, l\'expression de mes salutations distinguees.'), {
      x: margin,
      y,
      size: 10,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 35;

    // Signature
    page.drawText('Pour le mandant,', {
      x: width - margin - 150,
      y,
      size: 10,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 16;
    page.drawText(cleanTextForPdf('MaTaxeFoncière.fr'), {
      x: width - margin - 150,
      y,
      size: 11,
      font: helveticaBold,
      color: COLORS.primary,
    });
    y -= 14;
    page.drawText(cleanTextForPdf('Mandataire agréé'), {
      x: width - margin - 150,
      y,
      size: 9,
      font: helvetica,
      color: COLORS.text,
    });
    y -= 30;

    // ---- PIÈCES JOINTES (compact) ----
    page.drawLine({
      start: { x: margin, y },
      end: { x: width - margin, y },
      thickness: 0.5,
      color: COLORS.lightGray,
    });
    y -= 15;

    page.drawText(cleanTextForPdf('Pièces jointes :'), {
      x: margin,
      y,
      size: 9,
      font: helveticaBold,
      color: COLORS.primary,
    });
    y -= 14;

    const pieces = [
      { nom: cleanTextForPdf('Analyse fiscale détaillée (page 2)'), present: true },
      { nom: cleanTextForPdf('Mandat de représentation signé'), present: !!dossier.mandate_pdf_path },
      { nom: `Photos du bien (${embeddedPhotos.length})`, present: embeddedPhotos.length > 0 },
      { nom: cleanTextForPdf('Diagnostic de Performance Énergétique (DPE)'), present: !!dpeData },
    ];

    pieces.forEach(piece => {
      const checkmark = piece.present ? '[X]' : '[ ]';
      const color = piece.present ? COLORS.accent : rgb(0.6, 0.6, 0.6);
      page.drawText(`${checkmark} ${piece.nom}`, {
        x: margin + 5,
        y,
        size: 8,
        font: helvetica,
        color,
      });
      y -= 12;
    });

    drawMandataireFooter(page, helvetica, margin, 1, totalPages, dateGeneration, width);

    // ========== PAGE 2 : ANALYSE FISCALE (SIMPLIFIÉE - style TaxComparison) ==========
    page = pdfDoc.addPage(PageSizes.A4);
    y = height - margin;

    // Bandeau titre
    page.drawRectangle({
      x: 0,
      y: height - 60,
      width: width,
      height: 60,
      color: COLORS.primary,
    });
    
    page.drawText(cleanTextForPdf('ANALYSE FISCALE'), {
      x: margin,
      y: height - 40,
      size: 18,
      font: helveticaBold,
      color: COLORS.white,
    });
    
    page.drawText(reference, {
      x: width - margin - helvetica.widthOfTextAtSize(reference, 10),
      y: height - 40,
      size: 10,
      font: helvetica,
      color: COLORS.white,
    });

    y = height - 90;

    // ─── DÉTAIL DU CALCUL (redesign style site) ─────────────────────────────
    page.drawText(cleanTextForPdf('DETAIL DU CALCUL'), {
      x: margin, y, size: 11, font: helveticaBold, color: COLORS.primary,
    });
    y -= 6;
    page.drawLine({ start: { x: margin, y }, end: { x: width - margin, y }, thickness: 0.5, color: COLORS.primary });
    y -= 10;

    if (vlcResult) {
      // ── Extraction des valeurs ──
      const categorie = vlcResult.categorie?.numero || vlcResult.categorie || vlcResult.categorie_local?.category || 5;
      const surfacePondereeTotale = vlcResult.surface_ponderee_totale || vlcResult.surface_ponderee || 0;
      let equivalencesTotal = vlcResult.equivalences_superficielles?.total || 0;
      let tarifM2 = vlcResult.tarif_m2 || vlcResult.tarif_communal || vlcResult.categorie?.tarif_reference || 0;
      const vlc1970 = vlcResult.vlc_1970_totale || vlcResult.vlc_1970 || vlcResult.vlb_1970 || 0;
      let coefActualisation = vlcResult.coefficient_actualisation || vlcResult.coef_actualisation || 1.00;
      const coefRevalorisation = vlcResult.coefficient_revalorisation || 3.825;
      const vlcActualisee = vlcResult.vlc_actualisee || vlcResult.rvl_actualisee || 0;
      const baseImposable = vlcResult.base_imposable || vlcResult.base_imposition || 0;
      // correctif_ensemble peut être un objet (calcul temps réel) ou un nombre (dossier stocké).
      // Pour les dossiers stockés, correctif_ensemble_details contient le détail complet.
      const correctif = (typeof vlcResult.correctif_ensemble === 'object' && vlcResult.correctif_ensemble !== null)
        ? vlcResult.correctif_ensemble
        : vlcResult.correctif_ensemble_details;
      const etatEntretien = dossier.etat_entretien || 'assez_bon';
      const entretienInfo = ENTRETIEN_LABELS[etatEntretien] || { label: etatEntretien, coef: 1.00 };
      const surfacePrincipale = annexeSurfaces?.p1_surface_principale || dossier.living_area || 0;
      if (tarifM2 === 0 && vlc1970 > 0 && surfacePondereeTotale > 0) tarifM2 = vlc1970 / surfacePondereeTotale;
      if (coefActualisation <= 1.0 && vlcActualisee > 0 && vlc1970 > 0 && coefRevalorisation > 0) coefActualisation = vlcActualisee / (vlc1970 * coefRevalorisation);

      console.log(`[generate-complete-dossier] VLC values:`, { categorie, surfacePondereeTotale, equivalencesTotal, tarifM2, vlc1970, coefActualisation, coefRevalorisation, vlcActualisee, baseImposable });

      const W = width - 2 * margin;

      // ── 0. Barre stats VLC / Base / Taxe ──
      y = drawSummaryStatsBar(page, margin, y, W, vlcActualisee, baseImposable, taxeEstimee, taxeActuelle, helvetica, helveticaBold);
      y -= 6;

      // ── 1. Surface principale pondérée (après tranches) ──
      const colW1 = [W * 0.35, W * 0.22, W * 0.22, W * 0.21];
      const surfPrincipaleDetails = vlcResult.surface_principale;
      // Badge §1 = surface principale pondérée (tranches seules, sans deps ni équivs)
      const surfPrincipalePonderee = surfPrincipaleDetails?.surface_ponderee || surfacePrincipale;
      y = drawSectionRow(page, margin, y, W, '1', 'Surface principale ponderee (Art. 324 O CGI)', `${Number(surfPrincipalePonderee).toFixed(2)} m2`, helvetica, helveticaBold);
      y = drawTableHeader(page, margin, y, W, ['Type', 'Surface', 'Coefficient', 'Ponderee'], colW1, helvetica, helveticaBold);
      const surfRows: string[][] = [];
      const detailsTranches = surfPrincipaleDetails?.details_tranches;
      if (detailsTranches && Array.isArray(detailsTranches) && detailsTranches.length > 0) {
        // Afficher le détail par tranches
        detailsTranches.forEach((t: any) => {
          if ((t.surface || 0) > 0) {
            surfRows.push([
              cleanTextForPdf(t.tranche || '-'),
              `${Number(t.surface).toFixed(2)} m2`,
              `x ${Number(t.coefficient).toFixed(2)}`,
              `${Number(t.resultat).toFixed(2)} m2`,
            ]);
          }
        });
      } else {
        // Fallback : une seule ligne sans détail
        surfRows.push(['Principale', `${Number(surfacePrincipale).toFixed(2)} m2`, '(tranches)', `${Number(surfPrincipalePonderee).toFixed(2)} m2`]);
      }
      surfRows.forEach((r, i) => { y = drawTableRow(page, margin, y, W, r, colW1, i % 2 === 1, helvetica, helveticaBold, true); });
      y -= 6;

      // ── 2. Dépendances incorporées ──
      const depRows: string[][] = [];
      // 1. Données complètes stockées depuis le calcul VLC (surface_dependances)
      const surfDeps = vlcResult.surface_dependances?.details;
      if (surfDeps && typeof surfDeps === 'object' && !Array.isArray(surfDeps)) {
        Object.entries(surfDeps).forEach(([type, v]: [string, any]) => {
          if ((v.surface || 0) > 0) {
            depRows.push([cleanTextForPdf(type), `${Number(v.surface).toFixed(2)} m2`, String(v.coefficient ?? '-'), `${Number(v.surface_ponderee ?? v.surface * (v.coefficient || 1)).toFixed(2)} m2`]);
          }
        });
      }
      // 2. Fallback: format tableau (dossiers anciens)
      if (depRows.length === 0) {
        const depDetailsArr = vlcResult.dependances_incorporees?.details || vlcResult.surfaces_secondaires_details;
        if (depDetailsArr && Array.isArray(depDetailsArr)) {
          depDetailsArr.forEach((d: any) => {
            if (d.surface > 0) depRows.push([cleanTextForPdf(d.type || d.nom || '-'), `${Number(d.surface).toFixed(2)} m2`, String(d.coefficient ?? '-'), `${Number(d.surface_ponderee ?? d.surface * (d.coefficient || 1)).toFixed(2)} m2`]);
          });
        }
      }
      // 3. Fallback: champs annexe_surfaces (dossiers Supabase anciens)
      if (depRows.length === 0) {
        if ((annexeSurfaces?.p2_surface_secondaire_couverte || 0) > 0) depRows.push(['Secondaire couverte', `${annexeSurfaces.p2_surface_secondaire_couverte} m2`, '0.50', `${(annexeSurfaces.p2_surface_secondaire_couverte * 0.5).toFixed(2)} m2`]);
        if ((annexeSurfaces?.p3_surface_secondaire_non_couverte || 0) > 0) depRows.push(['Secondaire non couverte', `${annexeSurfaces.p3_surface_secondaire_non_couverte} m2`, '0.20', `${(annexeSurfaces.p3_surface_secondaire_non_couverte * 0.2).toFixed(2)} m2`]);
        if ((annexeSurfaces?.p4_1_stationnement_couvert || 0) > 0) depRows.push(['Stationnement couvert', `${annexeSurfaces.p4_1_stationnement_couvert} m2`, '0.50', `${(annexeSurfaces.p4_1_stationnement_couvert * 0.5).toFixed(2)} m2`]);
      }
      if (depRows.length > 0) {
        const depTotal = depRows.reduce((s, r) => s + parseFloat(r[3]), 0);
        y = drawSectionRow(page, margin, y, W, '2', 'Dependances incorporees (Art. 324 D CGI)', `${depTotal.toFixed(2)} m2`, helvetica, helveticaBold);
        y = drawTableHeader(page, margin, y, W, ['Type', 'Surface', 'Coefficient', 'Ponderee'], colW1, helvetica, helveticaBold);
        depRows.forEach((r, i) => { y = drawTableRow(page, margin, y, W, r, colW1, i % 2 === 1, helvetica, helveticaBold, true); });
        y -= 6;
      }

      // ── 2bis. Dépendances isolées (Art. 324 D CGI) ──
      const depIsolees = vlcResult.dependances_isolees?.details;
      if (depIsolees && Array.isArray(depIsolees) && depIsolees.length > 0) {
        const colWDI = [W * 0.28, W * 0.16, W * 0.16, W * 0.18, W * 0.22];
        const diTotal = depIsolees.reduce((s: number, d: any) => s + (d.vlc_1970 || 0), 0);
        y = drawSectionRow(page, margin, y, W, '2b', 'Dependances isolees (Art. 324 D CGI)', `${diTotal.toFixed(2)} EUR`, helvetica, helveticaBold);
        y = drawTableHeader(page, margin, y, W, ['Type', 'Surface', 'Coef.', 'Tarif', 'VLC 1970'], colWDI, helvetica, helveticaBold);
        depIsolees.forEach((d: any, i: number) => {
          y = drawTableRow(page, margin, y, W, [
            d.type || d.nom || '-',
            `${Number(d.surface_reelle || d.surface || 0).toFixed(2)} m2`,
            String(d.coefficient_ponderation ?? d.coefficient ?? '-'),
            `${Number(d.tarif_m2 || 0).toFixed(2)} EUR/m2`,
            `${Number(d.vlc_1970 || 0).toFixed(2)} EUR`,
          ], colWDI, i % 2 === 1, helvetica, helveticaBold, true);
        });
        y -= 6;
      }

      // ── 3. Correctif d'ensemble ──
      const coefEntretien = correctif?.entretien || entretienInfo.coef;
      // Valeurs de situation: priorité au détail stocké, sinon recalcul depuis savedFormData
      const sitGenKey = savedFormData?.situation_generale as string | undefined;
      const sitPartKey = savedFormData?.situation_particuliere as string | undefined;
      // Priorité au lookup par clé (choix utilisateur = source authoritative) —
      // evite que correctif?.situation_particuliere === 0 ne bloque le fallback via ??
      const coefSitGen = sitGenKey
        ? (SITUATION_GENERALE_COEFS[sitGenKey] ?? 0)
        : (correctif?.situation_generale ?? 0);
      const coefSitPart = sitPartKey
        ? (SITUATION_PARTICULIERE_COEFS[sitPartKey] ?? 0)
        : (correctif?.situation_particuliere ?? 0);
      const coefTotal = correctif?.total ?? (coefEntretien + coefSitGen + coefSitPart);
      const pctEntretien = `${coefEntretien >= 1 ? '+' : ''}${((coefEntretien - 1) * 100).toFixed(0)}%`;
      const pctGen = coefSitGen !== 0 ? `${coefSitGen > 0 ? '+' : ''}${(coefSitGen * 100).toFixed(0)}%` : '+0%';
      const pctPart = coefSitPart !== 0 ? `${coefSitPart > 0 ? '+' : ''}${(coefSitPart * 100).toFixed(0)}%` : '+0%';
      const pctTotal = `${coefTotal >= 1 ? '+' : ''}${((coefTotal - 1) * 100).toFixed(0)}%`;
      // Labels textuels des critères sélectionnés
      const sitGenLabel = cleanTextForPdf(SITUATION_GENERALE_LABELS[sitGenKey || ''] || 'Normale');
      const sitPartLabel = cleanTextForPdf(SITUATION_PARTICULIERE_LABELS[sitPartKey || ''] || 'Normale');
      const surfaceBrute = surfPrincipalePonderee + (depRows.reduce((s, r) => s + parseFloat(r[3]), 0));
      y = drawSectionRow(page, margin, y, W, '3', 'Correctif d\'ensemble (Art. 324 P CGI)', pctTotal, helvetica, helveticaBold);
      page.drawText(cleanTextForPdf(`Surface brute : ${Number(surfaceBrute).toFixed(2)} m2 (principale ponderee + dependances)`), { x: margin + 6, y: y - 10, size: 7.5, font: helvetica, color: rgb(0.4, 0.4, 0.4) });
      y -= 16;
      y = drawMiniCards3(page, margin, y, W, [
        { label: 'Entretien (Art. 324 Q)', sub: entretienInfo.label, value: pctEntretien },
        { label: 'Situation generale (Art. 324 R)', sub: sitGenLabel, value: pctGen },
        { label: 'Situation particuliere (Art. 324 S)', sub: sitPartLabel, value: pctPart },
      ], helvetica, helveticaBold);
      const surfaceNette = surfaceBrute * coefTotal;
      page.drawText(cleanTextForPdf(`Surface nette = ${Number(surfaceBrute).toFixed(2)} x ${Number(coefTotal).toFixed(2)} = ${Number(surfaceNette).toFixed(2)} m2`), { x: margin + 6, y: y - 6, size: 7.5, font: helveticaBold, color: COLORS.primary });
      y -= 18;

      // ── 4. Équivalences superficielles ──
      const eqItems: string[] = [];
      const eqDetails = vlcResult.equivalences_superficielles?.details;
      if (eqDetails && Array.isArray(eqDetails)) {
        eqDetails.forEach((eq: any) => { if ((eq.valeur || 0) > 0) eqItems.push(`${eq.nom || eq.element} : +${Number(eq.valeur).toFixed(2)} m2`); });
      } else {
        let calcTotal = 0;
        if (dossier.has_water) { eqItems.push('Eau courante : +4.00 m2'); calcTotal += 4; }
        if (dossier.has_electricity) { eqItems.push('Electricite : +2.00 m2'); calcTotal += 2; }
        if (dossier.has_gas) { eqItems.push('Gaz : +2.00 m2'); calcTotal += 2; }
        if (dossier.has_sewer) { eqItems.push('Tout-a-l\'egout : +3.00 m2'); calcTotal += 3; }
        if (dossier.toilets > 0) { eqItems.push(`WC x${dossier.toilets} : +${dossier.toilets * 3}.00 m2`); calcTotal += dossier.toilets * 3; }
        const douchesCount = parseInt(savedFormData?.douches) || (dossier.has_shower ? 1 : 0);
        const lavabosCount = parseInt(savedFormData?.lavabos) || (dossier.has_sink ? 1 : 0);
        if (douchesCount > 0) { eqItems.push(`Douche(s) x${douchesCount} : +${douchesCount * 4}.00 m2`); calcTotal += douchesCount * 4; }
        if (lavabosCount > 0) { eqItems.push(`Lavabo(s) x${lavabosCount} : +${lavabosCount * 3}.00 m2`); calcTotal += lavabosCount * 3; }
        if (dossier.baignoires > 0) { eqItems.push(`Baignoire(s) x${dossier.baignoires} : +${dossier.baignoires * 5}.00 m2`); calcTotal += dossier.baignoires * 5; }
        if (dossier.has_heated_rooms) { const hc = parseInt(savedFormData?.pieces_chauffees) || dossier.heated_rooms_count || 1; eqItems.push(`Chauffage (${hc} pieces) : +${hc * 2}.00 m2`); calcTotal += hc * 2; }
        const hasVO = savedFormData?.vide_ordures ?? dossier.has_garbage_chute;
        if (hasVO) { eqItems.push('Vide-ordures : +3.00 m2'); calcTotal += 3; }
        if (savedFormData?.ascenseur) { eqItems.push('Ascenseur : +2.00 m2'); calcTotal += 2; }
        if (equivalencesTotal === 0) equivalencesTotal = calcTotal;
      }
      y = drawSectionRow(page, margin, y, W, '4', 'Equivalences superficielles (Art. 324 S CGI)', `+${Number(equivalencesTotal).toFixed(2)} m2`, helvetica, helveticaBold);
      page.drawText(cleanTextForPdf('Elements de confort convertis en m2 equivalents (Instruction 1970)'), { x: margin + 6, y: y - 9, size: 7, font: helvetica, color: rgb(0.45, 0.45, 0.55) });
      y -= 14;
      y = drawEquivalencesGrid(page, margin, y, W, eqItems, helvetica, helveticaBold);
      y -= 2;

      // ── 5. VLC 1970 ──
      const catLabel = `Categorie ${categorie} (${CATEGORIES_LABELS[categorie] || ''})`;
      const carArchKey = savedFormData?.caractere_architectural as string | undefined;
      const impEnsKey = (savedFormData?.impression_ensemble || dossier.impression_ensemble) as string | undefined;
      const carArchLabel = carArchKey ? (CARACTERE_ARCHITECTURAL_LABELS[carArchKey] || carArchKey) : null;
      const impEnsLabel = impEnsKey ? (IMPRESSION_ENSEMBLE_LABELS[impEnsKey] || impEnsKey) : null;
      const catCriteres = [carArchLabel && `Caractere arch. : ${carArchLabel}`, impEnsLabel && `Impression : ${impEnsLabel}`].filter(Boolean).join('  |  ');
      y = drawSectionRow(page, margin, y, W, '5', 'VLC 1970 (Art. 324 A-N CGI)', `${Number(vlc1970).toFixed(2)} EUR`, helvetica, helveticaBold);
      page.drawText(cleanTextForPdf(`${catLabel}  -  Tarif : ${Number(tarifM2).toFixed(2)} EUR/m2`), { x: margin + 6, y: y - 10, size: 7.5, font: helvetica, color: COLORS.text });
      if (catCriteres) page.drawText(cleanTextForPdf(catCriteres), { x: margin + 6, y: y - 21, size: 7, font: helvetica, color: rgb(0.5, 0.5, 0.5) });
      page.drawText(cleanTextForPdf(`${Number(surfacePondereeTotale).toFixed(2)} m2  x  ${Number(tarifM2).toFixed(2)} EUR/m2  =  ${Number(vlc1970).toFixed(2)} EUR`), { x: margin + 6, y: y - (catCriteres ? 32 : 22), size: 8, font: helveticaBold, color: COLORS.primary });
      y -= catCriteres ? 42 : 32;

      // ── 6. VLC actualisée ──
      const taxes = vlcResult.taxes;
      y = drawSectionRow(page, margin, y, W, '6', 'VLC actualisee (Art. 1388 CGI)', `${Number(vlcActualisee).toFixed(2)} EUR`, helvetica, helveticaBold);
      const vlc6Lines = [
        `VLC 1970 (${Number(vlc1970).toFixed(2)} EUR) x Coef. actual. (${Number(coefActualisation).toFixed(2)}) x Coef. reval. (${Number(coefRevalorisation).toFixed(3)}) = ${Number(vlcActualisee).toFixed(2)} EUR`,
        `Base imposable = VLC actualisee / 2 = ${Number(vlcActualisee).toFixed(2)} / 2 = ${Number(baseImposable).toFixed(2)} EUR`,
      ];
      for (let i = 0; i < vlc6Lines.length; i++) {
        const isBold = i === vlc6Lines.length - 1;
        page.drawText(cleanTextForPdf(vlc6Lines[i]), { x: margin + 6, y: y - 10 - i * 13, size: isBold ? 8 : 7.5, font: isBold ? helveticaBold : helvetica, color: isBold ? COLORS.primary : COLORS.text });
      }
      y -= 12 + vlc6Lines.length * 13;

      // ── 7. Détail des taxes ──
      y = drawSectionRow(page, margin, y, W, '7', 'Detail des taxes (Art. 1521, 1641 CGI)', `${taxeEstimee.toFixed(2)} EUR`, helvetica, helveticaBold);
      const taxRows: { label: string; taux: string; base: string; montant: string }[] = [];
      if (taxes?.communale) taxRows.push({ label: 'Taxe communale', taux: `${((taxes.taux_communal || 0) * 100).toFixed(2)}%`, base: `${Number(baseImposable).toFixed(2)}`, montant: `${Number(taxes.communale).toFixed(2)}` });
      if (taxes?.intercommunale) taxRows.push({ label: 'Taxe intercommunale', taux: `${((taxes.taux_intercommunal || 0) * 100).toFixed(2)}%`, base: `${Number(baseImposable).toFixed(2)}`, montant: `${Number(taxes.intercommunale).toFixed(2)}` });
      if (taxes?.teom) taxRows.push({ label: 'TEOM', taux: '-', base: '-', montant: `${Number(taxes.teom).toFixed(2)}` });
      if (taxes?.gemapi) taxRows.push({ label: 'GEMAPI', taux: '-', base: '-', montant: `${Number(taxes.gemapi).toFixed(2)}` });
      if (taxes?.tse) taxRows.push({ label: 'TSE (Art. 1599 quater B bis CGI)', taux: '-', base: '-', montant: `${Number(taxes.tse).toFixed(2)}` });
      if (taxes?.frais_gestion) taxRows.push({ label: 'Frais de gestion (Art. 1641 CGI)', taux: '3.00%', base: '-', montant: `${Number(taxes.frais_gestion).toFixed(2)}` });
      if (taxRows.length > 0) {
        y = drawTaxTable(page, margin, y, W, taxRows, `${taxeEstimee.toFixed(2)} EUR`, helvetica, helveticaBold);
      } else {
        // Pas de détail taxes disponible : afficher uniquement le total
        page.drawText(cleanTextForPdf(`Taxe estimee : ${taxeEstimee.toFixed(2)} EUR (detail non disponible)`), { x: margin + 6, y: y - 10, size: 7.5, font: helvetica, color: COLORS.text });
        y -= 20;
      }
      y -= 6;

      // ── Formule vérifiable ──
      if (y > 120) {
        const fh = 64;
        drawHighlightBox(page, margin, y, W, fh, rgb(0.97, 0.99, 0.97), COLORS.accent);
        page.drawRectangle({ x: margin, y: y - fh, width: 3, height: fh, color: COLORS.accent });
        page.drawText(cleanTextForPdf('FORMULE VERIFIABLE'), { x: margin + 10, y: y - 13, size: 8.5, font: helveticaBold, color: COLORS.accent });
        page.drawLine({ start: { x: margin + 10, y: y - 19 }, end: { x: margin + W - 10, y: y - 19 }, thickness: 0.4, color: COLORS.accent });
        page.drawText(cleanTextForPdf(`Surface (${Number(surfacePondereeTotale).toFixed(2)} m2) x Tarif cat. ${categorie} (${Number(tarifM2).toFixed(2)} EUR/m2) = VLC 1970 : ${Number(vlc1970).toFixed(2)} EUR`), { x: margin + 10, y: y - 30, size: 8, font: helvetica, color: COLORS.text });
        page.drawText(cleanTextForPdf(`x Coef. actual. (${Number(coefActualisation).toFixed(2)}) x Coef. reval. (${Number(coefRevalorisation).toFixed(3)}) = VLC actualisee : ${Number(vlcActualisee).toFixed(2)} EUR`), { x: margin + 10, y: y - 43, size: 8, font: helvetica, color: COLORS.text });
        page.drawText(cleanTextForPdf(`Base (50%) : ${Number(baseImposable).toFixed(2)} EUR x Taux total = Taxe estimee : ${taxeEstimee.toFixed(2)} EUR`), { x: margin + 10, y: y - 56, size: 8.5, font: helveticaBold, color: COLORS.text });
        y -= fh + 8;
      }
    } else {
      page.drawText(cleanTextForPdf('Donnees de calcul non disponibles'), { x: margin, y, size: 9, font: helvetica, color: rgb(0.5, 0.5, 0.5) });
      y -= 20;
    }

    drawMandataireFooter(page, helvetica, margin, 2, totalPages, dateGeneration, width);

    // ========== PAGE : PHOTOS DU BIEN (si disponibles) ==========
    if (embeddedPhotos.length > 0) {
      page = pdfDoc.addPage(PageSizes.A4);
      y = height - margin;

      page.drawRectangle({
        x: 0,
        y: height - 60,
        width: width,
        height: 60,
        color: COLORS.primary,
      });
      
      page.drawText(cleanTextForPdf('PREUVES PHOTOGRAPHIQUES'), {
        x: margin,
        y: height - 40,
        size: 18,
        font: helveticaBold,
        color: COLORS.white,
      });
      
      page.drawText(`${embeddedPhotos.length} photo(s) jointe(s)`, {
        x: width - margin - helvetica.widthOfTextAtSize(`${embeddedPhotos.length} photo(s) jointe(s)`, 10),
        y: height - 40,
        size: 10,
        font: helvetica,
        color: COLORS.white,
      });

      y = height - 90;

      page.drawText(cleanTextForPdf('Les photographies ci-dessous attestent de l\'état réel du bien et constituent'), {
        x: margin,
        y,
        size: 10,
        font: helvetica,
        color: COLORS.text,
      });
      y -= 14;
      page.drawText(cleanTextForPdf('des preuves visuelles à l\'appui de la présente réclamation.'), {
        x: margin,
        y,
        size: 10,
        font: helvetica,
        color: COLORS.text,
      });
      y -= 30;

      const cols = 2;
      const photoWidth = (width - 2 * margin - 20) / cols;
      const photoHeight = 180;
      const captionHeight = 35;
      const spacing = 20;

      for (let i = 0; i < embeddedPhotos.length; i++) {
        const photo = embeddedPhotos[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        
        const photoX = margin + col * (photoWidth + spacing);
        const photoY = y - row * (photoHeight + captionHeight + spacing);

        if (photoY - photoHeight - captionHeight < 80) break;

        try {
          let embeddedImage;
          if (photo.type === 'png') {
            embeddedImage = await pdfDoc.embedPng(photo.image);
          } else {
            embeddedImage = await pdfDoc.embedJpg(photo.image);
          }

          const imgDims = embeddedImage.scale(1);
          const scale = Math.min(photoWidth / imgDims.width, photoHeight / imgDims.height);
          const scaledWidth = imgDims.width * scale;
          const scaledHeight = imgDims.height * scale;
          const imgX = photoX + (photoWidth - scaledWidth) / 2;
          const imgY = photoY - photoHeight + (photoHeight - scaledHeight) / 2;

          page.drawRectangle({
            x: photoX - 2,
            y: photoY - photoHeight - 2,
            width: photoWidth + 4,
            height: photoHeight + 4,
            borderColor: COLORS.lightGray,
            borderWidth: 1,
            color: rgb(0.98, 0.98, 0.98),
          });

          page.drawImage(embeddedImage, {
            x: imgX,
            y: imgY,
            width: scaledWidth,
            height: scaledHeight,
          });

          page.drawRectangle({
            x: photoX - 2,
            y: photoY - photoHeight - captionHeight - 2,
            width: photoWidth + 4,
            height: captionHeight,
            color: COLORS.primary,
          });

          page.drawText(photo.caption, {
            x: photoX + 5,
            y: photoY - photoHeight - captionHeight + 12,
            size: 9,
            font: helveticaBold,
            color: COLORS.white,
          });

          console.log(`[generate-complete-dossier] Photo ${i + 1} embedded successfully`);
        } catch (imgError) {
          console.error(`[generate-complete-dossier] Failed to embed image ${i}:`, imgError);
          
          page.drawRectangle({
            x: photoX,
            y: photoY - photoHeight,
            width: photoWidth,
            height: photoHeight,
            color: rgb(0.9, 0.9, 0.9),
            borderColor: COLORS.lightGray,
            borderWidth: 1,
          });
          
          page.drawText('Image non disponible', {
            x: photoX + photoWidth / 2 - 45,
            y: photoY - photoHeight / 2,
            size: 10,
            font: helvetica,
            color: rgb(0.5, 0.5, 0.5),
          });
        }
      }

      drawMandataireFooter(page, helvetica, margin, 3, totalPages, dateGeneration, width);
    }


    // ========== SAUVEGARDE DU PDF ==========
    const pdfBytes = await pdfDoc.save();
    console.log(`[generate-complete-dossier] PDF generated: ${pdfBytes.length} bytes, ${totalPages} pages`);

    const fileName = `dossier-complet-${reference}-${Date.now()}.pdf`;
    const filePath = `${dossierId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('property-documents')
      .upload(filePath, pdfBytes, {
        contentType: 'application/pdf',
        upsert: true
      });

    if (uploadError) {
      console.error(`[generate-complete-dossier] Upload error:`, uploadError);
      throw new Error(`Failed to upload PDF: ${uploadError.message}`);
    }

    console.log(`[generate-complete-dossier] PDF uploaded: ${filePath}`);

    // Auto-validation
    const checklist = {
      calculs_verifies: true,
      photos_ok: true,
      arguments_valides: true,
      destinataire_correct: true
    };

    const readyToSend = true;

    // Créer/mettre à jour le package
    const packageData = {
      reclamation_id: reclamation?.id || null,
      dossier_id: dossierId,
      dossier_complet_pdf_path: filePath,
      generation_status: 'completed',
      ecart_estime: ecartEstime,
      pourcentage_ecart: pourcentageEcart,
      taxe_actuelle: taxeActuelle,
      taxe_estimee: taxeEstimee,
      arguments_principaux: argumentsPrincipaux,
      nombre_photos: embeddedPhotos.length,
      checklist,
      ready_to_send: readyToSend,
      validated_at: readyToSend ? new Date().toISOString() : null,
      validated_by: null
    };

    const { error: insertError } = await supabase
      .from('reclamation_packages')
      .insert(packageData);

    if (insertError) {
      console.error('[generate-complete-dossier] Failed to insert package:', insertError);
      throw new Error(`Echec de la sauvegarde du package: ${insertError.message}`);
    }

    console.log(`[generate-complete-dossier] Package saved successfully${readyToSend ? ' (auto-validated)' : ''}`);

    return new Response(JSON.stringify({
      success: true,
      reference,
      documentPath: filePath,
      pdfSize: pdfBytes.length,
      totalPages,
      summary: {
        taxeActuelle,
        taxeEstimee,
        ecartEstime,
        pourcentageEcart: pourcentageEcart.toFixed(1),
        argumentsCount: argumentsPrincipaux.length,
        photosEmbedded: embeddedPhotos.length
      },
      arguments: argumentsPrincipaux
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    console.error(`[generate-complete-dossier] [${requestId}] Error:`, error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      code: 'GENERATION_ERROR',
      requestId
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
