# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Projet

Générateur autonome de quittances de loyer PDF (React 18 + TypeScript + Vite + shadcn/ui).
Tout se passe côté navigateur : aucun backend, aucune donnée transmise.

## Commands

```bash
npm run dev        # Dev server sur le port 8080
npm run build      # Build de production
npm run lint       # ESLint
npm test           # Vitest (jsdom)
```

## Architecture

- `src/pages/QuittanceLoyer.tsx` — page unique (formulaire + génération)
- `src/lib/quittanceLoyerPdf.ts` — helpers purs et génération du PDF (jsPDF)
- `src/lib/__tests__/quittanceLoyerPdf.test.ts` — tests des helpers
- `src/components/ui/` — sous-ensemble shadcn/ui utilisé par la page

## Règles

- La quittance doit rester conforme à l'art. 21 de la loi n° 89-462 du 6 juillet 1989 :
  ne pas retirer de mention obligatoire du PDF sans référence légale.
- Un paiement partiel produit un **reçu**, jamais une quittance.
- Pas de dépendance réseau au moment de la génération : le PDF est construit
  entièrement dans le navigateur.
