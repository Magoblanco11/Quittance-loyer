import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface GetCentreRequest {
  departement?: string;
  codePostal?: string;
}

function extractDepartement(codePostal: string): string {
  if (!codePostal || codePostal.length < 2) return '';
  if (codePostal.startsWith('97')) return codePostal.substring(0, 3);
  if (codePostal.startsWith('20')) {
    const num = parseInt(codePostal.substring(0, 5));
    return num < 20200 ? '2A' : '2B';
  }
  return codePostal.substring(0, 2);
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Vérifier l'identité de l'appelant via son JWT (anon-key client).
    // centres_impots SELECT est restreint aux utilisateurs authentifiés (RLS) :
    // on exige un JWT valide avant tout accès, puis on utilise le service_role
    // uniquement pour la lecture interne.
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseUser = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } }
    });
    const { data: { user }, error: authError } = await supabaseUser.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const { departement, codePostal }: GetCentreRequest = await req.json();

    if (!departement && !codePostal) {
      return new Response(
        JSON.stringify({ error: "departement ou codePostal requis" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const CENTRE_COLUMNS = "id, departement, nom, adresse_postale, code_postal_prefix, email_reclamation, email_sdif, telephone";

  // Déterminer le département (gestion Corse et DOM-TOM)
    const dept = departement || (codePostal ? extractDepartement(codePostal) : null);
    
    if (!dept) {
      return new Response(
        JSON.stringify({ error: "Impossible de déterminer le département" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Chercher d'abord par code postal précis si fourni
    if (codePostal) {
      // Chercher par préfixe de code postal
      const { data: centreByCP } = await supabase
        .from('centres_impots')
        .select(CENTRE_COLUMNS)
        .eq('code_postal_prefix', codePostal.substring(0, 5))
        .single();

      if (centreByCP) {
        return new Response(
          JSON.stringify({ centre: centreByCP }),
          { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
    }

    // Sinon chercher par département
    const { data: centreByDept, error } = await supabase
      .from('centres_impots')
      .select(CENTRE_COLUMNS)
      .eq('departement', dept)
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error("Error fetching centre:", error);
    }

    if (centreByDept) {
      return new Response(
        JSON.stringify({ centre: centreByDept }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Aucun centre trouvé
    return new Response(
      JSON.stringify({ 
        centre: null, 
        message: `Aucun centre des impôts configuré pour le département ${dept}` 
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );

  } catch (error: any) {
    console.error("Error in get-centre-impots:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
