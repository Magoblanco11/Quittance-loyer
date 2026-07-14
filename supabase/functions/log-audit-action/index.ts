import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AuditActionRequest {
  action: string;
  data: Record<string, unknown>;
}

// Whitelist of allowed audit actions to prevent log poisoning.
// Add new actions here when introducing new tracked user events.
const ALLOWED_ACTIONS = new Set([
  // Dossier lifecycle
  "dossier_created",
  "dossier_created_rvl",
  "dossier_submitted",
  "dossier_synced",
  // Mandate & contract
  "mandate_signed",
  "mandate_viewed",
  "CONTRACT_ACCEPTED",
  "MANDATE_SIGNED",
  // Reclamation
  "reclamation_sent",
  // Documents
  "document_uploaded",
  "document_deleted",
  "dpe_confirmed",
  "dpe_refused",
  "dpe_auto_found",
  "dpe_search_error",
  // Address validation
  "address_validated",
  "address_validation_error",
  "address_manual_validated",
  "address_manual_fallback",
  // Auth
  "email_verified",
  "user_login",
  "user_logout",
  // Profile & payment
  "profile_updated",
  "payment_initiated",
  "payment_completed",
]);

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Authorization header required" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Verify the user JWT using anon key client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await anonClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Invalid or expired token" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const body: AuditActionRequest = await req.json();
    const { action, data } = body;

    if (!action || !ALLOWED_ACTIONS.has(action)) {
      return new Response(
        JSON.stringify({ error: `Action '${action}' is not allowed` }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Capture real IP from edge headers (not user-supplied)
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
      req.headers.get("cf-connecting-ip") ||
      "unknown";

    const userAgent = req.headers.get("user-agent") || "";

    // Write via service_role — bypasses RLS, user cannot fabricate entries
    const serviceClient = createClient(
      supabaseUrl,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { error: insertError } = await serviceClient
      .from("audit_log")
      .insert({
        user_id: user.id,
        email: user.email ?? "",
        action,
        data: data ?? {},
        timestamp_utc: new Date().toISOString(),
        ip_address: ip,
        user_agent: userAgent,
      });

    if (insertError) {
      console.error("audit_log insert error:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to log action" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    return new Response(
      JSON.stringify({ ok: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal server error";
    console.error("log-audit-action error:", message);
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
