-- Supprimer la politique restrictive existante
DROP POLICY IF EXISTS "Allow anonymous dossier creation" ON dossiers_taxe_fonciere;

-- Créer une politique PERMISSIVE pour permettre les insertions anonymes
CREATE POLICY "Allow anonymous dossier creation"
ON dossiers_taxe_fonciere
AS PERMISSIVE
FOR INSERT
TO anon, authenticated
WITH CHECK (
  email IS NOT NULL
);