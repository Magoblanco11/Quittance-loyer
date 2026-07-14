-- Automatisation des relances SIP via pg_cron
-- Déclenche `cron-relances-sip` chaque jour ouvré à 9h00 heure de Paris (8h UTC hiver)
-- La fonction envoie les relances aux services des impôts pour les réclamations envoyées
-- sans réponse dont la prochaine_relance_at est dépassée.
--
-- Désactivation d'une relance individuelle : passer relances_en_pause = true sur la réclamation
-- Désactivation du cron entier : SELECT cron.unschedule('auto-relances-sip-quotidien');

-- Extensions requises (déjà disponibles sur tous les projets Supabase)
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Supprimer l'ancien job s'il existe (idempotent)
DO $$
BEGIN
  PERFORM cron.unschedule('auto-relances-sip-quotidien');
EXCEPTION WHEN OTHERS THEN
  NULL; -- Le job n'existait pas, c'est OK
END;
$$;

-- Programmer le job : lundi–vendredi à 8h00 UTC (9h Paris hiver, 10h Paris été)
SELECT cron.schedule(
  'auto-relances-sip-quotidien',
  '0 8 * * 1-5',
  format(
    $$
    SELECT net.http_post(
      url        := %L,
      headers    := '{"Authorization": "Bearer %s", "Content-Type": "application/json"}'::jsonb,
      body       := '{}'::jsonb,
      timeout_milliseconds := 30000
    ) AS request_id;
    $$,
    'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/cron-relances-sip',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjbmNpaHBxd3VnY3NobWd4ZndlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NzgzMjAsImV4cCI6MjA3MzQ1NDMyMH0.y7j4sC-V69XeQ0lawfXgdBOvBuD_leJpHvx-gl-imP4'
  )
);

-- Vérification : lister les jobs programmés
-- SELECT * FROM cron.job WHERE jobname = 'auto-relances-sip-quotidien';
--
-- Historique des exécutions (dernières 100) :
-- SELECT * FROM cron.job_run_details WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'auto-relances-sip-quotidien') ORDER BY start_time DESC LIMIT 100;
