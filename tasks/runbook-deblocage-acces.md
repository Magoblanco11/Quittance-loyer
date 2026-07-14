# Runbook — Débloquer l'accès à www.ma-taxe-fonciere.fr

**Dernière mise à jour : 2026-07-10**

## Diagnostic (établi le 2026-07-10)

- `www.ma-taxe-fonciere.fr` et l'apex résolvent vers **`185.158.133.1`**, l'IP mutualisée de l'hébergement **Lovable**.
- Cette infrastructure est massivement abusée pour du phishing depuis février 2025 (rapport Proofpoint : dizaines de milliers d'URLs malveillantes distribuées via Lovable, 5 000+ organisations ciblées). Conséquence : de nombreux filtres web d'entreprise (Fortinet, Zscaler, Palo Alto, Netskope, Symantec/Bluecoat…) bloquent l'IP/l'ASN Lovable ou classent les domaines qui y pointent en catégorie hostile ou « Newly Registered/Observed Domain ».
- Lovable **ne supporte pas** le proxy Cloudflare (orange cloud → erreur 1000) : l'IP mutualisée reste donc exposée tant que le site est hébergé chez Lovable.
- Signaux de méfiance côté code corrigés le 2026-07-10 : retrait de `cdn.gpteng.co` des CSP, unification des deux CSP, ajout HSTS et `security.txt`.

**Décision produit : rester sur Lovable.** Ce runbook couvre les actions restantes, qui sont hors-repo (portails vendors, DNS, support Lovable).

## Étape 0 — Identifier les bloqueurs (en continu)

À chaque signalement utilisateur « le site ne marche pas au bureau / depuis tel réseau » :

1. Demander une **capture d'écran de la page de blocage** — elle nomme presque toujours le vendor (FortiGuard, Zscaler, Netskope, Umbrella…) et la catégorie appliquée.
2. Consigner dans le tableau de suivi en bas de ce fichier : date, réseau/organisation, vendor, catégorie affichée.

## Étape 1 — Vérifier la catégorisation actuelle

Passer le domaine `ma-taxe-fonciere.fr` (et `www.`) sur chaque checker public :

| Vendor | URL de vérification |
|--------|---------------------|
| Fortinet FortiGuard | https://www.fortiguard.com/webfilter |
| Palo Alto | https://urlfiltering.paloaltonetworks.com |
| Zscaler | https://sitereview.zscaler.com |
| Symantec/Bluecoat | https://sitereview.bluecoat.com |
| Trellix (McAfee) TrustedSource | https://trustedsource.org |
| Cisco Talos | https://talosintelligence.com/reputation_center |
| Google Safe Browsing | https://transparencyreport.google.com/safe-browsing/search |

Résultat attendu : catégorie type **Finance / Real Estate / Information**. Tout résultat « Uncategorized », « Newly Registered/Observed Domain », « Phishing » ou « Suspicious » est à corriger (étape 2).

## Étape 2 — Soumettre les demandes de recatégorisation

Sur chaque portail de l'étape 1 où la catégorie est absente ou hostile, soumettre une demande de reclassification (les formulaires sont sur les mêmes pages). Catégorie cible : **Finance** ou **Real Estate**.

Points d'attention :

- **Fortinet / Zscaler « Newly Registered Domain »** : cette catégorie tombe normalement d'elle-même avec l'âge du domaine, mais la demande manuelle accélère (24–72 h en général).
- **Microsoft SmartScreen** : si un utilisateur voit un avertissement Edge/Defender, signaler le faux positif directement depuis Edge (… → Aide et commentaires → Signaler un site dangereux) ou via https://www.microsoft.com/wdsi/support/report-unsafe-site.
- Répondre depuis `contact@ma-taxe-fonciere.fr` si le vendor demande une preuve de légitimité (les mentions légales et le SIREN du site font foi).

## Étape 3 — Renforcer la réputation du domaine

- Vérifier la propriété du domaine dans **Google Search Console** et **Bing Webmaster Tools** (si pas déjà fait).
- S'assurer que les mentions légales (SIREN, adresse, contact) restent accessibles publiquement — les analystes des vendors les consultent.
- `https://www.ma-taxe-fonciere.fr/.well-known/security.txt` doit répondre en production après publication Lovable (ajouté au repo le 2026-07-10).

## Étape 4 — Contacter le support Lovable

Signaler à Lovable (support / help.lovable.dev) que l'IP mutualisée `185.158.133.1` est présente sur des listes de blocage à cause des abus de phishing sur leur plateforme, et demander :

1. S'ils proposent une **IP dédiée** ou un range « propre » pour les domaines custom payants.
2. Ce qu'ils font pour la délisting de leurs IP auprès des vendors.

Garder la réponse ici — elle conditionne le plan B.

## Étape 5 — Ré-attester à J+30

Repasser tous les checkers de l'étape 1 environ 30 jours après les soumissions, consigner les résultats ci-dessous.

**Indicateur de succès** : catégorie bénigne sur les 7 checkers + zéro nouveau signalement utilisateur de blocage sur 30 jours.

## Favicon Google (globe générique dans les résultats de recherche)

Constaté le 2026-07-10 : Google affiche le globe générique au lieu du logo. Le setup technique est correct (favicon 512×512 valide, balises présentes, robots.txt OK) ; corrigé le même jour : couche 48×48 ajoutée à `favicon.ico`, `logo.png` ré-encodé en vrai PNG (c'était un JPEG déguisé), déclarations `<link rel="icon">` assainies.

Actions restantes (côté Nicolas) :

1. Après publication Lovable : dans **Google Search Console**, inspecter `https://www.ma-taxe-fonciere.fr/` et **demander une réindexation**.
2. **Ne plus changer les fichiers ni les URLs de favicon** — la stabilité est un critère de prise en compte par Google (les favicons ont changé 3 fois entre le 27/05 et le 19/06, ce qui a retardé le rafraîchissement).
3. Patienter : Google rafraîchit les favicons sous quelques jours à quelques semaines. Le globe générique n'est **pas** un signe de pénalité.

## Risque résiduel et plan B

Tant que le site reste sur l'IP mutualisée Lovable, les blocages par **liste d'IP/ASN** (par opposition à la catégorisation par domaine) ne sont pas corrigeables de notre côté. Si des blocages persistent après la campagne de recatégorisation :

**Plan B — migrer le front vers Cloudflare Pages** (le backend Supabase ne change pas) :
- Le repo contient déjà `public/_headers` et `public/_redirects` au format Cloudflare Pages/Netlify.
- Build command : `npm run build`, output : `dist/`.
- Déploiement auto depuis GitHub à chaque commit sur `main` ; Lovable reste utilisable comme éditeur puisqu'il pousse sur GitHub.
- Repointer le DNS `www` + apex vers Cloudflare ; l'IP publique devient celle de Cloudflare (excellente réputation).

## Suivi des signalements et vérifications

| Date | Réseau / org | Vendor | Catégorie constatée | Action | Statut |
|------|--------------|--------|---------------------|--------|--------|
| | | | | | |
