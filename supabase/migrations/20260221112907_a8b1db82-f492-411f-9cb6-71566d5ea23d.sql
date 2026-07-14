
-- Table pour stocker les réponses des impôts
CREATE TABLE public.tax_responses (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reclamation_id uuid REFERENCES public.reclamations(id),
  dossier_id uuid REFERENCES public.dossiers_taxe_fonciere(id),
  from_email text NOT NULL,
  subject text,
  body_text text,
  body_html text,
  received_at timestamptz NOT NULL DEFAULT now(),
  classification text CHECK (classification IN ('acceptation_totale', 'acceptation_partielle', 'rejet', 'demande_pieces', 'autre')),
  confidence_score numeric CHECK (confidence_score >= 0 AND confidence_score <= 1),
  extracted_amount numeric,
  ai_summary text,
  action_taken text,
  requires_manual_review boolean NOT NULL DEFAULT true,
  processed_at timestamptz,
  attachments_paths text[],
  raw_payload jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.tax_responses ENABLE ROW LEVEL SECURITY;

-- Admins can do everything
CREATE POLICY "Admins can manage all tax responses"
  ON public.tax_responses FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Service role (edge functions) can manage all
CREATE POLICY "Service role can manage tax responses"
  ON public.tax_responses FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Users can view responses for their own dossiers
CREATE POLICY "Users can view their own tax responses"
  ON public.tax_responses FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.dossiers_taxe_fonciere d
    WHERE d.id = tax_responses.dossier_id AND d.user_id = auth.uid()
  ));

-- Indexes
CREATE INDEX idx_tax_responses_reclamation ON public.tax_responses(reclamation_id);
CREATE INDEX idx_tax_responses_dossier ON public.tax_responses(dossier_id);
CREATE INDEX idx_tax_responses_classification ON public.tax_responses(classification);
CREATE INDEX idx_tax_responses_requires_review ON public.tax_responses(requires_manual_review) WHERE requires_manual_review = true;

-- Trigger updated_at
CREATE TRIGGER update_tax_responses_updated_at
  BEFORE UPDATE ON public.tax_responses
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
