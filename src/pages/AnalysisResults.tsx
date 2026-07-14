import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { 
  Home, 
  CheckCircle, 
  AlertCircle,
  MapPin,
  Euro
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AnalysisData {
  id: string;
  property_id: string;
  vlc_1970: number;
  vlc_modern: number;
  overpayment_amount: number;
  overpayment_percentage: number;
  contest_probability: number;
  status: string;
  analysis_date?: string;
  property: {
    address: string;
    postal_code: string;
    city: string;
    property_type: string;
    living_area: number;
    current_tax_amount: number;
  };
}

export default function AnalysisResults() {
  const { analysisId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalysis();
  }, [analysisId]);

  const loadAnalysis = async () => {
    if (!analysisId) {
      navigate("/taxe-fonciere");
      return;
    }

    try {
      const { data: analysisData, error: analysisError } = await supabase
        .from("tax_analyses")
        .select(`
          *,
          property:dossiers_taxe_fonciere(*)
        `)
        .eq("id", analysisId)
        .single();

      if (analysisError) throw analysisError;

      setAnalysis(analysisData as any);
    } catch (error) {
      console.error("Error loading analysis:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger l'analyse",
        variant: "destructive",
      });
      navigate("/taxe-fonciere");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Progress value={33} className="w-64 mb-4" />
          <p className="text-muted-foreground">Chargement de votre analyse...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return null;
  }

  const potentialSavings = analysis.overpayment_amount || 0;
  const contestProbability = analysis.contest_probability || 0;

  return (
    <div className="min-h-screen bg-background pt-16">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold mb-2">Résultat de votre analyse</h1>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{analysis.property.address}, {analysis.property.postal_code} {analysis.property.city}</span>
              </div>
            </div>
          </div>

          {/* Key Metrics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="border-2 border-success">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Économie potentielle
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-success">{potentialSavings.toFixed(0)}€</span>
                  <span className="text-sm text-muted-foreground">/an</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Probabilité de succès
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-bold">{contestProbability.toFixed(0)}%</span>
                </div>
                <Progress value={contestProbability} className="h-2" />
                {contestProbability >= 70 ? (
                  <div className="flex items-center gap-2 mt-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span className="text-sm text-success">Excellent</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 mt-2">
                    <AlertCircle className="h-4 w-4 text-warning" />
                    <span className="text-sm text-warning">Modéré</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Taxe actuelle
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="text-4xl font-bold">{analysis.property.current_tax_amount}€</span>
                  <span className="text-sm text-muted-foreground">/an</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Status Badge */}
          <div className="flex items-center gap-3">
            <Badge variant={contestProbability >= 70 ? "default" : "secondary"} className="text-sm px-4 py-2">
              {contestProbability >= 70 ? "Contestation recommandée" : "Analyse complète"}
            </Badge>
            <span className="text-sm text-muted-foreground">
              Analyse réalisée le {new Date(analysis.analysis_date).toLocaleDateString("fr-FR")}
            </span>
          </div>
        </div>

        {/* Overview */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Résumé exécutif</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="prose max-w-none">
              <p className="text-muted-foreground">
                Après analyse approfondie de votre bien situé au {analysis.property.address}, 
                nous avons identifié une surévaluation potentielle de votre valeur locative cadastrale.
              </p>

              <h3 className="text-lg font-semibold mt-6 mb-3">Points clés de l'analyse</h3>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                  <span>Surface habitable: {analysis.property.living_area}m²</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                  <span>Type de bien: {analysis.property.property_type === 'house' ? 'Maison' : 'Appartement'}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                  <span>Économie annuelle potentielle: {potentialSavings.toFixed(0)}€</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Prochaines étapes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Constitution du dossier</h4>
                  <p className="text-sm text-muted-foreground">
                    Nous préparons votre dossier de contestation avec toutes les preuves nécessaires
                  </p>
                </div>
              </div>
              
              <div className="flex gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Dépôt de la réclamation</h4>
                  <p className="text-sm text-muted-foreground">
                    Nous déposons votre réclamation auprès du service des impôts
                  </p>
                </div>
              </div>

              <div className="flex gap-4 p-4 bg-muted/50 rounded-lg">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Suivi et obtention</h4>
                  <p className="text-sm text-muted-foreground">
                    Nous suivons votre dossier jusqu'à l'obtention de votre remboursement
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-success/10 border border-success/20 rounded-lg">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-success mt-0.5" />
                <div>
                  <h4 className="font-semibold text-success mb-1">Notre garantie</h4>
                  <p className="text-sm text-muted-foreground">
                    Vous ne payez que si vous gagnez. Pas de frais d'avance, commission uniquement sur les économies réalisées.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA Section */}
        <Card className="mt-8 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="p-8">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold mb-4">Prêt à récupérer votre argent ?</h2>
              <p className="text-muted-foreground mb-6">
                Notre équipe d'experts est prête à vous accompagner dans votre démarche de contestation.
                Profitez de notre garantie "satisfait ou remboursé".
              </p>
              <div className="flex gap-4 justify-center">
                <Button size="lg" className="gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Lancer la contestation
                </Button>
              </div>
              <div className="mt-6 text-sm text-muted-foreground">
                <div className="flex items-center justify-center gap-6">
                  <span>✓ 100% sans risque</span>
                  <span>✓ Paiement au succès</span>
                  <span>✓ Résultat en 3-6 mois</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      <Footer />
    </div>
  );
}
