-- Politique pour permettre aux admins de voir tous les documents
CREATE POLICY "Admins can view all property documents" 
ON storage.objects FOR SELECT 
USING (
  bucket_id = 'property-documents' 
  AND public.has_role(auth.uid(), 'admin')
);

-- Politique pour permettre aux utilisateurs de voir les documents de leurs dossiers
-- Couvre le cas où les fichiers sont stockés avec dossier_id comme folder
CREATE POLICY "Users can view documents from their dossiers" 
ON storage.objects FOR SELECT 
USING (
  bucket_id = 'property-documents' 
  AND (storage.foldername(name))[1] IN (
    SELECT id::text FROM public.dossiers_taxe_fonciere 
    WHERE user_id = auth.uid()
  )
);