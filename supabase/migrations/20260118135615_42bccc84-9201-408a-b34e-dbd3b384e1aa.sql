-- Créer la table contact_messages
CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  is_read BOOLEAN DEFAULT false
);

-- Activer RLS
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Politique pour permettre l'insertion par tout le monde (anonyme)
CREATE POLICY "Anyone can insert contact messages" 
  ON public.contact_messages 
  FOR INSERT 
  TO anon, authenticated 
  WITH CHECK (true);

-- Politique pour la lecture réservée aux admins
CREATE POLICY "Only admins can read contact messages" 
  ON public.contact_messages 
  FOR SELECT 
  TO authenticated 
  USING (public.has_role(auth.uid(), 'admin'));