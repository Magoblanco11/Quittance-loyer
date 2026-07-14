-- Ajouter les colonnes de rejet à reclamation_packages
ALTER TABLE reclamation_packages 
ADD COLUMN IF NOT EXISTS rejection_status TEXT,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS rejected_by UUID,
ADD COLUMN IF NOT EXISTS missing_documents TEXT[];

-- Ajouter des commentaires pour documentation
COMMENT ON COLUMN reclamation_packages.rejection_status IS 'Status de rejet: pending_documents, rejected, cancelled';
COMMENT ON COLUMN reclamation_packages.rejection_reason IS 'Motif du rejet par admin';
COMMENT ON COLUMN reclamation_packages.missing_documents IS 'Liste des pièces manquantes demandées';

-- Créer un index pour filtrer rapidement les dossiers en attente de pièces
CREATE INDEX IF NOT EXISTS idx_reclamation_packages_rejection_status 
ON reclamation_packages(rejection_status) 
WHERE rejection_status IS NOT NULL;