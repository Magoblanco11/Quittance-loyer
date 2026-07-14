-- Aligne poll-ionos-inbox sur le pattern Vault service_role (cf. 20260603120000).
-- L'ancienne planification (20260429120000) passait le JWT anon littéral, mais la
-- fonction exige service_role (poll-ionos-inbox/index.ts isAuthorized) -> 401 à
-- chaque run, donc les réponses SIP n'étaient plus ingérées dans tax_responses.
--
-- PRÉREQUIS (déjà requis par 20260603120000) : le secret Vault
-- 'cron_service_role_key' doit exister et contenir la clé service_role du projet.
--   select vault.create_secret('<SERVICE_ROLE_KEY>', 'cron_service_role_key', '...');
-- Le garde-fou ci-dessous refuse d'appliquer la migration tant que ce n'est pas fait.

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- ── Garde-fou (fail-loud) : empêche le rejeu de l'incident "cron reprogrammé mais
--    secret Vault jamais créé -> Authorization vide -> 401 silencieux". ──────────
DO $$
BEGIN
  IF (
    SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_role_key'
  ) IS NULL THEN
    RAISE EXCEPTION
      'PRÉREQUIS MANQUANT: le secret Vault "cron_service_role_key" est absent ou NULL. '
      'Exécuter vault.create_secret(...) avec la clé service_role AVANT cette migration '
      '(cf. 20260603120000_pg_cron_service_role_vault_auth.sql).';
  END IF;
END;
$$;

-- Désinscription idempotente de l'ancien job (clé anon)
DO $$
BEGIN
  PERFORM cron.unschedule('poll-ionos-inbox');
EXCEPTION WHEN OTHERS THEN
  NULL; -- Le job n'existait pas, c'est OK
END;
$$;

-- Reprogrammation : lecture de la clé service_role depuis Vault au moment de
-- l'exécution (aucun secret en clair dans le SQL ni dans cron.job).
-- Schedule et timeout conservés à l'identique (poll IMAP lent -> 55s).
SELECT cron.schedule(
  'poll-ionos-inbox',
  '*/15 8-18 * * 1-5',
  $cron$
  SELECT net.http_post(
    url     := 'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/poll-ionos-inbox',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_service_role_key'
      )
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
  $cron$
);

-- Vérification :
-- SELECT jobname, schedule, active, command LIKE '%decrypted_secrets%' AS uses_vault
--   FROM cron.job WHERE jobname = 'poll-ionos-inbox';
