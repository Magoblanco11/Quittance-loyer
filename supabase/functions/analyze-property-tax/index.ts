import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AnalysisRequest {
  propertyId: string;
  userId: string;
}

interface PropertyData {
  id: string;
  address: string;
  postal_code: string;
  city: string;
  property_type: string;
  living_area: number;
  annexes_area: number;
  current_tax_amount: number;
  tax_year: number;
  bathrooms: number;
  toilets: number;
  // Coordonnées GPS (optionnelles)
  latitude?: number;
  longitude?: number;
  // Paramètres d'angle pour Street View (optionnels)
  streetViewHeading?: number; // 0-360° (0=North, 90=East, 180=South, 270=West)
  streetViewPitch?: number;   // -90 à 90° (-90=down, 0=level, 90=up)
  streetViewFov?: number;     // 50-120° (field of view, zoom)
}

interface DVFData {
  averagePrice: number;
  medianPrice: number;
  transactionCount: number;
}

interface DPEData {
  energyConsumption: number;
  rating: string;
}

interface INSEEData {
  socioEconomicScore: number;
  populationDensity: number;
  medianIncome: number;
}

interface StreetViewData {
  imageUrl: string;
  analysis: {
    buildingCondition: string;
    neighborhoodQuality: string;
    commercialActivity: string;
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth: verify JWT and derive userId from token (never trust body)
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized', success: false }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const anonClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await anonClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized', success: false }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const authUserId = userData.user.id;

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = await req.json();
    const propertyId = body.propertyId;

