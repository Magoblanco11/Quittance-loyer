import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.9";
import { buildVLCCalculationHTML } from "../_shared/buildVLCCalculationHTML.ts";
import { buildRVLCalculationHTML } from "../_shared/buildRVLCalculationHTML.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface EmailOverrides {
  to?: string;
  htmlBody?: string;
  additionalNote?: string;
}

interface SendReclamationRequest {
  dossierId: string;
  reclamationId?: string;
  overrides?: EmailOverrides;
}

// Calculer les années de réclamation selon l'ancienneté de propriété (Art. R*196-2 LPF)
function calculateReclamationYears(taxYear: number, anneeAcquisition: number | null): number[] {
  if (!anneeAcquisition) {
    // Par défaut, demander 2 années (N et N-1)
    return [taxYear, taxYear - 1];
  }

  const yearsOwned = taxYear - anneeAcquisition + 1;
  const yearsToRequest = Math.min(Math.max(yearsOwned, 1), 4);

  return Array.from({ length: yearsToRequest }, (_, i) => taxYear - i);
}

function extractDepartement(codePostal: string): string {
  if (!codePostal || codePostal.length < 2) return '';
  if (codePostal.startsWith('97')) return codePostal.substring(0, 3);
  if (codePostal.startsWith('20')) {
    const num = parseInt(codePostal.substring(0, 5));
    return num < 20200 ? '2A' : '2B';
  }
  return codePostal.substring(0, 2);
}

