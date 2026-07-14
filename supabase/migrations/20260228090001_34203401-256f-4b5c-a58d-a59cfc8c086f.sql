
-- Table admin_alerts pour signaler les calculs à 0€
CREATE TABLE public.admin_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type text NOT NULL DEFAULT 'zero_tax_estimate',
  severity text NOT NULL DEFAULT 'critical',
  context jsonb NOT NULL DEFAULT '{}'::jsonb,
  resolved boolean NOT NULL DEFAULT false,
  resolved_by uuid,
  resolved_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.admin_alerts ENABLE ROW LEVEL SECURITY;

-- Tout le monde peut insérer une alerte (formulaire accessible sans compte)
CREATE POLICY "Anyone can insert alerts"
  ON public.admin_alerts FOR INSERT
  WITH CHECK (true);

-- Seuls les admins peuvent voir les alertes
CREATE POLICY "Admins can view alerts"
  ON public.admin_alerts FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Seuls les admins peuvent mettre à jour (résoudre) les alertes
CREATE POLICY "Admins can update alerts"
  ON public.admin_alerts FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'::app_role));
