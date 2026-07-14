-- Renforcer la politique INSERT sur dossier_status_history
-- Remplacer WITH CHECK (true) par une vérification d'authentification
DROP POLICY IF EXISTS "System can insert status history" ON public.dossier_status_history;

CREATE POLICY "Authenticated users can insert status history"
ON public.dossier_status_history
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- Note: contact_messages INSERT reste ouvert (true) car les utilisateurs anonymes
-- doivent pouvoir envoyer des messages de contact. Le rate limiting sera géré côté applicatif.