-- Supprimer l'ancienne politique
DROP POLICY IF EXISTS "Allow anonymous dossier creation" ON public.dossiers_taxe_fonciere;

-- Créer une nouvelle politique pour les utilisateurs anonymes (non authentifiés)
CREATE POLICY "Anonymous users can create dossiers with email"
ON public.dossiers_taxe_fonciere
FOR INSERT
TO anon, authenticated
WITH CHECK (
  email IS NOT NULL
  AND (
    -- Si user_id est null, c'est OK (utilisateur anonyme)
    user_id IS NULL
    -- Si user_id est défini, il doit correspondre à l'utilisateur authentifié
    OR user_id = auth.uid()
  )
);

-- Politique pour la lecture : utilisateurs authentifiés peuvent voir leurs dossiers
-- Les utilisateurs anonymes peuvent voir les dossiers avec email vérifié
CREATE POLICY "Users can view their dossiers or verified email dossiers"
ON public.dossiers_taxe_fonciere
FOR SELECT
TO anon, authenticated
USING (
  -- Utilisateur authentifié voit ses propres dossiers
  (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  -- Ou dossiers avec email vérifié (anonymes)
  OR (user_id IS NULL AND email_verified = true)
);