-- Suivi des relances SIP post-envoi de réclamation
-- Permet de gérer les relances hebdomadaires (J+10 puis J+7) avec pause possible

ALTER TABLE reclamations ADD COLUMN IF NOT EXISTS relance_count INTEGER DEFAULT 0;
ALTER TABLE reclamations ADD COLUMN IF NOT EXISTS derniere_relance_at TIMESTAMPTZ;
ALTER TABLE reclamations ADD COLUMN IF NOT EXISTS prochaine_relance_at TIMESTAMPTZ;
ALTER TABLE reclamations ADD COLUMN IF NOT EXISTS relances_en_pause BOOLEAN DEFAULT FALSE;
ALTER TABLE reclamations ADD COLUMN IF NOT EXISTS pause_relance_raison TEXT;

-- Index pour requête batch quotidienne des relances dues
CREATE INDEX IF NOT EXISTS idx_reclamations_relances_dues
  ON reclamations (prochaine_relance_at, relances_en_pause, statut)
  WHERE relances_en_pause = FALSE AND statut = 'envoye';
