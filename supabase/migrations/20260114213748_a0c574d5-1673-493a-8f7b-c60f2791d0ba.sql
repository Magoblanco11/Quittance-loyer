-- Table centres_impots pour stocker les contacts des services des impôts
CREATE TABLE public.centres_impots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  departement VARCHAR(3) NOT NULL,
  code_postal_prefix VARCHAR(5),
  nom TEXT NOT NULL,
  email_reclamation TEXT,
  adresse_postale TEXT,
  telephone TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index pour recherche rapide par département
CREATE INDEX idx_centres_impots_departement ON public.centres_impots(departement);
CREATE INDEX idx_centres_impots_code_postal ON public.centres_impots(code_postal_prefix);

-- Enable RLS
ALTER TABLE public.centres_impots ENABLE ROW LEVEL SECURITY;

-- Politique de lecture publique (données non sensibles)
CREATE POLICY "Centres impots are publicly readable" 
ON public.centres_impots 
FOR SELECT 
USING (true);

-- Table reclamations pour tracker les envois
CREATE TABLE public.reclamations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dossier_id UUID REFERENCES public.dossiers_taxe_fonciere(id) ON DELETE CASCADE,
  reference_interne TEXT UNIQUE NOT NULL,
  mandate_pdf_path TEXT,
  reclamation_pdf_path TEXT,
  centre_impots_id UUID REFERENCES public.centres_impots(id),
  mode_envoi TEXT CHECK (mode_envoi IN ('email', 'ar24', 'courrier')),
  date_envoi TIMESTAMPTZ,
  email_destinataire TEXT,
  ar24_id TEXT,
  statut TEXT DEFAULT 'genere' CHECK (statut IN ('genere', 'envoye', 'accuse_reception', 'en_cours', 'accepte', 'rejete', 'partiel')),
  date_reponse TIMESTAMPTZ,
  montant_degrevement NUMERIC,
  commission_calculee NUMERIC,
  commission_payee BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index pour les recherches
CREATE INDEX idx_reclamations_dossier ON public.reclamations(dossier_id);
CREATE INDEX idx_reclamations_statut ON public.reclamations(statut);
CREATE INDEX idx_reclamations_date_envoi ON public.reclamations(date_envoi);

-- Enable RLS
ALTER TABLE public.reclamations ENABLE ROW LEVEL SECURITY;

-- Politique pour que les utilisateurs voient leurs propres réclamations
CREATE POLICY "Users can view their own reclamations" 
ON public.reclamations 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.dossiers_taxe_fonciere d 
    WHERE d.id = reclamations.dossier_id 
    AND d.user_id = auth.uid()
  )
);

-- Politique pour les admins (lecture complète via service role)
CREATE POLICY "Service role can manage all reclamations" 
ON public.reclamations 
FOR ALL 
USING (auth.jwt() ->> 'role' = 'service_role');

-- Ajouter colonne mandate_pdf_path à dossiers_taxe_fonciere
ALTER TABLE public.dossiers_taxe_fonciere 
ADD COLUMN IF NOT EXISTS mandate_pdf_path TEXT;

-- Trigger pour updated_at sur centres_impots
CREATE TRIGGER update_centres_impots_updated_at
BEFORE UPDATE ON public.centres_impots
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger pour updated_at sur reclamations
CREATE TRIGGER update_reclamations_updated_at
BEFORE UPDATE ON public.reclamations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();