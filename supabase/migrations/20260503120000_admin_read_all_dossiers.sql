-- Permet aux admins de lire tous les dossiers (prospects inclus)
-- Sans cette politique, la requête prospects de AdminReclamationsV2 retournait 0
-- car la RLS "Users can view their own dossiers" ne laisse voir que user_id = auth.uid()

DROP POLICY IF EXISTS "Admins can view all dossiers" ON public.dossiers_taxe_fonciere;

CREATE POLICY "Admins can view all dossiers"
ON public.dossiers_taxe_fonciere
FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));
