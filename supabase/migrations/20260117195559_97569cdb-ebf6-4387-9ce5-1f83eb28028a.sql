-- Add missing columns to owner_details table for complete owner information
ALTER TABLE owner_details 
ADD COLUMN IF NOT EXISTS nom TEXT,
ADD COLUMN IF NOT EXISTS prenom TEXT,
ADD COLUMN IF NOT EXISTS annee_acquisition INTEGER;

-- Add check constraint for annee_acquisition
ALTER TABLE owner_details 
ADD CONSTRAINT check_annee_acquisition 
CHECK (annee_acquisition IS NULL OR (annee_acquisition >= 1900 AND annee_acquisition <= EXTRACT(YEAR FROM CURRENT_DATE)));

-- Add mandate signature tracking columns
ALTER TABLE owner_details
ADD COLUMN IF NOT EXISTS mandate_signed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS mandate_signature_ip TEXT,
ADD COLUMN IF NOT EXISTS mandate_accepted BOOLEAN DEFAULT FALSE;