import { Resend } from "npm:resend@4.5.1";

const SITE_NAME = "Ma Taxe Foncière";
const SITE_URL = "https://www.ma-taxe-fonciere.fr";
const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

interface AuthEmailPayload {
  // Format imbriqué (Supabase Send Email Hook)
  user?: { email?: string; new_email?: string };
  email_data?: {
    token?: string;
    token_hash?: string;
    redirect_to?: string;
    email_action_type?: string;
    site_url?: string;
    new_email?: string;
    confirmation_url?: string;
  };
  // Format plat (legacy)
  type?: string;
  email?: string;
  new_email?: string;
  token?: string;
  confirmation_url?: string;
}

function getSubjectForType(type: string): string {
  const subjects: Record<string, string> = {
    signup: `Bienvenue sur ${SITE_NAME} — Confirmez votre email`,
    magiclink: `Votre code de connexion — ${SITE_NAME}`,
    recovery: `Réinitialisation de mot de passe — ${SITE_NAME}`,
    invite: `Invitation à rejoindre ${SITE_NAME}`,
    email_change: `Changement d'adresse email — ${SITE_NAME}`,
    reauthentication: `Code de vérification — ${SITE_NAME}`,
  };
  return subjects[type] || `Notification — ${SITE_NAME}`;
}

// ── Pure HTML template helpers (no React Email dependency) ──

function layoutWrapper(content: string): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
<tr><td align="center" style="padding:40px 20px;">
<table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;width:100%;">
<tr><td align="center" style="padding-bottom:24px;">
  <img src="${SITE_URL}/logo.png" alt="${SITE_NAME}" width="48" height="48" style="display:block;">
</td></tr>
${content}
</table>
</td></tr>
</table>
</body>
</html>`;
}

function otpBlock(label: string, token: string): string {
  if (!token) return '';
  return `<tr><td style="background-color:hsl(216,50%,97%);border-radius:12px;padding:24px;text-align:center;">
  <p style="color:hsl(216,9%,45%);font-size:14px;margin:0 0 12px;">${label}</p>
  <p style="color:hsl(220,91%,42%);font-size:36px;font-weight:700;letter-spacing:8px;margin:0 0 12px;font-family:monospace;">${token}</p>
  <p style="color:hsl(216,9%,45%);font-size:12px;margin:0;">Ce code expire dans 10 minutes</p>
</td></tr>`;
}

function footerBlock(recipient: string, extraLine: string): string {
  const year = new Date().getFullYear();
  return `<tr><td style="border-top:1px solid #e5e7eb;margin-top:24px;padding-top:24px;">
  <p style="color:hsl(216,9%,45%);font-size:12px;text-align:center;line-height:1.6;margin:24px 0 0;">
    Cet email a été envoyé à ${recipient}.<br>${extraLine}<br>© ${year} ${SITE_NAME} — Tous droits réservés.
  </p>
</td></tr>`;
}

function headingBlock(title: string, subtitle: string): string {
  return `<tr><td>
  <h1 style="color:hsl(216,13%,15%);font-size:24px;font-weight:700;text-align:center;margin:0 0 8px;">${title}</h1>
  <p style="color:hsl(216,9%,45%);font-size:16px;text-align:center;margin:0 0 32px;line-height:1.5;">${subtitle}</p>
