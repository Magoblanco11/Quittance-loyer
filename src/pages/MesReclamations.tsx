import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  FileText, 
  RefreshCw, 
  Clock,
  CheckCircle,
  XCircle,
  Send,
  Mail,
  Euro,
  Calendar,
  MapPin,
  ExternalLink,
  AlertCircle
} from "lucide-react";

interface UserReclamation {
  id: string;
  reference_interne: string;
  statut: string;
  mode_envoi: string | null;
  date_envoi: string | null;
  email_destinataire: string | null;
  montant_degrevement: number | null;
  created_at: string;
  dossier: {
    id: string;
    address: string;
    city: string;
    postal_code: string;
    current_tax_amount: number;
  } | null;
}

interface DossierEnAttente {
  id: string;
  address: string;
  city: string;
  postal_code: string;
  current_tax_amount: number;
  status: string;
  created_at: string;
  mandate_signed_at: string | null;
  estimated_tax: number | null;
}

const statusConfig: Record<string, { 
  label: string; 
  variant: "default" | "secondary" | "destructive" | "outline";
  icon: typeof Clock;
  color: string;
  description: string;
}> = {
  en_preparation: { 
    label: "En préparation", 
    variant: "outline", 
    icon: Clock,
    color: "text-orange-500",
    description: "Votre mandat est signé. Notre équipe prépare votre dossier de réclamation."
  },
  genere: { 
    label: "Générée", 
    variant: "secondary", 
    icon: FileText,
    color: "text-muted-foreground",
    description: "Votre réclamation a été générée et est en attente d'envoi"
  },
  envoye: { 
    label: "Envoyée", 
    variant: "default", 
    icon: Send,
    color: "text-blue-500",
    description: "Votre réclamation a été envoyée au centre des impôts"
  },
  accuse_reception: { 
    label: "Accusé de réception", 
    variant: "default", 
    icon: Mail,
    color: "text-blue-600",
    description: "Le centre des impôts a accusé réception de votre réclamation"
  },
  en_cours: { 
    label: "En cours d'examen", 
    variant: "outline", 
    icon: Clock,
    color: "text-orange-500",
    description: "Votre réclamation est en cours d'examen par les services fiscaux"
  },
  accepte: { 
    label: "Acceptée", 
    variant: "default", 
    icon: CheckCircle,
    color: "text-green-500",
    description: "Félicitations ! Votre réclamation a été acceptée"
  },
  rejete: { 
    label: "Rejetée", 
    variant: "destructive", 
    icon: XCircle,
    color: "text-red-500",
    description: "Votre réclamation a été rejetée. Vous pouvez contester cette décision"
  },
  partiel: { 
    label: "Partiellement acceptée", 
    variant: "outline", 
    icon: AlertCircle,
    color: "text-yellow-500",
    description: "Votre réclamation a été partiellement acceptée"
  },
};

