-- Fix foreign key constraint for case_status table

-- Drop the existing foreign key constraint
ALTER TABLE case_status DROP CONSTRAINT IF EXISTS case_status_property_id_fkey;

-- Add the correct foreign key constraint pointing to dossiers_taxe_fonciere
ALTER TABLE case_status ADD CONSTRAINT case_status_property_id_fkey 
FOREIGN KEY (property_id) REFERENCES dossiers_taxe_fonciere(id) ON DELETE CASCADE;

-- Also fix tax_analyses foreign key
ALTER TABLE tax_analyses DROP CONSTRAINT IF EXISTS tax_analyses_property_id_fkey;
ALTER TABLE tax_analyses ADD CONSTRAINT tax_analyses_property_id_fkey 
FOREIGN KEY (property_id) REFERENCES dossiers_taxe_fonciere(id) ON DELETE CASCADE;

-- Fix property_documents foreign key  
ALTER TABLE property_documents DROP CONSTRAINT IF EXISTS property_documents_property_id_fkey;
ALTER TABLE property_documents ADD CONSTRAINT property_documents_property_id_fkey 
FOREIGN KEY (property_id) REFERENCES dossiers_taxe_fonciere(id) ON DELETE CASCADE;