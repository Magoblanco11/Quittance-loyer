# Audit des routines Claude & roadmap — Juin 2026

> Objectif : évaluer les routines Claude actuelles (skills, hooks, CI, tasks),
> identifier ce qui peut être amélioré, et proposer de nouvelles routines pour
> accélérer **positivement** le développement de l'entreprise.
>
> **Statut** : document de recommandations. Rien n'est implémenté ici — chaque
> reco est à valider par Nicolas avant exécution.
> **Cadre d'évaluation** : dual BCG lens (rigueur analytique) + YC lens
> (entrepreneur mindset), aligné sur les North Star Metrics du `CLAUDE.md`.

---

## 1. Synthèse exécutive (lecture 60 s)

### Verdict global
La configuration Claude est **mature et bien pensée pour un produit fiscal
sensible**. Le vrai actif rare : une **boucle d'auto-correction** déjà en place
(Lovable pousse → `protected-files-guard` CI détecte → `lessons.md` documente →
skill `post-lovable-check` valide). Peu de projets ont ça.

Les angles morts sont **côté couverture** (moteurs fiscaux critiques sans test)
et **côté application automatique** des règles de sécurité (mandatées dans
`CLAUDE.md` mais vérifiées seulement à la main sur 43 Edge Functions).

### Forces
| Actif | Valeur |
|-------|--------|
| 3 skills locaux (`fiscal-calc-change`, `new-edge-function`, `post-lovable-check`) | Très spécialisés, anti-patterns documentés |
| 2 skills Supabase (symlinks) | Couverture sécurité + Postgres best practices |
| `protected-files-guard.yml` | Guard CI conscient du risque légal (CGI) |
| `tasks/lessons.md` | 4 leçons format Mistake→Root cause→Rule, exemplaires |
| Boucle auto-correction Lovable | Apprentissage systématique des incidents prod |
| Permissions minimalistes | Read-only + tests — surface d'attaque réduite |

### Gaps (chiffrés)
| Gap | Mesure | Risque |
|-----|--------|--------|
| `rvlCalculations.ts` sans test | 1103 LOC, 0 test — Art. 1518 A bis CGI | **TRÈS ÉLEVÉ** |
| Services taux DGFiP sans test | `communalTarifService.ts` 32k + `fiscaliteTauxService.ts` 6.9k LOC | **CRITIQUE** (transmis aux impôts) |
| TH + exonération sans test | `thResidenceSecondaireCalculations.ts`, `exonerationRenovationService.ts` | **ÉLEVÉ** |
| Sécurité Edge non auditée auto | 43 functions, règles JWT/ownership/select/Resend conventionnelles | **MOYEN-ÉLEVÉ** |
| TypeScript permissif | `strict: false`, ~178 `any`, lint absent sur `supabase/functions/**` | **MOYEN** |
| `CLAUDE.md` obsolète | « un seul test » (→ 3 suites), « 33 Edge Functions » (→ 43) | Faible mais érode la confiance |
| `tasks/todo.md` sous-utilisé | 0 tâche active depuis avril 2026 | Faible |
| Plugin `caveman` non documenté | Activé, usage non décrit | Faible |

### Top-5 ROI (détail en §5)
1. **Tests RVL** (B1) — risque légal max, effort moyen
2. **CI `edge-security-guard`** (A1) — 43 functions, mandaté mais non appliqué
3. **Skill `/feature-hypothesis`** (C1) — effort faible, levier sur le cœur opérationnel
4. **Corriger `CLAUDE.md`** (§3) — trivial, garde tout honnête
5. **Snapshot taux communaux** (B1) — donnée transmise aux impôts

---

## 2. Cartographie des routines actuelles

### Skills locaux (`.claude/skills/`)
| Skill | Rôle | Qualité | Note |
|-------|------|---------|------|
| `fiscal-calc-change` | Checklist avant/après modif moteur fiscal + bases légales CGI | ★★★★★ | Pattern `??` critique bien isolé |
| `new-edge-function` | Template Deno + checklist sécurité 8 points | ★★★★☆ | Manque une étape d'auto-audit finale |
| `post-lovable-check` | Validation post-commit tiers, fichiers protégés | ★★★★★ | Déclenchement manuel uniquement |

### Skills liés (symlinks `.agents/skills/`)
| Skill | Rôle | Note |
|-------|------|------|
| `supabase` | Sécurité Auth/RLS/Storage, CLI, MCP | Excellent, générique upstream |
| `supabase-postgres-best-practices` | 8 catégories perf Postgres, 35 références | Excellent, générique upstream |

### Hooks (`.claude/`)
| Hook | Déclencheur | Action |
|------|-------------|--------|
| `session-start.sh` | SessionStart (cloud uniquement) | `npm install` async, timeout 5 min |

→ **Aucun** PostToolUse / Stop / pre-commit. Le hook actuel est minimal mais correct.

### CI (`.github/workflows/`)
| Workflow | Déclencheur | Action |
|----------|-------------|--------|
| `ci.yml` | push + PR main/master | `npm run lint` + `vitest run` |
| `protected-files-guard.yml` | PR | Détecte 10 fichiers critiques → commente checklist CGI |
| `deploy-functions.yml` | push main + `supabase/functions/**` | Déploie Edge Functions |

