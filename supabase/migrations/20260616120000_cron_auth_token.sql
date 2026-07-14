-- Auth des jobs pg_cron via un jeton partagé dédié `CRON_SECRET` (lu depuis Vault).
--
-- Historique : depuis le 25/05 les fonctions cron-* exigent un token == SUPABASE_SERVICE_ROLE_KEY.
-- Les crons envoyaient l'anon (20260418/20260422/20260424) puis, après 20260603, lisaient un
-- secret Vault jamais valide. De plus, le projet est passé aux JWT Signing Keys : la clé
-- service_role legacy est DEPRECATED et sa valeur injectée ne correspond plus à la clé affichée.
-- Résultat : 401 sur les 4 jobs (relances SIP, génération dossiers, relances prospects, IMAP IONOS)
-- depuis ~3 semaines, en silence (pg_net est fire-and-forget : job_run_details affiche "succeeded"
-- même sur 401 ; le vrai statut n'est que dans net._http_response).
--
-- Correctif durable : un jeton CRON_SECRET contrôlé des DEUX côtés (env Edge Functions + Vault),
-- indépendant des clés Supabase dépréciées. Les fonctions acceptent CRON_SECRET (repli service_role
-- conservé). Ce job lit le jeton depuis Vault au runtime (aucun secret en clair dans le SQL).
--
-- ⚠ PRÉREQUIS (exécutés AVANT cette migration) :
--   1. Edge Functions → Secrets → ajouter CRON_SECRET = <valeur aléatoire forte>
--   2. SQL : select vault.create_secret('<même valeur>', 'cron_auth_token', '...');
-- Le garde-fou ci-dessous bloque la migration tant que le secret Vault est absent/NULL.

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- ─── Garde-fou anti-récidive : refuser le déploiement sans le prérequis ─────────
DO $$
BEGIN
  IF (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_auth_token') IS NULL THEN
    RAISE EXCEPTION
      'PRÉREQUIS MANQUANT: le secret Vault "cron_auth_token" est absent ou NULL. Créez-le '
      '(vault.create_secret(...)) avec la MÊME valeur que le secret Edge Function CRON_SECRET '
      'AVANT d''appliquer cette migration.';
  END IF;
END;
$$;

-- ─── Désinscription idempotente des 4 jobs ──────────────────────────────────────
DO $$
DECLARE
  job text;
BEGIN
  FOREACH job IN ARRAY ARRAY[
    'auto-relances-sip-quotidien',
    'auto-generate-dossiers',
    'auto-prospect-relances',
    'poll-ionos-inbox'
  ] LOOP
    BEGIN
      PERFORM cron.unschedule(job);
    EXCEPTION WHEN OTHERS THEN
      NULL; -- Le job n'existait pas, c'est OK
    END;
  END LOOP;
END;
$$;

-- 1) Relances SIP — lundi–vendredi à 8h00 UTC
SELECT cron.schedule(
  'auto-relances-sip-quotidien',
  '0 8 * * 1-5',
  $cron$
  SELECT net.http_post(
    url     := 'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/cron-relances-sip',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_auth_token'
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
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_auth_token'
      )
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 120000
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
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_auth_token'
      )
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $cron$
);

-- 4) Poll IMAP IONOS — toutes les 15 min, jours ouvrés 08h–18h UTC
SELECT cron.schedule(
  'poll-ionos-inbox',
  '*/15 8-18 * * 1-5',
  $cron$
  SELECT net.http_post(
    url     := 'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/poll-ionos-inbox',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'cron_auth_token'
      )
    ),
    body    := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
  $cron$
);

-- Vérification :
-- SELECT jobname, schedule, active, command LIKE '%cron_auth_token%' AS uses_token
--   FROM cron.job WHERE jobname IN
--   ('auto-relances-sip-quotidien','auto-generate-dossiers','auto-prospect-relances','poll-ionos-inbox');
