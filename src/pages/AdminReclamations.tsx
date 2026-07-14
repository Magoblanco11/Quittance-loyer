import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  Send, 
  FileText, 
  RefreshCw, 
  Filter,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Euro,
  Users,
  Mail,
  Shield
} from "lucide-react";
import { generateMandate, generateReclamation, sendReclamation } from "@/lib/reclamationService";

interface ReclamationWithDossier {
  id: string;
  reference_interne: string;
  statut: string;
  mode_envoi: string | null;
  date_envoi: string | null;
  email_destinataire: string | null;
  montant_degrevement: number | null;
  commission_calculee: number | null;
  commission_payee: boolean | null;
  created_at: string;
  dossier: {
    id: string;
    email: string;
    address: string;
    city: string;
    postal_code: string;
    current_tax_amount: number;
  } | null;
}

interface DossierReadyForReclamation {
  id: string;
  email: string;
  address: string;
  city: string;
  postal_code: string;
  current_tax_amount: number;
  status: string | null;
  created_at: string;
}

interface Stats {
  total: number;
  enAttente: number;
  envoyees: number;
  acceptees: number;
  rejetees: number;
  montantTotal: number;
  commissionTotale: number;
}

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  genere: { label: "Généré", variant: "secondary" },
  envoye: { label: "Envoyé", variant: "default" },
  accuse_reception: { label: "Accusé réception", variant: "default" },
  en_cours: { label: "En cours", variant: "outline" },
  accepte: { label: "Accepté", variant: "default" },
  rejete: { label: "Rejeté", variant: "destructive" },
  partiel: { label: "Partiel", variant: "outline" },
};

