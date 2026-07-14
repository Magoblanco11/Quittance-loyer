# Guide pour mettre à jour le projet sur GitHub

## Prérequis

### 1. Vérifier que Git est installé

Ouvrez PowerShell et exécutez :
```powershell
git --version
```

Si Git n'est pas installé :
- Téléchargez Git depuis : https://git-scm.com/download/win
- Installez-le avec les options par défaut
- Redémarrez PowerShell après l'installation

### 2. Configurer Git (si première utilisation)

```powershell
git config --global user.name "Votre Nom"
git config --global user.email "votre.email@example.com"
```

## Méthode 1 : Utiliser le script PowerShell automatique

Le script `update-github.ps1` automatise toutes les étapes :

```powershell
.\update-github.ps1
```

Le script va :
1. Vérifier que Git est installé
2. Vérifier l'état du dépôt
3. Ajouter tous les fichiers modifiés
4. Créer un commit avec un message descriptif
5. Pousser vers GitHub

## Méthode 2 : Commandes manuelles

### Étape 1 : Vérifier l'état du dépôt

```powershell
git status
```

### Étape 2 : Ajouter les fichiers modifiés

```powershell
# Ajouter tous les fichiers modifiés
git add .

# OU ajouter des fichiers spécifiques
git add src/lib/landingAIService.ts
git add supabase/functions/landing-ai-parse/index.ts
```

### Étape 3 : Créer un commit

```powershell
git commit -m "Améliorations : Authentification Landing AI, validation des formules, API taxes communales, Google Street View multi-angles"
```

### Étape 4 : Pousser vers GitHub

```powershell
# Si c'est la première fois (créer la branche)
git push -u origin main

# OU si la branche existe déjà
git push
```

## Résumé des améliorations à commiter

Les modifications suivantes ont été apportées :

1. **Authentification Landing AI** : Passage de `Basic` à `Bearer` token
2. **Validation des formules** : Système de validation contre le document Landing AI
3. **API taxes communales** : Amélioration de la robustesse de récupération des données
4. **Google Street View** : Support des angles multiples (heading, pitch, fov)
5. **Coefficients VLC** : Complétion des coefficients d'importance
6. **Documentation** : Ajout de commentaires et avertissements

## Dépannage

### Erreur : "git is not recognized"
- Installez Git depuis https://git-scm.com/download/win
- Redémarrez PowerShell

### Erreur : "not a git repository"
- Initialisez le dépôt : `git init`
- Ajoutez le remote : `git remote add origin https://github.com/VOTRE_USERNAME/VOTRE_REPO.git`

### Erreur : "authentication failed"
- Configurez vos identifiants Git
- Ou utilisez un Personal Access Token GitHub

### Erreur : "nothing to commit"
- Vérifiez que vous avez bien modifié des fichiers
- Vérifiez que les fichiers ne sont pas dans `.gitignore`





