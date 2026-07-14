-- Ajout du numéro de l'avis de taxe foncière (optionnel)
-- Ce champ permet d'identifier l'avis d'imposition spécifique dans les échanges avec le SIP,
-- ce qui accélère le traitement des réclamations.
ALTER TABLE owner_details
ADD COLUMN IF NOT EXISTS numero_avis_taxe TEXT DEFAULT NULL;