export default function AdminReclamations() {
  const navigate = useNavigate();
  const [reclamations, setReclamations] = useState<ReclamationWithDossier[]>([]);
  const [dossiersReady, setDossiersReady] = useState<DossierReadyForReclamation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [stats, setStats] = useState<Stats>({
    total: 0,
    enAttente: 0,
    envoyees: 0,
    acceptees: 0,
    rejetees: 0,
    montantTotal: 0,
    commissionTotale: 0,
  });
  
  // Filters
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchFilter, setSearchFilter] = useState("");
  const [departementFilter, setDepartementFilter] = useState<string>("all");
  
  // Selection
  const [selectedReclamations, setSelectedReclamations] = useState<Set<string>>(new Set());
  const [selectedDossiers, setSelectedDossiers] = useState<Set<string>>(new Set());
  
  // Processing state
  const [processing, setProcessing] = useState(false);
  
  // Tab state
  const [activeTab, setActiveTab] = useState<"reclamations" | "ready">("reclamations");

  // Check admin access on mount
  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        setIsAdmin(false);
        toast.error("Vous devez être connecté");
        navigate("/auth");
        return;
      }

      // Check if user has admin role using has_role function
      const { data: hasAdminRole, error } = await supabase.rpc('has_role', {
        _user_id: user.id,
        _role: 'admin'
      });

      if (error) {
        console.error("Error checking admin role:", error);
        setIsAdmin(false);
        return;
      }

      if (!hasAdminRole) {
        setIsAdmin(false);
        toast.error("Accès non autorisé - Rôle admin requis");
        navigate("/");
        return;
      }

      setIsAdmin(true);
      loadData();
    } catch (error) {
      console.error("Error checking access:", error);
      setIsAdmin(false);
      navigate("/");
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // Load existing reclamations with dossier info
      const { data: reclamationsData, error: reclamationsError } = await supabase
        .from("reclamations")
        .select(`
          *,
          dossier:dossiers_taxe_fonciere(id, email, address, city, postal_code, current_tax_amount)
        `)
        .order("created_at", { ascending: false });

      if (reclamationsError) throw reclamationsError;
      
      setReclamations(reclamationsData || []);
      
      // Calculate stats with null checks
      const validReclamations = reclamationsData || [];
      const total = validReclamations.length;
      const enAttente = validReclamations.filter(r => r.statut === "genere").length;
      const envoyees = validReclamations.filter(r => ["envoye", "accuse_reception", "en_cours"].includes(r.statut || "")).length;
      const acceptees = validReclamations.filter(r => r.statut === "accepte").length;
      const rejetees = validReclamations.filter(r => r.statut === "rejete").length;
      const montantTotal = validReclamations.reduce((sum, r) => sum + (r.montant_degrevement || 0), 0);
      const commissionTotale = validReclamations.reduce((sum, r) => sum + (r.commission_calculee || 0), 0);
      
      setStats({ total, enAttente, envoyees, acceptees, rejetees, montantTotal, commissionTotale });
      
      // Load dossiers ready for reclamation (status = contestation_accepted, no reclamation yet)
      const { data: dossiersData, error: dossiersError } = await supabase
        .from("dossiers_taxe_fonciere")
        .select("id, email, address, city, postal_code, current_tax_amount, status, created_at")
        .eq("status", "contestation_accepted")
        .order("created_at", { ascending: false });

      if (dossiersError) throw dossiersError;
      
      // Filter out dossiers that already have a reclamation
      const existingDossierIds = new Set(
        validReclamations
          .map(r => r.dossier?.id)
          .filter((id): id is string => Boolean(id))
      );
      const readyDossiers = (dossiersData || []).filter(d => !existingDossierIds.has(d.id));
      
      setDossiersReady(readyDossiers);
      
    } catch (error: any) {
      console.error("Error loading data:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  const filteredReclamations = reclamations.filter(r => {
    if (statusFilter !== "all" && r.statut !== statusFilter) return false;
    if (departementFilter !== "all") {
      const dept = r.dossier?.postal_code?.substring(0, 2);
      if (dept !== departementFilter) return false;
    }
    if (searchFilter) {
      const search = searchFilter.toLowerCase();
      const matchEmail = r.dossier?.email?.toLowerCase().includes(search);
      const matchAddress = r.dossier?.address?.toLowerCase().includes(search);
      const matchCity = r.dossier?.city?.toLowerCase().includes(search);
      const matchRef = r.reference_interne?.toLowerCase().includes(search);
      if (!matchEmail && !matchAddress && !matchCity && !matchRef) return false;
    }
    return true;
  });

  const handleSelectAllReclamations = (checked: boolean) => {
    if (checked) {
      setSelectedReclamations(new Set(filteredReclamations.map(r => r.id)));
    } else {
      setSelectedReclamations(new Set());
    }
  };

  const handleSelectReclamation = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedReclamations);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedReclamations(newSelected);
  };

  const handleSelectAllDossiers = (checked: boolean) => {
    if (checked) {
      setSelectedDossiers(new Set(dossiersReady.map(d => d.id)));
    } else {
      setSelectedDossiers(new Set());
    }
  };

  const handleSelectDossier = (id: string, checked: boolean) => {
    const newSelected = new Set(selectedDossiers);
    if (checked) {
      newSelected.add(id);
    } else {
      newSelected.delete(id);
    }
    setSelectedDossiers(newSelected);
  };

  const handleGenerateAll = async () => {
    if (selectedDossiers.size === 0) {
      toast.error("Sélectionnez au moins un dossier");
      return;
    }
    
    setProcessing(true);
    let success = 0;
    let errors = 0;
    
    for (const dossierId of selectedDossiers) {
      try {
        // Fetch the complete dossier data
        const { data: dossierData, error: dossierError } = await supabase
          .from("dossiers_taxe_fonciere")
          .select("*")
          .eq("id", dossierId)
          .single();

        if (dossierError || !dossierData) {
          console.error("Error fetching dossier:", dossierError);
          errors++;
          continue;
        }

        // Fetch owner details from owner_details table
        const { data: ownerDetails, error: ownerError } = await supabase
          .from("owner_details")
          .select("*")
          .eq("dossier_id", dossierId)
          .maybeSingle();

        if (ownerError) {
          console.error("Error fetching owner details:", ownerError);
        }

        // Build owner info from available data
        const ownerInfo = {
          civilite: ownerDetails?.civilite === 'M' ? 'M.' : ownerDetails?.civilite === 'Mme' ? 'Mme' : 'M./Mme',
          nom: dossierData.email?.split('@')[0] || 'Propriétaire', // Fallback to email prefix
          prenom: '',
          adresse: ownerDetails?.adresse_fiscale || dossierData.address || '',
          code_postal: dossierData.postal_code || '',
          ville: dossierData.city || '',
          email: dossierData.email || '',
          telephone: ownerDetails?.telephone || undefined
        };

        // Build property info from dossier data
        const propertyInfo = {
          adresse: dossierData.address || '',
          references_cadastrales: (dossierData as any).parcelle_cadastrale || (dossierData as any).cadastral_reference || '',
          annee_imposition: new Date().getFullYear()
        };

        // Generate mandate with real data
        const mandateResult = await generateMandate({
          dossierId,
          ownerInfo,
          propertyInfo
        });
        
        if (!mandateResult.success) {
          console.error("Mandate generation failed:", mandateResult.error);
          errors++;
          continue;
        }
        
        // Generate reclamation
        const reclamationResult = await generateReclamation(dossierId);
        
        if (reclamationResult.success) {
          success++;
        } else {
          console.error("Reclamation generation failed:", reclamationResult.error);
          errors++;
        }
      } catch (error) {
        console.error("Error processing dossier:", error);
        errors++;
      }
    }
    
    setProcessing(false);
    toast.success(`${success} réclamations générées, ${errors} erreurs`);
    setSelectedDossiers(new Set());
    loadData();
  };

  const handleSendSelected = async () => {
    const toSend = filteredReclamations.filter(r => 
      selectedReclamations.has(r.id) && r.statut === "genere"
    );
    
    if (toSend.length === 0) {
      toast.error("Aucune réclamation à envoyer (statut 'généré' requis)");
      return;
    }
    
    setProcessing(true);
    let success = 0;
    let errors = 0;
    
    for (const reclamation of toSend) {
      if (!reclamation.dossier?.id) continue;
      
      try {
        const result = await sendReclamation(reclamation.dossier.id);
        if (result.success) {
          success++;
        } else {
          errors++;
        }
      } catch (error) {
        errors++;
      }
    }
    
    setProcessing(false);
    toast.success(`${success} réclamations envoyées, ${errors} erreurs`);
    setSelectedReclamations(new Set());
    loadData();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(amount);
  };

  const formatDate = (date: string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("fr-FR");
  };

  // Get unique departments for filter
  const departments = [...new Set(
    reclamations
      .map(r => r.dossier?.postal_code?.substring(0, 2))
      .filter((dept): dept is string => Boolean(dept))
  )].sort();

  // Show loading or unauthorized state
  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">Vérification des droits d'accès...</p>
        </div>
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <Shield className="h-12 w-12 mx-auto mb-4 text-destructive" />
            <h2 className="text-xl font-bold mb-2">Accès non autorisé</h2>
            <p className="text-muted-foreground mb-4">
              Vous devez avoir le rôle administrateur pour accéder à cette page.
            </p>
            <Button onClick={() => navigate("/")}>Retour à l'accueil</Button>
          </CardContent>
        </Card>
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
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Shield className="h-6 w-6 text-primary" />
                  Administration des Réclamations
                </h1>
                <p className="text-muted-foreground">Gestion et envoi en masse</p>
              </div>
            </div>
            <Button onClick={loadData} variant="outline" disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              Actualiser
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">Total</span>
              </div>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-yellow-500" />
                <span className="text-sm text-muted-foreground">En attente</span>
              </div>
              <p className="text-2xl font-bold text-yellow-600">{stats.enAttente}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <Send className="h-4 w-4 text-blue-500" />
                <span className="text-sm text-muted-foreground">Envoyées</span>
              </div>
              <p className="text-2xl font-bold text-blue-600">{stats.envoyees}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm text-muted-foreground">Acceptées</span>
              </div>
              <p className="text-2xl font-bold text-green-600">{stats.acceptees}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm text-muted-foreground">Rejetées</span>
              </div>
              <p className="text-2xl font-bold text-red-600">{stats.rejetees}</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <Euro className="h-4 w-4 text-green-500" />
                <span className="text-sm text-muted-foreground">Dégrevé</span>
              </div>
              <p className="text-xl font-bold text-green-600">{formatCurrency(stats.montantTotal)}</p>
            </CardContent>
          </Card>
          
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <span className="text-sm text-muted-foreground">Commission</span>
              </div>
              <p className="text-xl font-bold text-primary">{formatCurrency(stats.commissionTotale)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <Button
            variant={activeTab === "reclamations" ? "default" : "outline"}
            onClick={() => setActiveTab("reclamations")}
          >
            <FileText className="h-4 w-4 mr-2" />
            Réclamations ({reclamations.length})
          </Button>
          <Button
            variant={activeTab === "ready" ? "default" : "outline"}
            onClick={() => setActiveTab("ready")}
          >
            <Mail className="h-4 w-4 mr-2" />
            Dossiers prêts ({dossiersReady.length})
          </Button>
        </div>

        {activeTab === "reclamations" && (
          <>
            {/* Filters */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Filter className="h-4 w-4" />
                  Filtres
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-4">
                  <div className="w-full md:w-64">
                    <Input
                      placeholder="Rechercher (email, adresse, ref...)"
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                    />
                  </div>
                  
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Statut" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les statuts</SelectItem>
                      {Object.entries(statusLabels).map(([key, { label }]) => (
                        <SelectItem key={key} value={key}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={departementFilter} onValueChange={setDepartementFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Département" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      {departments.map(dept => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {selectedReclamations.size} sélectionnée(s)
              </span>
              <Button
                onClick={handleSendSelected}
                disabled={selectedReclamations.size === 0 || processing}
              >
                <Send className="h-4 w-4 mr-2" />
                {processing ? "Envoi en cours..." : "Envoyer les sélectionnées"}
              </Button>
            </div>

            {/* Reclamations Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedReclamations.size === filteredReclamations.length && filteredReclamations.length > 0}
                          onCheckedChange={handleSelectAllReclamations}
                        />
                      </TableHead>
                      <TableHead>Référence</TableHead>
                      <TableHead>Propriétaire</TableHead>
                      <TableHead>Adresse</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date envoi</TableHead>
                      <TableHead className="text-right">Montant</TableHead>
                      <TableHead className="text-right">Commission</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReclamations.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                          Aucune réclamation trouvée
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredReclamations.map((reclamation) => (
                        <TableRow key={reclamation.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedReclamations.has(reclamation.id)}
                              onCheckedChange={(checked) => handleSelectReclamation(reclamation.id, !!checked)}
                            />
                          </TableCell>
                          <TableCell className="font-mono text-sm">
                            {reclamation.reference_interne}
                          </TableCell>
                          <TableCell>{reclamation.dossier?.email || "-"}</TableCell>
                          <TableCell className="max-w-[200px] truncate">
                            {reclamation.dossier ? `${reclamation.dossier.address}, ${reclamation.dossier.city}` : "-"}
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusLabels[reclamation.statut || "genere"]?.variant || "secondary"}>
                              {statusLabels[reclamation.statut || "genere"]?.label || reclamation.statut}
                            </Badge>
                          </TableCell>
                          <TableCell>{formatDate(reclamation.date_envoi)}</TableCell>
                          <TableCell className="text-right">
                            {reclamation.montant_degrevement ? formatCurrency(reclamation.montant_degrevement) : "-"}
                          </TableCell>
                          <TableCell className="text-right">
                            {reclamation.commission_calculee ? formatCurrency(reclamation.commission_calculee) : "-"}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}

        {activeTab === "ready" && (
          <>
            {/* Actions for ready dossiers */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {selectedDossiers.size} dossier(s) sélectionné(s)
              </span>
              <Button
                onClick={handleGenerateAll}
                disabled={selectedDossiers.size === 0 || processing}
              >
                <FileText className="h-4 w-4 mr-2" />
                {processing ? "Génération en cours..." : "Générer les réclamations"}
              </Button>
            </div>

            {/* Ready Dossiers Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">
                        <Checkbox
                          checked={selectedDossiers.size === dossiersReady.length && dossiersReady.length > 0}
                          onCheckedChange={handleSelectAllDossiers}
                        />
                      </TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Adresse</TableHead>
                      <TableHead>Code postal</TableHead>
                      <TableHead>Ville</TableHead>
                      <TableHead className="text-right">Taxe actuelle</TableHead>
                      <TableHead>Date création</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dossiersReady.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                          Aucun dossier prêt pour réclamation
                        </TableCell>
                      </TableRow>
                    ) : (
                      dossiersReady.map((dossier) => (
                        <TableRow key={dossier.id}>
                          <TableCell>
                            <Checkbox
                              checked={selectedDossiers.has(dossier.id)}
                              onCheckedChange={(checked) => handleSelectDossier(dossier.id, !!checked)}
                            />
                          </TableCell>
                          <TableCell>{dossier.email}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{dossier.address}</TableCell>
                          <TableCell>{dossier.postal_code}</TableCell>
                          <TableCell>{dossier.city}</TableCell>
                          <TableCell className="text-right">{formatCurrency(dossier.current_tax_amount)}</TableCell>
                          <TableCell>{formatDate(dossier.created_at)}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