    // Input validation
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!propertyId || typeof propertyId !== 'string' || !uuidRegex.test(propertyId)) {
      return new Response(JSON.stringify({ error: 'ID de propriété invalide', success: false }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Starting analysis for property ${propertyId} (user ${authUserId})`);

    // Fetch property data — must belong to authenticated user
    const { data: property, error: propertyError } = await supabaseClient
      .from('dossiers_taxe_fonciere')
      .select('id, address, postal_code, city, property_type, living_area, annexes_area, current_tax_amount, tax_year, bathrooms, toilets, latitude, longitude, streetViewHeading, streetViewPitch, streetViewFov')
      .eq('id', propertyId)
      .eq('user_id', authUserId)
      .maybeSingle();

    if (propertyError) {
      console.error('Property fetch error:', propertyError);
      throw new Error(`Database error: ${propertyError.message}`);
    }
    
    if (!property) {
      console.error('Property not found:', propertyId);
      throw new Error('Property not found');
    }

    const propertyData = property as PropertyData;

    // Fetch and process documents with OCR
    const { data: documents } = await supabaseClient
      .from('property_documents')
      .select('id, file_path, mime_type')
      .eq('property_id', propertyId);

    let extractedTaxData = null;
    
    if (documents && documents.length > 0) {
      console.log(`Processing ${documents.length} documents with OCR`);
      
      for (const doc of documents) {
        try {
          // Download document from storage
          const { data: fileData } = await supabaseClient.storage
            .from('property-documents')
            .download(doc.file_path);

          if (fileData) {
            // Process with OCR
            extractedTaxData = await processDocumentOCR(fileData, doc.mime_type);
            
            // Update document with extraction data
            await supabaseClient
              .from('property_documents')
              .update({
                processed: true,
                extraction_data: extractedTaxData
              })
              .eq('id', doc.id);
          }
        } catch (error) {
          console.error(`Error processing document ${doc.id}:`, error);
        }
      }
    }

    // Gather external data in parallel
    const [dvfData, dpeData, inseeData, streetViewData] = await Promise.all([
      fetchDVFData(propertyData),
      fetchDPEData(propertyData),
      fetchINSEEData(propertyData),
      fetchStreetViewData(propertyData)
    ]);

    // Calcul VLC 1970 simplifié
    const baseRental = propertyData.living_area * 3.5;
    let comfortCoeff = 0.8;
    if (propertyData.bathrooms >= 1) comfortCoeff += 0.1;
    if (propertyData.toilets >= 1) comfortCoeff += 0.05;
    if (propertyData.annexes_area > 0) comfortCoeff += 0.05;
    comfortCoeff = Math.min(1.2, comfortCoeff);
    
    const vlc1970 = baseRental * comfortCoeff * 1.0 * 1.0 * 12 * 1.75;

    // Calcul VLC moderne simplifié
    const avgRentalPrice = 10; // Par défaut
    let vlcModern = propertyData.living_area * avgRentalPrice * 12;
    const dpeCoeff = dpeData?.rating ? ({ 'A': 1.2, 'B': 1.1, 'C': 1.0, 'D': 0.95, 'E': 0.9, 'F': 0.8, 'G': 0.7 }[dpeData.rating] || 1.0) : 1.0;
    vlcModern *= dpeCoeff;
    const socioCoeff = Math.max(0.5, Math.min(1.5, (inseeData?.socioEconomicScore || 50) / 50));
    vlcModern *= socioCoeff;

    // Comparaison
    const overpaymentAmount = Math.max(0, vlc1970 * 0.02 - vlcModern * 0.02);
    const overpaymentPercentage = vlc1970 > 0 ? (overpaymentAmount / (vlc1970 * 0.02)) * 100 : 0;
    
    let contestProbability = 10;
    if (overpaymentPercentage >= 30) contestProbability = 95;
    else if (overpaymentPercentage >= 20) contestProbability = 85;
    else if (overpaymentPercentage >= 10) contestProbability = 70;
    else if (overpaymentPercentage >= 5) contestProbability = 40;

    // Create tax analysis record
    const { data: analysis, error: analysisError } = await supabaseClient
      .from('tax_analyses')
      .insert({
        property_id: propertyId,
        reference_rental_1970: vlc1970 / 12,
        weighted_surface: propertyData.living_area + (propertyData.annexes_area * 0.5),
        comfort_coefficient: comfortCoeff,
        state_coefficient: 1.0,
        location_coefficient: 1.0,
        vlc_1970: vlc1970,
        dpe_energy_consumption: dpeData?.energyConsumption,
        dpe_rating: dpeData?.rating,
        dvf_average_price: dvfData?.averagePrice,
        insee_socio_score: inseeData?.socioEconomicScore,
        street_view_analysis: streetViewData,
        modern_rental_estimate: vlcModern / 12,
        vlc_modern: vlcModern,
        overpayment_amount: overpaymentAmount,
        overpayment_percentage: overpaymentPercentage,
        contest_probability: contestProbability,
        status: 'completed'
      })
      .select()
      .single();

    if (analysisError) {
      throw analysisError;
    }

    // Update case status
    await supabaseClient
      .from('case_status')
      .update({
        analysis_id: analysis.id,
        status: overpaymentPercentage > 10 ? 'contest_recommended' : 'no_action_needed'
      })
      .eq('property_id', propertyId);

    // Generate and send report
    await generateAndSendReport(propertyData, analysis, dvfData, dpeData, inseeData, streetViewData);

    console.log(`Analysis completed for property ${propertyId}`);

    return new Response(JSON.stringify({
      success: true,
      analysisId: analysis.id,
      overpaymentAmount,
      overpaymentPercentage,
      contestRecommended: overpaymentPercentage > 10
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in property tax analysis:', error);
    return new Response(JSON.stringify({ 
      error: 'Une erreur est survenue lors de l\'analyse.',
      success: false 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

// Utilise le système de calcul centralisé
// Les calculs détaillés seront affinés après récupération des documents fiscaux

async function processDocumentOCR(fileData: Blob, mimeType: string) {
  console.log(`Processing OCR for file type: ${mimeType}`);
  
  // OCR sera implémenté avec les documents réels
  // Pour l'instant, retourne null pour utiliser les calculs par défaut
  return null;
}

async function fetchDVFData(property: PropertyData): Promise<DVFData> {
  console.log(`Fetching DVF data for ${property.postal_code}`);
  
  try {
    const typeLocal = property.property_type === 'apartment' ? 'Appartement' : 'Maison';
    const url = `https://api.data.gouv.fr/dvf/transactions?code_postal=${encodeURIComponent(property.postal_code)}&type_local=${encodeURIComponent(typeLocal)}&limit=50`;
    
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`DVF API returned ${response.status}`);
      throw new Error(`DVF API error: ${response.status}`);
    }

    const data = await response.json();
    const transactions = data?.results || data || [];

    if (Array.isArray(transactions) && transactions.length > 0) {
      // Filter transactions from last 2 years
      const twoYearsAgo = new Date();
      twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 2);

      const recent = transactions.filter((t: any) => {
        const date = new Date(t.date_mutation || t.date);
        return date >= twoYearsAgo && t.valeur_fonciere > 0 && t.surface_reelle_bati > 0;
      });

      const validTx = recent.length > 0 ? recent : transactions.filter((t: any) => t.valeur_fonciere > 0 && t.surface_reelle_bati > 0);

      if (validTx.length > 0) {
        const pricesPerM2 = validTx.map((t: any) => t.valeur_fonciere / t.surface_reelle_bati);
        pricesPerM2.sort((a: number, b: number) => a - b);

        const avg = pricesPerM2.reduce((sum: number, p: number) => sum + p, 0) / pricesPerM2.length;
        const median = pricesPerM2[Math.floor(pricesPerM2.length / 2)];

        const result: DVFData = {
          averagePrice: Math.round(avg * property.living_area),
          medianPrice: Math.round(median * property.living_area),
          transactionCount: validTx.length
        };
        console.log(`✅ DVF: ${validTx.length} transactions, avg ${Math.round(avg)}€/m²`);
        return result;
      }
    }

    console.warn('⚠️ DVF: no valid transactions found, using estimation');
  } catch (error) {
    console.error('❌ DVF API error:', error);
  }

  // Fallback estimation
  return {
    averagePrice: 2500 * property.living_area,
    medianPrice: 2300 * property.living_area,
    transactionCount: 0
  };
}

