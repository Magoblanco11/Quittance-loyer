import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import {
  Loader2,
  CheckCircle2,
  Clock,
  FileText,
  Send,
  MessageSquare,
  Home,
  Mail,
  ArrowRight,
  Download,
  Calendar,
  AlertCircle,
  Upload
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { trackPDFDownload } from "@/lib/analyticsService";

interface TimelineStep {
  id: string;
  title: string;
  description: string;
  status: 'completed' | 'current' | 'pending';
  date?: string;
  estimatedDays?: string;
}

export default function Suivi() {
  const { dossierId } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [dossier, setDossier] = useState<any>(null);
  const [reclamationPackage, setReclamationPackage] = useState<any>(null);
  const [downloading, setDownloading] = useState(false);
  const [uploadingDocs, setUploadingDocs] = useState(false);
  const [docsUploaded, setDocsUploaded] = useState(false);

  const [taxResponse, setTaxResponse] = useState<any>(null);
  const [reclamation, setReclamation] = useState<any>(null);

  const DOC_LABELS: Record<string, string> = {
    dpe: 'DPE (Diagnostic de Performance Énergétique)',
    tax_notice: 'Avis de Taxe Foncière',
    photos: 'Photos du bien (minimum 4 photos)',
    identity: "Pièce d'identité",
    title_deed: 'Acte de propriété',
    renovation_invoices: 'Factures des travaux de rénovation',
    rge_certificates: 'Attestations RGE des artisans',
    other: 'Document complémentaire',
  };

  const handleDocumentUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !dossierId || !reclamationPackage?.id) return;
    setUploadingDocs(true);
    try {
      for (const file of Array.from(files)) {
        const path = `${dossierId}/supplementary/${Date.now()}_${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('property-documents')
          .upload(path, file, { upsert: true });
        if (uploadError) throw uploadError;
      }

      // Mettre à jour le statut du package et du dossier
      await supabase
        .from('reclamation_packages')
        .update({ rejection_status: 'documents_received' })
        .eq('id', reclamationPackage.id);

      await supabase
        .from('dossiers_taxe_fonciere')
        .update({ status: 'mandate_signed' })
        .eq('id', dossierId);

      setDocsUploaded(true);
      toast({ title: "Documents envoyés", description: "Votre équipe MaTaxeFoncière.fr va traiter votre dossier." });
      await loadReclamationPackage();
      await loadDossier();
    } catch (err) {
      console.error('Error uploading documents:', err);
      toast({ variant: "destructive", title: "Erreur", description: "Impossible d'envoyer les documents." });
    } finally {
      setUploadingDocs(false);
    }
  };

  useEffect(() => {
    loadDossier();
    loadReclamationPackage();
    loadTaxResponse();
    loadReclamation();
  }, [dossierId]);

  const loadDossier = async () => {
    try {
      const { data, error } = await supabase
        .from('dossiers_taxe_fonciere')
        .select('id, status, address, postal_code, city, current_tax_amount, annexe_surfaces, updated_at')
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
      console.error('Error loading dossier:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de charger le dossier"
      });
    } finally {
      setLoading(false);
    }
  };

  const loadReclamationPackage = async () => {
    try {
      const { data, error } = await supabase
        .from('reclamation_packages')
        .select('id, pdf_path, missing_documents')
        .eq('dossier_id', dossierId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setReclamationPackage(data);
    } catch (error) {
      console.error('Error loading reclamation package:', error);
    }
  };

  const loadTaxResponse = async () => {
    try {
      const { data, error } = await supabase
        .from('tax_responses')
        .select('received_at, classification, ai_summary, extracted_amount')
        .eq('dossier_id', dossierId)
        .order('received_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      setTaxResponse(data);
    } catch (error) {
      console.error('Error loading tax response:', error);
    }
  };

  const loadReclamation = async () => {
    try {
      const { data } = await supabase
        .from('reclamations')
        .select('id, statut, relance_count, derniere_relance_at, date_envoi, numero_dossier_sip')
        .eq('dossier_id', dossierId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      setReclamation(data);
    } catch (error) {
      console.error('Error loading reclamation:', error);
    }
  };

  const handleDownloadPDF = async () => {
    if (!reclamationPackage?.pdf_path) return;
    
    setDownloading(true);
    try {
      const { data, error } = await supabase.storage
        .from('property-documents')
        .download(reclamationPackage.pdf_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dossier-reclamation-${dossierId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      trackPDFDownload('reclamation_dossier');
      toast({
        title: "Téléchargement réussi",
        description: "Votre dossier a été téléchargé"
      });
    } catch (error) {
      console.error('Error downloading PDF:', error);
      toast({
        variant: "destructive",
        title: "Erreur",
        description: "Impossible de télécharger le dossier"
      });
    } finally {
      setDownloading(false);
    }
  };

  const getTimelineSteps = (): TimelineStep[] => {
    const status = dossier?.status || 'pending';
    
    const steps: TimelineStep[] = [
      {
        id: 'submission',
        title: 'Demande soumise',
        description: 'Votre demande de contestation a été enregistrée',
        status: 'completed',
        date: dossier?.updated_at ? new Date(dossier.updated_at).toLocaleDateString('fr-FR') : undefined
      },
      {
        id: 'preparation',
        title: 'Préparation du dossier',
        description: 'Notre équipe prépare votre dossier de réclamation',
        status: status === 'contestation_accepted' ? 'current' : 
                ['dossier_prepared', 'submitted', 'success', 'rejected'].includes(status) ? 'completed' : 'pending',
        estimatedDays: '2-3 jours ouvrés'
      },
      {
        id: 'submission_fiscal',
        title: 'Dépôt de la réclamation',
        description: 'La réclamation est envoyée à l\'administration fiscale',
        status: ['submitted', 'success', 'rejected'].includes(status) ? 'completed' : 
                status === 'dossier_prepared' ? 'current' : 'pending',
        estimatedDays: '1-2 jours'
      },
      {
        id: 'waiting',
        title: 'Attente de réponse',
        description: 'L\'administration fiscale examine votre dossier',
        status: ['success', 'rejected'].includes(status) ? 'completed' : 
                status === 'submitted' ? 'current' : 'pending',
        estimatedDays: '2-6 mois'
      },
      {
        id: 'decision',
        title: 'Décision finale',
        description: 'Résultat de votre contestation',
        status: ['success', 'rejected'].includes(status) ? 'completed' : 'pending'
      }
    ];

    return steps;
  };

  const getStatusBadge = () => {
    const status = dossier?.status;
    switch (status) {
      case 'contestation_accepted':
        return <Badge className="bg-blue-500">En cours de traitement</Badge>;
      case 'dossier_prepared':
        return <Badge className="bg-amber-500">Dossier préparé</Badge>;
      case 'submitted':
        return <Badge className="bg-purple-500">Réclamation déposée</Badge>;
      case 'success':
        return <Badge className="bg-green-500">Réclamation acceptée</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Réclamation refusée</Badge>;
      default:
        return <Badge variant="secondary">En attente</Badge>;
    }
  };

  const getProgressValue = () => {
    const status = dossier?.status;
    switch (status) {
      case 'contestation_accepted': return 20;
      case 'dossier_prepared': return 40;
      case 'submitted': return 60;
      case 'success':
      case 'rejected': return 100;
      default: return 10;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!dossier) {
    return (
      <div className="min-h-screen bg-background pt-16">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">Dossier non trouvé</p>
            </CardContent>
          </Card>
        </main>
        <Footer />
      </div>
    );
  }

  const timelineSteps = getTimelineSteps();
  const rvlResult = dossier.annexe_surfaces?.rvl_result;
  const currentTax = dossier.current_tax_amount;
  const estimatedTax = rvlResult?.taxe_fonciere_estimee || 0;
  const potentialSavings = currentTax - estimatedTax;

  return (
    <div className="min-h-screen bg-background pt-16">
      <Header />
      
      <main className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto space-y-8">
          
          {/* Success message */}
          <Card className="shadow-elegant border-2 border-green-500/30 bg-green-50/50 dark:bg-green-950/10">
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                  <CheckCircle2 className="w-8 h-8 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-green-700 dark:text-green-400">
                    Demande enregistrée avec succès !
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Référence : <span className="font-mono">{dossierId?.slice(0, 8).toUpperCase()}</span>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Progress bar */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Progression du dossier</span>
                <span className="text-sm text-muted-foreground">{getProgressValue()}%</span>
              </div>
              <Progress value={getProgressValue()} className="h-2" />
            </CardContent>
          </Card>

          {/* Download dossier */}
          {reclamationPackage?.pdf_path && (
            <Card className="border-primary/30 bg-primary/5">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-8 h-8 text-primary" />
                    <div>
                      <h3 className="font-semibold">Votre dossier de réclamation</h3>
                      <p className="text-sm text-muted-foreground">PDF prêt à télécharger</p>
                    </div>
                  </div>
                  <Button onClick={handleDownloadPDF} disabled={downloading}>
                    {downloading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Download className="w-4 h-4 mr-2" />}
                    Télécharger
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Documents manquants */}
          {reclamationPackage?.rejection_status === 'pending_documents' && !docsUploaded && (
            <Card className="shadow-elegant border-2 border-orange-400/50 bg-orange-50/50 dark:bg-orange-950/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
                  <AlertCircle className="w-5 h-5" />
                  Documents requis pour votre dossier
                </CardTitle>
                <CardDescription>
                  Notre équipe a besoin des pièces suivantes pour finaliser votre réclamation.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {reclamationPackage.missing_documents?.length > 0 && (
                  <ul className="space-y-1 text-sm">
                    {(reclamationPackage.missing_documents as string[]).map((doc) => (
                      <li key={doc} className="flex items-center gap-2 text-orange-800 dark:text-orange-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 shrink-0" />
                        {DOC_LABELS[doc] || doc}
                      </li>
                    ))}
                  </ul>
                )}
                <div>
                  <label
                    htmlFor="doc-upload"
                    className="flex items-center gap-2 cursor-pointer inline-flex h-9 rounded-md px-4 py-2 text-sm font-medium bg-orange-600 text-white hover:bg-orange-700 transition-colors"
                  >
                    {uploadingDocs
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Upload className="w-4 h-4" />}
                    {uploadingDocs ? 'Envoi en cours…' : 'Envoyer les documents'}
                  </label>
                  <input
                    id="doc-upload"
                    type="file"
                    multiple
                    className="sr-only"
                    disabled={uploadingDocs}
                    onChange={(e) => handleDocumentUpload(e.target.files)}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    PDF, JPG, PNG acceptés. Vous pouvez sélectionner plusieurs fichiers à la fois.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Property info */}
          <Card className="shadow-elegant">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Home className="w-5 h-5" />
                  Votre bien
                </CardTitle>
                {getStatusBadge()}
              </div>
              <CardDescription>
                {dossier.address}, {dossier.postal_code} {dossier.city}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Taxe actuelle</p>
                  <p className="text-xl font-bold">{currentTax?.toFixed(2)} €</p>
                </div>
                <div className="text-center p-4 bg-primary/10 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Taxe estimée</p>
                  <p className="text-xl font-bold text-primary">{estimatedTax?.toFixed(2)} €</p>
                </div>
                <div className="text-center p-4 bg-orange-100 dark:bg-orange-950/30 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Économie potentielle</p>
                  <p className="text-xl font-bold text-orange-600 dark:text-orange-400">+{potentialSavings?.toFixed(2)} €</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Timeline */}
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Suivi de votre dossier
              </CardTitle>
              <CardDescription>
                Étapes de traitement de votre demande de contestation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {timelineSteps.map((step, index) => (
                  <div key={step.id} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`
                        w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                        ${step.status === 'completed' ? 'bg-green-100 dark:bg-green-900/30' : 
                          step.status === 'current' ? 'bg-primary/20' : 'bg-muted'}
                      `}>
                        {step.status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                        ) : step.status === 'current' ? (
                          <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
                        ) : (
                          <div className="w-3 h-3 rounded-full bg-muted-foreground/30" />
                        )}
                      </div>
                      {index < timelineSteps.length - 1 && (
                        <div className={`w-0.5 h-16 ${
                          step.status === 'completed' ? 'bg-green-300 dark:bg-green-700' : 'bg-muted'
                        }`} />
                      )}
                    </div>
                    <div className="pb-8">
                      <h3 className={`font-semibold ${step.status === 'pending' ? 'text-muted-foreground' : ''}`}>
                        {step.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                      {step.date && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {step.date}
                        </p>
                      )}
                      {step.estimatedDays && step.status !== 'completed' && (
                        <p className="text-xs text-primary mt-1">⏱ Délai estimé : {step.estimatedDays}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Relances aux impôts */}
          {reclamation && (reclamation.relance_count ?? 0) > 0 && (
            <Card className="shadow-elegant border-blue-200/60 bg-blue-50/40 dark:bg-blue-950/10">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-700 dark:text-blue-400">
                  <Send className="w-5 h-5" />
                  Relances aux impôts
                </CardTitle>
                <CardDescription>
                  Suivi des relances envoyées au Service des Impôts des Particuliers
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-blue-100/60 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Relances envoyées</p>
                    <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                      {reclamation.relance_count}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-blue-100/60 dark:bg-blue-900/20 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Dernière relance</p>
                    <p className="text-base font-semibold text-blue-700 dark:text-blue-400">
                      {reclamation.derniere_relance_at
                        ? new Date(reclamation.derniere_relance_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
                        : '—'}
                    </p>
                  </div>
                </div>
                {reclamation.numero_dossier_sip && (
                  <p className="text-sm text-muted-foreground">
                    Réf. dossier SIP : <span className="font-mono font-semibold text-foreground">{reclamation.numero_dossier_sip}</span>
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Tax response result */}
          {taxResponse && (
            <Card className={`shadow-elegant border-2 ${
              taxResponse.classification?.startsWith('acceptation') ? 'border-green-500/30 bg-green-50/50 dark:bg-green-950/10' :
              taxResponse.classification === 'rejet' ? 'border-red-500/30 bg-red-50/50 dark:bg-red-950/10' :
              'border-purple-500/30 bg-purple-50/50 dark:bg-purple-950/10'
            }`}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Réponse des impôts
                </CardTitle>
                <CardDescription>
                  Reçue le {new Date(taxResponse.received_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {taxResponse.ai_summary && (
                  <p className="text-sm">{taxResponse.ai_summary}</p>
                )}
                {taxResponse.extracted_amount > 0 && (
                  <div className="text-center p-4 bg-green-100 dark:bg-green-900/30 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">Dégrèvement accordé</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {taxResponse.extracted_amount.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Contact support */}
          <Card className="shadow-elegant">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Besoin d'aide ?
              </CardTitle>
              <CardDescription>
                Notre équipe est là pour répondre à vos questions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="flex items-center gap-2" asChild>
                <a href="mailto:contact@ma-taxe-fonciere.fr">
                   <Mail className="w-4 h-4" />
                   contact@ma-taxe-fonciere.fr
                 </a>
              </Button>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-wrap gap-4 justify-center">
            <Button variant="outline" onClick={() => navigate(`/comparison/${dossierId}`)}>
              <FileText className="w-4 h-4 mr-2" />
              Voir l'analyse détaillée
            </Button>
            <Button onClick={() => navigate('/')}>
              Nouvelle analyse
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
