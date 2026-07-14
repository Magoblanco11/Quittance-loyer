---
name: fiscal-calc-change
description: Procédure obligatoire avant et après toute modification d'un moteur de calcul fiscal (VLC, RVL, TEOM, TH, TLV). Utiliser quand on touche aux fichiers src/lib/*Calculations.ts ou *Service.ts.
disable-model-invocation: true
allowed-tools: Bash(npx vitest *) Bash(node_modules/.bin/vitest *) Read
---

# Checklist modification moteur fiscal

> Toute erreur de calcul peut invalider des milliers de dossiers. Traiter avec la rigueur d'un audit Big 4.

## Avant modification

- [ ] **Identifier la base légale** du calcul à modifier (voir tableau ci-dessous)
- [ ] **Formuler l'hypothèse business** : pourquoi ce changement ? Quel indicateur améliore-t-il ?
- [ ] **Snapshot de référence** : `npx vitest run src/lib/__tests__/coefficients.snapshot.test.ts`
- [ ] **Suite complète** : `npx vitest run`

## Moteurs et bases légales

| Fichier | Méthode | Base légale |
|---------|---------|-------------|
| `vlcCalculations.ts` + `vlcHabitationCalculations.ts` | VLC 1970 | Art. 324 O–R CGI |
| `rvlCalculations.ts` | RVL (post-2017) | Art. 1518 A bis CGI |
| `teomCalculations.ts` | TEOM | Art. 1388, 1521–1522 CGI |
| `exonerationRenovationService.ts` | Exonération rénovation énergétique | Art. 1383-0 B CGI |
| `thResidenceSecondaireCalculations.ts` | TH résidence secondaire | — |
| `tlvCalculations.ts` | Taxe sur logements vacants | — |
| `coefficientsActualisationService.ts` | Coefficients d'actualisation | Art. 1518 bis CGI |
| `coefficientsRevalorisationService.ts` | Coefficients de revalorisation | Art. 1518 bis CGI |

## Pattern critique — ne jamais introduire

```typescript
// ❌ BUGUÉ : storedValue = 0 bloque le fallback via ??
const coef = storedValue ?? COEF_TABLE[key] ?? 0;

// ✅ CORRECT : toujours préférer la clé (source authoritative)
const coef = COEF_TABLE[key] ?? storedValue ?? 0;
```

## Après modification

- [ ] `npx vitest run` → **tous les tests doivent passer**
- [ ] Snapshots : `npx vitest run src/lib/__tests__/coefficients.snapshot.test.ts`
- [ ] Regression guard : `npx vitest run src/lib/__tests__/regressionGuard.test.ts`
- [ ] **Documenter la référence légale dans le commit message** (ex: `fix(vlc): correct coef actualisation 2024 — Art. 1518 bis CGI`)

## Fichiers de données fiscales externes

Ces services appellent des APIs externes — les modifier nécessite de vérifier la cohérence avec les données DGFiP :

- `fiscaliteTauxService.ts` — taux communaux/intercommunaux/TEOM/GEMAPI/TSE (DGFiP open data)
- `communalTarifService.ts` — tarifs €/m²
- `coefficientsActualisationService.ts` — coefficients par année
- `coefficientsRevalorisationService.ts` — coefficients par année
