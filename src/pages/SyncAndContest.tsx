import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle2, AlertCircle, Upload, Database, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { getLocalDossier, markAsSynced } from "@/lib/localDossierService";
import { Button } from "@/components/ui/button";

type SyncStep = 'auth' | 'loading' | 'syncing' | 'complete' | 'error';

/**
 * Page de synchronisation du dossier local vers Supabase
 * Puis redirection vers la page de contestation
 */
export default function SyncAndContest() {
  const { localId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<SyncStep>('auth');
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('Vérification de l\'authentification...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    syncDossier();
  }, [localId]);

  const syncDossier = async () => {
    if (!localId) {
      setError('ID du dossier manquant');
      setStep('error');
      return;
    }

    try {
      // Étape 1: Vérifier l'authentification
      setStep('auth');
      setProgress(10);
      setStatusMessage('Vérification de l\'authentification...');
      
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        // Rediriger vers l'auth avec retour ici
        navigate(`/auth?redirect=/sync-and-contest/${localId}`);
        return;
      }

      const userId = session.user.id;

      // Étape 2: Charger le dossier local
      setStep('loading');
      setProgress(20);
      setStatusMessage('Chargement du dossier local...');
      
      const localDossier = getLocalDossier(localId);
      
      if (!localDossier) {
        setError('Dossier local introuvable. Il a peut-être été supprimé.');
        setStep('error');
        return;
      }

      // Vérifier si déjà synchronisé
      if (localDossier.syncedToServer && localDossier.serverId) {
        navigate(`/contestation/${localDossier.serverId}`);
        return;
      }

      // Étape 3: Synchroniser vers Supabase
      setStep('syncing');
      setProgress(40);
      setStatusMessage('Synchronisation vers le serveur...');

      const { data: dossierData, error: insertError } = await supabase
        .from('dossiers_taxe_fonciere')
        .insert({
          user_id: userId,
          address: localDossier.formData.address,
          postal_code: localDossier.formData.postalCode,
          city: localDossier.formData.city,
          property_type: localDossier.formData.propertyType === 'maison' ? 'house' : 'apartment',
          living_area: parseFloat(localDossier.formData.surface_principale) || 0,
          annexes_area: (parseFloat(localDossier.formData.caves) || 0) + 
                       (parseFloat(localDossier.formData.greniers) || 0) + 
                       (parseFloat(localDossier.formData.garages_attenants) || 0),
          current_tax_amount: parseFloat(localDossier.formData.taxe_fonciere_actuelle) || 0,
          tax_year: parseInt(localDossier.formData.taxYear),
          email: localDossier.formData.email || session.user.email,
          has_water: localDossier.formData.eau_courante,
          has_electricity: localDossier.formData.electricite,
          has_gas: localDossier.formData.gaz,
          has_sewer: localDossier.formData.tout_a_legout,
          etat_entretien: localDossier.formData.etat_entretien,
          situation_particuliere: localDossier.formData.situation_particuliere,
          caractere_architectural: localDossier.formData.caractere_architectural,
          impression_ensemble: (() => {
            const catMap: Record<string, string> = { '1': 'grand_luxe', '2': 'luxe', '3': 'tres_confortable', '4': 'confortable', '5': 'assez_confortable', '6': 'ordinaire', '7': 'mediocre', '8': 'tres_mediocre' };
            return catMap[localDossier.formData.categorie] || localDossier.formData.impression_ensemble || 'ordinaire';
          })(),
          has_shower: parseInt(localDossier.formData.douches) > 0,
          has_sink: parseInt(localDossier.formData.lavabos) > 0,
          has_wc: parseInt(localDossier.formData.wc) > 0,
          baignoires: parseInt(localDossier.formData.baignoires) || 0,
          toilets: parseInt(localDossier.formData.wc) || 1,
          bathrooms: (parseInt(localDossier.formData.baignoires) || 0) + (parseInt(localDossier.formData.douches) || 0),
          has_heated_rooms: parseInt(localDossier.formData.pieces_chauffees) > 0,
          status: 'analyzed',
          // Sauvegarder les résultats VLC dans annexe_surfaces
          annexe_surfaces: {
            formData: localDossier.formData,
            rvl_result: localDossier.vlcResult
          }
        })
        .select()
        .single();

      if (insertError) {
        console.error('Erreur insertion dossier:', insertError);
        throw new Error('Impossible de synchroniser le dossier: ' + insertError.message);
      }

      const serverId = dossierData.id;

      // Étape 4: Marquer comme synchronisé et rediriger
      setProgress(95);
      setStatusMessage('Finalisation...');
      
      markAsSynced(localId, serverId);
      
      setStep('complete');
      setProgress(100);
      setStatusMessage('Synchronisation terminée !');

      toast({
        title: "Dossier synchronisé",
        description: "Votre dossier a été sauvegardé sur votre compte."
      });

      // Rediriger vers la page de contestation après 1 seconde
      setTimeout(() => {
        navigate(`/contestation/${serverId}`);
      }, 1000);

    } catch (err: any) {
      console.error('Erreur synchronisation:', err);
      setError(err.message || 'Une erreur est survenue lors de la synchronisation');
      setStep('error');
    }
  };

  const getStepIcon = () => {
    switch (step) {
      case 'auth':
        return <Loader2 className="h-8 w-8 animate-spin text-primary" />;
      case 'loading':
        return <Database className="h-8 w-8 text-primary animate-pulse" />;
      case 'syncing':
        return <Upload className="h-8 w-8 text-primary animate-bounce" />;
      case 'complete':
        return <CheckCircle2 className="h-8 w-8 text-emerald-500" />;
      case 'error':
        return <AlertCircle className="h-8 w-8 text-destructive" />;
    }
  };

  return (
    <div className="min-h-screen bg-background pt-16">
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                {getStepIcon()}
              </div>
              <CardTitle>
                {step === 'error' ? 'Erreur de synchronisation' : 'Synchronisation en cours'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {step !== 'error' ? (
                <>
                  <div className="space-y-2">
                    <Progress value={progress} className="h-2" />
                    <p className="text-sm text-center text-muted-foreground">
                      {statusMessage}
                    </p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className={`flex items-center gap-2 ${step === 'auth' ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                      {progress >= 10 ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <div className="h-4 w-4" />}
                      Vérification de l'authentification
                    </div>
                    <div className={`flex items-center gap-2 ${step === 'loading' ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                      {progress >= 20 ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <div className="h-4 w-4" />}
                      Chargement du dossier local
                    </div>
                    <div className={`flex items-center gap-2 ${step === 'syncing' ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                      {progress >= 60 ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <div className="h-4 w-4" />}
                      Synchronisation vers le serveur
                    </div>
                    <div className={`flex items-center gap-2 ${step === 'complete' ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                      {progress >= 100 ? <CheckCircle2 className="h-4 w-4 text-emerald-500" /> : <div className="h-4 w-4" />}
                      Redirection vers la contestation
                    </div>
                  </div>

                  {step === 'complete' && (
                    <div className="flex items-center justify-center gap-2 text-emerald-600">
                      <ArrowRight className="h-4 w-4" />
                      <span>Redirection en cours...</span>
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  <p className="text-center text-destructive">
                    {error}
                  </p>
                  <div className="flex flex-col gap-2">
                    <Button onClick={() => navigate(`/comparison/local/${localId}`)}>
                      Retour au dossier
                    </Button>
                    <Button variant="outline" onClick={() => syncDossier()}>
                      Réessayer
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