### Tasks (`tasks/`)
| Fichier | État |
|---------|------|
| `lessons.md` | **Actif central** — 4 leçons de grande qualité |
| `todo.md` | Sous-utilisé — archive plutôt que tracking temps réel |

### Permissions (`.claude/settings.json`)
Read-only : `git diff/log/status`, `vitest run`, `npm run lint`, `Read`.
Plugin `caveman@caveman` activé (marketplace GitHub `JuliusBrussee/caveman`).

> **À valoriser** : la chaîne Lovable→guard→lessons→post-lovable-check est le
> meilleur élément de toute la config. Toute évolution doit la renforcer, pas la
> diluer.

---

## 3. Améliorations des routines existantes

| # | Routine | Amélioration | Effort | Impact |
|---|---------|--------------|--------|--------|
| 3.1 | `CLAUDE.md` | Corriger « un seul test » → 3 suites ; « 33 Edge Functions » → 43. Ajouter les 3 suites de test réelles. | Trivial | Confiance / exactitude |
| 3.2 | `new-edge-function` | Ajouter une étape finale d'auto-audit : grep des 4 règles sécurité (`getUser()`, `user_id`, pas de `select('*')`, réponse Resend vérifiée) avant « fonction prête ». | Faible | Sécurité |
| 3.3 | `protected-files-guard.yml` | Étendre la liste aux fichiers critiques non couverts : `communalTarifService.ts`, `fiscaliteTauxService.ts`. | Faible | Régression |
| 3.4 | `session-start.sh` + `post-lovable-check` | Rendre le check semi-automatique : au SessionStart, détecter commits externes (« Fast Visual Edit » / gpt-engineer) depuis le dernier run et **suggérer** le skill. Ne pas bloquer. | Moyen | Régression |

> Hypothèse business 3.4 : automatiser la détection des commits Lovable réduit le
> taux de régression silencieuse (cf. lesson 2026-03-21 : 74 % des commits du
> projet étaient Lovable, 3 régressions simultanées avant CI). Indicateur de
> succès : 0 régression non détectée sur fichier protégé sur les 3 mois suivants.

---

## 4. Nouvelles routines proposées

### Axe A — Sécurité & conformité

**A1. CI `edge-security-guard.yml` + skill `/edge-security-audit`**
- *Problème* : `CLAUDE.md` mandate JWT, ownership (`dossier.user_id === user.id`),
  colonnes explicites, capture des erreurs Resend — sur **43 functions**, vérifié
  uniquement à la main. Une faille RLS = fuite de PII fiscale.
- *Routine* : CI grep-based qui échoue si une function modifiée contient
  `select('*')` sur table sensible, ou n'appelle pas `getUser()`, ou envoie via
  Resend sans vérifier `error`. Skill `/edge-security-audit` pour la revue
  approfondie d'une function donnée.
- *Hypothèse* : rend les règles exécutables et non plus conventionnelles.
  Indicateur : 0 `select('*')` sur tables sensibles en prod.
- *Effort* : moyen · *Impact* : très élevé · *Cibles* : `.github/workflows/`, `.claude/skills/`

**A2. Skill `/rgpd-pii-audit`**
- *Problème* : risque LPF/CGI/RGPD. Aucune cartographie des flux PII vers
  l'externe (emails impôts, Resend, LandingAI, Google Maps).
- *Routine* : skill qui trace quels champs `owner_details` / `dossiers` partent
  vers quel service, et signale tout champ PII transmis sans nécessité.
- *Effort* : moyen · *Impact* : élevé (conformité) · *Cibles* : `.claude/skills/`

### Axe B — Qualité & régression

**B1. Skill `/scaffold-fiscal-test`**
- *Problème* : RVL (1103 LOC), TH, exonération, taux communaux : **0 test**.
  Régression légale silencieuse possible → réclamations invalides.
- *Routine* : skill générant une suite calquée sur le pattern
  `vlcHabitationCalculations.test.ts` (cas normaux + extrêmes + snapshot).
  Priorité : **RVL** → snapshot taux communaux → TH → exonération.
- *Hypothèse* : chaque moteur testé réduit le taux de rejet technique (North Star
  « taux de rejet technique < 1 % »). Indicateur : couverture des 6 moteurs
  fiscaux à 100 % sur les cas critiques.
- *Effort* : moyen · *Impact* : critique · *Cibles* : `src/lib/__tests__/`, `.claude/skills/`

**B2. Hook SessionStart enrichi** (voir 3.4 — détection Lovable). *Effort* : moyen.

**B3. Routine « before-done » câblant `/code-review`**
- *Problème* : `/code-review` existe mais n'est pas systématisé avant push sur
  fichiers à risque.
- *Routine* : convention (skill court ou section CLAUDE.md) : tout diff touchant
  un fichier protégé passe `/code-review` avant commit. Optionnel : prompt de
  rappel via hook.
