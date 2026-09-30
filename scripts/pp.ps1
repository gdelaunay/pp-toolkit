<#
.SYNOPSIS
  Point d'entrée unique du workspace Power Platform (appelé par les tasks Zed, utilisable en CI).

.EXAMPLE
  ./scripts/pp.ps1 pull
  ./scripts/pp.ps1 push -Env dev
  ./scripts/pp.ps1 pack -File apps/MonApp/Src/App.pa.yaml
#>
param(
    [Parameter(Mandatory, Position = 0)]
    [ValidateSet('status', 'pull', 'validate', 'pack', 'push', 'check', 'maker')]
    [string]$Action,
    [string]$Env = 'dev',
    [string]$Solution,
    # Fichier courant dans l'éditeur : ne repacke que la canvas app qui le contient
    [string]$File
)

$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$cfgPath = Join-Path $root 'config/workspace.json'
if (-not (Test-Path $cfgPath)) {
    throw "config/workspace.json absent : copie config/workspace.example.json et renseigne ta solution et tes environnements."
}
$cfg = Get-Content $cfgPath -Raw | ConvertFrom-Json

if (-not $Solution) { $Solution = $cfg.solution }
$envUrl = $cfg.environments.$Env
if (-not $envUrl) { throw "Environnement '$Env' absent de config/workspace.json" }

$solutionDir = Join-Path $root "solutions/$Solution"
$appsDir = Join-Path $root 'apps'
$outDir = Join-Path $root 'out'

function Invoke-Pac {
    Write-Host "> pac $($args -join ' ')" -ForegroundColor DarkGray
    # pac peut sortir en code 0 malgré une erreur (ex. import AppLeaseConflict) : on surveille aussi les lignes "Error:"
    $failed = $false
    & pac @args 2>&1 | ForEach-Object {
        $line = "$_"
        if ($line -match 'newer version of Microsoft.PowerApps.CLI') { return }
        if ($line -match '^\s*Error:') { $failed = $true }
        Write-Host $line
    }
    if ($LASTEXITCODE -ne 0 -or $failed) { throw "pac a échoué (code $LASTEXITCODE)" }
}

function Get-SolutionSrc {
    # Racine SolutionPackager = dossier parent de Other/Solution.xml
    $xml = Get-ChildItem $solutionDir -Recurse -Filter Solution.xml |
        Where-Object { $_.Directory.Name -eq 'Other' -and $_.FullName -notmatch '\\(bin|obj)\\' } |
        Select-Object -First 1
    if (-not $xml) { throw "Solution '$Solution' introuvable en local : lance d'abord 'pull'." }
    $xml.Directory.Parent.FullName
}

function Get-Msapps {
    Get-ChildItem (Get-SolutionSrc) -Recurse -Filter *.msapp
}

function Get-AppName($msapp) { $msapp.BaseName -replace '_DocumentUri$', '' }

function Get-TargetApps {
    # Toutes les apps décompressées, ou seulement celle qui contient -File
    if (-not (Test-Path $appsDir)) { return @() }
    $apps = Get-ChildItem $appsDir -Directory
    if ($File) {
        $full = [IO.Path]::GetFullPath($File, $root)
        $apps = $apps | Where-Object { $full.StartsWith($_.FullName + [IO.Path]::DirectorySeparatorChar) }
        if (-not $apps) { throw "Le fichier '$File' n'est dans aucune app de apps/." }
    }
    $apps
}

function Test-PaYaml {
    # pac canvas pack n'analyse pas le YAML : sans ce contrôle, les erreurs n'apparaissent qu'à l'ouverture dans Studio
    $apps = @(Get-TargetApps)
    if (-not $apps) { return }
    & node (Join-Path $PSScriptRoot 'validate-pa-yaml.mjs') @($apps.FullName) | Out-Host
    if ($LASTEXITCODE -ne 0) { throw 'YAML invalide : corrige les erreurs ci-dessus avant de packer.' }
}

function Build-Solution {
    Test-PaYaml
    foreach ($app in Get-TargetApps) {
        $msapp = Get-Msapps | Where-Object { (Get-AppName $_) -eq $app.Name } | Select-Object -First 1
        if (-not $msapp) { Write-Warning "Pas de .msapp correspondant à apps/$($app.Name) dans la solution, ignorée."; continue }
        Invoke-Pac canvas pack --sources $app.FullName --msapp $msapp.FullName --layout SourceCode --overwrite
    }
    New-Item -ItemType Directory -Force $outDir | Out-Null
    $zip = Join-Path $outDir "$Solution.zip"
    Invoke-Pac solution pack --zipfile $zip --folder (Get-SolutionSrc) --packagetype Unmanaged
    $zip
}

switch ($Action) {
    'status' {
        Invoke-Pac auth who
        Write-Host "`nSolution active : $Solution  |  Env '$Env' : $envUrl"
    }
    'pull' {
        if (Test-Path $solutionDir) {
            Invoke-Pac solution sync --solution-folder $solutionDir --environment $envUrl --packagetype Both
        }
        else {
            Invoke-Pac solution clone --name $Solution --outputDirectory (Join-Path $root 'solutions') --environment $envUrl --packagetype Both
        }
        foreach ($msapp in Get-Msapps) {
            $dest = Join-Path $appsDir (Get-AppName $msapp)
            Invoke-Pac canvas unpack --msapp $msapp.FullName --sources $dest --layout SourceCode --overwrite
        }
    }
    'validate' {
        Test-PaYaml
    }
    'pack' {
        $zip = Build-Solution
        Write-Host "`nSolution packée : $zip" -ForegroundColor Green
    }
    'push' {
        $zip = Build-Solution
        Invoke-Pac solution import --path $zip --environment $envUrl --publish-changes
        Write-Host "`nImporté et publié sur '$Env'." -ForegroundColor Green
        # Exigence pac : une canvas packée depuis le YAML doit être rouverte en édition dans Studio
        Write-Host "Ouvre chaque canvas app modifiée dans Power Apps Studio pour la valider, puis refais un pull." -ForegroundColor Yellow
    }
    'check' {
        $zip = Build-Solution
        Invoke-Pac solution check --path $zip --geo $cfg.checkerGeo --outputDirectory (Join-Path $outDir 'checker')
    }
    'maker' {
        Invoke-Pac tool maker --environment $envUrl
    }
}
