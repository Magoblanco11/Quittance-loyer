---
name: new-edge-function
description: Template et checklist pour créer une nouvelle Supabase Edge Function Deno. Utiliser quand l'utilisateur veut créer une nouvelle function dans supabase/functions/.
disable-model-invocation: true
argument-hint: [nom-de-la-function]
---

# Nouvelle Edge Function : $ARGUMENTS

Crée `supabase/functions/$ARGUMENTS/index.ts` avec le pattern standard du projet.

## Structure obligatoire

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // 1. CORS preflight — toujours en premier
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // 2. JWT verification avec le client anon key
    const anonClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )
    const { data: { user }, error: authError } = await anonClient.auth.getUser()
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      })
    }

    // 3. Opérations DB avec le client service role
    const serviceClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    // TODO: implémenter la logique métier ici
    // Si accès à un dossier : vérifier dossier.user_id === user.id

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    })
  }
})
```

## Checklist sécurité (obligatoire avant de considérer la function terminée)

- [ ] CORS preflight `OPTIONS` → return early avec `corsHeaders`
- [ ] JWT vérifié avec le client **anon key** (pas service role)
- [ ] Si accès à un dossier : vérifier `dossier.user_id === user.id`
- [ ] Colonnes explicites — jamais `select('*')` sur `dossiers_taxe_fonciere`, `owner_details`, `reclamations`, `property_documents`
- [ ] Erreurs Resend capturées : `const { error } = await resend.emails.send(...); if (error) throw new Error(error.message)`
- [ ] Toutes les erreurs retournent JSON avec `Content-Type: application/json` + `corsHeaders`

## Si la function envoie un email (Resend)

```typescript
import { Resend } from "npm:resend"
const resend = new Resend(Deno.env.get('RESEND_API_KEY'))

const { data, error } = await resend.emails.send({
  from: 'Ma Taxe Foncière <contact@mataxefonciere.fr>',
  to: [userEmail],
  subject: '...',
  html: '...',
})
if (error) throw new Error(`Resend error: ${error.message}`)
```

## Déploiement

```bash
supabase functions deploy $ARGUMENTS
```

Les Edge Functions ne sont pas testées localement — tester contre le projet Supabase déployé.
