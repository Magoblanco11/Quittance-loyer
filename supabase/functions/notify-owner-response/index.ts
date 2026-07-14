import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface NotifyRequest {
  ownerEmail: string;
  classification: string;
  summary: string;
  amount?: number;
  missingDocuments?: string[];
  dossierId: string;
  referenceInterne: string;
}

function getSubjectByClassification(classification: string, ref: string): string {
  switch (classification) {
    case "acceptation_totale":
      return `🎉 Bonne nouvelle ! Votre réclamation ${ref} a été acceptée`;
    case "acceptation_partielle":
      return `✅ Réponse reçue - Dégrèvement partiel accordé (${ref})`;
    case "rejet":
      return `📋 Réponse des impôts - Réclamation ${ref}`;
    case "demande_pieces":
      return `📎 Documents complémentaires demandés - ${ref}`;
    default:
      return `📬 Mise à jour de votre dossier ${ref}`;
  }
}

function buildEmailHtml(data: NotifyRequest): string {
  const { classification, summary, amount, missingDocuments, referenceInterne, dossierId } = data;
  const SITE_URL = "https://www.ma-taxe-fonciere.fr";
  const LOGO_URL = `${SITE_URL}/logo.png`;

  let statusColor = "hsl(220, 91%, 42%)";
  let statusLabel = "Mise à jour";
  let actionSection = "";

  switch (classification) {
    case "acceptation_totale":
      statusColor = "hsl(142, 71%, 45%)";
      statusLabel = "Acceptation totale";
      actionSection = `
        <div style="background: #F0FDF4; border-left: 4px solid hsl(142, 71%, 45%); padding: 15px; border-radius: 12px; margin: 20px 0;">
          <strong>🎉 Excellent ! Votre réclamation a été acceptée intégralement.</strong><br>
          ${amount ? `<p style="font-size: 24px; font-weight: bold; color: hsl(142, 71%, 45%);">Dégrèvement accordé : ${amount.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</p>` : ""}
          <p>L'administration fiscale va procéder au remboursement. Vous recevrez un avis de dégrèvement par courrier.</p>
        </div>`;
      break;
    case "acceptation_partielle":
      statusColor = "#f59e0b";
      statusLabel = "Acceptation partielle";
      actionSection = `
        <div style="background: #fffbeb; border-left: 4px solid #f59e0b; padding: 15px; border-radius: 12px; margin: 20px 0;">
          <strong>✅ Un dégrèvement partiel a été accordé.</strong><br>
          ${amount ? `<p style="font-size: 24px; font-weight: bold; color: #f59e0b;">Montant accordé : ${amount.toLocaleString("fr-FR", { style: "currency", currency: "EUR" })}</p>` : ""}
          <p>Notre équipe analyse si un recours complémentaire est pertinent.</p>
        </div>`;
      break;
    case "rejet":
      statusColor = "#ef4444";
      statusLabel = "Réclamation refusée";
      actionSection = `
        <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 15px; border-radius: 12px; margin: 20px 0;">
          <strong>📋 Votre réclamation n'a pas été acceptée.</strong><br>
          <p>Ne vous inquiétez pas, plusieurs options s'offrent à vous :</p>
          <ul>
            <li>Recours hiérarchique auprès du directeur départemental</li>
            <li>Saisine du Médiateur des finances publiques</li>
            <li>Recours devant le tribunal administratif (dans les 2 mois)</li>
          </ul>
          <p>Notre équipe vous contactera pour discuter des prochaines étapes.</p>
        </div>`;
      break;
    case "demande_pieces":
      statusColor = "#8b5cf6";
      statusLabel = "Documents demandés";
      actionSection = `
        <div style="background: #f5f3ff; border-left: 4px solid #8b5cf6; padding: 15px; border-radius: 12px; margin: 20px 0;">
          <strong>📎 L'administration demande des pièces complémentaires :</strong><br>
          ${
            missingDocuments && missingDocuments.length > 0
              ? `<ul>${missingDocuments.map((d) => `<li>${d}</li>`).join("")}</ul>`
              : "<p>Veuillez consulter le détail dans le courrier reçu.</p>"
          }
          <p><strong>Action requise :</strong> Veuillez nous transmettre ces documents au plus vite pour ne pas retarder le traitement.</p>
        </div>`;
      break;
  }

  return `
<!DOCTYPE html>
<html lang="fr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: hsl(216, 13%, 15%); max-width: 560px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">
  
  <img src="${LOGO_URL}" alt="MaTaxeFoncière.fr" width="48" height="48" style="display: block; margin: 0 auto 24px;" />
  
  <h1 style="color: hsl(216, 13%, 15%); font-size: 24px; font-weight: 700; text-align: center; margin: 0 0 8px;">
    Suivi de votre réclamation 📬
  </h1>
  <p style="color: hsl(216, 9%, 45%); font-size: 16px; text-align: center; margin: 0 0 32px; line-height: 1.5;">
    Nous avons reçu une réponse de l'administration fiscale.
  </p>

  <div style="display: inline-block; background: ${statusColor}; color: white; padding: 5px 15px; border-radius: 12px; font-weight: bold; margin-bottom: 15px;">
    ${statusLabel}
  </div>
  
  <p>Bonjour,</p>
  <p>Nous avons reçu une réponse concernant votre dossier <strong>${referenceInterne}</strong>.</p>
  
  <div style="background: hsl(216, 50%, 97%); border: 1px solid hsl(216, 50%, 90%); padding: 15px; border-radius: 12px; margin: 15px 0;">
    <strong>Résumé :</strong>
    <p>${summary}</p>
  </div>

  ${actionSection}

  <p>Vous pouvez suivre l'avancement de votre dossier en ligne.</p>
  
  <p>Cordialement,<br><strong>L'équipe MaTaxeFoncière.fr</strong></p>

  <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />

  <p style="color: hsl(216, 9%, 45%); font-size: 12px; text-align: center; margin: 0; line-height: 1.6;">
    Référence : ${referenceInterne} | Dossier : ${dossierId?.slice(0, 8).toUpperCase()}<br>
    Nicolas Trochoux — MaTaxeFoncière.fr<br>
    <a href="mailto:contact@ma-taxe-fonciere.fr" style="color: hsl(220, 91%, 42%);">contact@ma-taxe-fonciere.fr</a> · 
    <a href="${SITE_URL}" style="color: hsl(220, 91%, 42%);">www.ma-taxe-fonciere.fr</a><br>
    © ${new Date().getFullYear()} MaTaxeFoncière.fr — Tous droits réservés.
  </p>
</body>
</html>`;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Verify this is called by an authenticated admin or service role
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(
        JSON.stringify({ error: "Authentication required" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const token = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await supabase.auth.getClaims(token);
    
    // Allow service_role (internal calls from process-tax-response) or admin users
    const isServiceRole = claimsData?.claims?.role === "service_role";
    
    if (claimsError && !isServiceRole) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!isServiceRole) {
      // Check if user is admin
      const userId = claimsData?.claims?.sub;
      if (!userId) {
        return new Response(
          JSON.stringify({ error: "Unauthorized" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: userId,
        _role: "admin",
      });
      if (!isAdmin) {
        return new Response(
          JSON.stringify({ error: "Admin access required" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    const resend = new Resend(RESEND_API_KEY);
    const data: NotifyRequest = await req.json();

    const subject = getSubjectByClassification(data.classification, data.referenceInterne);
    const html = buildEmailHtml(data);

    const { error: sendError } = await resend.emails.send({
      from: "MaTaxeFoncière <noreply@ma-taxe-fonciere.fr>",
      to: [data.ownerEmail],
      subject,
      html,
    });

    if (sendError) {
      console.error("[notify-owner-response] Send error:", sendError);
      throw sendError;
    }

    console.log(`[notify-owner-response] Email sent to ${data.ownerEmail} (${data.classification})`);

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[notify-owner-response] Error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
