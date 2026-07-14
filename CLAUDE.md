# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> **OpenAI Codex reviews your output after every code delivery. Write code that passes a rigorous external review.**

---

## Strategic Vision

**Mission : devenir la référence #1 de la réclamation fiscale foncière en France.**

Chaque décision — technique, produit, UX — doit être évaluée à travers deux prismes simultanés :

### BCG Lens — Rigueur analytique

- **Hypothesis-driven** : avant de coder, formuler l'hypothèse business. *Exemple : "Ajouter le numéro fiscal dans l'email réduit le délai de traitement SIP de X jours"*. Si l'hypothèse n'est pas claire, ne pas implémenter.
- **80/20 sans compromis** : identifier les 20% de fonctionnalités qui génèrent 80% du volume de dossiers traités. Ne jamais sacrifier ce core pour de la complexité périphérique.
- **Mesurer avant de déclarer victoire** : toute amélioration doit avoir un indicateur de succès défini *avant* le déploiement (taux de conversion, délai de traitement, taux de rejet SIP, NPS).
- **Structure > vitesse** : une fonctionnalité mal conçue coûte 10× plus cher à corriger en production qu'en conception. Planifier, challenger, then execute.
- **Risque légal = risque entreprise** : ce produit opère sous LPF, CGI, RGPD. Une erreur de calcul ou de données transmises aux impôts peut invalider des milliers de dossiers. Traiter la conformité avec la même rigueur qu'un audit Big 4.

### YC Lens — Entrepreneur mindset

- **Do things that don't scale** : pour les 100 premiers clients, faire manuellement ce qui sera automatisé. Comprendre chaque rejet SIP, chaque blocage utilisateur, avant de construire des systèmes.
- **Talk to users obsessively** : chaque bug report est une opportunité de comprendre le parcours réel. Chaque admin qui clique deux fois est un signal de friction à éliminer.
- **Ship fast, learn faster** : une feature imparfaite en production vaut mieux qu'une feature parfaite en développement. Itérer sur du feedback réel.
- **Default alive** : chaque décision technique doit préserver la capacité à opérer avec une équipe réduite. Éviter les dépendances fragiles, les systèmes black-box, le code que personne ne peut maintenir.
- **The product is the growth engine** : la meilleure acquisition est un client qui a obtenu un dégrèvement et le dit à ses voisins. Chaque interaction doit mériter ce bouche-à-oreille.

### Décisions stratégiques — règle d'or

> **Tout changement non trivial doit être planifié, présenté et approuvé avant exécution.**
>
> "Non trivial" = tout ce qui touche au parcours utilisateur, au calcul fiscal, aux emails aux impôts, à la sécurité des données, ou à l'architecture back-end. En cas de doute : planifier d'abord.

### North Star Metrics (à garder en tête en permanence)

| Métrique | Définition | Cible |
|----------|-----------|-------|
| **Taux de dossiers envoyés** | Dossiers `sent` / dossiers `mandate_signed` | > 95% |
| **Taux d'acceptation SIP** | Réclamations `acceptation_totale` + `partielle` / `envoye` | Benchmarker vs. marché |
| **Délai mandat → envoi** | Médiane jours entre `mandate_signed` et `sent` | < 5 jours ouvrés |
| **Taux de rejet technique** | Erreurs `echec_envoi` / total tentatives | < 1% |
| **NPS propriétaire** | Score post-dégrèvement | > 70 |

---

## Commands

```bash
npm run dev        # Dev server on port 8080
npm run build      # Production build
npm run lint       # ESLint
npx vitest         # Run all tests (Vitest + jsdom)
npx vitest run src/lib/__tests__/vlcHabitationCalculations.test.ts  # Single test file
```

Tests live in `src/**/*.{test,spec}.{ts,tsx}`. Currently only `src/lib/__tests__/vlcHabitationCalculations.test.ts` exists — this is the critical calculation regression suite.

