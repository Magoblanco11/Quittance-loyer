-- Garde-fou runtime : détecte les appels cron->Edge Functions en échec (non-2xx).
--
-- Pourquoi : pg_net est fire-and-forget. cron.job_run_details affiche toujours
-- "succeeded" (la requête HTTP est seulement mise en file), même quand la réponse
-- réelle est un 401. Le vrai statut n'existe que dans net._http_response, que
-- personne ne consulte -> une panne (ex. secret Vault manquant) peut durer des
-- semaines en silence. Ce moniteur agrège ces statuts et expose une alerte admin.
--
-- Non circulaire par construction : le cron de surveillance n'appelle AUCUNE Edge
-- Function (pas de net.http_post) -- c'est du SQL local pur, donc jamais soumis au
-- 401 qu'il est censé détecter.

CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ── Table de synthèse (lecture admin uniquement) ───────────────────────────────
CREATE TABLE IF NOT EXISTS public.cron_health_log (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  checked_at    timestamptz NOT NULL DEFAULT now(),
  window_hours  integer     NOT NULL,
  failing_count integer     NOT NULL,  -- réponses non-2xx dans la fenêtre
  total_count   integer     NOT NULL,  -- réponses HTTP totales dans la fenêtre
  last_status   integer,               -- dernier status_code observé (NULL si timeout/erreur)
  details       jsonb       NOT NULL DEFAULT '[]'::jsonb
);

ALTER TABLE public.cron_health_log ENABLE ROW LEVEL SECURITY;

-- SELECT réservé aux admins ; aucune policy INSERT -> écriture seulement via la
-- fonction SECURITY DEFINER / service_role (qui contourne la RLS).
DROP POLICY IF EXISTS "Admins can read cron health log" ON public.cron_health_log;
CREATE POLICY "Admins can read cron health log"
  ON public.cron_health_log
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ── Fonction de scan ───────────────────────────────────────────────────────────
-- SECURITY DEFINER car net._http_response n'est pas exposé aux rôles applicatifs.
CREATE OR REPLACE FUNCTION public.record_cron_health(p_window_hours integer DEFAULT 48)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, net, pg_temp
AS $$
DECLARE
  v_total   integer;
  v_failing integer;
  v_last    integer;
  v_details jsonb;
BEGIN
  SELECT count(*),
         count(*) FILTER (WHERE status_code IS NULL OR status_code >= 400),
         (SELECT status_code FROM net._http_response
            WHERE created >= now() - make_interval(hours => p_window_hours)
            ORDER BY created DESC LIMIT 1)
    INTO v_total, v_failing, v_last
  FROM net._http_response
  WHERE created >= now() - make_interval(hours => p_window_hours);

  SELECT coalesce(jsonb_agg(d ORDER BY d.created DESC), '[]'::jsonb)
    INTO v_details
  FROM (
    SELECT created,
           status_code,
           left(coalesce(error_msg, content), 200) AS message
    FROM net._http_response
    WHERE created >= now() - make_interval(hours => p_window_hours)
      AND (status_code IS NULL OR status_code >= 400)
    ORDER BY created DESC
    LIMIT 20
  ) d;

  INSERT INTO public.cron_health_log (window_hours, failing_count, total_count, last_status, details)
  VALUES (p_window_hours, coalesce(v_failing, 0), coalesce(v_total, 0), v_last, v_details);

  -- Rétention courte (net._http_response est lui-même auto-purgé par pg_net).
  DELETE FROM public.cron_health_log WHERE checked_at < now() - interval '30 days';
END;
$$;

REVOKE EXECUTE ON FUNCTION public.record_cron_health(integer) FROM PUBLIC;
GRANT  EXECUTE ON FUNCTION public.record_cron_health(integer) TO service_role;

-- ── Cron de surveillance (SQL local pur, toutes les heures) ────────────────────
DO $$
BEGIN
  PERFORM cron.unschedule('cron-health-monitor');
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
$$;

SELECT cron.schedule(
  'cron-health-monitor',
  '0 * * * *',
  $cron$ SELECT public.record_cron_health(48); $cron$
);

-- Vérification :
-- SELECT public.record_cron_health(48);
-- SELECT * FROM public.cron_health_log ORDER BY checked_at DESC LIMIT 1;
