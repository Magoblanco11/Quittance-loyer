import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { trackEvent } from "@/lib/analyticsService";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { AccountStep } from "@/components/contestation/AccountStep";
import { OwnerInfoStep } from "@/components/contestation/OwnerInfoStep";
import { SummaryStep } from "@/components/contestation/SummaryStep";
import { EvidenceStep } from "@/components/contestation/EvidenceStep";
import { MandateSignatureStep } from "@/components/contestation/MandateSignatureStep";
import { PaymentStep } from "@/components/contestation/PaymentStep";
import { MINIMUM_OVERPAYMENT_AMOUNT, OVERPAYMENT_BELOW_THRESHOLD_MESSAGE } from "@/lib/contestationThresholds";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

const STEPS = [
  { id: 1, label: 'Compte' },
  { id: 2, label: 'Informations' },
  { id: 3, label: 'Récapitulatif' },
  { id: 4, label: 'Preuves' },
  { id: 5, label: 'Contrat & Mandat' },
  { id: 6, label: 'Confirmation' },
];

export default function Contestation() {
  const { dossierId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dossier, setDossier] = useState<any>(null);
  const [currentStep, setCurrentStep] = useState(1);

  useEffect(() => {
    loadDossier();
  }, [dossierId]);

  // Envoyer l'email de rappel une seule fois quand l'utilisateur arrive sur la page
  // et que son dossier est éligible mais le mandat n'est pas encore signé
  useEffect(() => {
    if (!dossier) return;
    const rvlResult = dossier.annexe_surfaces?.rvl_result;
    const currentTax = dossier.current_tax_amount || 0;
    const estimatedTax = rvlResult?.taxe_fonciere_estimee;
    const hasOverpayment = estimatedTax && currentTax - estimatedTax > 0;
    const alreadySent = dossier.annexe_surfaces?.reminder_sent === true;
    const mandateSigned = dossier.status === 'mandate_signed';

    if (hasOverpayment && !alreadySent && !mandateSigned) {
      supabase.functions.invoke('send-reminder-email', { body: { dossierId } });
    }
  }, [dossier?.id]);

  // Deuxième rappel à J+3 si le mandat n'est toujours pas signé
  useEffect(() => {
    if (!dossier) return;
    const annexe = dossier.annexe_surfaces ?? {};
    const reminder1SentAt: string | undefined = annexe.reminder_sent_at;
    const alreadySent2 = annexe.reminder_2_sent === true;
    const mandateSigned = dossier.status === 'mandate_signed';
    const j3Passed = reminder1SentAt &&
      (Date.now() - new Date(reminder1SentAt).getTime()) >= 3 * 24 * 60 * 60 * 1000;

    if (reminder1SentAt && j3Passed && !alreadySent2 && !mandateSigned) {
      supabase.functions.invoke('send-reminder-email-2', { body: { dossierId } });
    }
  }, [dossier?.id]);

  // Tracker chaque changement de step pour mesurer les abandons du funnel
  useEffect(() => {
    if (currentStep > 1) {
      trackEvent('contestation_step_view', {
        step: currentStep,
        step_label: STEPS[currentStep - 1]?.label,
      });
    }
  }, [currentStep]);

  const loadDossier = async () => {
    try {
      const { data, error } = await supabase
        .from('dossiers_taxe_fonciere')
        .select('id, status, address, postal_code, city, email, property_type, current_tax_amount, annexe_surfaces')
        .eq('id', dossierId)
        .single();

      if (error) throw error;
      
      if (!data) {
        toast({
          variant: "destructive",
          title: "Dossier introuvable",
          description: "Ce dossier n'existe pas"
        });
        navigate('/');
        return;
      }

      setDossier(data);

      // Skip AccountStep si l'utilisateur est déjà authentifié
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setCurrentStep(2);
      }
    } catch (error) {
      console.error('Erreur chargement dossier:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger le dossier"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleNextStep = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Multi-service validation: supports rvl_result (Taxe Foncière), teom_result (TEOM), exoneration_result (Exonération Rénovation)
  const hasValidData = dossier && (
    dossier.annexe_surfaces?.rvl_result || 
    dossier.annexe_surfaces?.teom_result || 
    dossier.annexe_surfaces?.exoneration_result
  );

  // Calcul de l'écart selon le type de service pour garde-fou seuil minimum
  let overpaymentAmount = 0;
  if (hasValidData) {
    const annexe = dossier.annexe_surfaces;
    const currentTax = dossier.current_tax_amount || 0;
    if (annexe?.rvl_result?.taxe_fonciere_estimee) {
      overpaymentAmount = currentTax - annexe.rvl_result.taxe_fonciere_estimee;
    } else if (annexe?.teom_result?.difference) {
      overpaymentAmount = annexe.teom_result.difference;
    } else if (annexe?.exoneration_result?.economiePotentielle) {
      overpaymentAmount = annexe.exoneration_result.economiePotentielle;
    }
  }

  const isBelowThreshold = hasValidData && overpaymentAmount > 0 && overpaymentAmount < MINIMUM_OVERPAYMENT_AMOUNT;

  if (!hasValidData) {
    return (
      <div className="min-h-screen bg-background pt-16">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-muted-foreground">
              Données non disponibles pour ce dossier.
            </p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (isBelowThreshold) {
    return (
      <div className="min-h-screen bg-background pt-16">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto">
            <Alert className="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
              <Info className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                {OVERPAYMENT_BELOW_THRESHOLD_MESSAGE}
              </AlertDescription>
            </Alert>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const progressPercentage = (currentStep / STEPS.length) * 100;

  return (
    <div className="min-h-screen bg-background pt-16">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto">
          
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              {STEPS.map((step) => (
                <div 
                  key={step.id}
                  className={`text-sm font-medium ${
                    step.id === currentStep 
                      ? 'text-primary' 
                      : step.id < currentStep 
                        ? 'text-primary/70' 
                        : 'text-muted-foreground'
                  }`}
                >
                  <span className={`
                    inline-flex items-center justify-center w-6 h-6 rounded-full mr-1 text-xs
                    ${step.id === currentStep 
                      ? 'bg-primary text-primary-foreground' 
                      : step.id < currentStep 
                        ? 'bg-primary/20 text-primary' 
                        : 'bg-muted text-muted-foreground'}
                  `}>
                    {step.id}
                  </span>
                  <span className="hidden sm:inline">{step.label}</span>
                </div>
              ))}
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {/* Step content */}
          {currentStep === 1 && (
            <AccountStep 
              onNext={handleNextStep} 
              dossierId={dossierId!}
            />
          )}

          {currentStep === 2 && (
            <OwnerInfoStep 
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
              dossierId={dossierId!}
            />
          )}

          {currentStep === 3 && (
            <SummaryStep 
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
              dossierId={dossierId!}
              dossier={dossier}
            />
          )}

          {currentStep === 4 && (
            <EvidenceStep 
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
              dossierId={dossierId!}
              dossier={dossier}
            />
          )}

          {currentStep === 5 && (
            <MandateSignatureStep 
              onNext={handleNextStep}
              onPrevious={handlePreviousStep}
              dossierId={dossierId!}
              dossier={dossier}
            />
          )}

          {currentStep === 6 && (
            <PaymentStep
              onPrevious={handlePreviousStep}
              dossierId={dossierId!}
              dossier={dossier}
            />
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
