-- =====================================================
-- SPRINT 1 : MACHINE À ÉTATS ET NOTIFICATIONS
-- =====================================================

-- 1. TABLE HISTORIQUE DES STATUTS
-- =====================================================
CREATE TABLE IF NOT EXISTS public.dossier_status_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dossier_id UUID NOT NULL REFERENCES public.dossiers_taxe_fonciere(id) ON DELETE CASCADE,
  from_status TEXT,
  to_status TEXT NOT NULL,
  changed_by UUID,
  changed_by_type TEXT NOT NULL DEFAULT 'system',
  reason TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index pour requêtes performantes
CREATE INDEX IF NOT EXISTS idx_dossier_status_history_dossier_id 
  ON public.dossier_status_history(dossier_id);
CREATE INDEX IF NOT EXISTS idx_dossier_status_history_created_at 
  ON public.dossier_status_history(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_dossier_status_history_to_status 
  ON public.dossier_status_history(to_status);

-- RLS pour dossier_status_history
ALTER TABLE public.dossier_status_history ENABLE ROW LEVEL SECURITY;

-- Utilisateurs peuvent voir l'historique de leurs dossiers
CREATE POLICY "Users can view history of their dossiers"
  ON public.dossier_status_history
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.dossiers_taxe_fonciere d
      WHERE d.id = dossier_status_history.dossier_id
      AND d.user_id = auth.uid()
    )
  );

-- Admins peuvent voir tout l'historique
CREATE POLICY "Admins can view all status history"
  ON public.dossier_status_history
  FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Système peut insérer (via trigger)
CREATE POLICY "System can insert status history"
  ON public.dossier_status_history
  FOR INSERT
  WITH CHECK (true);

-- 2. FONCTION TRIGGER POUR LOG AUTOMATIQUE
-- =====================================================
CREATE OR REPLACE FUNCTION public.log_dossier_status_change()
RETURNS TRIGGER AS $$
DECLARE
  v_changed_by_type TEXT;
