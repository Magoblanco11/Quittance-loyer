-- Permet aux admins de supprimer manuellement des dossiers/prospects
-- Sans cette policy, "Users can delete their own dossiers" (auth.uid() = user_id)
-- bloque silencieusement les admins sur les prospects (user_id = null) :
-- la requête DELETE ne matche aucune ligne, PostgREST renvoie error: null
-- avec 0 ligne affectée — le front affiche un faux succès.

DROP POLICY IF EXISTS "Admins can delete all dossiers" ON public.dossiers_taxe_fonciere;

CREATE POLICY "Admins can delete all dossiers"
ON public.dossiers_taxe_fonciere
FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));
