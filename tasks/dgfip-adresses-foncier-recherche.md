# Adresses DGFiP foncier — recherche & stratégie de routing des réclamations

> **But** : trouver une base fiable des adresses DGFiP du **service foncier**
> (SDIF), comprendre pourquoi le routing actuel échoue, et définir une stratégie
> hybride durable. **Document de recherche** — aucune modification de code/schéma
> à ce stade. Zone « emails aux impôts » = risque entreprise (CLAUDE.md).

---

## 1. Problème

Les réclamations partent au **mauvais service**. Les interlocuteurs SIP
transfèrent ou renvoient vers « centres d'impôt fonciers / DGFiP ». Correction
manuelle au cas par cas. Pas de base de données des adresses DGFiP trouvée.

**Impact North Star** : dégrade « taux de dossiers envoyés > 95% » et le délai
mandat → envoi (re-traitement manuel, transferts, délais SIP).

### Racine côté code (confirmée par exploration)

| Défaut | Détail | Fichier |
|--------|--------|---------|
| Destinataire primaire = SIP | `email_reclamation` (SIP) en tête, `email_sdif` seulement en copie | `supabase/functions/send-reclamation-email/index.ts` (~l.260-593) |
| Routing par département seul | 1 ligne par département, pas de secteur/commune | `supabase/functions/get-centre-impots/index.ts` |
| Données seedées en dur | 101 lignes, emails `sip.{ville}@…` et `sdif{dept}@…` **générés par motif**, jamais vérifiés | `supabase/migrations/20260114215026_*.sql`, `20260515120000_add_sdif_email.sql` |
| Corrections non persistantes | Override admin ponctuel par réclamation, jamais réécrit dans `centres_impots` → re-correction permanente | `src/components/admin/EmailPreviewModal.tsx`, `src/pages/AdminReclamationsV2.tsx` |
| Aucune source officielle | Pas d'intégration annuaire, pas d'UI d'édition de `centres_impots` | — |

### Fait métier

Réclamation sur **valeur locative / foncier** = compétence du **SDIF** (Service
Départemental des Impôts Fonciers, ex-CDIF), **pas le SIP**. D'où les transferts.
Le destinataire primaire doit être le service foncier, pas le SIP.

---

## 2. Pourquoi aucune « base unique » n'existe

- **Adresses postales + téléphones** de tous les services DGFiP (dont SDIF) :
  **publics** et téléchargeables.
- **Emails directs** des SDIF : **pas** dans un dataset public propre. L'annuaire
  officiel expose souvent un *formulaire de contact*, pas un email de service.

⇒ Conclusion : il faut un **socle officiel (adresses) + une base curée d'emails**
nourrie par les corrections terrain. C'est exactement la stratégie hybride.

---

## 3. Sources officielles (gratuites, maintenues, sans clé API)

### Source A — Coordonnées des structures DGFiP  *(socle adresses)*
- Plateforme : `data.economie.gouv.fr` (OpenDataSoft) — **même plateforme que les
  tarifs déjà consommés** par `src/lib/communalTarifService.ts`.
