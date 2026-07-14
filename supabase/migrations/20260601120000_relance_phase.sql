-- Modèle de relances SIP en 2 phases de 4 (4+4)
--
-- Phase 1 : réclamation envoyée, numéro de dossier SIP encore inconnu.
-- Phase 2 : numéro de dossier SIP enregistré → compteur de relances remis à 0.
--
-- Le passage en phase 2 est déclenché par l'enregistrement du numéro de dossier SIP
-- (cf. handleSaveDossierSip dans AdminReclamationsV2.tsx).

ALTER TABLE reclamations
  ADD COLUMN IF NOT EXISTS relance_phase SMALLINT NOT NULL DEFAULT 1;

-- Les réclamations dont le n° SIP est déjà enregistré sont en phase 2.
-- On ne réinitialise pas relance_count des dossiers en cours (comportement
-- conservateur : s'ils ont déjà atteint 4, la prochaine exécution du cron les
-- met simplement en pause).
UPDATE reclamations
  SET relance_phase = 2
  WHERE numero_dossier_sip IS NOT NULL
    AND relance_phase <> 2;
