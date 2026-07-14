-- Permettre user_id NULL pour les dossiers créés avant authentification
ALTER TABLE dossiers_taxe_fonciere 
ALTER COLUMN user_id DROP NOT NULL;