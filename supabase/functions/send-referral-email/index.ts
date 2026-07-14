import { Resend } from "npm:resend@4.1.2";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";
const SITE_NAME = "MaTaxeFoncière.fr";
const SITE_URL = "https://www.ma-taxe-fonciere.fr";
const LOGO_URL = `${SITE_URL}/logo.png`;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

function buildReferralHtml(recipientEmail: string): string {
  const year = new Date().getFullYear();
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
<tr><td align="center" style="padding:40px 20px;">
<table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;width:100%;">

  <tr><td align="center" style="padding-bottom:24px;">
    <img src="${LOGO_URL}" alt="${SITE_NAME}" width="48" height="48" style="display:block;">
  </td></tr>

  <tr><td style="background-color:hsl(134,61%,96%);border:2px solid #86efac;border-radius:12px;padding:24px;text-align:center;">
    <p style="margin:0 0 4px;font-size:14px;color:hsl(216,9%,45%);">Résultat de votre analyse</p>
    <p style="margin:0;font-size:22px;font-weight:700;color:#166534;">Votre taxe foncière est correcte ✅</p>
  </td></tr>

  <tr><td style="padding:28px 0 0;">
    <p style="margin:0 0 16px;font-size:16px;color:hsl(216,13%,15%);line-height:1.6;">Bonjour,</p>
    <p style="margin:0 0 16px;font-size:16px;color:hsl(216,13%,15%);line-height:1.6;"><strong>Bonne nouvelle : vous ne payez pas trop de taxe foncière.</strong></p>
    <p style="margin:0 0 16px;font-size:16px;color:hsl(216,9%,45%);line-height:1.6;">Mauvaise nouvelle : on ne peut rien vous faire économiser.</p>
    <p style="margin:0 0 24px;font-size:16px;color:hsl(216,13%,15%);line-height:1.6;">Mais vous pouvez quand même servir à quelque chose&nbsp;😉</p>

    <p style="margin:0 0 8px;font-size:16px;font-weight:600;color:hsl(216,13%,15%);">👉 Partagez ce site autour de vous :</p>
  </td></tr>

  <tr><td align="center" style="padding:0 0 24px;">
    <a href="${SITE_URL}" style="display:inline-block;background-color:hsl(220,91%,42%);color:#ffffff;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;padding:14px 32px;">
      www.ma-taxe-fonciere.fr
    </a>
  </td></tr>

  <tr><td style="padding:0 0 24px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f0f9ff;border-radius:10px;border-left:4px solid #0284c7;">
      <tr><td style="padding:16px 20px;">
        <p style="margin:0 0 6px;font-size:15px;font-weight:700;color:#0c4a6e;">Et votre taxe sur les ordures ménagères ?</p>
        <p style="margin:0 0 14px;font-size:14px;color:#374151;line-height:1.5;">La TEOM peut représenter jusqu'à 15&nbsp;% de votre taxe foncière. Son taux varie fortement selon les communes — et il est parfois contestable.</p>
        <a href="${SITE_URL}/teom" style="display:inline-block;background-color:#0284c7;color:#ffffff;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none;padding:10px 20px;">
          Vérifier ma TEOM →
        </a>
      </td></tr>
    </table>
  </td></tr>

  <tr><td style="padding:0 0 24px;">
    <p style="margin:0 0 8px;font-size:16px;color:hsl(216,13%,15%);line-height:1.6;">
      Parce que quelqu'un dans votre entourage paie sûrement trop…<br>
      et grâce à vous, il pourrait enfin arrêter.
    </p>
    <p style="margin:0;font-size:16px;color:hsl(216,9%,45%);line-height:1.6;font-style:italic;">
      Et entre nous, faire économiser de l'argent aux gens,<br>
      c'est le meilleur moyen de se faire inviter au resto.
    </p>
  </td></tr>

  <tr><td style="padding:0 0 24px;">
    <p style="margin:0;font-size:16px;color:hsl(216,13%,15%);line-height:1.6;">
      À bientôt,<br>
      <strong>L'équipe Ma Taxe Foncière</strong>
    </p>
  </td></tr>

  <tr><td style="border-top:1px solid #e5e7eb;padding-top:24px;">
    <p style="color:hsl(216,9%,45%);font-size:12px;text-align:center;line-height:1.6;margin:0;">
      Cet email a été envoyé à ${recipientEmail}.<br>
      <a href="${SITE_URL}" style="color:hsl(220,91%,42%);">www.ma-taxe-fonciere.fr</a> ·
      <a href="mailto:contact@ma-taxe-fonciere.fr" style="color:hsl(220,91%,42%);">contact@ma-taxe-fonciere.fr</a><br>
      © ${year} ${SITE_NAME} — Tous droits réservés.
    </p>
  </td></tr>

</table>
</td></tr>
</table>
</body>
</html>`;
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      console.error("RESEND_API_KEY not configured");
      return new Response(JSON.stringify({ error: "Server configuration error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Auth: require valid JWT; recipient is the authenticated user's email (not request body)
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const anonClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await anonClient.auth.getUser();
    if (userErr || !userData?.user?.email) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const email = userData.user.email;
    if (!EMAIL_REGEX.test(email)) {
      return new Response(JSON.stringify({ error: "Invalid email address" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: `${SITE_NAME} <${FROM_EMAIL}>`,
      to: email,
      subject: "Votre taxe foncière — une bonne nouvelle 🎉",
      html: buildReferralHtml(email),
    });

    if (error) {
      console.error("Resend error:", JSON.stringify(error));
      return new Response(JSON.stringify({ error: "Failed to send email" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`✅ Referral email sent to ${email}`);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-referral-email error:", err);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
