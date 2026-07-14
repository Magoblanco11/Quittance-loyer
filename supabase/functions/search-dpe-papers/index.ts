import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { address, postalCode } = await req.json();
    
    if (!address || !postalCode) {
      return new Response(
        JSON.stringify({ error: 'Adresse et code postal requis' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Recherche DPE Papers Immo');

    // Simulation d'une recherche via Papers Immo
    // En production, il faudrait intégrer avec leur API
    const mockDPE = {
      adresse: address,
      codePostal: postalCode,
      ville: 'Ville extraite',
      etiquetteEnergie: 'C',
      etiquetteGES: 'C', 
      consommationEnergie: 150,
      surfaceHabitable: 90,
      typeLogement: 'APPARTEMENT',
      anneeConstruction: 1995,
      systemesChauffage: ['Électrique'],
      isolationMurs: 'Bien isolé',
      isolationToiture: 'Bien isolé',
      typeVitrage: 'Double vitrage performant'
    };

    return new Response(
      JSON.stringify({ 
        success: true,
        dpe: mockDPE,
        source: 'PAPERS_IMMO_SIMULATION'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Erreur recherche Papers Immo:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Erreur lors de la recherche Papers Immo',
        details: error instanceof Error ? error.message : 'Erreur inconnue'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});