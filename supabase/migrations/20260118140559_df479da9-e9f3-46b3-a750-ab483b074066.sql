-- Politique pour permettre aux admins de mettre à jour les messages (marquer comme lu)
CREATE POLICY "Only admins can update contact messages" 
  ON public.contact_messages 
  FOR UPDATE 
  TO authenticated 
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));