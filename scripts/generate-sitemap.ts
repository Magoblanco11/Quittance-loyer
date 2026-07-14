/**
 * Generates public/sitemap.xml from the single source of truth (scripts/seoRoutes.ts).
 *
 * Runs before `vite build` (see package.json `build`) so the fresh sitemap is
 * copied from public/ into dist/. Department URLs are derived from the same data
 * the pages render from, so the sitemap never lists a slug that 404s/redirects.
 *
 * Usage: tsx scripts/generate-sitemap.ts
 */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { seoRoutes } from "./seoRoutes";

const ORIGIN = "https://www.ma-taxe-fonciere.fr";
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT = resolve(__dirname, "../public/sitemap.xml");

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

const urls = seoRoutes
  .map((route) => {
    const loc = `${ORIGIN}${route.path}`;
    return [
      "  <url>",
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <lastmod>${route.lastmod}</lastmod>`,
      `    <changefreq>${route.changefreq}</changefreq>`,
      `    <priority>${route.priority.toFixed(2)}</priority>`,
      "  </url>",
    ].join("\n");
  })
  .join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

writeFileSync(OUTPUT, xml, "utf8");
console.log(`[sitemap] wrote ${seoRoutes.length} URLs to ${OUTPUT}`);
