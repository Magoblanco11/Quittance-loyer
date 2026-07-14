import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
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

    // Admin check (direct query — service role doesn't pass JWT context to has_role)
    const { data: adminRoleData } = await supabase
      .from("user_roles")
      .select("id")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!adminRoleData) {
      return new Response(JSON.stringify({ error: "Forbidden — admin uniquement" }), {
        status: 403, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const body = await req.json();
    const { email, address, postalCode, city, taxeActuelle, taxeEstimee, taxYear } = body;

    if (!email || !EMAIL_REGEX.test(email)) {
      return new Response(JSON.stringify({ error: "Email invalide" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (!address || !postalCode || !city) {
      return new Response(JSON.stringify({ error: "Adresse incomplète" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }
    if (typeof taxeActuelle !== "number" || typeof taxeEstimee !== "number") {
      return new Response(JSON.stringify({ error: "Montants de taxe invalides" }), {
        status: 400, headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const totalDifference = taxeActuelle - taxeEstimee;

    const { data: dossier, error: insertError } = await supabase
      .from("dossiers_taxe_fonciere")
      .insert({
        email,
        address,
        postal_code: postalCode,
        city,
        status: "analyzed",
        email_verified: true,
        user_id: null,
        current_tax_amount: taxeActuelle,
        tax_year: taxYear ?? 2026,
        property_type: "house",
        annexe_surfaces: {
          vlc_result: {
            totalDifference,
            taxActuelle: taxeActuelle,
            taxEstimee: taxeEstimee,
          },
        },
      })
      .select("id")
      .single();

    if (insertError || !dossier) {
      console.error("Insert error:", insertError);
      throw new Error(insertError?.message ?? "Échec création dossier");
    }

    return new Response(JSON.stringify({ success: true, id: dossier.id }), {
      status: 200, headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (err) {
    console.error("admin-create-prospect error:", err);
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Erreur inconnue" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  }
});