- *Effort* : faible · *Impact* : moyen · *Cibles* : `CLAUDE.md` / `.claude/`

### Axe C — Vélocité produit

**C1. Skill `/feature-hypothesis`** ⭐
- *Problème* : la Strategic Vision (BCG/YC) du `CLAUDE.md` est de la prose. Rien
  ne force, avant de coder, à écrire l'hypothèse business et la métrique de succès.
- *Routine* : template imposant : (1) hypothèse business, (2) métrique de succès
  **définie avant déploiement**, (3) North Star ciblée, (4) check 80/20, (5)
  risque légal éventuel. Bloque l'implémentation tant que ce n'est pas rempli.
- *Hypothèse* : opérationnaliser « mesurer avant de déclarer victoire » augmente
  le ratio de features qui bougent réellement une North Star Metric.
- *Effort* : faible · *Impact* : élevé (discipline produit) · *Cibles* : `.claude/skills/`

**C2. Skill `/north-star`**
- *Problème* : les 5 North Star Metrics ne sont pas instrumentées — impossible de
  « mesurer avant de déclarer victoire » à la demande.
- *Routine* : skill exécutant des requêtes Supabase calculant taux d'envoi,
  acceptation SIP, délai mandat→envoi, taux de rejet, NPS, et les affichant vs
  cible.
- *Effort* : moyen · *Impact* : élevé · *Cibles* : `.claude/skills/` (+ requêtes SQL)

**C3. Skill `/analyse-rejets-sip`**
- *Problème* : « do things that don't scale / talk to users » — chaque rejet SIP
  est un signal produit non exploité systématiquement.
- *Routine* : skill catégorisant les `reclamations` rejetées (motif, département,
  moteur de calcul concerné) pour nourrir le backlog produit.
- *Effort* : moyen · *Impact* : moyen-élevé · *Cibles* : `.claude/skills/`

### Axe D — Hygiène des routines

| # | Action | Effort | Impact |
|---|--------|--------|--------|
| D1 | Rationaliser `tasks/todo.md` (assumer le rôle d'archive OU adopter une convention légère) ; garder `lessons.md` comme actif central. | Faible | Clarté |
| D2 | Documenter le plugin `caveman` (usage, raison d'activation) ou le retirer. | Faible | Clarté |
| D3 | **Signaler** (pas corriger maintenant) : `strict: false`, ESLint permissif (`no-explicit-any` OFF), lint absent sur `supabase/functions/**`. À traiter en dette progressive. | — | Moyen (long terme) |
| D4 | Élargir prudemment les permissions (`npm run build`, `git add` sur branche feature) pour réduire la friction sans ouvrir de risque. | Faible | Confort |

---

## 5. Roadmap priorisée par ROI

| Rang | Reco | Effort | Impact | Pourquoi en premier |
|------|------|--------|--------|---------------------|
| 1 | **B1 — Tests RVL** | Moyen | Critique | 1103 LOC, 0 test, risque légal CGI max |
| 2 | **A1 — CI edge-security-guard** | Moyen | Très élevé | 43 functions, règles mandatées non appliquées |
| 3 | **C1 — Skill `/feature-hypothesis`** | Faible | Élevé | Levier sur le cœur opérationnel, coût quasi nul |
| 4 | **§3.1 — Corriger `CLAUDE.md`** | Trivial | Moyen | Garde la doc honnête, base de tout le reste |
| 5 | **B1 — Snapshot taux communaux** | Moyen | Critique | Donnée transmise aux impôts |
| 6 | §3.3 — Étendre `protected-files-guard` | Faible | Moyen | Couvre les taux communaux côté CI |
| 7 | §3.2 + A2 — Audit sécurité/PII Edge | Moyen | Élevé | Conformité RGPD/LPF |
| 8 | C2 / C3 — North Star & rejets SIP | Moyen | Élevé | Instrumente la mesure produit |
| 9 | D1–D4 — Hygiène | Faible | Faible-moyen | Nettoyage continu |

**Séquencement suggéré** : commencer par 1→4 (quick wins à fort risque évité),
puis 5→7 (sécurité/conformité), puis 8→9 (vélocité produit & hygiène).

---

## 6. Ce qu'il NE faut PAS faire maintenant

- **TypeScript `strict: true` immédiat** : ~178 `any` à reprendre, coût élevé,
  ROI court terme faible. À faire en dette progressive (fichier par fichier).
- **Refonte ESLint complète** : idem, gain marginal vs risque de bruit.
- **Suite de tests Deno locale exhaustive** sur les 43 Edge Functions : infra
  lourde ; préférer le guard sécurité (A1) qui couvre 80 % du risque pour 20 %
  du coût.

> Conformément au principe `CLAUDE.md` « Simplicity First / No over-engineering ».

---

## Annexe — Hypothèses business à valider (BCG lens)

Chaque routine ci-dessus suit la règle « formuler l'hypothèse avant de coder ».
Les indicateurs de succès proposés doivent être **figés avant** toute
implémentation, et mesurés à 30/60/90 jours. Si une routine ne bouge aucune
North Star Metric, elle est dépriorisée (80/20 sans compromis).
