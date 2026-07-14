import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const SITE_URL = "https://www.ma-taxe-fonciere.fr";

const GUIDES: { path: string; title: string; description: string }[] = [
  { path: "/guide/taxe-fonciere-2026", title: "Taxe foncière 2026", description: "Barème, calendrier et évolutions 2026." },
  { path: "/guide/revalorisation-taxe-fonciere", title: "Revalorisation de la taxe foncière", description: "Pourquoi la taxe foncière augmente : revalorisation nationale, taux locaux, évolution des bases." },
  { path: "/guide/contester-taxe-fonciere", title: "Contester sa taxe foncière", description: "Procédure complète de réclamation." },
  { path: "/guide/valeur-locative-cadastrale", title: "Valeur Locative Cadastrale", description: "Comprendre la VLC et sa méthode de calcul." },
  { path: "/guide/calcul-taxe-fonciere", title: "Calcul de la taxe foncière", description: "Formule et composants du calcul." },
  { path: "/guide/exoneration-taxe-fonciere", title: "Exonérations de taxe foncière", description: "Cas et démarches d'exonération." },
  { path: "/guide/exoneration-renovation-energetique", title: "Exonération rénovation énergétique", description: "Art. 1383-0 B CGI : critères et procédure." },
  { path: "/guide/taxe-fonciere-trop-elevee", title: "Ma taxe foncière est trop élevée", description: "Que faire quand la taxe paraît excessive." },
  { path: "/guide/comment-lire-avis-taxe-fonciere", title: "Lire son avis de taxe foncière", description: "Décryptage ligne par ligne." },
  { path: "/guide/surface-ponderee", title: "Surface pondérée", description: "Comment est calculée la surface pondérée d'un logement." },
  { path: "/guide/delais-contestation-taxe-fonciere", title: "Délais de contestation", description: "Dates limites pour réclamer." },
  { path: "/guide/teom-contestation", title: "Contester la TEOM", description: "Taxe d'enlèvement des ordures ménagères." },
  { path: "/guide/taxe-fonciere-proprietes-baties", title: "Taxe foncière sur les propriétés bâties", description: "Champ d'application et règles." },
  { path: "/guide/resultats-contestation", title: "Résultats d'une contestation", description: "Types de décisions et remboursement." },
  { path: "/guide/taxe-fonciere-seniors-exoneration", title: "Exonération seniors", description: "Conditions d'exonération pour les personnes âgées." },
  { path: "/guide/taxe-fonciere-locataire", title: "Taxe foncière et locataire", description: "Qui paie quoi entre propriétaire et locataire." },
  { path: "/guide/degrevement-taxe-fonciere", title: "Dégrèvement de taxe foncière", description: "Comprendre et obtenir un dégrèvement." },
];

export default defineTool({
  name: "list_guides",
  title: "Lister les guides",
  description: "Retourne la liste des guides éditoriaux publiés sur MaTaxeFoncière.fr (titre, URL, description).",
  inputSchema: {
    search: z.string().optional().describe("Filtre optionnel : mots-clés à rechercher dans le titre ou la description."),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
  handler: ({ search }) => {
    const q = search?.trim().toLowerCase();
    const items = (q
      ? GUIDES.filter((g) => g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q))
      : GUIDES
    ).map((g) => ({ title: g.title, description: g.description, url: `${SITE_URL}${g.path}` }));

    return {
      content: [{ type: "text", text: JSON.stringify({ count: items.length, guides: items }, null, 2) }],
      structuredContent: { guides: items },
    };
  },
});
