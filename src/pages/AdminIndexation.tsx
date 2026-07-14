import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, RefreshCw, Loader2, ExternalLink, CheckCircle2, AlertTriangle, HelpCircle } from "lucide-react";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";
import { fr } from "date-fns/locale";

const SITE = "https://www.ma-taxe-fonciere.fr";

// Routes éditoriales (guides) — copiées depuis scripts/seoRoutes.ts pour éviter
// de bundler ce fichier build-only dans l'app.
const GUIDE_PATHS = [
  "/guides",
  "/guide/taxe-fonciere-2026",
  "/guide/contester-taxe-fonciere",
  "/guide/valeur-locative-cadastrale",
  "/guide/calcul-taxe-fonciere",
  "/guide/exoneration-taxe-fonciere",
  "/guide/taxe-fonciere-trop-elevee",
  "/guide/comment-lire-avis-taxe-fonciere",
  "/guide/surface-ponderee",
  "/guide/delais-contestation-taxe-fonciere",
  "/guide/teom-contestation",
  "/guide/taxe-fonciere-proprietes-baties",
  "/guide/resultats-contestation",
  "/guide/taxe-fonciere-seniors-exoneration",
  "/guide/taxe-fonciere-locataire",
  "/guide/exoneration-renovation-energetique",
  "/guide/degrevement-taxe-fonciere",
];

interface Inspection {
  url: string;
  ok: boolean;
  verdict?: string;
  coverageState?: string;
  indexingState?: string;
  lastCrawlTime?: string;
  pageFetchState?: string;
  robotsTxtState?: string;
  error?: string;
}

interface RunResult {
  sitemap: { ok: boolean; status: number; detail?: string };
  bing: { ok: boolean; status: number };
  inspections: Inspection[];
  inspectedCount: number;
  timestamp: string;
}

const STORAGE_KEY = "admin_indexation_last_run_v1";

function verdictBadge(insp: Inspection) {
  if (!insp.ok) {
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertTriangle className="h-3 w-3" /> Erreur API
      </Badge>
    );
  }
  const v = insp.verdict ?? "UNKNOWN";
  if (v === "PASS") {
    return (
      <Badge className="gap-1 bg-emerald-600 hover:bg-emerald-700">
        <CheckCircle2 className="h-3 w-3" /> Indexée
      </Badge>
    );
  }
  if (v === "FAIL") {
    return (
      <Badge variant="destructive" className="gap-1">
        <AlertTriangle className="h-3 w-3" /> Échec
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <HelpCircle className="h-3 w-3" /> {v}
    </Badge>
  );
}

