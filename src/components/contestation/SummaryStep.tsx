import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle2, AlertCircle, ArrowRight, Euro, TrendingDown, Leaf, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SummaryStepProps {
  onNext: () => void;
  onPrevious: () => void;
  dossierId: string;
  dossier: any;
}

// Types de services supportés
type ServiceType = 'taxe_fonciere' | 'teom' | 'exoneration_renovation';

// Configuration par type de service
const SERVICE_CONFIG: Record<ServiceType, {
  title: string;
  icon: React.ReactNode;
  gainLabel: string;
  taxPaidLabel: string;
  taxEstimatedLabel: string;
  differenceLabel: string;
  commissionLabel: string;
}> = {
  taxe_fonciere: {
    title: 'Récapitulatif de votre dossier',
    icon: <TrendingDown className="w-12 h-12 text-orange-600 dark:text-orange-400" />,
    gainLabel: 'Votre gain net en cas de succès',
    taxPaidLabel: 'Taxe actuelle',
    taxEstimatedLabel: 'Taxe estimée juste',
    differenceLabel: 'Trop-perçu estimé',
    commissionLabel: '30% uniquement en cas de succès'
  },
  teom: {
    title: 'Récapitulatif de votre contestation TEOM',
    icon: <Trash2 className="w-12 h-12 text-orange-600 dark:text-orange-400" />,
    gainLabel: 'Votre gain net en cas de remboursement',
    taxPaidLabel: 'TEOM payée',
    taxEstimatedLabel: 'TEOM estimée juste',
    differenceLabel: 'Trop-perçu estimé',
    commissionLabel: '30% uniquement en cas de remboursement'
  },
  exoneration_renovation: {
    title: 'Récapitulatif de votre demande d\'exonération',
    icon: <Leaf className="w-12 h-12 text-green-600 dark:text-green-400" />,
    gainLabel: 'Votre gain net sur 3 ans',
    taxPaidLabel: 'Taxe foncière actuelle',
    taxEstimatedLabel: 'Économie potentielle',
    differenceLabel: 'Économie sur 3 ans',
    commissionLabel: '20% sur les économies réalisées'
  }
};

