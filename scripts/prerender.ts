/**
 * Post-build prerenderer: writes a static dist/<route>/index.html for every
 * indexable route so crawlers and LLM bots that don't execute JavaScript receive
 * a per-page <head> (title, description, canonical, robots, Open Graph, Twitter)
 * plus sitewide JSON-LD — instead of the shared homepage shell.
 *
 * The React app still mounts and runs normally on top of these files (CSR into
 * an empty #root); SEOHead/SchemaOrg overwrite the head on hydration. The static
 * head is what no-JS consumers (and the first crawl pass) actually read.
 *
 * The page component stays the source of truth for copy: title/description are
 * extracted from each page's own <SEOHead>. Dynamic pages (departments) provide
 * explicit copy via scripts/seoRoutes.ts.
 *
 * Usage: tsx scripts/prerender.ts   (runs after `vite build`)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join } from "node:path";
import { seoRoutes, type SeoRoute } from "./seoRoutes";

// Polyfill browser globals required by Supabase (localStorage for session storage)
// and other browser-only packages when the SSR bundle is imported in Node.js.
// These are no-ops: none of the SSR render paths actually read/write storage.
{
  const g = globalThis as Record<string, unknown>;
  if (typeof g.localStorage === "undefined") {
    const noopStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {}, clear: () => {}, length: 0, key: () => null };
    g.localStorage = noopStorage;
    g.sessionStorage = noopStorage;
  }
  if (typeof g.window === "undefined") {
    g.window = globalThis;
  }
}

const ORIGIN = "https://www.ma-taxe-fonciere.fr";
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const DIST = join(ROOT, "dist");
const TEMPLATE_PATH = join(DIST, "index.html");

// Sitewide JSON-LD injected into every prerendered page so no-JS crawlers and
// LLM bots get the core entity graph. Mirrors src/components/SchemaOrg.tsx.
const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "MaTaxeFoncière.fr",
  "url": ORIGIN,
  "logo": `${ORIGIN}/logo.png`,
  "description": "Plateforme française d'audit et de contestation de taxe foncière",
  "areaServed": { "@type": "Country", "name": "France" },
  "contactPoint": {
    "@type": "ContactPoint",
    "contactType": "customer service",
    "availableLanguage": "French",
  },
};

const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "MaTaxeFoncière.fr",
  "url": ORIGIN,
  "inLanguage": "fr-FR",
};

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Extract the title/description a page declares in its own <SEOHead>. */
function extractSeoFromSource(file: string): { title?: string; description?: string } {
  const abs = join(ROOT, file);
  if (!existsSync(abs)) return {};
  const src = readFileSync(abs, "utf8");
  const start = src.indexOf("<SEOHead");
  if (start === -1) return {};
  const end = src.indexOf("/>", start);
  const block = end === -1 ? src.slice(start) : src.slice(start, end);
  const title = block.match(/title\s*=\s*"([^"]*)"/)?.[1];
  const description = block.match(/description\s*=\s*"([^"]*)"/)?.[1];
  return { title, description };
}

function resolveMeta(route: SeoRoute): { title: string; description: string } {
  if (route.title && route.description) {
    return { title: route.title, description: route.description };
  }
  const extracted = route.file ? extractSeoFromSource(route.file) : {};
  return {
    title: route.title ?? extracted.title ?? DEFAULT_TITLE,
    description: route.description ?? extracted.description ?? DEFAULT_DESCRIPTION,
  };
}

/** Replace a tag matched by `pattern`, or insert `tag` before </head> if absent. */
function upsert(html: string, pattern: RegExp, tag: string): string {
  if (pattern.test(html)) {
    return html.replace(pattern, tag);
  }
  return html.replace("</head>", `    ${tag}\n  </head>`);
}

function renderHead(html: string, route: SeoRoute): string {
  const { title, description } = resolveMeta(route);
  const canonical = `${ORIGIN}${route.path}`;
  const safeTitle = escapeAttr(title);
  const safeDesc = escapeAttr(description);
  const isArticle = route.path.startsWith("/guide/") || route.path.startsWith("/taxe-fonciere/");

  let out = html;

  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  out = upsert(out, /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/, `<meta name="description" content="${safeDesc}" />`);
  out = upsert(out, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${canonical}" />`);
  out = upsert(out, /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/, `<meta name="robots" content="index, follow" />`);

  out = upsert(out, /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${safeTitle}" />`);
  out = upsert(out, /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${safeDesc}" />`);
  out = upsert(out, /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${canonical}" />`);
  out = upsert(out, /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/, `<meta property="og:type" content="${isArticle ? "article" : "website"}" />`);

  out = upsert(out, /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${safeTitle}" />`);
  out = upsert(out, /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:description" content="${safeDesc}" />`);

  const jsonLd = JSON.stringify([ORGANIZATION_SCHEMA, WEBSITE_SCHEMA]).replace(/</g, "\\u003c");
  out = out.replace("</head>", `    <script type="application/ld+json">${jsonLd}</script>\n  </head>`);

  return out;
}

if (!existsSync(TEMPLATE_PATH)) {
  throw new Error(`[prerender] ${TEMPLATE_PATH} not found — run "vite build" first.`);
}

const template = readFileSync(TEMPLATE_PATH, "utf8");
const DEFAULT_TITLE = template.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "Taxe Foncière";
const DEFAULT_DESCRIPTION =
  template.match(/<meta\s+name="description"\s+content="([^"]*)"/)?.[1] ?? "";

// Load SSR bundle produced by `vite build --ssr`
const ssrBundlePath = join(DIST, "ssr", "entry-server.js");
type RenderFn = (url: string) => string;
const { render } = existsSync(ssrBundlePath)
  ? (await import(ssrBundlePath) as { render: RenderFn })
  : { render: null as RenderFn | null };

if (!render) {
  console.warn("[prerender] SSR bundle absent — body will remain empty. Run `vite build --ssr` first.");
}

let count = 0;
let ssrOk = 0;
let ssrFail = 0;
for (const route of seoRoutes) {
  let html = renderHead(template, route);

  if (render) {
    try {
      const appHtml = render(route.path);
      html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
      ssrOk++;
    } catch (err) {
      console.warn(`[prerender] SSR failed for ${route.path}: ${(err as Error).message}`);
      ssrFail++;
    }
  }

  const outDir = route.path === "/" ? DIST : join(DIST, route.path);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "index.html"), html, "utf8");
  count++;
}

console.log(`[prerender] wrote ${count} static pages to ${DIST}`);
if (render) {
  console.log(`[prerender] SSR body: ${ssrOk} ok, ${ssrFail} failed`);
}

// Clean up the temporary SSR bundle — not needed at runtime
if (existsSync(join(DIST, "ssr"))) {
  rmSync(join(DIST, "ssr"), { recursive: true, force: true });
  console.log("[prerender] cleaned dist/ssr/");
}