Edge Functions (Deno, not Node) are in `supabase/functions/`. They are not tested locally; test them against the deployed Supabase project.

## Architecture

### Frontend
React 18 + TypeScript + Vite. Path alias `@` → `src/`. Routes are all declared in `src/App.tsx`. UI is built with shadcn/ui (Radix primitives + Tailwind). Server state is managed exclusively with React Query (`@tanstack/react-query`).

### Backend
Supabase (Postgres + Auth + Storage) with Deno Edge Functions. The Supabase client is in `src/integrations/supabase/client.ts`. Generated types are in `src/integrations/supabase/types.ts` — update these when the schema changes.

### Dossier lifecycle

A **dossier** (`dossiers_taxe_fonciere`) is the central entity. Its `status` field drives the entire user journey:

```
created → email_verified → analyzed → mandate_signed → dossier_generated → sent → processing → closed
```

Key related tables: `owner_details` (PII), `reclamations`, `reclamation_packages` (PDF blob paths), `property_documents` (Storage), `centres_impots` (tax authority contacts by department).

Local (pre-auth) dossiers are stored in `sessionStorage` via `src/lib/localDossierService.ts` under the key `vlc_local_dossiers`. They are synced to Supabase on the `/sync-and-contest/:localId` route.

### Tax calculation engines

All engines are pure functions in `src/lib/`. They must never be modified without a CGI legal reference:

| File | Method | Legal basis |
|------|--------|-------------|
| `vlcCalculations.ts` + `vlcHabitationCalculations.ts` | VLC 1970 | Art. 324 O–R CGI |
| `rvlCalculations.ts` | RVL (post-2017) | Art. 1518 A bis CGI |
| `teomCalculations.ts` | TEOM | Art. 1388, 1521–1522 CGI |
| `exonerationRenovationService.ts` | Energy renovation exemption | Art. 1383-0 B CGI |
| `thResidenceSecondaireCalculations.ts` | TH secondary residence | — |
| `tlvCalculations.ts` | Vacant property tax | — |

External rate data is fetched by `fiscaliteTauxService.ts` (communal/intercommunal/TEOM/GEMAPI/TSE rates via the DGFiP open data API) and `communalTarifService.ts` (€/m² tariffs). Coefficients of actualization and revaluation are in `coefficientsActualisationService.ts` and `coefficientsRevalorisationService.ts`.

The main user-facing calculation form is `src/components/HabitationVLCForm.tsx` (>1800 lines). It orchestrates address geocoding, fiscal data fetching, VLC/RVL computation, and tunnels the user toward contestation.

### Edge Functions

33 Deno functions in `supabase/functions/`. Each function:
- Handles CORS preflight (`OPTIONS` → return with `corsHeaders`)
- Verifies JWT using the **anon key** client: `createClient(url, SUPABASE_ANON_KEY, { global: { headers: { Authorization } } }).auth.getUser()`
- Performs DB operations using the **service role key** client

**Security rules enforced in this repo:**
- Always verify JWT and dossier ownership (`dossier.user_id === user.id`) before accessing data
- Always select explicit columns — never `select('*')` on `dossiers_taxe_fonciere`, `owner_details`, `reclamations`, or `property_documents`
- Always capture and check Resend API responses: `const { error } = await resend.emails.send(...); if (error) throw new Error(...)`

### Admin routes

`/admin/*` routes are protected by `src/components/auth/AdminRoute.tsx`, which checks the `user_roles` table via the `has_role` RPC. Admin pages: `/admin/reclamations`, `/admin/reporting`, `/admin/contact`.

## Workflow Orchestration

### 1. Plan Node Default
- Enter plan mode for ANY non-trivial task (3+ steps or architectural decisions)
- If something goes sideways, STOP and re-plan immediately — don't keep pushing
- Use plan mode for verification steps, not just building
- Write detailed specs upfront to reduce ambiguity

