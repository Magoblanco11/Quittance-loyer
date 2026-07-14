# Sources de données officielles

Ce document référence toutes les sources de données officielles utilisées par l'application pour le calcul de la taxe foncière.

---

## API Valeur Locative Cadastrale (Tarifs au m²)

| Attribut | Valeur |
|----------|--------|
| **Source officielle** | Direction Générale des Finances Publiques (DGFIP) |
| **Portail** | https://data.economie.gouv.fr |
| **Dataset** | `descriptif-tarifs-des-locaux-d-habitation_2024` |
| **URL API** | https://data.economie.gouv.fr/api/explore/v2.1/catalog/datasets/descriptif-tarifs-des-locaux-d-habitation_2024 |
| **Licence** | Licence Ouverte v2.0 (Etalab) |
| **Base légale** | Article 1496 du Code Général des Impôts |
| **Date de référence** | 1er janvier 1970 (métropole) |
| **Mise à jour** | Annuelle |

### Description des données

Les tarifs locatifs communaux sont établis par l'administration fiscale et servent de base au calcul de la valeur locative cadastrale des locaux d'habitation.

**Champs disponibles :**
- `nom_de_la_commune` : Nom de la commune
- `departement` : Code département (2 caractères)
- `code_commune` : Code commune (3 chiffres)
- `nature_locaux` : Type de local (H = Habitation, D = Dépendances)
- `categorie` : Catégorie du local (1 à 8 pour l'habitation, A à D pour les dépendances)
- `vl_au_m2` : Valeur locative au mètre carré (en euros)
- `serie_tarif_bati` : Série du tarif bâti

### Catégories de locaux

| Catégorie | Description |
|-----------|-------------|
| 1 | Locaux de grand luxe |
| 2 | Locaux de luxe |
| 3 | Locaux très confortables |
| 4 | Locaux confortables |
| 5 | Locaux assez confortables |
| 6 | Locaux ordinaires |
| 7 | Locaux médiocres |
| 8 | Locaux très médiocres |

### Catégories de dépendances (nature_locaux = D)

Les enregistrements `nature_locaux="D"` publient une valeur locative au m² **par catégorie de dépendance et par commune**, utilisée pour valoriser les garages/box/parkings détachés.

| Catégorie | Lecture opérationnelle (SIP 91) | Surface forfaitaire indicative |
|-----------|--------------------------------|-------------------------------|
| A | Garage fermé | 12 m² |
| B | Box | 12 m² |
| C | Parking en sous-sol | 12 m² |
| D | Parking extérieur | 12 m² |

Repères complémentaires de l'administration : place handicapé 15 m², garage double 24 m².

> ⚠️ Dans les procès-verbaux d'évaluation communaux, les catégories A–D des dépendances sont formellement des **classes de qualité**. Le mapping type→catégorie ci-dessus (garage fermé / box / sous-sol / extérieur) est la lecture opérationnelle communiquée par le SIP de l'Essonne (échange 2026), appliquée nationalement par le produit. En cas de divergence constatée dans une commune, le tarif moyen des dépendances puis le tarif habitation servent de repli (voir `CommunalTarifService.resolveTarifDependance`).

---

## API Taux de Fiscalité Locale

| Attribut | Valeur |
|----------|--------|
| **Source officielle** | Direction Générale des Finances Publiques (DGFIP) |
| **Portail** | https://data.economie.gouv.fr |
| **Dataset** | `impots-locaux` |
| **Licence** | Licence Ouverte v2.0 (Etalab) |

### Données disponibles

- Taux communal de taxe foncière
- Taux intercommunal (EPCI)
- Taux départemental (supprimé depuis 2021)
- Taux global agrégé

---

## Coefficients d'actualisation départementaux

| Attribut | Valeur |
|----------|--------|
| **Source** | Bulletin Officiel des Finances Publiques (BOFiP) |
| **Référence** | Tableau 230 - IF-TFB-20-10-10-20 |
| **Base légale** | Articles 1497 et suivants du CGI |

Ces coefficients permettent d'actualiser les valeurs locatives de 1970 pour tenir compte de l'évolution des loyers dans chaque département.

---

## Coefficients de revalorisation annuels

| Attribut | Valeur |
|----------|--------|
| **Source** | Loi de finances annuelle |
| **Application** | National |

Coefficient voté chaque année par le Parlement pour revaloriser les bases d'imposition.

---

## Références légales

- **Article 1496 CGI** : Définition de la valeur locative cadastrale
- **Article 1497 CGI** : Coefficients d'actualisation
- **Articles 324 P, Q, R, S Annexe III CGI** : Critères d'évaluation (caractère architectural, entretien, situation)
- **BOFiP IF-TFB** : Instructions fiscales relatives à la taxe foncière sur les propriétés bâties

---

## Gestion du cache

L'application utilise un cache localStorage pour optimiser les performances et réduire les appels API :

- **Durée de validité** : 24 heures
- **Clé de cache** : `communal_tarif_[codeInsee]_[categorie]`
- **Vidage manuel** : `CommunalTarifService.clearCache()`

---

*Document généré automatiquement - Dernière mise à jour : Décembre 2024*
