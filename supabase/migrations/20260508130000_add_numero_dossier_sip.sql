-- Ajoute le numéro de dossier attribué par le SIP sur la table reclamations.
-- Peut être saisi manuellement par l'admin ou récupéré automatiquement si disponible.
ALTER TABLE reclamations
  ADD COLUMN IF NOT EXISTS numero_dossier_sip TEXT DEFAULT NULL;

COMMENT ON COLUMN reclamations.numero_dossier_sip IS 'Numéro de dossier attribué par le Service des Impôts des Particuliers (SIP) en réponse à la réclamation.';
