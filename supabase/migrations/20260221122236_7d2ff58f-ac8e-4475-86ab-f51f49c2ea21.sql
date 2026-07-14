-- Fix the permissive INSERT policy on dossier_status_history
-- The current policy "Authenticated users can insert status history" WITH CHECK (auth.uid() IS NOT NULL)
-- is too permissive. Restrict to only allow inserts for dossiers owned by the user.

DROP POLICY IF EXISTS "Authenticated users can insert status history" ON public.dossier_status_history;

CREATE POLICY "Users can insert status history for their dossiers"
ON public.dossier_status_history FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND dossier_id IN (
    SELECT id FROM public.dossiers_taxe_fonciere
    WHERE user_id = auth.uid()
  )
);