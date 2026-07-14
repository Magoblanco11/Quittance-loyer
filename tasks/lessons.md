# Lessons Learned

This file captures patterns and rules derived from corrections, so the same mistakes are never repeated.

## Format

Each lesson follows this pattern:
```
### [Date] — <short title>
**Mistake**: What went wrong
**Root cause**: Why it happened
**Rule**: The rule to follow going forward
```

## Lessons

### 2026-03-21 — Opérateur `??` vs `||` sur coefficients pouvant valoir 0

**Mistake**: `corr.situation_particuliere ?? COEF_TABLE[key]` ne tombe PAS en fallback si
la valeur stockée est `0` (valeur légitime pour "normale"). L'ancien code utilisait
la valeur stockée en priorité ; quand elle était `0` via `|| 0`, le bon coefficient
(-0.10 pour très_défavorable) était masqué → affichage "+0%" au lieu de "-10%".

**Root cause**: Ordre de priorité inversé : valeur stockée > clé utilisateur.
La clé (formData) est la source authoritative, pas la valeur stockée qui peut avoir
été initialisée à 0 par défaut.

**Rule**: Toujours préférer le lookup par clé (source authoritative = choix formulaire)
sur la valeur stockée, surtout pour des coefficients qui peuvent légitimement valoir 0.
Pattern sûr : `COEF_TABLE[key] ?? storedValue ?? default`
Jamais : `storedValue ?? COEF_TABLE[key] ?? default` si storedValue peut être 0.

---

### 2026-03-21 — `useEffect` React avec dépendances de formulaire incomplètes

**Mistake**: `calculateVLC` n'était déclenché que par `[step]` et `[taux_fiscaux]`.
Si l'utilisateur modifiait caves/greniers/situation_particuliere en restant sur step 5,
le résultat restait périmé → `localVlcResult.surface_dependances` contenait les anciennes
valeurs → le PDF/email affichait 1 m² au lieu de 2 m².

**Root cause**: Dépendances de useEffect trop restrictives — champs de formulaire absents.

**Rule**: Tout `useEffect` qui appelle une fonction de calcul doit lister **TOUS** les
champs de formulaire qui alimentent ce calcul dans son tableau de dépendances.
Vérifier systématiquement : est-ce que chaque champ lu dans `calculateVLC` est dans
le tableau de dépendances de l'effet qui le déclenche ?

---

### 2026-03-21 — Google Maps API : bibliothèques explicites requises depuis v3.55+

**Mistake**: `libraries: ['places']` seulement → `StreetViewPanorama` ne charge plus.
Depuis l'API Google Maps JS v3.55+ (fin 2024), la bibliothèque `'maps'` doit être
déclarée explicitement pour que `StreetViewPanorama` soit disponible.

**Root cause**: Changement silencieux de Google Maps sur le channel `weekly` ; pas de
test d'intégration pour détecter la régression.

**Rule**: Toujours lister `'maps'` avec `'places'` dans `googleMapsLoader.ts`.
Ne jamais changer `version: 'weekly'` sans tester Street View manuellement.
Surveiller les changelogs Google Maps API avant toute mise à jour de version.

---

### 2026-03-21 — Commits Lovable/gpt-engineer introduisent des régressions sur des fichiers partagés

**Mistake**: 3 régressions simultanées introduites par des commits "Fast Visual Edit"
et "Changes" (gpt-engineer) qui ont touché `googleMapsLoader.ts`, `HabitationVLCForm.tsx`,
et `coefficientsRevalorisationService.ts` — sans aucune validation ni test.
Ces commits représentent 74% des commits du projet.

**Root cause**: Pas de CI, pas de pre-commit hook. Lovable pousse directement sur main.
Les "Fast Visual Edit" modifient des fichiers d'infrastructure silencieusement en même
temps que des changements UI superficiels.

**Rule**:
1. Après chaque série de commits Lovable : `git diff HEAD~N HEAD --name-only` pour
   identifier les fichiers touchés.
2. Si un fichier protégé est dans la liste (voir CLAUDE.md §Fichiers à risque) →
   `node_modules/.bin/vitest run` obligatoire avant de continuer.
3. Si Street View, calcul VLC, ou Edge Function est affecté → test manuel sur l'interface.
4. Les fichiers de calcul fiscal (`coefficientsRevalorisationService.ts`, `vlcCalculations.ts`,
   etc.) ne doivent jamais être modifiés sans référence légale (CGI) ET relance des tests.

---

### 2026-07-06 — Une seule fonction trop volumineuse casse le déploiement de TOUTES les Edge Functions

**Mistake**: Le commit Lovable « Ajouté serveur MCP » a introduit `supabase/functions/mcp/`
dont le bundle atteint ~25 Mo. `supabase functions deploy` échoue en
« 413 request entity too large » sur cette fonction et **interrompt tout le déploiement** :
les fonctions suivantes (dont tous les `send-*`) ne se déploient plus. Silencieux côté
produit — seul le workflow GitHub `Deploy Supabase Edge Functions` passe au rouge.

