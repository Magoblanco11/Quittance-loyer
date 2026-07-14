ALTER TABLE reclamation_packages
  DROP CONSTRAINT reclamation_packages_generation_status_check;

ALTER TABLE reclamation_packages
  ADD CONSTRAINT reclamation_packages_generation_status_check
  CHECK (generation_status = ANY (ARRAY['pending', 'generating', 'completed', 'failed', 'archived']));