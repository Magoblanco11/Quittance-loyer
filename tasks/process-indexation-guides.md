# Processus d'indexation — nouvelles pages SEO

Objectif : garantir qu'une nouvelle page (guide, page tarifs, dégrèvement…) soit
crawlée et indexée par Google dans les jours suivant sa publication, plutôt que
d'attendre la découverte organique (3-6 semaines).

## Quand l'appliquer

À chaque ajout/modification majeure d'une page indexable :
- Nouveau guide dans `src/pages/guides/`
- Nouvelle page de calculateur (TEOM, TLV, etc.)
- Refonte de contenu sur une page existante (>50 % du contenu modifié)

## Checklist — à dérouler systématiquement

### 1. Préparation (avant publication)

- [ ] Page ajoutée dans `src/AppRoutes.tsx`
- [ ] Route ajoutée dans `scripts/seoRoutes.ts` (avec `file`, `priority`, `lastmod`)
- [ ] `<SEOHead>` présent (title <60 car., description <160 car., canonical auto)
- [ ] `SchemaOrg` BreadcrumbList + (FAQPage|HowTo|Article selon le contenu)
- [ ] Lien interne ajouté depuis au moins 2 pages existantes (hub `/guides` + guide connexe)
- [ ] Lien depuis `src/pages/Guides.tsx` (carte du hub)

### 2. Build & déploiement

- [ ] `npm run build` — vérifier que le sitemap inclut bien la nouvelle URL
- [ ] `grep <slug> public/sitemap.xml` — confirmation visuelle
- [ ] Publish via Lovable
- [ ] Tester l'URL en navigation directe (pas seulement SPA) → 200 + meta OK

### 3. Soumission active à Google (J+0)

Appel à l'edge function `submit-sitemap-indexation` (admin uniquement) :

```ts
const { data } = await supabase.functions.invoke('submit-sitemap-indexation', {
  body: {
    urls: [
      'https://www.ma-taxe-fonciere.fr/guide/<nouveau-slug>',
    ],
  },
});
console.log(data);
```

La fonction :
1. Resoumet `sitemap.xml` à Google Search Console (PUT `/sitemaps`)
2. Pingue Bing (`/ping?sitemap=`)
3. Pour chaque URL : appelle l'**URL Inspection API** et renvoie
   `coverageState`, `indexingState`, `lastCrawlTime`, `verdict`

Statuts attendus :
- `verdict: "PASS"` + `coverageState: "Submitted and indexed"` → ✅ rien à faire
- `verdict: "NEUTRAL"` + `coverageState: "URL is unknown to Google"` → page neuve,
  resoumettre dans 48 h
- `verdict: "FAIL"` ou `pageFetchState != "SUCCESSFUL"` → bloquant, investiguer
  (robots.txt, noindex, 404, JS bloqué…)

### 4. Vérification (J+3, J+7, J+14)

Rejouer l'appel `submit-sitemap-indexation` aux jalons J+3, J+7, J+14.
Consigner dans ce fichier (ou un CSV `tasks/indexation-tracking.csv`) la date où
`coverageState` passe à `Submitted and indexed`.

KPI cible : **75 % des nouvelles pages indexées en < 14 jours.**

### 5. Si non indexée à J+14

1. Vérifier dans GSC Console : **Couverture > Exclues** — raison Google
2. Causes fréquentes :
   - "Page en double, sans URL canonique sélectionnée par l'utilisateur" → revoir
     contenu (trop proche d'un guide existant — cf. règle anti-duplication VLC/exo)
   - "Détectée, actuellement non indexée" → manque de signaux d'autorité
     (ajouter +3 liens internes, partager sur LinkedIn, demander backlinks)
   - "Anomalie d'exploration" → vérifier `_headers`, CSP, JS bloqué
3. Réutiliser **Demander une indexation** manuellement dans la GSC UI

## Automatisation future

À ce stade le déclenchement est manuel (sécurité : éviter spam de l'API GSC qui
a une quota de ~200 inspections/jour). Une fois le volume stabilisé, on pourra
ajouter un trigger GitHub Action après `vercel/lovable deploy` qui appelle
l'edge function avec la liste des URLs modifiées dans le commit.

## Référence rapide

| Élément | Lien |
|---|---|
| Edge function | `supabase/functions/submit-sitemap-indexation/index.ts` |
| Sitemap source | `scripts/seoRoutes.ts` → `scripts/generate-sitemap.ts` |
| GSC Console | https://search.google.com/search-console?resource_id=https://www.ma-taxe-fonciere.fr/ |
| Quota GSC | 200 inspections/jour, 2 000 / min |
