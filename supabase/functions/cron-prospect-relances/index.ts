import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { Resend } from 'npm:resend@4.1.2';
import { signUnsubscribeToken } from '../_shared/unsubscribeToken.ts';

const SITE_NAME = 'MaTaxeFoncière.fr';
const FROM_EMAIL = 'noreply@ma-taxe-fonciere.fr';
const SITE_URL = 'https://www.ma-taxe-fonciere.fr';
const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

const FAKE_DOMAINS = ['yopmail.com', 'mailinator.com', 'guerrillamail.com',
  '10minutemail.com', 'throwaway.email', 'fakeinbox.com', 'trashmail.com', 'tempmail.com'];
const CONSONANTS_RE = /[bcdfghjklmnpqrstvwxyz]{5}/i;

function isSuspiciousEmail(email: string): boolean {
  const [local, domain] = email.toLowerCase().split('@');
  if (!local || !domain) return true;
  if (local.length < 4) return true;
  if (FAKE_DOMAINS.includes(domain)) return true;
  if (CONSONANTS_RE.test(local)) return true;
  return false;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const TERMINAL_STATUSES = new Set([
  'mandate_signed', 'dossier_generated', 'sent', 'processing', 'closed', 'not_overtaxed',
]);

type Dossier = {
  id: string;
  email: string | null;
  current_tax_amount: number | null;
  annexe_surfaces: Record<string, unknown> | null;
  status: string | null;
};

async function sendJ0(resend: Resend, d: Dossier): Promise<void> {
  const annexe = (d.annexe_surfaces ?? {}) as Record<string, unknown>;
  const rvl = (annexe.rvl_result ?? {}) as Record<string, number>;
  const vlc = (annexe.vlc_result ?? {}) as Record<string, number>;
  const currentTax = d.current_tax_amount ?? 0;
  const estimatedTax = rvl.taxe_fonciere_estimee ?? vlc.taxEstimee ?? 0;
  const difference = currentTax - estimatedTax;
  const differencePercent = ((difference / currentTax) * 100).toFixed(1);
  const mandateUrl = `${SITE_URL}/contestation/${d.id}`;
  const unsubToken = await signUnsubscribeToken(d.id, Deno.env.get('UNSUBSCRIBE_SECRET') ?? '');
  const subject = `⏰ Votre économie de ${difference.toFixed(0)} € vous attend — signez votre mandat`;

  const html = `<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
  </head>
  <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: hsl(216, 13%, 15%); max-width: 560px; margin: 0 auto; padding: 40px 20px; background-color: #ffffff;">

    <h1 style="color: hsl(216, 13%, 15%); font-size: 24px; font-weight: 700; text-align: center; margin: 0 0 8px;">
      Votre dossier vous attend
    </h1>
    <p style="color: hsl(216, 9%, 45%); font-size: 16px; text-align: center; margin: 0 0 32px; line-height: 1.5;">
      Vous avez simulé une économie potentielle sur votre taxe foncière.<br>
      Il ne manque plus que votre signature pour lancer la réclamation.
    </p>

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

    <a href="${mandateUrl}"
       style="display: block; background-color: hsl(220, 91%, 42%); color: #ffffff; border-radius: 12px; font-size: 16px; font-weight: 600; text-decoration: none; text-align: center; padding: 16px 24px; margin-bottom: 24px;">
      Signer mon mandat et contester →
    </a>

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

  const { error } = await resend.emails.send({
    to: d.email!,
    bcc: ['nicolas.trochoux@gmail.com'],
    subject,
    html,
    from: `${SITE_NAME} <${FROM_EMAIL}>`,
    tags: [{ name: 'type', value: 'reminder_j0' }],
  });
  if (error) throw new Error(`Resend J+0: ${error.message}`);
}

async function sendJ3(resend: Resend, d: Dossier): Promise<void> {
  const annexe = (d.annexe_surfaces ?? {}) as Record<string, unknown>;
  const rvl = (annexe.rvl_result ?? {}) as Record<string, number>;
  const vlc = (annexe.vlc_result ?? {}) as Record<string, number>;
  const currentTax = d.current_tax_amount ?? 0;
  const estimatedTax = rvl.taxe_fonciere_estimee ?? vlc.taxEstimee ?? 0;
  const difference = currentTax - estimatedTax;
  const differencePercent = ((difference / currentTax) * 100).toFixed(1);
  const mandateUrl = `${SITE_URL}/contestation/${d.id}`;
  const unsubToken = await signUnsubscribeToken(d.id, Deno.env.get('UNSUBSCRIBE_SECRET') ?? '');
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

    <div style="background: #F0FDF4; border: 2px solid #86EFAC; border-radius: 12px; padding: 20px; margin-bottom: 24px; text-align: center;">
      <p style="margin: 0 0 8px; color: hsl(216, 9%, 45%); font-size: 13px;">Votre simulation du dossier</p>
      <p style="margin: 0 0 4px; font-size: 15px;">Taxe actuelle : <strong>${currentTax.toFixed(2)} €</strong></p>
      <p style="margin: 0 0 12px; font-size: 15px;">Taxe estimée : <strong style="color: hsl(220, 91%, 42%);">${estimatedTax.toFixed(2)} €</strong></p>
      <p style="margin: 0; font-size: 28px; font-weight: 700; color: #16A34A;">
        − ${difference.toFixed(2)} € / an
      </p>
      <p style="margin: 4px 0 0; color: #16A34A; font-size: 14px;">soit ${differencePercent}% de votre taxe foncière</p>
    </div>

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

    <a href="${mandateUrl}"
       style="display: block; background-color: hsl(220, 91%, 42%); color: #ffffff; border-radius: 12px; font-size: 16px; font-weight: 600; text-decoration: none; text-align: center; padding: 16px 24px; margin-bottom: 24px;">
      Je signe mon mandat maintenant →
    </a>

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

  const { error } = await resend.emails.send({
    to: d.email!,
    bcc: ['nicolas.trochoux@gmail.com'],
    subject,
    html,
    from: `${SITE_NAME} <${FROM_EMAIL}>`,
    tags: [{ name: 'type', value: 'reminder_j3' }],
  });
  if (error) throw new Error(`Resend J+3: ${error.message}`);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  // Auth: jeton partagé CRON_SECRET (pg_cron) ou clé service_role en repli.
  const cronSecret = Deno.env.get('CRON_SECRET') ?? '';
  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
  const authorized = (cronSecret !== '' && token === cronSecret) ||
                     (Boolean(serviceKey) && token === serviceKey);

  if (!authorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  if (!resendApiKey) {
    return new Response(JSON.stringify({ error: 'RESEND_API_KEY not configured' }), {
      status: 500, headers: { 'Content-Type': 'application/json', ...corsHeaders },
    });
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  const resend = new Resend(resendApiKey);

  try {
    const { data: dossiers, error: fetchError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, email, current_tax_amount, annexe_surfaces, status')
      .not('status', 'in', '(mandate_signed,dossier_generated,sent,processing,closed,not_overtaxed)')
      .not('annexe_surfaces', 'is', null);

    if (fetchError) throw fetchError;

    if (!dossiers || dossiers.length === 0) {
      console.log('[cron-prospect-relances] Aucun prospect avec RVL');
      return new Response(JSON.stringify({ j0: 0, j3: 0, errors: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const now = Date.now();
    const j0Queue: Dossier[] = [];
    const j3Queue: Dossier[] = [];

    for (const d of dossiers) {
      if (d.status && TERMINAL_STATUSES.has(d.status)) continue;
      const annexe = (d.annexe_surfaces ?? {}) as Record<string, unknown>;
      if (annexe.reminder_opt_out === true) continue;
      if (!d.email || !EMAIL_REGEX.test(d.email)) continue;
      if (isSuspiciousEmail(d.email)) continue;

      const rvl = (annexe.rvl_result ?? {}) as Record<string, number>;
      const vlc = (annexe.vlc_result ?? {}) as Record<string, number>;
      const savings = (d.current_tax_amount ?? 0) - (rvl.taxe_fonciere_estimee ?? vlc.taxEstimee ?? 0);
      if (savings <= 0) continue;

      const reminderSent = annexe.reminder_sent === true;
      const reminder2Sent = annexe.reminder_2_sent === true;
      const reminderSentAt = annexe.reminder_sent_at as string | undefined;

      if (!reminderSent) {
        j0Queue.push(d as Dossier);
      } else if (!reminder2Sent && reminderSentAt && now - new Date(reminderSentAt).getTime() >= THREE_DAYS_MS) {
        j3Queue.push(d as Dossier);
      }
    }

    console.log(`[cron-prospect-relances] File d'attente : J+0=${j0Queue.length}, J+3=${j3Queue.length}`);

    const results = { j0: 0, j3: 0, errors: 0 };
    let totalSent = 0;
    const CAP = 30;

    for (const d of j0Queue) {
      if (totalSent >= CAP) break;
      try {
        await sendJ0(resend, d);
        const annexe = (d.annexe_surfaces ?? {}) as Record<string, unknown>;
        await supabase.from('dossiers_taxe_fonciere').update({
          annexe_surfaces: { ...annexe, reminder_sent: true, reminder_sent_at: new Date().toISOString() },
        }).eq('id', d.id);
        results.j0++;
        totalSent++;
        console.log(`[cron-prospect-relances] ✅ J+0 → ${d.email} (${d.id})`);
      } catch (err: unknown) {
        results.errors++;
        console.error(`[cron-prospect-relances] ❌ J+0 ${d.id}:`, err instanceof Error ? err.message : String(err));
      }
    }

    for (const d of j3Queue) {
      if (totalSent >= CAP) break;
      try {
        await sendJ3(resend, d);
        const annexe = (d.annexe_surfaces ?? {}) as Record<string, unknown>;
        await supabase.from('dossiers_taxe_fonciere').update({
          annexe_surfaces: { ...annexe, reminder_2_sent: true },
        }).eq('id', d.id);
        results.j3++;
        totalSent++;
        console.log(`[cron-prospect-relances] ✅ J+3 → ${d.email} (${d.id})`);
      } catch (err: unknown) {
        results.errors++;
        console.error(`[cron-prospect-relances] ❌ J+3 ${d.id}:`, err instanceof Error ? err.message : String(err));
      }
    }

    console.log(`[cron-prospect-relances] Bilan : J+0=${results.j0}, J+3=${results.j3}, erreurs=${results.errors}`);
    return new Response(JSON.stringify(results), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[cron-prospect-relances] Erreur critique :', msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
