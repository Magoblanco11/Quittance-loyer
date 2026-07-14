# Revue Complète — ma-taxe-fonciere

> Architecte : Claude Sonnet 4.6 · Date : 2026-03-11
> Branche : `claude/review-taxe-fonciere-project-68ugG`

---

## Sommaire des priorités

| # | Fichier(s) | Thème | Impact | Effort |
|---|-----------|-------|--------|--------|
| 1 | `vlcCalculations.ts` + `rvlCalculations.ts` | Coefficient de revalorisation incohérent entre les deux fichiers | **CRITIQUE** | < 30 min |
| 2 | `vlcCalculations.ts` l. 276 | `calculateSurfacePondereeImportance` utilise toujours les coefficients MAISONS | **CRITIQUE** | < 30 min |
| 3 | `vlcCalculations.ts` l. 197–203 + `PropertyData` l. 32 | Énumération `etat_entretien` incomplète → coefficients manquants | **CRITIQUE** | < 30 min |
| 4 | `generate-complete-dossier/index.ts` l. 573 | Type `ContestationArgument[]` itéré comme `string[]` → PDF affiche "[object Object]" | **CRITIQUE** | < 30 min |
| 5 | `exonerationRenovationService.ts` l. 187 | Base de calcul de l'économie incorrecte | **MAJEUR** | < 30 min |
| 6 | `HabitationVLCForm.tsx` l. 265 | Dépendance `formData.taxYear` absente du tableau de deps useEffect | **MAJEUR** | < 30 min |
| 7 | `HabitationVLCForm.tsx` l. 281–285 | Double appel `calculateVLC` lors de l'arrivée à l'étape 5 | **MAJEUR** | < 30 min |
| 8 | `App.tsx` + routes | Routes utilisateur non protégées (`/mes-reclamations`, `/suivi/:dossierId`) | **MAJEUR** | 1–2 h |
| 9 | `rvlCalculations.ts` l. 738–758 | Import dynamique dans une fonction pure synchrone (LandingAI) | **MAJEUR** | 1–2 h |
| 10 | `fiscaliteTauxService.ts` l. 103 + l. 131 | `record: any`, injection potentielle dans l'URL de recherche | **MAJEUR** | 1–2 h |
| 11 | `App.tsx` l. 39 + 44–45 | QueryClient sans config, deux Toasters montés simultanément | Mineur | < 30 min |
| 12 | `App.tsx` toutes les routes | Absence de `React.lazy` / `Suspense` → bundle initial ≈ 30+ pages | Mineur | 1–2 h |
| 13 | `HabitationVLCForm.tsx` | Composant monolithique > 700 lignes mélangeant UI et logique métier | Mineur | > 2 h |
| 14 | `rvlCalculations.ts` + `vlcCalculations.ts` | Duplication complète de `calculateEquivalencesSuperficielles` | Mineur | 1–2 h |
| 15 | `exonerationRenovationService.ts` l. 293–304 | `verifierDeliberationCommune` retourne toujours `exonerationActive: true` | Mineur | 1–2 h |

---

## 1. Fonctionnalités — Complétude et cohérence

### 1.a Écrans / flux incomplets

---

**[F-01] Double Toaster — notifications en doublon potentiel**

- **Fichier** : `src/App.tsx` l. 44–45
- **Description** : `<Toaster />` (shadcn/ui) et `<Sonner />` sont tous deux montés à la racine. Si du code appelle `useToast` et d'autres parties appellent `toast` (Sonner), deux notifications peuvent apparaître pour un même événement.
- **Impact** : Mineur
- **Correction** : Choisir un seul système de notification et supprimer l'autre. Préférer Sonner (plus moderne) et migrer tous les `useToast` vers `sonner`.
- **Effort** : 1–2 h (migration des appels)

---

**[F-02] Routes utilisateur sans protection d'authentification**

