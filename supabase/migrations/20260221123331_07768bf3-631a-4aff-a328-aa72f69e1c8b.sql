-- Allow users to view their own reclamation packages (linked via dossier ownership)
CREATE POLICY "Users can view their own reclamation packages"
ON public.reclamation_packages FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.dossiers_taxe_fonciere d
    WHERE d.id = reclamation_packages.dossier_id
    AND d.user_id = auth.uid()
  )
);