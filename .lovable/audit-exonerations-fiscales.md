# Audit Juridique - Exonérations et Abattements de Taxe Foncière

## Résumé de l'état actuel

| Dispositif | Statut | Priorité |
|------------|--------|----------|
| Art. 1388 CGI - Abattement 50% | ✅ Implémenté | - |
| Art. 1383-0-B CGI - Rénovation énergétique | ✅ Implémenté | - |
| Art. 1641 CGI - Frais de gestion différenciés | ✅ Implémenté | - |
| Art. 1390/1391 CGI - Personnes âgées/handicapées | ❌ Non implémenté | Haute |
| Art. 1388 bis CGI - Plafonnement 50% revenus | ❌ Non implémenté | Haute |
| Art. 1383 CGI - Construction neuve 2 ans | ❌ Non implémenté | Moyenne |
| Art. 1382 CGI - Bâtiments agricoles | ❌ Non applicable | - |

---

## EXONÉRATIONS NON IMPLÉMENTÉES À FORTE VALEUR

### 1. Exonération personnes âgées/handicapées (Art. 1390-1391 CGI)

**Base légale** : Articles 1390, 1391, 1391 B du CGI

**Conditions d'éligibilité** :
- Personnes âgées de **plus de 75 ans** au 1er janvier de l'année d'imposition
- OU titulaires de l'**AAH** (Allocation aux Adultes Handicapés)
- OU titulaires de l'**ASPA** (Allocation de Solidarité aux Personnes Âgées)
- Plafonds de revenus fiscaux de référence (RFR) 2024 pour exonération 2025 :
  - 1 part : **12 455 €**
  - 1,5 parts : **15 781 €**
  - 2 parts : **19 107 €**
  - Par demi-part supplémentaire : **+3 326 €**

**Type d'exonération** :
- **100% d'exonération** de la taxe foncière sur la résidence principale
- Automatique si conditions remplies (pas de démarche)

**Impact utilisateur** : Très fort pour les propriétaires modestes > 75 ans

**Implémentation suggérée** :
```typescript
interface EligibilitePersonnesAgees {
  age: number;                    // Âge au 1er janvier
  titulaire_aah: boolean;         // AAH
  titulaire_aspa: boolean;        // ASPA
  revenu_fiscal_reference: number; // RFR N-1
  nombre_parts: number;           // Parts fiscales
}
```

---

### 2. Plafonnement à 50% des revenus (Art. 1388 bis CGI)

**Base légale** : Article 1388 bis du CGI (dégrèvement spécial)

**Conditions d'éligibilité** :
- Résidence principale uniquement
- Revenu fiscal de référence (RFR) inférieur à un plafond :
  - 1 part : **29 288 €** (2025)
  - 1,5 parts : **37 154 €**
  - 2 parts : **45 019 €**
- Non éligibles aux exonérations totales (Art. 1390-1391)

**Calcul du dégrèvement** :
```
Dégrèvement = Taxe foncière - (RFR × 50%)
```

Si la taxe foncière dépasse 50% du RFR, l'excédent est dégrevé.

**Impact utilisateur** : Fort pour les propriétaires à revenus modestes

**Implémentation suggérée** :
```typescript
function calculerDegrevementPlafonnement(
  taxeFonciere: number,
  revenuFiscalReference: number
): { eligible: boolean; montantDegrevement: number } {
  const plafond50Pourcent = revenuFiscalReference * 0.50;
  
  if (taxeFonciere > plafond50Pourcent) {
    return {
      eligible: true,
      montantDegrevement: taxeFonciere - plafond50Pourcent
    };
  }
  
  return { eligible: false, montantDegrevement: 0 };
}
```

---

### 3. Exonération constructions neuves (Art. 1383 CGI)

**Base légale** : Article 1383 du CGI

**Conditions** :
- Construction neuve achevée
- Déclaration dans les **90 jours** suivant l'achèvement
- Exonération de **2 ans** à compter du 1er janvier suivant l'achèvement

**Portée** :
- S'applique à la part départementale (avant 2021) et peut s'appliquer à la part communale
- Les communes peuvent voter la suppression de cette exonération

**Implémentation suggérée** :
```typescript
interface EligibiliteConstructionNeuve {
  date_achevement: Date;
  declaration_deposee: boolean;
  date_declaration: Date;
  commune_exoneration_active: boolean; // Via délibération
}
```

---

### 4. Dégrèvement pour vacance (Art. 1389 CGI)

**Base légale** : Article 1389 du CGI

**Conditions** :
- Logement vacant **depuis plus de 3 mois**
- Vacance **indépendante de la volonté du propriétaire**
- Logement mis en location (annonces, mandat agence, etc.)

**Calcul** :
- Dégrèvement proportionnel à la durée de vacance
- Sur demande auprès du service des impôts

**Impact** : Utile pour les investisseurs locatifs

---

### 5. Dégrèvement pour travaux d'accessibilité (Art. 1391 C CGI)

**Base légale** : Article 1391 C du CGI

**Conditions** :
- Travaux d'adaptation du logement aux personnes handicapées
- Travaux éligibles : rampes, ascenseurs, sanitaires adaptés, etc.

**Dégrèvement** :
- Jusqu'à **15 000 €** sur 3 ans maximum
- Sur demande avec justificatifs des travaux

---

## PRIORITÉS D'IMPLÉMENTATION

| Rang | Dispositif | Complexité | Impact utilisateur |
|------|------------|------------|-------------------|
| 1 | Art. 1390-1391 (Âge/Handicap) | Moyenne | ⭐⭐⭐⭐⭐ |
| 2 | Art. 1388 bis (Plafonnement 50%) | Faible | ⭐⭐⭐⭐ |
| 3 | Art. 1383 (Neuf 2 ans) | Faible | ⭐⭐⭐ |
| 4 | Art. 1389 (Vacance) | Moyenne | ⭐⭐ |
| 5 | Art. 1391 C (Accessibilité) | Moyenne | ⭐⭐ |

---

## PROPOSITION D'INTERFACE UTILISATEUR

### Étape supplémentaire dans le formulaire VLC

**"Vérifier vos droits à exonération"**

```
┌─────────────────────────────────────────────────┐
│  🎯 Êtes-vous éligible à une exonération ?      │
├─────────────────────────────────────────────────┤
│                                                 │
│  ☐ J'ai plus de 75 ans                          │
│  ☐ Je suis titulaire de l'AAH                   │
│  ☐ Je suis titulaire de l'ASPA                  │
│                                                 │
│  Mon revenu fiscal de référence : [______] €    │
│  Nombre de parts fiscales : [___]               │
│                                                 │
│  ☐ Mon logement est une construction neuve      │
│    Date d'achèvement : [__/__/____]             │
│                                                 │
│  ☐ J'ai réalisé des travaux de rénovation       │
│    énergétique (voir étape dédiée)              │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## FICHIERS À CRÉER

| Fichier | Description |
|---------|-------------|
| `src/lib/exonerationPersonnesAgeesService.ts` | Calcul exonération Art. 1390-1391 |
| `src/lib/plafonnementRevenusService.ts` | Calcul dégrèvement Art. 1388 bis |
| `src/lib/exonerationConstructionNeuveService.ts` | Éligibilité Art. 1383 |
| `src/components/EligibiliteExonerationStep.tsx` | Formulaire UI |

---

## SOURCES JURIDIQUES

- **BOFiP IF-TFB-50** : Dégrèvements et exonérations
- **Article 1382 à 1391 E CGI** : Exonérations de taxe foncière
- **Article 1641 CGI** : Frais de gestion
- **PLF 2025** : Plafonds de revenus actualisés
