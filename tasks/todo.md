# Todo

This file tracks current and past tasks following the workflow defined in CLAUDE.md.

## Active Tasks

### Plan SEO — implémentation recommandations audit (2026-06-08)

Hypothèse business : augmenter visibilité organique sur requêtes "réclamation taxe foncière" / "dégrèvement impôts locaux" → plus de dossiers `created` en haut de funnel → plus de `mandate_signed`. Mesure : sessions organiques + taux conversion landing→dossier, suivi 60j post-déploiement par phase.

**Phase 1 — Quick wins (faible risque, pas d'archi)**
- [ ] H2 manquant `/taxe-fonciere` : passer `<p>Découvrez si vous payez trop...</p>` en `<h2>` dans `src/pages/PropertyTax.tsx:90`. Edit 1 ligne.
- [ ] `sameAs: []` vide dans `SchemaOrg.tsx:20` → remplir avec profils sociaux vérifiés (LinkedIn/X) une fois dispo. **Bloqué** : attendre URLs réels de l'utilisateur (jamais inventer URLs).
- [ ] Dates `datePublished`/`dateModified` Article schema guides — vérifier si dupliquées (`2026-03-08` partout), corriger avec vraies dates. Investigator : grep toutes occurrences avant édit groupé.

**Phase 2 — Pages département (gain le + fort, 80/20)**
- [x] Étendre `src/data/departements.ts` : couverture nationale complète — 101 départements (2026-07-06, validé par l'utilisateur via ANALYSE_CROISSANCE.md §5). Valeurs indicatives hedgées, taux réels via API DGFiP.
- [x] Valider génération : `npm run build` → sitemap 136 URLs, prerender 136 pages SSR ok (0 échec).

**Phase 3 — Contenu (3-5 nouveaux guides)**
- [ ] Guide "Exonération taxe foncière personnes âgées / revenus modestes" (Art. 1391/1391 B CGI)
- [ ] Guide "Taxe foncière et succession : qui doit payer ?"
- [x] Page saisonnière "Dates limites taxe foncière 2026" — fait le 2026-07-06, URL evergreen `/guide/dates-limites-taxe-fonciere` (contenu millésimé à rafraîchir chaque année : constante `DEADLINE_RECLAMATION` + textes). Compte à rebours client-side, FAQPage schema, liens internes croisés.
- [ ] Guide comparatif "Taxe foncière vs taxe d'habitation"
- [ ] Hub "Comment savoir si exonéré de taxe foncière" (lien interne vers les 4 guides exonération existants/nouveaux)
- Chaque guide suit template existant : SEOHead + SchemaOrg(Article/HowTo/FAQ/Breadcrumb) + H1/H2 + 2-4 liens internes contextuels + entrée `seoRoutes.ts` + lien footer.
- [ ] **Plan de contenu à valider avec user avant rédaction** — calendrier éditorial + angle business (lien CGI exact, funnel cible) doit passer check légal/produit (CLAUDE.md : risque légal = risque entreprise).

**Phase 4 — Technique (archi, planifier séparément)**
- [x] Code-splitting routes (`React.lazy`/`Suspense`) — fait le 2026-07-06 sur les routes privées/admin uniquement (les pages SEO prerendues restent en import statique : `renderToString` rendrait sinon le fallback Suspense à la place du contenu). Chunk principal : 724 → 384 Ko gzip (−47%). Hero : PNG 772 Ko → WebP 79 Ko. Dépendance morte `@huggingface/transformers` retirée.
- [ ] Instrumentation funnel posée le 2026-07-06 (`funnel_step_completed`, `vlc_result_shown`, `contestation_started`) — construire le dashboard GA4 exploration entonnoir et suivre 30j.

**Confiance & sécurité (ANALYSE_CROISSANCE.md §1) — fait le 2026-07-06**
- [x] Témoignages fabriqués supprimés (`Testimonials.tsx` + schema.org Review fictif) → remplacés par `SocialProof.tsx` : compteur réel via `get-stats-public` (affiché seulement si ≥ 100 dossiers), cas types explicitement illustratifs, garanties factuelles. Ne JAMAIS republier d'avis sans client réel + consentement écrit (Art. L.121-2 Code conso).
- [x] Page Statistiques : "352 € — dossiers traités" requalifié en estimation issue des simulations.
- [x] `ProtectedRoute` sur `/suivi/:dossierId`, `/mes-reclamations`, `/contestation/:dossierId` (redirige vers `/auth?redirect=`, point F-02 revue mars).
- [ ] Brancher une plateforme d'avis vérifiés (Trustpilot / Avis Vérifiés) déclenchée post-dégrèvement — seule voie pour réintroduire des témoignages légalement.

**Ordre d'exécution recommandé** : Phase 1 (jour 1, low risk) → Phase 2 (valider liste départements, puis exécuter, ~1-2j) → Phase 3 (calendrier éditorial, rédaction itérative) → Phase 4 (plan séparé, sprint dédié archi).

## Completed Tasks

- [x] Intégration guidelines de raisonnement sur tous les projets — CLAUDE.md avec Workflow Orchestration, Task Management et Core Principles propagés sur `portefeuille-investissement`. Les deux repos utilisent désormais les mêmes guidelines (Plan Node Default, Subagent Strategy, Self-Improvement Loop, Verification Before Done, Demand Elegance, Autonomous Bug Fixing).

## Review Notes

### 2026-04-11 — Cross-repo guidelines consistency

Les guidelines de workflow (image partagée par l’utilisateur) étaient déjà intégrées dans ce repo (`CLAUDE.md` sections Workflow Orchestration + Task Management + Core Principles).

Action effectuée : création de `CLAUDE.md` + `tasks/lessons.md` + `tasks/todo.md` dans `portefeuille-investissement` avec les mêmes sections de workflow, complétées par une documentation d’architecture spécifique au projet Python/CLI.