**Root cause**: Le déploiement CLI est séquentiel et fail-fast ; aucune limite de taille
n'est vérifiée avant merge ; personne ne surveille le statut du workflow de déploiement.

**Rule**:
1. Toute nouvelle Edge Function doit rester sous la limite de bundle Supabase (~20 Mo) —
   attention aux imports qui tirent un arbre npm entier (express, SDK complets).
2. Pour écarter une fonction du déploiement sans la supprimer : `[functions.<nom>]
   enabled = false` dans `supabase/config.toml`.
3. Après chaque merge touchant `supabase/functions/**`, vérifier que le workflow
   « Deploy Supabase Edge Functions » est vert — un échec signifie que les correctifs
   suivants ne partiront pas non plus en production.

---

### 2026-07-06 — Diagnostiquer une panne email « sans aucun log Resend »

**Mistake**: Panne Resend d'un mois traitée à l'aveugle : « aucun log » dans le dashboard
Resend a été interprété comme « les fonctions ne tournent pas », alors que c'est la
signature typique d'une **clé API invalide/révoquée** — les requêtes rejetées en 401 à
l'authentification n'apparaissent JAMAIS dans les logs Resend. À l'inverse, un domaine
non vérifié produit des erreurs visibles dans les logs.

**Root cause**: Aucun outil d'observabilité de la chaîne email ; le diagnostic dépendait
d'accès manuels (dashboard Resend, secrets Supabase) sans procédure.

**Rule**: Utiliser l'Edge Function `diagnose-email-health` (bouton « Santé des envois
d'emails » dans /admin/reporting) : elle teste depuis la prod la présence du secret,
la validité de la clé (GET /api-keys), le statut du domaine (GET /domains) et peut
envoyer un email test. Interprétation rapide : 401 sur la clé → régénérer la clé sur
resend.com et mettre à jour le secret Supabase `RESEND_API_KEY` (pas de redéploiement
nécessaire) ; domaine ≠ « verified » → DNS DKIM/SPF à rétablir chez le registrar.

---

### 2026-07-06 — package-lock.json généré par Lovable épingle un registre npm privé

**Mistake**: Après merge de `main` (commit Lovable « Ajouté serveur MCP »), `npm install`
restait bloqué indéfiniment : le lockfile généré dans la sandbox Lovable épingle les
tarballs sur leur miroir privé (`europe-west4-npm.pkg.dev/lovable-core-prod/sandbox-npm-cache/…`),
qui renvoie 403 hors de leur environnement (les runners GitHub y accèdent, pas les autres
environnements).

**Root cause**: Lovable exécute npm derrière son propre miroir ; les URLs `resolved` du
lockfile ne sont pas réécrites vers le registre public avant commit.

**Rule**: Si `npm install`/`npm ci` boucle en 403 après un commit Lovable, vérifier
`grep -c "pkg.dev" package-lock.json`. Correction :
`sed -i 's|https://europe-west4-npm.pkg.dev/lovable-core-prod/sandbox-npm-cache/|https://registry.npmjs.org/|g' package-lock.json`
puis `npm install` (les hashes `integrity` restent valides — mêmes tarballs). Si npm
échoue ensuite en ENOTEMPTY, purger les répertoires temporaires
(`find node_modules -maxdepth 2 -type d -name ".*-*" -exec rm -rf {} +`).

---

### 2026-06-30 — Un email de notification ne doit jamais précéder/bloquer une écriture métier critique

**Mistake**: Dans `supabase/functions/notify-calc-admin/index.ts`, l'email admin était
envoyé (`resend.emails.send` + `if (error) throw`) **avant** l'insert du prospect surtaxé.
C'est l'unique chemin d'écriture d'un prospect non authentifié. Quand Resend est tombé en
panne (clé/domaine), la fonction crashait en 500 avant l'insert → **tous les leads surtaxés
ont été perdus pendant ~15 jours** (cas « 8 allée Michin » invisible dans `/admin/prospects`).

**Root cause**: Ordre des opérations : une action best-effort (notification) plaçée avant
l'action métier critique (persistance du lead), avec un `throw` qui interrompt tout le flux.
Aggravé par des échecs silencieux côté front (`.catch(() => {})`).

**Rule**: Toujours exécuter l'écriture métier critique (insert/update DB) **avant** tout
envoi d'email, et rendre l'email best-effort (son échec ne doit jamais empêcher la
persistance). Garder le check `if (error) throw` Resend (conformité CLAUDE.md) mais **après**
que la donnée critique soit déjà écrite. Auditer les autres fonctions où un email précède une
écriture (mandat, dossier envoyé) selon le même principe.
