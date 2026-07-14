-- Fix RLS policies for case_status table to work with dossiers_taxe_fonciere

-- Drop existing policies
DROP POLICY IF EXISTS "Users can create status for their properties" ON case_status;
DROP POLICY IF EXISTS "Users can view status of their properties" ON case_status;

-- Create corrected policies that reference dossiers_taxe_fonciere instead of property_owners
CREATE POLICY "Users can create status for their dossiers" 
ON case_status 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM dossiers_taxe_fonciere 
    WHERE dossiers_taxe_fonciere.id = case_status.property_id 
    AND dossiers_taxe_fonciere.user_id = auth.uid()
  )
);

CREATE POLICY "Users can view status of their dossiers" 
ON case_status 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM dossiers_taxe_fonciere 
    WHERE dossiers_taxe_fonciere.id = case_status.property_id 
    AND dossiers_taxe_fonciere.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update status of their dossiers" 
ON case_status 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 
    FROM dossiers_taxe_fonciere 
    WHERE dossiers_taxe_fonciere.id = case_status.property_id 
    AND dossiers_taxe_fonciere.user_id = auth.uid()
  )
);

-- Also fix tax_analyses policies to use dossiers_taxe_fonciere
DROP POLICY IF EXISTS "Users can create analyses for their properties" ON tax_analyses;
DROP POLICY IF EXISTS "Users can view analyses of their properties" ON tax_analyses;

CREATE POLICY "Users can create analyses for their dossiers" 
ON tax_analyses 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM dossiers_taxe_fonciere 
    WHERE dossiers_taxe_fonciere.id = tax_analyses.property_id 
    AND dossiers_taxe_fonciere.user_id = auth.uid()
  )
);

CREATE POLICY "Users can view analyses of their dossiers" 
ON tax_analyses 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM dossiers_taxe_fonciere 
    WHERE dossiers_taxe_fonciere.id = tax_analyses.property_id 
    AND dossiers_taxe_fonciere.user_id = auth.uid()
  )
);

-- Fix property_documents policies to use dossiers_taxe_fonciere  
DROP POLICY IF EXISTS "Users can upload documents to their properties" ON property_documents;
DROP POLICY IF EXISTS "Users can view documents of their properties" ON property_documents;

CREATE POLICY "Users can upload documents to their dossiers" 
ON property_documents 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM dossiers_taxe_fonciere 
    WHERE dossiers_taxe_fonciere.id = property_documents.property_id 
    AND dossiers_taxe_fonciere.user_id = auth.uid()
  )
);

CREATE POLICY "Users can view documents of their dossiers" 
ON property_documents 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM dossiers_taxe_fonciere 
    WHERE dossiers_taxe_fonciere.id = property_documents.property_id 
    AND dossiers_taxe_fonciere.user_id = auth.uid()
  )
);