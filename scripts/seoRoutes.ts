import { DEPARTEMENTS } from "../src/data/departements";

/**
 * Single source of truth for indexable, public, prerenderable routes.
 *
 * Build-time only — consumed by:
 *   - scripts/generate-sitemap.ts -> public/sitemap.xml
 *   - scripts/prerender.ts        -> dist/<route>/index.html (static <head> + JSON-LD)
 *
 * This module is intentionally NOT imported by the React app. Routes are still
 * declared in src/App.tsx; this file only carries the SEO metadata the build
 * needs. Keeping it out of the bundle avoids any tsconfig/alias coupling.
 *
 * Only crawlable content routes belong here. App/auth routes (/auth, /admin/*,
 * /comparison/*, /suivi/*, /mes-reclamations, etc.) are intentionally excluded:
 * they are private/dynamic and already disallowed in public/robots.txt.
 *
 * `file` points to the page component so the prerenderer can read the page's own
 * <SEOHead> title/description (the page stays the source of truth for copy).
 * `title`/`description` overrides are only used for dynamically-generated pages
 * (department pages) whose copy is computed at runtime.
 */
export interface SeoRoute {
  path: string;
  changefreq: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
  lastmod: string;
  /** Source page component, relative to repo root, for build-time copy extraction. */
  file?: string;
  /** Explicit copy override (used for dynamic pages without a static <SEOHead>). */
  title?: string;
  description?: string;
}

// Date of the last meaningful content/structure update for these routes.
const CONTENT_LASTMOD = "2026-05-31";
const LEGAL_LASTMOD = "2026-01-15";