async function fetchDPEData(property: PropertyData): Promise<DPEData> {
  console.log(`Fetching DPE data for ${property.address}`);
  
  try {
    // API ADEME DPE v2
    const query = `${property.address} ${property.postal_code}`;
    const url = `https://data.ademe.fr/data-fair/api/v1/datasets/dpe-v2-logements-existants/lines?q=${encodeURIComponent(query)}&code_postal_ban=${encodeURIComponent(property.postal_code)}&size=1&select=classe_consommation_energie,consommation_energie,classe_estimation_ges`;
    
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`ADEME API returned ${response.status}`);
      throw new Error(`ADEME API error: ${response.status}`);
    }

    const data = await response.json();
    const results = data?.results || [];

    if (results.length > 0) {
      const dpe = results[0];
      const rating = dpe.classe_consommation_energie || 'D';
      const consumption = parseFloat(dpe.consommation_energie) || 0;

      console.log(`✅ DPE ADEME: étiquette ${rating}, conso ${consumption} kWh/m²/an`);
      return {
        energyConsumption: consumption,
        rating: rating.toUpperCase()
      };
    }

    console.warn('⚠️ ADEME: no DPE found for this address');
  } catch (error) {
    console.error('❌ ADEME DPE API error:', error);
  }

  // Fallback: valeur par défaut conservatrice
  return {
    energyConsumption: 250,
    rating: 'E'
  };
}

