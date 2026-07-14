import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// API ADEME ouverte — aucune clé requise
const ADEME_DPE_API = 'https://data.ademe.fr/data-fair/api/v1/datasets/dpe-v2-logements-existants/lines';

interface DPESearchResult {
  success: boolean;
  dpe?: {
    surface: number;
    classeEnergetique: string;
    annee: number;
    lienPDF?: string;
    lienXLSX?: string;
    consommationEnergie: number;
    emissionGES: number;
    typeLogement: string;
    sourceFormat: 'ADEME' | 'OCR';
    fiabilite: 'HAUTE' | 'MOYENNE' | 'FAIBLE';
    defauts?: string[];
    numeroDPE?: string;
  };
  error?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { address, postalCode, city, codeInsee } = await req.json();

    if (!address || !postalCode) {
      return new Response(
        JSON.stringify({ error: 'Adresse et code postal requis' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('🔍 Recherche DPE ADEME pour:', { address, postalCode, city });

    const result = await searchDPEAdeme(address, postalCode, city);

    console.log('✅ Résultat DPE:', result.success ? `trouvé (${result.dpe?.classeEnergetique})` : 'non trouvé');

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('❌ Erreur recherche DPE:', error);
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

/**
 * Recherche un DPE via l'API open data ADEME (DPE v2 logements existants).
 * Documentation : https://data.ademe.fr/datasets/dpe-v2-logements-existants
 */
async function searchDPEAdeme(
  address: string,
  postalCode: string,
  city: string
): Promise<DPESearchResult> {
  try {
    // Construire la requête : adresse + commune pour réduire les faux positifs
    const query = `${address} ${postalCode} ${city}`.trim();
    const params = new URLSearchParams({
      q: query,
      q_fields: 'Adresse_bien,Code_postal_ban,Nom_commune_ban',
      size: '5',
      sort: '-Date_réception_DPE', // DPE le plus récent en premier
    });

    const url = `${ADEME_DPE_API}?${params}`;
    console.log('🌐 Appel API ADEME:', url);

    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`API ADEME HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    const results: any[] = data.results || [];

    if (results.length === 0) {
      console.log('ℹ️ Aucun DPE trouvé dans la base ADEME pour cette adresse');
      return { success: false, error: 'Aucun DPE trouvé pour cette adresse' };
    }

    // Prendre le premier résultat (le plus récent)
    const dpe = results[0];

    const classeEnergetique: string = dpe['Etiquette_DPE'] || '';
    const surface: number = parseFloat(dpe['Surface_habitable_logement']) || 0;
    const consommation: number = parseFloat(dpe['Conso_5_usages_par_m²_é_primaire']) || 0;
    const ges: number = parseFloat(dpe['Emission_GES_5_usages_par_m²']) || 0;
    const numeroDPE: string = dpe['N°DPE'] || '';
    const typeLogement: string = dpe['Type_bâtiment'] || dpe['Type_logement'] || 'Logement';
    const dateReception: string = dpe['Date_réception_DPE'] || '';
    const annee: number = dateReception ? new Date(dateReception).getFullYear() : new Date().getFullYear();

    // Fiabilité : HAUTE si surface et classe disponibles, MOYENNE sinon
    const fiabilite = (classeEnergetique && surface > 0) ? 'HAUTE' : 'MOYENNE';

    const lienPDF = numeroDPE
      ? `https://observatoire-dpe-audit.ademe.fr/afficher-dpe/${numeroDPE}`
      : undefined;

    console.log(`📊 DPE trouvé: N°${numeroDPE} | Classe ${classeEnergetique} | ${surface}m² | ${annee}`);

    return {
      success: true,
      dpe: {
        surface,
        classeEnergetique,
        annee,
        lienPDF,
        consommationEnergie: consommation,
        emissionGES: ges,
        typeLogement,
        sourceFormat: 'ADEME',
        fiabilite,
        numeroDPE,
      },
    };
  } catch (error) {
    console.error('❌ Erreur appel API ADEME:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Erreur API ADEME' };
  }
}
