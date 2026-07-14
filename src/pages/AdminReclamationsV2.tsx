import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  ArrowLeft,
  RefreshCw,
  FileText,
  Clock,
  CheckCircle2,
  Send,
  Loader2,
  Package,
  AlertCircle,
  FileQuestion,
  Search,
  CheckCheck,
  TrendingUp,
  Archive,
  RotateCcw,
  Mail,
  Users
} from 'lucide-react';
import { TaxResponsesTab } from '@/components/admin/TaxResponsesTab';
import { Input } from '@/components/ui/input';
import { ReclamationPackageCard, RelanceInfo } from '@/components/admin/ReclamationPackageCard';
import { EmailPreviewModal, EmailOverrides } from '@/components/admin/EmailPreviewModal';
import { previewReclamationEmail } from '@/lib/reclamationService';

interface CalculDetails {
  vlc_1970?: number;
  rvl_actualisee?: number;
  surface_ponderee?: number;
  coefficient_actualisation?: number;
  coefficient_revalorisation?: number;
  taux_imposition?: {
    commune?: number;
    intercommunalite?: number;
    tsr?: number;
    gemapi?: number;
  };
  base_imposable?: number;
  taxe_fonciere_estimee?: number;
}

interface ReclamationPackage {
  id: string;
  reclamation_id: string | null;
  dossier_id: string;
  dossier_complet_pdf_path: string | null;
  generation_status: string;
  ecart_estime: number | null;
  pourcentage_ecart: number | null;
  taxe_actuelle: number | null;
  taxe_estimee: number | null;
  arguments_principaux: string[] | null;
  nombre_photos: number;
  checklist: {
    calculs_verifies: boolean;
    photos_ok: boolean;
    arguments_valides: boolean;
    destinataire_correct: boolean;
  };
  validated_by: string | null;
  validated_at: string | null;
  ready_to_send: boolean;
  sent_at: string | null;
  created_at: string;
  // Nouvelles propriétés de rejet
  rejection_status: string | null;
  rejection_reason: string | null;
  missing_documents: string[] | null;
  rejected_at: string | null;
  dossier?: {
    address: string;
    city: string;
    postal_code: string;
  };
  owner?: {
    nom: string | null;
    prenom: string | null;
    civilite: string;
  };
  calculDetails?: CalculDetails;
  // Données complètes pour le modal d'aperçu
  dossierComplete?: DossierComplete;
  ownerComplete?: OwnerComplete;
}

interface DossierComplete {
  id: string;
  address: string;
  city: string;
  postal_code: string;
  property_type: string;
  living_area: number | null;
  current_tax_amount: number;
  tax_year: number;
  has_water: boolean;
  has_electricity: boolean;
  has_gas: boolean;
  has_sewer: boolean;
  has_garbage_chute: boolean;
  has_heated_rooms: boolean;
  has_shower: boolean;
  has_sink: boolean;
  has_wc: boolean;
  baignoires: number;
  toilets: number;
  bathrooms: number;
  caractere_architectural: string | null;
  etat_entretien: string | null;
  impression_ensemble: string | null;
  situation_particuliere: string | null;
  dimension_pieces: string | null;
  etat_construction: string | null;
  annexe_surfaces: any;
  dpe_extracted_data: any;
  has_dpe: boolean;
  has_jardin: boolean | null;
}

interface OwnerComplete {
  civilite: string;
  nom: string | null;
  prenom: string | null;
  numero_fiscal: string;
  date_naissance: string;
  statut_propriete: string;
  annee_acquisition: number | null;
  telephone: string | null;
  adresse_fiscale: string | null;
  mandate_signed_at: string | null;
  mandate_status: string | null;
}


interface Stats {
  pendingDocuments: number;
  readyToSend: number;
  sent: number;
  archived: number;
  unresolvedAlerts: number;
  pendingGeneration: number;
  prospectCount: number;
}

interface AdminAlert {
  id: string;
  alert_type: string;
  severity: string;
  context: any;
  resolved: boolean;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
}

interface EmailPreviewData {
  from: string;
  to: string;
  cc: string;
  subject: string;
  htmlBody: string;
  yearsRequested: number[];
  anneeAcquisition: number | null;
  yearsOwned: number;
  attachments: { filename: string; path: string }[];
  centreImpots: {
    nom: string;
    adresse: string;
    departement: string;
  } | null;
  error?: string;
}

