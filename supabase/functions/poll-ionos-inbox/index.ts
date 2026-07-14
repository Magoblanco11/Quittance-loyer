import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
// @ts-ignore — imapflow types not available for Deno npm compat
import { ImapFlow } from "npm:imapflow@1";
import { simpleParser } from "npm:mailparser@3";

// ─── Types ────────────────────────────────────────────────────────────────────

interface TaxEmailInput {
  fromEmail: string;
  subject: string;
  bodyText: string;
  bodyHtml?: string;
  receivedAt?: string;
  ionosMessageId?: string | null;
  source: "resend_webhook" | "ionos_poll";
  rawPayload?: unknown;
}

interface ClassificationResult {
  classification: string;
  confidence_score: number;
  extracted_amount: number | null;
  ai_summary: string;
  rejection_reasons: string[];
  missing_documents: string[];
}

interface ProcessResult {
  id: string;
  classification: string;
  confidence: number;
  action: string;
  requires_review: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const IMAP_HOST = "imap.ionos.fr";
const IMAP_PORT = 993;
const TRAITES_FOLDER = "Traités";
const ALLOWED_SENDER_PATTERN = /@dgfip\.finances\.gouv\.fr$/i;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

function isAuthorized(req: Request): boolean {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "").trim();
  if (!token) return false;
  // Jeton partagé CRON_SECRET (pg_cron) ou clé service_role en repli.
  const cronSecret = Deno.env.get("CRON_SECRET") ?? "";
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  return (cronSecret !== "" && token === cronSecret) ||
         (Boolean(serviceKey) && token === serviceKey);
}

// ─── Reference extraction ─────────────────────────────────────────────────────

