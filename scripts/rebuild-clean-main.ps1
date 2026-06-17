$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

git checkout --orphan clean-main

git rm -rf --cached . 2>$null

git add -A

git commit -m @"
Add Midnight Misfits game: forge, intro, and tutorial combat.

Includes D&D character creation, cinematic intro, and tactical tutorial map.
"@

git branch -D main
git branch -m main

Write-Host "Rebuilt main without oversized reference files."
