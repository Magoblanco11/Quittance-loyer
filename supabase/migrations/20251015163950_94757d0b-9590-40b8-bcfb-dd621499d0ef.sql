-- Ajouter les colonnes pour les équipements et éléments de confort
ALTER TABLE public.dossiers_taxe_fonciere
ADD COLUMN IF NOT EXISTS annexe_surfaces JSONB DEFAULT '{
  "caves": [],
  "balcons": [],
  "terrasses": [],
  "toituresTerrasses": [],
  "boxes": [],
  "chambresIndependantes": [],
  "parkings": []
}'::jsonb,
ADD COLUMN IF NOT EXISTS has_water BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_electricity BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_gas BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS baignoires INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS bidets INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS has_shower BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_sink BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_sewer BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_wc BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_garbage_chute BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS has_heated_rooms BOOLEAN DEFAULT false;