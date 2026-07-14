import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toast } from 'sonner';
import {
  ArrowLeft, RefreshCw, Loader2, Users, TrendingUp, Mail, AlertCircle,
  Search, ExternalLink, Send, Clock, CheckCircle, XCircle, ChevronUp, ChevronDown, ChevronsUpDown,
  Euro, BarChart3, Trash2, Plus
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

// ─── Types ────────────────────────────────────────────────────────────────────

interface AnnexeSurfaces {
  rvl_result?: { totalDifference?: number; taxActuelle?: number; taxEstimee?: number };
  vlc_result?: { totalDifference?: number; taxActuelle?: number; taxEstimee?: number };
  reminder_sent?: boolean;
  reminder_sent_at?: string;
  reminder_2_sent?: boolean;
  reminder_opt_out?: boolean;
}

interface OwnerDetail {
  nom: string | null;
  prenom: string | null;
  telephone: string | null;
  mandate_signed_at: string | null;
}

interface Prospect {
  id: string;
  user_id: string;
  email: string;
  address: string;
  postal_code: string;
  city: string;
  status: string | null;
  created_at: string;
  updated_at: string;
  current_tax_amount: number | null;
  annexe_surfaces: AnnexeSurfaces | null;
  property_type: string | null;
  owner_details: OwnerDetail[] | null;
}

interface AuditEntry {
  id: string;
  action: string;
  data: Record<string, unknown>;
  timestamp_utc: string;
}

type SortField = 'savings' | 'created_at' | 'updated_at' | 'status';
type SortDir = 'asc' | 'desc';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getPotentialSavings(s: AnnexeSurfaces | null): number | null {
  if (!s) return null;
  const diff = s.rvl_result?.totalDifference ?? s.vlc_result?.totalDifference;
  return typeof diff === 'number' && diff > 0 ? diff : null;
}

function isReminder2Available(s: AnnexeSurfaces | null): boolean {
  if (!s) return false;
  if (s.reminder_2_sent === true || s.reminder_opt_out === true) return false;
  if (!s.reminder_sent || !s.reminder_sent_at) return false;
  const hours = (Date.now() - new Date(s.reminder_sent_at).getTime()) / 3_600_000;
  return hours >= 72;
}

function fmtEuro(n: number | null): string {
  if (n === null) return '—';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n);
}

function fmtDate(s: string): string {
  return format(new Date(s), 'dd/MM/yyyy', { locale: fr });
}

function fmtRelative(s: string): string {
  return formatDistanceToNow(new Date(s), { locale: fr, addSuffix: true });
}

const STATUS_LABEL: Record<string, string> = {
  created: 'Créé',
  email_verified: 'Email vérifié',
  analyzed: 'Analysé',
  pending: 'En attente',
  account_created: 'Compte créé',
  owner_info_completed: 'Infos proprio',
  summary_reviewed: 'Récap vu',
  evidence_submitted: 'Preuves soumises',
};

const STATUS_COLOR: Record<string, string> = {
  created: 'bg-gray-100 text-gray-600',
  email_verified: 'bg-blue-100 text-blue-700',
  analyzed: 'bg-orange-100 text-orange-700',
  pending: 'bg-gray-100 text-gray-500',
  account_created: 'bg-purple-100 text-purple-700',
  owner_info_completed: 'bg-indigo-100 text-indigo-700',
  summary_reviewed: 'bg-cyan-100 text-cyan-700',
  evidence_submitted: 'bg-teal-100 text-teal-700',
};

const ACTION_LABEL: Record<string, string> = {
  ANALYSIS_EMAIL_SENT: 'Résultats analyse envoyés',
  REMINDER_1_SENT: 'Relance 1 envoyée',
  REMINDER_2_SENT: 'Relance 2 envoyée',
  MANDATE_EMAIL_SENT: 'Confirmation mandat envoyée',
  RECLAMATION_SENT: 'Réclamation envoyée au SIP',
  RECLAMATION_SEND_FAILED: 'Échec envoi réclamation',
};

const TERMINAL_STATUSES = ['mandate_signed', 'dossier_generated', 'sent', 'processing', 'closed', 'not_overtaxed'];

// ─── Main Component ───────────────────────────────────────────────────────────

