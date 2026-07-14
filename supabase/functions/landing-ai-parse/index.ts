import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Configuration des types de fichiers acceptés par Landing AI
const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];

// Taille maximale de fichier (10MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024;

/**
 * Gère les erreurs HTTP spécifiques de l'API Landing AI
 */
function getLandingAIErrorMessage(status: number, errorText: string): string {
  switch (status) {
    case 400:
      return 'Requête invalide - Vérifiez le format du fichier. Types acceptés: PDF, JPEG, PNG, WebP (max 10MB)';
    case 401:
      return 'Authentification échouée - Vérifiez que la variable d\'environnement VISION_AGENT_API_KEY est correctement configurée';
    case 403:
      return 'Accès refusé - Vérifiez les permissions de la clé API Landing AI (VISION_AGENT_API_KEY)';
    case 404:
      return 'Endpoint API Landing AI non trouvé - Vérifiez l\'URL de l\'API';
    case 413:
      return 'Fichier trop volumineux - Taille maximale: 10MB';
    case 429:
      return 'Quota API Landing AI dépassé - Attendez quelques instants avant de réessayer';
    case 500:
      return 'Erreur serveur Landing AI - Réessayez plus tard';
    case 503:
      return 'Service Landing AI temporairement indisponible - Réessayez plus tard';
    default:
      return `Erreur API Landing AI (${status}): ${errorText.substring(0, 200)}`;
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Auth: require valid JWT to prevent API quota abuse
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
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
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Selon la documentation Landing AI, la variable d'environnement doit s'appeler VISION_AGENT_API_KEY
    // Support également de LANDING_AI_API_KEY pour compatibilité rétroactive
    const API_KEY = Deno.env.get('VISION_AGENT_API_KEY') || Deno.env.get('LANDING_AI_API_KEY');
    
    if (!API_KEY) {
      console.error('Landing AI API key not configured. Set VISION_AGENT_API_KEY environment variable.');
      return new Response(
        JSON.stringify({ 
          error: 'Landing AI API key not configured',
          details: 'Set VISION_AGENT_API_KEY environment variable in Supabase dashboard'
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return new Response(
        JSON.stringify({ error: 'Aucun fichier fourni' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Validation du type de fichier
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return new Response(
        JSON.stringify({ 
          error: 'Type de fichier non supporté',
          details: `Types acceptés: ${ALLOWED_FILE_TYPES.join(', ')}. Type reçu: ${file.type || 'inconnu'}`
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Validation de la taille du fichier
    if (file.size > MAX_FILE_SIZE) {
      return new Response(
        JSON.stringify({ 
          error: 'Fichier trop volumineux',
          details: `Taille maximale: ${MAX_FILE_SIZE / 1024 / 1024}MB. Taille du fichier: ${(file.size / 1024 / 1024).toFixed(2)}MB`
        }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Validation de la taille minimale (fichier vide)
    if (file.size === 0) {
      return new Response(
        JSON.stringify({ error: 'Le fichier est vide' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    console.log('Processing file:', file.name, 'Type:', file.type, 'Size:', file.size, 'bytes');

    // Prepare form data for Landing AI
    const landingFormData = new FormData();
    landingFormData.append('file', file);

    // Authentification Landing AI selon la documentation officielle
    // Format requis: Bearer token (pas Basic Auth)
    // Documentation: https://docs.landing.ai/agentic-document-extraction/api-reference
    // headers = {"Authorization": f"Bearer {api_key}"}
    const authHeader = `Bearer ${API_KEY}`;

    // Call Landing AI API
    // Endpoint: https://api.va.eu-west-1.landing.ai/v1/ade/parse
    // Documentation: Vérifier dans la documentation officielle si l'endpoint a changé
    const response = await fetch('https://api.va.eu-west-1.landing.ai/v1/ade/parse', {
      method: 'POST',
      headers: {
        'Authorization': authHeader,
      },
      body: landingFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      const errorMessage = getLandingAIErrorMessage(response.status, errorText);
      
      console.error('Landing AI API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText.substring(0, 500),
      });

      return new Response(
        JSON.stringify({ 
          error: errorMessage,
          status: response.status,
          details: errorText.substring(0, 500) // Limiter la taille pour éviter des réponses trop grandes
        }),
        {
          status: response.status >= 500 ? 502 : response.status, // Proxy les erreurs 5xx comme 502
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const result = await response.json();
    console.log('Landing AI response received successfully');

    return new Response(
      JSON.stringify(result),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );

  } catch (error) {
    console.error('Error in landing-ai-parse function:', error);
    
    // Distinguer les types d'erreurs
    let errorMessage = 'Erreur interne du serveur';
    let statusCode = 500;
    
    if (error instanceof TypeError && error.message.includes('fetch')) {
      errorMessage = 'Impossible de contacter l\'API Landing AI - Vérifiez votre connexion';
      statusCode = 503;
    } else if (error instanceof Error) {
      errorMessage = `Erreur: ${error.message}`;
    }
    
    return new Response(
      JSON.stringify({ 
        error: errorMessage,
        details: error instanceof Error ? error.message : 'Unknown error'
      }),
      {
        status: statusCode,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
