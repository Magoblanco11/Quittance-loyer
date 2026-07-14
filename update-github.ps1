# Script PowerShell pour mettre à jour le projet sur GitHub
# Usage: .\update-github.ps1

Write-Host "=== Mise a jour du projet sur GitHub ===" -ForegroundColor Cyan
Write-Host ""

# Fonction pour trouver et ajouter Git au PATH
function Find-AndAddGitToPath {
    # Emplacements communs ou Git peut etre installe
    $gitPaths = @(
        "C:\Program Files\Git\cmd\git.exe",
        "C:\Program Files (x86)\Git\cmd\git.exe",
        "C:\Program Files\Git\bin\git.exe",
        "C:\Program Files (x86)\Git\bin\git.exe",
        "$env:LOCALAPPDATA\Programs\Git\cmd\git.exe",
        "$env:ProgramFiles\Git\cmd\git.exe",
        "$env:ProgramFiles(x86)\Git\cmd\git.exe"
    )
    
    # Chercher Git dans les emplacements communs
    foreach ($gitPath in $gitPaths) {
        if (Test-Path $gitPath) {
            $gitDir = Split-Path (Split-Path $gitPath -Parent) -Parent
            $gitCmdPath = Join-Path $gitDir "cmd"
            if (-not ($env:Path -like "*$gitCmdPath*")) {
                $env:Path = "$gitCmdPath;$env:Path"
                Write-Host "  Git trouve et ajoute au PATH : $gitCmdPath" -ForegroundColor Cyan
            }
            return $true
        }
    }
    
    return $false
}

# Verifier que Git est installe
Write-Host "[1/6] Verification de Git..." -ForegroundColor Yellow
try {
    $gitVersion = git --version 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Git n'est pas dans le PATH"
    }
    Write-Host "OK Git trouve : $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "  Git n'est pas dans le PATH, recherche en cours..." -ForegroundColor Yellow
    if (Find-AndAddGitToPath) {
        try {
            $gitVersion = git --version 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Host "OK Git trouve : $gitVersion" -ForegroundColor Green
            } else {
                throw "Git toujours introuvable apres ajout au PATH"
            }
        } catch {
            Write-Host "ERREUR : Git n'est pas installe ou n'est pas accessible" -ForegroundColor Red
            Write-Host "  Telechargez Git depuis : https://git-scm.com/download/win" -ForegroundColor Yellow
            Write-Host "  Apres installation, redemarrez PowerShell" -ForegroundColor Yellow
            exit 1
        }
    } else {
        Write-Host "ERREUR : Git n'est pas installe ou n'est pas dans le PATH" -ForegroundColor Red
        Write-Host "  Telechargez Git depuis : https://git-scm.com/download/win" -ForegroundColor Yellow
        Write-Host "  Apres installation, redemarrez PowerShell" -ForegroundColor Yellow
        exit 1
    }
}

# Verifier que nous sommes dans un depot Git
Write-Host ""
Write-Host "[2/6] Verification du depot Git..." -ForegroundColor Yellow
if (-not (Test-Path ".git")) {
    Write-Host "ATTENTION Ce repertoire n'est pas un depot Git" -ForegroundColor Yellow
    Write-Host "  Voulez-vous initialiser le depot maintenant ? (O/N)" -ForegroundColor Yellow
    $initResponse = Read-Host
    if ($initResponse -eq "O" -or $initResponse -eq "o") {
        git init
        if ($LASTEXITCODE -eq 0) {
            Write-Host "OK Depot Git initialise" -ForegroundColor Green
        } else {
            Write-Host "ERREUR lors de l'initialisation du depot" -ForegroundColor Red
            exit 1
        }
    } else {
        Write-Host "  Operation annulee" -ForegroundColor Yellow
        exit 0
    }
} else {
    Write-Host "OK Depot Git detecte" -ForegroundColor Green
}

# Configurer le remote GitHub
Write-Host ""
Write-Host "[3/6] Configuration du remote GitHub..." -ForegroundColor Yellow
$githubUrl = "https://github.com/Magoblanco11/tax-reclaim-wizard.git"
$remoteExists = $false
$currentRemote = ""

try {
    $remotes = git remote -v 2>&1
    if ($LASTEXITCODE -eq 0 -and -not [string]::IsNullOrWhiteSpace($remotes)) {
        $remoteExists = $true
        if ($remotes -match "origin\s+(\S+)") {
            $currentRemote = $matches[1]
            Write-Host "  Remote 'origin' trouve : $currentRemote" -ForegroundColor Cyan
        }
    }
} catch {
    # Pas de remote configure
}

if (-not $remoteExists) {
    Write-Host "  Ajout du remote 'origin'..." -ForegroundColor Yellow
    git remote add origin $githubUrl
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Remote 'origin' ajoute : $githubUrl" -ForegroundColor Green
    } else {
        Write-Host "ERREUR lors de l'ajout du remote" -ForegroundColor Red
        exit 1
    }
} elseif ($currentRemote -ne $githubUrl) {
    Write-Host "  Le remote 'origin' pointe vers : $currentRemote" -ForegroundColor Yellow
    Write-Host "  Voulez-vous le mettre a jour vers : $githubUrl ? (O/N)" -ForegroundColor Yellow
    $updateResponse = Read-Host
    if ($updateResponse -eq "O" -or $updateResponse -eq "o") {
        git remote set-url origin $githubUrl
        if ($LASTEXITCODE -eq 0) {
            Write-Host "OK Remote 'origin' mis a jour : $githubUrl" -ForegroundColor Green
        } else {
            Write-Host "ERREUR lors de la mise a jour du remote" -ForegroundColor Red
            exit 1
        }
    }
} else {
    Write-Host "OK Remote 'origin' deja configure correctement" -ForegroundColor Green
}