const AdminReclamationsV2: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [packages, setPackages] = useState<ReclamationPackage[]>([]);
  const [orphanDossiers, setOrphanDossiers] = useState<any[]>([]);
  const [pendingGenOwners, setPendingGenOwners] = useState<Map<string, any>>(new Map());
  const [prospectDossiers, setProspectDossiers] = useState<any[]>([]);
  const [sendingReminderIds, setSendingReminderIds] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState<Stats>({ pendingDocuments: 0, readyToSend: 0, sent: 0, archived: 0, unresolvedAlerts: 0, pendingGeneration: 0, prospectCount: 0 });
  const [adminAlerts, setAdminAlerts] = useState<AdminAlert[]>([]);
  
  const [generatingIds, setGeneratingIds] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState('ready');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isBatchSending, setIsBatchSending] = useState(false);
  const [batchSendProgress, setBatchSendProgress] = useState({ current: 0, total: 0 });

  // Relances SIP
  const [relancesMap, setRelancesMap] = useState<Map<string, RelanceInfo>>(new Map()); // keyed by dossier_id
  const [isSendingBatchRelances, setIsSendingBatchRelances] = useState(false);
  const [relancesDues, setRelancesDues] = useState(0);

  // Rappels J+3 utilisateurs (mandat non signé)
  const [isSendingBatchReminder2, setIsSendingBatchReminder2] = useState(false);

  // Email preview state
  const [emailPreview, setEmailPreview] = useState<EmailPreviewData | null>(null);
  const [showEmailPreviewModal, setShowEmailPreviewModal] = useState(false);
  const [previewingDossierId, setPreviewingDossierId] = useState<string | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  useEffect(() => {
    checkAdminAndLoad();
  }, []);

  const checkAdminAndLoad = async () => {
    try {
      // Auth et rôle admin vérifiés par AdminRoute
      setIsAdmin(true);
      await loadData();
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadData = async () => {
    try {
      // CORRECTION DU BUG: D'abord charger TOUS les packages existants pour le filtrage
      const { data: allPackagesForFilter, error: allPackagesError } = await supabase
        .from('reclamation_packages')
        .select('dossier_id');
      
      if (allPackagesError) {
        console.error('Error loading all packages for filter:', allPackagesError);
      }
      
      // Créer un Set des dossier_id qui ont déjà un package
      const packagedDossierIds = new Set(
        (allPackagesForFilter || []).map(p => p.dossier_id).filter(Boolean)
      );

      // Charger les dossiers mandate_signed sans package (génération échouée en background)
      const { data: mandateSignedDossiers } = await supabase
        .from('dossiers_taxe_fonciere')
        .select('id, address, city, postal_code, property_type, current_tax_amount, tax_year, updated_at, email, annexe_surfaces')
        .eq('status', 'mandate_signed')
        .order('updated_at', { ascending: false });

      const dossiersWithoutPackage = (mandateSignedDossiers || [])
        .filter(d => !packagedDossierIds.has(d.id));
      setOrphanDossiers(dossiersWithoutPackage);

      // Charger les packages avec jointures LEFT pour éviter d'exclure des packages sans owner
      // Charger TOUS les champs du dossier pour l'aperçu complet
      const { data: packagesData, error: packagesError } = await supabase
        .from('reclamation_packages')
        .select(`
          *,
          dossiers_taxe_fonciere!inner (*)
        `)
        .eq('dossiers_taxe_fonciere.status', 'mandate_signed')
        .order('created_at', { ascending: false });

      if (packagesError) {
        console.error('Error loading packages:', packagesError);
      }

      // Aussi charger les packages pour les dossiers en attente de pièces
      const { data: pendingDocsPackages, error: pendingDocsError } = await supabase
        .from('reclamation_packages')
        .select(`
          *,
          dossiers_taxe_fonciere!inner (*)
        `)
        .eq('rejection_status', 'pending_documents')
        .order('created_at', { ascending: false });

      if (pendingDocsError) {
        console.error('Error loading pending docs packages:', pendingDocsError);
      }

      // Charger les packages archivés
      const { data: archivedPackagesData, error: archivedError } = await supabase
        .from('reclamation_packages')
        .select(`
          *,
          dossiers_taxe_fonciere!inner (*)
        `)
        .eq('generation_status', 'archived')
        .order('created_at', { ascending: false });

      if (archivedError) {
        console.error('Error loading archived packages:', archivedError);
      }

      // Charger les packages pour dossiers déjà envoyés (sent / processing / closed)
      const { data: sentDossierPackages, error: sentDossierError } = await supabase
        .from('reclamation_packages')
        .select(`
          *,
          dossiers_taxe_fonciere!inner (*)
        `)
        .in('dossiers_taxe_fonciere.status', ['sent', 'processing', 'closed'])
        .order('created_at', { ascending: false });

      if (sentDossierError) {
        console.error('Error loading sent-dossier packages:', sentDossierError);
      }

      // Charger les owner_details séparément pour tous les dossiers concernés
      const allDossierIds = [
        ...new Set([
          ...(packagesData || []).map((p: any) => p.dossier_id),
          ...(pendingDocsPackages || []).map((p: any) => p.dossier_id),
          ...(archivedPackagesData || []).map((p: any) => p.dossier_id),
          ...(sentDossierPackages || []).map((p: any) => p.dossier_id),
          ...dossiersWithoutPackage.map((d: any) => d.id)
        ])
      ].filter(Boolean);

      // Charger les owner_details nécessaires pour la génération et l'affichage admin
      const { data: allOwners } = await supabase
        .from('owner_details')
        .select('dossier_id, civilite, nom, prenom, numero_fiscal, date_naissance, statut_propriete, annee_acquisition, telephone, adresse_fiscale, mandate_signed_at, mandate_status')
        .in('dossier_id', allDossierIds);

      const ownersMap = new Map(
        (allOwners || []).map(o => [o.dossier_id, o])
      );

      // Stocker les owners des dossiers en attente de génération
      const pendingGenOwnersMap = new Map<string, any>();
      dossiersWithoutPackage.forEach((d: any) => {
        const owner = ownersMap.get(d.id);
        if (owner) pendingGenOwnersMap.set(d.id, owner);
      });
      setPendingGenOwners(pendingGenOwnersMap);

      // Enrichir les packages avec les données jointes COMPLÈTES
      const enrichPackage = (pkg: any): ReclamationPackage => {
        const dossierData = pkg.dossiers_taxe_fonciere;
        const ownerData = ownersMap.get(pkg.dossier_id);
        const annexeSurfaces = dossierData?.annexe_surfaces as any;
        const rvlResult = annexeSurfaces?.rvl_result;

        const calculDetails: CalculDetails | undefined = rvlResult ? {
          vlc_1970: rvlResult.vlc_1970,
          rvl_actualisee: rvlResult.rvl_actualisee,
          surface_ponderee: rvlResult.surface_ponderee,
          coefficient_actualisation: rvlResult.coefficient_actualisation,
          coefficient_revalorisation: rvlResult.coefficient_revalorisation,
          taux_imposition: rvlResult.taux_imposition,
          base_imposable: rvlResult.base_imposable,
          taxe_fonciere_estimee: rvlResult.taxe_fonciere_estimee
        } : undefined;

        // Données complètes du dossier pour le modal
        const dossierComplete: DossierComplete | undefined = dossierData ? {
          id: dossierData.id,
          address: dossierData.address,
          city: dossierData.city,
          postal_code: dossierData.postal_code,
          property_type: dossierData.property_type,
          living_area: dossierData.living_area,
          current_tax_amount: dossierData.current_tax_amount,
          tax_year: dossierData.tax_year,
          has_water: dossierData.has_water,
          has_electricity: dossierData.has_electricity,
          has_gas: dossierData.has_gas,
          has_sewer: dossierData.has_sewer,
          has_garbage_chute: dossierData.has_garbage_chute,
          has_heated_rooms: dossierData.has_heated_rooms,
          has_shower: dossierData.has_shower,
          has_sink: dossierData.has_sink,
          has_wc: dossierData.has_wc,
          baignoires: dossierData.baignoires || 0,
          toilets: dossierData.toilets || 0,
          bathrooms: dossierData.bathrooms || 0,
          caractere_architectural: dossierData.caractere_architectural,
          etat_entretien: dossierData.etat_entretien,
          impression_ensemble: dossierData.impression_ensemble,
          situation_particuliere: dossierData.situation_particuliere,
          dimension_pieces: dossierData.dimension_pieces,
          etat_construction: dossierData.etat_construction,
          annexe_surfaces: dossierData.annexe_surfaces,
          dpe_extracted_data: dossierData.dpe_extracted_data,
          has_dpe: dossierData.has_dpe,
          has_jardin: dossierData.has_jardin
        } : undefined;

        // Données complètes du propriétaire pour le modal
        const ownerComplete: OwnerComplete | undefined = ownerData ? {
          civilite: ownerData.civilite,
          nom: ownerData.nom,
          prenom: ownerData.prenom,
          numero_fiscal: ownerData.numero_fiscal,
          date_naissance: ownerData.date_naissance,
          statut_propriete: ownerData.statut_propriete,
          annee_acquisition: ownerData.annee_acquisition,
          telephone: ownerData.telephone,
          adresse_fiscale: ownerData.adresse_fiscale,
          mandate_signed_at: ownerData.mandate_signed_at,
          mandate_status: ownerData.mandate_status
        } : undefined;

        return {
          id: pkg.id,
          reclamation_id: pkg.reclamation_id,
          dossier_id: pkg.dossier_id,
          dossier_complet_pdf_path: pkg.dossier_complet_pdf_path,
          generation_status: pkg.generation_status,
          ecart_estime: pkg.ecart_estime,
          pourcentage_ecart: pkg.pourcentage_ecart,
          taxe_actuelle: pkg.taxe_actuelle,
          taxe_estimee: pkg.taxe_estimee,
          arguments_principaux: pkg.arguments_principaux,
          nombre_photos: pkg.nombre_photos,
          checklist: pkg.checklist as ReclamationPackage['checklist'],
          validated_by: pkg.validated_by,
          validated_at: pkg.validated_at,
          ready_to_send: pkg.ready_to_send,
          sent_at: pkg.sent_at,
          created_at: pkg.created_at,
          rejection_status: pkg.rejection_status,
          rejection_reason: pkg.rejection_reason,
          missing_documents: pkg.missing_documents,
          rejected_at: pkg.rejected_at,
          dossier: dossierData ? {
            address: dossierData.address,
            city: dossierData.city,
            postal_code: dossierData.postal_code
          } : undefined,
          owner: ownerData ? {
            nom: ownerData.nom,
            prenom: ownerData.prenom,
            civilite: ownerData.civilite
          } : undefined,
          calculDetails,
          dossierComplete,
          ownerComplete
        };
      };

      const enrichedPackages: ReclamationPackage[] = (packagesData || []).map(enrichPackage);
      const enrichedPendingDocsPackages: ReclamationPackage[] = (pendingDocsPackages || []).map(enrichPackage);
      const enrichedArchivedPackages: ReclamationPackage[] = (archivedPackagesData || []).map(enrichPackage);
      const enrichedSentDossierPackages: ReclamationPackage[] = (sentDossierPackages || []).map(enrichPackage);

      // Combiner tous les packages uniques
      const allEnrichedPackages = [
        ...enrichedPackages,
        ...enrichedPendingDocsPackages.filter(p => !enrichedPackages.find(ep => ep.id === p.id)),
        ...enrichedSentDossierPackages.filter(p =>
          !enrichedPackages.find(ep => ep.id === p.id) &&
          !enrichedPendingDocsPackages.find(ep => ep.id === p.id)
        ),
        ...enrichedArchivedPackages.filter(p =>
          !enrichedPackages.find(ep => ep.id === p.id) &&
          !enrichedPendingDocsPackages.find(ep => ep.id === p.id) &&
          !enrichedSentDossierPackages.find(ep => ep.id === p.id)
        ),
      ];

      setPackages(allEnrichedPackages);

      // Calculer les stats
      const pendingDocuments = allEnrichedPackages.filter(p => 
        p.rejection_status === 'pending_documents' && p.generation_status !== 'archived'
      ).length;
      
      const readyToSend = allEnrichedPackages.filter(p => 
        p.ready_to_send && !p.sent_at && p.generation_status !== 'archived'
      ).length;
      
      const sent = allEnrichedPackages.filter(p => p.sent_at && p.generation_status !== 'archived').length;
      const archived = allEnrichedPackages.filter(p => p.generation_status === 'archived').length;

      // Charger les alertes admin
      // Charger les prospects (tous statuts hors dossiers en cours/terminés)
      const TERMINAL_STATUSES = ['mandate_signed', 'dossier_generated', 'sent', 'processing', 'closed', 'not_overtaxed'];
      const { data: prospectData } = await supabase
        .from('dossiers_taxe_fonciere')
        .select('id, email, address, city, postal_code, current_tax_amount, status, created_at, updated_at, email_verified, annexe_surfaces, property_type')
        .not('status', 'in', `(${TERMINAL_STATUSES.map(s => `"${s}"`).join(',')})`)
        .order('updated_at', { ascending: false });
      setProspectDossiers(prospectData || []);

      const { data: alertsData } = await supabase
        .from('admin_alerts' as any)
        .select('id, alert_type, severity, context, resolved, resolved_by, resolved_at, created_at')
        .order('created_at', { ascending: false })
        .limit(100);

      const alerts = (alertsData || []) as unknown as AdminAlert[];
      setAdminAlerts(alerts);
      const unresolvedAlerts = alerts.filter((a: AdminAlert) => !a.resolved).length;

      setStats({
        pendingDocuments,
        readyToSend,
        sent,
        archived,
        unresolvedAlerts,
        pendingGeneration: dossiersWithoutPackage.length,
        prospectCount: (prospectData || []).length
      });

      // Charger les données de relance pour les réclamations envoyées
      const sentDossierIds = allEnrichedPackages
        .filter(p => p.sent_at && p.generation_status !== 'archived')
        .map(p => p.dossier_id)
        .filter(Boolean);

      if (sentDossierIds.length > 0) {
        const { data: reclamationsData } = await supabase
          .from('reclamations')
          .select('id, dossier_id, statut, date_envoi, relance_count, derniere_relance_at, prochaine_relance_at, relances_en_pause, pause_relance_raison, numero_dossier_sip')
          .in('dossier_id', sentDossierIds)
          .in('statut', ['envoye', 'accuse_reception', 'en_cours', 'accepte', 'partiel', 'rejete']);

        if (reclamationsData) {
          const map = new Map<string, RelanceInfo>();
          const now = new Date();
          reclamationsData.forEach(r => {
            if (r.dossier_id) {
              map.set(r.dossier_id, {
                reclamation_id: r.id,
                statut: r.statut ?? null,
                relance_count: r.relance_count ?? 0,
                derniere_relance_at: r.derniere_relance_at ?? null,
                prochaine_relance_at: r.prochaine_relance_at ?? null,
                relances_en_pause: r.relances_en_pause ?? false,
                pause_relance_raison: r.pause_relance_raison ?? null,
                numero_dossier_sip: (r as any).numero_dossier_sip ?? null,
              });
            }
          });
          // Compter les relances dues à partir des données du map (les colonnes relances_en_pause
          // et prochaine_relance_at seront ajoutées à la table reclamations via migration future)
          let dues = 0;
          map.forEach((info) => {
            if (!info.relances_en_pause && info.prochaine_relance_at && new Date(info.prochaine_relance_at) <= now) {
              dues++;
            }
          });
          setRelancesMap(map);
          setRelancesDues(dues);
        }
      }

    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Erreur lors du chargement des données");
    }
  };

  const handleGeneratePackage = async (dossierId: string, force: boolean = false) => {
    setGeneratingIds(prev => new Set(prev).add(dossierId));
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-complete-dossier', {
        body: { dossierId, force }
      });

      if (error) throw error;

      if (data.success) {
        toast.success(force ? "Dossier régénéré avec succès" : "Dossier généré avec succès");
        await loadData();
      } else {
        // Si erreur 409 (package existe), proposer de régénérer
        if (data.existingPackageId && !force) {
          toast.error("Un package existe déjà. Utilisez le bouton Régénérer pour le remplacer.");
        } else {
          throw new Error(data.error);
        }
      }
    } catch (error: any) {
      console.error('Error generating package:', error);
      toast.error(`Erreur: ${error.message}`);
    } finally {
      setGeneratingIds(prev => {
        const next = new Set(prev);
        next.delete(dossierId);
        return next;
      });
    }
  };

  const handleRegeneratePackage = async (dossierId: string) => {
    await handleGeneratePackage(dossierId, true);
  };

  const handleSendDirectly = async (dossierId: string) => {
    setGeneratingIds(prev => new Set(prev).add(dossierId));
    try {
      const { data, error } = await supabase.functions.invoke('send-reclamation-email', {
        body: { dossierId }
      });
      if (error) throw error;
      if (!data?.success) throw new Error(data?.error || 'Envoi échoué');
      toast.success("Email de réclamation envoyé avec succès");
      await loadData();
    } catch (error: any) {
      console.error('Error sending directly:', error);
      toast.error(`Erreur: ${error.message}`);
    } finally {
      setGeneratingIds(prev => { const s = new Set(prev); s.delete(dossierId); return s; });
    }
  };

  const handleValidatePackage = async (packageId: string, checklist: ReclamationPackage['checklist']) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('reclamation_packages')
        .update({
          checklist,
          validated_by: user?.id,
          validated_at: new Date().toISOString(),
          ready_to_send: true
        })
        .eq('id', packageId);

      if (error) throw error;

      toast.success("Package validé et prêt à envoyer");
      await loadData();
    } catch (error: any) {
      console.error('Error validating package:', error);
      toast.error(`Erreur: ${error.message}`);
    }
  };

  const handleSendPackage = async (packageId: string) => {
    try {
      const pkg = packages.find(p => p.id === packageId);
      if (!pkg?.dossier_id) throw new Error("Dossier non trouvé");

      // Appeler l'envoi de réclamation existant
      const { data, error } = await supabase.functions.invoke('send-reclamation-email', {
        body: { dossierId: pkg.dossier_id }
      });

      if (error) throw error;

      // Mettre à jour le package
      const { data: { user } } = await supabase.auth.getUser();
      
      await supabase
        .from('reclamation_packages')
        .update({
          sent_at: new Date().toISOString(),
          sent_by: user?.id
        })
        .eq('id', packageId);

      // Confirmer l'envoi au propriétaire
      const { error: confirmError } = await supabase.functions.invoke('send-dossier-sent-confirmation', {
        body: { dossierId: pkg.dossier_id }
      });
      if (confirmError) {
        console.error('[handleSendPackage] send-dossier-sent-confirmation failed:', confirmError);
        toast.warning("Réclamation envoyée aux impôts, mais l'email de confirmation au propriétaire a échoué. Vérifiez les logs.");
      }

      toast.success("Réclamation envoyée avec succès");
      await loadData();
    } catch (error: any) {
      console.error('Error sending package:', error);
      toast.error(`Erreur d'envoi: ${error.message}`);
    }
  };

  const handleRejectPackage = async (packageId: string, dossierId: string, reason: string, missingDocs: string[]) => {
    try {
      const { data, error } = await supabase.functions.invoke('send-missing-documents-request', {
        body: { packageId, dossierId, rejectionReason: reason, missingDocuments: missingDocs }
      });

      if (error) throw error;

      if (data?.success) {
        toast.success("Dossier rejeté, notification envoyée à l'utilisateur");
        await loadData();
      } else {
        throw new Error(data?.error || "Erreur lors du rejet");
      }
    } catch (error: any) {
      console.error('Error rejecting package:', error);
      toast.error(`Erreur: ${error.message}`);
    }
  };

  const handleDeletePackage = async (packageId: string, dossierId: string) => {
    try {
      // 1. Supprimer le package
      const { error: pkgError } = await supabase
        .from('reclamation_packages')
        .delete()
        .eq('id', packageId);
      if (pkgError) throw pkgError;

      // 2. Supprimer les owner_details liés
      await supabase
        .from('owner_details')
        .delete()
        .eq('dossier_id', dossierId);

      // 3. Supprimer le dossier
      await supabase
        .from('dossiers_taxe_fonciere')
        .delete()
        .eq('id', dossierId);

      toast.success("Dossier supprimé définitivement");
      await loadData();
    } catch (error: any) {
      console.error('Error deleting package:', error);
      toast.error(`Erreur suppression: ${error.message}`);
    }
  };

  const handleArchivePackage = async (packageId: string) => {
    try {
      const { error } = await supabase
        .from('reclamation_packages')
        .update({ generation_status: 'archived' })
        .eq('id', packageId);
      if (error) throw error;

      toast.success("Dossier archivé");
      await loadData();
    } catch (error: any) {
      console.error('Error archiving package:', error);
      toast.error(`Erreur archivage: ${error.message}`);
    }
  };

  const handleRestorePackage = async (packageId: string) => {
    try {
      const { error } = await supabase
        .from('reclamation_packages')
        .update({ generation_status: 'completed' })
        .eq('id', packageId);
      if (error) throw error;

      toast.success("Dossier restauré");
      await loadData();
    } catch (error: any) {
      console.error('Error restoring package:', error);
      toast.error(`Erreur restauration: ${error.message}`);
    }
  };

  const handlePreviewDocument = async (documentPath: string) => {
    try {
      const { data } = await supabase.storage
        .from('property-documents')
        .createSignedUrl(documentPath, 3600);

      if (data?.signedUrl) {
        window.open(data.signedUrl, '_blank');
      }
    } catch (error) {
      toast.error("Impossible d'ouvrir le document");
    }
  };

  // Handler pour l'aperçu de l'email
  const handlePreviewEmail = async (dossierId: string) => {
    console.log('[handlePreviewEmail] Starting preview for:', dossierId);
    setPreviewingDossierId(dossierId);
    
    try {
      const result = await previewReclamationEmail(dossierId);

      if (!result.success || !result.preview) {
        console.error('[handlePreviewEmail] Preview failed:', result.error);
        toast.error(`Erreur de génération de l'aperçu: ${result.error || 'Données manquantes'}`);
        setPreviewingDossierId(null);
        return;
      }

      console.log('[handlePreviewEmail] Preview loaded successfully');
      setEmailPreview(result.preview);
      setShowEmailPreviewModal(true);
    } catch (error: any) {
      console.error('[handlePreviewEmail] Unexpected error:', error);
      toast.error(`Erreur inattendue: ${error.message}`);
      setPreviewingDossierId(null);
    }
  };

  // Handler pour confirmer l'envoi après aperçu
  const handleConfirmSendEmail = async (overrides: EmailOverrides) => {
    if (!previewingDossierId) return;

    setIsSendingEmail(true);
    try {
      const pkg = packages.find(p => p.dossier_id === previewingDossierId);
      if (!pkg) throw new Error("Package non trouvé");

      // Appeler l'envoi de réclamation
      const { data, error } = await supabase.functions.invoke('send-reclamation-email', {
        body: { dossierId: previewingDossierId, adminResend: true, overrides }
      });

      if (error) throw error;

      toast.success("Réclamation envoyée avec succès");
      setShowEmailPreviewModal(false);
      setEmailPreview(null);
      setPreviewingDossierId(null);
      await loadData();
    } catch (error: any) {
      console.error('Error sending package:', error);
      toast.error(`Erreur d'envoi: ${error.message}`);
    } finally {
      setIsSendingEmail(false);
    }
  };


  
  // Relances : pause/reprise individuelle
  const handleTogglePauseRelance = async (reclamationId: string, pause: boolean) => {
    const now = new Date();
    const updates: Record<string, unknown> = {
      relances_en_pause: pause,
      pause_relance_raison: pause ? `Mise en pause manuellement le ${now.toLocaleDateString('fr-FR')}` : null,
      updated_at: now.toISOString(),
    };
    // Si reprise, recalculer prochaine_relance_at = J+7
    if (!pause) {
      const prochaine = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
      const day = prochaine.getDay();
      if (day === 6) prochaine.setDate(prochaine.getDate() + 2);
      if (day === 0) prochaine.setDate(prochaine.getDate() + 1);
      updates.prochaine_relance_at = prochaine.toISOString();
    }
    const { error } = await supabase.from('reclamations').update(updates).eq('id', reclamationId);
    if (error) {
      toast.error("Erreur lors de la mise à jour de la relance");
      throw error;
    }
    toast.success(pause ? "Relances mises en pause" : "Relances reprises");
    await loadData();
  };

  // Verdict rendu : enregistre la décision du SIP et arrête les relances automatiques.
  // Calqué sur process-tax-response : statut terminal + relances_en_pause = true suffisent
  // à exclure la réclamation du cron-relances-sip.
  const handleMarkVerdict = async (
    reclamationId: string,
    dossierId: string,
    verdict: 'accepte' | 'partiel' | 'rejete',
    montant: number | null
  ) => {
    const now = new Date();
    const verdictLabels: Record<typeof verdict, string> = {
      accepte: 'acceptation totale',
      partiel: 'acceptation partielle',
      rejete: 'rejet',
    };
    const updates: Record<string, unknown> = {
      statut: verdict,
      date_reponse: now.toISOString(),
      relances_en_pause: true,
      pause_relance_raison: `Verdict rendu manuellement le ${now.toLocaleDateString('fr-FR')} — ${verdictLabels[verdict]}`,
      prochaine_relance_at: null,
      updated_at: now.toISOString(),
    };
    if (verdict !== 'rejete' && montant != null && !Number.isNaN(montant)) {
      updates.montant_degrevement = montant;
      updates.commission_calculee = montant * 0.3;
    }

    const { error } = await supabase.from('reclamations').update(updates).eq('id', reclamationId);
    if (error) {
      toast.error("Erreur lors de l'enregistrement du verdict");
      throw error;
    }

    // Refléter l'issue sur le dossier (succès / rejet)
    const { error: dossierError } = await supabase
      .from('dossiers_taxe_fonciere')
      .update({ status: verdict === 'rejete' ? 'rejected' : 'success' })
      .eq('id', dossierId);
    if (dossierError) {
      console.error('[handleMarkVerdict] dossier status update failed:', dossierError);
    }

    toast.success(`Verdict enregistré (${verdictLabels[verdict]}) — relances automatiques arrêtées`);
    await loadData();
  };

  // Relance individuelle manuelle
  const handleSendRelance = async (reclamationId: string) => {
    const { data, error } = await supabase.functions.invoke('send-relance-sip', {
      body: { reclamation_id: reclamationId }
    });
    if (error || data?.errors > 0) {
      const msg = data?.results?.[0]?.error || error?.message || "Erreur inconnue";
      toast.error(`Erreur relance : ${msg}`);
      throw new Error(msg);
    }
    toast.success("Relance envoyée");
    await loadData();
  };

  // Relances batch : envoie toutes les relances dues
  const handleBatchRelances = async () => {
    if (!confirm(`Envoyer les ${relancesDues} relance(s) dues ?`)) return;
    setIsSendingBatchRelances(true);
    try {
      const { data, error } = await supabase.functions.invoke('cron-relances-sip', { body: {} });
      if (error) throw error;
      toast.success(`${data?.sent || 0} relance(s) envoyée(s)${data?.errors > 0 ? ` (${data.errors} erreur(s))` : ''}`);
      await loadData();
    } catch (err: any) {
      toast.error(`Erreur batch relances : ${err.message}`);
    } finally {
      setIsSendingBatchRelances(false);
    }
  };

  // Rappels J+3 batch : envoie à tous les utilisateurs qui n'ont pas signé 3 jours après le 1er rappel
  const handleBatchReminder2 = async () => {
    if (!confirm('Envoyer les rappels J+3 à tous les utilisateurs éligibles ?')) return;
    setIsSendingBatchReminder2(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-reminder-email-2', { body: { batch: true } });
      if (error) throw error;
      toast.success(`${data?.sent || 0} rappel(s) J+3 envoyé(s)${data?.skipped > 0 ? ` (${data.skipped} ignoré(s))` : ''}`);
    } catch (err: any) {
      toast.error(`Erreur rappels J+3 : ${err.message}`);
    } finally {
      setIsSendingBatchReminder2(false);
    }
  };

  // Relance R1 individuelle depuis l'onglet Prospects
  const handleSendReminder1 = async (dossierId: string) => {
    setSendingReminderIds(prev => new Set(prev).add(dossierId + '_r1'));
    try {
      const { error } = await supabase.functions.invoke('send-reminder-email', {
        body: { dossierId }
      });
      if (error) throw error;
      toast.success('Relance R1 envoyée');
      await loadData();
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setSendingReminderIds(prev => { const n = new Set(prev); n.delete(dossierId + '_r1'); return n; });
    }
  };

  // Rappel J+3 individuel depuis l'onglet Prospects
  const handleSendSingleReminder2 = async (dossierId: string) => {
    setSendingReminderIds(prev => new Set(prev).add(dossierId));
    try {
      const { data, error } = await supabase.functions.invoke('send-reminder-email-2', {
        body: { adminDossierId: dossierId }
      });
      if (error) throw error;
      if (data?.status === 'skip') {
        toast.info(`Rappel non envoyé : ${data.reason}`);
      } else {
        toast.success('Rappel J+3 envoyé');
      }
      await loadData();
    } catch (err: any) {
      toast.error(`Erreur : ${err.message}`);
    } finally {
      setSendingReminderIds(prev => { const n = new Set(prev); n.delete(dossierId); return n; });
    }
  };

  // Renvoyer un email SIP déjà envoyé (ex: bounce temporaire)
  const handleResendPackage = async (dossierId: string) => {
    try {
      const { error } = await supabase.functions.invoke('send-reclamation-email', {
        body: { dossierId, adminResend: true }
      });
      if (error) throw error;
      toast.success('Email renvoyé au SIP');
      await loadData();
    } catch (err: any) {
      toast.error(`Erreur renvoi : ${err.message ?? 'Erreur inconnue'}`);
    }
  };

  const handleResetPackageToReady = async (packageId: string) => {
    try {
      const dossierId = packages.find(p => p.id === packageId)?.dossier_id;

      const { error } = await supabase
        .from('reclamation_packages')
        .update({ sent_at: null, sent_by: null })
        .eq('id', packageId);
      if (error) throw error;

      // Lever le guard idempotence dans send-reclamation-email (statut 'envoye' → 409)
      if (dossierId) {
        await supabase
          .from('reclamations')
          .update({ statut: 'genere', date_envoi: null })
          .eq('dossier_id', dossierId);
      }

      toast.success("Dossier remis en Prêt — vous pouvez le régénérer ou le renvoyer");
      await loadData();
    } catch (err: any) {
      console.error('Error resetting package to ready:', err);
      toast.error(`Erreur : ${err.message ?? 'Erreur inconnue'}`);
    }
  };

  const handleSaveDossierSip = async (reclamationId: string, numero: string) => {
    try {
      const now = new Date();
      const update: Record<string, unknown> = {
        numero_dossier_sip: numero || null,
        updated_at: now.toISOString(),
      };

      // Premier enregistrement du n° SIP → passage en phase 2 du modèle 4+4 :
      // remise à zéro du compteur, levée d'une éventuelle pause, première relance
      // post-enregistrement programmée à J+10 calendaires.
      if (numero) {
        const { data: current } = await supabase
          .from('reclamations')
          .select('relance_phase')
          .eq('id', reclamationId)
          .maybeSingle();
        if (current?.relance_phase !== 2) {
          update.relance_phase = 2;
          update.relance_count = 0;
          update.derniere_relance_at = null;
          update.relances_en_pause = false;
          update.pause_relance_raison = null;
          update.prochaine_relance_at = new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString();
        }
      }

      const { error } = await supabase
        .from('reclamations')
        .update(update)
        .eq('id', reclamationId);
      if (error) throw error;
      toast.success(
        update.relance_phase === 2
          ? 'Numéro de dossier SIP enregistré — relances phase 2 (suivi instruction) activées'
          : 'Numéro de dossier SIP enregistré'
      );
      await loadData();
    } catch (err: any) {
      toast.error(`Erreur : ${err.message ?? 'Erreur inconnue'}`);
    }
  };

  // Batch send: envoie séquentiellement tous les packages prêts
  const handleBatchSend = async () => {
    const ready = packages.filter(p => p.ready_to_send && !p.sent_at);
    if (ready.length === 0) return;
    
    if (!confirm(`Confirmer l'envoi de ${ready.length} réclamation(s) ?`)) return;
    
    setIsBatchSending(true);
    setBatchSendProgress({ current: 0, total: ready.length });
    
    try {
      for (let i = 0; i < ready.length; i++) {
        const pkg = ready[i];
        setBatchSendProgress({ current: i + 1, total: ready.length });
        
        const { error } = await supabase.functions.invoke('send-reclamation-email', {
          body: { dossierId: pkg.dossier_id }
        });
        if (error) {
          toast.error(`Erreur envoi ${pkg.dossier?.address || pkg.id}: ${error.message}`);
          continue;
        }
      }
      toast.success(`${ready.length} réclamation(s) envoyée(s)`);
      await loadData();
    } catch (error: any) {
      toast.error(`Erreur batch: ${error.message}`);
    } finally {
      setIsBatchSending(false);
      setBatchSendProgress({ current: 0, total: 0 });
    }
  };

  // Filtre de recherche
  const filterBySearch = (pkg: ReclamationPackage) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const address = pkg.dossier ? `${pkg.dossier.address} ${pkg.dossier.postal_code} ${pkg.dossier.city}` : '';
    const name = pkg.owner ? `${pkg.owner.prenom || ''} ${pkg.owner.nom || ''}` : '';
    return address.toLowerCase().includes(q) || name.toLowerCase().includes(q) || pkg.id.toLowerCase().includes(q);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-lg font-medium">Accès non autorisé</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Filtrage des packages par catégorie + recherche
  const pendingDocumentsPackages = packages.filter(p => 
    p.rejection_status === 'pending_documents' && p.generation_status !== 'archived'
  ).filter(filterBySearch);
  const readyToSendPackages = packages.filter(p => p.ready_to_send && !p.sent_at && p.generation_status !== 'archived').filter(filterBySearch);
  const sentPackages = packages.filter(p => p.sent_at && p.generation_status !== 'archived').filter(filterBySearch);
  const archivedPackages = packages.filter(p => p.generation_status === 'archived').filter(filterBySearch);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Gestion des Réclamations v2</h1>
                <p className="text-sm text-muted-foreground">Workflow optimisé avec packages complets</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => navigate('/admin/reporting')}>
                <TrendingUp className="h-4 w-4 mr-2" />
                Reporting
              </Button>
              <Button variant="outline" onClick={loadData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-7 gap-4">
          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <FileQuestion className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.pendingDocuments}</p>
                  <p className="text-xs text-muted-foreground">Att. pièces</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.readyToSend}</p>
                  <p className="text-xs text-muted-foreground">Prêts</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Send className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.sent}</p>
                  <p className="text-xs text-muted-foreground">Envoyés</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-muted rounded-lg">
                  <Archive className="h-5 w-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.archived}</p>
                  <p className="text-xs text-muted-foreground">Archivés</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={stats.pendingGeneration > 0 ? 'border-yellow-400/50' : ''}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.pendingGeneration}</p>
                  <p className="text-xs text-muted-foreground">Att. génération</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={stats.unresolvedAlerts > 0 ? 'border-destructive/50' : ''}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-destructive/10 rounded-lg">
                  <AlertCircle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.unresolvedAlerts}</p>
                  <p className="text-xs text-muted-foreground">Alertes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className={stats.prospectCount > 0 ? 'border-blue-300/70' : ''}>
            <CardContent className="pt-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.prospectCount}</p>
                  <p className="text-xs text-muted-foreground">Prospects</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Barre de recherche */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par adresse, nom, code postal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Actions batch */}
        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBatchReminder2}
            disabled={isSendingBatchReminder2}
          >
            {isSendingBatchReminder2 ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Envoi rappels J+3...</>
            ) : (
              <><Mail className="h-4 w-4 mr-2" />Rappels J+3 mandat non signé</>
            )}
          </Button>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="prospects" className="text-xs sm:text-sm">
              Prospects
              {stats.prospectCount > 0 && (
                <Badge className="ml-1 sm:ml-2 text-xs bg-blue-500">{stats.prospectCount}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="pending-generation" className="text-xs sm:text-sm">
              Att. génération
              {stats.pendingGeneration > 0 && (
                <Badge variant="outline" className="ml-1 sm:ml-2 text-xs border-yellow-500 text-yellow-600">{stats.pendingGeneration}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="pending-docs" className="text-xs sm:text-sm">
              Att. pièces
              {stats.pendingDocuments > 0 && (
                <Badge variant="outline" className="ml-1 sm:ml-2 text-xs border-orange-400 text-orange-600">{stats.pendingDocuments}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="ready" className="text-xs sm:text-sm">
              Prêts
              {stats.readyToSend > 0 && (
                <Badge className="ml-1 sm:ml-2 text-xs bg-green-500">{stats.readyToSend}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="sent" className="text-xs sm:text-sm">
              Envoyés
              {stats.sent > 0 && (
                <Badge variant="outline" className="ml-1 sm:ml-2 text-xs">{stats.sent}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="responses" className="text-xs sm:text-sm">
              <Mail className="h-3 w-3 mr-1" />
              Réponses
            </TabsTrigger>
            <TabsTrigger value="archived" className="text-xs sm:text-sm">
              Archives
              {stats.archived > 0 && (
                <Badge variant="outline" className="ml-1 sm:ml-2 text-xs">{stats.archived}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="alerts" className="text-xs sm:text-sm">
              🚨 Alertes
              {stats.unresolvedAlerts > 0 && (
                <Badge variant="destructive" className="ml-1 sm:ml-2 text-xs">{stats.unresolvedAlerts}</Badge>
              )}
            </TabsTrigger>
          </TabsList>
          {/* Prospects — dossiers avant signature du mandat */}
          <TabsContent value="prospects" className="mt-6">
            {/* Lien vers le pipeline complet */}
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-muted-foreground">
                {prospectDossiers.length} prospect{prospectDossiers.length > 1 ? 's' : ''} en cours
                {prospectDossiers.filter(d => d.annexe_surfaces?.reminder_sent && !d.annexe_surfaces?.reminder_2_sent && !d.annexe_surfaces?.reminder_opt_out).length > 0 && (
                  <span className="ml-2 text-amber-600 font-medium">
                    · {prospectDossiers.filter(d => d.annexe_surfaces?.reminder_sent && !d.annexe_surfaces?.reminder_2_sent && !d.annexe_surfaces?.reminder_opt_out).length} relance(s) R2 en attente
                  </span>
                )}
              </p>
              <Button variant="outline" size="sm" onClick={() => navigate('/admin/prospects')}>
                <TrendingUp className="h-4 w-4 mr-2" />
                Pipeline complet & Kanban
              </Button>
            </div>
            {prospectDossiers.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun prospect en cours</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {prospectDossiers
                  .filter(d =>
                    !searchQuery ||
                    d.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    d.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    d.postal_code?.includes(searchQuery) ||
                    d.email?.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map(dossier => {
                    const annexe = dossier.annexe_surfaces ?? {};
                    const rvlResult = annexe.rvl_result ?? {};
                    const estimatedTax = rvlResult.taxe_fonciere_estimee ?? 0;
                    const savings = (dossier.current_tax_amount ?? 0) - estimatedTax;
                    const reminder1At = annexe.reminder_sent_at as string | undefined;
                    const reminder2Sent = annexe.reminder_2_sent === true;
                    const optOut = annexe.reminder_opt_out === true;
                    const daysSinceCreation = Math.floor(
                      (Date.now() - new Date(dossier.created_at).getTime()) / 86400000
                    );
                    const j3Eligible = reminder1At && !reminder2Sent && !optOut &&
                      Date.now() - new Date(reminder1At).getTime() >= 3 * 86400000;

                    const reminder1Sent = annexe.reminder_sent === true;
                    const canR1 = dossier.status === 'analyzed' && !reminder1Sent && !optOut && savings > 0;

                    const statusLabel: Record<string, string> = {
                      created: 'Créé',
                      email_verified: 'Email vérifié',
                      analyzed: 'Analysé',
                      pending: 'En attente',
                      account_created: 'Compte créé',
                      owner_info_completed: 'Infos proprio',
                      summary_reviewed: 'Récap vu',
                      evidence_submitted: 'Preuves soumises',
                    };
                    const statusColor: Record<string, string> = {
                      created: 'bg-gray-200 text-gray-700',
                      email_verified: 'bg-blue-100 text-blue-700',
                      analyzed: 'bg-yellow-100 text-yellow-700',
                      pending: 'bg-gray-100 text-gray-500',
                      account_created: 'bg-purple-100 text-purple-700',
                      owner_info_completed: 'bg-indigo-100 text-indigo-700',
                      summary_reviewed: 'bg-cyan-100 text-cyan-700',
                      evidence_submitted: 'bg-teal-100 text-teal-700',
                    };
                    const borderColor: Record<string, string> = {
                      created: '',
                      email_verified: 'border-blue-200',
                      analyzed: 'border-yellow-300/70',
                      account_created: 'border-purple-200',
                      owner_info_completed: 'border-indigo-200',
                      summary_reviewed: 'border-cyan-200',
                      evidence_submitted: 'border-teal-200',
                    };

                    return (
                      <Card key={dossier.id} className={borderColor[dossier.status] ?? ''}>
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-2">
                            <CardTitle className="text-sm font-semibold leading-snug">
                              {dossier.address}, {dossier.postal_code} {dossier.city}
                            </CardTitle>
                            <Badge className={`shrink-0 text-xs ${statusColor[dossier.status] ?? 'bg-gray-100 text-gray-600'}`}>
                              {statusLabel[dossier.status] ?? dossier.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {dossier.email}
                            {dossier.email_verified && (
                              <span className="ml-2 text-green-600">✓ vérifié</span>
                            )}
                            <span className="ml-2">· J+{daysSinceCreation}</span>
                          </p>
                        </CardHeader>
                        <CardContent className="pt-0 space-y-3">
                          <div className="flex gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground text-xs">Taxe actuelle</p>
                              <p className="font-semibold">{(dossier.current_tax_amount ?? 0).toFixed(0)} €</p>
                            </div>
                            {estimatedTax > 0 && (
                              <div>
                                <p className="text-muted-foreground text-xs">Taxe estimée</p>
                                <p className="font-semibold">{estimatedTax.toFixed(0)} €</p>
                              </div>
                            )}
                            {savings > 0 && (
                              <div>
                                <p className="text-muted-foreground text-xs">Économie potentielle</p>
                                <p className="font-semibold text-emerald-600">~{Math.round(savings)} €/an</p>
                              </div>
                            )}
                          </div>

                          {/* État des relances */}
                          <div className="rounded-lg bg-muted/50 px-3 py-2 space-y-1 text-xs">
                            <p className="font-medium text-muted-foreground mb-1">Relances</p>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">R1</span>
                              {optOut ? (
                                <Badge variant="outline" className="text-xs border-red-300 text-red-600">Désabonné</Badge>
                              ) : reminder1Sent && reminder1At ? (
                                <span className="text-green-700 font-medium">
                                  Envoyée le {new Date(reminder1At).toLocaleDateString('fr-FR')}
                                </span>
                              ) : canR1 ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-6 px-2 text-xs border-orange-300 text-orange-700 hover:bg-orange-50"
                                  onClick={() => handleSendReminder1(dossier.id)}
                                  disabled={sendingReminderIds.has(dossier.id + '_r1')}
                                >
                                  {sendingReminderIds.has(dossier.id + '_r1') ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    'Envoyer R1'
                                  )}
                                </Button>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-muted-foreground">R2 (J+3)</span>
                              {optOut ? (
                                <span className="text-muted-foreground">—</span>
                              ) : reminder2Sent ? (
                                <span className="text-green-700 font-medium">Envoyée</span>
                              ) : j3Eligible ? (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-6 px-2 text-xs border-blue-300 text-blue-700 hover:bg-blue-50"
                                  onClick={() => handleSendSingleReminder2(dossier.id)}
                                  disabled={sendingReminderIds.has(dossier.id)}
                                >
                                  {sendingReminderIds.has(dossier.id) ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    'Envoyer R2'
                                  )}
                                </Button>
                              ) : reminder1At ? (
                                <span className="text-muted-foreground">J+3 pas encore atteint</span>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            )}
          </TabsContent>

          {/* En attente de génération — mandat signé mais generate-complete-dossier a échoué */}
          <TabsContent value="pending-generation" className="mt-6">
            {orphanDossiers.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun dossier en attente de génération</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {orphanDossiers.map((dossier: any) => {
                  const owner = pendingGenOwners.get(dossier.id);
                  const rvlResult = dossier.annexe_surfaces?.rvl_result;
                  const estimatedTax = rvlResult?.taxe_fonciere_estimee || 0;
                  const savings = (dossier.current_tax_amount || 0) - estimatedTax;
                  return (
                    <Card key={dossier.id} className="border-yellow-400/50">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <CardTitle className="text-sm font-semibold">
                            {dossier.address}, {dossier.postal_code} {dossier.city}
                          </CardTitle>
                          <Badge variant="outline" className="border-yellow-500 text-yellow-700 ml-2 shrink-0">Att. génération</Badge>
                        </div>
                        {owner ? (
                          <p className="text-sm text-muted-foreground">
                            {owner.civilite} {owner.prenom || ''} {owner.nom || ''}
                            {owner.mandate_signed_at && (
                              <span className="ml-2 text-xs">
                                · Mandat signé le {new Date(owner.mandate_signed_at).toLocaleDateString('fr-FR')}
                              </span>
                            )}
                          </p>
                        ) : (
                          <p className="text-xs text-muted-foreground">{dossier.email}</p>
                        )}
                      </CardHeader>
                      <CardContent className="pt-0 space-y-3">
                        <div className="flex gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground text-xs">Taxe actuelle</p>
                            <p className="font-semibold">{(dossier.current_tax_amount || 0).toFixed(0)} €</p>
                          </div>
                          {estimatedTax > 0 && (
                            <div>
                              <p className="text-muted-foreground text-xs">Taxe estimée</p>
                              <p className="font-semibold">{estimatedTax.toFixed(0)} €</p>
                            </div>
                          )}
                          {savings > 0 && (
                            <div>
                              <p className="text-muted-foreground text-xs">Économie potentielle</p>
                              <p className="font-semibold text-emerald-600">~{Math.round(savings)} €/an</p>
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            className="flex-1"
                            onClick={() => handleGeneratePackage(dossier.id)}
                            disabled={generatingIds.has(dossier.id)}
                          >
                            {generatingIds.has(dossier.id) ? (
                              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Génération...</>
                            ) : (
                              <><Package className="h-4 w-4 mr-2" />Générer le dossier</>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => handleSendDirectly(dossier.id)}
                            disabled={generatingIds.has(dossier.id)}
                            className="border-green-500 text-green-700 hover:bg-green-50"
                          >
                            <Send className="h-4 w-4 mr-1" />
                            Envoyer direct
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* En attente de pièces */}
          <TabsContent value="pending-docs" className="mt-6">
            {pendingDocumentsPackages.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <FileQuestion className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun dossier en attente de pièces</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {pendingDocumentsPackages.map(pkg => (
                  <ReclamationPackageCard
                    key={pkg.id}
                    package_={pkg}
                    dossierAddress={pkg.dossier ? `${pkg.dossier.address}, ${pkg.dossier.postal_code} ${pkg.dossier.city}` : undefined}
                    ownerName={pkg.owner ? `${pkg.owner.civilite} ${pkg.owner.prenom || ''} ${pkg.owner.nom || ''}`.trim() : undefined}
                    calculDetails={pkg.calculDetails}
                    dossierComplete={pkg.dossierComplete}
                    ownerComplete={pkg.ownerComplete}
                    onValidate={handleValidatePackage}
                    onSend={handleSendPackage}
                    onPreview={handlePreviewDocument}
                    onPreviewEmail={handlePreviewEmail}
                    onDelete={handleDeletePackage}
                    onArchive={handleArchivePackage}
                    onRegenerate={handleRegeneratePackage}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* Prêts à envoyer */}
          <TabsContent value="ready" className="mt-6">
            {readyToSendPackages.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Send className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun package prêt à envoyer</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                <div className="flex justify-end">
                  <Button 
                    onClick={handleBatchSend} 
                    disabled={isBatchSending}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {isBatchSending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Envoi {batchSendProgress.current}/{batchSendProgress.total}...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Envoyer tous ({readyToSendPackages.length})
                      </>
                    )}
                  </Button>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                {readyToSendPackages.map(pkg => (
                  <ReclamationPackageCard
                    key={pkg.id}
                    package_={pkg}
                    dossierAddress={pkg.dossier ? `${pkg.dossier.address}, ${pkg.dossier.postal_code} ${pkg.dossier.city}` : undefined}
                    ownerName={pkg.owner ? `${pkg.owner.civilite} ${pkg.owner.prenom || ''} ${pkg.owner.nom || ''}`.trim() : undefined}
                    calculDetails={pkg.calculDetails}
                    dossierComplete={pkg.dossierComplete}
                    ownerComplete={pkg.ownerComplete}
                    onValidate={handleValidatePackage}
                    onSend={handleSendPackage}
                    onPreview={handlePreviewDocument}
                    onPreviewEmail={handlePreviewEmail}
                    onDelete={handleDeletePackage}
                    onArchive={handleArchivePackage}
                    onRegenerate={handleRegeneratePackage}
                  />
                ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Envoyés */}
          <TabsContent value="sent" className="mt-6">
            {sentPackages.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune réclamation envoyée</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {relancesDues > 0 && (
                  <div className="flex justify-end">
                    <Button
                      onClick={handleBatchRelances}
                      disabled={isSendingBatchRelances}
                      className="bg-orange-500 hover:bg-orange-600"
                    >
                      {isSendingBatchRelances ? (
                        <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Envoi des relances...</>
                      ) : (
                        <><Mail className="h-4 w-4 mr-2" />Envoyer les relances du jour ({relancesDues})</>
                      )}
                    </Button>
                  </div>
                )}
                <div className="grid gap-4 md:grid-cols-2">
                  {sentPackages.map(pkg => (
                    <ReclamationPackageCard
                      key={pkg.id}
                      package_={pkg}
                      dossierAddress={pkg.dossier ? `${pkg.dossier.address}, ${pkg.dossier.postal_code} ${pkg.dossier.city}` : undefined}
                      ownerName={pkg.owner ? `${pkg.owner.civilite} ${pkg.owner.prenom || ''} ${pkg.owner.nom || ''}`.trim() : undefined}
                      calculDetails={pkg.calculDetails}
                      dossierComplete={pkg.dossierComplete}
                      ownerComplete={pkg.ownerComplete}
                      relanceInfo={relancesMap.get(pkg.dossier_id)}
                      onValidate={handleValidatePackage}
                      onSend={handleSendPackage}
                      onPreview={handlePreviewDocument}
                      onDelete={handleDeletePackage}
                      onArchive={handleArchivePackage}
                      onTogglePauseRelance={handleTogglePauseRelance}
                      onMarkVerdict={handleMarkVerdict}
                      onSendRelance={handleSendRelance}
                      onResend={handleResendPackage}
                      onSaveDossierSip={handleSaveDossierSip}
                      onResetToReady={handleResetPackageToReady}
                    />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Réponses des impôts */}
          <TabsContent value="responses" className="mt-6">
            <TaxResponsesTab />
          </TabsContent>

          {/* Archives */}
          <TabsContent value="archived" className="mt-6">
            {archivedPackages.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Archive className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucun dossier archivé</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {archivedPackages.map(pkg => (
                  <div key={pkg.id} className="relative">
                    <ReclamationPackageCard
                      package_={pkg}
                      dossierAddress={pkg.dossier ? `${pkg.dossier.address}, ${pkg.dossier.postal_code} ${pkg.dossier.city}` : undefined}
                      ownerName={pkg.owner ? `${pkg.owner.civilite} ${pkg.owner.prenom || ''} ${pkg.owner.nom || ''}`.trim() : undefined}
                      calculDetails={pkg.calculDetails}
                      dossierComplete={pkg.dossierComplete}
                      ownerComplete={pkg.ownerComplete}
                      onValidate={handleValidatePackage}
                      onSend={handleSendPackage}
                      onPreview={handlePreviewDocument}
                      onDelete={handleDeletePackage}
                    />
                    <div className="absolute top-2 right-2 z-10">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestorePackage(pkg.id)}
                        className="bg-card"
                      >
                        <RotateCcw className="h-4 w-4 mr-1" />
                        Restaurer
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Alertes admin */}
          <TabsContent value="alerts" className="mt-6">
            {adminAlerts.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Aucune alerte</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {adminAlerts.map(alert => (
                  <Card key={alert.id} className={alert.resolved ? 'opacity-60' : 'border-destructive/50'}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant={alert.resolved ? 'secondary' : 'destructive'}>
                              {alert.resolved ? 'Résolu' : alert.severity}
                            </Badge>
                            <Badge variant="outline">{alert.alert_type}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(alert.created_at).toLocaleString('fr-FR')}
                            </span>
                          </div>
                          <div className="text-sm">
                            <p className="font-medium">
                              {alert.context?.address}, {alert.context?.postal_code} {alert.context?.city}
                            </p>
                            <p className="text-muted-foreground">
                              Formulaire: {alert.context?.formulaire} | INSEE: {alert.context?.code_insee || 'N/A'}
                            </p>
                            <p className="text-muted-foreground">
                              Taux communal: {alert.context?.taux_communal}% | Intercommunal: {alert.context?.taux_intercommunal}% | TEOM: {alert.context?.taux_teom}%
                            </p>
                            <p className="text-muted-foreground">
                              Coef. actualisation: {alert.context?.coefficient_actualisation} | Surface: {alert.context?.surface_principale} m²
                            </p>
                          </div>
                        </div>
                        {!alert.resolved && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              const { data: { user } } = await supabase.auth.getUser();
                              await supabase
                                .from('admin_alerts' as any)
                                .update({ resolved: true, resolved_by: user?.id, resolved_at: new Date().toISOString() })
                                .eq('id', alert.id);
                              await loadData();
                              toast.success('Alerte résolue');
                            }}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Résoudre
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Modal d'aperçu de l'email */}
      <EmailPreviewModal
        isOpen={showEmailPreviewModal}
        onClose={() => {
          setShowEmailPreviewModal(false);
          setEmailPreview(null);
          setPreviewingDossierId(null);
        }}
        previewData={emailPreview}
        onConfirmSend={handleConfirmSendEmail}
        isSending={isSendingEmail}
      />
    </div>
  );
};

export default AdminReclamationsV2;
