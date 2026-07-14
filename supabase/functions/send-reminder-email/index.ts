import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { Resend } from "npm:resend@4.1.2";
import { signUnsubscribeToken } from "../_shared/unsubscribeToken.ts";

const SITE_NAME = "MaTaxeFoncière.fr";
const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";
const SITE_URL = "https://www.ma-taxe-fonciere.fr";
const LOGO_URL = `${SITE_URL}/logo.png`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { dossierId } = await req.json();

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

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

    const { data: dossier, error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id, email, current_tax_amount, annexe_surfaces, status')
      .eq('id', dossierId)
      .single();

    if (dossierError || !dossier) {
      throw new Error("Dossier not found");
    }

    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin && dossier.user_id !== user.id) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Ne pas renvoyer si déjà envoyé
    if (dossier.annexe_surfaces?.reminder_sent === true) {
      return new Response(
        JSON.stringify({ success: true, message: "Rappel déjà envoyé" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Ne pas envoyer si opt-out
    if (dossier.annexe_surfaces?.reminder_opt_out === true) {
      return new Response(
        JSON.stringify({ success: true, message: "Utilisateur désinscrit des rappels" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!dossier.annexe_surfaces?.rvl_result) {
      throw new Error("No RVL result available");
    }

    if (!dossier.email || !EMAIL_REGEX.test(dossier.email)) {
      throw new Error("Email du dossier invalide");
    }

    const rvlResult = dossier.annexe_surfaces.rvl_result;
    const currentTax = dossier.current_tax_amount;
    const estimatedTax = rvlResult.taxe_fonciere_estimee;
    const difference = currentTax - estimatedTax;
    const differencePercent = ((difference / currentTax) * 100).toFixed(1);

    // Seulement envoyer si économie potentielle
    if (difference <= 0) {
      return new Response(
        JSON.stringify({ success: true, message: "Pas d'économie potentielle, rappel non envoyé" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const mandateUrl = `${SITE_URL}/contestation/${dossierId}`;
    const unsubToken = await signUnsubscribeToken(dossierId, Deno.env.get("UNSUBSCRIBE_SECRET") ?? "");

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    const resend = new Resend(resendApiKey);

    const subject = `⏰ Votre économie de ${difference.toFixed(0)} € vous attend — signez votre mandat`;

    const html = `
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: hsl(216, 13%, 15%); max-width: 560px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">

    <img src="${LOGO_URL}" alt="${SITE_NAME}" width="48" height="48" style="display: block; margin: 0 auto 24px;" />

    <h1 style="color: hsl(216, 13%, 15%); font-size: 24px; font-weight: 700; text-align: center; margin: 0 0 8px;">
      Votre dossier vous attend
    </h1>
    <p style="color: hsl(216, 9%, 45%); font-size: 16px; text-align: center; margin: 0 0 32px; line-height: 1.5;">
      Vous avez simulé une économie potentielle sur votre taxe foncière.<br>
      Il ne manque plus que votre signature pour lancer la réclamation.
    </p>

    <!-- Récapitulatif simulation -->
    <div style="background: #FFF4ED; border: 2px solid #FDBA74; border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <h3 style="margin: 0 0 16px; color: #9A3412; font-size: 18px; font-weight: 600; text-align: center;">
        Récap de votre simulation
      </h3>
      <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
        <span style="color: hsl(216, 9%, 45%); font-size: 14px;">Taxe actuelle payée</span>
        <span style="font-weight: 600; font-size: 14px;">${currentTax.toFixed(2)} €</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 16px;">
        <span style="color: hsl(216, 9%, 45%); font-size: 14px;">Taxe estimée (RVL officiel)</span>
        <span style="font-weight: 600; font-size: 14px; color: hsl(220, 91%, 42%);">${estimatedTax.toFixed(2)} €</span>
      </div>
      <div style="border-top: 1px solid #FDBA74; padding-top: 12px; text-align: center;">
        <p style="margin: 0 0 4px; color: hsl(216, 9%, 45%); font-size: 13px;">Économie potentielle</p>
        <p style="margin: 0; font-size: 28px; font-weight: 700; color: #EA580C;">
          ${difference.toFixed(2)} €
        </p>
        <div style="margin-top: 8px; display: inline-block; padding: 4px 12px; background: #EA580C; color: white; border-radius: 12px; font-size: 14px; font-weight: 600;">
          soit ${differencePercent}% de votre taxe
        </div>
      </div>
    </div>

    <!-- CTA mandat -->
    <a href="${mandateUrl}"
       style="display: block; background-color: hsl(220, 91%, 42%); color: #ffffff; border-radius: 12px; font-size: 16px; font-weight: 600; text-decoration: none; text-align: center; padding: 16px 24px; margin-bottom: 24px;">
      Signer mon mandat et contester →
    </a>

    <!-- Next steps -->
    <div style="background: hsl(216, 50%, 97%); border-radius: 12px; padding: 20px; margin-bottom: 24px;">
      <h3 style="margin: 0 0 15px; color: hsl(216, 13%, 15%); font-size: 16px; font-weight: 600;">
        Ce qui se passe ensuite :
      </h3>
      <div style="margin-bottom: 12px; display: flex; align-items: flex-start; gap: 12px;">
        <div style="background: hsl(220, 91%, 42%); color: white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0;">1</div>
        <span style="color: hsl(216, 9%, 45%); font-size: 14px;">Vous signez la délégation de droits (2 minutes, en ligne)</span>
      </div>
      <div style="margin-bottom: 12px; display: flex; align-items: flex-start; gap: 12px;">
        <div style="background: hsl(220, 91%, 42%); color: white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0;">2</div>
        <span style="color: hsl(216, 9%, 45%); font-size: 14px;">Nous constituons le dossier de réclamation complet</span>
      </div>
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <div style="background: hsl(220, 91%, 42%); color: white; border-radius: 50%; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; flex-shrink: 0;">3</div>
        <span style="color: hsl(216, 9%, 45%); font-size: 14px;">Nous l'envoyons au Service des Impôts des Particuliers compétent</span>
      </div>
    </div>

    <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />

    <p style="color: hsl(216, 9%, 45%); font-size: 12px; text-align: center; margin: 0; line-height: 1.6;">
      Cet email a été envoyé à ${dossier.email}.<br>
      Nicolas Trochoux — ${SITE_NAME}<br>
      <a href="mailto:contact@ma-taxe-fonciere.fr" style="color: hsl(220, 91%, 42%);">contact@ma-taxe-fonciere.fr</a> ·
      <a href="${SITE_URL}" style="color: hsl(220, 91%, 42%);">www.ma-taxe-fonciere.fr</a><br>
      © ${new Date().getFullYear()} ${SITE_NAME} — Tous droits réservés.<br><br>
      <a href="${SITE_URL}/unsubscribe?token=${unsubToken}" style="color: hsl(216, 9%, 45%); font-size: 11px;">
        Ne plus recevoir ces rappels
      </a>
    </p>

  </body>
</html>`;

    const { data: emailResult, error: resendError } = await resend.emails.send({
      to: dossier.email,
      bcc: ["nicolas.trochoux@gmail.com"],
      subject,
      html,
      from: `${SITE_NAME} <${FROM_EMAIL}>`,
    });

    if (resendError) {
      console.error("❌ Resend API error:", JSON.stringify(resendError));
      throw new Error("Échec de l'envoi de l'email de rappel");
    }

    console.log("✅ Reminder email sent successfully, Resend ID:", emailResult?.id);

    // Marquer le rappel comme envoyé pour éviter les doublons
    const updatedAnnexe = {
      ...dossier.annexe_surfaces,
      reminder_sent: true,
      reminder_sent_at: new Date().toISOString(),
    };
    await supabase
      .from('dossiers_taxe_fonciere')
      .update({ annexe_surfaces: updatedAnnexe })
      .eq('id', dossierId);

    return new Response(
      JSON.stringify({ success: true, message: "Email de rappel envoyé" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("❌ Error in send-reminder-email function:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue lors de l'envoi de l'email de rappel" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
