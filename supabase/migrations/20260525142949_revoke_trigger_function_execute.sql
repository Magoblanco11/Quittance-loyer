-- =============================================================================
-- REVOKE EXECUTE on SECURITY DEFINER trigger functions from API roles
-- These functions are invoked exclusively via database triggers.
-- Triggers fire as the table owner regardless of EXECUTE grants, so revoking
-- API-role access has no effect on trigger behavior.
-- =============================================================================

-- Trigger-only functions: no API caller should invoke them directly.
REVOKE EXECUTE ON FUNCTION public.log_dossier_status_change() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.calculate_learning_metrics() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

-- has_role: already hardened in 20260509120000_security_hardening.sql.
-- Repeated here for completeness; all statements are idempotent.
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
