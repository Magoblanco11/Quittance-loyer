import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';
import { verifyUnsubscribeToken } from "../_shared/unsubscribeToken.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { token } = await req.json();

    if (!token || typeof token !== 'string') {
      return new Response(
        JSON.stringify({ error: "Token manquant" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const unsubscribeSecret = Deno.env.get('UNSUBSCRIBE_SECRET');
    if (!unsubscribeSecret) {
      console.error('[unsubscribe] UNSUBSCRIBE_SECRET not configured');
      return new Response(
        JSON.stringify({ error: "Server configuration error" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Vérifier la signature HMAC du token (anti-forge)
    const dossierId = await verifyUnsubscribeToken(token, unsubscribeSecret);
    if (!dossierId) {
      return new Response(
        JSON.stringify({ error: "Token invalide" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Valider format UUID (défense en profondeur)
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(dossierId)) {
      return new Response(
        JSON.stringify({ error: "Token invalide" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Récupérer le dossier
    const { data: dossier, error: fetchError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id, annexe_surfaces')
      .eq('id', dossierId)
      .single();

    if (fetchError || !dossier) {
      return new Response(
        JSON.stringify({ error: "Dossier introuvable" }),
        { status: 404, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Poser le flag opt-out dans annexe_surfaces
    const updatedAnnexe = {
      ...(dossier.annexe_surfaces ?? {}),
      reminder_opt_out: true,
      reminder_opt_out_at: new Date().toISOString(),
    };

    const { error: updateError } = await supabase
      .from('dossiers_taxe_fonciere')
      .update({ annexe_surfaces: updatedAnnexe })
      .eq('id', dossierId);

    if (updateError) {
      console.error('[unsubscribe] Update error:', updateError);
      return new Response(
        JSON.stringify({ error: "Erreur lors de la désinscription" }),
        { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    console.log(`[unsubscribe] Opt-out enregistré pour dossier ${dossierId}`);

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error('[unsubscribe] Error:', error);
    return new Response(
      JSON.stringify({ error: "Une erreur est survenue" }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