function findReferenceInterne(subject: string, body: string): string | null {
  const patterns = [
    /MTF-[A-Z0-9]{6,}/gi,
    /R[ée]f[ée]rence\s*:\s*([A-Z0-9-]+)/gi,
    /dossier\s*[:#]\s*([A-Z0-9-]+)/gi,
  ];
  const text = `${subject || ""} ${body || ""}`;
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match) return match[0].replace(/^(R[ée]f[ée]rence\s*:\s*|dossier\s*[:#]\s*)/i, "").trim();
  }
  return null;
}

// ─── AI classification ────────────────────────────────────────────────────────

async function classifyWithAI(
  subject: string,
  bodyText: string,
  lovableApiKey: string
): Promise<ClassificationResult> {
  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${lovableApiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "google/gemini-3-flash-preview",
      messages: [
        {
          role: "system",
          content: `Tu es un expert en fiscalité française spécialisé dans l'analyse des réponses des Services des Impôts des Particuliers (SIP) aux réclamations de taxe foncière.

Analyse l'email reçu et classifie-le dans l'une des catégories suivantes :
- acceptation_totale : L'administration accepte intégralement la demande de dégrèvement
- acceptation_partielle : L'administration accorde un dégrèvement partiel
- rejet : La réclamation est refusée
- demande_pieces : L'administration demande des pièces complémentaires
- autre : Email non lié ou incompréhensible (accusés de réception, demandes d'information, etc.)

Extrais le montant du dégrèvement si mentionné. Fournis un résumé en français.`,
        },
        {
          role: "user",
          content: `Sujet: ${subject}\n\nCorps de l'email:\n${bodyText?.substring(0, 4000) || "(vide)"}`,
        },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "classify_tax_response",
            description: "Classifie la réponse des impôts",
            parameters: {
              type: "object",
              properties: {
                classification: {
                  type: "string",
                  enum: ["acceptation_totale", "acceptation_partielle", "rejet", "demande_pieces", "autre"],
                },
                confidence_score: { type: "number", description: "Score de confiance entre 0 et 1" },
                extracted_amount: { type: "number", description: "Montant du dégrèvement en euros, null si non mentionné" },
                ai_summary: { type: "string", description: "Résumé en français de la réponse (max 200 mots)" },
                rejection_reasons: { type: "array", items: { type: "string" }, description: "Motifs de rejet si applicable" },
                missing_documents: { type: "array", items: { type: "string" }, description: "Documents manquants demandés si applicable" },
              },
              required: ["classification", "confidence_score", "ai_summary"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: { type: "function", function: { name: "classify_tax_response" } },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("[poll-ionos-inbox] AI gateway error:", response.status, text);
    throw new Error(`AI gateway error: ${response.status}`);
  }

  const data = await response.json();
  const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
  if (!toolCall) throw new Error("No tool call in AI response");

  const args = JSON.parse(toolCall.function.arguments);
  return {
    classification: args.classification || "autre",
    confidence_score: Math.min(1, Math.max(0, args.confidence_score || 0)),
    extracted_amount: args.extracted_amount ?? null,
    ai_summary: args.ai_summary || "Résumé non disponible",
    rejection_reasons: args.rejection_reasons || [],
    missing_documents: args.missing_documents || [],
  };
}

// ─── Core email processing ────────────────────────────────────────────────────

async function processTaxEmail(
  input: TaxEmailInput,
  supabase: SupabaseClient,
  lovableApiKey: string,
  resendApiKey: string
): Promise<ProcessResult> {
  const { fromEmail, subject, bodyText, bodyHtml, receivedAt, ionosMessageId, source, rawPayload } = input;

  // Dedup check
  if (ionosMessageId) {
    const { data: existing } = await supabase
      .from("tax_responses")
      .select("id")
      .eq("ionos_message_id", ionosMessageId)
      .maybeSingle();

    if (existing) {
      console.log(`[poll-ionos-inbox] Already processed ${ionosMessageId}, skipping`);
      return { id: existing.id, classification: "duplicate", confidence: 1, action: "skipped_duplicate", requires_review: false };
    }
  }

  // Find matching reclamation via reference_interne
  const ref = findReferenceInterne(subject, bodyText);
  let reclamation: Record<string, unknown> | null = null;
  let dossier: Record<string, unknown> | null = null;

  if (ref) {
    const { data } = await supabase
      .from("reclamations")
      .select("id, reference_interne, statut, email_destinataire, relances_en_pause, dossiers_taxe_fonciere(id, email, status, user_id)")
      .ilike("reference_interne", `%${ref}%`)
      .limit(1)
      .maybeSingle();
    if (data) { reclamation = data; dossier = data.dossiers_taxe_fonciere as Record<string, unknown>; }
  }

  if (!reclamation && fromEmail) {
    const { data } = await supabase
      .from("reclamations")
      .select("id, reference_interne, statut, email_destinataire, relances_en_pause, dossiers_taxe_fonciere(id, email, status, user_id)")
      .eq("email_destinataire", fromEmail)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data) { reclamation = data; dossier = data.dossiers_taxe_fonciere as Record<string, unknown>; }
  }

  // AI classification
  let classification: ClassificationResult;
  try {
    classification = await classifyWithAI(subject, bodyText, lovableApiKey);
    console.log(`[poll-ionos-inbox] Classification: ${classification.classification} (${classification.confidence_score})`);
  } catch (aiError) {
    console.error("[poll-ionos-inbox] AI failed:", aiError);
    classification = {
      classification: "autre",
      confidence_score: 0,
      extracted_amount: null,
      ai_summary: "Classification automatique échouée. Revue manuelle nécessaire.",
      rejection_reasons: [],
      missing_documents: [],
    };
  }

  const requiresManualReview = classification.confidence_score < 0.7 || !reclamation;

  // Insert row
  const insertPayload: Record<string, unknown> = {
    reclamation_id: reclamation?.id ?? null,
    dossier_id: dossier?.id ?? null,
    from_email: fromEmail,
    subject,
    body_text: bodyText,
    body_html: bodyHtml ?? null,
    classification: classification.classification,
    confidence_score: classification.confidence_score,
    extracted_amount: classification.extracted_amount,
    ai_summary: classification.ai_summary,
    requires_manual_review: requiresManualReview,
    raw_payload: rawPayload ?? null,
    received_at: receivedAt ?? new Date().toISOString(),
    source,
  };
  if (ionosMessageId) insertPayload.ionos_message_id = ionosMessageId;

  const { data: taxResponse, error: insertError } = await supabase
    .from("tax_responses")
    .insert(insertPayload)
    .select("id")
    .single();

  if (insertError) {
    console.error("[poll-ionos-inbox] Insert error:", insertError);
    throw insertError;
  }

  // Automated actions
  let actionTaken = "stored";

  if (reclamation && !requiresManualReview) {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    if (classification.classification === "acceptation_totale" || classification.classification === "acceptation_partielle") {
      const montant = classification.extracted_amount || 0;
      await supabase.from("reclamations").update({
        statut: classification.classification === "acceptation_totale" ? "accepte" : "accepte_partiel",
        montant_degrevement: montant,
        commission_calculee: montant * 0.3,
        date_reponse: new Date().toISOString(),
        notes: classification.ai_summary,
      }).eq("id", reclamation.id);
      if (dossier) await supabase.from("dossiers_taxe_fonciere").update({ status: "success" }).eq("id", dossier.id);
      actionTaken = `status_updated_${classification.classification}`;
      if (dossier?.email) {
        const { error: notifyErr } = await adminClient.functions.invoke("notify-owner-response", {
          body: { ownerEmail: dossier.email, classification: classification.classification, summary: classification.ai_summary, amount: montant, dossierId: dossier.id, referenceInterne: reclamation.reference_interne },
        });
        if (notifyErr) console.error("[poll-ionos-inbox] notify-owner-response failed:", notifyErr);
      }
    } else if (classification.classification === "rejet") {
      await supabase.from("reclamations").update({ statut: "rejete", date_reponse: new Date().toISOString(), notes: classification.ai_summary }).eq("id", reclamation.id);
      if (dossier) await supabase.from("dossiers_taxe_fonciere").update({ status: "rejected" }).eq("id", dossier.id);
      actionTaken = "status_updated_rejet";
      if (dossier?.email) {
        const { error: notifyErr } = await adminClient.functions.invoke("notify-owner-response", {
          body: { ownerEmail: dossier.email, classification: "rejet", summary: classification.ai_summary, amount: 0, dossierId: dossier.id, referenceInterne: reclamation.reference_interne },
        });
        if (notifyErr) console.error("[poll-ionos-inbox] notify-owner-response failed (rejet):", notifyErr);
      }
    } else if (classification.classification === "demande_pieces") {
      await supabase.from("reclamations").update({ statut: "demande_pieces", notes: `Documents demandés: ${classification.missing_documents.join(", ")}` }).eq("id", reclamation.id);
      actionTaken = "demande_pieces_flagged";
      if (dossier?.email) {
        const { error: notifyErr } = await adminClient.functions.invoke("notify-owner-response", {
          body: { ownerEmail: dossier.email, classification: "demande_pieces", summary: classification.ai_summary, missingDocuments: classification.missing_documents, dossierId: dossier.id, referenceInterne: reclamation.reference_interne },
        });
        if (notifyErr) console.error("[poll-ionos-inbox] notify-owner-response failed (demande_pieces):", notifyErr);
      }
    }

    // Always pause relances on any SIP response
    await supabase.from("reclamations").update({
      relances_en_pause: true,
      pause_relance_raison: `Réponse reçue le ${new Date().toISOString()} — ${classification.classification}`,
    }).eq("id", reclamation.id);

    await supabase.from("tax_responses").update({ action_taken: actionTaken, processed_at: new Date().toISOString() }).eq("id", taxResponse.id);
  }

  return { id: taxResponse.id, classification: classification.classification, confidence: classification.confidence_score, action: actionTaken, requires_review: requiresManualReview };
}

// ─── IMAP helpers ─────────────────────────────────────────────────────────────

async function ensureFolder(client: ImapFlow, folder: string): Promise<void> {
  try { await client.mailboxCreate(folder); } catch (_) {}
}

// ─── Main handler ─────────────────────────────────────────────────────────────

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (!isAuthorized(req)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }),
      { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const IONOS_USER = Deno.env.get("IONOS_SMTP_USER");
  const IONOS_PASS = Deno.env.get("IONOS_SMTP_PASSWORD");
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");

  if (!IONOS_USER || !IONOS_PASS || !LOVABLE_API_KEY || !RESEND_API_KEY) {
    return new Response(JSON.stringify({ error: "Missing env vars" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  const { data: centresData } = await supabase
    .from("centres_impots").select("email_reclamation").not("email_reclamation", "is", null);
  const knownSipEmails = new Set<string>(
    (centresData ?? []).map((c: { email_reclamation: string }) => c.email_reclamation?.toLowerCase()).filter(Boolean)
  );

  const summary = { processed: 0, skipped_sender: 0, skipped_duplicate: 0, errors: [] as string[] };

  const client = new ImapFlow({
    host: IMAP_HOST, port: IMAP_PORT, secure: true,
    auth: { user: IONOS_USER, pass: IONOS_PASS }, logger: false,
  });

  try {
    await client.connect();
    console.log("[poll-ionos-inbox] Connected to IMAP");
    await ensureFolder(client, TRAITES_FOLDER);
    const lock = await client.getMailboxLock("INBOX");

    try {
      const uids: number[] = await client.search({ seen: false }, { uid: true });
      console.log(`[poll-ionos-inbox] Found ${uids.length} unseen message(s)`);

      if (uids.length === 0) {
        lock.release();
        await client.logout();
        return new Response(JSON.stringify({ ...summary, message: "No new messages" }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }

      for await (const msg of client.fetch(uids, { source: true, uid: true }, { uid: true })) {
        let fromAddress = "";
        let messageId = "";
        try {
          const parsed = await simpleParser(msg.source as Buffer);
          fromAddress = parsed.from?.value?.[0]?.address?.toLowerCase() ?? "";
          messageId = parsed.messageId ?? `uid-${msg.uid}`;

          const isDgfip = ALLOWED_SENDER_PATTERN.test(fromAddress);
          const isKnownSip = knownSipEmails.has(fromAddress);

          if (!isDgfip && !isKnownSip) {
            console.log(`[poll-ionos-inbox] Skipping non-SIP sender: ${fromAddress}`);
            summary.skipped_sender++;
            await client.messageFlagsAdd(msg.uid, ["\\Seen"], { uid: true });
            continue;
          }

          const result = await processTaxEmail({
            fromEmail: fromAddress,
            subject: parsed.subject ?? "",
            bodyText: parsed.text ?? "",
            bodyHtml: parsed.html || "",
            receivedAt: (parsed.date ?? new Date()).toISOString(),
            ionosMessageId: messageId,
            source: "ionos_poll",
            rawPayload: { messageId, from: fromAddress, subject: parsed.subject, receivedAt: (parsed.date ?? new Date()).toISOString() },
          }, supabase, LOVABLE_API_KEY, RESEND_API_KEY);

          if (result.action === "skipped_duplicate") {
            summary.skipped_duplicate++;
          } else {
            summary.processed++;
          }

          await client.messageFlagsAdd(msg.uid, ["\\Seen"], { uid: true });
          await client.messageMove(msg.uid, TRAITES_FOLDER, { uid: true });
        } catch (msgError) {
          const errMsg = `UID ${msg.uid} (${fromAddress}): ${(msgError as Error).message}`;
          console.error(`[poll-ionos-inbox] ${errMsg}`);
          summary.errors.push(errMsg);
          // leave unread → retry next poll
        }
      }
    } finally {
      lock.release();
    }
    await client.logout();
  } catch (connectionError) {
    try { await client.logout(); } catch (_) {}
    return new Response(
      JSON.stringify({ error: "IMAP connection failed", detail: (connectionError as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  return new Response(JSON.stringify(summary),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
});
