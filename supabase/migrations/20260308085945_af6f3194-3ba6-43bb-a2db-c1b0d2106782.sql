-- 1. fiscal_rules: restreindre ALL aux admins
DROP POLICY "Admins can manage fiscal rules" ON public.fiscal_rules;
CREATE POLICY "Admins can manage fiscal rules"
  ON public.fiscal_rules FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 2. document_learning: restreindre ALL aux admins
DROP POLICY "Admins can manage learning documents" ON public.document_learning;
CREATE POLICY "Admins can manage learning documents"
  ON public.document_learning FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 3. case_patterns: restreindre ALL aux admins
DROP POLICY "System can manage case patterns" ON public.case_patterns;
CREATE POLICY "Admins can manage case patterns"
  ON public.case_patterns FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- 4. admin_alerts: restreindre INSERT aux authentifiés
DROP POLICY "Anyone can insert alerts" ON public.admin_alerts;
CREATE POLICY "Authenticated users can insert alerts"
  ON public.admin_alerts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- 5. learning_metrics: restreindre aux admins
DROP POLICY "Admins can view learning metrics" ON public.learning_metrics;
DROP POLICY "System can create learning metrics" ON public.learning_metrics;
CREATE POLICY "Admins can view learning metrics"
  ON public.learning_metrics FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can create learning metrics"
  ON public.learning_metrics FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));