$ErrorActionPreference = "Stop"

$Project = Join-Path $env:USERPROFILE "Documents\ModCompatibilityAssistant"
$Source = Split-Path -Parent $MyInvocation.MyCommand.Path
$Stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$Backup = Join-Path $Project "Backup_FullExtension_$Stamp"

if (-not (Test-Path -LiteralPath $Project -PathType Container)) {
    throw "Project folder not found: $Project"
}
if (-not (Test-Path -LiteralPath (Join-Path $Project "manifest.json") -PathType Leaf)) {
    throw "Existing manifest.json not found. This installer expects your existing project folder."
}

Write-Host "Project: $Project" -ForegroundColor Cyan
Write-Host "Backup:  $Backup" -ForegroundColor Cyan
New-Item -ItemType Directory -Path $Backup -Force | Out-Null

# Back up the current project contents before replacing source files.
Get-ChildItem -LiteralPath $Project -Force |
    Where-Object { $_.Name -notlike "Backup_*" } |
    ForEach-Object {
        Copy-Item -LiteralPath $_.FullName -Destination $Backup -Recurse -Force
    }

# Copy only this release's files. Existing unrelated files are left untouched.
$PackageFiles = @(
    "manifest.json",
    "README.md",
    "background",
    "content",
    "engine",
    "popup",
    "options",
    "tests",
    "install-update.ps1"
)
foreach ($Relative in $PackageFiles) {
    $From = Join-Path $Source $Relative
    if (Test-Path -LiteralPath $From -PathType Leaf) {
        $To = Join-Path $Project $Relative
        $Parent = Split-Path -Parent $To
        New-Item -ItemType Directory -Path $Parent -Force | Out-Null
        Copy-Item -LiteralPath $From -Destination $To -Force
    }
    elseif (Test-Path -LiteralPath $From -PathType Container) {
        Get-ChildItem -LiteralPath $From -Recurse -File | ForEach-Object {
            $RelativeFile = $_.FullName.Substring($Source.TrimEnd('\').Length + 1)
            $To = Join-Path $Project $RelativeFile
            $Parent = Split-Path -Parent $To
            New-Item -ItemType Directory -Path $Parent -Force | Out-Null
            Copy-Item -LiteralPath $_.FullName -Destination $To -Force
        }
    }
}

$ManifestPath = Join-Path $Project "manifest.json"
$Manifest = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
if ($Manifest.manifest_version -ne 3 -or $Manifest.version -ne "0.6.0") {
    throw "Manifest validation failed after copy."
}
$Required = @(
    "background\service-worker.js",
    "content\nexus-detector.js",
    "engine\compatibility.js",
    "engine\steam-version.js",
    "engine\game-identity.js",
    "engine\nexus-page.js",
    "popup\popup.html",
    "popup\popup.js",
    "options\options.html",
    "options\options.js"
)
foreach ($Relative in $Required) {
    if (-not (Test-Path -LiteralPath (Join-Path $Project $Relative) -PathType Leaf)) {
        throw "Required file missing after copy: $Relative"
    }
}
Write-Host "`nv0.6.0 update copied and verified." -ForegroundColor Green
Write-Host "Backup saved at: $Backup" -ForegroundColor Green
Write-Host "Next: open chrome://extensions or edge://extensions and click Reload." -ForegroundColor Yellow