# Verifier l'etat du depot
Write-Host ""
Write-Host "[4/6] Verification de l'etat du depot..." -ForegroundColor Yellow
$status = git status --porcelain
if ([string]::IsNullOrWhiteSpace($status)) {
    Write-Host "ATTENTION Aucun changement detecte" -ForegroundColor Yellow
    Write-Host "  Voulez-vous quand meme creer un commit vide ? (O/N)" -ForegroundColor Yellow
    $response = Read-Host
    if ($response -ne "O" -and $response -ne "o") {
        Write-Host "  Operation annulee" -ForegroundColor Yellow
        exit 0
    }
} else {
    Write-Host "OK Changements detectes :" -ForegroundColor Green
    git status --short
}

# Ajouter les fichiers
Write-Host ""
Write-Host "[5/6] Ajout des fichiers modifies..." -ForegroundColor Yellow
git add .
if ($LASTEXITCODE -eq 0) {
    Write-Host "OK Fichiers ajoutes avec succes" -ForegroundColor Green
} else {
    Write-Host "ERREUR lors de l'ajout des fichiers" -ForegroundColor Red
    exit 1
}

# Creer le commit
Write-Host ""
Write-Host "[6/6] Creation du commit..." -ForegroundColor Yellow
$commitMessage = @"
Ameliorations : Authentification Landing AI, validation des formules, API taxes communales, Google Street View multi-angles

- Authentification Landing AI : Passage de Basic a Bearer token (VISION_AGENT_API_KEY)
- Validation des formules : Systeme de validation contre le document Landing AI comme source de verite
- API taxes communales : Amelioration de la robustesse de recuperation des donnees (gestion des variations de structure)
- Google Street View : Support des angles multiples (heading, pitch, fov) pour captures multi-angles
- Coefficients VLC : Completion des coefficients d'importance pour toutes les categories
- Documentation : Ajout de commentaires et avertissements pour distinction habitation/commercial
"@

git commit -m $commitMessage
if ($LASTEXITCODE -eq 0) {
    Write-Host "OK Commit cree avec succes" -ForegroundColor Green
} else {
    Write-Host "ERREUR lors de la creation du commit" -ForegroundColor Red
    exit 1
}

# Demander si l'utilisateur veut pousser vers GitHub
Write-Host ""
Write-Host "=== Commit cree avec succes ===" -ForegroundColor Green
Write-Host ""
Write-Host "Voulez-vous pousser les changements vers GitHub ? (O/N)" -ForegroundColor Yellow
$pushResponse = Read-Host

if ($pushResponse -eq "O" -or $pushResponse -eq "o") {
    Write-Host ""
    Write-Host "Poussee vers GitHub..." -ForegroundColor Yellow
    
    # Essayer de pousser sur la branche actuelle
    $branch = git branch --show-current
    if ([string]::IsNullOrWhiteSpace($branch)) {
        # Essayer de detecter la branche par defaut
        $defaultBranch = "main"
        $branches = git branch 2>&1
        if ($branches -match "\*\s+(\S+)") {
            $defaultBranch = $matches[1]
        } elseif ($branches -match "master") {
            $defaultBranch = "master"
        }
        Write-Host "ATTENTION Aucune branche detectee, tentative de push sur '$defaultBranch'..." -ForegroundColor Yellow
        git push -u origin $defaultBranch
    } else {
        Write-Host "  Branche actuelle : $branch" -ForegroundColor Cyan
        git push -u origin $branch
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "OK Changements pousses vers GitHub avec succes !" -ForegroundColor Green
        Write-Host "  Depot : https://github.com/Magoblanco11/tax-reclaim-wizard" -ForegroundColor Cyan
    } else {
        Write-Host "ERREUR lors de la poussee vers GitHub" -ForegroundColor Red
        Write-Host "  Causes possibles :" -ForegroundColor Yellow
        Write-Host "    - Probleme d'authentification (configurez vos credentials Git)" -ForegroundColor Yellow
        Write-Host "    - Conflits avec le depot distant (faites un pull d'abord)" -ForegroundColor Yellow
        Write-Host "    - Probleme de connexion reseau" -ForegroundColor Yellow
        Write-Host "  Commandes utiles :" -ForegroundColor Cyan
        Write-Host "    git pull origin $branch  # Recuperer les changements distants" -ForegroundColor White
        Write-Host "    git push -u origin $branch  # Reessayer la poussee" -ForegroundColor White
    }
} else {
    Write-Host ""
    Write-Host "Commit cree localement. Pour pousser vers GitHub, executez :" -ForegroundColor Cyan
    Write-Host "  git push" -ForegroundColor White
}

Write-Host ""
Write-Host "=== Termine ===" -ForegroundColor Cyan