export default function AdminIndexation() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [lastRunAt, setLastRunAt] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ranAt: string; result: RunResult };
        setResult(parsed.result);
        setLastRunAt(parsed.ranAt);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const urls = useMemo(() => GUIDE_PATHS.map((p) => `${SITE}${p}`), []);

  const runCheck = async (subset?: string[]) => {
    setLoading(true);
    try {
      const payload = { urls: subset ?? urls };
      const { data, error } = await supabase.functions.invoke("submit-sitemap-indexation", {
        body: payload,
      });
      if (error) throw error;
      const run = data as RunResult;

      // Fusion : on garde les anciennes inspections non rejouées
      const merged: RunResult = result
        ? {
            ...run,
            inspections: urls.map((u) => {
              const fresh = run.inspections.find((i) => i.url === u);
              if (fresh) return fresh;
              const old = result.inspections.find((i) => i.url === u);
              return old ?? { url: u, ok: false, error: "Non vérifiée" };
            }),
            inspectedCount: run.inspectedCount,
          }
        : run;

      const ranAt = new Date().toISOString();
      setResult(merged);
      setLastRunAt(ranAt);
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ranAt, result: merged }));
      toast.success(
        `Vérification terminée — sitemap ${run.sitemap.ok ? "OK" : "KO"}, ${run.inspectedCount} URL(s) inspectée(s)`,
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Erreur : ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const stats = useMemo(() => {
    if (!result) return { indexed: 0, failed: 0, unknown: 0, total: GUIDE_PATHS.length };
    let indexed = 0;
    let failed = 0;
    let unknown = 0;
    for (const u of urls) {
      const insp = result.inspections.find((i) => i.url === u);
      if (!insp) {
        unknown++;
        continue;
      }
      if (!insp.ok) {
        failed++;
        continue;
      }
      if (insp.verdict === "PASS") indexed++;
      else if (insp.verdict === "FAIL") failed++;
      else unknown++;
    }
    return { indexed, failed, unknown, total: urls.length };
  }, [result, urls]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <Button variant="ghost" onClick={() => navigate("/admin/reclamations")} className="mb-4">
        <ArrowLeft className="h-4 w-4 mr-2" /> Retour admin
      </Button>

      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Indexation Google &amp; Bing</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Suivi du statut d'indexation de chaque guide via l'URL Inspection API.
            {lastRunAt && (
              <>
                {" "}
                · Dernière vérification {formatDistanceToNow(new Date(lastRunAt), { locale: fr, addSuffix: true })}
              </>
            )}
          </p>
        </div>
        <Button onClick={() => runCheck()} disabled={loading} className="gap-2">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Tout vérifier
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">Pages suivies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">Indexées</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-emerald-600">{stats.indexed}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">En attente / inconnu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-amber-600">{stats.unknown}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs uppercase text-muted-foreground">Échecs</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-destructive">{stats.failed}</div>
          </CardContent>
        </Card>
      </div>

      {result && (
        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">État de la dernière soumission</CardTitle>
          </CardHeader>
          <CardContent className="text-sm flex flex-wrap gap-4">
            <span>
              Sitemap Google :{" "}
              {result.sitemap.ok ? (
                <Badge className="bg-emerald-600 hover:bg-emerald-700">OK ({result.sitemap.status})</Badge>
              ) : (
                <Badge variant="destructive">KO ({result.sitemap.status})</Badge>
              )}
            </span>
            <span>
              Ping Bing :{" "}
              {result.bing.ok ? (
                <Badge variant="secondary">OK</Badge>
              ) : (
                <Badge variant="outline">Best effort — {result.bing.status}</Badge>
              )}
            </span>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Statut par guide</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>URL</TableHead>
                <TableHead>Verdict</TableHead>
                <TableHead>Couverture</TableHead>
                <TableHead>Dernier crawl</TableHead>
                <TableHead>Fetch</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {urls.map((url) => {
                const insp = result?.inspections.find((i) => i.url === url);
                return (
                  <TableRow key={url}>
                    <TableCell className="font-mono text-xs max-w-[320px] truncate" title={url}>
                      {url.replace(SITE, "")}
                    </TableCell>
                    <TableCell>{insp ? verdictBadge(insp) : <Badge variant="outline">Jamais vérifiée</Badge>}</TableCell>
                    <TableCell className="text-xs">{insp?.coverageState ?? "—"}</TableCell>
                    <TableCell className="text-xs">
                      {insp?.lastCrawlTime
                        ? formatDistanceToNow(new Date(insp.lastCrawlTime), { locale: fr, addSuffix: true })
                        : "—"}
                    </TableCell>
                    <TableCell className="text-xs">{insp?.pageFetchState ?? "—"}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => runCheck([url])}
                          disabled={loading}
                          title="Re-vérifier cette URL"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="ghost" asChild>
                          <a href={url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {result && insp_error_summary(result) && (
            <p className="text-xs text-muted-foreground mt-3">
              Astuce : si une URL reste « URL is unknown to Google » plus de 14 jours, suivre le runbook
              <code className="mx-1">tasks/process-indexation-guides.md</code>.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function insp_error_summary(r: RunResult) {
  return r.inspections.some((i) => !i.ok || (i.verdict && i.verdict !== "PASS"));
}