const AdminProspects: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Filters
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRelance, setFilterRelance] = useState('all');
  const [filterMinSavings, setFilterMinSavings] = useState('');

  // Sort (list view)
  const [sortField, setSortField] = useState<SortField>('savings');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  // Pagination
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 25;

  // Drawer
  const [selectedProspect, setSelectedProspect] = useState<Prospect | null>(null);

  // Loading states for actions
  const [sendingRelance, setSendingRelance] = useState<string | null>(null);

  // Add prospect manually
  const [showAddProspect, setShowAddProspect] = useState(false);
  const [addProspectLoading, setAddProspectLoading] = useState(false);
  const [addForm, setAddForm] = useState({
    email: '', address: '', postalCode: '', city: '',
    taxeActuelle: '', taxeEstimee: '', taxYear: '2026',
  });

  // ─── Data Fetching ─────────────────────────────────────────────────────────

  const { data: prospects = [], isLoading, refetch } = useQuery<Prospect[]>({
    queryKey: ['admin-prospects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('dossiers_taxe_fonciere')
        .select(`
          id, user_id, email, address, postal_code, city, status,
          created_at, updated_at, current_tax_amount, annexe_surfaces, property_type,
          owner_details!left(nom, prenom, telephone, mandate_signed_at)
        `)
        .or(`status.is.null,status.not.in.(${TERMINAL_STATUSES.join(',')})`)
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as Prospect[];
    },
    staleTime: 30_000,
  });

  const { data: auditLogs = [] } = useQuery<AuditEntry[]>({
    queryKey: ['admin-prospect-audit', selectedProspect?.user_id],
    queryFn: async () => {
      if (!selectedProspect) return [];
      const { data, error } = await supabase
        .from('audit_log')
        .select('id, action, data, timestamp_utc')
        .eq('user_id', selectedProspect.user_id)
        .in('action', ['ANALYSIS_EMAIL_SENT', 'REMINDER_1_SENT', 'REMINDER_2_SENT', 'MANDATE_EMAIL_SENT', 'RECLAMATION_SENT', 'RECLAMATION_SEND_FAILED'])
        .order('timestamp_utc', { ascending: false })
        .limit(20);
      if (error) throw error;
      return (data ?? []) as AuditEntry[];
    },
    enabled: !!selectedProspect,
    staleTime: 15_000,
  });

  // ─── KPIs ──────────────────────────────────────────────────────────────────

  const totalSavings = prospects.reduce((sum, p) => sum + (getPotentialSavings(p.annexe_surfaces) ?? 0), 0);
  const analyzedCount = prospects.filter(p => p.status === 'analyzed').length;
  const withoutRelance = prospects.filter(
    p => p.status === 'analyzed' && !p.annexe_surfaces?.reminder_sent && !p.annexe_surfaces?.reminder_opt_out
  ).length;
  const analyzedPct = prospects.length > 0 ? Math.round((analyzedCount / prospects.length) * 100) : 0;

  // ─── Filtering ─────────────────────────────────────────────────────────────

  const filtered = prospects.filter(p => {
    const s = p.annexe_surfaces;
    const savings = getPotentialSavings(s);

    if (search) {
      const q = search.toLowerCase();
      if (
        !p.email.toLowerCase().includes(q) &&
        !p.address.toLowerCase().includes(q) &&
        !p.city.toLowerCase().includes(q)
      ) return false;
    }

    if (filterStatus !== 'all' && p.status !== filterStatus) return false;

    if (filterRelance !== 'all') {
      if (filterRelance === 'none' && (s?.reminder_sent || s?.reminder_opt_out)) return false;
      if (filterRelance === 'r1' && !s?.reminder_sent) return false;
      if (filterRelance === 'r2' && !s?.reminder_2_sent) return false;
      if (filterRelance === 'optout' && !s?.reminder_opt_out) return false;
    }

    if (filterMinSavings) {
      const min = parseFloat(filterMinSavings);
      if (isNaN(min)) return true;
      if (savings === null || savings < min) return false;
    }

    return true;
  });

  // ─── Sorting (list view) ───────────────────────────────────────────────────

  const sorted = [...filtered].sort((a, b) => {
    let va: number, vb: number;
    if (sortField === 'savings') {
      va = getPotentialSavings(a.annexe_surfaces) ?? -1;
      vb = getPotentialSavings(b.annexe_surfaces) ?? -1;
    } else if (sortField === 'created_at') {
      va = new Date(a.created_at).getTime();
      vb = new Date(b.created_at).getTime();
    } else if (sortField === 'updated_at') {
      va = new Date(a.updated_at).getTime();
      vb = new Date(b.updated_at).getTime();
    } else {
      va = (a.status ?? '').localeCompare(b.status ?? '');
      vb = 0;
      return sortDir === 'asc' ? (a.status ?? '').localeCompare(b.status ?? '') : (b.status ?? '').localeCompare(a.status ?? '');
    }
    return sortDir === 'asc' ? va - vb : vb - va;
  });

  const paginated = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);

  // ─── Kanban groups ─────────────────────────────────────────────────────────

  const colA = filtered.filter(p =>
    p.status === 'created' || p.status === 'email_verified' ||
    p.status === 'account_created' || p.status === 'owner_info_completed' ||
    p.status === 'summary_reviewed' || p.status === 'evidence_submitted' ||
    p.status === 'pending' || p.status === null
  );

  const colB = filtered.filter(p =>
    p.status === 'analyzed' && !p.annexe_surfaces?.reminder_sent
  );

  const colC = filtered.filter(p =>
    p.status === 'analyzed' && p.annexe_surfaces?.reminder_sent === true
  );

  const colBSavings = colB.reduce((s, p) => s + (getPotentialSavings(p.annexe_surfaces) ?? 0), 0);
  const colCSavings = colC.reduce((s, p) => s + (getPotentialSavings(p.annexe_surfaces) ?? 0), 0);

  // ─── Actions ───────────────────────────────────────────────────────────────

  const handleAddProspect = async () => {
    const taxeActuelle = parseFloat(addForm.taxeActuelle);
    const taxeEstimee = parseFloat(addForm.taxeEstimee);
    const taxYear = parseInt(addForm.taxYear, 10);
    if (!addForm.email || !addForm.address || !addForm.postalCode || !addForm.city) {
      toast.error('Tous les champs adresse et email sont requis');
      return;
    }
    if (isNaN(taxeActuelle) || isNaN(taxeEstimee) || taxeActuelle <= 0 || taxeEstimee <= 0) {
      toast.error('Montants de taxe invalides');
      return;
    }
    if (taxeActuelle <= taxeEstimee) {
      toast.error('La taxe estimée doit être inférieure à la taxe actuelle');
      return;
    }
    setAddProspectLoading(true);
    try {
      const { error } = await supabase.functions.invoke('admin-create-prospect', {
        body: { email: addForm.email, address: addForm.address, postalCode: addForm.postalCode, city: addForm.city, taxeActuelle, taxeEstimee, taxYear },
      });
      if (error) throw error;
      toast.success(`Prospect ajouté : ${addForm.email}`);
      setShowAddProspect(false);
      setAddForm({ email: '', address: '', postalCode: '', city: '', taxeActuelle: '', taxeEstimee: '', taxYear: '2026' });
      queryClient.invalidateQueries({ queryKey: ['admin-prospects'] });
    } catch (err) {
      toast.error(`Échec : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    } finally {
      setAddProspectLoading(false);
    }
  };

  const sendRelance1 = async (prospect: Prospect) => {
    const s = prospect.annexe_surfaces;
    const savings = getPotentialSavings(s);
    if (!savings || savings <= 0) {
      toast.error('Économie potentielle nulle ou non calculée');
      return;
    }
    setSendingRelance(prospect.id + '_r1');
    try {
      const { error } = await supabase.functions.invoke('send-reminder-email', {
        body: { dossierId: prospect.id },
      });
      if (error) throw error;
      toast.success(`Relance 1 envoyée à ${prospect.email}`);
      queryClient.invalidateQueries({ queryKey: ['admin-prospects'] });
      if (selectedProspect?.id === prospect.id) {
        queryClient.invalidateQueries({ queryKey: ['admin-prospect-audit', prospect.user_id] });
      }
    } catch (err) {
      toast.error(`Échec : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    } finally {
      setSendingRelance(null);
    }
  };

  const sendRelance2 = async (prospect: Prospect) => {
    setSendingRelance(prospect.id + '_r2');
    try {
      const { error } = await supabase.functions.invoke('send-reminder-email-2', {
        body: { adminDossierId: prospect.id },
      });
      if (error) throw error;
      toast.success(`Relance 2 envoyée à ${prospect.email}`);
      queryClient.invalidateQueries({ queryKey: ['admin-prospects'] });
      if (selectedProspect?.id === prospect.id) {
        queryClient.invalidateQueries({ queryKey: ['admin-prospect-audit', prospect.user_id] });
      }
    } catch (err) {
      toast.error(`Échec : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    } finally {
      setSendingRelance(null);
    }
  };

  const deleteProspect = async (prospect: Prospect) => {
    if (!window.confirm(`Supprimer définitivement le prospect ${prospect.email} ?`)) return;
    try {
      await supabase.from('owner_details').delete().eq('dossier_id', prospect.id);
      const { data, error } = await supabase
        .from('dossiers_taxe_fonciere')
        .delete()
        .eq('id', prospect.id)
        .select('id');
      if (error) throw error;
      // RLS peut filtrer silencieusement le DELETE (error: null, 0 ligne) sans le signaler
      if (!data || data.length === 0) throw new Error('Suppression refusée (droits insuffisants)');
      toast.success('Prospect supprimé');
      if (selectedProspect?.id === prospect.id) setSelectedProspect(null);
      queryClient.setQueryData<Prospect[]>(['admin-prospects'], (old) =>
        (old ?? []).filter(p => p.id !== prospect.id)
      );
    } catch (err) {
      toast.error(`Échec : ${err instanceof Error ? err.message : 'Erreur inconnue'}`);
    }
  };

  // ─── Sort toggle ───────────────────────────────────────────────────────────

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
    setPage(0);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronsUpDown className="h-3 w-3 ml-1 opacity-40" />;
    return sortDir === 'asc' ? <ChevronUp className="h-3 w-3 ml-1" /> : <ChevronDown className="h-3 w-3 ml-1" />;
  };

  // ─── Sub-components ────────────────────────────────────────────────────────

  const StatusBadge = ({ status }: { status: string | null }) => {
    const s = status ?? 'pending';
    const label = STATUS_LABEL[s] ?? s;
    const color = STATUS_COLOR[s] ?? 'bg-gray-100 text-gray-600';
    return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${color}`}>{label}</span>;
  };

  const RelanceIcons = ({ s }: { s: AnnexeSurfaces | null }) => {
    const r1 = s?.reminder_sent === true;
    const r2 = s?.reminder_2_sent === true;
    const optout = s?.reminder_opt_out === true;
    return (
      <div className="flex items-center gap-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Mail className={`h-4 w-4 ${r1 ? (optout ? 'text-red-600' : 'text-green-600') : 'text-muted-foreground'}`} />
            </TooltipTrigger>
            <TooltipContent>{r1 ? (optout ? 'Opt-out après R1' : `R1 envoyée${s?.reminder_sent_at ? ' le ' + fmtDate(s.reminder_sent_at) : ''}`) : 'R1 non envoyée'}</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger>
              <Mail className={`h-4 w-4 ${r2 ? 'text-green-600' : 'text-muted-foreground'}`} />
            </TooltipTrigger>
            <TooltipContent>{r2 ? 'R2 envoyée' : 'R2 non envoyée'}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {optout && <XCircle className="h-3.5 w-3.5 text-red-400" />}
      </div>
    );
  };

  const ProspectCard = ({ prospect }: { prospect: Prospect }) => {
    const savings = getPotentialSavings(prospect.annexe_surfaces);
    const s = prospect.annexe_surfaces;
    const canR1 = prospect.status === 'analyzed' && !s?.reminder_sent && !s?.reminder_opt_out && savings !== null && savings > 0;
    const canR2 = isReminder2Available(s);
    const loadingR1 = sendingRelance === prospect.id + '_r1';
    const loadingR2 = sendingRelance === prospect.id + '_r2';

    return (
      <div
        className="bg-white rounded-lg border border-border p-3 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
        onClick={() => setSelectedProspect(prospect)}
      >
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <p className="text-sm font-medium truncate">{prospect.email}</p>
            <p className="text-xs text-muted-foreground truncate">{prospect.city} ({prospect.postal_code})</p>
          </div>
          <StatusBadge status={prospect.status} />
        </div>

        {savings !== null ? (
          <div className="flex items-center gap-1 mb-2">
            <TrendingUp className="h-3.5 w-3.5 text-green-600 flex-shrink-0" />
            <span className="text-sm font-bold text-green-600">{fmtEuro(savings)}/an</span>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground mb-2">Économie non calculée</p>
        )}

        {prospect.current_tax_amount && (
          <p className="text-xs text-muted-foreground mb-2">
            Taxe actuelle : <span className="font-medium">{fmtEuro(prospect.current_tax_amount)}</span>
          </p>
        )}

        <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
          <RelanceIcons s={s} />
          <div className="flex gap-1" onClick={e => e.stopPropagation()}>
            {canR1 && (
              <Button size="sm" variant="default" className="h-7 text-xs px-2" onClick={() => sendRelance1(prospect)} disabled={!!sendingRelance}>
                {loadingR1 ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Send className="h-3 w-3 mr-1" />R1</>}
              </Button>
            )}
            {s?.reminder_sent && canR2 && !s?.reminder_2_sent && (
              <Button size="sm" variant="outline" className="h-7 text-xs px-2" onClick={() => sendRelance2(prospect)} disabled={!!sendingRelance}>
                {loadingR2 ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Send className="h-3 w-3 mr-1" />R2</>}
              </Button>
            )}
            <Button size="sm" variant="ghost" className="h-7 text-xs px-2" asChild onClick={e => e.stopPropagation()}>
              <a href={`/contestation/${prospect.id}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
            <Button size="sm" variant="ghost" className="h-7 text-xs px-2 text-red-500 hover:bg-red-50" onClick={e => { e.stopPropagation(); deleteProspect(prospect); }} disabled={!!sendingRelance}>
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  // ─── Loading state ─────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/admin/reclamations')}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Pipeline Prospects</h1>
                <p className="text-sm text-muted-foreground">Conversion et suivi des relances</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => navigate('/admin/reporting')}>
                <BarChart3 className="h-4 w-4 mr-2" />
                Reporting
              </Button>
              <Button variant="outline" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Actualiser
              </Button>
              <Button variant="default" onClick={() => setShowAddProspect(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Ajouter
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Prospects actifs</span>
              </div>
              <p className="text-3xl font-bold">{prospects.length}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <Euro className="h-4 w-4 text-green-600" />
                <span className="text-xs text-muted-foreground">Économie potentielle</span>
              </div>
              <p className="text-3xl font-bold text-green-600">{fmtEuro(totalSavings)}</p>
              <p className="text-xs text-muted-foreground mt-1">total annuel</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-orange-500" />
                <span className="text-xs text-muted-foreground">Taux analysé</span>
              </div>
              <p className="text-3xl font-bold">{analyzedPct}%</p>
              <p className="text-xs text-muted-foreground mt-1">{analyzedCount} sur {prospects.length}</p>
            </CardContent>
          </Card>

          <Card className={withoutRelance > 0 ? 'border-orange-200 bg-orange-50' : ''}>
            <CardContent className="pt-4 pb-3">
              <div className="flex items-center gap-2 mb-1">
                <AlertCircle className={`h-4 w-4 ${withoutRelance > 0 ? 'text-orange-500' : 'text-muted-foreground'}`} />
                <span className="text-xs text-muted-foreground">Sans relance</span>
              </div>
              <p className={`text-3xl font-bold ${withoutRelance > 0 ? 'text-orange-600' : ''}`}>{withoutRelance}</p>
              <p className="text-xs text-muted-foreground mt-1">analysés non relancés</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center bg-card border rounded-lg p-3">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher email, adresse, ville…"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(0); }}
              className="pl-8 h-9"
            />
          </div>

          <Select value={filterStatus} onValueChange={v => { setFilterStatus(v); setPage(0); }}>
            <SelectTrigger className="w-[150px] h-9">
              <SelectValue placeholder="Statut" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="created">Créé</SelectItem>
              <SelectItem value="email_verified">Email vérifié</SelectItem>
              <SelectItem value="analyzed">Analysé</SelectItem>
              <SelectItem value="account_created">Compte créé</SelectItem>
              <SelectItem value="evidence_submitted">Preuves soumises</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterRelance} onValueChange={v => { setFilterRelance(v); setPage(0); }}>
            <SelectTrigger className="w-[160px] h-9">
              <SelectValue placeholder="Relances" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes relances</SelectItem>
              <SelectItem value="none">Aucune relance</SelectItem>
              <SelectItem value="r1">Relance 1 envoyée</SelectItem>
              <SelectItem value="r2">Relance 2 envoyée</SelectItem>
              <SelectItem value="optout">Opt-out</SelectItem>
            </SelectContent>
          </Select>

          <div className="relative">
            <Euro className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Économie min €"
              value={filterMinSavings}
              onChange={e => { setFilterMinSavings(e.target.value); setPage(0); }}
              className="pl-8 h-9 w-[140px]"
              type="number"
              min="0"
            />
          </div>

          {(search || filterStatus !== 'all' || filterRelance !== 'all' || filterMinSavings) && (
            <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setFilterStatus('all'); setFilterRelance('all'); setFilterMinSavings(''); setPage(0); }}>
              Réinitialiser
            </Button>
          )}

          <span className="text-xs text-muted-foreground ml-auto">{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</span>
        </div>

        {/* Tabs: Kanban / Liste */}
        <Tabs defaultValue="kanban">
          <TabsList>
            <TabsTrigger value="kanban">Pipeline Kanban</TabsTrigger>
            <TabsTrigger value="list">Vue Liste</TabsTrigger>
          </TabsList>

          {/* ── Kanban ── */}
          <TabsContent value="kanban">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">

              {/* Colonne A — À analyser */}
              <div className="bg-muted/40 rounded-xl p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">À analyser</h3>
                  <Badge variant="secondary">{colA.length}</Badge>
                </div>
                {colA.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-6">Aucun prospect</p>
                )}
                {colA.map(p => <ProspectCard key={p.id} prospect={p} />)}
              </div>

              {/* Colonne B — Analysé sans relance */}
              <div className="bg-orange-50/60 rounded-xl p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-orange-700 uppercase tracking-wide">Analysé · Sans relance</h3>
                  <div className="flex items-center gap-2">
                    {colBSavings > 0 && (
                      <span className="text-xs font-semibold text-green-600">{fmtEuro(colBSavings)}</span>
                    )}
                    <Badge className="bg-orange-100 text-orange-700 border-orange-200">{colB.length}</Badge>
                  </div>
                </div>
                {colB.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-6">Aucun prospect en attente</p>
                )}
                {colB.map(p => <ProspectCard key={p.id} prospect={p} />)}
              </div>

              {/* Colonne C — Relancé en attente */}
              <div className="bg-blue-50/60 rounded-xl p-3 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-blue-700 uppercase tracking-wide">Relancé · En attente</h3>
                  <div className="flex items-center gap-2">
                    {colCSavings > 0 && (
                      <span className="text-xs font-semibold text-green-600">{fmtEuro(colCSavings)}</span>
                    )}
                    <Badge className="bg-blue-100 text-blue-700 border-blue-200">{colC.length}</Badge>
                  </div>
                </div>
                {colC.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-6">Aucun prospect relancé</p>
                )}
                {colC.map(p => <ProspectCard key={p.id} prospect={p} />)}
              </div>

            </div>
          </TabsContent>

          {/* ── Liste ── */}
          <TabsContent value="list">
            <div className="mt-4 rounded-lg border bg-card overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Prospect</TableHead>
                    <TableHead>
                      <button className="flex items-center text-xs font-medium" onClick={() => toggleSort('status')}>
                        Statut <SortIcon field="status" />
                      </button>
                    </TableHead>
                    <TableHead>
                      <button className="flex items-center text-xs font-medium" onClick={() => toggleSort('savings')}>
                        Économie pot. <SortIcon field="savings" />
                      </button>
                    </TableHead>
                    <TableHead>Taxe actuelle</TableHead>
                    <TableHead>Relances</TableHead>
                    <TableHead>
                      <button className="flex items-center text-xs font-medium" onClick={() => toggleSort('updated_at')}>
                        Dernière activité <SortIcon field="updated_at" />
                      </button>
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                        Aucun prospect correspondant aux filtres
                      </TableCell>
                    </TableRow>
                  )}
                  {paginated.map(p => {
                    const savings = getPotentialSavings(p.annexe_surfaces);
                    const s = p.annexe_surfaces;
                    const canR1 = p.status === 'analyzed' && !s?.reminder_sent && !s?.reminder_opt_out && savings !== null && savings > 0;
                    const canR2 = isReminder2Available(s);
                    return (
                      <TableRow
                        key={p.id}
                        className="cursor-pointer hover:bg-muted/40"
                        onClick={() => setSelectedProspect(p)}
                      >
                        <TableCell>
                          <div>
                            <p className="text-sm font-medium">{p.email}</p>
                            <p className="text-xs text-muted-foreground">{p.city} · {p.postal_code}</p>
                          </div>
                        </TableCell>
                        <TableCell><StatusBadge status={p.status} /></TableCell>
                        <TableCell>
                          {savings !== null ? (
                            <span className="text-sm font-bold text-green-600">{fmtEuro(savings)}/an</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {p.current_tax_amount ? fmtEuro(p.current_tax_amount) : '—'}
                        </TableCell>
                        <TableCell><RelanceIcons s={s} /></TableCell>
                        <TableCell>
                          <span className="text-xs text-muted-foreground">{fmtRelative(p.updated_at)}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-end gap-1" onClick={e => e.stopPropagation()}>
                            {canR1 && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button size="sm" variant="default" className="h-7 text-xs px-2"
                                      onClick={() => sendRelance1(p)} disabled={!!sendingRelance}>
                                      {sendingRelance === p.id + '_r1' ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Send className="h-3 w-3 mr-1" />R1</>}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Envoyer relance 1</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}
                            {s?.reminder_sent && canR2 && !s?.reminder_2_sent && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button size="sm" variant="outline" className="h-7 text-xs px-2"
                                      onClick={() => sendRelance2(p)} disabled={!!sendingRelance}>
                                      {sendingRelance === p.id + '_r2' ? <Loader2 className="h-3 w-3 animate-spin" /> : <><Send className="h-3 w-3 mr-1" />R2</>}
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>Envoyer relance 2 (J+3 écoulé)</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}
                            {!canR1 && s?.reminder_sent && !canR2 && !s?.reminder_2_sent && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span>
                                      <Button size="sm" variant="outline" className="h-7 text-xs px-2" disabled>
                                        <Clock className="h-3 w-3 mr-1" />R2
                                      </Button>
                                    </span>
                                  </TooltipTrigger>
                                  <TooltipContent>R2 disponible J+3 après R1</TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0" asChild>
                              <a href={`/contestation/${p.id}`} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between px-4 py-3 border-t">
                  <p className="text-xs text-muted-foreground">
                    {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, sorted.length)} sur {sorted.length}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setPage(p => p - 1)} disabled={page === 0}>Précédent</Button>
                    <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= totalPages - 1}>Suivant</Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* ── Drawer Détail ── */}
      <Sheet open={!!selectedProspect} onOpenChange={open => { if (!open) setSelectedProspect(null); }}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          {selectedProspect && (() => {
            const p = selectedProspect;
            const s = p.annexe_surfaces;
            const savings = getPotentialSavings(s);
            const owner = p.owner_details?.[0];
            const canR1 = p.status === 'analyzed' && !s?.reminder_sent && !s?.reminder_opt_out && savings !== null && savings > 0;
            const canR2 = isReminder2Available(s);
            const taxActuelle = s?.rvl_result?.taxActuelle ?? s?.vlc_result?.taxActuelle ?? p.current_tax_amount;
            const taxEstimee = s?.rvl_result?.taxEstimee ?? s?.vlc_result?.taxEstimee;

            return (
              <>
                <SheetHeader className="mb-4">
                  <SheetTitle className="flex items-center gap-2 flex-wrap">
                    <span className="truncate">{p.email}</span>
                    <StatusBadge status={p.status} />
                  </SheetTitle>
                  {owner && (
                    <p className="text-sm text-muted-foreground">
                      {owner.prenom} {owner.nom}{owner.telephone ? ` · ${owner.telephone}` : ''}
                    </p>
                  )}
                </SheetHeader>

                {/* Propriété */}
                <section className="mb-5">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Propriété</h4>
                  <Card>
                    <CardContent className="pt-3 pb-3 space-y-1 text-sm">
                      <p>{p.address}</p>
                      <p className="text-muted-foreground">{p.city} {p.postal_code}</p>
                      {p.property_type && <p className="text-muted-foreground capitalize">{p.property_type}</p>}
                    </CardContent>
                  </Card>
                </section>

                {/* Calcul économie */}
                {(savings !== null || taxActuelle) && (
                  <section className="mb-5">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Calcul fiscal</h4>
                    <Card>
                      <CardContent className="pt-3 pb-3">
                        <div className="space-y-2 text-sm">
                          {taxActuelle && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Taxe actuelle</span>
                              <span className="font-medium">{fmtEuro(taxActuelle)}</span>
                            </div>
                          )}
                          {taxEstimee && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Taxe estimée corrigée</span>
                              <span className="font-medium">{fmtEuro(taxEstimee)}</span>
                            </div>
                          )}
                          {savings !== null && (
                            <>
                              <div className="flex justify-between border-t pt-2">
                                <span className="font-medium">Économie annuelle</span>
                                <span className="font-bold text-green-600">{fmtEuro(savings)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Économie × 4 ans</span>
                                <span className="font-bold text-green-600">{fmtEuro(savings * 4)}</span>
                              </div>
                            </>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </section>
                )}

                {/* Timeline emails */}
                <section className="mb-5">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Timeline emails</h4>

                  {/* Flags depuis annexe_surfaces */}
                  <div className="space-y-2 mb-3">
                    {s?.reminder_sent && s.reminder_sent_at && (
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span>Relance 1 envoyée le {fmtDate(s.reminder_sent_at)}</span>
                      </div>
                    )}
                    {s?.reminder_2_sent && (
                      <div className="flex items-center gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                        <span>Relance 2 envoyée</span>
                      </div>
                    )}
                    {s?.reminder_opt_out && (
                      <div className="flex items-center gap-2 text-sm">
                        <XCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                        <span className="text-red-600">Prospect opt-out des relances</span>
                      </div>
                    )}
                  </div>

                  {/* Audit log */}
                  {auditLogs.length > 0 ? (
                    <div className="space-y-2">
                      {auditLogs.map(log => (
                        <div key={log.id} className="flex items-start gap-2 text-sm">
                          <Mail className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-medium">{ACTION_LABEL[log.action] ?? log.action}</p>
                            <p className="text-xs text-muted-foreground">{fmtDate(log.timestamp_utc)} · {format(new Date(log.timestamp_utc), 'HH:mm')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Aucun log email trouvé</p>
                  )}
                </section>

                {/* Actions */}
                <section className="mb-5 space-y-2">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Actions</h4>
                  {canR1 && (
                    <Button className="w-full" onClick={() => sendRelance1(p)} disabled={!!sendingRelance}>
                      {sendingRelance === p.id + '_r1' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                      Envoyer Relance 1
                    </Button>
                  )}
                  {s?.reminder_sent && canR2 && !s?.reminder_2_sent && (
                    <Button variant="outline" className="w-full" onClick={() => sendRelance2(p)} disabled={!!sendingRelance}>
                      {sendingRelance === p.id + '_r2' ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                      Envoyer Relance 2
                    </Button>
                  )}
                  {s?.reminder_sent && !canR2 && !s?.reminder_2_sent && (
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="block">
                            <Button variant="outline" className="w-full" disabled>
                              <Clock className="h-4 w-4 mr-2" />
                              Relance 2 — J+3 non écoulé
                            </Button>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          Disponible 72h après la relance 1
                          {s.reminder_sent_at && ` (le ${fmtDate(s.reminder_sent_at)})`}
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  )}
                  {!canR1 && !s?.reminder_sent && p.status !== 'analyzed' && (
                    <p className="text-xs text-muted-foreground">Relances disponibles après analyse du dossier</p>
                  )}
                  {!canR1 && p.status === 'analyzed' && savings === null && (
                    <p className="text-xs text-muted-foreground">Économie non calculée — relance impossible</p>
                  )}
                </section>

                {/* Lien dossier */}
                <Button variant="ghost" className="w-full" asChild>
                  <a href={`/contestation/${p.id}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ouvrir le dossier complet
                  </a>
                </Button>

                <Button variant="ghost" className="w-full text-red-500 hover:bg-red-50 hover:text-red-600 mt-1" onClick={() => deleteProspect(p)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer ce prospect
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  Créé le {fmtDate(p.created_at)} · Modifié {fmtRelative(p.updated_at)}
                </p>
              </>
            );
          })()}
        </SheetContent>
      </Sheet>

      {/* ── Add Prospect Sheet ─────────────────────────────────────────────── */}
      <Sheet open={showAddProspect} onOpenChange={setShowAddProspect}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Ajouter un prospect manuellement</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-1">
              <Label htmlFor="ap-email">Email *</Label>
              <Input id="ap-email" type="email" placeholder="prenom.nom@exemple.fr" value={addForm.email}
                onChange={e => setAddForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ap-address">Adresse *</Label>
              <Input id="ap-address" placeholder="4 Avenue René Cassin" value={addForm.address}
                onChange={e => setAddForm(f => ({ ...f, address: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="ap-postal">Code postal *</Label>
                <Input id="ap-postal" placeholder="63240" value={addForm.postalCode}
                  onChange={e => setAddForm(f => ({ ...f, postalCode: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ap-city">Ville *</Label>
                <Input id="ap-city" placeholder="Mont-Dore" value={addForm.city}
                  onChange={e => setAddForm(f => ({ ...f, city: e.target.value }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="ap-actuelle">Taxe déclarée (€) *</Label>
                <Input id="ap-actuelle" type="number" placeholder="542" value={addForm.taxeActuelle}
                  onChange={e => setAddForm(f => ({ ...f, taxeActuelle: e.target.value }))} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="ap-estimee">Taxe estimée (€) *</Label>
                <Input id="ap-estimee" type="number" placeholder="456" value={addForm.taxeEstimee}
                  onChange={e => setAddForm(f => ({ ...f, taxeEstimee: e.target.value }))} />
              </div>
            </div>
            {addForm.taxeActuelle && addForm.taxeEstimee && !isNaN(parseFloat(addForm.taxeActuelle)) && !isNaN(parseFloat(addForm.taxeEstimee)) && (
              <p className="text-sm font-medium text-green-600">
                Écart : +{(parseFloat(addForm.taxeActuelle) - parseFloat(addForm.taxeEstimee)).toFixed(0)} €/an
              </p>
            )}
            <div className="space-y-1">
              <Label htmlFor="ap-year">Année fiscale</Label>
              <Input id="ap-year" type="number" placeholder="2026" value={addForm.taxYear}
                onChange={e => setAddForm(f => ({ ...f, taxYear: e.target.value }))} />
            </div>
          </div>
          <SheetFooter>
            <Button variant="outline" onClick={() => setShowAddProspect(false)} disabled={addProspectLoading}>
              Annuler
            </Button>
            <Button onClick={handleAddProspect} disabled={addProspectLoading}>
              {addProspectLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Plus className="h-4 w-4 mr-2" />}
              Créer le prospect
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default AdminProspects;
