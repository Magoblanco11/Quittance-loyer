-- Supprimer toutes les politiques INSERT existantes sur dossiers_taxe_fonciere
DROP POLICY IF EXISTS "Allow dossier creation with email verification" ON dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can create their own dossiers" ON dossiers_taxe_fonciere;

-- S'assurer que user_id accepte NULL
ALTER TABLE dossiers_taxe_fonciere ALTER COLUMN user_id DROP NOT NULL;

-- Créer une nouvelle politique INSERT simple et permissive
CREATE POLICY "Enable dossier creation for all" 
ON dossiers_taxe_fonciere
FOR INSERT 
WITH CHECK (
  -- Permettre la création avec email même sans auth
  email IS NOT NULL
);