- Dataset : `coordonnees-des-structures-dgfip`.
- Contenu : nom, **catégorie de service** (permet d'isoler le foncier/SDIF),
  adresse postale, téléphone, horaires, département/commune.
- Limite : **pas d'email**.
- Page : https://data.economie.gouv.fr/explore/dataset/coordonnees-des-structures-dgfip/
- **Requête à exécuter** (confirmer champs + isoler le foncier) :
  ```
  https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/coordonnees-des-structures-dgfip/records?limit=5&where=search("foncier")
  ```

### Source B — API Annuaire de l'administration (DILA)  *(emails / service typé)*
- Plateforme : `api-lannuaire.service-public.fr` (OpenDataSoft) / data.gouv.fr.
- Dataset : `api-lannuaire-administration`.
- Contenu : service typé (`pivot`), adresse, **`adresse_courriel`** (email OU URL
  de formulaire — partiel), téléphone, `code_insee_commune`, horaires, site.
- Limite : emails incomplets / parfois formulaire.
- **Requête à exécuter** :
  ```
  https://api-lannuaire.service-public.fr/api/explore/v2.1/catalog/datasets/api-lannuaire-administration/records?limit=5&where=search("service départemental des impôts fonciers")
  ```

### Source C (repli ponctuel, non officiel)
Annuaires tiers (dispofi, calcul-impots) listent les SDIF avec adresse/horaires.
Utiles pour **spot-check** humain, **pas** comme source de données automatisée.

> ⚠️ **Egress** : ce conteneur est bloqué (`Host not in allowlist`). Lancer ces
> requêtes depuis un navigateur / un poste avec accès (l'app a déjà l'egress vers
> `data.economie.gouv.fr`). Les noms de champs ci-dessous sont **à confirmer en
> 1 requête** avant tout code — non affirmés.

---

## 4. Mapping champs → `centres_impots` (à confirmer via §3)

| Donnée | Source | Colonne cible actuelle | Action |
|--------|--------|------------------------|--------|
| Nom du service foncier | A (catégorie SDIF) | `nom` | remplacer SIP par SDIF |
| Adresse postale | A | `adresse_postale` | écraser |
| Téléphone | A | `telephone` | écraser |
| Département | A | `departement` | clé |
| Commune / `code_insee` | A / B | *(à ajouter)* `code_insee` | nouveau (routing fin) |
| Email service | B `adresse_courriel` + curation | `email_sdif` / *(nouv.)* `email_foncier` | seed + correction |
| Type de service | A/B | *(à ajouter)* `type_service` | SIP / SDIF / SPF |
| Traçabilité | — | *(à ajouter)* `email_source`, `verified_at`, `source_url` | audit/conformité |

---

## 5. Stratégie HYBRIDE recommandée

1. **Socle** : importer les services **foncier (SDIF)** depuis la Source A
   (adresses/téléphones autoritatifs et à jour).
2. **Emails** : seed depuis l'annuaire DILA (Source B) où un email existe, sinon
   vide → jamais d'email inventé.
3. **La correction admin prime toujours** : toute valeur corrigée à la main est
   horodatée (`verified_at`), marquée `email_source = 'correction_terrain'`, et
   **écrase** l'import. Un ré-import ne doit jamais l'écraser.
4. **Capture persistante** : chaque override d'envoi et chaque retour (« allez voir
   le SDIF ») est réécrit dans `centres_impots` → la base converge vers la vérité.
   Fin de la re-correction permanente.
5. **Routing** : destinataire **primaire = foncier (SDIF)**, SIP en repli ;
   dépasser le département-seul (secteur/commune via `code_insee`) quand la source
   le permet.
6. **Garde-fous (emails aux impôts)** : ne jamais auto-envoyer vers un email **non
   vérifié** ; conserver le BCC de contrôle ; gate de vérification avant de basculer
   un email en primaire.

---

## 6. Roadmap d'implémentation *(hors scope de cette recherche — pour validation ultérieure)*

| Étape | Détail | Fichiers |
|-------|--------|----------|
| Schéma | enrichir `centres_impots` : `type_service`, `code_insee`, `email_foncier`, `email_source`, `verified_at`, `source_url` | nouvelle migration |
| Service data | `dgfipStructuresService.ts` calqué sur `communalTarifService.ts` (fetch/retry/cache OpenDataSoft) | `src/lib/` |
| **UI admin CRUD** | édition **persistante** de `centres_impots` (corrige la fuite n°1) | `src/pages/AdminReclamationsV2.tsx`, `src/components/admin/` |
| Capture corrections | write-back depuis `reclamations.email_destinataire` / overrides | `send-reclamation-email`, `EmailPreviewModal` |
| Bascule routing | destinataire primaire = foncier | `supabase/functions/send-reclamation-email/index.ts` |

---

## 7. Vérification

À exécuter là où l'egress existe (navigateur/poste) :
1. Lancer les 2 requêtes du §3 → confirmer les **noms de champs** exacts.
2. Compter les services foncier (SDIF) retournés ; vérifier couverture des 101 dépts.
3. **Spot-check** : 3 départements (ex. un parisien, un rural, un DOM) — comparer
   adresse/email importés vs un **avis de taxe foncière réel**.
4. Vérifier que chaque correction terrain survit à un ré-import (n'est pas écrasée).

**Critère de succès** : baisse du taux de transfert/redirection SIP ; hausse du
taux de dossiers acceptés au 1er envoi (North Star « taux de dossiers envoyés »).

---

## 8. Réponse courte à « où est la base ? »

- **Adresses + tél de tous les services fonciers DGFiP** → dataset
  `coordonnees-des-structures-dgfip` sur `data.economie.gouv.fr` (filtre foncier).
- **Emails** → pas de base publique propre : annuaire DILA partiel + **curation
  interne nourrie par tes corrections**. C'est pour ça que tu n'en trouvais pas.
