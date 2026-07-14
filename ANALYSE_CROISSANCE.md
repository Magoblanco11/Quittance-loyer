# Analyse des faiblesses — Croissance & Notoriété

> Objectif : identifier ce qui empêche MaTaxeFoncière.fr de devenir la référence #1 de la réclamation fiscale foncière en France, et prioriser les chantiers.
> Date : 2026-07-05 · Branche : `claude/project-weaknesses-analysis-b29qsx`
> Complète la revue technique de mars 2026 (`REVUE_ARCHITECTURE.md`) — focus ici : **acquisition, conversion, confiance, viralité, revenus**.

---

## Résumé exécutif

Le socle produit est réel : 17 guides SEO, prerender + SSR des pages publiques, sitemap généré au build, llms.txt, CI avec tests de régression fiscale, crons de relance. **Mais la croissance est bloquée par cinq faiblesses structurelles** :

| # | Faiblesse | Impact croissance | Effort |
|---|-----------|-------------------|--------|
| 1 | **Témoignages fabriqués en dur** (`Testimonials.tsx`) | 🔴 Risque légal (pratique commerciale trompeuse) + confiance détruite si découvert | < 1 j |
| 2 | **Zéro mesure du funnel principal** — aucun `trackEvent` dans `HabitationVLCForm.tsx` | 🔴 Impossible d'optimiser la conversion : on pilote à l'aveugle | 1–2 j |
| 3 | **Bundle JS unique de 2,6 Mo (724 Ko gzip) + hero 772 Ko PNG** | 🔴 Core Web Vitals dégradés = ranking Google pénalisé + abandon mobile | 2–3 j |
| 4 | **Aucun moyen de paiement collecté** — `PaymentStep` ne fait que naviguer | 🔴 Commission 30 % au succès non sécurisée = revenu non recouvrable à l'échelle | 1–2 sem |
| 5 | **Couverture SEO locale : 18 départements sur 101** | 🟠 La longue traîne locale ("taxe foncière + département/ville") est le levier 80/20 | 2–3 j |

