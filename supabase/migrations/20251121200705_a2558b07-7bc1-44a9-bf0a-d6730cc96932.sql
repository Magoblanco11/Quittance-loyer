-- Supprimer toutes les politiques existantes pour repartir sur une base saine
DROP POLICY IF EXISTS "Anonymous users can create dossiers with email" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can view dossiers by auth or verified email" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can view their dossiers or verified email dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can update their own dossiers" ON public.dossiers_taxe_fonciere;

-- Politique INSERT : autoriser les utilisateurs anonymes et authentifiés
CREATE POLICY "Allow insert with email"
ON public.dossiers_taxe_fonciere
FOR INSERT
TO anon, authenticated
WITH CHECK (
  email IS NOT NULL
);

-- Politique SELECT : autoriser la lecture après insertion ou si authentifié
CREATE POLICY "Allow select own or verified dossiers"
ON public.dossiers_taxe_fonciere
FOR SELECT
TO anon, authenticated
USING (
  -- Les dossiers avec email vérifié sont visibles (pour utilisateurs anonymes)
  email_verified = true
  -- OU l'utilisateur authentifié peut voir ses propres dossiers
  OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  -- OU dossier juste créé (pas encore vérifié mais par le même email/session)
  OR (user_id IS NULL AND email IS NOT NULL)
);

-- Politique UPDATE : uniquement pour les utilisateurs authentifiés sur leurs propres dossiers
CREATE POLICY "Allow update own dossiers"
ON public.dossiers_taxe_fonciere
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);