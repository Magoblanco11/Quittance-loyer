-- Add email verification columns to dossiers_taxe_fonciere
ALTER TABLE dossiers_taxe_fonciere
ADD COLUMN email_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN verification_token TEXT,
ADD COLUMN verification_token_expires_at TIMESTAMP WITH TIME ZONE;