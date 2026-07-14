-- Add SDIF email column to centres_impots
-- SDIF (Service des Dépôts et des Impôts Fonciers) addresses follow pattern sdif{dept}@dgfip.finances.gouv.fr
-- Only populated for 2-digit numeric departments (01-95); 2A/2B/97x left NULL pending verification
ALTER TABLE public.centres_impots
  ADD COLUMN IF NOT EXISTS email_sdif TEXT;

UPDATE public.centres_impots
SET email_sdif = 'sdif' || departement || '@dgfip.finances.gouv.fr'
WHERE departement ~ '^[0-9]{2}$';
