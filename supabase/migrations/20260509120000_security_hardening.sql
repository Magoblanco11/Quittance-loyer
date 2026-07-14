-- =============================================================================
-- SECURITY HARDENING MIGRATION
-- Addresses vulnerabilities reported in the Lovable security audit
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. CENTRES_IMPOTS — Restrict SELECT to authenticated users only
--    Prevents unauthenticated scrapers from harvesting email_reclamation at scale.
--    The get-centre-impots Edge Function is updated to use service_role for DB reads.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Centres impots are publicly readable" ON public.centres_impots;

CREATE POLICY "Centres impots readable by authenticated users"
  ON public.centres_impots
  FOR SELECT
  TO authenticated
  USING (auth.uid() IS NOT NULL);

-- ---------------------------------------------------------------------------
-- 2. AUDIT_LOG — Remove user-facing INSERT policy
--    The audit log must be tamper-evident. Client-side INSERT allows users to
--    fabricate actions, timestamps, and IP addresses.
--    All writes now go through trusted Edge Functions (service_role bypasses RLS).
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Users can create their own audit logs" ON public.audit_log;

-- Note: service_role clients in Edge Functions bypass RLS automatically.
-- The new log-audit-action Edge Function validates the JWT and writes via service_role.

-- ---------------------------------------------------------------------------
-- 3. DOSSIER_STATUS_HISTORY — Remove authenticated user INSERT policy
--    Any authenticated user could fabricate status transitions (e.g., 'won', 'refund_processed').
--    The log_dossier_status_change() trigger (SECURITY DEFINER) handles all legitimate writes.
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Authenticated users can insert status history" ON public.dossier_status_history;

-- No replacement INSERT policy needed: the SECURITY DEFINER trigger
-- log_dossier_status_change() runs as the function owner and handles inserts automatically.

-- ---------------------------------------------------------------------------
-- 4. HAS_ROLE — Revoke EXECUTE from anonymous (public) role
--    Prevents unauthenticated API callers from probing role assignments.
--    Authenticated users retain EXECUTE (required for RLS policy evaluation).
-- ---------------------------------------------------------------------------
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO service_role;

-- ---------------------------------------------------------------------------
-- 5. EXTENSIONS — Move pg_cron and pg_net out of the public schema
--    Extensions in public are exposed via the PostgREST API.
-- ---------------------------------------------------------------------------
-- Note: In Supabase hosted environments, pg_cron may already reside in its own
-- schema managed by the platform. Run `SELECT * FROM pg_extension WHERE extname IN
-- ('pg_cron','pg_net');` to verify the current extnamespace before applying.
-- If extnamespace = 'public', execute:
--
--   ALTER EXTENSION pg_net SET SCHEMA extensions;
--
-- pg_cron cannot be moved via ALTER EXTENSION (Supabase manages it in the cron schema).
-- Contact Supabase support or use the dashboard to relocate pg_cron if needed.
--
-- Applied here: move pg_net to extensions schema (safe, no internal references change).
DO $$
BEGIN
  -- Only move pg_net if it is currently in the public schema
  IF EXISTS (
    SELECT 1 FROM pg_extension e
    JOIN pg_namespace n ON n.oid = e.extnamespace
    WHERE e.extname = 'pg_net' AND n.nspname = 'public'
  ) THEN
    EXECUTE 'ALTER EXTENSION pg_net SET SCHEMA extensions';
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 6. CONTACT_MESSAGES — WITH CHECK (true) on INSERT is INTENTIONAL
--    Public contact form: anonymous users must be able to submit.
--    Rate limiting is enforced at the application/Edge Function layer.
--    No change required. Documented here for audit trail clarity.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- 7. ADMIN_ALERTS — WITH CHECK (true) on INSERT is INTENTIONAL
--    Zero-tax calculation alerts are triggered client-side before the user
--    has necessarily authenticated. Admins are the only readers.
--    No change required. Documented here for audit trail clarity.
-- ---------------------------------------------------------------------------
