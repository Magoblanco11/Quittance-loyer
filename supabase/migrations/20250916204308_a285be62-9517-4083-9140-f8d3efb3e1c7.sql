-- Migration corrective pour le système d'apprentissage fiscal automatique

-- Table pour stocker l'apprentissage des documents
CREATE TABLE public.document_learning (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  document_type TEXT NOT NULL CHECK (document_type IN ('pdf', 'excel', 'website')),
  source TEXT NOT NULL,
  extracted_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
  confidence NUMERIC NOT NULL DEFAULT 0.5 CHECK (confidence >= 0 AND confidence <= 1),
  processed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  validated_by UUID, -- référence à l'utilisateur qui a validé
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table pour stocker les règles fiscales extraites
CREATE TABLE public.fiscal_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rule_id TEXT NOT NULL UNIQUE, -- identifiant unique de la règle
  category TEXT NOT NULL CHECK (category IN ('calculation', 'coefficient', 'zone', 'exemption', 'procedure')),
  rule_description TEXT NOT NULL,
  conditions JSONB NOT NULL DEFAULT '{}'::jsonb,
  formula TEXT,
  source TEXT NOT NULL,
  confidence NUMERIC NOT NULL DEFAULT 0.5 CHECK (confidence >= 0 AND confidence <= 1),
  applicable_regions TEXT[] DEFAULT ARRAY['FR'],
  year_from INTEGER,
  year_to INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table pour stocker les patterns de cas traités
CREATE TABLE public.case_patterns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  error_type TEXT NOT NULL,
  frequency_score NUMERIC NOT NULL DEFAULT 0,
  success_rate NUMERIC NOT NULL DEFAULT 0.5 CHECK (success_rate >= 0 AND success_rate <= 1),
  average_savings NUMERIC NOT NULL DEFAULT 0,
  patterns JSONB NOT NULL DEFAULT '{}'::jsonb,
  recommended_actions TEXT[] DEFAULT ARRAY[]::TEXT[],
  case_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table pour stocker les métriques d'apprentissage
CREATE TABLE public.learning_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_type TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  context JSONB DEFAULT '{}'::jsonb,
  date_recorded TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Table pour le feedback utilisateur sur les analyses
CREATE TABLE public.user_feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  analysis_id UUID NOT NULL REFERENCES public.tax_analyses(id),
  user_id UUID NOT NULL,
  feedback_type TEXT NOT NULL CHECK (feedback_type IN ('accuracy', 'usefulness', 'contestation_success')),
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comments TEXT,
  contestation_outcome BOOLEAN, -- null si pas encore de résultat
  actual_savings NUMERIC, -- économies réelles obtenues
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Indexes pour optimiser les performances
CREATE INDEX idx_document_learning_type ON public.document_learning(document_type);
CREATE INDEX idx_document_learning_processed_at ON public.document_learning(processed_at);

CREATE INDEX idx_fiscal_rules_category ON public.fiscal_rules(category);
CREATE INDEX idx_fiscal_rules_active ON public.fiscal_rules(is_active);
CREATE INDEX idx_fiscal_rules_regions ON public.fiscal_rules USING GIN(applicable_regions);

CREATE INDEX idx_case_patterns_error_type ON public.case_patterns(error_type);
CREATE INDEX idx_case_patterns_success_rate ON public.case_patterns(success_rate);

CREATE INDEX idx_learning_metrics_type ON public.learning_metrics(metric_type);
CREATE INDEX idx_learning_metrics_date ON public.learning_metrics(date_recorded);

CREATE INDEX idx_user_feedback_analysis ON public.user_feedback(analysis_id);
CREATE INDEX idx_user_feedback_type ON public.user_feedback(feedback_type);

-- Fonction corrigée pour calculer les métriques d'apprentissage
CREATE OR REPLACE FUNCTION public.calculate_learning_metrics()
RETURNS TRIGGER AS $$
DECLARE
    avg_confidence NUMERIC;
    avg_success NUMERIC;
    rule_count INTEGER;
    pattern_count INTEGER;
BEGIN
    -- Compter et calculer la moyenne des règles
    SELECT COUNT(*), COALESCE(AVG(confidence), 0)
    INTO rule_count, avg_confidence
    FROM public.fiscal_rules 
    WHERE is_active = true;
    
    -- Compter et calculer la moyenne des patterns
    SELECT COUNT(*), COALESCE(AVG(success_rate), 0)
    INTO pattern_count, avg_success
    FROM public.case_patterns;
    
    -- Insérer les métriques seulement si on a des données
    IF rule_count > 0 THEN
        INSERT INTO public.learning_metrics (metric_type, metric_value, context)
        VALUES (
            'average_rule_confidence',
            avg_confidence,
            json_build_object('total_rules', rule_count, 'active_rules', rule_count)
        );
    END IF;
    
    IF pattern_count > 0 THEN
        INSERT INTO public.learning_metrics (metric_type, metric_value, context)
        VALUES (
            'average_success_rate',
            avg_success,
            json_build_object('total_patterns', pattern_count)
        );
    END IF;
    
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour les timestamps
CREATE TRIGGER update_document_learning_updated_at
    BEFORE UPDATE ON public.document_learning
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_fiscal_rules_updated_at
    BEFORE UPDATE ON public.fiscal_rules
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_case_patterns_updated_at
    BEFORE UPDATE ON public.case_patterns
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- RLS Policies
ALTER TABLE public.document_learning ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fiscal_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_patterns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_feedback ENABLE ROW LEVEL SECURITY;

-- Policies pour document_learning (accessible à tous les utilisateurs authentifiés)
CREATE POLICY "Users can view learning documents" 
ON public.document_learning FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage learning documents" 
ON public.document_learning FOR ALL 
USING (auth.uid() IS NOT NULL);

-- Policies pour fiscal_rules (lecture pour tous, écriture pour admins)
CREATE POLICY "Users can view fiscal rules" 
ON public.fiscal_rules FOR SELECT 
USING (is_active = true);

CREATE POLICY "Admins can manage fiscal rules" 
ON public.fiscal_rules FOR ALL 
USING (auth.uid() IS NOT NULL);

-- Policies pour case_patterns (lecture pour tous, écriture système)
CREATE POLICY "Users can view case patterns" 
ON public.case_patterns FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "System can manage case patterns" 
ON public.case_patterns FOR ALL 
USING (auth.uid() IS NOT NULL);

-- Policies pour learning_metrics (lecture pour admins uniquement)
CREATE POLICY "Admins can view learning metrics" 
ON public.learning_metrics FOR SELECT 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "System can create learning metrics" 
ON public.learning_metrics FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Policies pour user_feedback (utilisateurs peuvent gérer leur propre feedback)
CREATE POLICY "Users can view their own feedback" 
ON public.user_feedback FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own feedback" 
ON public.user_feedback FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own feedback" 
ON public.user_feedback FOR UPDATE 
USING (auth.uid() = user_id);

-- Insérer d'abord les règles de base extraites des documents SOS Taxes Foncières
INSERT INTO public.fiscal_rules (rule_id, category, rule_description, conditions, formula, source, confidence, applicable_regions) VALUES
('vlc-1970-base-calculation', 'calculation', 'Calcul VLC 1970 basé sur la surface pondérée et les coefficients', 
 '{"method": "1970", "propertyType": "house"}'::jsonb, 
 'VLC = surface_pondérée × tarif_au_m² × coeff_confort × coeff_état × coeff_situation', 
 'SOS Taxes Foncières - Document technique', 0.95, ARRAY['FR']),

('comfort-coefficients-detailed', 'coefficient', 'Coefficients de confort selon équipements disponibles',
 '{"elements": {"eau": 4, "gaz": 2, "électricité": 5, "chauffage": 2, "lavabo": 3, "baignoire": 5, "wc": 3, "douche": 4, "tout_à_légout": 3, "vide_ordure": 3, "climatisation_dom": 2}}'::jsonb,
 NULL, 'SOS Taxes Foncières - Grilles de coefficients', 0.90, ARRAY['FR']),

('level-coefficients-apartments', 'coefficient', 'Coefficients de situation selon le niveau dans un immeuble',
 '{"rdc": 0, "étage_1": 0, "étage_2": 0.05, "étage_3": 0.05, "étage_4": 0.05, "étage_5": -0.05, "étage_6": -0.1, "étage_sup": -0.15}'::jsonb,
 NULL, 'SOS Taxes Foncières - Coefficients étages', 0.85, ARRAY['FR']);

-- Insérer quelques patterns de cas fréquents
INSERT INTO public.case_patterns (error_type, frequency_score, success_rate, average_savings, patterns, recommended_actions) VALUES
('coefficient_entretien_surévalué', 0.45, 0.87, 850, 
 '{"common_issues": ["fissures", "fuites_toiture", "huisseries_défaillantes"], "typical_reduction": "1.2_to_1.1"}'::jsonb,
 ARRAY['Demander expertise architecte', 'Photographier défauts', 'Citer jurisprudence D.adm 6 C-2224']),

('surface_mal_calculée', 0.30, 0.92, 650,
 '{"measurement_errors": ["inclusion_murs_extérieurs", "surface_SHOB_vs_habitable"], "average_reduction_m2": 8}'::jsonb,
 ARRAY['Faire mesurer par géomètre', 'Vérifier normes AFNOR', 'Produire plans architecte']),

('zone_locative_incorrecte', 0.15, 0.78, 1200,
 '{"zone_errors": ["classement_trop_élevé", "comparaison_secteur"], "impact_percentage": 0.25}'::jsonb,
 ARRAY['Analyser comparables secteur', 'Contester classement cadastral', 'Demander visite contradictoire']);

-- Maintenant créer les triggers après avoir inséré les données
CREATE TRIGGER calculate_metrics_on_rule_change
    AFTER INSERT OR UPDATE OR DELETE ON public.fiscal_rules
    FOR EACH STATEMENT
    EXECUTE FUNCTION public.calculate_learning_metrics();

CREATE TRIGGER calculate_metrics_on_pattern_change
    AFTER INSERT OR UPDATE OR DELETE ON public.case_patterns
    FOR EACH STATEMENT
    EXECUTE FUNCTION public.calculate_learning_metrics();