-- Ajouter les colonnes pour la valorisation du bien
ALTER TABLE public.dossiers_taxe_fonciere
ADD COLUMN IF NOT EXISTS caractere_architectural TEXT,
ADD COLUMN IF NOT EXISTS etat_construction TEXT,
ADD COLUMN IF NOT EXISTS dimension_pieces TEXT,
ADD COLUMN IF NOT EXISTS impression_ensemble TEXT,
ADD COLUMN IF NOT EXISTS piece_reception BOOLEAN DEFAULT false;