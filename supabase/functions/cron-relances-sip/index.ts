import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6.9.9";
import {
  buildRelanceEmail,
  formatDateFR,
  nextBusinessWeekday,
  MANDATAIRE,
  MAX_RELANCES_PAR_PHASE,
} from "../_shared/buildRelanceEmail.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ─── Main handler ─────────────────────────────────────────────────────────────

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth: jeton partagé CRON_SECRET (pg_cron) ou clé service_role en repli.
    // La clé service_role legacy est dépréciée depuis la migration JWT Signing Keys,
    // d'où le jeton dédié CRON_SECRET contrôlé des deux côtés (env fonction + Vault).
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    const cronSecret = Deno.env.get("CRON_SECRET") ?? "";
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
    const authorized = (cronSecret !== "" && token === cronSecret) ||
                       (serviceKey !== "" && token === serviceKey);

    if (!authorized) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const smtpUser = Deno.env.get("IONOS_SMTP_USER");
    const smtpPassword = Deno.env.get("IONOS_SMTP_PASSWORD");
    if (!smtpUser || !smtpPassword) throw new Error("IONOS_SMTP credentials not configured");

    const transporter = nodemailer.createTransport({
      host: "smtp.ionos.fr",
      port: 587,
      secure: false,
      auth: { user: smtpUser, pass: smtpPassword },
    });

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const now = new Date();

    // Fetch all relances due:
    // - soit prochaine_relance_at est dépassée (relances suivantes)
    // - soit prochaine_relance_at est NULL et date_envoi > 10 jours (1ère relance des nouveaux dossiers)
    const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString();
    const { data: reclamations, error: fetchError } = await supabase
      .from("reclamations")
      .select("id, reference_interne, statut, relance_count, relance_phase, date_envoi, email_destinataire, centre_impots_id, dossier_id, prochaine_relance_at, derniere_relance_at, relances_en_pause, numero_dossier_sip")
      .in("statut", ["envoye", "accuse_reception", "en_cours"])
      .eq("relances_en_pause", false)
      .not("email_destinataire", "is", null)
      .or(`prochaine_relance_at.lte.${now.toISOString()},and(prochaine_relance_at.is.null,date_envoi.lte.${tenDaysAgo})`);

    if (fetchError) throw fetchError;
    if (!reclamations || reclamations.length === 0) {
      console.log("[cron-relances] Aucune relance due");
      return new Response(
        JSON.stringify({ sent: 0, message: "Aucune relance à traiter" }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`[cron-relances] ${reclamations.length} relance(s) à traiter`);

    const results: { id: string; ref: string; status: string; error?: string }[] = [];

    for (const rec of reclamations) {
      try {
        // Phase 1 (n° SIP inconnu) ou phase 2 (n° SIP enregistré). Le compteur
        // est remis à 0 au passage en phase 2 (cf. handleSaveDossierSip).
        const phase: 1 | 2 = rec.relance_phase === 2 ? 2 : 1;
        const relanceNum = (rec.relance_count ?? 0) + 1;

        // Garde-fou : ne jamais dépasser le plafond par phase (pause attendue avant).
        if (relanceNum > MAX_RELANCES_PAR_PHASE) {
          await supabase
            .from("reclamations")
            .update({
              relances_en_pause: true,
              prochaine_relance_at: null,
              pause_relance_raison: phase === 2
                ? "Plafond 4 relances post-enregistrement atteint — escalade manuelle requise"
                : "Phase 1 épuisée — en attente d'accusé de réception / n° dossier SIP",
              updated_at: now.toISOString(),
            })
            .eq("id", rec.id);
          results.push({ id: rec.id, ref: rec.reference_interne, status: "paused" });
          continue;
        }

        // Fetch dossier for address, tax year, and savings data
        const { data: dossier } = await supabase
          .from("dossiers_taxe_fonciere")
          .select("id, address, city, postal_code, tax_year, current_tax_amount, annexe_surfaces")
          .eq("id", rec.dossier_id)
          .single();

        // Fetch centre des impôts
        const { data: centre } = rec.centre_impots_id
          ? await supabase
              .from("centres_impots")
              .select("nom, email_reclamation")
              .eq("id", rec.centre_impots_id)
              .single()
          : { data: null };

        // Fetch owner name (optional, for personalization)
        const { data: owner } = await supabase
          .from("owner_details")
          .select("civilite, nom, prenom")
          .eq("dossier_id", rec.dossier_id)
          .maybeSingle();

        const mandantNom = owner
          ? `${owner.civilite ?? ""} ${owner.prenom ?? ""} ${owner.nom ?? ""}`.trim()
          : undefined;

        const taxYear = dossier?.tax_year ?? new Date().getFullYear() - 1;
        const adresseBien = dossier
          ? `${dossier.address ?? ""}, ${dossier.postal_code ?? ""} ${dossier.city ?? ""}`.trim().replace(/^,\s*/, "")
          : "adresse inconnue";
        const dateEnvoiOriginal = rec.date_envoi ? formatDateFR(rec.date_envoi) : "date inconnue";
        const derniereRelanceDate = rec.derniere_relance_at ? formatDateFR(rec.derniere_relance_at) : undefined;

        // 6-month legal deadline from initial send date
        const sendDate = rec.date_envoi ? new Date(rec.date_envoi) : now;
        const delaiLegal = new Date(sendDate.getTime());
        delaiLegal.setMonth(delaiLegal.getMonth() + 6);
        const dateDelaiLegal = formatDateFR(delaiLegal);

        // Savings data from annexe_surfaces.rvl_result
        const annexe = (dossier?.annexe_surfaces ?? {}) as Record<string, unknown>;
        const rvl = (annexe.rvl_result ?? {}) as Record<string, number>;
        const taxeActuelle = dossier?.current_tax_amount ?? 0;
        const taxeEstimee = rvl.taxe_fonciere_estimee ?? 0;
        const ecartAnnuel = taxeActuelle - taxeEstimee;
        const ecartPercent = taxeActuelle > 0 ? (ecartAnnuel / taxeActuelle) * 100 : 0;

        const { subject, html, text } = buildRelanceEmail({
          phase,
          relanceNum,
          ref: rec.reference_interne,
          numeroDossierSip: rec.numero_dossier_sip ?? undefined,
          taxYear,
          adresseBien,
          dateEnvoiOriginal,
          dateDelaiLegal,
          derniereRelanceDate,
          centreNom: centre?.nom ?? "Service des Impôts des Particuliers",
          mandantNom,
          taxeActuelle: taxeActuelle > 0 ? taxeActuelle : undefined,
          taxeEstimee: taxeEstimee > 0 ? taxeEstimee : undefined,
          ecartAnnuel: ecartAnnuel > 0 ? ecartAnnuel : undefined,
          ecartPercent: ecartAnnuel > 0 ? ecartPercent : undefined,
        });

        const info = await transporter.sendMail({
          from: `"${MANDATAIRE.nom}" <${smtpUser}>`,
          replyTo: smtpUser,
          to: rec.email_destinataire,
          bcc: "nicolas.trochoux@gmail.com",
          subject,
          html,
          text,
        });
        console.log(`[cron-relances] Relance ${relanceNum} (phase ${phase}) envoyée pour ${rec.reference_interne} → ${rec.email_destinataire} (msgId: ${info.messageId})`);

        // Cadence : phase 2 (dossier enregistré) → J+10 calendaires ; phase 1 → J+7 ouvrés.
        const prochaineRelance = phase === 2
          ? new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000)
          : nextBusinessWeekday(now, 7);

        // Pause à la fin de chaque phase (4 relances). Corrige les relances infinies.
        const shouldPause = relanceNum >= MAX_RELANCES_PAR_PHASE;
        const updatePayload: Record<string, unknown> = {
          relance_count: relanceNum,
          derniere_relance_at: now.toISOString(),
          prochaine_relance_at: shouldPause ? null : prochaineRelance.toISOString(),
          updated_at: now.toISOString(),
        };
        if (shouldPause) {
          updatePayload.relances_en_pause = true;
          updatePayload.pause_relance_raison = phase === 2
            ? "Plafond 4 relances post-enregistrement atteint — escalade manuelle requise"
            : "Phase 1 épuisée — en attente d'accusé de réception / n° dossier SIP";
        }
        await supabase
          .from("reclamations")
          .update(updatePayload)
          .eq("id", rec.id);

        results.push({ id: rec.id, ref: rec.reference_interne, status: "sent" });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[cron-relances] Erreur pour ${rec.id}:`, message);
        results.push({ id: rec.id, ref: rec.reference_interne, status: "error", error: message });
      }
    }

    const sent = results.filter(r => r.status === "sent").length;
    const errors = results.filter(r => r.status === "error").length;

    return new Response(
      JSON.stringify({ sent, errors, results }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[cron-relances] Handler error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
