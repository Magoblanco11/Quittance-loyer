import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  // Auth: jeton partagé CRON_SECRET (pg_cron) ou clé service_role en repli.
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const cronSecret = Deno.env.get('CRON_SECRET') ?? '';
  const token = (req.headers.get('Authorization') ?? '').replace('Bearer ', '');
  const authorized = (cronSecret !== '' && token === cronSecret) ||
                     (Boolean(serviceRoleKey) && token === serviceRoleKey);
  if (!authorized) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
  const supabase = createClient(supabaseUrl, serviceRoleKey);

  try {
    // Trouver tous les dossiers mandate_signed sans package
    const [{ data: dossiers, error: dossierError }, { data: packages, error: pkgError }] = await Promise.all([
      supabase.from('dossiers_taxe_fonciere').select('id').eq('status', 'mandate_signed'),
      supabase.from('reclamation_packages').select('dossier_id'),
    ]);

    if (dossierError) throw dossierError;
    if (pkgError) throw pkgError;

    const packagedIds = new Set((packages || []).map((p: any) => p.dossier_id).filter(Boolean));
    const orphans = (dossiers || []).filter((d: any) => !packagedIds.has(d.id));

    if (orphans.length === 0) {
      console.log('[cron-auto-generate] Aucun dossier orphelin');
      return new Response(JSON.stringify({ generated: 0 }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`[cron-auto-generate] ${orphans.length} dossier(s) orphelin(s) trouvé(s)`);

    const results: { id: string; success: boolean; error?: string }[] = [];

    for (const dossier of orphans.slice(0, 10)) {
      try {
        // Appel avec le service role key → bypasse la vérification ownership
        const { error } = await supabase.functions.invoke('generate-complete-dossier', {
          body: { dossierId: dossier.id },
        });
        results.push({ id: dossier.id, success: !error, error: error?.message });
        if (!error) {
          console.log(`[cron-auto-generate] ✅ Dossier ${dossier.id} généré`);
        } else {
          console.error(`[cron-auto-generate] ❌ Dossier ${dossier.id} : ${error.message}`);
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        results.push({ id: dossier.id, success: false, error: msg });
        console.error(`[cron-auto-generate] ❌ Dossier ${dossier.id} : ${msg}`);
      }
    }

    const generated = results.filter((r) => r.success).length;
    const failed = results.filter((r) => !r.success).length;

    return new Response(JSON.stringify({ generated, failed, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('[cron-auto-generate] Erreur critique :', msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
