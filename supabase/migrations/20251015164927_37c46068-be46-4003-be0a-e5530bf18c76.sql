-- Ajouter les colonnes pour état d'entretien et situation particulière
ALTER TABLE public.dossiers_taxe_fonciere
ADD COLUMN IF NOT EXISTS etat_entretien TEXT,
ADD COLUMN IF NOT EXISTS situation_particuliere TEXT;