export function SummaryStep({ onNext, onPrevious, dossierId, dossier }: SummaryStepProps) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);

  // Détection du type de service
  const serviceType: ServiceType = dossier?.annexe_surfaces?.service_type || 'taxe_fonciere';
  const config = SERVICE_CONFIG[serviceType];
  
  // Calcul dynamique selon le type de service
  const currentTax = dossier?.current_tax_amount || 0;
  
  let potentialGain = 0;
  let estimatedTax = 0;
  let commissionRate = dossier?.annexe_surfaces?.commission_rate || 0.30;

  switch (serviceType) {
    case 'teom':
      const teomResult = dossier?.annexe_surfaces?.teom_result;
      potentialGain = teomResult?.difference || 0;
      estimatedTax = teomResult?.teomCalculee || 0;
      commissionRate = 0.30;
      break;
    case 'exoneration_renovation':
      const exonerationResult = dossier?.annexe_surfaces?.exoneration_result;
      potentialGain = exonerationResult?.economiePotentielle || 0;
      estimatedTax = 0; // Pas de taxe estimée pour exonération
      commissionRate = 0.20;
      break;
    default: // taxe_fonciere
      const rvlResult = dossier?.annexe_surfaces?.rvl_result;
      estimatedTax = rvlResult?.taxe_fonciere_estimee || 0;
      potentialGain = currentTax - estimatedTax;
      commissionRate = 0.30;
  }

  const difference = serviceType === 'exoneration_renovation' ? potentialGain : (currentTax - estimatedTax);
  const isPotentialOverpayment = difference > 0 || serviceType === 'exoneration_renovation';

  // Commission calculation
  const netSaving = potentialGain * (1 - commissionRate);
  const commissionAmount = potentialGain * commissionRate;

  const handleContinue = async () => {
    setSubmitting(true);
    try {
      // Update status to indicate user reviewed summary
      const { error } = await supabase
        .from('dossiers_taxe_fonciere')
        .update({ 
          status: 'summary_reviewed',
          updated_at: new Date().toISOString()
        })
        .eq('id', dossierId);

      if (error) throw error;

      onNext();
    } catch (error: any) {
      console.error('Error updating status:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: error.message || "Impossible de continuer"
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Economic summary */}
      <Card className="shadow-elegant border-2 border-primary/20">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <div className={`p-4 rounded-full ${
              serviceType === 'exoneration_renovation' 
                ? 'bg-green-100 dark:bg-green-950/30' 
                : isPotentialOverpayment 
                  ? 'bg-orange-100 dark:bg-orange-950/30' 
                  : 'bg-green-100 dark:bg-green-950/30'
            }`}>
              {config.icon}
            </div>
          </div>
          <CardTitle className="text-2xl">{config.title}</CardTitle>
          <CardDescription className="text-lg">
            {serviceType === 'exoneration_renovation' ? (
              <>Économie potentielle sur 3 ans : <span className="font-bold text-green-600 dark:text-green-400">{potentialGain.toFixed(2)} €</span></>
            ) : (
              <>Gain maximum estimé : <span className="font-bold text-orange-600 dark:text-orange-400">{difference.toFixed(2)} €/an</span></>
            )}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Tax comparison */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-1">{config.taxPaidLabel}</p>
              <p className="text-xl font-bold">{currentTax.toFixed(2)} €</p>
            </div>
            
            <div className={`text-center p-4 rounded-lg ${
              serviceType === 'exoneration_renovation' 
                ? 'bg-green-100 dark:bg-green-950/30' 
                : 'bg-orange-100 dark:bg-orange-950/30'
            }`}>
              <p className="text-sm text-muted-foreground mb-1">Gain maximum estimé</p>
              <p className={`text-xl font-bold ${
                serviceType === 'exoneration_renovation' 
                  ? 'text-green-600 dark:text-green-400' 
                  : 'text-orange-600 dark:text-orange-400'
              }`}>
                {potentialGain.toFixed(2)} €
              </p>
            </div>
          </div>

          {serviceType !== 'exoneration_renovation' && (
            <p className="text-xs text-muted-foreground -mt-2">
              Montant maximum théorique. Le dégrèvement réel dépend de la décision de l'administration fiscale, qui peut accepter partiellement ou intégralement.
            </p>
          )}

          {/* Net gain calculation */}
          {isPotentialOverpayment && (
            <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Euro className="w-5 h-5 text-green-600 dark:text-green-400" />
                {config.gainLabel}
              </h3>
              <div className="grid md:grid-cols-3 gap-3 text-sm">
                <div className="p-3 bg-white dark:bg-background rounded">
                  <p className="text-muted-foreground">
                    {serviceType === 'exoneration_renovation' ? 'Économie totale' : 'Montant récupéré'}
                  </p>
                  <p className="font-bold text-lg">{potentialGain.toFixed(2)} €</p>
                </div>
                <div className="p-3 bg-white dark:bg-background rounded">
                  <p className="text-muted-foreground">Commission ({Math.round(commissionRate * 100)}%)</p>
                  <p className="font-bold text-lg">-{commissionAmount.toFixed(2)} €</p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded">
                  <p className="text-muted-foreground">Votre gain net</p>
                  <p className="font-bold text-lg text-green-700 dark:text-green-400">{netSaving.toFixed(2)} €</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                💡 {serviceType === 'exoneration_renovation' 
                  ? 'Commission prélevée uniquement si l\'exonération est obtenue.'
                  : 'Si la réclamation n\'aboutit pas, vous ne payez rien.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* What happens next */}
      <Card className="shadow-elegant">
        <CardHeader>
          <CardTitle className="text-lg">Prochaine étape</CardTitle>
          <CardDescription>
            Signature du mandat de représentation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
            <h3 className="font-semibold mb-2">Ce qui vous attend :</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Lecture et acceptation des clauses du mandat de représentation</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Signature électronique sécurisée (avec capture de votre adresse IP)</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>Notre commission : {config.commissionLabel}</span>
              </li>
            </ul>
          </div>

          {/* Navigation buttons */}
          <div className="flex gap-4 pt-4">
            <Button variant="outline" onClick={onPrevious} className="flex-1">
              Précédent
            </Button>
            <Button
              onClick={handleContinue}
              disabled={submitting}
              className="flex-1"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Chargement...
                </>
              ) : (
                <>
                  Continuer vers le mandat
                  <ArrowRight className="w-4 h-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