- **Fichier** : `src/App.tsx` l. 58, 67–68
- **Description** : `/suivi/:dossierId` et `/mes-reclamations` sont accessibles sans être connecté ; un utilisateur non-authentifié arrive sur ces pages et voit une page vide ou une erreur Supabase non gérée. Les routes admin sont elles bien protégées par `<AdminRoute />`.
- **Impact** : **MAJEUR** (accès aux données d'un autre utilisateur par brute-force d'UUID)
- **Correction** : Créer un `<ProtectedRoute />` analogue à `<AdminRoute />` qui redirige vers `/auth` si `!session`, et l'appliquer à `/suivi/:dossierId`, `/mes-reclamations`, `/contestation/:dossierId`.

```tsx
// src/components/auth/ProtectedRoute.tsx
const { data: { session } } = await supabase.auth.getSession();
if (!session) return <Navigate to="/auth" replace />;
return <Outlet />;
```

- **Effort** : 1–2 h

---

**[F-03] `verifierDeliberationCommune` simulée — résultat toujours positif**

- **Fichier** : `src/lib/exonerationRenovationService.ts` l. 293–304
- **Description** : La fonction retourne systématiquement `exonerationActive: true, tauxApplicable: 100` pour toute commune. L'utilisateur croit que sa commune a délibéré en faveur de l'exonération alors qu'elle peut ne pas l'avoir fait.
- **Impact** : Mineur (UX trompeur, pas d'erreur de calcul fiscal)
- **Correction** : Afficher un disclaimer explicite dans l'UI : *« Vérification de délibération communale non disponible – résultat indicatif »* en attendant l'implémentation de l'API. Ne pas présenter cette valeur comme certaine.
- **Effort** : < 30 min

---

**[F-04] Calcul VLC déclenché deux fois à l'arrivée à l'étape 5**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 268–285
- **Description** : Deux `useEffect` déclenchent `calculateVLC()` quasi-simultanément : le premier à `step === 5` (après 2,5 s), le second dès que les taux fiscaux arrivent (immédiatement après le fetch). Si le fetch se termine avant les 2,5 s, `calculateVLC` s'exécute deux fois de suite, ce qui peut produire un flash de résultat incorrect puis correct.
- **Impact** : **MAJEUR** (résultat transitoirement erroné visible par l'utilisateur)
- **Correction** : Utiliser un flag `fiscalDataLoaded` pour ne déclencher le recalcul que lorsque toutes les données sont prêtes, ou consolider les deux `useEffect` en un seul qui attend la fin du fetch.
- **Effort** : < 30 min

---

**[F-05] Stale closure sur `formData.taxYear` dans le useEffect fiscal**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 184–265
- **Description** : `fetchFiscalData` lit `formData.taxYear` (l. 219) à l'intérieur d'un `useEffect` dont le tableau de dépendances (l. 265) ne contient pas `formData.taxYear`. Si l'utilisateur change l'année fiscale après avoir sélectionné une adresse, les données fiscales ne sont pas rechargées.
- **Impact** : **MAJEUR** (données de taux incorrectes silencieusement)
- **Correction** : Ajouter `formData.taxYear` aux dépendances du `useEffect` ou extraire la valeur en variable locale avant la fermeture.

```tsx
// Ligne 265 corrigée :
}, [validatedAddress, formData.propertyType, formData.taxYear]);
```

- **Effort** : < 30 min

---

**[F-06] Absence de feedback de progression lors de la génération PDF**

- **Fichier** : `supabase/functions/generate-complete-dossier/index.ts` (côté Edge) + composant appelant
- **Description** : La génération du PDF (téléchargement de photos, composition PDF, upload) peut prendre plusieurs dizaines de secondes. L'utilisateur voit uniquement un spinner générique sans indication d'avancement.
- **Impact** : Mineur (UX)
- **Correction** : Retourner des Server-Sent Events ou implémenter des étapes de progression via la base de données (`status: 'generating_pdf'` → `'pdf_ready'`), avec un polling React Query `refetchInterval`.
- **Effort** : > 2 h

---

### 1.b Cas limites non traités

---

**[F-07] Division par zéro dans `calculerTEOM` quand `vlcActualisee = 0`**

- **Fichier** : `src/lib/teomCalculations.ts` l. 71
- **Description** : `pourcentageEcart = teomPayee > 0 ? (difference / teomPayee) * 100 : 0` est correctement gardé, mais si `teomPayee = 0` et `teomCalculee = 0`, `difference = 0` — OK. Cependant si `vlcActualisee = 0`, `baseImposable = 0`, `teomCalculee = 0`, et si `teomPayee > 0`, `pourcentageEcart` vaut 100 % : l'argument « erreur de calcul » se déclenche alors que la cause est une VLC nulle fournie par l'utilisateur.
- **Impact** : Mineur (message d'erreur trompeur)
- **Correction** : Ajouter une garde `if (vlcActualisee <= 0) throw new Error('VLC actualisée invalide')` en entrée de `calculerTEOM`.
- **Effort** : < 30 min

---

**[F-08] Commune sans données fiscales — pas de message explicite dans le formulaire**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 238–240
- **Description** : `setFiscalDataError(true)` est appelé mais son effet sur l'UI n'est pas visible dans les extraits lus. Si aucun composant ne consomme `fiscalDataError`, l'utilisateur avance dans le formulaire avec les taux à 0, ce qui produit une taxe estimée = 0 € — déclenchant l'alerte admin (l. 421) sans avertir l'utilisateur.
- **Impact** : **MAJEUR** (résultat silencieusement faux)
- **Correction** : Afficher une `<Alert variant="warning">` à l'étape 4 si `fiscalDataError === true`, invitant l'utilisateur à saisir manuellement les taux depuis son avis de taxe foncière.
- **Effort** : < 30 min

---

**[F-09] Cas fiscal non traité : `etat_entretien = 'exceptionnel'` ou `'tres_bon'`**

- **Fichier** : `src/lib/vlcCalculations.ts` l. 197–203 + `src/integrations/supabase/types.ts` (colonne `etat_entretien`)
- **Description** : L'interface `PropertyData` (l. 32) accepte 8 valeurs pour `etat_entretien` (`exceptionnel`, `tres_bon`, `bon`, `assez_bon`, `passable`, `mediocre`, `mauvais`, `tres_mauvais`) mais la table `COEFFICIENTS_ENTRETIEN` n'en définit que 5 (`excellent`, `bon`, `assez_bon`, `passable`, `mediocre`). Les valeurs `exceptionnel`, `tres_bon`, `mauvais`, `tres_mauvais` retournent `undefined` → interprété comme `NaN` dans les calculs → **correctif_ensemble = NaN → VLC = NaN**.
- **Impact** : **CRITIQUE** (résultat NaN pour ces états d'entretien)
- **Correction** : Aligner les deux énumérations. Dans `vlcCalculations.ts`, remplacer les clés pour correspondre aux valeurs de l'interface, ou ajouter les entrées manquantes :

```typescript
export const COEFFICIENTS_ENTRETIEN: Record<string, number> = {
  exceptionnel: 1.20,  // = excellent
  tres_bon: 1.15,       // Entre excellent et bon
  bon: 1.10,
  assez_bon: 1.00,
  passable: 0.90,
  mediocre: 0.80,
  mauvais: 0.80,        // = mediocre
  tres_mauvais: 0.70,   // En dessous de médiocre
};
```

> ⚠️ Vérifier les valeurs exactes dans l'Art. 324 P CGI avant tout merge.

- **Effort** : < 30 min

---

### 1.d Fonctionnalités en doublon

---

**[F-10] Duplication complète de `calculateEquivalencesSuperficielles`**

- **Fichiers** : `src/lib/vlcCalculations.ts` l. 312–376 et `src/lib/rvlCalculations.ts` l. 516–581
- **Description** : Les deux fonctions sont quasi-identiques (même logique, mêmes constantes). Toute correction dans l'une doit être répercutée manuellement dans l'autre — risque de divergence future.
- **Impact** : Mineur (maintenabilité)
- **Correction** : Extraire dans `src/lib/equivalencesSuperficielles.ts`, puis importer depuis les deux fichiers.
- **Effort** : 1–2 h

---

**[F-11] Deux systèmes de coefficients d'importance (`vlcCalculations.ts` vs `rvlCalculations.ts`)**

- **Fichiers** : `src/lib/vlcCalculations.ts` l. 138–169 (clés string `'cat1'`…`'cat8'`) et `src/lib/rvlCalculations.ts` l. 314–337 (clés numériques `1`…`8`)
- **Description** : Les mêmes coefficients Art. 324 O CGI sont définis deux fois avec des formats de clés différents. Les valeurs sont identiques mais la maintenance est doublée.
- **Impact** : Mineur
- **Correction** : Centraliser dans un seul fichier partagé avec clés numériques (cohérent avec `CATEGORIES_LOCAUX`).
- **Effort** : 1–2 h

---

## 2. Architecture technique — Qualité et maintenabilité

### 2.a Composants trop gros

---

**[A-01] `HabitationVLCForm.tsx` — composant monolithique de 700+ lignes**

- **Fichier** : `src/components/HabitationVLCForm.tsx`
- **Description** : Un seul composant gère les 6 étapes du tunnel, 3 appels API, la logique de calcul VLC, les animations, la sauvegarde Supabase et la navigation. Le composant recalcule tout à chaque modification de n'importe quel champ.
- **Impact** : Mineur (maintenabilité, performances)
- **Correction** : Décomposer en sous-composants par étape (`Step1Address`, `Step2Surfaces`, etc.) avec un hook custom `useVLCForm` pour la logique d'état. Les calculs VLC sont déjà externalisés dans `vlcHabitationCalculations.ts` — c'est un bon point.
- **Effort** : > 2 h

---

### 2.c Types TypeScript

---

**[A-02] `currentUser: any` dans `HabitationVLCForm`**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 60
- **Description** : `const [currentUser, setCurrentUser] = useState<any>(null)` — perd le typage de `User` fourni par `@supabase/supabase-js`.
- **Impact** : Mineur
- **Correction** :
```typescript
import type { User } from '@supabase/supabase-js';
const [currentUser, setCurrentUser] = useState<User | null>(null);
```
- **Effort** : < 30 min

---

**[A-03] `record: any` dans `FiscaliteTauxService`**

- **Fichier** : `src/lib/fiscaliteTauxService.ts` l. 103, 139, 143
- **Description** : La méthode `extractTaux(record: any, ...)` et les callbacks `.map((record: any) => ...)` désactivent le typage sur les réponses API. Une erreur de nom de champ passe inaperçue à la compilation.
- **Impact** : **MAJEUR** (bugs silencieux si l'API change)
- **Correction** : Typer la réponse API avec une interface `FiscaliteApiRecord` listant les champs connus comme `string | number | null`.
- **Effort** : < 30 min

---

**[A-04] Injection potentielle dans l'URL de `searchCommunes`**

- **Fichier** : `src/lib/fiscaliteTauxService.ts` l. 131
- **Description** : `LIKE "${query}%"` insère directement la valeur de `query` dans l'URL sans échappement. Si `query` contient `"` ou des caractères OQCS (ex: `"Paris" OR 1=1`), la requête est malformée. Risque limité (API publique côté serveur) mais mauvaise pratique.
- **Impact** : Mineur (défense en profondeur)
- **Correction** : Encoder la valeur : `encodeURIComponent(query)` et utiliser la syntaxe de l'API (paramètre séparé si supporté).
- **Effort** : < 30 min

---

### 2.d Gestion d'état

---

**[A-05] QueryClient sans `staleTime` ni `retry`**

- **Fichier** : `src/App.tsx` l. 39
- **Description** : `new QueryClient()` utilise les défauts : `staleTime = 0` (chaque montage de composant refetch) et `retry = 3`. Résultat : les appels à `FiscaliteTauxService`, `CommunalTarifService`, etc. sont répétés inutilement à chaque navigation.
- **Impact** : Mineur (performance réseau)
- **Correction** :
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 1,
    },
  },
});
```
- **Effort** : < 30 min

---

**[A-06] Appels API dans `useEffect` au lieu de `useQuery`**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 184–265
- **Description** : `fetchFiscalData` est un `useEffect` manuel avec gestion d'erreur ad-hoc, sans cache. Si l'utilisateur revient sur l'adresse, l'appel est refait. React Query n'est pas utilisé pour ces fetches.
- **Impact** : Mineur (performance, DX)
- **Correction** : Migrer vers `useQuery({ queryKey: ['fiscalite', codeInsee, taxYear], queryFn: ... })` pour bénéficier du cache, du loading state, et du retry automatique.
- **Effort** : 1–2 h

---

### 2.e Edge Functions > 300 lignes

---

**[A-07] `generate-complete-dossier/index.ts` — fonction unique de ~700 lignes**

- **Fichier** : `supabase/functions/generate-complete-dossier/index.ts`
- **Description** : Une seule fonction Deno gère l'authentification, la récupération de 5 tables Supabase, le téléchargement de photos, la génération d'un PDF multi-pages et l'upload vers Storage. Elle dépasse les 700 lignes et contient de nombreuses fonctions helpers locales.
- **Impact** : Mineur (maintenabilité)
- **Correction** : Extraire les helpers PDF dans `_shared/pdfHelpers.ts`, les helpers d'argument dans `_shared/argumentsBuilder.ts`, et découper le handler principal en étapes claires.
- **Effort** : > 2 h

---

**[A-08] Import dynamique dans une fonction pure (`calculateCoefficientCorrecteur`)**

- **Fichier** : `src/lib/rvlCalculations.ts` l. 738–758
- **Description** : `calculateCoefficientCorrecteur` est une fonction synchrone pure qui lance un `import('./landingAIService')` asynchrone pour valider la formule en DEV. L'import dynamique est un effet de bord dans une pure function, invisible en tests unitaires, et peut provoquer des imports en cascade au runtime.
- **Impact** : **MAJEUR** (anti-pattern, effets de bord non contrôlés)
- **Correction** : Supprimer ce bloc entier (l. 738–758). La validation de la formule doit se faire dans des tests unitaires (Jest/Vitest) qui comparent le résultat à des valeurs de référence du document officiel.
- **Effort** : < 30 min

---

### 2.f CORS et validations

---

**[A-09] CORS `*` sur l'Edge Function**

- **Fichier** : `supabase/functions/generate-complete-dossier/index.ts` l. 5–8
- **Description** : `'Access-Control-Allow-Origin': '*'` autorise n'importe quelle origine. Acceptable pour une API publique, mais cette endpoint génère des PDFs confidentiels. Le JWT obligatoire (l. 302–330) constitue la vraie barrière.
- **Impact** : Mineur (défense en profondeur)
- **Correction** : Restreindre à `process.env.SITE_URL` ou laisser tel quel si l'auth JWT est suffisante (ce qui est le cas ici).
- **Effort** : < 30 min

---

## 3. Optimisations — Performance et UX

### 3.a Bundle size

---

**[O-01] Absence de lazy loading des routes**

- **Fichier** : `src/App.tsx` l. 7–37
- **Description** : Les 30+ pages sont importées statiquement. Le bundle initial inclut tout le code de toutes les pages, y compris `AdminReporting`, `ProfessionnelRVLForm`, etc.
- **Impact** : Mineur (LCP dégradé)
- **Correction** :
```tsx
const AdminReporting = React.lazy(() => import('./pages/AdminReporting'));
// Entourer <Routes> d'un <Suspense fallback={<Spinner />}>
```
Prioritiser les pages admin (rarement visitées) et les guides SEO (contenu statique).
- **Effort** : 1–2 h

---

### 3.c Formulaires

---

**[O-02] `calculateVLC` recréée à chaque render**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 332
- **Description** : `calculateVLC` est déclarée comme fonction ordinaire à l'intérieur du composant, donc recréée à chaque render. Le second `useEffect` (l. 281) qui l'appelle n'inclut pas `calculateVLC` dans ses dépendances → risque de stale closure si le composant re-rend entre-temps.
- **Impact** : Mineur
- **Correction** : `const calculateVLC = useCallback(() => { ... }, [formData, validatedAddress, isGrandeAgglomeration, currentUser])`.
- **Effort** : < 30 min

---

**[O-03] Animation compteur sans nettoyage garanti**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 288–308
- **Description** : L'`useEffect` de l'animation retourne bien un `clearInterval`, mais il est conditionné à `vlcResult?.comparaison?.surpaiement_potentiel && vlcResult.comparaison.difference > 0`. Si la condition n'est pas vraie, l'effet ne retourne rien → fuite potentielle si vlcResult change plusieurs fois.
- **Impact** : Mineur
- **Correction** : Toujours retourner le cleanup même si aucun interval n'a été créé, ou utiliser `useRef` pour stocker l'id d'interval.
- **Effort** : < 30 min

---

### 3.e Accessibilité

---

**[O-04] Icônes Lucide sans `aria-label`**

- **Fichier** : `src/components/HabitationVLCForm.tsx` l. 13 (imports)
- **Description** : Les icônes Lucide (`Home`, `Building`, etc.) utilisées comme éléments décoratifs ou interactifs dans le formulaire ne sont pas systématiquement accompagnées d'un `aria-hidden="true"` (si décoratif) ou d'un `aria-label` (si interactif). Navigation clavier non testée.
- **Impact** : Mineur (accessibilité RGAA)
- **Correction** : Pour les icônes purement décoratives : `<Home aria-hidden="true" />`. Pour les boutons icon-only : `<Button aria-label="Retour à l'étape précédente"><ArrowLeft /></Button>`.
- **Effort** : 1–2 h

---

## 4. Calculs fiscaux — Conformité

### 4.a CRITIQUE — Coefficient de revalorisation incohérent entre fichiers

---

**[FISC-01] Deux valeurs contradictoires du coefficient de revalorisation cumulé**

- **Fichiers** :
  - `src/lib/vlcCalculations.ts` l. 240 : `COEFFICIENT_REVALORISATION_2026 = 2.454`
  - `src/lib/rvlCalculations.ts` l. 442–451 : valeurs 2020–2025 (max `3.45` pour 2025)
- **Description** : Les deux fichiers de calcul utilisent des valeurs différentes pour le coefficient de revalorisation cumulé (Art. 1518 bis CGI). `2.454` est inférieur de ~30 % à `3.45` — l'un des deux est nécessairement incorrect. Cet écart provoque une VLC actualisée significativement différente selon le chemin de calcul emprunté.

  La LFI 2025 a fixé le coefficient annuel à **+3,9 %** pour 2025 (Art. 1518 bis). Le coefficient **cumulé** depuis 1970 est de l'ordre de **1,039 × valeur 2024** et non une valeur absolue de 2.454 ou 3.45. Il faut distinguer :
  - **Coefficient d'actualisation** (Tableau 230 — par département, appliqué une fois) : de l'ordre de 1,5 à 2,5
  - **Coefficient de revalorisation** (Art. 1518 bis — annuel) : ~1,039 pour 2025

- **Impact** : **CRITIQUE** (les deux méthodes produisent des résultats incompatibles)
- **Correction** : Décider d'une source unique de vérité. Si `2.454` est le coefficient cumulé d'actualisation-revalorisation (produit des deux), il doit être documenté comme tel. Si ce sont deux coefficients séparés, `COEFFICIENT_REVALORISATION_2026` doit être le facteur annuel (~1.039), pas le produit cumulé. Centraliser dans `src/lib/coefficientsRevalorisationService.ts` (qui existe déjà) et importer depuis les deux fichiers.
- **Effort** : < 30 min (correction) + validation juridique obligatoire

---

**[FISC-02] `calculateSurfacePondereeImportance` utilise toujours les coefficients MAISONS**

- **Fichier** : `src/lib/vlcCalculations.ts` l. 272–295
- **Description** : La fonction utilise `COEFFICIENTS_IMPORTANCE[category]` qui est aliasé sur `COEFFICIENTS_IMPORTANCE_MAISONS` (l. 169, marqué `@deprecated`). Le paramètre `propertyType` n'est pas passé à `calculateSurfacePondereeImportance`, donc un appartement est calculé avec les coefficients d'importance des maisons individuelles au lieu de `COEFFICIENTS_IMPORTANCE_COLLECTIFS`. L'Art. 324 O CGI distingue explicitement les deux.

  Exemple d'impact : catégorie 1, surface 50 m²
  - Maison : 20 × 3.00 + 30 × 0.90 = **87 m²**
  - Appartement : 20 × 2.60 + 30 × 0.90 = **79 m²**

  Soit 10 % d'erreur systématique sur tous les appartements.

- **Impact** : **CRITIQUE** (erreur systématique sur les appartements)
- **Correction** : Passer le type de bien en paramètre et sélectionner la bonne table :

```typescript
export function calculateSurfacePondereeImportance(
  category: string,
  surface: number,
  propertyType: 'house' | 'apartment' | 'commercial' = 'house'
): { surface_ponderee: number; coefficient_moyen: number } {
  const coeffsTable = getCoefficientsImportance(propertyType);
  const coeffs = coeffsTable[category] || coeffsTable['default'];
  // ... reste inchangé
}
```

- **Effort** : < 30 min

---

**[FISC-03] Bug critique dans le PDF — type `ContestationArgument[]` traité comme `string[]`**

- **Fichier** : `supabase/functions/generate-complete-dossier/index.ts` l. 573
- **Description** : `teomResult.argumentsContestation` est de type `ContestationArgument[]` (objets avec `id`, `titre`, `description`, `baseJuridique`, `force`) mais le code itère avec `forEach((arg: string)` et appelle `cleanTextForPdf(arg)`. La conversion `toString()` produit `"[object Object]"` dans le PDF généré.
- **Impact** : **CRITIQUE** (dossier PDF avec contenu illisible)
- **Correction** :
```typescript
teomResult.argumentsContestation.forEach((arg: ContestationArgument) => {
  argumentsPrincipaux.push(cleanTextForPdf(arg.titre + ' : ' + arg.description));
});
```
- **Effort** : < 30 min

---

### 4.b Coefficients 2024/2025

---

**[FISC-04] Coefficient de neutralisation RVL non validé**

- **Fichier** : `src/lib/rvlCalculations.ts` l. 26–27
- **Description** : L'Art. 1518 A bis CGI (mentionné dans le brief) fixe le coefficient de neutralisation à **1.034** pour les locaux d'habitation en 2017. Ce coefficient est passé librement en paramètre (`coefficient_neutralisation: number`) sans valeur par défaut hardcodée ni validation de la plage admissible. Un utilisateur qui entre 0 ou 2 ne reçoit aucune alerte.
- **Impact** : **MAJEUR** (résultat fiscalement incorrect)
- **Correction** : Ajouter une valeur par défaut et une validation :

```typescript
const COEFFICIENT_NEUTRALISATION_DEFAUT = 1.034; // Art. 1518 A bis CGI
// Dans calculateRVL :
const coefNeutralisation = property.coefficient_neutralisation || COEFFICIENT_NEUTRALISATION_DEFAUT;
if (coefNeutralisation < 0.5 || coefNeutralisation > 2.0) {
  console.warn('Coefficient de neutralisation hors plage:', coefNeutralisation);
}
```

- **Effort** : < 30 min

---

### 4.c Cas limites fiscaux

---

**[FISC-05] Indivision, SCI, usufruit — base de calcul non adaptée**

- **Fichier** : `supabase/functions/generate-complete-dossier/index.ts` l. 29–34 (`STATUT_LABELS`)
- **Description** : Les statuts `indivision`, `sci`, `usufruit` sont reconnus pour l'affichage dans le PDF mais aucun mécanisme n'adapte le calcul de la taxe (quote-part d'indivision, droits de l'usufruitier vs nu-propriétaire selon Art. 1400 CGI). La taxe est calculée sur 100 % de la VLC quelle que soit la situation.
- **Impact** : Mineur (périmètre d'abord habituel = propriétaire unique, mais documentation incorrecte)
- **Correction** : Soit limiter explicitement le service aux propriétaires uniques, soit implémenter la quote-part et documenter la limitation clairement dans l'UI.
- **Effort** : > 2 h

---

**[FISC-06] Exonération Art. 1383-0 B — économie calculée sur la taxe totale, pas sur la base imposable**

- **Fichier** : `src/lib/exonerationRenovationService.ts` l. 186–189
- **Description** :
```typescript
const economieAnnuelle = eligible
  ? propertyData.taxeFonciereActuelle * (tauxEffectif / 100)
  : 0;
```
L'Art. 1383-0 B CGI accorde une exonération sur la **base d'imposition** (VLC × 50%), pas directement sur la taxe finale (qui inclut déjà les taux communaux et intercommunaux). La formulation est conceptuellement correcte si `taxeFonciereActuelle` représente bien la taxe appliquée au bien, car :

`économie = VLC × 50% × taux_global × taux_exo = taxe_actuelle × taux_exo`

Toutefois la documentation et le commentaire devraient clairement préciser que `taxeFonciereActuelle` est la taxe brute AVANT application de l'exonération (i.e., sans exonération déjà en cours), pour éviter une mauvaise utilisation par des développeurs futurs.

- **Impact** : Mineur (calcul mathématiquement équivalent si correctement alimenté)
- **Correction** : Ajouter un commentaire de documentation explicite et renommer le paramètre `taxe_fonciere_hors_exoneration` pour lever l'ambiguïté.
- **Effort** : < 30 min

---

**[FISC-07] `calculateSurfaceDependancesVLC1970` — incohérence P2/P3 vs coefficients réglementaires**

- **Fichier** : `src/lib/rvlCalculations.ts` l. 632–677
- **Description** : La fonction mappe P2 (surface secondaire couverte) sur un coefficient `0.40` fixe (« moyen ») alors que les Art. 324 N CGI distinguent :
  - Caves, greniers, celliers : **0.40**
  - Garages attenants, remises couvertes : **0.60**
  - Terrasses couvertes : **0.60**

  P3 (surface secondaire non couverte) est mappée sur `COEFFICIENTS_PONDERATION_DEPENDANCES.terrasse = 0.60` mais selon le BOFiP, les terrasses non couvertes peuvent avoir un coefficient **0.20** (standard) ou **0.50** (grande agglomération).

- **Impact** : **MAJEUR** (coefficient systématiquement approximatif pour P2)
- **Correction** : Séparer P2 en sous-catégories (caves/greniers vs garages/remises) ou documenter explicitement que la simplification P2 = 0.40 est une approximation conservatrice. Pour P3, appliquer le bon coefficient selon `is_grande_agglomeration`.
- **Effort** : 1–2 h

---

## Résumé des actions prioritaires

### Corrections immédiates (< 30 min chacune — à faire avant tout déploiement)

1. **[FISC-01]** Unifier le coefficient de revalorisation entre `vlcCalculations.ts` et `rvlCalculations.ts`
2. **[FISC-02]** Passer `propertyType` à `calculateSurfacePondereeImportance` pour les appartements
3. **[FISC-03]** Corriger l'itération `ContestationArgument[]` dans `generate-complete-dossier`
4. **[F-09]** Compléter `COEFFICIENTS_ENTRETIEN` avec les 8 valeurs de l'enum `etat_entretien`
5. **[F-05]** Ajouter `formData.taxYear` aux dépendances du useEffect fiscal
6. **[F-04]** Éliminer le double calcul VLC à l'étape 5
7. **[A-08]** Supprimer l'import dynamique LandingAI de `calculateCoefficientCorrecteur`
8. **[FISC-04]** Hardcoder la valeur par défaut du coefficient de neutralisation (1.034)

### Corrections importantes (1–2 h chacune)

9. **[F-02]** Ajouter `<ProtectedRoute>` sur `/suivi/:dossierId` et `/mes-reclamations`
10. **[F-08]** Afficher un message d'erreur explicite quand `fiscalDataError = true`
11. **[A-03]** Typer `record` dans `FiscaliteTauxService`
12. **[FISC-07]** Séparer les sous-catégories de P2 dans `calculateSurfaceDependancesVLC1970`

### Améliorations structurelles (> 2 h)

13. **[F-10]** Extraire `calculateEquivalencesSuperficielles` en module partagé
14. **[O-01]** Ajouter `React.lazy` + `Suspense` sur les routes non-critiques
15. **[A-01]** Décomposer `HabitationVLCForm` en sous-composants + hook custom
16. **[A-06]** Migrer les fetches fiscaux vers `useQuery` React Query

---

*Ce rapport ne propose aucune modification des formules fiscales sans référence légale explicite. Toute correction touchant aux coefficients (§ FISC-01, FISC-02, FISC-04, FISC-07) doit être validée contre le BOFiP et l'Art. concerné avant merge.*
