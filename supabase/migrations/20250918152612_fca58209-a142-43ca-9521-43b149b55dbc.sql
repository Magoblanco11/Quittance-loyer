-- Create RLS policies for DPE storage bucket

-- Create policies for dpe-documents bucket
CREATE POLICY "Users can upload their own DPE files" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'dpe-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own DPE files" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'dpe-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own DPE files" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'dpe-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own DPE files" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'dpe-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);