-- Modifier la politique RLS pour permettre l'insertion de dossiers sans authentification
-- (pour le formulaire simplifié où l'email sera vérifié après coup)

-- Supprimer l'ancienne policy restrictive
DROP POLICY IF EXISTS "Users can create their own dossiers" ON dossiers_taxe_fonciere;

-- Créer une nouvelle policy qui permet l'insertion avec user_id null
CREATE POLICY "Allow dossier creation with email verification"
ON dossiers_taxe_fonciere
FOR INSERT
WITH CHECK (
  -- Soit l'utilisateur est authentifié et crée son propre dossier
  (auth.uid() = user_id)
  OR
  -- Soit c'est une création sans auth (user_id null) avec email obligatoire
  (user_id IS NULL AND email IS NOT NULL)
);

-- Mettre à jour la policy de sélection pour permettre la lecture par email vérifié
DROP POLICY IF EXISTS "Users can view their own dossiers" ON dossiers_taxe_fonciere;

CREATE POLICY "Users can view dossiers by auth or verified email"
ON dossiers_taxe_fonciere
FOR SELECT
USING (
  -- Utilisateur authentifié peut voir ses dossiers
  (auth.uid() = user_id)
  OR
  -- Dossiers avec email vérifié accessibles temporairement
  (user_id IS NULL AND email_verified = true)
);