// Encode Uint8Array en base64 par chunks pour éviter le stack overflow sur gros fichiers
function uint8ToBase64(bytes: Uint8Array): string {
  const CHUNK = 8192;
  let binary = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

const MANDATAIRE = {
  nom: "MaTaxeFoncière.fr",
  responsable: "Nicolas Trochoux",
  siret: "938 243 334 00019",
  siege: "71-73 avenue d'Italie, 75013 Paris",
  email: "reclamations@ma-taxe-fonciere.fr",
};

async function resolvePostalCode(address: string, city: string): Promise<string> {
  if (!city) return '';
  try {
    const query = encodeURIComponent(`${address || ''} ${city}`.trim());
    const response = await fetch(
      `https://api-adresse.data.gouv.fr/search/?q=${query}&limit=1`
    );
    const data = await response.json();
    if (data.features && data.features.length > 0) {
      return data.features[0].properties.postcode || '';
    }
  } catch (e) {
    console.warn('[send] BAN API fallback failed:', e);
  }
  return '';
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const smtpUser = Deno.env.get("IONOS_SMTP_USER");
    const smtpPassword = Deno.env.get("IONOS_SMTP_PASSWORD");
    if (!smtpUser || !smtpPassword) {
      throw new Error("IONOS_SMTP credentials not configured");
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.ionos.fr",
      port: 587,
      secure: false,
      auth: { user: smtpUser, pass: smtpPassword },
    });

    const body = await req.json();
    const dossierId = body.dossierId;
    const reclamationId = body.reclamationId;
    const adminResend = body.adminResend === true;
    const overrides: EmailOverrides | undefined = body.overrides || undefined;

    // Input validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!dossierId || typeof dossierId !== 'string' || !uuidRegex.test(dossierId)) {
      return new Response(
        JSON.stringify({ error: "dossierId invalide" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }
    if (reclamationId && (typeof reclamationId !== 'string' || !uuidRegex.test(reclamationId))) {
      return new Response(
        JSON.stringify({ error: "reclamationId invalide" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Vérification de l'identité de l'appelant
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Vérifier l'identité de l'utilisateur via son JWT
    const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Récupérer les données du dossier
    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id, email, address, postal_code, city, tax_year, current_tax_amount, annexe_surfaces, mandate_pdf_path, property_type')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      return new Response(
        JSON.stringify({ error: "Dossier non trouvé" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Vérifier que l'utilisateur est propriétaire du dossier OU admin
    // Note: le client service role ne transmet pas de contexte JWT → has_role() retourne null.
    // On interroge user_roles directement (RLS bypassé par le service role).
    const { data: adminRoleData } = await supabase
      .from('user_roles')
      .select('id')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();
    const isAdmin = !!adminRoleData;
    if (dossier.user_id !== user.id && !isAdmin) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Récupérer la réclamation (avec statut pour idempotence)
    const { data: reclamationData, error: reclamationError } = await supabase
      .from('reclamations')
      .select('id, reference_interne, statut, ar24_id, date_envoi')
      .eq('dossier_id', dossierId)
      .single();

    let reclamation = reclamationData;

    // Auto-créer la réclamation si absente (flux admin: generate-complete-dossier ne crée pas de ligne reclamations)
    if (reclamationError || !reclamation) {
      console.log(`[send] No reclamation found for dossier ${dossierId} — auto-creating one`);
      const now = new Date();
      const dateRef = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
      const cpRef = (dossier.postal_code || '').replace(/\s/g, '').toUpperCase();
      const reference_interne = `MTF-${dateRef}${cpRef ? '-' + cpRef : ''}-${dossierId.slice(0, 6).toUpperCase()}`;

      const { data: newReclamation, error: insertError } = await supabase
        .from('reclamations')
        .insert({
          dossier_id: dossierId,
          reference_interne,
          statut: 'genere',
          mandate_pdf_path: dossier.mandate_pdf_path || null,
        })
        .select('id, reference_interne, statut, ar24_id, date_envoi')
        .single();

      if (insertError || !newReclamation) {
        console.error('[send] Failed to auto-create reclamation:', insertError);
        return new Response(
          JSON.stringify({ error: "Impossible de créer la réclamation automatiquement." }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      reclamation = newReclamation;
      console.log(`[send] Auto-created reclamation ${reclamation.id} with ref ${reclamation.reference_interne}`);
    }

    // ── Idempotence : refuser le double-envoi (sauf renvoi admin explicite) ──────
    if (reclamation.statut === 'envoye') {
      if (!isAdmin || !adminResend) {
        console.warn(`[send] Double-send attempt for reclamation ${reclamation.id} (already sent on ${reclamation.date_envoi})`);
        return new Response(
          JSON.stringify({
            already_sent: true,
            resend_id: reclamation.ar24_id,
            date_envoi: reclamation.date_envoi,
            reference: reclamation.reference_interne,
          }),
          { status: 409, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      console.log(`[send] Admin force-resend for reclamation ${reclamation.id} (bounce recovery, was sent on ${reclamation.date_envoi})`);
    }

    // Récupérer owner_details pour annee_acquisition
    const { data: ownerDetails } = await supabase
      .from('owner_details')
      .select('annee_acquisition, nom, prenom, civilite, numero_fiscal, numero_avis_taxe')
      .eq('dossier_id', dossierId)
      .single();

    // Extraire le département
    const annexeSurfacesRaw = dossier.annexe_surfaces || {};
    const formData = annexeSurfacesRaw.formData || {};
    let codePostal = formData.code_postal || dossier.postal_code || '';
    if (!codePostal && (dossier.address || dossier.city)) {
      codePostal = await resolvePostalCode(dossier.address, dossier.city);
      console.log(`[send] Postal code resolved via BAN API: ${codePostal}`);
    }
    const departement = extractDepartement(codePostal);

    // Calculer les années de réclamation
    const taxYear = formData.annee_imposition || dossier.tax_year || new Date().getFullYear();
    const reclamationYears = calculateReclamationYears(taxYear, ownerDetails?.annee_acquisition);
    const yearsOwned = ownerDetails?.annee_acquisition
      ? taxYear - ownerDetails.annee_acquisition + 1
      : 0;

    // Fallback sans email_sdif si colonne absente (migration pendante)
    let centreImpots: { id: string; email_reclamation: string | null; email_sdif?: string | null; nom: string } | null = null;
    {
      const { data, error } = await supabase
        .from('centres_impots')
        .select('id, email_reclamation, email_sdif, nom')
        .eq('departement', departement)
        .maybeSingle();
      if (!error) {
        centreImpots = data;
      } else {
        console.warn('[send] email_sdif select failed, retrying without it:', error.message);
        const { data: data2 } = await supabase
          .from('centres_impots')
          .select('id, email_reclamation, nom')
          .eq('departement', departement)
          .maybeSingle();
        centreImpots = data2 ? { ...data2, email_sdif: null } : null;
      }
    }

    // Email destinataire (fallback si pas de centre trouvé)
    const emailDestinataire = centreImpots?.email_reclamation;

    if (!emailDestinataire) {
      console.warn(`[send] No email found for département ${departement} — marking pending manual review`);

      await supabase
        .from('reclamations')
        .update({
          statut: 'en_cours',
          notes: `En attente: email du SIP département ${departement} non configuré`,
          updated_at: new Date().toISOString()
        })
        .eq('id', reclamation.id);

      // Audit du cas fallback (était silencieux auparavant)
      await supabase.from('audit_log').insert({
        user_id: user.id,
        email: dossier.email,
        action: 'RECLAMATION_PENDING_MANUAL',
        data: {
          dossier_id: dossierId,
          reclamation_id: reclamation.id,
          reference: reclamation.reference_interne,
          departement,
          reason: `Email du SIP département ${departement} non configuré`,
        },
        timestamp_utc: new Date().toISOString(),
      });

      return new Response(
        JSON.stringify({
          success: false,
          error: `Email du centre des impôts pour le département ${departement} non configuré — envoi annulé`,
          status: 'pending_manual_review'
        }),
        { status: 422, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Récupérer le package de réclamation (pour le tracking uniquement — plus de PDF requis)
    const { data: packageData } = await supabase
      .from('reclamation_packages')
      .select('id')
      .eq('dossier_id', dossierId)
      .single();

    // Préparer les pièces jointes (mandat + photos — le détail du calcul est dans le corps de l'email)
    const attachments: Array<{ filename: string; content: string }> = [];

    // Télécharger et attacher le mandat signé
    if (dossier.mandate_pdf_path) {
      try {
        console.log(`[send] Downloading mandate from: ${dossier.mandate_pdf_path}`);
        const { data: mandateFile, error: mandateError } = await supabase.storage
          .from('property-documents')
          .download(dossier.mandate_pdf_path);

        if (mandateFile && !mandateError) {
          const mandateBuffer = await mandateFile.arrayBuffer();
          const mandateBytes = new Uint8Array(mandateBuffer);
          const mandateBase64 = uint8ToBase64(mandateBytes);

          attachments.push({
            filename: `mandat-${reclamation.reference_interne}.pdf`,
            content: mandateBase64
          });
          console.log(`[send] Mandate attached: mandat-${reclamation.reference_interne}.pdf (${mandateBytes.length} bytes)`);
        } else {
          console.warn('[send] Failed to download mandate:', mandateError);
        }
      } catch (mandateDownloadError) {
        console.error('[send] Error downloading mandate for attachment:', mandateDownloadError);
      }
    }

    // Générer signed URLs (1 an) pour photos + docs — inline dans HTML + liens téléchargeables
    const { data: photoRows } = await supabase
      .from('property_documents')
      .select('file_path, file_name, document_type')
      .eq('property_id', dossierId)
      .in('document_type', ['property_photo', 'photo', 'streetview', 'satellite', 'document_pdf'])
      .limit(10);

    const photoSignedUrls: Array<{ url: string; label: string; filename: string; isPdf: boolean }> = [];
    for (const photo of photoRows ?? []) {
      const { data: signed } = await supabase.storage
        .from('property-documents')
        .createSignedUrl(photo.file_path, 365 * 24 * 60 * 60);
      if (signed?.signedUrl) {
        const isPdf = photo.document_type === 'document_pdf'
          || (photo.file_name?.toLowerCase().endsWith('.pdf') ?? false);
        const label = isPdf ? (photo.file_name || 'Document PDF')
          : photo.document_type === 'streetview' ? 'Vue Street View'
          : photo.document_type === 'satellite' ? 'Vue satellite'
          : 'Photo du bien';
        const ext = photo.file_name?.split('.').pop() || (isPdf ? 'pdf' : 'jpg');
        const typeLabel = isPdf ? 'document'
          : photo.document_type === 'streetview' ? 'streetview'
          : photo.document_type === 'satellite' ? 'satellite'
          : 'photo';
        const idx = photoSignedUrls.filter(p => p.isPdf === isPdf).length + 1;
        photoSignedUrls.push({ url: signed.signedUrl, label, filename: `${typeLabel}-${idx}.${ext}`, isPdf });
      }
    }
    const photosCount = photoSignedUrls.filter(p => !p.isPdf).length;
    const docPdfCount = photoSignedUrls.filter(p => p.isPdf).length;
    console.log(`[send] ${photosCount} photo(s) + ${docPdfCount} doc(s) — signed URLs générées`);

    // Préparer l'email
    const annexeSurfaces = dossier.annexe_surfaces || {};
    // Locaux professionnels/commerciaux (Art. 1518 A bis CGI) → méthode RVL
    // property_type est la source de vérité — les deux formulaires stockent leur résultat dans rvl_result
    const isRVLDossier = dossier.property_type === 'commercial' || dossier.property_type === 'bureau';
    const vlcResult = annexeSurfaces.rvl_result || annexeSurfaces.vlc_result || {};
    const savedFormData = annexeSurfaces.formData;
    const taxeActuelle = dossier.current_tax_amount || 0;
    const taxeEstimee = vlcResult.taxe_fonciere_estimee || vlcResult.tf_estimee || 0;
    const ecartAnnuel = taxeActuelle - taxeEstimee;
    const desgrevementTotal = ecartAnnuel * reclamationYears.length;

    // Génération du détail du calcul en HTML — VLC 1970 (habitation) ou RVL (professionnel)
    const calcDetailHTML = isRVLDossier
      ? buildRVLCalculationHTML(vlcResult, savedFormData)
      : buildVLCCalculationHTML(vlcResult, savedFormData);

    // Texte des années dynamiques
    const yearsText = reclamationYears.join(', ');
    const retroYears = reclamationYears.slice(1);
    const retroText = retroYears.length > 0
      ? retroYears.join(' et ')
      : 'non applicable (première année de propriété)';

    const ownerName = ownerDetails
      ? `${ownerDetails.civilite || ''} ${ownerDetails.prenom || ''} ${ownerDetails.nom || ''}`.trim()
      : 'Propriétaire';

    const emailSubject = `Réclamation contentieuse TF ${taxYear} - ${ownerName} - ${dossier.address || ''}`;

    const emailBody = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
</head>
<body style="font-family:Arial,sans-serif;line-height:1.6;color:#333;margin:0;padding:0;">
  <div style="background:#0a4bcd;color:white;padding:20px;text-align:center;">
    <h1 style="margin:0 0 8px;font-size:22px;">Réclamation Contentieuse - Taxe Foncière</h1>
    <p style="margin:0;font-size:14px;">Article R*190-1 du Livre des Procédures Fiscales</p>
  </div>

  <div style="padding:20px;">
    <p>Madame, Monsieur,</p>

    <p>Nous avons l'honneur de vous transmettre, en qualité de mandataire dûment habilité,
    une réclamation contentieuse pour le compte de :</p>

    <div style="background:#f8f9fa;border-left:4px solid #0a4bcd;padding:15px;margin:20px 0;">
      <strong>Propriétaire :</strong> ${ownerName}<br>
      ${ownerDetails?.numero_fiscal ? `<strong>Numéro fiscal :</strong> ${ownerDetails.numero_fiscal}<br>` : ''}
      ${ownerDetails?.numero_avis_taxe ? `<strong>N° avis taxe foncière :</strong> ${ownerDetails.numero_avis_taxe}<br>` : ''}
      <strong>Adresse du bien :</strong> ${formData.adresse || dossier.address || ''}, ${dossier.postal_code || ''} ${dossier.city || ''}<br>
      <strong>Référence dossier :</strong> ${reclamation.reference_interne}
    </div>

    <div style="background:#e6f4ea;border-left:4px solid #34a853;padding:15px;margin:20px 0;">
      <strong>Années de réclamation demandées :</strong> ${yearsText} (${reclamationYears.length} année${reclamationYears.length > 1 ? 's' : ''})<br>
      ${ownerDetails?.annee_acquisition
        ? `<em>Propriétaire depuis ${ownerDetails.annee_acquisition} (${yearsOwned} an${yearsOwned > 1 ? 's' : ''} de détention)</em><br>`
        : ''}
      <strong>Base légale :</strong> Art. R*196-2 LPF (maximum 4 années)
    </div>

    <h3 style="font-size:16px;">Résumé de la demande</h3>
    <ul>
      <li>Taxe foncière actuelle : ${taxeActuelle.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an</li>
      <li>Taxe foncière estimée après révision : ${taxeEstimee.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an</li>
      <li>Dégrèvement annuel estimé : <strong>${ecartAnnuel.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an</strong></li>
      <li>Dégrèvement total demandé (${reclamationYears.length} année${reclamationYears.length > 1 ? 's' : ''}) : <strong>${desgrevementTotal.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}</strong></li>
    </ul>

    ${calcDetailHTML ? `<h3 style="color:#0a4bcd;border-bottom:2px solid #0a4bcd;padding-bottom:6px;margin-top:24px;">Détail du calcul VLC 1970 (Art. 324 A-N CGI)</h3>
    ${calcDetailHTML}` : ''}

    <h3 style="font-size:16px;">Demande formelle</h3>
    <ol>
      <li>La révision de la VLC conformément aux Art. 324 O à 324 R du CGI</li>
      <li>Le dégrèvement pour l'année ${taxYear}</li>
      <li>${retroYears.length > 0 ? `La rectification rétroactive pour ${retroText}` : 'Aucune rectification rétroactive (1ère année de propriété)'} (Art. R*196-2 LPF)</li>
    </ol>

    <div style="background:#fff8e1;border-left:4px solid #f59e0b;padding:15px;margin:20px 0;">
      <strong>📬 Demande de notification de décision</strong><br>
      Nous vous remercions de bien vouloir adresser toute décision de dégrèvement ou correspondance relative à ce dossier
      directement à l'adresse : <strong>reclamations@ma-taxe-fonciere.fr</strong>, en mentionnant la référence
      <strong>${reclamation.reference_interne}</strong>.<br>
      Cette communication nous permettra de traiter promptement la suite du dossier dans l'intérêt de notre mandant.
    </div>

    <p>Vous trouverez ci-joint :</p>
    <ol>
      ${attachments.map(a => `<li>${a.filename}</li>`).join('\n      ')}
    </ol>

    ${photoSignedUrls.length > 0 ? `
    <h3 style="font-size:15px;color:#0a4bcd;border-bottom:2px solid #0a4bcd;padding-bottom:6px;margin-top:24px;">
      Photos et documents justificatifs du bien (${photoSignedUrls.length})
    </h3>
    <p style="font-size:12px;color:#666;margin-bottom:12px;"><em>Si les images n'apparaissent pas, cliquez sur chaque lien pour les télécharger.</em></p>
    <table style="width:100%;border-collapse:collapse;">
      ${photoSignedUrls.map(p => p.isPdf
        ? `<tr><td style="padding:8px 0;"><a href="${p.url}" style="color:#0a4bcd;font-size:13px;">📄 ${p.label}</a></td></tr>`
        : `<tr><td style="padding:10px 0;"><img src="${p.url}" alt="${p.label}" style="max-width:560px;width:100%;border:1px solid #dce3ef;" /><br><small style="color:#555;">${p.label} — <a href="${p.url}" style="color:#0a4bcd;">Télécharger</a></small></td></tr>`
      ).join('')}
    </table>` : ''}

    <p>Nous restons à votre disposition pour tout complément d'information.</p>

    <p>Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.</p>

    <p>
      <strong>${MANDATAIRE.nom}</strong><br>
      ${MANDATAIRE.responsable}<br>
      SIRET : ${MANDATAIRE.siret}<br>
      ${MANDATAIRE.siege}<br>
      📧 ${MANDATAIRE.email}
    </p>
  </div>

  <div style="background:#f1f1f1;padding:15px;text-align:center;font-size:12px;color:#666;">
    <p style="margin:0 0 4px;">Email envoyé par ${MANDATAIRE.nom} | Référence : ${reclamation.reference_interne}</p>
    <p style="margin:0;">Pour toute correspondance, merci de citer la référence ci-dessus.</p>
  </div>
</body>
</html>
`;

    // Version texte brut pour les clients email sans HTML
    const emailTextBody = `
RÉCLAMATION CONTENTIEUSE - TAXE FONCIÈRE
Article R*190-1 du Livre des Procédures Fiscales

Madame, Monsieur,

Nous avons l'honneur de vous transmettre, en qualité de mandataire dûment habilité, une réclamation contentieuse pour le compte de :

PROPRIÉTAIRE : ${ownerName}
${ownerDetails?.numero_fiscal ? `NUMÉRO FISCAL : ${ownerDetails.numero_fiscal}` : ''}
${ownerDetails?.numero_avis_taxe ? `N° AVIS TAXE FONCIÈRE : ${ownerDetails.numero_avis_taxe}` : ''}
ADRESSE DU BIEN : ${formData.adresse || dossier.address || ''}, ${dossier.postal_code || ''} ${dossier.city || ''}
RÉFÉRENCE DOSSIER : ${reclamation.reference_interne}

ANNÉES DE RÉCLAMATION DEMANDÉES : ${yearsText} (${reclamationYears.length} année${reclamationYears.length > 1 ? 's' : ''})
${ownerDetails?.annee_acquisition ? `Propriétaire depuis ${ownerDetails.annee_acquisition} (${yearsOwned} an${yearsOwned > 1 ? 's' : ''} de détention)` : ''}
Base légale : Art. R*196-2 LPF (maximum 4 années)

RÉSUMÉ DE LA DEMANDE :
- Taxe foncière actuelle : ${taxeActuelle.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an
- Taxe foncière estimée après révision : ${taxeEstimee.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an
- Dégrèvement annuel estimé : ${ecartAnnuel.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an
- Dégrèvement total demandé (${reclamationYears.length} année${reclamationYears.length > 1 ? 's' : ''}) : ${desgrevementTotal.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}

DÉTAIL DU CALCUL VLC 1970 (Art. 324 A-N CGI) :
${vlcResult.surface_principale?.total != null ? `- Surface principale pondérée : ${Number(vlcResult.surface_principale.total).toFixed(2)} m²` : ''}
${vlcResult.surface_dependances?.total != null && vlcResult.surface_dependances.total > 0 ? `- Dépendances incorporées : ${Number(vlcResult.surface_dependances.total).toFixed(2)} m²` : ''}
${vlcResult.equivalences_superficielles?.total != null && vlcResult.equivalences_superficielles.total > 0 ? `- Équivalences superficielles : +${Number(vlcResult.equivalences_superficielles.total).toFixed(2)} m²` : ''}
${vlcResult.correctif_ensemble?.total != null ? `- Correctif d'ensemble : ${vlcResult.correctif_ensemble.total >= 1 ? '+' : ''}${((vlcResult.correctif_ensemble.total - 1) * 100).toFixed(0)}%` : ''}
${vlcResult.vlc_1970 != null ? `- VLC 1970 : ${Number(vlcResult.vlc_1970).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })} (catégorie ${vlcResult.categorie?.numero || '?'}, tarif ${Number(vlcResult.tarif_m2 || 0).toFixed(2)} €/m²)` : ''}
${vlcResult.vlc_actualisee != null ? `- VLC actualisée : ${Number(vlcResult.vlc_actualisee).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}` : ''}
${vlcResult.base_imposable != null ? `- Base imposable (50%) : ${Number(vlcResult.base_imposable).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}` : ''}
${vlcResult.taxe_fonciere_estimee != null ? `- Taxe foncière estimée : ${Number(vlcResult.taxe_fonciere_estimee).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}/an` : ''}

DEMANDE FORMELLE :
1. La révision de la VLC conformément aux Art. 324 O à 324 R du CGI
2. Le dégrèvement pour l'année ${taxYear}
3. ${retroYears.length > 0 ? `La rectification rétroactive pour ${retroText}` : 'Aucune rectification rétroactive (1ère année de propriété)'} (Art. R*196-2 LPF)

DEMANDE DE NOTIFICATION DE DÉCISION :
Nous vous remercions de bien vouloir adresser toute décision de dégrèvement ou correspondance relative
à ce dossier directement à : reclamations@ma-taxe-fonciere.fr, en mentionnant la référence ${reclamation.reference_interne}.
Cette communication nous permettra de traiter promptement la suite du dossier dans l'intérêt de notre mandant.

Vous trouverez ci-joint :
${attachments.map((a, i) => `${i + 1}. ${a.filename}`).join('\n')}
${photoSignedUrls.length > 0 ? `\nPHOTOS ET DOCUMENTS JUSTIFICATIFS :\n${photoSignedUrls.map((p, i) => `${i + 1}. ${p.label} : ${p.url}`).join('\n')}` : ''}

Nous restons à votre disposition pour tout complément d'information.

Veuillez agréer, Madame, Monsieur, l'expression de nos salutations distinguées.

${MANDATAIRE.nom}
${MANDATAIRE.responsable}
SIRET : ${MANDATAIRE.siret}
${MANDATAIRE.siege}
Email : ${MANDATAIRE.email}

---
Email envoyé par ${MANDATAIRE.nom} | Référence : ${reclamation.reference_interne}
Pour toute correspondance, merci de citer la référence ci-dessus.
`;

    // Envoyer l'email via IONOS SMTP (SIP + SDIF si disponible)
    const emailSdif = centreImpots?.email_sdif || null;
    const allDestinataires = [emailDestinataire, emailSdif].filter(Boolean).join(', ');

    // Appliquer les overrides admin si présents
    const finalTo = overrides?.to || allDestinataires;
    let finalHtmlBody: string;
    if (overrides?.htmlBody) {
      finalHtmlBody = overrides.htmlBody;
    } else if (overrides?.additionalNote) {
      finalHtmlBody = emailBody.replace('</body>', `<div style="background:#fff3cd;border-left:4px solid #ffc107;padding:15px;margin:20px 0"><p><strong>Note :</strong> ${overrides.additionalNote}</p></div></body>`);
    } else {
      finalHtmlBody = emailBody;
    }

    if (overrides && Object.keys(overrides).length > 0) {
      console.log(`[send] Manual overrides applied: ${JSON.stringify(Object.keys(overrides))}`);
    }

    console.log(`[send] Sending email with ${attachments.length} attachment(s) (centre: ${centreImpots?.nom || departement})`);
    console.log(`[send] Years requested: ${yearsText}`);

    let emailMessageId: string | undefined;
    try {
      const info = await transporter.sendMail({
        from: `"MaTaxeFoncière.fr" <${smtpUser}>`,
        replyTo: smtpUser,
        to: finalTo,
        bcc: 'nicolas.trochoux@gmail.com',
        subject: emailSubject,
        html: finalHtmlBody,
        text: emailTextBody,
        attachments: attachments.map(a => ({
          filename: a.filename,
          content: a.content,
          encoding: 'base64',
        })),
      });
      emailMessageId = info.messageId;
      console.log("[send] ✅ Email de réclamation envoyé via IONOS SMTP, messageId:", emailMessageId);
    } catch (smtpError: any) {
      console.error("[send] ❌ IONOS SMTP error:", smtpError.message);

      const now = new Date().toISOString();

      await supabase
        .from('reclamations')
        .update({
          statut: 'echec_envoi',
          notes: JSON.stringify({
            echec_at: now,
            smtp_error: smtpError.message || 'Unknown SMTP error',
            destinataire_tente: emailDestinataire,
          }),
          updated_at: now,
        })
        .eq('id', reclamation.id);

      if (packageData?.id) {
        await supabase
          .from('reclamation_packages')
          .update({
            send_error: smtpError.message || 'Unknown SMTP error',
            updated_at: now,
          })
          .eq('id', packageData.id);
      }

      await supabase.from('audit_log').insert({
        user_id: user.id,
        email: dossier.email,
        action: 'RECLAMATION_SEND_FAILED',
        data: {
          dossier_id: dossierId,
          reclamation_id: reclamation.id,
          reference: reclamation.reference_interne,
          destinataire_tente: emailDestinataire,
          smtp_error: smtpError.message || 'Unknown SMTP error',
        },
        timestamp_utc: now,
      });

      return new Response(
        JSON.stringify({
          error: "Échec de l'envoi de l'email de réclamation",
          smtp_error: smtpError.message,
          reference: reclamation.reference_interne,
        }),
        { status: 502, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // ── Mise à jour atomique : reclamations + reclamation_packages ────────────
    const now = new Date();

    // reclamations : statut + snapshot légal (ar24_id = Resend ID, notes = JSON snapshot)
    await supabase
      .from('reclamations')
      .update({
        statut: 'envoye',
        mode_envoi: 'email',
        date_envoi: now.toISOString(),
        email_destinataire: allDestinataires,
        centre_impots_id: centreImpots?.id,
        ar24_id: emailMessageId || null,
        prochaine_relance_at: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString(),
        relance_count: 0,
        relances_en_pause: false,
        notes: JSON.stringify({
          resend_id: emailMessageId,
          email_subject: emailSubject,
          pieces_jointes_count: attachments.length,
          photos_count: photosCount,
          sent_by: user.id,
          centre_nom: centreImpots?.nom,
          ecart_annuel: ecartAnnuel,
          degrevement_total: desgrevementTotal,
          annees: reclamationYears,
        }),
        updated_at: now.toISOString(),
      })
      .eq('id', reclamation.id);

    // reclamation_packages : sent_at + sent_by + nombre_photos (atomique, ne dépend plus du client)
    if (packageData?.id) {
      await supabase
        .from('reclamation_packages')
        .update({
          sent_at: now.toISOString(),
          sent_by: user.id,
          nombre_photos: photosCount,
          send_error: null,
          updated_at: now.toISOString(),
        })
        .eq('id', packageData.id);
    }

    // Synchroniser le statut du dossier parent
    await supabase
      .from('dossiers_taxe_fonciere')
      .update({ status: 'sent' })
      .eq('id', dossierId);

    // ── Audit de succès ───────────────────────────────────────────────────────
    await supabase.from('audit_log').insert({
      user_id: user.id,
      email: dossier.email,
      action: 'RECLAMATION_SENT',
      data: {
        dossier_id: dossierId,
        reclamation_id: reclamation.id,
        reference: reclamation.reference_interne,
        mode: 'email',
        destinataire: allDestinataires,
        centre_impots_id: centreImpots?.id,
        centre_nom: centreImpots?.nom,
        resend_id: emailMessageId,
        pieces_jointes_count: attachments.length,
        photos_count: photosCount,
        annees_reclamees: reclamationYears,
        ...(overrides && Object.keys(overrides).length > 0 && {
          manual_overrides: {
            fields_overridden: Object.keys(overrides),
            to_overridden: !!overrides.to,
            body_overridden: !!overrides.htmlBody,
            note_added: !!overrides.additionalNote,
          }
        }),
      },
      timestamp_utc: now.toISOString(),
    });

    return new Response(
      JSON.stringify({
        success: true,
        emailId: emailMessageId,
        destinataire: emailDestinataire,
        reference: reclamation.reference_interne
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("[send] Unhandled error:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue lors de l'envoi." }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