const staticRoutes: SeoRoute[] = [
  { path: "/", file: "src/pages/Index.tsx", changefreq: "weekly", priority: 1.0, lastmod: CONTENT_LASTMOD },
  { path: "/taxe-fonciere", file: "src/pages/PropertyTax.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/services", file: "src/pages/Services.tsx", changefreq: "monthly", priority: 0.8, lastmod: CONTENT_LASTMOD },
  { path: "/tarifs", file: "src/pages/Tarifs.tsx", changefreq: "monthly", priority: 0.7, lastmod: CONTENT_LASTMOD },
  { path: "/notre-histoire", file: "src/pages/NotreHistoire.tsx", changefreq: "yearly", priority: 0.5, lastmod: CONTENT_LASTMOD },
  { path: "/contact", file: "src/pages/Contact.tsx", changefreq: "yearly", priority: 0.6, lastmod: CONTENT_LASTMOD },
  { path: "/faq", file: "src/pages/FAQPage.tsx", changefreq: "monthly", priority: 0.8, lastmod: CONTENT_LASTMOD },
  { path: "/statistiques", file: "src/pages/Statistiques.tsx", changefreq: "monthly", priority: 0.7, lastmod: CONTENT_LASTMOD },
  { path: "/api", file: "src/pages/API.tsx", changefreq: "yearly", priority: 0.5, lastmod: CONTENT_LASTMOD },

  // Calculators / outils
  { path: "/teom", file: "src/pages/TEOM.tsx", changefreq: "monthly", priority: 0.7, lastmod: CONTENT_LASTMOD },
  { path: "/exoneration-renovation", file: "src/pages/ExonerationRenovation.tsx", changefreq: "monthly", priority: 0.7, lastmod: CONTENT_LASTMOD },
  { path: "/taxe-habitation-secondaire", file: "src/pages/THResidenceSecondaire.tsx", changefreq: "monthly", priority: 0.7, lastmod: CONTENT_LASTMOD },
  { path: "/taxe-logement-vacant", file: "src/pages/TaxeLogementVacant.tsx", changefreq: "monthly", priority: 0.7, lastmod: CONTENT_LASTMOD },

  // Hub guides
  { path: "/guides", file: "src/pages/Guides.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },

  // Guides éditoriaux
  { path: "/guide/taxe-fonciere-2026", file: "src/pages/guides/GuideTaxeFonciere2026.tsx", changefreq: "weekly", priority: 0.95, lastmod: CONTENT_LASTMOD },
  { path: "/guide/contester-taxe-fonciere", file: "src/pages/guides/GuideContesterTaxeFonciere.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/valeur-locative-cadastrale", file: "src/pages/guides/GuideValeurLocativeCadastrale.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/calcul-taxe-fonciere", file: "src/pages/guides/GuideCalculTaxeFonciere.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/exoneration-taxe-fonciere", file: "src/pages/guides/GuideExonerationTaxeFonciere.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/taxe-fonciere-trop-elevee", file: "src/pages/guides/GuideTaxeFonciereTropElevee.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/comment-lire-avis-taxe-fonciere", file: "src/pages/guides/GuideCommentLireAvisTaxeFonciere.tsx", changefreq: "monthly", priority: 0.85, lastmod: CONTENT_LASTMOD },
  { path: "/guide/surface-ponderee", file: "src/pages/guides/GuideSurfacePonderee.tsx", changefreq: "monthly", priority: 0.85, lastmod: CONTENT_LASTMOD },
  { path: "/guide/delais-contestation-taxe-fonciere", file: "src/pages/guides/GuideDelaisContestationTaxeFonciere.tsx", changefreq: "monthly", priority: 0.85, lastmod: CONTENT_LASTMOD },
  { path: "/guide/teom-contestation", file: "src/pages/guides/GuideTeomContestation.tsx", changefreq: "monthly", priority: 0.85, lastmod: CONTENT_LASTMOD },
  { path: "/guide/taxe-fonciere-proprietes-baties", file: "src/pages/guides/GuideTaxeFonciereProprietesBaties.tsx", changefreq: "monthly", priority: 0.85, lastmod: CONTENT_LASTMOD },
  { path: "/guide/resultats-contestation", file: "src/pages/guides/GuideResultatsContestation.tsx", changefreq: "monthly", priority: 0.85, lastmod: CONTENT_LASTMOD },
  { path: "/guide/taxe-fonciere-seniors-exoneration", file: "src/pages/guides/GuideTaxeFonciereSeniorsExoneration.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/taxe-fonciere-locataire", file: "src/pages/guides/GuideTaxeFonciereLocataire.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/exoneration-renovation-energetique", file: "src/pages/guides/GuideExonerationRenovationEnergetique.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/degrevement-taxe-fonciere", file: "src/pages/guides/GuideDegrevementTaxeFonciere.tsx", changefreq: "monthly", priority: 0.9, lastmod: CONTENT_LASTMOD },
  { path: "/guide/revalorisation-taxe-fonciere", file: "src/pages/guides/GuideRevalorisationTaxeFonciere.tsx", changefreq: "weekly", priority: 0.95, lastmod: CONTENT_LASTMOD },
  { path: "/guide/dates-limites-taxe-fonciere", file: "src/pages/guides/GuideDatesLimitesTaxeFonciere.tsx", changefreq: "weekly", priority: 0.95, lastmod: "2026-07-06" },

  // Pages légales
  { path: "/legal", file: "src/pages/Legal.tsx", changefreq: "yearly", priority: 0.3, lastmod: LEGAL_LASTMOD },
  { path: "/confidentialite", file: "src/pages/Privacy.tsx", changefreq: "yearly", priority: 0.3, lastmod: LEGAL_LASTMOD },
  { path: "/terms", file: "src/pages/Terms.tsx", changefreq: "yearly", priority: 0.3, lastmod: LEGAL_LASTMOD },
  { path: "/gdpr", file: "src/pages/GDPR.tsx", changefreq: "yearly", priority: 0.3, lastmod: LEGAL_LASTMOD },
];

// Department landing pages — generated from the same data the page renders from,
// so the sitemap never lists a slug that would redirect away. Title/description
// mirror exactly what src/pages/departements/DepartementPage.tsx builds at
// runtime, so the prerendered <head> matches the hydrated page.
const departementRoutes: SeoRoute[] = DEPARTEMENTS.map((d) => ({
  path: `/taxe-fonciere/${d.slug}`,
  changefreq: "monthly",
  priority: 0.7,
  lastmod: CONTENT_LASTMOD,
  title: `Taxe Foncière ${d.nom} (${d.code}) — Vérifiez`,
  description: `30% des avis de taxe foncière dans le ${d.nomComplet} contiennent des erreurs. Vérifiez gratuitement et contestez automatiquement. ${d.descriptionLocale}`,
}));

export const seoRoutes: SeoRoute[] = [...staticRoutes, ...departementRoutes];
