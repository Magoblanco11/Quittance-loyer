# Quittance de loyer

Générateur gratuit de quittances de loyer au format PDF, conforme à l'article 21 de la
loi n° 89-462 du 6 juillet 1989.

## Fonctionnalités

- Formulaire simple : bailleur, locataire, logement, période, loyer et charges
- PDF avec toutes les mentions obligatoires (identités, adresses, période, détail
  loyer / charges / total, date de paiement, lieu et date d'établissement, signature,
  mention de gratuité)
- Paiement partiel : génère un **reçu** au lieu d'une quittance (la quittance étant
  réservée au paiement intégral)
- Envoi au locataire via un email pré-rempli (`mailto:`)
- 100 % côté navigateur (jsPDF) : aucune donnée n'est transmise à un serveur
- Informations du bailleur mémorisées en `localStorage` pour les quittances suivantes

## Développement

```bash
npm install
npm run dev        # Serveur de dev sur le port 8080
npm run build      # Build de production
npm run lint       # ESLint
npm test           # Tests unitaires (Vitest)
```

## Stack

React 18 + TypeScript + Vite, shadcn/ui (Radix + Tailwind), jsPDF.
