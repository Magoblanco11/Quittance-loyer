-- Correctif : les jobs pg_cron authentifiaient les Edge Functions avec la clé ANON,
-- mais depuis le 25/05/2026 (commit 5ff375d) les fonctions cron-* exigent la clé
-- SERVICE_ROLE (`token !== SERVICE_ROLE_KEY` → 401). Résultat : depuis cette date,
-- TOUS les jobs cron renvoyaient 401 et plus aucune relance automatique n'était envoyée.
--
-- Symptôme constaté : réclamation envoyée le 09/05, 1 relance le 20/05, puis blocage
-- ("Due depuis le 27/05") car la 2ᵉ relance, due après le 25/05, n'a jamais pu partir.
--
-- Ce correctif reprogramme les trois jobs pour lire la clé service_role depuis Supabase
-- Vault au moment de l'exécution (aucun secret en clair dans le SQL ni dans cron.job).
--
-- ⚠ PRÉREQUIS — exécuter UNE FOIS dans le SQL editor (ou via MCP execute_sql) avec la
--   vraie clé service_role du projet (Dashboard → Settings → API → service_role key) :
--
--     select vault.create_secret(
--       '<SERVICE_ROLE_KEY>',
--       'cron_service_role_key',
--       'Clé service_role utilisée par les jobs pg_cron pour appeler les Edge Functions'
--     );
--
--   Si le secret existe déjà, le mettre à jour :
--     select vault.update_secret(
--       (select id from vault.secrets where name = 'cron_service_role_key'),
--       '<SERVICE_ROLE_KEY>'
--     );
--
-- Tant que ce secret n'existe pas, le sous-select renvoie NULL et l'en-tête
-- Authorization sera vide → 401. Le secret DOIT donc être créé pour réactiver les relances.

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Désinscription idempotente des trois jobs existants (clé anon)
DO $$
DECLARE
  job text;
BEGIN
  FOREACH job IN ARRAY ARRAY[
    'auto-relances-sip-quotidien',
    'auto-generate-dossiers',
    'auto-prospect-relances'
  ] LOOP
    BEGIN
      PERFORM cron.unschedule(job);
    EXCEPTION WHEN OTHERS THEN
      NULL; -- Le job n'existait pas, c'est OK
    END;
  END LOOP;
END;
$$;

-- 1) Relances SIP — lundi–vendredi à 8h00 UTC (9h Paris hiver, 10h Paris été)
SELECT cron.schedule(
  'auto-relances-sip-quotidien',
  '0 8 * * 1-5',
  $cron$
  SELECT net.http_post(
    url     := 'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/cron-relances-sip',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_role_key'
      )
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $cron$
);

-- 2) Génération automatique des dossiers — toutes les 5 minutes
SELECT cron.schedule(
  'auto-generate-dossiers',
  '*/5 * * * *',
  $cron$
  SELECT net.http_post(
    url     := 'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/cron-auto-generate',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_role_key'
      )
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $cron$
);

-- 3) Relances prospects — tous les jours à 9h00 UTC
SELECT cron.schedule(
  'auto-prospect-relances',
  '0 9 * * *',
  $cron$
  SELECT net.http_post(
    url     := 'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/cron-prospect-relances',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_role_key'
      )
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $cron$
);

-- Vérification : lister les jobs et leur dernière exécution
-- SELECT jobid, jobname, schedule, active FROM cron.job
--   WHERE jobname IN ('auto-relances-sip-quotidien','auto-generate-dossiers','auto-prospect-relances');
-- SELECT j.jobname, d.status, d.return_message, d.start_time
--   FROM cron.job_run_details d JOIN cron.job j USING (jobid)
--   WHERE j.jobname IN ('auto-relances-sip-quotidien','auto-generate-dossiers','auto-prospect-relances')
--   ORDER BY d.start_time DESC LIMIT 30;