</td></tr>`;
}

function renderTemplate(type: string, payload: AuthEmailPayload): string {
  const { email, token = '', new_email = '', confirmation_url = '' } = payload;

  switch (type) {
    case "signup":
      return layoutWrapper(
        headingBlock("Bienvenue sur " + SITE_NAME + " 🏠", "Confirmez votre adresse email pour accéder à votre espace et vérifier votre taxe foncière.") +
        otpBlock("Votre code de vérification", token) +
        footerBlock(email, "Si vous n'avez pas créé de compte sur " + SITE_NAME + ", vous pouvez ignorer ce message.")
      );

    case "magiclink":
      return layoutWrapper(
        headingBlock("Votre code de connexion 🔐", "Utilisez le code ci-dessous pour vous connecter à votre espace " + SITE_NAME + ".") +
        otpBlock("Code de connexion", token) +
        footerBlock(email, "Si vous n'avez pas demandé de connexion, vous pouvez ignorer ce message.")
      );

    case "recovery":
      return layoutWrapper(
        headingBlock("Réinitialisation du mot de passe 🔑", "Vous avez demandé à réinitialiser votre mot de passe. Utilisez le code ci-dessous.") +
        otpBlock("Code de réinitialisation", token) +
        footerBlock(email, "Si vous n'avez pas demandé cette réinitialisation, ignorez ce message. Votre mot de passe reste inchangé.")
      );

    case "invite":
      return layoutWrapper(
        headingBlock("Vous êtes invité(e) ! 🎉", "Vous avez été invité(e) à rejoindre " + SITE_NAME + ". Cliquez ci-dessous pour accepter l'invitation.") +
        (confirmation_url ? `<tr><td style="text-align:center;padding-bottom:24px;">
          <a href="${confirmation_url}" style="background-color:hsl(220,91%,42%);color:#ffffff;border-radius:12px;font-size:16px;font-weight:600;text-decoration:none;display:inline-block;padding:14px 24px;">Accepter l'invitation</a>
        </td></tr>` : '') +
        footerBlock(email, "Si vous n'attendiez pas cette invitation, vous pouvez ignorer ce message.")
      );

    case "email_change":
      return layoutWrapper(
        headingBlock("Changement d'adresse email ✉️", "Confirmez le changement de votre adresse email" + (new_email ? ` vers ${new_email}` : '') + ".") +
        otpBlock("Code de confirmation", token) +
        footerBlock(email, "Si vous n'avez pas demandé ce changement, contactez-nous immédiatement.")
      );

    case "reauthentication":
      return layoutWrapper(
        headingBlock("Vérification de sécurité 🛡️", "Saisissez ce code pour confirmer votre identité et continuer.") +
        otpBlock("Code de vérification", token) +
        footerBlock(email, "Si vous n'avez pas fait cette demande, sécurisez votre compte immédiatement.")
      );

    default:
      console.warn(`Unknown email type: ${type}, falling back to magic-link template`);
      return layoutWrapper(
        headingBlock("Votre code de connexion 🔐", "Utilisez le code ci-dessous pour vous connecter.") +
        otpBlock("Code de connexion", token) +
        footerBlock(email, "Si vous n'avez pas demandé de connexion, vous pouvez ignorer ce message.")
      );
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const hookSecret = Deno.env.get("SEND_EMAIL_HOOK_SECRET");
  if (!hookSecret) {
    console.error("SEND_EMAIL_HOOK_SECRET not configured — refusing request");
    return new Response(JSON.stringify({ error: "Server configuration error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  const authHeader = req.headers.get("Authorization");
  if (!authHeader || authHeader !== `Bearer ${hookSecret}`) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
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

    const resend = new Resend(resendApiKey);

    let payload: AuthEmailPayload;
    try {
      const body = await req.text();
      console.log("Received auth email hook payload:", body);
      payload = JSON.parse(body) as AuthEmailPayload;
    } catch {
      return new Response(JSON.stringify({ error: "Invalid payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Normaliser : supporte format imbriqué (Supabase Send Email Hook) et plat (legacy)
    const emailType = payload.email_data?.email_action_type ?? payload.type ?? '';
    const userEmail = payload.user?.email ?? payload.email ?? '';
    const token = payload.email_data?.token ?? payload.token ?? '';
    const newEmail = payload.email_data?.new_email ?? payload.user?.new_email ?? payload.new_email ?? '';
    const confirmationUrl = payload.email_data?.confirmation_url ?? payload.confirmation_url ?? '';

    if (!userEmail) {
      console.error('No email found in payload:', JSON.stringify(payload));
      return new Response(JSON.stringify({ error: 'No recipient email in payload' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const normalizedPayload = { type: emailType, email: userEmail, token, new_email: newEmail, confirmation_url: confirmationUrl };
    const subject = getSubjectForType(emailType);
    const html = renderTemplate(emailType, normalizedPayload);

    console.log(`Sending ${emailType} email`);

    const { data, error } = await resend.emails.send({
      from: `${SITE_NAME} <${FROM_EMAIL}>`,
      to: userEmail,
      subject,
      html,
    });

    if (error) {
      console.error("Resend error:", JSON.stringify(error));
      return new Response(JSON.stringify({ error: "Failed to send email", details: error }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`✅ ${emailType} email sent successfully`);

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Auth email hook error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
