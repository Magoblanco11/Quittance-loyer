-- Ajouter les colonnes manquantes pour les données du formulaire

-- Jardin (optionnel)
ALTER TABLE dossiers_taxe_fonciere 
ADD COLUMN IF NOT EXISTS has_jardin boolean DEFAULT NULL;

-- Commentaire pour clarifier le stockage des annexes
COMMENT ON COLUMN dossiers_taxe_fonciere.annexe_surfaces IS 'Stocke les surfaces détaillées de chaque annexe (caves, balcons, terrasses, toituresTerrasses, boxes, chambresIndependantes, parkings). Le nombre de chaque type est égal à la longueur du tableau correspondant.';