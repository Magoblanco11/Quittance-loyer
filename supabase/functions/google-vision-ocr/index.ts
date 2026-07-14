import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VisionAPIResponse {
  responses: Array<{
    fullTextAnnotation?: {
      text: string;
      pages: Array<{
        blocks: Array<{
          boundingBox: BoundingBox;
          paragraphs: Array<{
            boundingBox: BoundingBox;
            words: Array<{
              boundingBox: BoundingBox;
              symbols: Array<{
                text: string;
                boundingBox: BoundingBox;
                confidence?: number;
              }>;
            }>;
          }>;
        }>;
      }>;
    };
    textAnnotations?: Array<{
      description: string;
      boundingBox: BoundingBox;
    }>;
    error?: {
      code: number;
      message: string;
      status: string;
    };
  }>;
}

interface BoundingBox {
  vertices: Array<{
    x?: number;
    y?: number;
  }>;
}

interface ExtractedField {
  text: string;
  confidence: number;
  boundingBox: BoundingBox;
  fieldType: string;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Auth: require valid JWT to prevent API quota abuse
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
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
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('=== DÉBUT GOOGLE CLOUD VISION OCR ===');
    
    // Récupérer la clé API Google Cloud Vision
    const visionApiKey = Deno.env.get('GOOGLE_CLOUD_VISION_API_KEY');
    if (!visionApiKey) {
      throw new Error('Clé API Google Cloud Vision non configurée');
    }
    
    // Récupérer les données du formulaire
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const documentType = formData.get('documentType') as string || 'fiscal';
    
    if (!file) {
      throw new Error('Aucun fichier fourni');
    }
    
    console.log('Fichier reçu:', file.name, file.type, file.size);
    console.log('Type de document:', documentType);
    
    // Convertir le fichier en base64
    const fileBuffer = await file.arrayBuffer();
    const base64Content = btoa(String.fromCharCode(...new Uint8Array(fileBuffer)));
    
    // Préparer la requête pour Google Cloud Vision API
    const visionRequest = {
      requests: [
        {
          image: {
            content: base64Content
          },
          features: [
            {
              type: "DOCUMENT_TEXT_DETECTION",
              maxResults: 50
            },
            {
              type: "TEXT_DETECTION",
              maxResults: 50
            }
          ],
          imageContext: {
            languageHints: ["fr", "en"] // Français en priorité pour les documents fiscaux
          }
        }
      ]
    };
    
    console.log('Envoi vers Google Cloud Vision API...');
    
