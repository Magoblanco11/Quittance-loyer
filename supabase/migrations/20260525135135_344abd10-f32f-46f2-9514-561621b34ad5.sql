-- 1. admin_alerts: only admins/service role can INSERT
DROP POLICY IF EXISTS "Authenticated users can insert alerts" ON public.admin_alerts;
CREATE POLICY "Admins can insert alerts"
ON public.admin_alerts FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 2. case_patterns: restrict SELECT to admins
DROP POLICY IF EXISTS "Users can view case patterns" ON public.case_patterns;
CREATE POLICY "Admins can view case patterns"
ON public.case_patterns FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- 3. document_learning: restrict SELECT to admins
DROP POLICY IF EXISTS "Users can view learning documents" ON public.document_learning;
CREATE POLICY "Admins can view learning documents"
ON public.document_learning FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- 4. dpe-documents storage: add admin SELECT + user UPDATE/DELETE on own files
CREATE POLICY "Admins can read dpe-documents"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'dpe-documents' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update dpe-documents"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'dpe-documents' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete dpe-documents"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'dpe-documents' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can update own dpe-documents"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'dpe-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own dpe-documents"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'dpe-documents' AND auth.uid()::text = (storage.foldername(name))[1]);