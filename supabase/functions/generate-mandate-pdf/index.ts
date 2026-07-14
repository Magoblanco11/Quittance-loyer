import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { PDFDocument, rgb, StandardFonts } from "https://esm.sh/pdf-lib@1.17.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const BRAND_BLUE = rgb(0.231, 0.424, 0.839);
const BRAND_PURPLE = rgb(0.545, 0.369, 0.863);
const BRAND_GREEN = rgb(0.133, 0.545, 0.133);
const GRAY_LIGHT = rgb(0.96, 0.96, 0.98);
const GRAY_TEXT = rgb(0.3, 0.3, 0.35);
const BLACK = rgb(0.1, 0.1, 0.12);
const WHITE = rgb(1, 1, 1);

const MANDATAIRE_INFO = {
  nom: "MaTaxeFonciere.fr",
  statut: "Entrepreneur Individuel",
  responsable: "Nicolas Trochoux",
  siret: "938 243 334 00019",
  adresse: "71-73 avenue d'Italie, 75013 Paris",
  email: "contact@ma-taxe-fonciere.fr",
  site: "https://ma-taxe-fonciere.fr"
};

function cleanTextForPdf(text: string): string {
  if (!text) return '';
  return text
    .replace(/[\u00A0\u202F]/g, ' ')
    .replace(/œ/g, 'oe').replace(/Œ/g, 'OE')
    .replace(/æ/g, 'ae').replace(/Æ/g, 'AE')
    .replace(/\u2019/g, "'").replace(/\u2018/g, "'")
    .replace(/\u201C/g, '"').replace(/\u201D/g, '"')
    .replace(/\u2013/g, '-').replace(/\u2014/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-');
}

function drawWrappedText(
  page: any, text: string, x: number, y: number,
  maxWidth: number, font: any, fontSize: number, color: any, lineHeight: number = 14
): number {
  const processedText = cleanTextForPdf(text);
  const words = processedText.split(' ');
  let currentLine = '';
  let currentY = y;

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);
    if (testWidth > maxWidth && currentLine) {
      page.drawText(currentLine, { x, y: currentY, size: fontSize, font, color });
      currentLine = word;
      currentY -= lineHeight;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    page.drawText(currentLine, { x, y: currentY, size: fontSize, font, color });
    currentY -= lineHeight;
  }
  return currentY;
}

function drawHeader(page: any, fontBold: any, width: number, height: number) {
  page.drawRectangle({ x: 0, y: height - 70, width, height: 70, color: BRAND_BLUE });
  page.drawText(cleanTextForPdf("MaTaxeFoncière.fr"), { x: 50, y: height - 45, size: 24, font: fontBold, color: WHITE });
  page.drawText(cleanTextForPdf("Optimisez votre taxe foncière"), { x: 280, y: height - 43, size: 11, font: fontBold, color: rgb(0.8, 0.85, 1) });
  page.drawRectangle({ x: 0, y: height - 74, width, height: 4, color: BRAND_PURPLE });
}

function drawFooter(page: any, font: any, width: number, pageNum: number, totalPages: number) {
  page.drawLine({ start: { x: 50, y: 40 }, end: { x: width - 50, y: 40 }, thickness: 0.5, color: rgb(0.8, 0.8, 0.8) });
  page.drawText(`Page ${pageNum}/${totalPages}`, { x: width / 2 - 25, y: 25, size: 9, font, color: GRAY_TEXT });
  page.drawText("www.ma-taxe-fonciere.fr", { x: 50, y: 25, size: 8, font, color: BRAND_BLUE });
  page.drawText(cleanTextForPdf("Document généré électroniquement"), { x: width - 190, y: 25, size: 8, font, color: GRAY_TEXT });
}

function drawSection(page: any, title: string, y: number, height: number, fontBold: any, bgColor: any = GRAY_LIGHT) {
  page.drawRectangle({ x: 50, y: y - height, width: 495, height, color: bgColor });
  page.drawRectangle({ x: 50, y: y - height, width: 4, height, color: BRAND_GREEN });
  page.drawText(cleanTextForPdf(title), { x: 60, y: y - 15, size: 11, font: fontBold, color: BRAND_GREEN });
  return y - height - 10;
}

