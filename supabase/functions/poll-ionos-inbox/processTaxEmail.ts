import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TaxEmailInput {
  fromEmail: string;
  subject: string;
  bodyText: string;
  bodyHtml?: string;
  receivedAt?: string;
  ionosMessageId?: string | null;
  source: "resend_webhook" | "ionos_poll";
  rawPayload?: unknown;
}

export interface ClassificationResult {
  classification: string;
  confidence_score: number;
  extracted_amount: number | null;
  ai_summary: string;
  rejection_reasons: string[];
  missing_documents: string[];
}

export interface ProcessResult {
  id: string;
  classification: string;
  confidence: number;
  action: string;
  requires_review: boolean;
}

// ─── Reference extraction ─────────────────────────────────────────────────────

export function findReferenceInterne(subject: string, body: string): string | null {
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

export async function classifyWithAI(
  subject: string,
  bodyText: string,
  lovableApiKey: string
): Promise<ClassificationResult> {
  const response = await fetch(
    "https://ai.gateway.lovable.dev/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableApiKey}`,
        "Content-Type": "application/json",
      },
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
                    enum: [
                      "acceptation_totale",
                      "acceptation_partielle",
                      "rejet",
                      "demande_pieces",
                      "autre",
                    ],
                  },
                  confidence_score: {
                    type: "number",
                    description: "Score de confiance entre 0 et 1",
                  },
                  extracted_amount: {
                    type: "number",
                    description: "Montant du dégrèvement en euros, null si non mentionné",
                  },
                  ai_summary: {
                    type: "string",
                    description: "Résumé en français de la réponse (max 200 mots)",
                  },
                  rejection_reasons: {
                    type: "array",
                    items: { type: "string" },
                    description: "Motifs de rejet si applicable",
                  },
                  missing_documents: {
                    type: "array",
                    items: { type: "string" },
                    description: "Documents manquants demandés si applicable",
                  },
                },
                required: ["classification", "confidence_score", "ai_summary"],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: {
          type: "function",
          function: { name: "classify_tax_response" },
        },
      }),
    }
  );

  if (!response.ok) {
    const text = await response.text();
    console.error("[processTaxEmail] AI gateway error:", response.status, text);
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

// ─── Main processing logic ────────────────────────────────────────────────────

export async function processTaxEmail(
  input: TaxEmailInput,
  supabase: SupabaseClient,
  lovableApiKey: string,
  resendApiKey: string
): Promise<ProcessResult> {
  const { fromEmail, subject, bodyText, bodyHtml, receivedAt, ionosMessageId, source, rawPayload } = input;

  // 1. Dedup check for IMAP-sourced emails
  if (ionosMessageId) {
    const { data: existing } = await supabase
      .from("tax_responses")
      .select("id")
      .eq("ionos_message_id", ionosMessageId)
      .maybeSingle();

    if (existing) {
      console.log(`[processTaxEmail] Already processed message ${ionosMessageId}, skipping`);
      return {
        id: existing.id,
        classification: "duplicate",
        confidence: 1,
        action: "skipped_duplicate",
        requires_review: false,
      };
    }
  }

  // 2. Find matching reclamation via reference_interne
  const ref = findReferenceInterne(subject, bodyText);
  let reclamation: Record<string, unknown> | null = null;
  let dossier: Record<string, unknown> | null = null;

  if (ref) {
    console.log(`[processTaxEmail] Found reference: ${ref}`);
    const { data } = await supabase
      .from("reclamations")
      .select(
        "id, reference_interne, statut, email_destinataire, relances_en_pause, dossiers_taxe_fonciere(id, email, status, user_id)"
      )
      .ilike("reference_interne", `%${ref}%`)
      .limit(1)
      .maybeSingle();

    if (data) {
      reclamation = data;
      dossier = data.dossiers_taxe_fonciere as Record<string, unknown>;
    }
  }

  // Fallback: match by sender email against email_destinataire
  if (!reclamation && fromEmail) {
    console.log(`[processTaxEmail] Trying email fallback: ${fromEmail}`);
    const { data } = await supabase
      .from("reclamations")
      .select(
        "id, reference_interne, statut, email_destinataire, relances_en_pause, dossiers_taxe_fonciere(id, email, status, user_id)"
      )
      .eq("email_destinataire", fromEmail)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (data) {
      reclamation = data;
      dossier = data.dossiers_taxe_fonciere as Record<string, unknown>;
    }
  }

  // 3. AI classification
  let classification: ClassificationResult;
  try {
    classification = await classifyWithAI(subject, bodyText, lovableApiKey);
    console.log(
      `[processTaxEmail] AI classification: ${classification.classification} (${classification.confidence_score})`
    );
  } catch (aiError) {
    console.error("[processTaxEmail] AI classification failed:", aiError);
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

  // 4. Insert tax_response row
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
    console.error("[processTaxEmail] Insert error:", insertError);
    throw insertError;
  }

  // 5. Automated actions (high-confidence + matched reclamation only)
  let actionTaken = "stored";

  if (reclamation && !requiresManualReview) {
    const { Resend } = await import("npm:resend@2.0.0");
    const resend = new Resend(resendApiKey);

    if (
      classification.classification === "acceptation_totale" ||
      classification.classification === "acceptation_partielle"
    ) {
      const montant = classification.extracted_amount || 0;
      const commission = montant * 0.3;

      await supabase
        .from("reclamations")
        .update({
          statut: classification.classification === "acceptation_totale" ? "accepte" : "accepte_partiel",
          montant_degrevement: montant,
          commission_calculee: commission,
          date_reponse: new Date().toISOString(),
          notes: classification.ai_summary,
        })
        .eq("id", reclamation.id);

      if (dossier) {
        await supabase
          .from("dossiers_taxe_fonciere")
          .update({ status: "success" })
          .eq("id", dossier.id);
      }

      actionTaken = `status_updated_${classification.classification}`;

      if (dossier?.email) {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const { error: notifyErr } = await (
          createClient(supabaseUrl, supabaseServiceKey)
        ).functions.invoke("notify-owner-response", {
          body: {
            ownerEmail: dossier.email,
            classification: classification.classification,
            summary: classification.ai_summary,
            amount: montant,
            dossierId: dossier.id,
            referenceInterne: reclamation.reference_interne,
          },
        });
        if (notifyErr) console.error("[processTaxEmail] notify-owner-response failed:", notifyErr);
      }
    } else if (classification.classification === "rejet") {
      await supabase
        .from("reclamations")
        .update({
          statut: "rejete",
          date_reponse: new Date().toISOString(),
          notes: classification.ai_summary,
        })
        .eq("id", reclamation.id);

      if (dossier) {
        await supabase
          .from("dossiers_taxe_fonciere")
          .update({ status: "rejected" })
          .eq("id", dossier.id);
      }

      actionTaken = "status_updated_rejet";

      if (dossier?.email) {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const { error: notifyErr } = await (
          createClient(supabaseUrl, supabaseServiceKey)
        ).functions.invoke("notify-owner-response", {
          body: {
            ownerEmail: dossier.email,
            classification: "rejet",
            summary: classification.ai_summary,
            amount: 0,
            dossierId: dossier.id,
            referenceInterne: reclamation.reference_interne,
          },
        });
        if (notifyErr) console.error("[processTaxEmail] notify-owner-response failed (rejet):", notifyErr);
      }
    } else if (classification.classification === "demande_pieces") {
      await supabase
        .from("reclamations")
        .update({
          statut: "demande_pieces",
          notes: `Documents demandés: ${classification.missing_documents.join(", ")}`,
        })
        .eq("id", reclamation.id);

      actionTaken = "demande_pieces_flagged";

      if (dossier?.email) {
        const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
        const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
        const { error: notifyErr } = await (
          createClient(supabaseUrl, supabaseServiceKey)
        ).functions.invoke("notify-owner-response", {
          body: {
            ownerEmail: dossier.email,
            classification: "demande_pieces",
            summary: classification.ai_summary,
            missingDocuments: classification.missing_documents,
            dossierId: dossier.id,
            referenceInterne: reclamation.reference_interne,
          },
        });
        if (notifyErr) console.error("[processTaxEmail] notify-owner-response failed (demande_pieces):", notifyErr);
      }
    }

    // Always pause relances on any response from the tax authority
    await supabase
      .from("reclamations")
      .update({
        relances_en_pause: true,
        pause_relance_raison: `Réponse reçue le ${new Date().toISOString()} — ${classification.classification}`,
      })
      .eq("id", reclamation.id);

    await supabase
      .from("tax_responses")
      .update({
        action_taken: actionTaken,
        processed_at: new Date().toISOString(),
      })
      .eq("id", taxResponse.id);
  }

  console.log(`[processTaxEmail] Done. Action: ${actionTaken}, Review: ${requiresManualReview}`);

  return {
    id: taxResponse.id,
    classification: classification.classification,
    confidence: classification.confidence_score,
    action: actionTaken,
    requires_review: requiresManualReview,
  };
}
