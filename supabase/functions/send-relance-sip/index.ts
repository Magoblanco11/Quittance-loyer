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

interface RelanceRequest {
  reclamation_id?: string; // Si absent → batch de toutes les relances dues
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const smtpUser = Deno.env.get("IONOS_SMTP_USER");
    const smtpPassword = Deno.env.get("IONOS_SMTP_PASSWORD");
    if (!smtpUser || !smtpPassword) throw new Error("IONOS_SMTP credentials not configured");

    const transporter = nodemailer.createTransport({
      host: "smtp.ionos.fr",
      port: 587,
      secure: false,
      auth: { user: smtpUser, pass: smtpPassword },
    });

    // Auth
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    // Vérification admin (query directe — service role ne transmet pas de JWT à has_role)
    const { data: adminRoleData } = await supabase
      .from("user_roles")
      .select("id")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    const isAdmin = !!adminRoleData;
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Forbidden — admin uniquement" }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const body: RelanceRequest = await req.json().catch(() => ({}));
    const now = new Date();

    // Construire la query des relances à traiter
    let query = supabase
      .from("reclamations")
      .select("id, reference_interne, statut, relance_count, relance_phase, date_envoi, email_destinataire, centre_impots_id, dossier_id, prochaine_relance_at, derniere_relance_at, relances_en_pause, numero_dossier_sip")
      .in("statut", ["envoye", "accuse_reception", "en_cours"])
      .eq("relances_en_pause", false)
      .not("email_destinataire", "is", null);

