## Objectif

Remplacer `public/og-image.png` (image de partage social, actuelle : fond bleu marine sombre + pastille "MTF") par une image cohérente avec la page d'accueil du site : fond clair avec dégradé doux primary→success, illustration de la scène famille + maison bleue déjà utilisée dans le Hero, et typographie du site.

## Contexte

- L'image incriminée est `public/og-image.png` (1200×630), référencée dans `index.html` (og:image, twitter:image) et dans `src/components/SEOHead.tsx` (`DEFAULT_OG_IMAGE`).
- La home (`src/components/Hero.tsx`) utilise :
  - fond `bg-gradient-to-b from-primary/5 via-background to-success/5` (bleu très clair → blanc → vert très clair)
  - illustration `src/assets/hero-scene.webp` (couple + maison bleue + maman/enfant/chien)
  - titre en gradient primary (bleu marine → bleu clair)
- Mémoire projet : orthographe exacte "MaTaxeFoncière.fr", couleurs navy/emerald, logo bouclier+maison.

## Plan d'exécution

1. **Générer la nouvelle image OG** (1200×630, PNG) via `imagegen` en tier `premium` (typographie lisible obligatoire pour un OG card) :
   - Fond : dégradé vertical très doux, du bleu très pâle en haut vers blanc puis un soupçon de vert menthe en bas (reprise exacte du dégradé Hero).
   - À gauche : illustration flat style de la scène famille + petite maison bleue à toit navy, cohérente avec `hero-scene.webp` (même palette bleu/navy/vert).
   - À droite : titre "MaTaxeFoncière.fr" en gros (police sans-serif moderne, navy #0a1e3f), sous-titre "Audit et Contestation de Taxe Foncière" en navy plus clair, puis mention "Vérifiez si vous payez trop — Gratuit et sans engagement" en emerald.
   - Petit badge/pastille bouclier navy + emerald en haut à gauche (rappel logo).
   - Aucune bande jaune/dorée (elle jurait avec l'identité du site).
2. **Sauvegarder** dans `public/og-image.png` (écrase l'existant → aucun changement de code nécessaire, l'URL reste stable pour les caches sociaux qui se rafraîchiront naturellement).
3. **QA visuelle** : ouvrir le PNG généré, vérifier lisibilité du texte à 600×315 (rendu LinkedIn/Twitter), pas de débordement, contraste AA sur le fond clair, orthographe "MaTaxeFoncière.fr" strictement respectée (memory constraint).
4. **Ne rien toucher** au code : `index.html`, `SEOHead.tsx`, et les meta restent inchangés puisque le chemin `og-image.png` est conservé.

## Points hors scope

- Pas de modification de la home elle-même.
- Pas de nouvelle route ni de nouveau composant.
- Pas de changement de `SEOHead.tsx` ni des balises meta.
- Pas de génération d'un favicon ou d'un logo (uniquement l'OG social card).

## Risque

- Cache des plateformes sociales (Facebook, LinkedIn, Twitter) : l'ancienne image peut persister quelques heures ; solution manuelle via les debuggers respectifs si urgent (hors scope de ce plan).

Souhaitez-vous que je lance la génération ?
