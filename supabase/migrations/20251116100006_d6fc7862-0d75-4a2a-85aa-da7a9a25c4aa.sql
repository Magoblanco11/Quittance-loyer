-- Supprimer la politique existante
DROP POLICY IF EXISTS "Enable dossier creation for all" ON dossiers_taxe_fonciere;

-- Créer une nouvelle politique pour permettre les insertions anonymes
CREATE POLICY "Allow anonymous dossier creation"
ON dossiers_taxe_fonciere
FOR INSERT
TO anon, authenticated
WITH CHECK (
  email IS NOT NULL
);