    if (body.reclamation_id) {
      // Mode manuel : une seule réclamation
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(body.reclamation_id)) {
        return new Response(JSON.stringify({ error: "reclamation_id invalide" }), {
          status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
        });
      }
      query = query.eq("id", body.reclamation_id);
    } else {
      // Mode batch : toutes les relances dont la prochaine date est passée
      query = query.lte("prochaine_relance_at", now.toISOString());
    }

    const { data: reclamations, error: reclamationsError } = await query;
    if (reclamationsError) throw reclamationsError;
    if (!reclamations || reclamations.length === 0) {
      return new Response(JSON.stringify({ sent: 0, message: "Aucune relance à traiter" }), {
        status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const results: { id: string; ref: string; status: string; error?: string }[] = [];

    for (const reclamation of reclamations) {
      try {
        const phase: 1 | 2 = reclamation.relance_phase === 2 ? 2 : 1;
        const relanceNum = (reclamation.relance_count || 0) + 1;

        if (relanceNum > MAX_RELANCES_PAR_PHASE) {
          results.push({ id: reclamation.id, ref: reclamation.reference_interne, status: "skip", error: "Plafond de la phase atteint" });
          continue;
        }

        // Récupérer les infos du dossier pour l'email
        const { data: dossier } = await supabase
          .from("dossiers_taxe_fonciere")
          .select("id, address, city, postal_code, tax_year, current_tax_amount, annexe_surfaces")
          .eq("id", reclamation.dossier_id)
          .single();

        // Récupérer les infos du centre des impôts
        const { data: centreImpots } = reclamation.centre_impots_id
          ? await supabase
              .from("centres_impots")
              .select("nom, adresse_postale, email_reclamation")
              .eq("id", reclamation.centre_impots_id)
              .single()
          : { data: null };

        // Récupérer le nom du mandant (personnalisation)
        const { data: owner } = await supabase
          .from("owner_details")
          .select("civilite, nom, prenom")
          .eq("dossier_id", reclamation.dossier_id)
          .maybeSingle();

        const emailDestinataire = reclamation.email_destinataire;
        if (!emailDestinataire) {
          results.push({ id: reclamation.id, ref: reclamation.reference_interne, status: "skip", error: "Pas d'email destinataire" });
          continue;
        }

        const mandantNom = owner
          ? `${owner.civilite ?? ""} ${owner.prenom ?? ""} ${owner.nom ?? ""}`.trim()
          : undefined;

        const taxYear = dossier?.tax_year || new Date().getFullYear() - 1;
        const adresseBien = dossier
          ? `${dossier.address ?? ""}, ${dossier.postal_code ?? ""} ${dossier.city ?? ""}`.trim().replace(/^,\s*/, "")
          : "adresse inconnue";
        const dateEnvoiOriginal = reclamation.date_envoi ? formatDateFR(reclamation.date_envoi) : "date inconnue";
        const derniereRelanceDate = reclamation.derniere_relance_at ? formatDateFR(reclamation.derniere_relance_at) : undefined;

        // Délai réglementaire de 6 mois depuis l'envoi initial (Art. R*198-10 LPF)
        const sendDate = reclamation.date_envoi ? new Date(reclamation.date_envoi) : now;
        const delaiLegal = new Date(sendDate.getTime());
        delaiLegal.setMonth(delaiLegal.getMonth() + 6);
        const dateDelaiLegal = formatDateFR(delaiLegal);

        // Données de dégrèvement (annexe_surfaces.rvl_result)
        const annexe = (dossier?.annexe_surfaces ?? {}) as Record<string, unknown>;
        const rvl = (annexe.rvl_result ?? {}) as Record<string, number>;
        const taxeActuelle = dossier?.current_tax_amount ?? 0;
        const taxeEstimee = rvl.taxe_fonciere_estimee ?? 0;
        const ecartAnnuel = taxeActuelle - taxeEstimee;
        const ecartPercent = taxeActuelle > 0 ? (ecartAnnuel / taxeActuelle) * 100 : 0;

        const { subject, html, text } = buildRelanceEmail({
          phase,
          relanceNum,
          ref: reclamation.reference_interne,
          numeroDossierSip: reclamation.numero_dossier_sip ?? undefined,
          taxYear,
          adresseBien,
          dateEnvoiOriginal,
          dateDelaiLegal,
          derniereRelanceDate,
          centreNom: centreImpots?.nom || "Service des Impôts des Particuliers",
          mandantNom,
          taxeActuelle: taxeActuelle > 0 ? taxeActuelle : undefined,
          taxeEstimee: taxeEstimee > 0 ? taxeEstimee : undefined,
          ecartAnnuel: ecartAnnuel > 0 ? ecartAnnuel : undefined,
          ecartPercent: ecartAnnuel > 0 ? ecartPercent : undefined,
        });

        const info = await transporter.sendMail({
          from: `"${MANDATAIRE.nom}" <${smtpUser}>`,
          replyTo: smtpUser,
          to: emailDestinataire,
          bcc: 'nicolas.trochoux@gmail.com',
          subject,
          html,
          text,
        });
        console.log(`[relance] IONOS SMTP messageId: ${info.messageId}`);

        // Cadence : phase 2 → J+10 calendaires ; phase 1 → J+7 ouvrés.
        const prochaineRelance = phase === 2
          ? new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000)
          : nextBusinessWeekday(now, 7);

        // Pause à la fin de chaque phase (4 relances).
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
        const { error: updateError } = await supabase
          .from("reclamations")
          .update(updatePayload)
          .eq("id", reclamation.id);

        if (updateError) {
          console.error(`[relance] Failed to update reclamation ${reclamation.id}:`, updateError);
        }

        console.log(`[relance] Sent relance ${relanceNum} (phase ${phase}) for ref ${reclamation.reference_interne} → ${emailDestinataire}`);
        results.push({ id: reclamation.id, ref: reclamation.reference_interne, status: "sent" });
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[relance] Error for reclamation ${reclamation.id}:`, message);
        results.push({ id: reclamation.id, ref: reclamation.reference_interne, status: "error", error: message });
      }
    }

    const sentCount = results.filter(r => r.status === "sent").length;
    const errorCount = results.filter(r => r.status === "error").length;

    return new Response(
      JSON.stringify({ sent: sentCount, errors: errorCount, results }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[relance] Handler error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
