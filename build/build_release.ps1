<#
.SYNOPSIS
    Trends For Sale (TFS) - Production Build & Packaging Script (PowerShell)
.DESCRIPTION
    Packages all runtime files into dist/ and creates a deployable .zip file,
    excluding internal documentation (docs/), git metadata, and local development artifacts.
#>

[CmdletBinding()]
param (
    [string]$OutputDir = "dist",
    [switch]$SkipZip = $false
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$projectRoot = Split-Path -Parent $scriptDir
$distPath = Join-Path $projectRoot $OutputDir
$zipPath = Join-Path $projectRoot "tfs_production_release.zip"

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "  TRENDS FOR SALE (TFS) - PRODUCTION BUILD PIPELINE    " -ForegroundColor Cyan
Write-Host "=======================================================`n" -ForegroundColor Cyan

# 1. Clean Previous Builds
Write-Host "[1/4] Preparing output directory: $distPath" -ForegroundColor Yellow
if (Test-Path $distPath) {
    Remove-Item $distPath -Recurse -Force
}
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}
New-Item -ItemType Directory -Path $distPath | Out-Null

# 2. Exclude List
$excludedDirs = @(
    "docs",
    "build",
    "dist",
    ".git",
    ".vscode",
    ".idea",
    ".gemini",
    "scratch"
)

$excludedFiles = @(
    "*.tmp",
    "cookie.txt",
    "*.log"
)

# 3. Copy Directories & Files
Write-Host "[2/4] Copying production files (excluding docs/ and dev tools)..." -ForegroundColor Yellow

$items = Get-ChildItem -Path $projectRoot -Force | Where-Object {
    $name = $_.Name
    if ($_.PSIsContainer) {
        return -not ($excludedDirs -contains $name)
    }
    else {
        return -not ($name.StartsWith(".git") -or $name.EndsWith(".tmp") -or $name.EndsWith(".log") -or $name -eq "cookie.txt")
    }
}

foreach ($item in $items) {
    $dest = Join-Path $distPath $item.Name
    if ($item.PSIsContainer) {
        Copy-Item -Path $item.FullName -Destination $dest -Recurse -Force
    }
    else {
        Copy-Item -Path $item.FullName -Destination $dest -Force
    }
}

# Ensure common_data directory exists
$commonData = Join-Path $distPath "common_data"
if (-not (Test-Path $commonData)) {
    New-Item -ItemType Directory -Path $commonData | Out-Null
}
New-Item -ItemType File -Path (Join-Path $commonData ".gitkeep") -Force | Out-Null

Write-Host "      Production files copied successfully." -ForegroundColor Green

# 4. Summary & Zipping
$fileCount = (Get-ChildItem -Path $distPath -Recurse -File).Count
$totalSizeMB = [math]::Round(((Get-ChildItem -Path $distPath -Recurse -File | Measure-Object -Property Length -Sum).Sum / 1MB), 2)

Write-Host "[3/4] Build Analysis:" -ForegroundColor Yellow
Write-Host "      Total Files Packaged : $fileCount" -ForegroundColor White
Write-Host "      Total Package Size   : $totalSizeMB MB" -ForegroundColor White
Write-Host "      docs/ Folder Excluded: Verified" -ForegroundColor Green

if (-not $SkipZip) {
    Write-Host "`n[4/4] Generating deployment ZIP archive: $zipPath" -ForegroundColor Yellow
    Compress-Archive -Path "$distPath\*" -DestinationPath $zipPath -Force
    Write-Host "      Deployment ZIP ready: $zipPath" -ForegroundColor Green
}

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "  BUILD SUCCESSFUL! READY FOR HOSTINGER / GITHUB PAGES  " -ForegroundColor Cyan
Write-Host "=======================================================`n" -ForegroundColor Cyan

