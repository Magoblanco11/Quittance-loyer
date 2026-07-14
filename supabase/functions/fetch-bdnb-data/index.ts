import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BDNBRequest {
  address: string;
  postalCode: string;
  city: string;
}

interface BDNBBuilding {
  batiment_identifiant: string;
  adresse_complete: string;
  code_postal: string;
  commune: string;
  annee_construction: number;
  surface_emprise_sol: number;
  surface_plancher_total: number;
  nb_niveau: number;
  usage_principal: string;
  dpe_classe_energie_arrete_2012: string;
  dpe_classe_ges_arrete_2012: string;
  dpe_consommation_energie: number;
  dpe_emission_ges: number;
  dpe_type_batiment: string;
  dpe_representatif_batiment: boolean;
  chauffage_combustible: string;
  chauffage_type: string;
  isolation_mur: string;
  isolation_toiture: string;
  isolation_menuiserie: string;
  classe_energie_dpe_officiel: string;
  type_dpe_officiel: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { address, postalCode, city }: BDNBRequest = await req.json();
    
    console.log('Recherche BDNB pour:', { address, postalCode, city });

    // API BDNB Open - gratuite jusqu'à 10 000 requêtes/mois
    const bdnbApiUrl = 'https://api.bdnb.io/v1/buildings/search';
    
    // Requête de recherche géographique par adresse
    const searchParams = new URLSearchParams({
      q: `${address}, ${postalCode} ${city}`,
      limit: '5',
      format: 'json'
    });

    const response = await fetch(`${bdnbApiUrl}?${searchParams.toString()}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'PropertyTaxAnalysis/1.0'
      }
    });

    if (!response.ok) {
      console.error('Erreur API BDNB:', response.status, response.statusText);
      
      // Fallback vers une recherche par coordonnées via géocodage
      return await searchByGeocodedAddress(address, postalCode, city);
    }

    const data = await response.json();
    console.log('Réponse BDNB:', data);

    if (!data.features || data.features.length === 0) {
      console.log('Aucun bâtiment trouvé dans BDNB');
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Aucun bâtiment trouvé pour cette adresse' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
          status: 404 
        }
      );
    }

    // Prendre le premier résultat le plus pertinent
    const building = data.features[0].properties as BDNBBuilding;
    
    // Transformer les données BDNB vers notre format DPE
    const dpeData = transformBDNBToDPE(building);
    
    console.log('Données DPE extraites:', dpeData);

    return new Response(
      JSON.stringify({ 
        success: true, 
        dpe: dpeData,
        source: 'BDNB',
        building_id: building.batiment_identifiant
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Erreur dans fetch-bdnb-data:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

async function searchByGeocodedAddress(address: string, postalCode: string, city: string) {
  try {
    // Géocodage avec l'API Adresse du gouvernement français
    const geocodeUrl = 'https://api-adresse.data.gouv.fr/search/';
    const geocodeParams = new URLSearchParams({
      q: `${address} ${postalCode} ${city}`,
      limit: '1'
    });

    const geocodeResponse = await fetch(`${geocodeUrl}?${geocodeParams.toString()}`);
    const geocodeData = await geocodeResponse.json();

    if (!geocodeData.features || geocodeData.features.length === 0) {
      throw new Error('Adresse non trouvée lors du géocodage');
    }

    const [longitude, latitude] = geocodeData.features[0].geometry.coordinates;
    
    // Recherche par coordonnées dans BDNB
    const bdnbGeoUrl = 'https://api.bdnb.io/v1/buildings/by_coords';
    const geoParams = new URLSearchParams({
      lat: latitude.toString(),
      lon: longitude.toString(),
      radius: '50', // 50 mètres de rayon
      limit: '5'
    });

    const geoResponse = await fetch(`${bdnbGeoUrl}?${geoParams.toString()}`, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'PropertyTaxAnalysis/1.0'
      }
    });

    if (!geoResponse.ok) {
      throw new Error(`Erreur géolocalisation BDNB: ${geoResponse.status}`);
    }

    const geoData = await geoResponse.json();
    
    if (!geoData.features || geoData.features.length === 0) {
      return new Response(
        JSON.stringify({ 
          success: false, 
          message: 'Aucun bâtiment trouvé aux coordonnées spécifiées' 
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }, 
          status: 404 
        }
      );
    }

    const building = geoData.features[0].properties as BDNBBuilding;
    const dpeData = transformBDNBToDPE(building);

    return new Response(
      JSON.stringify({ 
        success: true, 
        dpe: dpeData,
        source: 'BDNB_GEO',
        building_id: building.batiment_identifiant
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Erreur géocodage fallback:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
}

function transformBDNBToDPE(building: BDNBBuilding) {
  return {
    adresse: building.adresse_complete || '',
    codePostal: building.code_postal || '',
    ville: building.commune || '',
    
    // Étiquettes DPE - priorité au DPE officiel puis représentatif
    etiquetteEnergie: building.classe_energie_dpe_officiel || 
                      building.dpe_classe_energie_arrete_2012 || 'Non renseigné',
    etiquetteGES: building.dpe_classe_ges_arrete_2012 || 'Non renseigné',
    
    // Consommations
    consommationEnergie: building.dpe_consommation_energie || 0,
    emissionGES: building.dpe_emission_ges || 0,
    
    // Surfaces et caractéristiques
    surfaceHabitable: building.surface_plancher_total || 0,
    empriseAuSol: building.surface_emprise_sol || 0,
    
    // Type de bâtiment et usage
    typeLogement: mapUsageToBuildingType(building.usage_principal),
    typeDPE: building.type_dpe_officiel || building.dpe_type_batiment || 'Vente',
    
    // Année de construction (donnée demandée spécifiquement)
    anneeConstruction: building.annee_construction || null,
    
    // Systèmes techniques
    systemesChauffage: building.chauffage_type ? [building.chauffage_type] : [],
    combustibleChauffage: building.chauffage_combustible || '',
    
    // Isolation
    isolationMurs: building.isolation_mur || '',
    isolationToiture: building.isolation_toiture || '',
    typeVitrage: building.isolation_menuiserie || '',
    
    // Métadonnées BDNB
    dpeRepresentatifBatiment: building.dpe_representatif_batiment || false,
    nombreNiveaux: building.nb_niveau || 0,
    
    // Source et fiabilité
    source: 'BDNB',
    fiabilite: building.dpe_representatif_batiment ? 'Élevée' : 'Moyenne'
  };
}

function mapUsageToBuildingType(usage: string): string {
  if (!usage) return 'house';
  
  const usageLower = usage.toLowerCase();
  
  if (usageLower.includes('maison') || usageLower.includes('individual')) {
    return 'house';
  } else if (usageLower.includes('appartement') || usageLower.includes('collectif')) {
    return 'apartment';
  } else if (usageLower.includes('bureau') || usageLower.includes('commerce') || usageLower.includes('tertiaire')) {
    return 'commercial';
  }
  
  return 'house'; // Par défaut
}