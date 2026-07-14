-- Corriger la policy RLS pour permettre la création de dossiers anonymes
DROP POLICY IF EXISTS "Allow anonymous dossier creation" ON public.dossiers_taxe_fonciere;

CREATE POLICY "Allow anonymous dossier creation"
ON public.dossiers_taxe_fonciere
FOR INSERT
WITH CHECK (
  (email IS NOT NULL) AND 
  (user_id IS NULL OR user_id = auth.uid())
);