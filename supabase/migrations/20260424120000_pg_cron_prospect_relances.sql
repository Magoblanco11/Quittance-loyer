-- Automatisation des relances prospects (J+0 / J+3) via pg_cron
-- Déclenche `cron-prospect-relances` tous les jours à 9h00 UTC
-- La fonction détecte les prospects sans première relance (J+0)
-- et ceux éligibles à la deuxième relance (J+3 passé).
--
-- Désactivation : SELECT cron.unschedule('auto-prospect-relances');
-- Historique     : SELECT * FROM cron.job_run_details WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'auto-prospect-relances') ORDER BY start_time DESC LIMIT 20;

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

DO $$
BEGIN
  PERFORM cron.unschedule('auto-prospect-relances');
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
$$;

SELECT cron.schedule(
  'auto-prospect-relances',
  '0 9 * * *',
  format(
    $$
    SELECT net.http_post(
      url        := %L,
      headers    := '{"Authorization": "Bearer %s", "Content-Type": "application/json"}'::jsonb,
      body       := '{}'::jsonb,
      timeout_milliseconds := 60000
    ) AS request_id;
    $$,
    'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/cron-prospect-relances',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjbmNpaHBxd3VnY3NobWd4ZndlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NzgzMjAsImV4cCI6MjA3MzQ1NDMyMH0.y7j4sC-V69XeQ0lawfXgdBOvBuD_leJpHvx-gl-imP4'
  )
);
