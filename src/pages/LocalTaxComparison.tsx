import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, ArrowLeft, CheckCircle2, AlertCircle, FileText, Lock, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getLocalDossier, type LocalDossier } from "@/lib/localDossierService";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MINIMUM_OVERPAYMENT_AMOUNT, OVERPAYMENT_BELOW_THRESHOLD_MESSAGE } from "@/lib/contestationThresholds";
import { Info } from "lucide-react";
import { generateAttestationPdf } from "@/lib/generateAttestationPdf";

/**
 * Page de comparaison pour les dossiers sauvegardés localement
 * Pas d'authentification requise pour consulter les résultats
 * Authentification requise uniquement pour contester
 */
export default function LocalTaxComparison() {
  const { localId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dossier, setDossier] = useState<LocalDossier | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  useEffect(() => {
    const initializeData = async () => {
      await checkAuth();
      loadLocalDossier();
    };
    
    initializeData();
  }, [localId]);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setIsAuthenticated(!!session);
  };

  const loadLocalDossier = () => {
    if (!localId) {
      navigate('/');
      return;
    }

    const localDossier = getLocalDossier(localId);
    
    if (!localDossier) {
      toast({
        variant: "destructive",
        title: "Dossier introuvable",
        description: "Ce dossier n'existe pas sur cet appareil"
      });
      navigate('/');
      return;
    }

    // Si le dossier a été synchronisé, rediriger vers la page serveur
    if (localDossier.syncedToServer && localDossier.serverId) {
      navigate(`/comparison/${localDossier.serverId}`);
      return;
    }

    setDossier(localDossier);
    setLoading(false);
  };

  const handleContester = async () => {
    if (!localId) return;

    // Vérifier l'authentification
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      toast({
        title: "Connexion requise",
        description: "Pour déposer une réclamation, vous devez créer un compte ou vous connecter.",
      });
      
      // Rediriger vers l'authentification avec retour vers la sync
      navigate(`/auth?redirect=/sync-and-contest/${localId}`);
      return;
    }
    
    // Si déjà connecté, aller directement à la synchronisation
    navigate(`/sync-and-contest/${localId}`);
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!dossier || !dossier.vlcResult) {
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

  const currentTax = parseFloat(dossier.formData.taxe_fonciere_actuelle) || 0;
  const estimatedTax = dossier.vlcResult.taxe_fonciere_estimee || 0;
  const difference = currentTax - estimatedTax;
  const differencePercent = currentTax > 0 ? ((difference / currentTax) * 100).toFixed(1) : '0.0';
  const isPotentialOverpayment = difference > 0;

  return (
    <div className="min-h-screen bg-background pt-16">
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto">
          {/* Bannière sauvegarde locale */}
          <Alert className="mb-6 border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
            <AlertCircle className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800 dark:text-amber-200">
              <strong>Dossier sauvegardé localement</strong> sur cet appareil. 
              {!isAuthenticated && " Pour contester, vous devrez créer un compte."}
            </AlertDescription>
          </Alert>

          <div className="flex justify-between items-center mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour à l'accueil
            </Button>
            
          </div>

          {/* Résumé principal */}
          <Card className={`mb-8 ${isPotentialOverpayment ? 'border-emerald-500/50 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-950/20 dark:to-background' : ''}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                {isPotentialOverpayment ? (
                  <>
                    <CheckCircle2 className="h-6 w-6 text-emerald-600" />
                    <span className="text-emerald-700 dark:text-emerald-400">Économie potentielle détectée</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-6 w-6 text-amber-600" />
                    <span>Analyse complète</span>
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Taxe actuelle</p>
                  <p className="text-2xl font-bold">{currentTax.toLocaleString('fr-FR')} €</p>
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
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Informations du bien
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p><strong>Adresse:</strong> {dossier.formData.address}</p>
                  <p><strong>Ville:</strong> {dossier.formData.postalCode} {dossier.formData.city}</p>
                  <p><strong>Type:</strong> {dossier.formData.propertyType === 'maison' ? 'Maison' : 'Appartement'}</p>
                  <p><strong>Surface principale:</strong> {dossier.formData.surface_principale} m²</p>
                </div>
                <div className="space-y-2">
                  <p><strong>Catégorie:</strong> {dossier.formData.categorie}</p>
                  <p><strong>État:</strong> {dossier.formData.etat_entretien}</p>
                  <p><strong>Année fiscale:</strong> {dossier.formData.taxYear}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <Button
              size="lg"
              onClick={() => navigate('/')}
              variant="outline"
            >
              Nouvelle analyse
            </Button>
            {!isPotentialOverpayment && (
              <Button
                size="lg"
                variant="outline"
                onClick={() => generateAttestationPdf(dossier.formData, dossier.vlcResult)}
              >
                <Download className="w-4 h-4 mr-2" />
                Télécharger l'attestation PDF
              </Button>
            )}
            {isPotentialOverpayment && difference >= MINIMUM_OVERPAYMENT_AMOUNT && (
              <Button
                size="lg"
                className="bg-gradient-to-r from-primary to-primary-glow"
                onClick={handleContester}
              >
                {!isAuthenticated && <Lock className="w-4 h-4 mr-2" />}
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
