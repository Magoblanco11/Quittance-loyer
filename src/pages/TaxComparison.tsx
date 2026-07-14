import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ArrowLeft, CheckCircle2, AlertCircle, TrendingDown, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MINIMUM_OVERPAYMENT_AMOUNT, OVERPAYMENT_BELOW_THRESHOLD_MESSAGE } from "@/lib/contestationThresholds";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";

export default function TaxComparison() {
  const { dossierId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dossier, setDossier] = useState<any>(null);
  useEffect(() => {
    loadDossier();
  }, [dossierId]);

  const loadDossier = async () => {
    try {
      const { data, error } = await supabase
        .from('dossiers_taxe_fonciere')
        .select('id, address, postal_code, city, email, property_type, current_tax_amount, tax_year, annexe_surfaces')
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

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!dossier || !dossier.annexe_surfaces?.rvl_result) {
    return (
      <div className="min-h-screen bg-background pt-16">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                Données de calcul non disponibles
              </p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const rvlData = dossier.annexe_surfaces;
  const rvlResult = rvlData.rvl_result;
  const currentTax = dossier.current_tax_amount || 0;
  const estimatedTax = rvlResult?.taxe_fonciere_estimee || 0;
  const difference = currentTax - estimatedTax;
  const differencePercent = currentTax > 0 ? ((difference / currentTax) * 100).toFixed(1) : '0.0';
  const isPotentialOverpayment = difference > 0;

  return (
    <div className="min-h-screen bg-background pt-16">
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à l'accueil
            </Button>
            
          </div>

          {/* En-tête avec résultat principal */}
          <Card className="shadow-elegant mb-8 border-2 border-primary/20">
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-4">
                <div className={`p-4 rounded-full ${isPotentialOverpayment ? 'bg-orange-100 dark:bg-orange-950/30' : 'bg-green-100 dark:bg-green-950/30'}`}>
                  {isPotentialOverpayment ? (
                    <AlertCircle className="w-12 h-12 text-orange-600 dark:text-orange-400" />
                  ) : (
                    <CheckCircle2 className="w-12 h-12 text-green-600 dark:text-green-400" />
                  )}
                </div>
              </div>
              <CardTitle className="text-3xl font-bold mb-2">
                Analyse de votre Taxe Foncière
              </CardTitle>
              <p className="text-muted-foreground">
                Comparaison selon la méthode RVL (Valeur Locative Révisée)
              </p>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Taxe actuelle</p>
                  <p className="text-2xl font-bold text-foreground">
                    {currentTax?.toFixed(2) || '0.00'} €
                  </p>
                </div>
                {isPotentialOverpayment ? (
                  <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg p-6 text-center">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                    <h4 className="font-semibold text-emerald-900 dark:text-emerald-100 mb-3">
                      Une économie potentielle a été détectée
                    </h4>
                    <p className="text-3xl font-bold text-emerald-700 dark:text-emerald-300 mb-1">
                      ~{Math.round(difference)} € / an
                    </p>
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 mb-3">
                      soit {differencePercent}% de votre taxe actuelle
                    </p>
                    <p className="text-sm text-emerald-800 dark:text-emerald-200">
                      Lancez votre contestation pour en savoir plus.
                    </p>
                  </div>
                ) : (
                  <div className="bg-muted/50 rounded-lg p-4 text-center">
                    <p className="text-sm text-muted-foreground">
                      Votre taxe foncière semble cohérente avec notre estimation.
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Informations du bien */}
          <Card className="shadow-elegant mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6" />
                Informations du bien
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Adresse:</span>
                  <p className="font-semibold">{dossier.address}, {dossier.postal_code} {dossier.city}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Type de bien:</span>
                  <p className="font-semibold">{dossier.property_type === 'house' ? 'Maison' : dossier.property_type === 'apartment' ? 'Appartement' : 'Commercial'}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Année de référence:</span>
                  <p className="font-semibold">{dossier.tax_year}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Email:</span>
                  <p className="font-semibold">{dossier.email}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="mt-8 flex justify-center gap-4">
            <Button
              size="lg"
              onClick={() => navigate('/')}
              variant="outline"
            >
              Nouvelle analyse
            </Button>
            {isPotentialOverpayment && difference >= MINIMUM_OVERPAYMENT_AMOUNT && (
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-primary-glow"
                onClick={() => navigate(`/contestation/${dossierId}`)}
              >
                Contester ma taxe foncière
              </Button>
            )}
          </div>
          {isPotentialOverpayment && difference > 0 && difference < MINIMUM_OVERPAYMENT_AMOUNT && (
            <Alert className="mt-4 max-w-3xl mx-auto border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
              <Info className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800 dark:text-amber-200">
                {OVERPAYMENT_BELOW_THRESHOLD_MESSAGE}
              </AlertDescription>
            </Alert>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
