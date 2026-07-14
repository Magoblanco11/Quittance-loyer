import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface DPEData {
  surface_habitable_totale?: number;
  surfaces_par_pieces?: { [key: string]: number };
  etat_energetique?: string;
  classe_energie?: string;
  annee_construction?: number;
  type_chauffage?: string;
  type_isolation?: string;
  consommation_energie?: number;
  observations?: string[];
  defauts_detectes?: string[];
  coefficients_appliques?: { [key: string]: number };
  abattement_total?: number;
  valeur_locative_initiale?: number;
  valeur_locative_corrigee?: number;
  surface_reference_m2?: number;
  pieces?: { [key: string]: number };
  classe_energetique?: string;
  defauts?: string[];
  edited_surface?: boolean;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Auth: require valid JWT
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const anonClient = createClient(
      supabaseUrl,
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await anonClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const authUserId = userData.user.id;

    const { dossier_id, file_path } = await req.json();

    console.log('Processing DPE for dossier:', dossier_id, 'file:', file_path, 'user:', authUserId);

    // Ownership: verify user owns dossier (unless temp processing)
    if (dossier_id !== 'temp') {
      const { data: dossier, error: ownErr } = await supabase
        .from('dossiers_taxe_fonciere')
        .select('user_id')
        .eq('id', dossier_id)
        .maybeSingle();
      if (ownErr || !dossier || dossier.user_id !== authUserId) {
        return new Response(JSON.stringify({ success: false, error: 'Forbidden' }), {
          status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // Validate file_path is within user's own folder
    if (typeof file_path !== 'string' || !file_path.startsWith(`${authUserId}/`)) {
      return new Response(JSON.stringify({ success: false, error: 'Forbidden file path' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Download file from storage
    const { data: fileData, error: downloadError } = await supabase.storage
      .from('dpe-documents')
      .download(file_path);

    if (downloadError) {
      throw new Error(`Error downloading file: ${downloadError.message}`);
    }

    // Simulate OCR/NLP processing (in real implementation, use Tesseract.js or external API)
    const extractedData = await simulateDPEExtraction(fileData);

    // Only update dossier if it's not a temporary processing
    if (dossier_id !== 'temp') {
      const { error: updateError } = await supabase
        .from('dossiers_taxe_fonciere')
        .update({
          dpe_extracted_data: extractedData,
          updated_at: new Date().toISOString()
        })
        .eq('id', dossier_id);

      if (updateError) {
        throw new Error(`Error updating dossier: ${updateError.message}`);
      }
    }

    console.log('DPE processing completed for dossier:', dossier_id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        extracted_data: extractedData,
        message: 'DPE traité avec succès'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in process-dpe function:', error);
    return new Response(
      JSON.stringify({ 
        error: error instanceof Error ? error.message : 'Erreur inconnue',
        success: false 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

// Coefficients de pondération fiscale selon la classe énergétique
const COEFFICIENTS_ENERGETIQUES = {
  'A': 0,
  'B': 0,
  'C': -2,
  'D': -5,
  'E': -10,
  'F': -15,
  'G': -20
};

// Coefficients pour les défauts structurels (cumulables, plafonnés à -30%)
const COEFFICIENTS_DEFAUTS = {
  'simple vitrage': -5,
  'isolation insuffisante': -10,
  'chauffage vétuste': -7,
  'humidité': -10,
  'défaut majeur salubrité': -15
};

function calculateVLCCorrection(dpeData: any) {
  const surface = dpeData.surface_habitable_totale || 94;
  const classeEnergie = dpeData.classe_energie || dpeData.etat_energetique;
  
  // Calcul VLC initiale (estimation simplifiée basée sur la surface)
  const vlcInitiale = Math.round(surface * 50); // €50/m² estimation base
  
  // Coefficient classe énergétique
  const coefficientEnergie = COEFFICIENTS_ENERGETIQUES[classeEnergie as keyof typeof COEFFICIENTS_ENERGETIQUES] || 0;
  
  // Détection automatique des défauts basée sur les données DPE
  const defauts: string[] = [];
  const coefficientsAppliques: { [key: string]: number } = {
    classe_energetique: coefficientEnergie
  };
  
  // Détection défauts via type_isolation et observations
  if (dpeData.type_isolation?.toLowerCase().includes('simple vitrage') || 
      dpeData.observations?.some((obs: string) => obs.toLowerCase().includes('simple vitrage'))) {
    defauts.push('simple vitrage');
    coefficientsAppliques.simple_vitrage = COEFFICIENTS_DEFAUTS['simple vitrage'];
  }
  
  if (dpeData.type_isolation?.toLowerCase().includes('insuffisant') ||
      dpeData.observations?.some((obs: string) => obs.toLowerCase().includes('mauvaise isolation'))) {
    defauts.push('isolation insuffisante');
    coefficientsAppliques.isolation_insuffisante = COEFFICIENTS_DEFAUTS['isolation insuffisante'];
  }
  
  if (dpeData.type_chauffage?.toLowerCase().includes('ancien') ||
      dpeData.type_chauffage?.toLowerCase().includes('vétuste') ||
      dpeData.observations?.some((obs: string) => obs.toLowerCase().includes('chauffage peu performant'))) {
    defauts.push('chauffage vétuste');
    coefficientsAppliques.chauffage_vetuste = COEFFICIENTS_DEFAUTS['chauffage vétuste'];
  }
  
  if (dpeData.observations?.some((obs: string) => obs.toLowerCase().includes('humidité'))) {
    defauts.push('humidité');
    coefficientsAppliques.humidite = COEFFICIENTS_DEFAUTS['humidité'];
  }
  
  // Calcul abattement total (plafonné à -30%)
  const abattementTotal = Math.max(
    Object.values(coefficientsAppliques).reduce((sum, coeff) => sum + coeff, 0),
    -30
  );
  
  // Calcul VLC corrigée
  const vlcCorrigee = Math.round(vlcInitiale * (1 + abattementTotal / 100));
  
  return {
    surface_reference_m2: surface,
    pieces: dpeData.surfaces_par_pieces || {},
    classe_energetique: classeEnergie,
    defauts,
    coefficients_appliques: coefficientsAppliques,
    abattement_total: abattementTotal,
    valeur_locative_initiale: vlcInitiale,
    valeur_locative_corrigee: vlcCorrigee,
    edited_surface: false
  };
}

async function simulateDPEExtraction(fileData: Blob): Promise<DPEData> {
  // This is a simulation - in real implementation, use OCR/NLP
  console.log('Simulating DPE extraction from file of size:', fileData.size);
  
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Return realistic sample data that would be extracted from a DPE
  const sampleDPEData = [
    {
      surface_habitable_totale: 94,
      surfaces_par_pieces: {
        "salon": 28,
        "cuisine": 12,
        "chambre1": 14,
        "chambre2": 12,
        "salle_de_bain": 6,
        "wc": 2
      } as { [key: string]: number },
      etat_energetique: "F",
      classe_energie: "F", 
      annee_construction: 1978,
      type_chauffage: "électrique ancien",
      type_isolation: "simple vitrage",
      consommation_energie: 220,
      observations: ["mauvaise isolation", "chauffage peu performant", "simple vitrage"]
    },
    {
      surface_habitable_totale: 120,
      surfaces_par_pieces: {
        "salon": 35,
        "cuisine": 15,
        "chambre1": 12,
        "chambre2": 10,
        "chambre3": 8,
        "salle_de_bain": 8,
        "wc": 2
      },
      etat_energetique: "D",
      classe_energie: "D",
      annee_construction: 1985,
      type_chauffage: "Gaz naturel",
      type_isolation: "Isolation partielle",
      consommation_energie: 180,
      observations: ["isolation correcte", "chauffage récent"]
    },
    {
      surface_habitable_totale: 75,
      surfaces_par_pieces: {
        "salon": 20,
        "cuisine": 8,
        "chambre1": 12,
        "chambre2": 10,
        "salle_de_bain": 5,
        "wc": 2
      },
      etat_energetique: "G",
      classe_energie: "G",
      annee_construction: 1965,
      type_chauffage: "électrique ancien",
      type_isolation: "simple vitrage",
      consommation_energie: 350,
      observations: ["très mauvaise isolation", "chauffage vétuste", "humidité", "simple vitrage"]
    }
  ];

  // Randomly select one of the sample data sets
  const baseDPEData = sampleDPEData[Math.floor(Math.random() * sampleDPEData.length)];
  
  // Calculate fiscal corrections
  const fiscalCorrections = calculateVLCCorrection(baseDPEData);
  
  // Merge base data with fiscal calculations
  return {
    ...baseDPEData,
    ...fiscalCorrections
  };
}