function getServiceConfig(annexeSurfaces: any) {
  const serviceType = annexeSurfaces?.service_type || 'taxe_fonciere';
  switch (serviceType) {
    case 'teom':
      return {
        serviceType,
        objectDescription: "une réclamation contentieuse concernant la Taxe d'Enlèvement des Ordures Ménagères (TEOM)",
        subtitle: "Réclamation TEOM"
      };
    case 'exoneration_renovation':
      return {
        serviceType,
        objectDescription: "une demande d'exonération de taxe foncière suite aux travaux de rénovation énergétique réalisés sur le bien",
        subtitle: "Demande d'exonération rénovation"
      };
    default:
      return {
        serviceType,
        objectDescription: "une réclamation contentieuse auprès de l'administration fiscale française concernant la taxe foncière sur les propriétés bâties",
        subtitle: "Réclamation de taxe foncière"
      };
  }
}

/**
 * Generate mandate-only PDF (Annexe 1) — v4.0
 * Does NOT include commercial contract terms.
 * This PDF is sent to the tax administration.
 */
async function generateMandatePDF(ownerDetails: any, dossier: any): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const annexeSurfaces = dossier.annexe_surfaces as any;
  const serviceConfig = getServiceConfig(annexeSurfaces);

  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595;
  const pageHeight = 842;
  const totalPages = 2;

  const signatureDate = ownerDetails.mandate_signed_at
    ? cleanTextForPdf(new Date(ownerDetails.mandate_signed_at).toLocaleDateString('fr-FR', {
        day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
      }))
    : 'Non signé';

  const nowRef = new Date();
  const dateRef = `${nowRef.getFullYear()}${String(nowRef.getMonth()+1).padStart(2,'0')}${String(nowRef.getDate()).padStart(2,'0')}`;
  const cpRef = (dossier.postal_code || '').replace(/\s/g,'').toUpperCase();
  const reference = `MTF-${dateRef}${cpRef ? '-' + cpRef : ''}-${dossier.id.slice(0, 6).toUpperCase()}`;
  const nomComplet = cleanTextForPdf(`${ownerDetails.civilite} ${ownerDetails.prenom || ''} ${ownerDetails.nom || ''}`).trim();

  // ============= PAGE 1 =============
  const page1 = pdfDoc.addPage([pageWidth, pageHeight]);
  drawHeader(page1, fontBold, pageWidth, pageHeight);
  drawFooter(page1, font, pageWidth, 1, totalPages);

  let y = pageHeight - 105;

  page1.drawText(cleanTextForPdf("MANDAT DE REPRÉSENTATION"), {
    x: pageWidth / 2 - 140, y, size: 20, font: fontBold, color: BLACK
  });
  y -= 22;

  page1.drawText(cleanTextForPdf("POUR RÉCLAMATION FISCALE"), {
    x: pageWidth / 2 - 120, y, size: 16, font: fontBold, color: BLACK
  });
  y -= 22;

  const subtitleText = cleanTextForPdf("Conformément à l'art. R.197-4 du Livre des procédures fiscales");
  const stWidth = font.widthOfTextAtSize(subtitleText, 10);
  page1.drawText(subtitleText, { x: (pageWidth - stWidth) / 2, y, size: 10, font, color: GRAY_TEXT });
  y -= 20;

  page1.drawText(cleanTextForPdf(`Référence : ${reference}`), {
    x: pageWidth / 2 - 85, y, size: 11, font: fontBold, color: BRAND_PURPLE
  });
  y -= 35;

  // === MANDATAIRE ===
  y = drawSection(page1, "LE MANDATAIRE", y, 75, fontBold, GRAY_LIGHT);
  page1.drawText(cleanTextForPdf(MANDATAIRE_INFO.nom), { x: 60, y: y + 55, size: 10, font: fontBold, color: BLACK });
  page1.drawText(cleanTextForPdf(`${MANDATAIRE_INFO.statut} — ${MANDATAIRE_INFO.responsable}`), { x: 60, y: y + 41, size: 9, font, color: GRAY_TEXT });
  page1.drawText(cleanTextForPdf(`SIRET : ${MANDATAIRE_INFO.siret}`), { x: 60, y: y + 27, size: 9, font, color: GRAY_TEXT });
  page1.drawText(cleanTextForPdf(`Siège : ${MANDATAIRE_INFO.adresse}`), { x: 60, y: y + 13, size: 9, font, color: GRAY_TEXT });
  y -= 5;

  // === MANDANT ===
  const mandantBg = rgb(0.93, 0.95, 1);
  y = drawSection(page1, "LE MANDANT", y, 80, fontBold, mandantBg);
  page1.drawText(nomComplet, { x: 60, y: y + 60, size: 10, font: fontBold, color: BLACK });
  page1.drawText(cleanTextForPdf(`Adresse fiscale : ${ownerDetails.adresse_fiscale || 'Non renseignée'}`), { x: 60, y: y + 46, size: 9, font, color: GRAY_TEXT });
  page1.drawText(cleanTextForPdf(`Date de naissance : ${ownerDetails.date_naissance || 'Non renseignée'}`), { x: 60, y: y + 32, size: 9, font, color: GRAY_TEXT });
  page1.drawText(cleanTextForPdf(`N° fiscal : ${ownerDetails.numero_fiscal}`), { x: 60, y: y + 18, size: 9, font, color: GRAY_TEXT });
  y -= 5;

  // === BIEN CONCERNÉ ===
  const bienBg = rgb(0.95, 0.98, 0.95);
  y = drawSection(page1, "BIEN CONCERNÉ", y, 55, fontBold, bienBg);
  page1.drawText(cleanTextForPdf(`Adresse : ${dossier.address}, ${dossier.postal_code} ${dossier.city}`), { x: 60, y: y + 35, size: 9, font, color: BLACK });
  page1.drawText(cleanTextForPdf(`Type : ${dossier.property_type === 'house' ? 'Maison' : 'Appartement'} — Année fiscale : ${dossier.tax_year}`), { x: 60, y: y + 21, size: 9, font, color: GRAY_TEXT });
  y -= 15;

  // === OBJET ===
  page1.drawText("OBJET DU MANDAT", { x: 50, y, size: 12, font: fontBold, color: BLACK });
  y -= 18;
  y = drawWrappedText(page1,
    `Le Mandant confie par la présente le mandat exprès au Mandataire, afin (i) d'introduire pour son compte ${serviceConfig.objectDescription}, et (ii) de réaliser toutes les diligences et démarches afférentes à cette réclamation.`,
    50, y, 495, font, 9, GRAY_TEXT, 12);
  y -= 12;

  // === ÉTENDUE ===
  page1.drawText(cleanTextForPdf("ÉTENDUE DU MANDAT"), { x: 50, y, size: 12, font: fontBold, color: BLACK });
  y -= 18;
  y = drawWrappedText(page1, "Le Mandataire est notamment autorisé à :", 50, y, 495, font, 9, GRAY_TEXT, 12);
  y -= 4;
  const etendueItems = [
    "- Constituer et déposer le dossier de réclamation",
    "- Transmettre toutes pièces et justificatifs à l'administration",
    "- Effectuer toutes démarches administratives nécessaires",
    "- Recevoir les notifications, réponses et décisions administratives",
    "- Correspondre avec les services fiscaux compétents"
  ];
  for (const item of etendueItems) {
    page1.drawText(cleanTextForPdf(item), { x: 60, y, size: 9, font, color: GRAY_TEXT });
    y -= 13;
  }
  y -= 8;

  // === LIMITATION ===
  page1.drawText("LIMITATION", { x: 50, y, size: 10, font: fontBold, color: rgb(0.8, 0.4, 0) });
  y -= 14;
  y = drawWrappedText(page1,
    "Le présent mandat ne confère pas au Mandataire le pouvoir d'engager une procédure contentieuse au nom du Mandant, devant les juridictions judiciaires ou administratives.",
    50, y, 495, font, 9, GRAY_TEXT, 12);

  // ============= PAGE 2 =============
  const page2 = pdfDoc.addPage([pageWidth, pageHeight]);
  drawHeader(page2, fontBold, pageWidth, pageHeight);
  drawFooter(page2, font, pageWidth, 2, totalPages);

  y = pageHeight - 90;

  page2.drawText("BASE LÉGALE", { x: 50, y, size: 10, font: fontBold, color: BRAND_GREEN });
  y -= 14;
  y = drawWrappedText(page2,
    "Le présent mandat est exclusivement délivré aux fins d'exercer le droit de réclamation prévu aux articles R.190-1 et R.197-4 du Livre des procédures fiscales.",
    50, y, 495, font, 9, GRAY_TEXT, 12);
  y -= 12;

  page2.drawText(cleanTextForPdf("DURÉE"), { x: 50, y, size: 10, font: fontBold, color: BRAND_GREEN });
  y -= 14;
  y = drawWrappedText(page2,
    "Ce mandat est conclu à compter de la date de signature et sera valable jusqu'à la clôture de la procédure de réclamation relative à la taxe foncière du bien précité.",
    50, y, 495, font, 9, GRAY_TEXT, 12);
  y -= 12;

  page2.drawText("DROIT APPLICABLE", { x: 50, y, size: 10, font: fontBold, color: BRAND_GREEN });
  y -= 14;
  y = drawWrappedText(page2,
    "Le présent mandat est régi par le droit français. En cas de litige relatif au mandat et à défaut d'accord amiable entre les Parties, compétence exclusive est attribuée aux tribunaux de Paris.",
    50, y, 495, font, 9, GRAY_TEXT, 12);
  y -= 20;

  // === SIGNATURE ===
  page2.drawText("SIGNATURE", { x: 50, y, size: 12, font: fontBold, color: BLACK });
  y -= 25;

  const signatureBg = rgb(0.93, 1, 0.93);
  page2.drawRectangle({ x: 50, y: y - 180, width: 495, height: 180, color: signatureBg });
  page2.drawRectangle({ x: 50, y: y - 180, width: 4, height: 180, color: BRAND_GREEN });

  page2.drawText(cleanTextForPdf("SIGNATURE ÉLECTRONIQUE"), { x: 60, y: y - 15, size: 11, font: fontBold, color: BRAND_GREEN });
  page2.drawText(cleanTextForPdf("Conforme au règlement eIDAS (n°910/2014/UE)"), { x: 60, y: y - 30, size: 8, font, color: GRAY_TEXT });

  page2.drawText(cleanTextForPdf(`Date et heure : ${signatureDate}`), { x: 60, y: y - 50, size: 9, font, color: BLACK });
  page2.drawText(cleanTextForPdf(`Adresse IP : ${ownerDetails.mandate_signature_ip || 'Non enregistrée'}`), { x: 60, y: y - 65, size: 9, font, color: GRAY_TEXT });

  page2.drawText("[X]", { x: 60, y: y - 85, size: 10, font: fontBold, color: BRAND_GREEN });
  page2.drawText(cleanTextForPdf("J'accepte les termes du présent mandat de représentation"), { x: 85, y: y - 85, size: 9, font, color: BLACK });

  page2.drawText("[X]", { x: 60, y: y - 100, size: 10, font: fontBold, color: BRAND_GREEN });
  page2.drawText(cleanTextForPdf("Je certifie l'exactitude des informations fournies"), { x: 85, y: y - 100, size: 9, font, color: BLACK });

  page2.drawText("[X]", { x: 60, y: y - 115, size: 10, font: fontBold, color: BRAND_GREEN });
  page2.drawText(cleanTextForPdf("J'autorise le traitement de mes données dans le cadre de ce mandat"), { x: 85, y: y - 115, size: 9, font, color: BLACK });

  page2.drawText(cleanTextForPdf("Signé électroniquement par :"), { x: 60, y: y - 140, size: 9, font, color: GRAY_TEXT });
  page2.drawText(nomComplet, { x: 210, y: y - 140, size: 11, font: fontBold, color: BLACK });

  y -= 200;

  page2.drawText(cleanTextForPdf("Conformément aux articles 1366 et 1367 du Code Civil, la signature électronique"), { x: 50, y, size: 8, font, color: GRAY_TEXT });
  y -= 11;
  page2.drawText(cleanTextForPdf("revêt la même valeur juridique qu'une signature manuscrite."), { x: 50, y, size: 8, font, color: GRAY_TEXT });
  y -= 20;

  page2.drawText(cleanTextForPdf("Ce document ne contient que le mandat de représentation (Annexe 1)."), { x: 50, y, size: 8, font, color: GRAY_TEXT });
  y -= 11;
  page2.drawText(cleanTextForPdf("Les conditions commerciales font l'objet d'un contrat séparé accepté en ligne."), { x: 50, y, size: 8, font, color: GRAY_TEXT });

  // === AUTORISATION SEPA (only if IBAN provided) ===
  if (ownerDetails.iban && ownerDetails.sepa_mandate_accepted) {
    const commissionRate = (annexeSurfaces?.commission_rate ?? 0.30);
    const commissionPct = Math.round(commissionRate * 100);

    const ibanRaw = (ownerDetails.iban as string).replace(/\s/g, '');
    const ibanMasked = ibanRaw.length > 8
      ? `${ibanRaw.slice(0, 4)} ${ibanRaw.slice(4, 8)} **** **** **** ${ibanRaw.slice(-4)}`
      : ibanRaw;

    const BRAND_BLUE = rgb(0.10, 0.36, 0.85);
    const sepaBoxHeight = 120;
    y -= 20;
    page2.drawRectangle({ x: 50, y: y - sepaBoxHeight, width: 495, height: sepaBoxHeight, color: rgb(0.93, 0.96, 1.00) });
    page2.drawRectangle({ x: 50, y: y - sepaBoxHeight, width: 4, height: sepaBoxHeight, color: BRAND_BLUE });

    page2.drawText(cleanTextForPdf("AUTORISATION DE PRÉLÈVEMENT SEPA"), { x: 60, y: y - 15, size: 10, font: fontBold, color: BRAND_BLUE });
    page2.drawText(cleanTextForPdf("Mandat de prélèvement SEPA — Paiement de la commission de succès"), { x: 60, y: y - 27, size: 8, font, color: GRAY_TEXT });

    page2.drawText(cleanTextForPdf(`IBAN du débiteur : ${ibanMasked}`), { x: 60, y: y - 45, size: 9, font, color: BLACK });
    page2.drawText(cleanTextForPdf(`Créancier : MaTaxeFonciere.fr — SIRET 938 243 334 00019`), { x: 60, y: y - 58, size: 9, font, color: BLACK });
    page2.drawText(cleanTextForPdf(`Montant : ${commissionPct}% du degrevement obtenu — exigible uniquement apres decision favorable`), { x: 60, y: y - 71, size: 9, font, color: BLACK });

    page2.drawText("[X]", { x: 60, y: y - 90, size: 10, font: fontBold, color: BRAND_BLUE });
    y = y - sepaBoxHeight - 10;
    page2.drawText(
      cleanTextForPdf(`J'autorise le prelevement SEPA de la commission (${commissionPct}%) sur l'IBAN ci-dessus apres notification du degrevement`),
      { x: 85, y: y + sepaBoxHeight - 90, size: 8, font, color: BLACK }
    );
  }

  return await pdfDoc.save();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Vérification de l'identité de l'appelant
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      );
    }

    const { dossierId } = await req.json();
    if (!dossierId) throw new Error('dossierId requis');

    console.log(`Génération du PDF mandat (v4.0 - Annexe 1 uniquement) pour: ${dossierId}`);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Vérifier l'identité de l'utilisateur via son JWT
    const supabaseUser = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 401 }
      );
    }

    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id, address, postal_code, city, tax_year, property_type, annexe_surfaces, status')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) throw new Error('Dossier non trouvé');

    // Vérifier que l'utilisateur est bien le propriétaire du dossier
    if (dossier.user_id !== user.id) {
      return new Response(
        JSON.stringify({ success: false, error: 'Forbidden' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 403 }
      );
    }

    const { data: ownerDetails, error: ownerError } = await supabase
      .from('owner_details')
      .select('civilite, prenom, nom, adresse_fiscale, date_naissance, numero_fiscal, mandate_signed_at, mandate_signature_ip, iban, sepa_mandate_accepted')
      .eq('dossier_id', dossierId)
      .single();

    if (ownerError || !ownerDetails) throw new Error('Propriétaire non trouvé');

    const pdfBytes = await generateMandatePDF(ownerDetails, dossier);
    console.log(`PDF généré: ${pdfBytes.length} octets (2 pages, mandat uniquement)`);

    const fileName = `mandat_${dossierId}_${Date.now()}.pdf`;
    const filePath = `mandates/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('property-documents')
      .upload(filePath, pdfBytes, { contentType: 'application/pdf', upsert: true });

    if (uploadError) throw new Error(`Erreur upload: ${uploadError.message}`);

    await supabase
      .from('dossiers_taxe_fonciere')
      .update({ mandate_pdf_path: filePath })
      .eq('id', dossierId);

    // Le mandat contient des données sensibles (numéro fiscal, IBAN masqué).
    // Ne jamais exposer d'URL publique : générer une URL signée courte (1h).
    const { data: urlData } = await supabase.storage
      .from('property-documents')
      .createSignedUrl(filePath, 60 * 60);

    return new Response(
      JSON.stringify({ success: true, filePath, signedUrl: urlData?.signedUrl ?? null, message: 'PDF du mandat (Annexe 1) généré avec succès' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    );

  } catch (error) {
    console.error('Erreur génération PDF:', error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