export default function MesReclamations() {
  const navigate = useNavigate();
  const [reclamations, setReclamations] = useState<UserReclamation[]>([]);
  const [dossiersEnAttente, setDossiersEnAttente] = useState<DossierEnAttente[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  const checkAuthAndLoadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setIsAuthenticated(false);
        toast.error("Vous devez être connecté");
        navigate("/auth");
        return;
      }

      setIsAuthenticated(true);
      loadReclamations(user.id);
    } catch (error) {
      console.error("Error checking auth:", error);
      setIsAuthenticated(false);
      navigate("/auth");
    }
  };

  const loadReclamations = async (userId: string) => {
    setLoading(true);
    try {
      // Get user's dossiers first
      const { data: dossiers, error: dossiersError } = await supabase
        .from("dossiers_taxe_fonciere")
        .select("id")
        .eq("user_id", userId);

      if (dossiersError) throw dossiersError;

      if (!dossiers || dossiers.length === 0) {
        setReclamations([]);
        setDossiersEnAttente([]);
        setLoading(false);
        return;
      }

      const dossierIds = dossiers.map(d => d.id);

      // Get reclamations for user's dossiers
      const { data: reclamationsData, error: reclamationsError } = await supabase
        .from("reclamations")
        .select(`
          id,
          reference_interne,
          statut,
          mode_envoi,
          date_envoi,
          email_destinataire,
          montant_degrevement,
          created_at,
          dossier:dossiers_taxe_fonciere(id, address, city, postal_code, current_tax_amount)
        `)
        .in("dossier_id", dossierIds)
        .order("created_at", { ascending: false });

      if (reclamationsError) throw reclamationsError;
      
      setReclamations(reclamationsData || []);

      // Get dossier IDs that already have reclamations
      const dossierIdsWithReclamation = new Set(
        (reclamationsData || [])
          .filter(r => r.dossier?.id)
          .map(r => r.dossier!.id)
      );

      // Get dossiers with mandate_signed status but no reclamation yet
      const { data: dossiersSignes, error: dossiersSignesError } = await supabase
        .from("dossiers_taxe_fonciere")
        .select(`
          id, address, city, postal_code, current_tax_amount, status, created_at,
          annexe_surfaces,
          owner_details(mandate_signed_at)
        `)
        .eq("user_id", userId)
        .eq("status", "mandate_signed");

      if (dossiersSignesError) throw dossiersSignesError;

      // Filter out dossiers that already have a reclamation
      const dossiersEnAttenteData = (dossiersSignes || [])
        .filter(d => !dossierIdsWithReclamation.has(d.id))
        .map(d => {
          // Extract estimated tax from rvl_result
          const annexeSurfaces = d.annexe_surfaces as any;
          const rvlResult = annexeSurfaces?.rvl_result;
          const estimatedTax = rvlResult?.taxe_fonciere_estimee || null;
          
          return {
            id: d.id,
            address: d.address,
            city: d.city,
            postal_code: d.postal_code,
            current_tax_amount: d.current_tax_amount,
            status: d.status,
            created_at: d.created_at,
            mandate_signed_at: Array.isArray(d.owner_details) 
              ? d.owner_details[0]?.mandate_signed_at 
              : d.owner_details?.mandate_signed_at || null,
            estimated_tax: estimatedTax
          };
        });

      setDossiersEnAttente(dossiersEnAttenteData);
    } catch (error: any) {
      console.error("Error loading reclamations:", error);
      toast.error("Erreur lors du chargement des réclamations");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const getStatusInfo = (statut: string) => {
    return statusConfig[statut] || statusConfig.genere;
  };

  if (isAuthenticated === null || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Chargement de vos réclamations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Mes Réclamations</h1>
                <p className="text-muted-foreground">Suivez l'avancement de vos demandes de dégrèvement</p>
              </div>
            </div>
            <Button onClick={checkAuthAndLoadData} variant="outline" disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              Actualiser
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {reclamations.length === 0 && dossiersEnAttente.length === 0 ? (
          <Card className="max-w-lg mx-auto">
            <CardContent className="pt-6 text-center">
              <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <h2 className="text-xl font-semibold mb-2">Aucune réclamation</h2>
              <p className="text-muted-foreground mb-4">
                Vous n'avez pas encore de réclamation en cours. Commencez par analyser votre taxe foncière.
              </p>
              <Button onClick={() => navigate("/taxe-fonciere")}>
                Analyser ma taxe foncière
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Summary */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="pt-4">
                  <div className="text-sm text-muted-foreground">Total</div>
                  <div className="text-2xl font-bold">{reclamations.length + dossiersEnAttente.length}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <Clock className="h-3 w-3" /> En attente
                  </div>
                  <div className="text-2xl font-bold text-orange-500">
                    {reclamations.filter(r => ["genere", "envoye", "accuse_reception", "en_cours"].includes(r.statut)).length + dossiersEnAttente.length}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <CheckCircle className="h-3 w-3" /> Acceptées
                  </div>
                  <div className="text-2xl font-bold text-green-500">
                    {reclamations.filter(r => r.statut === "accepte" || r.statut === "partiel").length}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="text-sm text-muted-foreground flex items-center gap-1">
                    <Euro className="h-3 w-3" /> Économies
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(reclamations.reduce((sum, r) => sum + (r.montant_degrevement || 0), 0))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Dossiers en attente de réclamation */}
            {dossiersEnAttente.length > 0 && (
              <div className="space-y-4 mb-6">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Clock className="h-5 w-5 text-orange-500" />
                  Dossiers en cours de préparation
                </h2>
                <p className="text-sm text-muted-foreground">
                  Votre mandat est signé. Notre équipe prépare votre dossier de réclamation.
                </p>
                {dossiersEnAttente.map((dossier) => {
                  const statusInfo = statusConfig.en_preparation;
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <Card key={dossier.id} className="overflow-hidden">
                      <div className="h-1 bg-orange-500" />
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-lg flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              {dossier.address || "Adresse inconnue"}
                            </CardTitle>
                            <CardDescription>
                              {dossier.postal_code} {dossier.city}
                            </CardDescription>
                          </div>
                          <Badge variant={statusInfo.variant} className="flex items-center gap-1">
                            <StatusIcon className={`h-3 w-3 ${statusInfo.color}`} />
                            {statusInfo.label}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className={`p-3 rounded-lg bg-muted/50 border-l-4 border-orange-500`}>
                          <p className="text-sm">{statusInfo.description}</p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <div className="text-muted-foreground flex items-center gap-1">
                              <Calendar className="h-3 w-3" /> Mandat signé le
                            </div>
                            <div className="font-medium">{formatDate(dossier.mandate_signed_at)}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Taxe contestée</div>
                            <div className="font-medium">
                              {dossier.current_tax_amount 
                                ? formatCurrency(dossier.current_tax_amount) 
                                : "-"}
                            </div>
                          </div>
                          <div>
                            <div className="text-muted-foreground flex items-center gap-1">
                              <Euro className="h-3 w-3" /> Économie estimée
                            </div>
                            <div className="font-medium text-green-600">
                              {dossier.estimated_tax && dossier.current_tax_amount
                                ? formatCurrency(dossier.current_tax_amount - dossier.estimated_tax)
                                : "-"}
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate(`/suivi/${dossier.id}`)}
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Voir le suivi du dossier
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}

            {/* Reclamations List */}
            {reclamations.length > 0 && (
              <div className="space-y-4">
                {reclamations.length > 0 && dossiersEnAttente.length > 0 && (
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Réclamations
                  </h2>
                )}
              {reclamations.map((reclamation) => {
                const statusInfo = getStatusInfo(reclamation.statut);
                const StatusIcon = statusInfo.icon;
                
                return (
                  <Card key={reclamation.id} className="overflow-hidden">
                    <div className={`h-1 ${
                      reclamation.statut === "accepte" ? "bg-green-500" :
                      reclamation.statut === "rejete" ? "bg-red-500" :
                      reclamation.statut === "partiel" ? "bg-yellow-500" :
                      "bg-blue-500"
                    }`} />
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            {reclamation.dossier?.address || "Adresse inconnue"}
                          </CardTitle>
                          <CardDescription>
                            {reclamation.dossier?.postal_code} {reclamation.dossier?.city}
                          </CardDescription>
                        </div>
                        <Badge variant={statusInfo.variant} className="flex items-center gap-1">
                          <StatusIcon className={`h-3 w-3 ${statusInfo.color}`} />
                          {statusInfo.label}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Status explanation */}
                      <div className={`p-3 rounded-lg bg-muted/50 border-l-4 ${
                        reclamation.statut === "accepte" ? "border-green-500" :
                        reclamation.statut === "rejete" ? "border-red-500" :
                        reclamation.statut === "partiel" ? "border-yellow-500" :
                        "border-blue-500"
                      }`}>
                        <p className="text-sm">{statusInfo.description}</p>
                      </div>

                      {/* Details grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Référence</div>
                          <div className="font-mono font-medium">{reclamation.reference_interne}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground flex items-center gap-1">
                            <Calendar className="h-3 w-3" /> Date d'envoi
                          </div>
                          <div className="font-medium">{formatDate(reclamation.date_envoi)}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Taxe contestée</div>
                          <div className="font-medium">
                            {reclamation.dossier?.current_tax_amount 
                              ? formatCurrency(reclamation.dossier.current_tax_amount) 
                              : "-"}
                          </div>
                        </div>
                        <div>
                          <div className="text-muted-foreground flex items-center gap-1">
                            <Euro className="h-3 w-3" /> Dégrèvement obtenu
                          </div>
                          <div className={`font-medium ${reclamation.montant_degrevement ? "text-green-600" : ""}`}>
                            {reclamation.montant_degrevement 
                              ? formatCurrency(reclamation.montant_degrevement) 
                              : "En attente"}
                          </div>
                        </div>
                      </div>

                      {/* Destinataire info */}
                      {reclamation.email_destinataire && (
                        <div className="text-sm text-muted-foreground flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Envoyée à : {reclamation.email_destinataire}
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2 pt-2">
                        {reclamation.dossier?.id && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => navigate(`/suivi/${reclamation.dossier!.id}`)}
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Voir le dossier complet
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
