import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { Resend } from "npm:resend@4.1.2";

const SITE_NAME = "MaTaxeFoncière.fr";
const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";
const SITE_URL = "https://www.ma-taxe-fonciere.fr";
const LOGO_URL = `${SITE_URL}/logo.png`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface VerificationEmailRequest {
  dossierId: string;
  email: string;
}

// Regex de validation email côté serveur
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Vérification de l'identité de l'appelant
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { dossierId, email }: VerificationEmailRequest = await req.json();

    // Valider le format de l'email
    if (!email || !EMAIL_REGEX.test(email)) {
      return new Response(
        JSON.stringify({ error: "Format d'email invalide" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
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

    // Vérifier que l'utilisateur est bien le propriétaire du dossier
    const { data: dossier, error: dossierCheckError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, user_id')
      .eq('id', dossierId)
      .single();
    if (dossierCheckError || !dossier || dossier.user_id !== user.id) {
      return new Response(
        JSON.stringify({ error: "Forbidden" }),
        { status: 403, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Generate verification token
    const verificationToken = crypto.randomUUID();
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 24); // Token valid for 24 hours

    // Update dossier with verification token
    const { error: updateError } = await supabase
      .from('dossiers_taxe_fonciere')
      .update({
        verification_token: verificationToken,
        verification_token_expires_at: expiresAt.toISOString(),
      })
      .eq('id', dossierId);

    if (updateError) {
      console.error("❌ Error updating dossier with token:", updateError);
      throw updateError;
    }
    
    console.log("✅ Token saved successfully:", verificationToken);

    // Create verification link
    const verificationUrl = `https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/verify-email?token=${verificationToken}`;

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      throw new Error("RESEND_API_KEY not configured");
    }
    const resend = new Resend(resendApiKey);

    const emailHtml = `
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: hsl(216, 13%, 15%); max-width: 560px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">
    
    <img src="${LOGO_URL}" alt="${SITE_NAME}" width="48" height="48" style="display: block; margin: 0 auto 24px;" />
    
    <h1 style="color: hsl(216, 13%, 15%); font-size: 24px; font-weight: 700; text-align: center; margin: 0 0 8px;">
      Validation de votre email ✉️
    </h1>
    <p style="color: hsl(216, 9%, 45%); font-size: 16px; text-align: center; margin: 0 0 32px; line-height: 1.5;">
      Merci d'avoir soumis votre demande d'audit de taxe foncière. Cliquez ci-dessous pour valider votre adresse email.
    </p>
    
    <a href="${verificationUrl}" 
       style="display: block; background-color: hsl(220, 91%, 42%); color: #ffffff; border-radius: 12px; font-size: 16px; font-weight: 600; text-decoration: none; text-align: center; padding: 14px 24px; width: 100%; box-sizing: border-box;">
      Valider mon email
    </a>
    
    <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />
    
    <p style="color: hsl(216, 9%, 45%); font-size: 14px; text-align: center; margin: 0 0 8px;">
      Ce lien de validation expirera dans 24 heures.
    </p>
    <p style="color: hsl(216, 9%, 45%); font-size: 14px; text-align: center; margin: 0 0 24px;">
      Si vous n'avez pas fait cette demande, vous pouvez ignorer cet email en toute sécurité.
    </p>

    <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />
    
    <p style="color: hsl(216, 9%, 45%); font-size: 12px; text-align: center; margin: 0; line-height: 1.6;">
      Cet email a été envoyé à ${email}.<br>
      Nicolas Trochoux — ${SITE_NAME}<br>
      <a href="mailto:contact@ma-taxe-fonciere.fr" style="color: hsl(220, 91%, 42%);">contact@ma-taxe-fonciere.fr</a> · 
      <a href="${SITE_URL}" style="color: hsl(220, 91%, 42%);">www.ma-taxe-fonciere.fr</a><br>
      © ${new Date().getFullYear()} ${SITE_NAME} — Tous droits réservés.
    </p>
    
  </body>
</html>`;

    const { data: emailResult, error: resendError } = await resend.emails.send({
      to: email,
      subject: "Validez votre adresse email",
      html: emailHtml,
      from: `${SITE_NAME} <${FROM_EMAIL}>`,
    });

    if (resendError) {
      console.error("❌ Resend API error:", JSON.stringify(resendError));
      throw new Error("Échec de l'envoi de l'email de vérification");
    }

    console.log("✅ Verification email sent successfully, Resend ID:", emailResult?.id);

    return new Response(
      JSON.stringify({ success: true, message: "Email de vérification envoyé" }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
          ...corsHeaders,
        },
      }
    );
  } catch (error: any) {
    console.error("Error in send-verification-email function:", error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue lors de l'envoi de l'email" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

Deno.serve(handler);
