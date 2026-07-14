-- Table pour les packages de réclamation complets
CREATE TABLE public.reclamation_packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reclamation_id UUID REFERENCES public.reclamations(id) ON DELETE CASCADE,
  dossier_id UUID REFERENCES public.dossiers_taxe_fonciere(id) ON DELETE CASCADE,
  
  -- Dossier complet généré
  dossier_complet_pdf_path TEXT,
  generation_status TEXT DEFAULT 'pending' CHECK (generation_status IN ('pending', 'generating', 'completed', 'failed')),
  generation_error TEXT,
  
  -- Données de synthèse
  ecart_estime NUMERIC,
  pourcentage_ecart NUMERIC,
  taxe_actuelle NUMERIC,
  taxe_estimee NUMERIC,
  arguments_principaux TEXT[],
  nombre_photos INTEGER DEFAULT 0,
  
  -- Validation équipe
  checklist JSONB DEFAULT '{
    "calculs_verifies": false,
    "photos_ok": false,
    "arguments_valides": false,
    "destinataire_correct": false
  }'::jsonb,
  validated_by UUID,
  validated_at TIMESTAMPTZ,
  ready_to_send BOOLEAN DEFAULT false,
  
  -- Envoi
  sent_at TIMESTAMPTZ,
  sent_by UUID,
  send_error TEXT,
  
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index pour les requêtes fréquentes
CREATE INDEX idx_reclamation_packages_reclamation ON public.reclamation_packages(reclamation_id);
CREATE INDEX idx_reclamation_packages_dossier ON public.reclamation_packages(dossier_id);
CREATE INDEX idx_reclamation_packages_status ON public.reclamation_packages(generation_status);
CREATE INDEX idx_reclamation_packages_ready ON public.reclamation_packages(ready_to_send) WHERE ready_to_send = true;

-- Enable RLS
ALTER TABLE public.reclamation_packages ENABLE ROW LEVEL SECURITY;

-- Policies pour les admins
CREATE POLICY "Admins can view all packages"
ON public.reclamation_packages FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert packages"
ON public.reclamation_packages FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update packages"
ON public.reclamation_packages FOR UPDATE
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete packages"
ON public.reclamation_packages FOR DELETE
USING (public.has_role(auth.uid(), 'admin'));

-- Trigger pour updated_at
CREATE TRIGGER update_reclamation_packages_updated_at
BEFORE UPDATE ON public.reclamation_packages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();