    // Appel à l'API Google Cloud Vision
    const visionResponse = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${visionApiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(visionRequest)
      }
    );
    
    if (!visionResponse.ok) {
      const errorText = await visionResponse.text();
      throw new Error(`Erreur Google Vision API (${visionResponse.status}): ${errorText}`);
    }
    
    const visionResult: VisionAPIResponse = await visionResponse.json();
    console.log('Réponse Google Vision reçue');
    
    // Vérifier les erreurs dans la réponse
    if (visionResult.responses[0]?.error) {
      const error = visionResult.responses[0].error;
      throw new Error(`Erreur Vision API: ${error.message} (${error.code})`);
    }
    
    // Extraction du texte et des données structurées
    const extractedData = await extractStructuredData(visionResult.responses[0], documentType);
    
    console.log('=== EXTRACTION TERMINÉE ===');
    console.log('Données extraites:', extractedData);
    
    return new Response(JSON.stringify({
      success: true,
      extractedData,
      source: 'google_cloud_vision',
      message: 'OCR effectué avec Google Cloud Vision API'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('=== ERREUR GOOGLE VISION OCR ===', error);
    
    return new Response(JSON.stringify({
      success: false,
      error: error instanceof Error ? error.message : 'Erreur inconnue',
      source: 'google_cloud_vision'
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

/**
 * Extrait les données structurées à partir de la réponse Google Vision
 */
async function extractStructuredData(visionResponse: any, documentType: string) {
  console.log('=== EXTRACTION DONNÉES STRUCTURÉES ===');
  
  const fullText = visionResponse.fullTextAnnotation?.text || '';
  const textAnnotations = visionResponse.textAnnotations || [];
  
  console.log('Texte complet extrait, longueur:', fullText.length);
  console.log('Annotations détectées:', textAnnotations.length);
  
  // Patterns avancés pour documents fiscaux français
  const fiscalPatterns = {
    // Référence cadastrale (format français spécifique)
    cadastralReference: [
      /(?:référence.*cadastrale|invariant|n°.*invariant)[\s:]*([A-Z0-9\s]{10,20})/i,
      /([A-Z]{2}\s?\d{3}\s?[A-Z]{2}\s?\d{4})/i, // Format type: XX 123 XX 1234
      /(\d{3}\s?[A-Z]{2}\s?\d{4})/i // Format: 123 XX 1234
    ],
    
    // Adresse de la propriété
    propertyAddress: [
      /(?:adresse.*propriété|situation.*bien|adresse.*imposable)[\s:]*([^\n\r]+)/i,
      /(?:sise?\s+)([^\n\r]+)/i,
      /(?:située?\s+)([^\n\r]+)/i
    ],
    
    // Nom du propriétaire
    ownerName: [
      /(?:propriétaire|titulaire|nom|redevable)[\s:]*([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝ][a-zàáâãäåæçèéêëìíîïñòóôõöøùúûüý\s\-']+)/i,
      /(?:M\.|Mme|Mlle)[\s]*([A-ZÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÑÒÓÔÕÖØÙÚÛÜÝ][a-zàáâãäåæçèéêëìíîïñòóôõöøùúûüý\s\-']+)/i
    ],
    
    // Surface habitable
    livingArea: [
      /(?:surface.*habitable|superficie)[\s:]*(\d+(?:[,.]?\d+)?)[\s]*m[²2]/i,
      /(\d+(?:[,.]?\d+)?)[\s]*m[²2][\s]*habitable/i,
      /habitable[\s:]*(\d+(?:[,.]?\d+)?)[\s]*m/i
    ],
    
    // Valeur locative cadastrale
    vlc: [
      /(?:valeur.*locative.*cadastrale|V\.?L\.?C\.?)[\s:]*(\d+(?:[,.]?\d+)?)[\s]*€?/i,
      /(?:base.*imposable)[\s:]*(\d+(?:[,.]?\d+)?)[\s]*€/i,
      /(\d+(?:[,.]?\d+)?)[\s]*€[\s]*(?:valeur.*locative)/i
    ],
    
    // Montant de la taxe
    taxAmount: [
      /(?:taxe.*foncière|montant.*total|total.*à.*payer)[\s:]*(\d+(?:[,.]?\d+)?)[\s]*€/i,
      /(\d+(?:[,.]?\d+)?)[\s]*€[\s]*(?:taxe|total)/i,
      /(?:€)[\s]*(\d+(?:[,.]?\d+)?)[\s]*(?:montant|total)/i
    ],
    
    // Année d'imposition
    taxYear: [
      /(?:année|exercice|revenus)[\s:]*(\d{4})/i,
      /(\d{4})[\s]*(?:revenus|imposable)/i,
      /(20\d{2})/g // Années 2000-2099
    ],
    
    // Nombre de pièces
    numberOfRooms: [
      /(\d+)[\s]*(?:pièces?|P\.?\d*)/i,
      /(?:pièces?)[\s:]*(\d+)/i,
      /(\d+)[\s]*(?:chambres?)/i
    ],
    
    // Type de propriété
    propertyType: [
      /(?:maison|pavillon|villa)/i,
      /(?:appartement|appt|flat)/i,
      /(?:local.*commercial|commerce)/i
    ]
  };
  
  const result: any = {};
  let totalConfidence = 0;
  let extractedFieldsCount = 0;
  
  // Extraction avec patterns multiples et scores de confiance
  for (const [fieldName, patterns] of Object.entries(fiscalPatterns)) {
    let bestMatch = null;
    let bestConfidence = 0;
    
    for (const pattern of patterns) {
      const matches = fullText.match(pattern);
      if (matches) {
        // Calculer la confiance basée sur la position, la clarté du pattern, etc.
        let confidence = 0.7; // Base confidence
        
        // Bonus si c'est un pattern spécifique (non général)
        if (pattern.toString().includes('cadastrale|invariant')) confidence += 0.2;
        if (pattern.toString().includes('habitable|superficie')) confidence += 0.2;
        if (pattern.toString().includes('taxe.*foncière')) confidence += 0.2;
        
        // Bonus si le texte extrait semble cohérent
        const extractedText = matches[1] || matches[0];
        if (extractedText && extractedText.trim().length > 0) {
          confidence += 0.1;
          
          // Validation spécifique par type de champ
          if (fieldName === 'livingArea' || fieldName === 'taxAmount' || fieldName === 'vlc') {
            const numValue = parseFloat(extractedText.replace(',', '.'));
            if (!isNaN(numValue) && numValue > 0) confidence += 0.1;
          }
          
          if (fieldName === 'taxYear') {
            const year = parseInt(extractedText);
            if (year >= 2000 && year <= new Date().getFullYear() + 1) confidence += 0.2;
          }
        }
        
        if (confidence > bestConfidence) {
          bestMatch = extractedText;
          bestConfidence = confidence;
        }
      }
    }
    
    if (bestMatch) {
      result[fieldName] = bestMatch.trim();
      totalConfidence += bestConfidence;
      extractedFieldsCount++;
      console.log(`${fieldName} trouvé:`, bestMatch, `(confiance: ${bestConfidence.toFixed(2)})`);
    }
  }
  
  // Post-traitement et validation des données
  const processedData = await postProcessExtractedData(result, fullText);
  
  // Calcul de la confiance globale
  const overallConfidence = extractedFieldsCount > 0 ? 
    Math.min(0.95, totalConfidence / extractedFieldsCount) : 0.1;
  
  console.log('=== RÉSULTAT EXTRACTION ===');
  console.log('Champs extraits:', extractedFieldsCount);
  console.log('Confiance globale:', overallConfidence.toFixed(2));
  
  return {
    ...processedData,
    confidence: overallConfidence,
    extractedFieldsCount,
    documentType: determineDocumentType(fullText),
    fullTextLength: fullText.length
  };
}

/**
 * Post-traitement et validation des données extraites
 */
async function postProcessExtractedData(rawData: any, fullText: string) {
  console.log('=== POST-TRAITEMENT DONNÉES ===');
  
  // Conversion et validation des données numériques
  const numericFields = ['livingArea', 'taxAmount', 'vlc', 'numberOfRooms', 'taxYear'];
  
  for (const field of numericFields) {
    if (rawData[field]) {
      const cleanValue = rawData[field].replace(/[^\d,.-]/g, '').replace(',', '.');
      const numValue = parseFloat(cleanValue);
      
      if (!isNaN(numValue)) {
        rawData[field] = field === 'taxYear' ? Math.round(numValue) : numValue;
      } else {
        delete rawData[field];
      }
    }
  }
  
  // Détection automatique du type de propriété si pas trouvé
  if (!rawData.propertyType) {
    if (fullText.toLowerCase().includes('maison') || fullText.toLowerCase().includes('pavillon')) {
      rawData.propertyType = 'MAISON';
    } else if (fullText.toLowerCase().includes('appartement') || fullText.toLowerCase().includes('appt')) {
      rawData.propertyType = 'APPARTEMENT';
    } else {
      rawData.propertyType = 'MAISON'; // Défaut
    }
  } else {
    rawData.propertyType = rawData.propertyType.toUpperCase();
  }
  
  // Estimation des éléments de confort si pas détectés
  const comfortElements = {
    waterSupply: fullText.toLowerCase().includes('eau') || fullText.toLowerCase().includes('adduction'),
    electricity: fullText.toLowerCase().includes('électricité') || fullText.toLowerCase().includes('electric'),
    gas: fullText.toLowerCase().includes('gaz'),
    sewerage: fullText.toLowerCase().includes('tout-à-l\'égout') || fullText.toLowerCase().includes('égout'),
    bathrooms: extractNumber(fullText, /(\d+)[\s]*(?:salle.*bain|sdb)/i) || 1,
    toilets: extractNumber(fullText, /(\d+)[\s]*(?:wc|toilette)/i) || 1
  };
  
  return {
    cadastralReference: rawData.cadastralReference || 'NON_TROUVE',
    propertyAddress: rawData.propertyAddress || 'Adresse non trouvée',
    ownerName: rawData.ownerName || 'Propriétaire non trouvé',
    propertyType: rawData.propertyType || 'MAISON',
    livingArea: rawData.livingArea || 0,
    numberOfRooms: rawData.numberOfRooms || 0,
    comfortElements,
    cadastralValue: rawData.vlc || 0,
    taxAmount: rawData.taxAmount || 0,
    taxYear: rawData.taxYear || new Date().getFullYear(),
    vlcBreakdown: {
      baseValue: rawData.vlc || 0,
      coefficients: {},
      finalValue: rawData.vlc || 0
    }
  };
}

/**
 * Détermine le type de document fiscal
 */
function determineDocumentType(text: string): 'avis_taxe_fonciere' | 'fiche_evaluation' | 'declaration_h1' {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('avis') && lowerText.includes('taxe') && lowerText.includes('foncière')) {
    return 'avis_taxe_fonciere';
  }
  if (lowerText.includes('fiche') && (lowerText.includes('evaluation') || lowerText.includes('évaluation'))) {
    return 'fiche_evaluation';
  }
  if (lowerText.includes('h1') || lowerText.includes('déclaration')) {
    return 'declaration_h1';
  }
  
  return 'avis_taxe_fonciere'; // Par défaut
}

/**
 * Extrait un nombre à partir d'un pattern regex
 */
function extractNumber(text: string, pattern: RegExp): number | null {
  const match = text.match(pattern);
  if (match && match[1]) {
    const num = parseInt(match[1]);
    return !isNaN(num) ? num : null;
  }
  return null;
}