BEGIN
  -- Ne logger que si le statut a réellement changé
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    -- Déterminer le type de changement
    IF auth.uid() IS NULL THEN
      v_changed_by_type := 'system';
    ELSIF public.has_role(auth.uid(), 'admin'::app_role) THEN
      v_changed_by_type := 'admin';
    ELSE
      v_changed_by_type := 'user';
    END IF;

    INSERT INTO public.dossier_status_history (
      dossier_id,
      from_status,
      to_status,
      changed_by,
      changed_by_type,
      metadata
    ) VALUES (
      NEW.id,
      OLD.status,
      NEW.status,
      auth.uid(),
      v_changed_by_type,
      jsonb_build_object(
        'old_updated_at', OLD.updated_at,
        'new_updated_at', NEW.updated_at,
        'email', NEW.email
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Créer le trigger sur la table dossiers_taxe_fonciere
DROP TRIGGER IF EXISTS trigger_log_dossier_status ON public.dossiers_taxe_fonciere;
CREATE TRIGGER trigger_log_dossier_status
  AFTER UPDATE ON public.dossiers_taxe_fonciere
  FOR EACH ROW
  EXECUTE FUNCTION public.log_dossier_status_change();

-- 3. TABLE TEMPLATES DE NOTIFICATIONS
-- =====================================================
CREATE TABLE IF NOT EXISTS public.notification_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status_trigger TEXT NOT NULL UNIQUE,
  email_subject TEXT NOT NULL,
  email_template TEXT NOT NULL,
  sms_template TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  send_delay_minutes INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index pour recherche par statut
CREATE INDEX IF NOT EXISTS idx_notification_templates_status 
  ON public.notification_templates(status_trigger) WHERE is_active = true;

-- RLS pour notification_templates
ALTER TABLE public.notification_templates ENABLE ROW LEVEL SECURITY;

-- Admins peuvent tout faire
CREATE POLICY "Admins can manage notification templates"
  ON public.notification_templates
  FOR ALL
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Service role peut lire (pour edge functions)
CREATE POLICY "Service role can read templates"
  ON public.notification_templates
  FOR SELECT
  USING (auth.jwt() ->> 'role' = 'service_role');

-- 4. INSÉRER LES TEMPLATES PAR DÉFAUT
-- =====================================================
INSERT INTO public.notification_templates (status_trigger, email_subject, email_template) VALUES
(
  'mandate_signed',
  'Confirmation de votre mandat - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nVotre mandat de représentation pour le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\na bien été enregistré le {{date_signature}}.\n\nNotre équipe va maintenant préparer votre dossier de réclamation. Vous recevrez une notification dès qu''il sera prêt.\n\nVous pouvez suivre l''avancement sur votre espace : {{lien_suivi}}\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'package_ready',
  'Votre dossier de réclamation est prêt - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nBonne nouvelle ! Votre dossier de réclamation pour le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\na été généré et est en cours de validation par notre équipe.\n\nRécapitulatif :\n- Taxe actuelle : {{taxe_actuelle}}€\n- Taxe estimée : {{taxe_estimee}}€\n- Économie potentielle : {{ecart}}€ ({{pourcentage_ecart}}%)\n\nNous vous tiendrons informé(e) de l''envoi à l''administration fiscale.\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'package_validated',
  'Votre dossier a été validé - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nVotre dossier de réclamation pour le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\na été validé par notre équipe et sera envoyé à l''administration fiscale dans les prochaines heures.\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'sent_to_tax_office',
  'Votre réclamation a été envoyée - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nVotre réclamation concernant le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\na été transmise à l''administration fiscale le {{date_envoi}}.\n\nRéférence de votre dossier : {{reference}}\n\nLe délai de réponse de l''administration est généralement de 2 à 6 mois. Nous vous tiendrons informé(e) dès réception de leur décision.\n\nSuivez votre dossier : {{lien_suivi}}\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'acknowledgment_received',
  'Accusé de réception de votre réclamation - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nNous avons reçu l''accusé de réception de l''administration fiscale pour votre réclamation concernant le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\nVotre dossier est maintenant officiellement en cours d''examen.\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'success',
  '🎉 Bonne nouvelle ! Votre réclamation a abouti - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nNous avons le plaisir de vous annoncer que votre réclamation concernant le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\na été ACCEPTÉE par l''administration fiscale !\n\n✅ Dégrèvement accordé : {{montant_degrevement}}€\n\nCe montant sera déduit de votre prochain avis de taxe foncière ou vous sera remboursé directement.\n\nConformément à nos conditions, notre commission de {{commission}}€ (30% du dégrèvement) sera prélevée prochainement.\n\nMerci de votre confiance !\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'partial_success',
  'Résultat de votre réclamation - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nNous avons reçu la décision de l''administration fiscale concernant votre réclamation pour le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\nVotre demande a été partiellement acceptée :\n- Dégrèvement accordé : {{montant_degrevement}}€\n- Demandé initialement : {{ecart_demande}}€\n\nNous étudions les possibilités de recours pour le montant restant. Nous vous contacterons si cette option est pertinente.\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'rejected',
  'Décision concernant votre réclamation - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nNous avons reçu la réponse de l''administration fiscale concernant votre réclamation pour le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\nMalheureusement, votre demande n''a pas été acceptée.\n\nMotif indiqué : {{motif_rejet}}\n\nNotre équipe va étudier les possibilités de recours et vous contactera prochainement pour vous présenter les options disponibles.\n\nCordialement,\nL''équipe MaTaxeFoncière'
),
(
  'under_review',
  'Votre dossier est en cours d''examen - MaTaxeFoncière',
  E'Bonjour {{civilite}} {{nom}},\n\nVotre réclamation concernant le bien situé au :\n{{adresse}}, {{code_postal}} {{ville}}\n\nest actuellement en cours d''examen par l''administration fiscale.\n\nNous vous tiendrons informé(e) dès réception de leur décision.\n\nCordialement,\nL''équipe MaTaxeFoncière'
)
ON CONFLICT (status_trigger) DO NOTHING;

-- 5. TRIGGER UPDATED_AT POUR NOTIFICATION_TEMPLATES
-- =====================================================
DROP TRIGGER IF EXISTS update_notification_templates_updated_at ON public.notification_templates;
CREATE TRIGGER update_notification_templates_updated_at
  BEFORE UPDATE ON public.notification_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();