-- Phase 1: Corrections critiques de sécurité

-- 1.1 Sécuriser les fonctions de base de données avec search_path
CREATE OR REPLACE FUNCTION public.calculate_learning_metrics()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    avg_confidence NUMERIC;
    avg_success NUMERIC;
    rule_count INTEGER;
    pattern_count INTEGER;
BEGIN
    SELECT COUNT(*), COALESCE(AVG(confidence), 0)
    INTO rule_count, avg_confidence
    FROM public.fiscal_rules 
    WHERE is_active = true;
    
    SELECT COUNT(*), COALESCE(AVG(success_rate), 0)
    INTO pattern_count, avg_success
    FROM public.case_patterns;
    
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
$function$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- 1.2 Corriger les politiques RLS de dossiers_taxe_fonciere
-- Supprimer les anciennes politiques problématiques
DROP POLICY IF EXISTS "Users can view dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can view their own dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can insert dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can update their own dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Users can delete their own dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Allow public insert for dossiers" ON public.dossiers_taxe_fonciere;
DROP POLICY IF EXISTS "Allow email verified read" ON public.dossiers_taxe_fonciere;

-- Créer des politiques RLS strictes
-- Les utilisateurs authentifiés ne peuvent voir que leurs propres dossiers
CREATE POLICY "Authenticated users can view their own dossiers"
ON public.dossiers_taxe_fonciere
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Les utilisateurs authentifiés peuvent créer des dossiers avec leur user_id
CREATE POLICY "Authenticated users can insert their own dossiers"
ON public.dossiers_taxe_fonciere
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Les utilisateurs authentifiés peuvent modifier leurs propres dossiers
CREATE POLICY "Authenticated users can update their own dossiers"
ON public.dossiers_taxe_fonciere
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Les utilisateurs authentifiés peuvent supprimer leurs propres dossiers
CREATE POLICY "Authenticated users can delete their own dossiers"
ON public.dossiers_taxe_fonciere
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Politique pour permettre l'insertion publique (pour le processus de vérification email)
-- MAIS avec user_id NULL obligatoirement pour les non-authentifiés
CREATE POLICY "Anonymous users can insert unlinked dossiers"
ON public.dossiers_taxe_fonciere
FOR INSERT
TO anon
WITH CHECK (user_id IS NULL);

-- 1.3 Ajouter une table pour stocker le consentement RGPD
CREATE TABLE IF NOT EXISTS public.user_consents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    consent_type TEXT NOT NULL,
    consent_version TEXT NOT NULL,
    consented_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    ip_address INET,
    user_agent TEXT,
    UNIQUE(user_id, consent_type)
);

ALTER TABLE public.user_consents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own consents"
ON public.user_consents
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own consents"
ON public.user_consents
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);