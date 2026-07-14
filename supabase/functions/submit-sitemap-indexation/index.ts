/**
 * submit-sitemap-indexation
 * ----------------------------------------------------------------
 * Processus automatisé d'amélioration du crawl Google après publication
 * d'une nouvelle page (guide SEO, page tarifs, etc.).
 *
 * Étapes exécutées :
 *  1. (Re)soumet le sitemap.xml à Google Search Console (PUT /sitemaps)
 *  2. Pour chaque URL passée dans `urls[]` : appelle URL Inspection API
 *     (POST /v1/urlInspection/index:inspect) et renvoie le statut
 *     d'indexation (coverageState, lastCrawlTime, indexingState…)
 *  3. Pingue Bing via /ping?sitemap=... (best effort)
 *
 * Accès : admin uniquement (vérification via has_role).
 * Secrets requis : LOVABLE_API_KEY, GOOGLE_SEARCH_CONSOLE_API_KEY
 *   (connector Google Search Console déjà lié au projet).
 *
 * Appel typique depuis l'admin :
 *   supabase.functions.invoke('submit-sitemap-indexation', {
 *     body: { urls: ['https://www.ma-taxe-fonciere.fr/guide/degrevement-taxe-fonciere'] }
 *   })
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SITE_URL = "https://www.ma-taxe-fonciere.fr/";
const SITEMAP_URL = "https://www.ma-taxe-fonciere.fr/sitemap.xml";
const GSC_BASE = "https://connector-gateway.lovable.dev/google_search_console";

interface InspectResult {
  url: string;
  ok: boolean;
  coverageState?: string;
  indexingState?: string;
  lastCrawlTime?: string;
  pageFetchState?: string;
  robotsTxtState?: string;
  verdict?: string;
  error?: string;
}

async function gscFetch(path: string, init: RequestInit = {}) {
  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const gscKey = Deno.env.get("GOOGLE_SEARCH_CONSOLE_API_KEY");
  if (!lovableKey || !gscKey) {
    throw new Error("Missing LOVABLE_API_KEY or GOOGLE_SEARCH_CONSOLE_API_KEY");
  }
  return fetch(`${GSC_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${lovableKey}`,
      "X-Connection-Api-Key": gscKey,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
}

async function submitSitemap(): Promise<{ ok: boolean; status: number; detail?: string }> {
  const site = encodeURIComponent(SITE_URL);
  const sitemap = encodeURIComponent(SITEMAP_URL);
  const res = await gscFetch(`/webmasters/v3/sites/${site}/sitemaps/${sitemap}`, { method: "PUT" });
  return { ok: res.ok, status: res.status, detail: res.ok ? undefined : await res.text() };
}

async function inspectUrl(url: string): Promise<InspectResult> {
  try {
    const res = await gscFetch("/v1/urlInspection/index:inspect", {
      method: "POST",
      body: JSON.stringify({ inspectionUrl: url, siteUrl: SITE_URL, languageCode: "fr-FR" }),
    });
    if (!res.ok) {
      return { url, ok: false, error: `HTTP ${res.status}: ${await res.text()}` };
    }
    const json = await res.json();
    const idx = json?.inspectionResult?.indexStatusResult ?? {};
    return {
      url,
      ok: true,
      verdict: idx.verdict,
      coverageState: idx.coverageState,
      indexingState: idx.indexingState,
      lastCrawlTime: idx.lastCrawlTime,
      pageFetchState: idx.pageFetchState,
      robotsTxtState: idx.robotsTxtState,
    };
  } catch (e) {
    return { url, ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}

async function pingBing(): Promise<{ ok: boolean; status: number }> {
  // Best effort — Bing webmaster ping (publique, sans auth)
  try {
    const res = await fetch(`https://www.bing.com/ping?sitemap=${encodeURIComponent(SITEMAP_URL)}`);
    return { ok: res.ok, status: res.status };
  } catch {
    return { ok: false, status: 0 };
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // --- Auth admin ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing Authorization header" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: "Invalid token" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const { data: isAdmin } = await userClient.rpc("has_role", { _user_id: user.id, _role: "admin" });
    if (!isAdmin) {
      return new Response(JSON.stringify({ error: "Admin role required" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- Payload ---
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const urls: string[] = Array.isArray(body?.urls) ? body.urls.slice(0, 20) : [];

    // --- Exécution ---
    const sitemap = await submitSitemap();
    const bing = await pingBing();
    const inspections: InspectResult[] = [];
    for (const u of urls) {
      inspections.push(await inspectUrl(u));
    }

    return new Response(JSON.stringify({
      sitemap,
      bing,
      inspections,
      inspectedCount: inspections.length,
      timestamp: new Date().toISOString(),
    }, null, 2), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
