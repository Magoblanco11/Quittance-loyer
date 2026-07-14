import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ADEMEDPEData {
  numero_dpe: string;
  etiquette_dpe: string;
  date_reception_dpe: string;
  periode_construction: string;
  type_batiment: string;
  surface_habitable_logement: number;
  consommation_energie: number;
  emission_ges: number;
}

// Helper function to find the correct DPE dataset from catalog
async function findDPEDataset(): Promise<string> {
  try {
    console.log('📚 Recherche du dataset DPE dans le catalogue ADEME...');
    const catalogResponse = await fetch('https://data.ademe.fr/data-fair/api/v1/catalog/datasets?q=dpe+existant', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (catalogResponse.ok) {
      const catalogData = await catalogResponse.json();
      
      // Find DPE dataset for existing buildings
      const dpeDataset = catalogData.results?.find((ds: any) => 
        ds.slug?.includes('dpe') && 
        (ds.slug?.includes('existant') || ds.title?.toLowerCase().includes('existant'))
      );

      if (dpeDataset) {
        console.log('✅ Dataset trouvé:', dpeDataset.slug);
        return dpeDataset.slug;
      }
    }
  } catch (error) {
    console.warn('⚠️ Erreur catalogue, utilisation du dataset par défaut:', error);
  }
  
  // Fallback to known dataset
  return 'dpe03existant';
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { numeroDPE } = await req.json();
    
    if (!numeroDPE || typeof numeroDPE !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Numéro DPE requis' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('🔍 Recherche DPE ADEME pour le numéro:', numeroDPE);

    // Find the correct dataset dynamically
    const datasetSlug = await findDPEDataset();
    const ademeApiUrl = `https://data.ademe.fr/data-fair/api/v1/datasets/${datasetSlug}/lines`;
    
    const queryParams = new URLSearchParams({
      size: '1',
      select: 'numero_dpe,etiquette_dpe,date_reception_dpe,periode_construction,type_batiment,surface_habitable_logement,consommation_energie,emission_ges',
      qs: `numero_dpe:"${numeroDPE}"`
    });

    console.log('📡 Appel API ADEME:', `${ademeApiUrl}?${queryParams.toString()}`);

    const response = await fetch(`${ademeApiUrl}?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.error('❌ Erreur API ADEME:', response.status, response.statusText);
      return new Response(
        JSON.stringify({ 
          success: false,
          error: `Erreur API ADEME: ${response.status}` 
        }),
        {
          status: response.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const data = await response.json();
    
    console.log('📊 Réponse API ADEME:', JSON.stringify(data, null, 2));

    if (!data.results || data.results.length === 0) {
      console.log('❌ Aucun DPE trouvé pour ce numéro');
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Aucun DPE trouvé avec ce numéro' 
        }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const dpeData: ADEMEDPEData = data.results[0];
    
    console.log('✅ DPE trouvé:', dpeData);

    return new Response(
      JSON.stringify({ 
        success: true,
        dpe: {
          numeroDPE: dpeData.numero_dpe,
          etiquetteDPE: dpeData.etiquette_dpe,
          dateReceptionDPE: dpeData.date_reception_dpe,
          periodeConstruction: dpeData.periode_construction,
          typeBatiment: dpeData.type_batiment,
          surfaceHabitable: dpeData.surface_habitable_logement,
          consommationEnergie: dpeData.consommation_energie,
          emissionGES: dpeData.emission_ges,
          source: 'ADEME_PUBLIC_API'
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('❌ Erreur recherche DPE ADEME:', error);
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
