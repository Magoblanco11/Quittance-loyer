import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@4.1.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SITE_NAME = "MaTaxeFoncière.fr";
const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";

const MANDATAIRE_INFO = {
  nom: "MaTaxeFoncière.fr",
  responsable: "Nicolas Trochoux",
  siret: "938 243 334 00019",
  siege: "71-73 avenue d'Italie, 75013 Paris",
  email: "contact@ma-taxe-fonciere.fr",
};

interface SendMandateRequest {
  dossierId: string;
}

function makeRequestId(): string {
  return crypto.randomUUID();
}

function errorResponse(status: number, code: string, message: string, requestId: string) {
  return new Response(
    JSON.stringify({ error: message, code, requestId }),
    { status, headers: { "Content-Type": "application/json", ...corsHeaders } }
  );
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const requestId = makeRequestId();
  console.log(`[send-mandate-email] [${requestId}] Start`);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error(`[send-mandate-email] [${requestId}] No auth header`);
      return errorResponse(401, "UNAUTHORIZED", "Unauthorized", requestId);
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.error(`[send-mandate-email] [${requestId}] RESEND_API_KEY not configured`);
      return errorResponse(500, "CONFIG_ERROR", "Configuration serveur manquante", requestId);
    }
    const resend = new Resend(resendApiKey);

    const { dossierId }: SendMandateRequest = await req.json();

    if (!dossierId) {
      return errorResponse(400, "MISSING_DOSSIER_ID", "dossierId manquant", requestId);
    }

    console.log(`[send-mandate-email] [${requestId}] dossierId=${dossierId}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Verify user identity
    const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      console.error(`[send-mandate-email] [${requestId}] Auth failed:`, authError?.message);
      return errorResponse(401, "AUTH_FAILED", "Unauthorized", requestId);
    }
    console.log(`[send-mandate-email] [${requestId}] User authenticated: ${user.id}`);

    // Fetch dossier
    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id, email, address, postal_code, city, tax_year, current_tax_amount, mandate_pdf_path')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      console.error(`[send-mandate-email] [${requestId}] Dossier not found:`, dossierError?.message);
      return errorResponse(404, "DOSSIER_NOT_FOUND", "Dossier non trouvé", requestId);
    }

    if (dossier.user_id !== user.id) {
      console.error(`[send-mandate-email] [${requestId}] Ownership mismatch`);
      return errorResponse(403, "FORBIDDEN", "Forbidden", requestId);
    }

    // Fetch owner details
    const { data: ownerDetails, error: ownerError } = await supabase
      .from('owner_details')
      .select('user_id, civilite, prenom, nom, mandate_signed_at')
      .eq('dossier_id', dossierId)
      .single();

    if (ownerError || !ownerDetails) {
      console.error(`[send-mandate-email] [${requestId}] Owner not found:`, ownerError?.message);
      return errorResponse(404, "OWNER_NOT_FOUND", "Détails propriétaire non trouvés", requestId);
    }

    if (!ownerDetails.mandate_signed_at) {
      console.error(`[send-mandate-email] [${requestId}] Mandate not signed`);
      return errorResponse(400, "MANDATE_NOT_SIGNED", "Le mandat n'a pas encore été signé", requestId);
    }

    console.log(`[send-mandate-email] [${requestId}] All data fetched, preparing email to ${dossier.email}`);

    const signedAt = new Date(ownerDetails.mandate_signed_at);
    const dateSignature = signedAt.toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'long', year: 'numeric'
    });

    const nomComplet = `${ownerDetails.civilite} ${ownerDetails.prenom || ''} ${ownerDetails.nom || ''}`.trim();
    const nowRef = new Date();
    const dateRef = `${nowRef.getFullYear()}${String(nowRef.getMonth()+1).padStart(2,'0')}${String(nowRef.getDate()).padStart(2,'0')}`;
    const cpRef = (dossier.postal_code || '').replace(/\s/g,'').toUpperCase();
    const reference = `MTF-${dateRef}${cpRef ? '-' + cpRef : ''}-${dossierId.slice(0, 6).toUpperCase()}`;

    const emailHtml = `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mandat de représentation signé</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
    <tr>
      <td style="background: linear-gradient(135deg, #0c4a8e 0%, #1e6fcf 100%); padding: 30px 40px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 600;">
          Mandat de représentation signé
        </h1>
        <p style="color: #e2e8f0; margin: 10px 0 0 0; font-size: 14px;">
          Référence : ${reference}
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding: 40px;">
        <p style="color: #333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Bonjour ${nomComplet},
        </p>
        <p style="color: #333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
          Nous vous confirmons la signature électronique de votre mandat de représentation 
          pour la contestation de votre taxe foncière.
        </p>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f8fafc; border-radius: 8px; margin: 25px 0;">
          <tr>
            <td style="padding: 25px;">
              <h3 style="color: #0c4a8e; margin: 0 0 15px 0; font-size: 16px;">📋 Récapitulatif</h3>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
                <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Bien concerné :</td><td style="padding: 8px 0; color: #333; font-size: 14px; font-weight: 500;">${dossier.address}</td></tr>
                <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Code postal / Ville :</td><td style="padding: 8px 0; color: #333; font-size: 14px; font-weight: 500;">${dossier.postal_code} ${dossier.city}</td></tr>
                <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Année d'imposition :</td><td style="padding: 8px 0; color: #333; font-size: 14px; font-weight: 500;">${dossier.tax_year}</td></tr>
                <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Taxe foncière actuelle :</td><td style="padding: 8px 0; color: #333; font-size: 14px; font-weight: 500;">${dossier.current_tax_amount?.toLocaleString('fr-FR')} €</td></tr>
                <tr><td style="padding: 8px 0; color: #666; font-size: 14px;">Date de signature :</td><td style="padding: 8px 0; color: #333; font-size: 14px; font-weight: 500;">${dateSignature}</td></tr>
              </table>
            </td>
          </tr>
        </table>
        <h3 style="color: #0c4a8e; margin: 25px 0 15px 0; font-size: 16px;">🚀 Prochaines étapes</h3>
        <ol style="color: #333; font-size: 14px; line-height: 1.8; margin: 0; padding-left: 20px;">
          <li>Notre équipe analyse votre dossier en détail</li>
          <li>Nous rédigeons la réclamation contentieuse</li>
          <li>La réclamation est envoyée à votre centre des impôts</li>
          <li>Nous suivons votre dossier jusqu'à la décision finale</li>
        </ol>
        <p style="color: #333; font-size: 16px; line-height: 1.6; margin: 25px 0;">
          Le PDF de votre mandat signé avec l'ensemble des clauses juridiques sera disponible 
          dans votre espace client. <strong>Conservez précieusement ce document.</strong>
        </p>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #fef3c7; border-left: 4px solid #f59e0b; border-radius: 4px; margin: 25px 0;">
          <tr>
            <td style="padding: 15px 20px;">
              <p style="color: #92400e; font-size: 14px; margin: 0;">
                <strong>💡 Rappel :</strong> Aucun frais ne vous sera facturé si nous n'obtenons pas 
                de dégrèvement. Notre rémunération (30% TTC) n'intervient qu'en cas de succès.
              </p>
            </td>
          </tr>
        </table>
        <p style="color: #333; font-size: 16px; line-height: 1.6; margin: 25px 0 0 0;">
          Cordialement,<br>
          <strong>L'équipe ${MANDATAIRE_INFO.nom}</strong>
        </p>
      </td>
    </tr>
    <tr>
      <td style="background-color: #f8fafc; padding: 25px 40px; border-top: 1px solid #e2e8f0;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
          <tr>
            <td style="text-align: center;">
              <p style="color: #64748b; font-size: 12px; margin: 0 0 10px 0;">${MANDATAIRE_INFO.nom} — ${MANDATAIRE_INFO.responsable}</p>
              <p style="color: #64748b; font-size: 12px; margin: 0 0 10px 0;">SIRET ${MANDATAIRE_INFO.siret} — ${MANDATAIRE_INFO.siege}</p>
              <p style="color: #64748b; font-size: 12px; margin: 0;">📧 ${MANDATAIRE_INFO.email}</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

    const subject = `Votre mandat de représentation signé — Réf. ${reference}`;

    console.log(`[send-mandate-email] [${requestId}] Calling Resend API...`);

    const { data: emailResult, error: resendError } = await resend.emails.send({
      to: dossier.email,
      subject,
      html: emailHtml,
      from: `${SITE_NAME} <${FROM_EMAIL}>`,
    });

    if (resendError) {
      console.error(`[send-mandate-email] [${requestId}] Resend REJECTED:`, JSON.stringify(resendError));

      // Log failure in audit
      await supabase.from('audit_log').insert({
        user_id: ownerDetails.user_id,
        email: dossier.email,
        action: 'MANDATE_EMAIL_FAILED',
        data: {
          dossier_id: dossierId,
          reference,
          requestId,
          resend_error: resendError.message || 'Unknown Resend error',
        }
      });

      return errorResponse(502, "RESEND_REJECTED", `Resend a rejeté l'email: ${resendError.message}`, requestId);
    }

    console.log(`[send-mandate-email] [${requestId}] ✅ Email sent, Resend ID: ${emailResult?.id}`);

    // Log success in audit
    await supabase.from('audit_log').insert({
      user_id: ownerDetails.user_id,
      email: dossier.email,
      action: 'MANDATE_EMAIL_SENT',
      data: {
        dossier_id: dossierId,
        reference,
        recipient: dossier.email,
        resend_id: emailResult?.id,
        requestId,
        pdf_path: dossier.mandate_pdf_path,
      }
    });

    return new Response(
      JSON.stringify({ success: true, recipient: dossier.email, reference, requestId }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error(`[send-mandate-email] [${requestId}] Unhandled error:`, error);
    return errorResponse(500, "INTERNAL_ERROR", error.message || "Erreur interne", requestId);
  }
};

Deno.serve(handler);
