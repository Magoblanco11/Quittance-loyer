import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Count dossiers
    const { count: dossiersCount, error: dossiersError } = await supabase
      .from('dossiers_taxe_fonciere')
      .select('id', { count: 'exact', head: true });

    if (dossiersError) {
      console.error('Error counting dossiers:', dossiersError);
      throw dossiersError;
    }

    // Removed: verified emails count and mandates count (sensitive business metrics)

    // Only expose aggregated, non-sensitive counts
    const stats = {
      dossiersCount: dossiersCount || 0,
      lastUpdated: new Date().toISOString(),
    };

    console.log('Public stats fetched:', stats);

    return new Response(JSON.stringify(stats), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });
  } catch (error) {
    console.error('Error in get-stats-public:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch stats' }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
