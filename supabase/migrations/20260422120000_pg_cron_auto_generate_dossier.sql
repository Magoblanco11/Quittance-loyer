-- Auto-génération des dossiers après signature du mandat via pg_cron
-- Déclenche `cron-auto-generate` toutes les 5 minutes
-- La fonction détecte les dossiers mandate_signed sans reclamation_package
-- et lance generate-complete-dossier pour chacun (max 10 par run).
--
-- Désactivation : SELECT cron.unschedule('auto-generate-dossiers');
-- Historique     : SELECT * FROM cron.job_run_details WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'auto-generate-dossiers') ORDER BY start_time DESC LIMIT 20;

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

DO $$
BEGIN
  PERFORM cron.unschedule('auto-generate-dossiers');
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
$$;

SELECT cron.schedule(
  'auto-generate-dossiers',
  '*/5 * * * *',
  format(
    $$
    SELECT net.http_post(
      url        := %L,
      headers    := '{"Authorization": "Bearer %s", "Content-Type": "application/json"}'::jsonb,
      body       := '{}'::jsonb,
      timeout_milliseconds := 120000
    ) AS request_id;
    $$,
    'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/cron-auto-generate',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjbmNpaHBxd3VnY3NobWd4ZndlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NzgzMjAsImV4cCI6MjA3MzQ1NDMyMH0.y7j4sC-V69XeQ0lawfXgdBOvBuD_leJpHvx-gl-imP4'
  )
);
