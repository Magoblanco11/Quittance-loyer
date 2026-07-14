import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, RefreshCw, Loader2, ChevronRight, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { startOfWeek, format, subWeeks, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import EmailHealthCard from '@/components/admin/EmailHealthCard';

interface FunnelStep {
  label: string;
  count: number;
  pct: number;
}

interface DeptRow {
  dept: string;
  dossiers: number;
  mandats: number;
  taxeMoy: number;
  potentielTotal: number;
  pct: number;
}

interface TypeRow {
  type: string;
  label: string;
  count: number;
  taxeMoy: number;
}

interface WeekPoint {
  week: string;
  count: number;
}

interface Finances {
  totalDegrevement: number;
  totalCommission: number;
  commissionMoyenne: number;
  tauxSucces: number;
}

interface AbandonedDossier {
  id: string;
  address: string;
  city: string;
  created_at: string;
  updated_at: string;
  status: string | null;
  current_tax_amount: number;
  daysInactive: number;
  hasNegativeGap: boolean;
}

interface CronHealth {
  failing_count: number;
  total_count: number;
  last_status: number | null;
  checked_at: string;
}

const TYPE_LABELS: Record<string, string> = {
  house: 'Maison',
  apartment: 'Appartement',
  commercial: 'Local commercial',
};

const FUNNEL_COLORS = [
  'hsl(var(--primary))',
  'hsl(210 80% 55%)',
  'hsl(200 70% 50%)',
  'hsl(180 65% 45%)',
  'hsl(170 65% 45%)',
  'hsl(45 90% 50%)',
  'hsl(130 60% 45%)',
  'hsl(100 50% 40%)',
];

const STATUS_LABELS: Record<string, string> = {
  pending: 'En attente',
  account_created: 'Compte créé',
  owner_info_completed: 'Infos proprio',
  summary_reviewed: 'Récapitulatif',
  evidence_submitted: 'Preuves',
  mandate_signed: 'Mandat signé',
  email_verified: 'Email vérifié',
};

// Ordered statuses for funnel progression
const FUNNEL_STATUSES = [
  'account_created',
  'owner_info_completed', 
  'summary_reviewed',
  'evidence_submitted',
  'mandate_signed',
];

const AdminReporting: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [funnel, setFunnel] = useState<FunnelStep[]>([]);
  const [depts, setDepts] = useState<DeptRow[]>([]);
  const [types, setTypes] = useState<TypeRow[]>([]);
  const [timeline, setTimeline] = useState<WeekPoint[]>([]);
  const [finances, setFinances] = useState<Finances>({ totalDegrevement: 0, totalCommission: 0, commissionMoyenne: 0, tauxSucces: 0 });
  const [abandonedDossiers, setAbandonedDossiers] = useState<AbandonedDossier[]>([]);
  const [abandonStats, setAbandonStats] = useState<Record<string, number>>({});
  const [cronHealth, setCronHealth] = useState<CronHealth | null>(null);

  useEffect(() => {
    checkAdminAndLoad();
  }, []);

  const checkAdminAndLoad = async () => {
    try {
      await loadData();
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const hasReachedStatus = (dossierStatus: string | null, targetStatus: string): boolean => {
    if (!dossierStatus) return false;
    const dossierIndex = FUNNEL_STATUSES.indexOf(dossierStatus);
    const targetIndex = FUNNEL_STATUSES.indexOf(targetStatus);
    if (dossierIndex === -1 || targetIndex === -1) return false;
    return dossierIndex >= targetIndex;
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [dossiersRes, ownersRes, reclamationsRes, cronHealthRes] = await Promise.all([
        supabase.from('dossiers_taxe_fonciere').select('id, status, postal_code, property_type, current_tax_amount, created_at, updated_at, email_verified, address, city, annexe_surfaces'),
        supabase.from('owner_details').select('dossier_id, mandate_status'),
        supabase.from('reclamations').select('id, statut, montant_degrevement, commission_calculee'),
        (supabase as any).from('cron_health_log').select('failing_count, total_count, last_status, checked_at').order('checked_at', { ascending: false }).limit(1).maybeSingle(),
      ]);

      const dossiers = dossiersRes.data || [];
      const owners = ownersRes.data || [];
      const reclamations = reclamationsRes.data || [];
      setCronHealth((cronHealthRes as { data: CronHealth | null }).data ?? null);

      // === ENRICHED FUNNEL ===
      const totalDossiers = dossiers.length;
      const accountCreated = dossiers.filter(d => hasReachedStatus(d.status, 'account_created')).length;
      const ownerInfoCompleted = dossiers.filter(d => hasReachedStatus(d.status, 'owner_info_completed')).length;
      const summaryReviewed = dossiers.filter(d => hasReachedStatus(d.status, 'summary_reviewed')).length;
      const evidenceSubmitted = dossiers.filter(d => hasReachedStatus(d.status, 'evidence_submitted')).length;
      const mandatSigned = dossiers.filter(d => d.status === 'mandate_signed').length;
      const reclamationsEnvoyees = reclamations.filter(r => r.statut === 'envoye' || r.statut === 'repondu').length;
      const degrevements = reclamations.filter(r => r.montant_degrevement && r.montant_degrevement > 0).length;

      const funnelData: FunnelStep[] = [
        { label: 'Dossiers créés', count: totalDossiers, pct: 100 },
        { label: 'Compte', count: accountCreated, pct: totalDossiers > 0 ? (accountCreated / totalDossiers) * 100 : 0 },
        { label: 'Infos proprio', count: ownerInfoCompleted, pct: totalDossiers > 0 ? (ownerInfoCompleted / totalDossiers) * 100 : 0 },
        { label: 'Récapitulatif', count: summaryReviewed, pct: totalDossiers > 0 ? (summaryReviewed / totalDossiers) * 100 : 0 },
        { label: 'Preuves', count: evidenceSubmitted, pct: totalDossiers > 0 ? (evidenceSubmitted / totalDossiers) * 100 : 0 },
        { label: 'Mandat signé', count: mandatSigned, pct: totalDossiers > 0 ? (mandatSigned / totalDossiers) * 100 : 0 },
        { label: 'Réclam. envoyée', count: reclamationsEnvoyees, pct: totalDossiers > 0 ? (reclamationsEnvoyees / totalDossiers) * 100 : 0 },
        { label: 'Dégrèvement', count: degrevements, pct: totalDossiers > 0 ? (degrevements / totalDossiers) * 100 : 0 },
      ];
      setFunnel(funnelData);

      // === ABANDONED DOSSIERS ===
      const now = new Date();
      const staleThresholdDays = 7;
      const terminalStatuses = new Set(['mandate_signed']);
      const reclamationDossierIds = new Set(reclamations.map(r => (r as any).dossier_id).filter(Boolean));

      const abandoned: AbandonedDossier[] = dossiers
        .filter(d => {
          // Not in a terminal status and not linked to a reclamation
          if (terminalStatuses.has(d.status || '')) return false;
          if (reclamationDossierIds.has(d.id)) return false;
          // Inactive for more than threshold
          const daysSinceUpdate = differenceInDays(now, new Date(d.updated_at));
          return daysSinceUpdate >= staleThresholdDays;
        })
        .map(d => {
          // Check for negative gap in annexe_surfaces (where VLC result may be stored)
          const annexe = d.annexe_surfaces as any;
          const hasNegativeGap = annexe?.rvl_result?.abandon_reason === 'ecart_negatif';
          
          return {
            id: d.id,
            address: d.address,
            city: d.city,
            created_at: d.created_at,
            updated_at: d.updated_at,
            status: d.status,
            current_tax_amount: d.current_tax_amount,
            daysInactive: differenceInDays(now, new Date(d.updated_at)),
            hasNegativeGap,
          };
        })
        .sort((a, b) => b.daysInactive - a.daysInactive);

      setAbandonedDossiers(abandoned);

      // Abandon stats by status
      const stats: Record<string, number> = {};
      for (const d of abandoned) {
        const key = d.status || 'pending';
        stats[key] = (stats[key] || 0) + 1;
      }
      setAbandonStats(stats);

      // === DÉPARTEMENTS ===
      const deptMap = new Map<string, { count: number; mandats: number; totalTax: number }>();
      const ownerDossierIds = new Set(owners.filter(o => o.mandate_status === 'signed').map(o => o.dossier_id));

      for (const d of dossiers) {
        const dept = d.postal_code?.substring(0, 2) || '??';
        const existing = deptMap.get(dept) || { count: 0, mandats: 0, totalTax: 0 };
        existing.count++;
        existing.totalTax += Number(d.current_tax_amount) || 0;
        if (ownerDossierIds.has(d.id)) existing.mandats++;
        deptMap.set(dept, existing);
      }

      const deptsData: DeptRow[] = Array.from(deptMap.entries())
        .map(([dept, v]) => ({
          dept,
          dossiers: v.count,
          mandats: v.mandats,
          taxeMoy: v.count > 0 ? Math.round(v.totalTax / v.count) : 0,
          potentielTotal: Math.round(v.totalTax),
          pct: totalDossiers > 0 ? Math.round((v.count / totalDossiers) * 100) : 0,
        }))
        .sort((a, b) => b.dossiers - a.dossiers);
      setDepts(deptsData);

      // === TYPES ===
      const typeMap = new Map<string, { count: number; totalTax: number }>();
      for (const d of dossiers) {
        const t = d.property_type || 'unknown';
        const existing = typeMap.get(t) || { count: 0, totalTax: 0 };
        existing.count++;
        existing.totalTax += Number(d.current_tax_amount) || 0;
        typeMap.set(t, existing);
      }
      const typesData: TypeRow[] = Array.from(typeMap.entries())
        .map(([type, v]) => ({
          type,
          label: TYPE_LABELS[type] || type,
          count: v.count,
          taxeMoy: v.count > 0 ? Math.round(v.totalTax / v.count) : 0,
        }))
        .sort((a, b) => b.count - a.count);
      setTypes(typesData);

      // === TIMELINE (12 dernières semaines) ===
      const weekMap = new Map<string, number>();
      for (let i = 11; i >= 0; i--) {
        const weekStart = startOfWeek(subWeeks(now, i), { weekStartsOn: 1 });
        weekMap.set(format(weekStart, 'yyyy-MM-dd'), 0);
      }
      for (const d of dossiers) {
        const weekStart = startOfWeek(new Date(d.created_at), { weekStartsOn: 1 });
        const key = format(weekStart, 'yyyy-MM-dd');
        if (weekMap.has(key)) {
          weekMap.set(key, (weekMap.get(key) || 0) + 1);
        }
      }
      const timelineData: WeekPoint[] = Array.from(weekMap.entries()).map(([week, count]) => ({
        week: format(new Date(week), 'dd MMM', { locale: fr }),
        count,
      }));
      setTimeline(timelineData);

      // === FINANCES ===
      const totalDeg = reclamations.reduce((s, r) => s + (Number(r.montant_degrevement) || 0), 0);
      const totalCom = reclamations.reduce((s, r) => s + (Number(r.commission_calculee) || 0), 0);
      const recWithDeg = reclamations.filter(r => r.montant_degrevement && r.montant_degrevement > 0);
      setFinances({
        totalDegrevement: Math.round(totalDeg),
        totalCommission: Math.round(totalCom),
        commissionMoyenne: recWithDeg.length > 0 ? Math.round(totalCom / recWithDeg.length) : 0,
        tauxSucces: reclamationsEnvoyees > 0 ? Math.round((degrevements / reclamationsEnvoyees) * 100) : 0,
      });

    } catch (error) {
      console.error('Error loading reporting data:', error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const maxTypeCount = Math.max(...types.map(t => t.count), 1);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={() => navigate('/admin/reclamations')}>
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div>
                <h1 className="text-xl font-bold">Reporting</h1>
                <p className="text-sm text-muted-foreground">Chiffres clés de l'activité</p>
              </div>
            </div>
            <Button variant="outline" onClick={loadData}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualiser
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-8">
        {/* ALERTE SANTÉ CRONS — appels cron->Edge Functions en échec (ex. 401) */}
        {cronHealth && cronHealth.failing_count > 0 && (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-4 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold text-destructive">
                Alerte CRON : {cronHealth.failing_count} appel(s) HTTP en échec sur 48 h
              </p>
              <p className="text-sm text-muted-foreground">
                Dernier statut {cronHealth.last_status ?? 'inconnu'} · vérifié le{' '}
                {format(new Date(cronHealth.checked_at), 'dd/MM/yyyy HH:mm', { locale: fr })}.
                Vérifier le secret Vault <code>cron_service_role_key</code> et{' '}
                <code>net._http_response</code>.
              </p>
            </div>
          </div>
        )}

        {/* SANTÉ EMAILS — diagnostic Resend en un clic (clé, domaine, envoi test) */}
        <EmailHealthCard />

        {/* FUNNEL */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Funnel de conversion</h2>
          <div className="flex flex-wrap items-stretch gap-2">
            {funnel.map((step, i) => (
              <React.Fragment key={step.label}>
                <Card className="flex-1 min-w-[110px]">
                  <CardContent className="pt-4 pb-3 text-center">
                    <p className="text-2xl font-bold">{step.count}</p>
                    <p className="text-xs text-muted-foreground mt-1">{step.label}</p>
                    <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${step.pct}%`, backgroundColor: FUNNEL_COLORS[i % FUNNEL_COLORS.length] }}
                      />
                    </div>
                    <p className="text-xs font-medium mt-1" style={{ color: FUNNEL_COLORS[i % FUNNEL_COLORS.length] }}>
                      {step.pct.toFixed(1)}%
                    </p>
                  </CardContent>
                </Card>
                {i < funnel.length - 1 && (
                  <div className="flex items-center text-muted-foreground">
                    <ChevronRight className="h-4 w-4" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </section>

        {/* ABANDONED DOSSIERS */}
        <section>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Dossiers abandonnés
            <Badge variant="secondary">{abandonedDossiers.length}</Badge>
          </h2>

          {/* Abandon stats by status */}
          {Object.keys(abandonStats).length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {Object.entries(abandonStats)
                .sort((a, b) => b[1] - a[1])
                .map(([status, count]) => (
                  <Badge key={status} variant="outline" className="text-sm">
                    {STATUS_LABELS[status] || status}: {count}
                  </Badge>
                ))}
            </div>
          )}

          <Card>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Adresse</TableHead>
                    <TableHead>Créé le</TableHead>
                    <TableHead>Dernier statut</TableHead>
                    <TableHead className="text-right">Taxe</TableHead>
                    <TableHead className="text-right">Jours inactifs</TableHead>
                    <TableHead>Motif</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {abandonedDossiers.slice(0, 50).map(d => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium max-w-[200px] truncate">
                        {d.address}, {d.city}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {format(new Date(d.created_at), 'dd/MM/yyyy', { locale: fr })}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="text-xs">
                          {STATUS_LABELS[d.status || 'pending'] || d.status || 'pending'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(d.current_tax_amount).toLocaleString('fr-FR')} €
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={d.daysInactive > 30 ? 'text-destructive font-semibold' : 'text-muted-foreground'}>
                          {d.daysInactive}j
                        </span>
                      </TableCell>
                      <TableCell>
                        {d.hasNegativeGap && (
                          <Badge variant="outline" className="text-xs border-blue-300 text-blue-700 dark:text-blue-400">
                            Écart négatif
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {abandonedDossiers.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        Aucun dossier abandonné détecté (seuil : 7 jours d'inactivité)
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {abandonedDossiers.length > 50 && (
                <p className="text-xs text-muted-foreground text-center mt-2">
                  Affichage des 50 premiers sur {abandonedDossiers.length}
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        {/* DÉPARTEMENTS + TYPES */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Départements */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Répartition géographique</h2>
            <Card>
              <CardContent className="pt-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Dept</TableHead>
                      <TableHead className="text-right">Dossiers</TableHead>
                      <TableHead className="text-right">Mandats</TableHead>
                      <TableHead className="text-right">Taxe moy.</TableHead>
                      <TableHead className="text-right">Potentiel</TableHead>
                      <TableHead className="text-right">%</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {depts.map(d => (
                      <TableRow key={d.dept}>
                        <TableCell className="font-medium">{d.dept}</TableCell>
                        <TableCell className="text-right">{d.dossiers}</TableCell>
                        <TableCell className="text-right">{d.mandats}</TableCell>
                        <TableCell className="text-right">{d.taxeMoy.toLocaleString('fr-FR')} €</TableCell>
                        <TableCell className="text-right">{d.potentielTotal.toLocaleString('fr-FR')} €</TableCell>
                        <TableCell className="text-right text-muted-foreground">{d.pct}%</TableCell>
                      </TableRow>
                    ))}
                    {depts.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">Aucune donnée</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </section>

          {/* Types de bien */}
          <section>
            <h2 className="text-lg font-semibold mb-4">Types de bien</h2>
            <Card>
              <CardContent className="pt-4 space-y-4">
                {types.map(t => (
                  <div key={t.type}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium">{t.label}</span>
                      <span className="text-muted-foreground">{t.count} dossiers · {t.taxeMoy.toLocaleString('fr-FR')} € moy.</span>
                    </div>
                    <div className="h-6 rounded bg-muted overflow-hidden">
                      <div
                        className="h-full rounded bg-primary transition-all"
                        style={{ width: `${(t.count / maxTypeCount) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
                {types.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Aucune donnée</p>
                )}
              </CardContent>
            </Card>
          </section>
        </div>

        {/* TIMELINE */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Évolution (12 dernières semaines)</h2>
          <Card>
            <CardContent className="pt-4">
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={timeline}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="week" className="text-xs" tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis allowDecimals={false} tick={{ fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      labelStyle={{ color: 'hsl(var(--foreground))' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="count"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: 'hsl(var(--primary))', r: 4 }}
                      name="Dossiers"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* FINANCES */}
        <section>
          <h2 className="text-lg font-semibold mb-4">Finances</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl font-bold">{finances.totalDegrevement.toLocaleString('fr-FR')} €</p>
                <p className="text-xs text-muted-foreground mt-1">Total dégrèvements</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl font-bold">{finances.totalCommission.toLocaleString('fr-FR')} €</p>
                <p className="text-xs text-muted-foreground mt-1">Commissions totales</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl font-bold">{finances.commissionMoyenne.toLocaleString('fr-FR')} €</p>
                <p className="text-xs text-muted-foreground mt-1">Commission moy./dossier</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <p className="text-2xl font-bold">{finances.tauxSucces}%</p>
                <p className="text-xs text-muted-foreground mt-1">Taux de succès</p>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>
    </div>
  );
};

export default AdminReporting;
