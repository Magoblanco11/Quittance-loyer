---
description: Protocole de validation post-commit Lovable/gpt-engineer. Vérifie les fichiers protégés et lance les tests de régression.
when_to_use: Après un commit Lovable, après un merge externe, quand des fichiers protégés ont été modifiés, avant de marquer une tâche comme terminée après un commit tiers.
allowed-tools: Bash(git diff *) Bash(npx vitest *) Bash(node_modules/.bin/vitest *)
---

## Fichiers touchés par le dernier commit

!`git diff HEAD~1 HEAD --name-only 2>/dev/null || echo "(aucun commit précédent détecté)"`

## Protocole

### Étape 1 — Identifier les fichiers protégés

Ces fichiers déclenchent une validation obligatoire si présents dans la liste ci-dessus :

| Fichier | Risque |
|---------|--------|
| `src/lib/googleMapsLoader.ts` | API externe — breaking changes silencieux (v3.55+) |
| `supabase/functions/_shared/buildVLCCalculationHTML.ts` | Opérateurs `??` sur coefficients pouvant valoir 0 |
| `supabase/functions/generate-complete-dossier/index.ts` | Lookup coefficients correctif §3 |
| `src/lib/coefficientsRevalorisationService.ts` | Données fiscales légales (Art. 1518 bis CGI) |
| `src/components/HabitationVLCForm.tsx` | useEffect deps, stale state, 2000+ lignes |

### Étape 2 — Si un fichier protégé est touché

Lancer la suite de tests complète :

```bash
npx vitest run
```

### Étape 3 — Vérifier les patterns dangereux dans le diff

Chercher ces antipatterns dans le code modifié :

**Pattern ??  sur coefficients (CRITIQUE)**
```typescript
// ❌ BUGUÉ — storedValue = 0 bloque le fallback
const coef = storedValue ?? COEF_TABLE[key] ?? 0;

// ✅ CORRECT — la clé est la source authoritative
const coef = COEF_TABLE[key] ?? storedValue ?? 0;
```

**useEffect avec dépendances incomplètes**
```typescript
// ❌ BUGUÉ — si formData.caves change sur step 5, pas de recalcul
useEffect(() => { if (step >= 5) calculateVLC(); }, [step]);

// ✅ CORRECT — tous les champs du calcul dans le tableau
useEffect(() => { if (step >= 5) calculateVLC(); }, [
  step, formData.caves, formData.greniers, /* tous les champs utilisés */
]);
```

**select('*') sur tables sensibles**
```typescript
// ❌ INTERDIT
.select('*')  // sur dossiers_taxe_fonciere, owner_details, reclamations, property_documents

// ✅ CORRECT — colonnes explicites uniquement
.select('id, status, user_id, created_at')
```

### Étape 4 — Si Street View ou calcul VLC est affecté

Test manuel de l'interface requis — les tests automatiques ne couvrent pas l'intégration Google Maps.

### Résultat attendu

Signaler : tests passés ✅ ou échecs détaillés ❌, patterns dangereux trouvés ou non.