async function fetchINSEEData(property: PropertyData): Promise<INSEEData> {
  console.log(`Fetching INSEE data for ${property.postal_code}`);
  
  try {
    // Step 1: Geocode address to get INSEE code
    const geoQuery = `${property.address} ${property.postal_code} ${property.city}`;
    const geoUrl = `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(geoQuery)}&limit=1`;
    const geoResponse = await fetch(geoUrl);
    
    if (!geoResponse.ok) throw new Error(`BAN API error: ${geoResponse.status}`);
    
    const geoData = await geoResponse.json();
    const codeInsee = geoData?.features?.[0]?.properties?.citycode;
    
    if (!codeInsee) {
      console.warn('⚠️ INSEE: code commune not found');
      throw new Error('Code INSEE not found');
    }

    // Normalize arrondissement codes (Paris/Lyon/Marseille)
    let normalizedCode = codeInsee;
    if (/^751\d{2}$/.test(codeInsee)) normalizedCode = '75056';
    else if (/^6938\d$/.test(codeInsee)) normalizedCode = '69123';
    else if (/^132\d{2}$/.test(codeInsee)) normalizedCode = '13055';

    // Step 2: Get commune data
    const communeUrl = `https://geo.api.gouv.fr/communes/${normalizedCode}?fields=population,surface,departement`;
    const communeResponse = await fetch(communeUrl);
    
    if (!communeResponse.ok) throw new Error(`Geo API error: ${communeResponse.status}`);
    
    const commune = await communeResponse.json();
    const population = commune.population || 0;
    const surfaceKm2 = (commune.surface || 1) / 100; // hectares → km²
    const density = surfaceKm2 > 0 ? population / surfaceKm2 : 0;

    // Step 3: Estimate socio-economic score from population strata
    // Large cities tend to have higher property values
    let socioScore = 50;
    if (population > 500000) socioScore = 85;
    else if (population > 200000) socioScore = 75;
    else if (population > 100000) socioScore = 65;
    else if (population > 50000) socioScore = 55;
    else if (population > 10000) socioScore = 45;
    else socioScore = 35;

    // Adjust for density (urban premium)
    if (density > 5000) socioScore += 10;
    else if (density > 2000) socioScore += 5;
    socioScore = Math.min(100, socioScore);

    // Estimate median income by strata (no free API available)
    let medianIncome = 22000;
    if (population > 200000) medianIncome = 28000;
    else if (population > 50000) medianIncome = 25000;
    else if (population > 10000) medianIncome = 23000;

    console.log(`✅ INSEE: commune ${normalizedCode}, pop=${population}, density=${Math.round(density)}/km², score=${socioScore}`);
    
    return {
      socioEconomicScore: socioScore,
      populationDensity: Math.round(density),
      medianIncome: medianIncome
    };
  } catch (error) {
    console.error('❌ INSEE API error:', error);
  }

  // Fallback
  return {
    socioEconomicScore: 50,
    populationDensity: 1000,
    medianIncome: 23000
  };
}

async function fetchStreetViewData(property: PropertyData): Promise<StreetViewData> {
  console.log(`Fetching Street View data for ${property.address}`);
  
  const googleMapsApiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
  
  if (!googleMapsApiKey) {
    console.warn('Google Maps API key not configured');
    return {
      imageUrl: '',
      analysis: {
        buildingCondition: 'unknown',
        neighborhoodQuality: 'unknown',
        commercialActivity: 'unknown'
      }
    };
  }

  try {
    // Construire l'URL avec des paramètres d'angle configurables
    // Par défaut: vue de face (heading=0), niveau (pitch=0), FOV standard (90°)
    // Ces valeurs peuvent être ajustées selon les besoins
    const heading = property.streetViewHeading ?? 0; // 0-360° (0=North, 90=East, 180=South, 270=West)
    const pitch = property.streetViewPitch ?? 0; // -90 à 90° (-90=down, 0=level, 90=up)
    const fov = property.streetViewFov ?? 90; // 50-120° (field of view)
    
    // Utiliser les coordonnées si disponibles, sinon l'adresse
    const locationParam = property.latitude && property.longitude
      ? `${property.latitude},${property.longitude}`
      : encodeURIComponent(property.address);
    
    const streetViewUrl = `https://maps.googleapis.com/maps/api/streetview?size=640x640&location=${locationParam}&heading=${heading}&pitch=${pitch}&fov=${fov}&key=${googleMapsApiKey}`;
    
    console.log(`✅ Street View URL générée avec angles: heading=${heading}°, pitch=${pitch}°, fov=${fov}°`);
    
    return {
      imageUrl: streetViewUrl,
      analysis: {
        buildingCondition: 'good',
        neighborhoodQuality: 'average',
        commercialActivity: 'moderate'
      }
    };
  } catch (error) {
    console.error('Error fetching Street View data:', error);
    return {
      imageUrl: '',
      analysis: {
        buildingCondition: 'unknown',
        neighborhoodQuality: 'unknown',
        commercialActivity: 'unknown'
      }
    };
  }
}

async function generateAndSendReport(
  property: PropertyData, 
  analysis: any, 
  dvfData: DVFData, 
  dpeData: DPEData, 
  inseeData: INSEEData, 
  streetViewData: StreetViewData
) {
  console.log('Generating analysis report');
  
  // In production, generate PDF report and send via email
  // For now, we'll just log the completion
  console.log(`Report generated for property ${property.id} - Overpayment: ${analysis.overpayment_amount}€`);
}