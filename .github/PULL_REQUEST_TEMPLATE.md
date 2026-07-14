## Résumé des changements

<!-- Décrire brièvement ce qui a changé et pourquoi -->

## Type de changement

- [ ] UI / cosmétique (aucun impact sur les calculs fiscaux)
- [ ] Correction de bug (hors fichiers protégés)
- [ ] Nouvelle fonctionnalité
- [ ] **Fichier(s) protégé(s) modifié(s)** ← exige une revue complète du propriétaire

## Checklist

- [ ] `npx vitest run` vert (ou CI `Tests & Lint` verte)
- [ ] Si calcul fiscal modifié : référence légale CGI mentionnée ci-dessus
- [ ] Si `googleMapsLoader.ts` touché : Street View testé manuellement
- [ ] Si `HabitationVLCForm.tsx` touché : formulaire testé sur un cas réel
- [ ] Aucune régression introduite sur les 19 cas de test existants

---

> **Rappel** : les fichiers listés dans `.github/CODEOWNERS` requièrent l'approbation
> de `@Magoblanco11` avant tout merge. Le workflow `Protected Files Guard` postera
> automatiquement le diff des fichiers sensibles si l'un d'eux est modifié.
