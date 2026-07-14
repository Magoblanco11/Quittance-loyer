import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface ExtractedTaxData {
  cadastralReference: string;
  propertyAddress: string;
  ownerName: string;
  propertyType: string;
  livingArea: number;
  numberOfRooms: number;
  comfortElements: {
    waterSupply: boolean;
    electricity: boolean;
    gas: boolean;
    sewerage: boolean;
    bathrooms: number;
    toilets: number;
  };
  cadastralValue: number;
  taxAmount: number;
  taxYear: number;
  vlcBreakdown: {
    baseValue: number;
    coefficients: Record<string, number>;
    finalValue: number;
  };
  documentType: 'avis_taxe_fonciere' | 'fiche_evaluation' | 'declaration_h1';
  confidence: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('=== DÉBUT OCR SÉCURISÉ ===');
    
    // Récupérer la clé API OCR depuis les secrets Supabase (sécurisé)
    const ocrApiKey = Deno.env.get('OCR_SPACE_API_KEY');
    if (!ocrApiKey) {
      throw new Error('Clé API OCR non configurée');
    }
    
    // Initialiser le client Supabase (service role pour storage)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);
    
    // SÉCURITÉ: Extraire le userId depuis le JWT vérifié, pas depuis le body
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ success: false, error: 'Non autorisé' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      console.error('Auth error:', authError?.message);
      return new Response(JSON.stringify({ success: false, error: 'Non autorisé' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    const userId = user.id;
    console.log('Utilisateur vérifié via JWT:', userId);
    
    // Récupérer les données du formulaire
    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      throw new Error('Aucun fichier fourni');
    }
    
    console.log('Fichier reçu:', file.name, file.type, file.size);
    
    // ÉTAPE 1: Stocker le document de manière sécurisée dans Supabase Storage
    console.log('Stockage sécurisé du document...');
    const fileName = `${userId}/${Date.now()}_${file.name}`;
    
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('property-documents')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });
    
    if (uploadError) {
      throw new Error('Erreur stockage: ' + uploadError.message);
    }
    
    console.log('Document stocké de manière sécurisée:', uploadData.path);
    
    // ÉTAPE 2: Traitement OCR avec Google Cloud Vision (priorité) puis OCR.space (fallback)
    console.log('Début du traitement OCR sécurisé...');
    
    let extractedData: ExtractedTaxData;
    
    // Essayer d'abord Google Cloud Vision si la clé est disponible
    const visionApiKey = Deno.env.get('GOOGLE_CLOUD_VISION_API_KEY');
    
    if (visionApiKey) {
      console.log('Utilisation de Google Cloud Vision API...');
      try {
        const visionFormData = new FormData();
        visionFormData.append('file', file);
        visionFormData.append('documentType', 'fiscal');
        
        const visionResponse = await fetch(`${supabaseUrl}/functions/v1/google-vision-ocr`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${supabaseServiceKey}`
          },
          body: visionFormData
        });
        
        if (visionResponse.ok) {
          const visionResult = await visionResponse.json();
          if (visionResult.success) {
            extractedData = visionResult.extractedData;
            console.log('✅ Google Cloud Vision OCR réussi');
          } else {
            throw new Error('Vision API failed: ' + visionResult.error);
          }
        } else {
          throw new Error('Vision API HTTP error: ' + visionResponse.status);
        }
      } catch (visionError) {
        console.warn('⚠️ Échec Google Vision, fallback vers OCR.space:', visionError);
        extractedData = await fallbackToOCRSpace(file, ocrApiKey);
      }
    } else {
      console.log('Google Vision API non configurée, utilisation d\'OCR.space...');
      extractedData = await fallbackToOCRSpace(file, ocrApiKey);
    }
    console.log('Données extraites:', extractedData);
    
    // ÉTAPE 4: Suppression immédiate du document temporaire pour la conformité RGPD
    console.log('Suppression sécurisée du document temporaire...');
    const { error: deleteError } = await supabase.storage
      .from('property-documents')
      .remove([fileName]);
    
    if (deleteError) {
      console.warn('Attention: Échec suppression temporaire:', deleteError.message);
    } else {
      console.log('Document temporaire supprimé avec succès');
    }
    
    // ÉTAPE 5: Retourner les données extraites (pas le document original)
    return new Response(JSON.stringify({
      success: true,
      extractedData,
      message: 'Traitement OCR terminé - Document traité de manière sécurisée et conforme RGPD'
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('=== ERREUR OCR SÉCURISÉ ===', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
    
    return new Response(JSON.stringify({
      success: false,
      error: errorMessage,
      extractedData: {
        cadastralReference: 'EXTRACTION_FAILED: ' + errorMessage,
        propertyAddress: 'Extraction automatique échouée',
        ownerName: 'Veuillez saisir manuellement',
        propertyType: 'MAISON',
        livingArea: 0,
        numberOfRooms: 0,
        comfortElements: {
          waterSupply: true,
          electricity: true,
          gas: false,
          sewerage: true,
          bathrooms: 1,
          toilets: 1
        },
        cadastralValue: 0,
        taxAmount: 0,
        taxYear: new Date().getFullYear(),
        vlcBreakdown: {
          baseValue: 0,
          coefficients: {},
          finalValue: 0
        },
        documentType: 'avis_taxe_fonciere' as const,
        confidence: 0.1
      }
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

/**
 * Extrait les données structurées du texte OCR
 */
function extractDataFromText(text: string, filename: string): ExtractedTaxData {
  console.log('=== EXTRACTION DONNÉES ===');
  
  // Patterns de reconnaissance pour les documents fiscaux français
  const patterns = {
    cadastralReference: /(?:invariant|référence|cadastral)[\s:]*([A-Z0-9\s]+)/i,
    propertyAddress: /(?:adresse|situation|propriété)[\s:]*([^\n]+)/i,
    ownerName: /(?:propriétaire|nom|titulaire)[\s:]*([^\n]+)/i,
    livingArea: /(?:surface|habitable|m²|m2)[\s:]*(\d+)[\s]*m/i,
    taxAmount: /(?:taxe|montant|total|€)[\s:]*(\d+[,.]?\d*)[\s]*€?/i,
    vlc: /(?:valeur.*locative|VLC|V\.L\.C)[\s:]*(\d+[,.]?\d*)/i
  };
  
  const result: any = {};
  let extractedCount = 0;
  
  // Extraction référence cadastrale
  const cadastralMatch = text.match(patterns.cadastralReference);
  if (cadastralMatch) {
    result.cadastralReference = cadastralMatch[1].trim();
    extractedCount++;
    console.log('Référence cadastrale trouvée:', result.cadastralReference);
  }
  
  // Extraction adresse
  const addressMatch = text.match(patterns.propertyAddress);
  if (addressMatch) {
    result.propertyAddress = addressMatch[1].trim();
    extractedCount++;
    console.log('Adresse trouvée:', result.propertyAddress);
  }
  
  // Extraction propriétaire
  const ownerMatch = text.match(patterns.ownerName);
  if (ownerMatch) {
    result.ownerName = ownerMatch[1].trim();
    extractedCount++;
    console.log('Propriétaire trouvé:', result.ownerName);
  }
  
  // Extraction surface habitable
  const areaMatch = text.match(patterns.livingArea);
  if (areaMatch) {
    result.livingArea = parseInt(areaMatch[1]);
    extractedCount++;
    console.log('Surface trouvée:', result.livingArea);
  }
  
  // Extraction montant de la taxe
  const taxMatch = text.match(patterns.taxAmount);
  if (taxMatch) {
    result.taxAmount = parseFloat(taxMatch[1].replace(',', '.'));
    extractedCount++;
    console.log('Montant taxe trouvé:', result.taxAmount);
  }
  
  // Extraction valeur locative cadastrale
  const vlcMatch = text.match(patterns.vlc);
  if (vlcMatch) {
    result.cadastralValue = parseFloat(vlcMatch[1].replace(',', '.'));
    extractedCount++;
    console.log('VLC trouvée:', result.cadastralValue);
  }
  
  // Extraction année (recherche de pattern d'année 20XX)
  const yearMatch = text.match(/(?:année|exercice)[\s:]*(\d{4})|(\d{4})/i);
  if (yearMatch) {
    result.taxYear = parseInt(yearMatch[1] || yearMatch[2]);
    extractedCount++;
    console.log('Année trouvée:', result.taxYear);
  }
  
  // Estimation du type de propriété
  if (text.toLowerCase().includes('maison')) {
    result.propertyType = 'MAISON';
    extractedCount++;
    console.log('Type propriété: MAISON');
  } else if (text.toLowerCase().includes('appartement')) {
    result.propertyType = 'APPARTEMENT';
    extractedCount++;
    console.log('Type propriété: APPARTEMENT');
  }
  
  // Estimation du nombre de pièces
  const roomsMatch = text.match(/(\d+)\s*(?:pièces?|chambres?)/i);
  if (roomsMatch) {
    result.numberOfRooms = parseInt(roomsMatch[1]);
    extractedCount++;
    console.log('Nombre de pièces trouvé:', result.numberOfRooms);
  }
  
  // Calcul de la confiance basé sur le nombre de données extraites
  result.confidence = Math.min(0.9, Math.max(0.3, extractedCount / 8));
  
  console.log('=== RÉSULTAT EXTRACTION ===');
  console.log('Champs extraits:', extractedCount);
  console.log('Confiance:', result.confidence);
  
  // Détermination du type de document
  const documentType = identifyDocumentType(filename);
  
  return {
    cadastralReference: result.cadastralReference || 'NON_TROUVE',
    propertyAddress: result.propertyAddress || 'Adresse non trouvée',
    ownerName: result.ownerName || 'Propriétaire non trouvé',
    propertyType: result.propertyType || 'MAISON',
    livingArea: result.livingArea || 0,
    numberOfRooms: result.numberOfRooms || 0,
    comfortElements: {
      waterSupply: true,
      electricity: true,
      gas: false,
      sewerage: true,
      bathrooms: 1,
      toilets: 1
    },
    cadastralValue: result.cadastralValue || 0,
    taxAmount: result.taxAmount || 0,
    taxYear: result.taxYear || new Date().getFullYear(),
    vlcBreakdown: {
      baseValue: 0,
      coefficients: {},
      finalValue: result.cadastralValue || 0
    },
    documentType,
    confidence: result.confidence
  };
}

/**
 * Identifie le type de document fiscal
 */
function identifyDocumentType(filename: string): ExtractedTaxData['documentType'] {
  const name = filename.toLowerCase();
  
  if (name.includes('h1') || name.includes('declaration')) {
    return 'declaration_h1';
  }
  if (name.includes('fiche') || name.includes('evaluation')) {
    return 'fiche_evaluation';
  }
  if (name.includes('avis') || name.includes('taxe')) {
    return 'avis_taxe_fonciere';
  }
  
  return 'avis_taxe_fonciere'; // Par défaut
}

/**
 * Fonction de fallback avec OCR.space
 */
async function fallbackToOCRSpace(file: File, ocrApiKey: string): Promise<ExtractedTaxData> {
  console.log('Fallback vers OCR.space...');
  
  const ocrFormData = new FormData();
  ocrFormData.append('file', file);
  ocrFormData.append('language', 'fre');
  ocrFormData.append('isOverlayRequired', 'false');
  ocrFormData.append('filetype', file.type.includes('pdf') ? 'PDF' : 'Auto');
  ocrFormData.append('detectOrientation', 'false');
  ocrFormData.append('isTable', 'false');
  ocrFormData.append('OCREngine', '2');
  
  const ocrResponse = await fetch('https://api.ocr.space/parse/image', {
    method: 'POST',
    headers: {
      'apikey': ocrApiKey
    },
    body: ocrFormData
  });
  
  if (!ocrResponse.ok) {
    throw new Error(`Erreur OCR HTTP: ${ocrResponse.status}`);
  }
  
  const ocrResult = await ocrResponse.json();
  console.log('Résultat OCR.space reçu');
  
  if (ocrResult.IsErroredOnProcessing || !ocrResult.ParsedResults || ocrResult.ParsedResults.length === 0) {
    throw new Error('Échec extraction OCR: ' + (ocrResult.ErrorMessage || 'Erreur inconnue'));
  }
  
  const extractedText = ocrResult.ParsedResults[0].ParsedText;
  console.log('Texte extrait OCR.space, longueur:', extractedText.length);
  
  return extractDataFromText(extractedText, file.name);
}