import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { Resend } from "npm:resend@4.1.2";
import { signUnsubscribeToken } from "../_shared/unsubscribeToken.ts";

const SITE_NAME = "MaTaxeFoncière.fr";
const FROM_EMAIL = "noreply@ma-taxe-fonciere.fr";
const SITE_URL = "https://www.ma-taxe-fonciere.fr";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

// Checks eligibility and sends the J+3 reminder for a single dossier row.
// Returns an object describing what happened.
async function processOneDossier(
  supabase: ReturnType<typeof createClient>,
  resend: Resend,
  dossier: {
    id: string;
    email: string | null;
    current_tax_amount: number | null;
    annexe_surfaces: Record<string, unknown> | null;
    status: string | null;
  }
): Promise<{ id: string; status: "sent" | "skip"; reason?: string }> {
  const annexe = dossier.annexe_surfaces ?? {};
  const reminder1SentAt = annexe.reminder_sent_at as string | undefined;
  const alreadySent2 = annexe.reminder_2_sent === true;
  const mandateSigned = dossier.status === "mandate_signed";

  if (!reminder1SentAt) {
    return { id: dossier.id, status: "skip", reason: "no reminder_sent_at" };
  }
  if (alreadySent2) {
    return { id: dossier.id, status: "skip", reason: "reminder_2 already sent" };
  }
  if (mandateSigned) {
    return { id: dossier.id, status: "skip", reason: "mandate already signed" };
  }
  if (annexe.reminder_opt_out === true) {
    return { id: dossier.id, status: "skip", reason: "user opted out" };
  }

  const j3Passed = Date.now() - new Date(reminder1SentAt).getTime() >= THREE_DAYS_MS;
  if (!j3Passed) {
    return { id: dossier.id, status: "skip", reason: "J+3 not reached yet" };
  }

  if (!dossier.email) {
    return { id: dossier.id, status: "skip", reason: "no email" };
  }

  const rvlResult = (annexe.rvl_result ?? {}) as Record<string, number>;
  const currentTax = dossier.current_tax_amount ?? 0;
  const estimatedTax = rvlResult.taxe_fonciere_estimee ?? 0;
  const difference = currentTax - estimatedTax;

  if (difference <= 0) {
    return { id: dossier.id, status: "skip", reason: "no savings" };
  }

  const differencePercent = ((difference / currentTax) * 100).toFixed(1);
  const mandateUrl = `${SITE_URL}/contestation/${dossier.id}`;
  const unsubToken = await signUnsubscribeToken(dossier.id, Deno.env.get("UNSUBSCRIBE_SECRET") ?? "");

  const subject = `💰 Votre remboursement de ${difference.toFixed(0)} € n'attend que vous`;

  const html = `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: hsl(216, 13%, 15%); max-width: 560px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">

    <h1 style="color: hsl(216, 13%, 15%); font-size: 24px; font-weight: 700; text-align: center; margin: 0 0 8px;">
      On a une bonne nouvelle (et une moins bonne)
    </h1>

    <p style="color: hsl(216, 9%, 45%); font-size: 16px; text-align: center; margin: 0 0 24px; line-height: 1.5;">
      La bonne : vous avez peut-être <strong>${difference.toFixed(0)} €</strong> de trop-perçu à récupérer auprès des impôts.<br>
      La moins bonne : ça ne se récupère pas tout seul.
    </p>

    <!-- Rappel chiffres -->
    <div style="background: #F0FDF4; border: 2px solid #86EFAC; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center;">
      <p style="margin: 0 0 8px; color: hsl(216, 9%, 45%); font-size: 13px;">Votre simulation du dossier</p>
      <p style="margin: 0 0 4px; font-size: 15px;">Taxe actuelle : <strong>${currentTax.toFixed(2)} €</strong></p>
      <p style="margin: 0 0 12px; font-size: 15px;">Taxe estimée : <strong style="color: hsl(220, 91%, 42%);">${estimatedTax.toFixed(2)} €</strong></p>
      <p style="margin: 0; font-size: 28px; font-weight: 700; color: #16A34A;">
        − ${difference.toFixed(2)} € / an
      </p>
      <p style="margin: 4px 0 0; color: #16A34A; font-size: 14px;">soit ${differencePercent}% de votre taxe foncière</p>
    </div>

    <!-- Le message humoristique -->
    <div style="border-left: 4px solid hsl(220, 91%, 42%); padding: 16px 20px; margin-bottom: 24px; background: hsl(216, 50%, 97%); border-radius: 0 8px 8px 0;">
      <p style="margin: 0; color: hsl(216, 13%, 15%); font-size: 15px; line-height: 1.7;">
        Il y a 3 jours, vous avez découvert que vous payez peut-être trop.<br>
        On comprend — signer un mandat fiscal, ça peut sembler intimidant.
        <br><br>
        Mais voilà ce qui se passe en réalité : vous cliquez, vous signez en 2 minutes,
        et <em>on s'occupe de tout le reste</em>. Le dossier, les courriers, le suivi avec le SIP.
        <br><br>
        <strong>Maintenant que vous savez que vous pouvez réclamer votre argent aux impôts,
        franchissez le pas.</strong>
      </p>
    </div>

    <!-- CTA -->
    <a href="${mandateUrl}"
       style="display: block; background-color: hsl(220, 91%, 42%); color: #ffffff; border-radius: 12px; font-size: 16px; font-weight: 600; text-decoration: none; text-align: center; padding: 16px 24px; margin-bottom: 24px;">
      Je signe mon mandat maintenant →
    </a>

    <!-- Garantie -->
    <p style="color: hsl(216, 9%, 45%); font-size: 13px; text-align: center; margin: 0 0 24px;">
      Aucun frais si nous n'obtenons rien. Honoraires uniquement en cas de dégrèvement.
    </p>

    <hr style="border: none; border-top: 1px solid hsl(216, 50%, 90%); margin: 24px 0;" />

    <p style="color: hsl(216, 9%, 45%); font-size: 12px; text-align: center; margin: 0; line-height: 1.6;">
      Nicolas Trochoux — ${SITE_NAME}<br>
      <a href="mailto:contact@ma-taxe-fonciere.fr" style="color: hsl(220, 91%, 42%);">contact@ma-taxe-fonciere.fr</a> ·
      <a href="${SITE_URL}" style="color: hsl(220, 91%, 42%);">www.ma-taxe-fonciere.fr</a><br>
      © ${new Date().getFullYear()} ${SITE_NAME}<br><br>
      <a href="${SITE_URL}/unsubscribe?token=${unsubToken}" style="color: hsl(216, 9%, 45%); font-size: 11px;">
        Ne plus recevoir ces rappels
      </a>
    </p>

  </body>
</html>`;

  const { error: resendError } = await resend.emails.send({
    to: dossier.email,
    bcc: ["nicolas.trochoux@gmail.com"],
    subject,
    html,
    from: `${SITE_NAME} <${FROM_EMAIL}>`,
    tags: [{ name: "type", value: "reminder_2" }],
  });

  if (resendError) {
    throw new Error(`Resend error: ${resendError.message}`);
  }

  // Flag reminder_2_sent to prevent duplicates
  await supabase
    .from("dossiers_taxe_fonciere")
    .update({ annexe_surfaces: { ...annexe, reminder_2_sent: true } })
    .eq("id", dossier.id);

  return { id: dossier.id, status: "sent" };
}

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

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) throw new Error("RESEND_API_KEY not configured");
    const resend = new Resend(resendApiKey);

    const body = await req.json().catch(() => ({}));

    if (body.batch === true) {
      // ── Batch mode (admin only) ──────────────────────────────────────────────
      const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
      if (authError || !user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Forbidden — admin uniquement" }), {
          status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }

      // Fetch all dossiers that have reminder_sent_at set but not reminder_2_sent
      // We fetch broadly and filter in JS (JSONB deep filter is verbose in PostgREST)
      const cutoff = new Date(Date.now() - THREE_DAYS_MS).toISOString();
      const { data: dossiers, error: queryError } = await supabase
        .from("dossiers_taxe_fonciere")
        .select("id, email, current_tax_amount, annexe_surfaces, status")
        .not("annexe_surfaces->reminder_sent_at", "is", null)
        .neq("status", "mandate_signed")
        .lt("annexe_surfaces->reminder_sent_at", `"${cutoff}"`);

      if (queryError) throw queryError;

      const results = [];
      for (const d of dossiers ?? []) {
        try {
          const r = await processOneDossier(supabase, resend, d as Parameters<typeof processOneDossier>[2]);
          results.push(r);
        } catch (err: unknown) {
          results.push({ id: d.id, status: "error", reason: err instanceof Error ? err.message : String(err) });
        }
      }

      const sent = results.filter(r => r.status === "sent").length;
      const skipped = results.filter(r => r.status === "skip").length;
      return new Response(
        JSON.stringify({ sent, skipped, results }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // ── Admin single mode (admin déclenche manuellement pour un prospect) ──────
    if (body.adminDossierId) {
      const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
      if (authError || !user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" });
      if (!isAdmin) {
        return new Response(JSON.stringify({ error: "Forbidden — admin uniquement" }), {
          status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const { data: dossier, error: dossierError } = await supabase
        .from("dossiers_taxe_fonciere")
        .select("id, email, current_tax_amount, annexe_surfaces, status")
        .eq("id", body.adminDossierId)
        .single();
      if (dossierError || !dossier) {
        return new Response(JSON.stringify({ error: "Dossier introuvable" }), {
          status: 404, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      const result = await processOneDossier(supabase, resend, dossier as Parameters<typeof processOneDossier>[2]);
      return new Response(JSON.stringify({ success: true, ...result }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // ── Single-dossier mode (user-visit triggered) ─────────────────────────────
    const { dossierId } = body;
    if (!dossierId) {
      return new Response(JSON.stringify({ error: "dossierId requis" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const { data: dossier, error: dossierError } = await supabase
      .from("dossiers_taxe_fonciere")
      .select("id, user_id, email, current_tax_amount, annexe_surfaces, status")
      .eq("id", dossierId)
      .single();

    if (dossierError || !dossier) throw new Error("Dossier not found");
    if (dossier.user_id !== user.id) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const result = await processOneDossier(supabase, resend, dossier as Parameters<typeof processOneDossier>[2]);
    console.log(`[reminder-2] dossier ${dossierId}: ${result.status} — ${result.reason ?? ""}`);

    return new Response(
      JSON.stringify({ success: true, ...result }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("❌ send-reminder-email-2 error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
