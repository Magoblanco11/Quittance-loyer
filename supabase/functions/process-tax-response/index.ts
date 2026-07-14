import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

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
    console.error("[process-tax-response] AI gateway error:", response.status, text);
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
): Promise<{ id: string; classification: string; confidence: number; action: string; requires_review: boolean }> {
  const { fromEmail, subject, bodyText, bodyHtml, receivedAt, ionosMessageId, source, rawPayload } = input;

  // Dedup check
  if (ionosMessageId) {
    const { data: existing } = await supabase
      .from("tax_responses").select("id").eq("ionos_message_id", ionosMessageId).maybeSingle();
    if (existing) {
      return { id: existing.id, classification: "duplicate", confidence: 1, action: "skipped_duplicate", requires_review: false };
    }
  }

  // Find matching reclamation
  const ref = findReferenceInterne(subject, bodyText);
  let reclamation: Record<string, unknown> | null = null;
  let dossier: Record<string, unknown> | null = null;

  if (ref) {
    console.log(`[process-tax-response] Found reference: ${ref}`);
    const { data } = await supabase
      .from("reclamations")
      .select("id, reference_interne, statut, email_destinataire, relances_en_pause, dossiers_taxe_fonciere(id, email, status, user_id)")
      .ilike("reference_interne", `%${ref}%`)
      .limit(1).maybeSingle();
    if (data) { reclamation = data; dossier = data.dossiers_taxe_fonciere as Record<string, unknown>; }
  }

  if (!reclamation && fromEmail) {
    console.log(`[process-tax-response] Trying email fallback: ${fromEmail}`);
    const { data } = await supabase
      .from("reclamations")
      .select("id, reference_interne, statut, email_destinataire, relances_en_pause, dossiers_taxe_fonciere(id, email, status, user_id)")
      .eq("email_destinataire", fromEmail)
      .order("created_at", { ascending: false })
      .limit(1).maybeSingle();
    if (data) { reclamation = data; dossier = data.dossiers_taxe_fonciere as Record<string, unknown>; }
  }

  // AI classification
  let classification: ClassificationResult;
  try {
    classification = await classifyWithAI(subject, bodyText, lovableApiKey);
    console.log(`[process-tax-response] Classification: ${classification.classification} (${classification.confidence_score})`);
  } catch (aiError) {
    console.error("[process-tax-response] AI failed:", aiError);
    classification = {
      classification: "autre", confidence_score: 0, extracted_amount: null,
      ai_summary: "Classification automatique échouée. Revue manuelle nécessaire.",
      rejection_reasons: [], missing_documents: [],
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
    .from("tax_responses").insert(insertPayload).select("id").single();
  if (insertError) {
    console.error("[process-tax-response] Insert error:", insertError);
    throw insertError;
  }

  // Automated actions
  let actionTaken = "stored";

  if (reclamation && !requiresManualReview) {
    const { Resend } = await import("npm:resend@2.0.0");
    const resend = new Resend(resendApiKey);
    const adminClient = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    if (classification.classification === "acceptation_totale" || classification.classification === "acceptation_partielle") {
      const montant = classification.extracted_amount || 0;
      await supabase.from("reclamations").update({
        statut: classification.classification === "acceptation_totale" ? "accepte" : "accepte_partiel",
        montant_degrevement: montant, commission_calculee: montant * 0.3,
        date_reponse: new Date().toISOString(), notes: classification.ai_summary,
      }).eq("id", reclamation.id);
      if (dossier) await supabase.from("dossiers_taxe_fonciere").update({ status: "success" }).eq("id", dossier.id);
      actionTaken = `status_updated_${classification.classification}`;
      if (dossier?.email) {
        const { error: notifyErr } = await adminClient.functions.invoke("notify-owner-response", {
          body: { ownerEmail: dossier.email, classification: classification.classification, summary: classification.ai_summary, amount: montant, dossierId: dossier.id, referenceInterne: reclamation.reference_interne },
        });
        if (notifyErr) console.error("[process-tax-response] notify-owner-response failed:", notifyErr);
      }
    } else if (classification.classification === "rejet") {
      await supabase.from("reclamations").update({ statut: "rejete", date_reponse: new Date().toISOString(), notes: classification.ai_summary }).eq("id", reclamation.id);
      if (dossier) await supabase.from("dossiers_taxe_fonciere").update({ status: "rejected" }).eq("id", dossier.id);
      actionTaken = "status_updated_rejet";
      if (dossier?.email) {
        const { error: notifyErr } = await adminClient.functions.invoke("notify-owner-response", {
          body: { ownerEmail: dossier.email, classification: "rejet", summary: classification.ai_summary, amount: 0, dossierId: dossier.id, referenceInterne: reclamation.reference_interne },
        });
        if (notifyErr) console.error("[process-tax-response] notify-owner-response failed (rejet):", notifyErr);
      }
    } else if (classification.classification === "demande_pieces") {
      await supabase.from("reclamations").update({ statut: "demande_pieces", notes: `Documents demandés: ${classification.missing_documents.join(", ")}` }).eq("id", reclamation.id);
      actionTaken = "demande_pieces_flagged";
      if (dossier?.email) {
        const { error: notifyErr } = await adminClient.functions.invoke("notify-owner-response", {
          body: { ownerEmail: dossier.email, classification: "demande_pieces", summary: classification.ai_summary, missingDocuments: classification.missing_documents, dossierId: dossier.id, referenceInterne: reclamation.reference_interne },
        });
        if (notifyErr) console.error("[process-tax-response] notify-owner-response failed (demande_pieces):", notifyErr);
      }
    }

    // Always pause relances
    await supabase.from("reclamations").update({
      relances_en_pause: true,
      pause_relance_raison: `Réponse reçue le ${new Date().toISOString()} — ${classification.classification}`,
    }).eq("id", reclamation.id);

    await supabase.from("tax_responses").update({ action_taken: actionTaken, processed_at: new Date().toISOString() }).eq("id", taxResponse.id);
  }

  console.log(`[process-tax-response] Done. Action: ${actionTaken}, Review: ${requiresManualReview}`);
  return { id: taxResponse.id, classification: classification.classification, confidence: classification.confidence_score, action: actionTaken, requires_review: requiresManualReview };
}

// ─── Svix signature verification ─────────────────────────────────────────────

async function verifySvixSignature(req: Request, rawBody: string): Promise<boolean> {
  const secret = Deno.env.get("RESEND_WEBHOOK_SECRET");
  if (!secret) { console.error("[process-tax-response] RESEND_WEBHOOK_SECRET not configured"); return false; }

  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) { console.error("[process-tax-response] Missing svix headers"); return false; }

  const timestampSeconds = parseInt(svixTimestamp, 10);
  if (isNaN(timestampSeconds) || Math.abs(Math.floor(Date.now() / 1000) - timestampSeconds) > 300) {
    console.error("[process-tax-response] Timestamp too old or invalid"); return false;
  }

  const secretBytes = Uint8Array.from(atob(secret.replace(/^whsec_/, "")), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("raw", secretBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const signatureBytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${svixId}.${svixTimestamp}.${rawBody}`));
  const computedSig = "v1," + btoa(String.fromCharCode(...new Uint8Array(signatureBytes)));
  return svixSignature.split(" ").some((sig) => sig === computedSig);
}

// ─── Main handler ─────────────────────────────────────────────────────────────

serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const rawBody = await req.text();
    if (!await verifySvixSignature(req, rawBody)) {
      console.error("[process-tax-response] Invalid webhook signature");
      return new Response(JSON.stringify({ error: "Invalid signature" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");
    const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
    if (!RESEND_API_KEY) throw new Error("RESEND_API_KEY not configured");

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
    const payload = JSON.parse(rawBody);
    console.log("[process-tax-response] Received verified webhook payload");

    const result = await processTaxEmail({
      fromEmail: payload.from || payload.sender || "",
      subject: payload.subject || "",
      bodyText: payload.text || payload.plain || "",
      bodyHtml: payload.html || "",
      source: "resend_webhook",
      rawPayload: payload,
    }, supabase, LOVABLE_API_KEY, RESEND_API_KEY);

    return new Response(
      JSON.stringify({ success: true, id: result.id, classification: result.classification, confidence: result.confidence, action: result.action, requires_review: result.requires_review }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[process-tax-response] Error:", error);
    return new Response(JSON.stringify({ error: "Une erreur est survenue lors du traitement." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
