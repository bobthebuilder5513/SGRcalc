$ErrorActionPreference = 'Stop'
$repoUrl = 'https://github.com/bobthebuilder5513/mechanicalc.git'
$source = Split-Path -Parent $MyInvocation.MyCommand.Path
$parent = Split-Path -Parent $source
$target = Join-Path $parent 'mechanicalc-update'

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    throw 'Git is not installed. Install Git for Windows, then run this script again.'
}
if (Test-Path $target) {
    throw "The folder '$target' already exists. Rename or remove it, then run this script again."
}

Write-Host 'Cloning the current GitHub repository...' -ForegroundColor Cyan
git clone $repoUrl $target
if ($LASTEXITCODE -ne 0) { throw 'Could not clone the GitHub repository. Check your internet connection and access.' }

Write-Host 'Copying the upgraded MechaniCalc project...' -ForegroundColor Cyan
Get-ChildItem -LiteralPath $source -Force | Where-Object { $_.Name -notin @('.git', 'UPDATE-GITHUB.ps1') } | ForEach-Object {
    Copy-Item -LiteralPath $_.FullName -Destination $target -Recurse -Force
}

# Keep one Pages workflow to avoid duplicate deployments.
$oldWorkflow = Join-Path $target '.github/workflows/pages.yml'
if (Test-Path $oldWorkflow) { Remove-Item -LiteralPath $oldWorkflow -Force }

Push-Location $target
try {
    git add -A
    if ($LASTEXITCODE -ne 0) { throw 'Git could not stage the updated files.' }
    git commit -m 'Upgrade MechaniCalc to v0.3.0'
    if ($LASTEXITCODE -ne 0) { throw 'Git could not create the upgrade commit.' }
    Write-Host 'Pushing the upgrade to GitHub...' -ForegroundColor Cyan
    git push origin main
    if ($LASTEXITCODE -ne 0) { throw 'Push failed. Copy the complete error message and send it to ChatGPT.' }
} finally {
    Pop-Location
}

Write-Host ''
Write-Host 'Upgrade pushed successfully. GitHub Actions should now test and deploy MechaniCalc.' -ForegroundColor Green
Write-Host 'Live site: https://bobthebuilder5513.github.io/mechanicalc/' -ForegroundColor Green