### 2. Subagent Strategy
- Use subagents liberally to keep main context window clean
- Offload research, exploration, and parallel analysis to subagents
- For complex problems, throw more compute at it via subagents
- One task per subagent for focused execution

### 3. Self-Improvement Loop
- After ANY correction from the user: update `tasks/lessons.md` with the pattern
- Write rules for yourself that prevent the same mistake
- Ruthlessly iterate on these lessons until mistake rate drops
- Review lessons at session start for relevant project

### 4. Verification Before Done
- Never mark a task complete without proving it works
- Diff behavior between main and your changes when relevant
- Ask yourself: "Would a staff engineer approve this?"
- Run tests, check logs, demonstrate correctness

### 5. Demand Elegance (Balanced)
- For non-trivial changes: pause and ask "is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution"
- Skip this for simple, obvious fixes — don't over-engineer
- Challenge your own work before presenting it

### 6. Autonomous Bug Fixing
- When given a bug report: just fix it. Don't ask for hand-holding
- Point at logs, errors, failing tests — then resolve them
- Zero context switching required from the user
- Go fix failing CI tests without being told how

## Task Management

1. **Plan First**: Write plan to `tasks/todo.md` with checkable items
2. **Verify Plan**: Check in before starting implementation
3. **Track Progress**: Mark items complete as you go
4. **Explain Changes**: High-level summary at each step
5. **Document Results**: Add review section to `tasks/todo.md`
6. **Capture Lessons**: Update `tasks/lessons.md` after corrections

## Core Principles

- **Simplicity First**: Make every change as simple as possible. Minimal impact on existing code.
- **No Laziness**: Find root causes. No temporary fixes. Senior developer standards.
- **Minimal Impact**: Changes should only touch what's necessary. Avoid introducing unrelated modifications.

## Key external APIs

| API | Used by | Notes |
|-----|---------|-------|
| ADEME DPE open data | `supabase/functions/search-dpe/` | No key required |
| DGFiP fiscalité locale | `fiscaliteTauxService.ts` | No key required |
| Google Maps / Street View | `src/lib/googleMapsLoader.ts` | Key via `get-maps-key` Edge Function |
| INSEE | `src/lib/inseeService.ts` | Population, socioeconomic data |
| LandingAI Vision Agent | `supabase/functions/landing-ai-parse/` | OCR/AI parsing of tax notices |
| Resend | All `send-*` Edge Functions | Email delivery |

---

## Fichiers à risque élevé de régression

Ces fichiers contiennent une logique partagée sensible et sont fréquemment touchés par des commits Lovable/gpt-engineer. Toute modification doit déclencher une validation systématique.

| Fichier | Risque | Validation requise |
|---------|--------|-------------------|
| `src/lib/googleMapsLoader.ts` | API externe — breaking changes silencieux (v3.55+) | Test manuel Street View |
| `supabase/functions/_shared/buildVLCCalculationHTML.ts` | Opérateurs `??` sur coefficients pouvant valoir 0 | `npx vitest run` |
| `supabase/functions/generate-complete-dossier/index.ts` | Idem + lookup coefficients correctif §3 | `npx vitest run` |
| `src/lib/coefficientsRevalorisationService.ts` | Données fiscales légales (Art. 1518 bis CGI) | `npx vitest run` |
| `src/components/HabitationVLCForm.tsx` | useEffect deps, stale state, 2000+ lignes | `npx vitest run` + test manuel formulaire |

### Protocole après tout commit Lovable

Utiliser le skill `/post-lovable-check` — il injecte automatiquement le diff, vérifie les fichiers protégés, et guide la validation complète.

### Patterns à ne jamais introduire

Voir `.claude/skills/fiscal-calc-change/SKILL.md` pour la liste complète des antipatterns (opérateur `??` sur coefficients, useEffect deps, `select('*')`).

Règle critique : `const coef = COEF_TABLE[key] ?? storedValue ?? 0` — jamais l'inverse.
