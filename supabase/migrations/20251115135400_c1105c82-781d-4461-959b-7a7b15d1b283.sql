-- Corriger la politique RLS pour permettre la création sans authentification
DROP POLICY IF EXISTS "Allow dossier creation with email verification" ON dossiers_taxe_fonciere;

CREATE POLICY "Allow dossier creation with email verification" 
ON dossiers_taxe_fonciere
FOR INSERT 
WITH CHECK (
  -- Utilisateur authentifié créant son propre dossier
  (auth.uid() IS NOT NULL AND auth.uid() = user_id) 
  OR 
  -- Utilisateur non authentifié créant un dossier avec email
  (auth.uid() IS NULL AND user_id IS NULL AND email IS NOT NULL)
);