**Lecture YC** : le produit n'a pas encore son moteur de croissance. Le bouche-à-oreille (bannière voisins, `send-referral-email`) existe en germe mais n'est ni tracké ni incité. **Lecture BCG** : les North Star metrics du CLAUDE.md (taux d'envoi, délai mandat→envoi, NPS) sont définies mais **non mesurables aujourd'hui** faute d'instrumentation.

---

## 1. Confiance — le risque qui peut tout annuler

### 1.1 🔴 Témoignages inventés (`src/components/Testimonials.tsx:13`)

"Marie D. – Lyon", "Jean-Pierre M. – Bordeaux", montants précis (320 €, 485 €), 5 étoiles partout — codés en dur, sans client réel derrière. Pour une plateforme **fiscale** dont l'actif n°1 est la confiance :

- **Risque légal** : pratique commerciale trompeuse (art. L121-2 s. Code de la consommation) ; la DGCCRF cible activement les faux avis depuis la directive Omnibus. Une sanction publique tuerait la marque.
- **Risque produit** : un journaliste ou un concurrent qui vérifie détruit la crédibilité en un article.

**Action** : retirer ou remplacer sous 48 h. Court terme : remplacer par des **études de cas anonymisées réelles** issues des dossiers `acceptation_totale` (avec accord écrit). Moyen terme : brancher une plateforme d'avis vérifiés (Trustpilot / Avis Vérifiés) déclenchée par email post-dégrèvement — c'est aussi un levier SEO (rich snippets étoiles).

### 1.2 🟠 Statistiques auto-proclamées non vérifiables (`src/pages/Statistiques.tsx:76`)

"352 € d'économie annuelle moyenne — MaTaxeFoncière.fr, dossiers traités" : si le volume réel de dossiers est faible, ce chiffre est invérifiable et attaquable. Même famille de risque que 1.1.

**Action** : l'Edge Function `get-stats-public` existe mais **n'est appelée nulle part dans le front**. La brancher pour afficher des compteurs réels (dossiers analysés, dossiers envoyés) — la preuve sociale réelle, même modeste ("214 dossiers envoyés"), convertit mieux qu'un chiffre rond suspect.

### 1.3 🟠 Routes utilisateur toujours non protégées

`/suivi/:dossierId` et `/mes-reclamations` restent sans `ProtectedRoute` (point F-02 de la revue de mars, toujours ouvert — seul `AdminRoute.tsx` existe dans `src/components/auth/`). Une fuite de données PII sur un produit fiscal = incident RGPD/CNIL = article de presse négatif. C'est un sujet croissance, pas seulement sécurité.

---

## 2. Mesure — on pilote à l'aveugle

### 2.1 🔴 Le tunnel principal n'émet aucun événement

`src/lib/analyticsService.ts` définit un catalogue complet (`analysis_started`, `email_submitted`, `mandate_signed`, `contestation_started`…) mais **`HabitationVLCForm.tsx` — le formulaire 6 étapes qui EST le produit — n'en appelle aucun**. Seuls `Suivi.tsx`, `Contestation.tsx` et `API.tsx` trackent quelque chose.

Conséquences directes :
- Taux d'abandon par étape inconnu → impossible d'appliquer le 80/20 sur les frictions.
- Les North Star metrics du CLAUDE.md ne sont pas calculables côté acquisition.
- Aucun moyen de savoir si les pages guides/départements convertissent (SEO → dossier).

**Action** (1–2 j) : instrumenter chaque transition d'étape du formulaire (`step_1_completed` … `step_6_completed`), la sélection d'adresse, l'affichage du résultat, et le clic CTA contestation. Ajouter `utm`/referrer au dossier local pour attribuer la source. Définir le dashboard GA4 avant de déployer (règle CLAUDE.md : mesurer avant de déclarer victoire).

### 2.2 🟠 Aucun monitoring d'erreurs front

Pas de Sentry (ou équivalent). Les leçons (`tasks/lessons.md`) montrent que des régressions Lovable ont déjà cassé silencieusement le funnel (leads perdus 15 jours en juin). Sans monitoring, chaque casse du formulaire = trafic SEO gaspillé sans alerte.

**Action** : Sentry (plan gratuit suffit) sur le front + alertes sur les Edge Functions critiques (`notify-calc-admin`, `generate-complete-dossier`).

---

## 3. Performance web — un frein SEO et mobile direct

Mesuré sur cette branche (`npx vite build`) :

```
dist/assets/index-*.js        2 636 kB │ gzip: 724 kB   ← un seul chunk
dist/assets/hero-scene-*.png    772 kB                  ← non optimisé
```

- **Zéro code-splitting** : les 50+ routes de `AppRoutes.tsx` sont importées statiquement — un visiteur SEO qui lit un guide télécharge aussi l'admin, exceljs, recharts, le formulaire complet. (Point O-01 de la revue de mars, toujours ouvert.)
- **Hero 772 Ko en PNG** : à convertir en WebP/AVIF responsive (~60–100 Ko attendus).
- `@huggingface/transformers` figure dans `package.json` sans aucun import dans `src/` — dépendance morte à retirer.

Le trafic "taxe foncière" est majoritairement mobile (recherche depuis l'avis papier en main). Un LCP dégradé pénalise à la fois le **ranking** (Core Web Vitals) et le **taux de rebond** — double peine sur l'acquisition.

**Action** (2–3 j, déjà identifiée en Phase 4 du `tasks/todo.md`) : `React.lazy` + `Suspense` par route (admin et formulaires lourds d'abord), `manualChunks` pour vendor, conversion du hero en AVIF avec `srcset`, suppression de la dépendance morte. Objectif mesurable : LCP mobile < 2,5 s, chunk initial < 200 Ko gzip.

---

## 4. Acquisition SEO — le socle est bon, le volume manque

### Ce qui est déjà solide ✅
Prerender + SSR par route avec `<head>` dédié et JSON-LD, sitemap généré au build, robots.txt propre, llms.txt (découvrabilité LLM — pertinent en 2026), 17 guides éditoriaux, pages départements templatisées.

### 4.1 🟠 Longue traîne locale sous-exploitée : 18/101 départements

`src/data/departements.ts` n'en contient que 18. Le pipeline (route dynamique + `seoRoutes.ts` + prerender) absorbe automatiquement les ajouts — **le coût marginal d'un département est une entrée de données**. La Phase 2 du todo (passer à 30) est trop timide : viser les 101, puis décliner au niveau **villes** (top 100–200 communes par population de propriétaires) — c'est là que la concurrence est faible et l'intention forte ("taxe foncière Marseille trop élevée").

### 4.2 🟠 Saisonnalité non exploitée

La taxe foncière est un **marronnier** : avis reçus fin août–septembre, paiement mi-octobre, réclamation possible jusqu'au 31 décembre de l'année suivante. Le repo n'a ni page "dates limites 2026" (en todo Phase 3, non faite), ni contenu prêt pour le pic de septembre. **Nous sommes en juillet : il reste ~8 semaines** pour préparer le pic annuel de trafic — c'est LA fenêtre de l'année.

**Action** : geler les chantiers non critiques fin août ; livrer avant le 25 août : page dates-limites avec compte à rebours, guide "j'ai reçu mon avis, que vérifier en 5 min", campagne presse locale (cf. 4.3), et le fix performance (§3).

### 4.3 🟠 Aucune stratégie d'autorité (backlinks / presse / social)

Rien dans le repo ni le todo n'adresse la notoriété hors SEO on-site : pas de dossier de presse, pas de contenu social, `sameAs` pointe des profils Twitter/LinkedIn dont l'activité réelle est à vérifier. Or "devenir connu de tous les Français" passe par la presse : le sujet taxe foncière est repris chaque septembre par tous les médias (hausses locales, erreurs cadastrales). Un **baromètre annuel des hausses par commune** construit sur les données DGFiP déjà intégrées (`fiscaliteTauxService.ts`) est un asset presse quasi gratuit — les journalistes citent celui qui publie les données.

---

## 5. Modèle de revenu — la commission n'est pas sécurisée

`src/components/contestation/PaymentStep.tsx` s'intitule "Enregistrement du moyen de paiement" mais **ne collecte rien** : aucun PSP (pas de Stripe/GoCardless dans le repo), le bouton navigue vers `/suivi`. Le modèle "30 % prélevés sur le remboursement" repose donc entièrement sur la bonne volonté du client **après** qu'il a reçu son dégrèvement — moment où son incitation à payer est minimale.

- À 10 dossiers/mois, le recouvrement manuel passe. À 500, le taux d'impayés devient le premier risque financier ("default alive").
- Accessoirement, le titre de l'étape promet une saisie de carte qui n'arrive pas — soit il inquiète pour rien (friction), soit il faudra l'assumer.

**Action** : intégrer une **empreinte de carte** (Stripe Setup Intent, 0 € débité) ou un mandat SEPA (GoCardless) à la signature du mandat, avec débit conditionné au dégrèvement obtenu. C'est le standard des modèles success-fee (avocats en ligne, récupération d'indemnités vol/retard). Chantier non trivial → plan dédié + validation avant exécution (règle d'or CLAUDE.md).

---

## 6. Viralité & rétention — le moteur organique est en germe

- **Bannière voisins** (`PaymentStep.tsx`) : bonne intuition (les erreurs cadastrales touchent l'immeuble entier) mais elle affiche une URL à copier, sans lien tracké ni incitation. → Générer un lien de parrainage unique (`?ref=`), le tracker dans le dossier, et récompenser (ex. réduction de commission de 30 % → 25 % par filleul aboutissant).
- **`send-referral-email`** existe côté Edge mais son déclenchement dans le parcours est à vérifier/renforcer : le meilleur moment est **l'annonce du dégrèvement obtenu** (pic d'enthousiasme), pas la fin du tunnel.
- **Réactivation annuelle** : la taxe foncière revient chaque année. Les crons de relance existent (`cron-prospect-relances`, `cron-relances-sip`) mais rien n'indique une campagne N+1 ("votre nouvel avis 2027 est arrivé — on revérifie gratuitement"). C'est de la LTV quasi gratuite sur une base email déjà consentante.

---

## 7. Dette qui freine tout le reste

- **53 commits "Changes" (Lovable/gpt-engineer) depuis mars** sur 138 au total. Le garde-fou `protected-files-guard.yml` + CI existent désormais (progrès réel depuis la revue de mars), mais le flux de commits non revus reste la première source de régressions documentée dans `tasks/lessons.md` — dont une qui a **perdu tous les leads pendant 15 jours**. Chaque casse du funnel pendant le pic de septembre coûtera cher.
- **`HabitationVLCForm.tsx` (~1 800 lignes)** : le composant le plus critique du produit est le plus fragile (stale state, useEffect deps — cf. lessons). Sa décomposition (point A-01 de mars) reste ouverte ; à défaut, l'instrumentation (§2.1) + Sentry (§2.2) réduisent au moins le temps de détection.
- Points critiques de la revue de mars à re-vérifier un par un — certains sont corrigés (ex. `COEFFICIENTS_ENTRETIEN` a désormais un fallback `?? 1.00`, suite de tests étendue à 5 fichiers), d'autres non (lazy loading, ProtectedRoute).

---

## Feuille de route proposée (avant le pic de septembre)

**Semaine 1 — Confiance & mesure (préalable à tout investissement d'acquisition)**
1. Retirer/remplacer les témoignages fabriqués (§1.1) + brancher `get-stats-public` (§1.2)
2. Instrumenter le funnel complet (§2.1) + Sentry (§2.2)
3. `ProtectedRoute` sur `/suivi` et `/mes-reclamations` (§1.3)

**Semaines 2–3 — Performance & SEO volume**
4. Code-splitting + hero AVIF + purge dépendance morte (§3) — cible LCP < 2,5 s
5. 101 départements dans `departements.ts` (§4.1)
6. Page "dates limites 2026" + guide "avis reçu : vérifier en 5 min" (§4.2)

**Semaines 4–6 — Moteur de croissance**
7. Lien de parrainage tracké + incitation (§6) — hypothèse : coefficient viral > 0,2 sur les dossiers appartement
8. Baromètre presse des hausses par commune (§4.3) — prêt pour diffusion fin août
9. Plan Stripe/SEPA empreinte de carte (§5) — à présenter pour validation avant implémentation

Chaque item a son indicateur : conversion par étape (§2 le rend possible), sessions organiques par page, LCP mobile, taux de parrainage, taux de recouvrement commission.

---

*Les faiblesses techniques fiscales (coefficients, conformité CGI) restent couvertes par `REVUE_ARCHITECTURE.md` et la suite de tests. Ce rapport n'a modifié aucun code.*
