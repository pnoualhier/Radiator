# Radiation France (Radiator) — installation de la version desktop (Windows 10/11).
#
#   irm <adresse-du-site>/install.ps1 | iex
#
# Télécharge la dernière version publiée, vérifie sa somme SHA256, puis l'installe
# sans droits administrateur dans %LOCALAPPDATA%\Radiator, avec un raccourci
# « Radiation France » dans le menu Démarrer. Relancer la même commande met à jour.
#
# Variables facultatives (à définir avant la commande, ex. $env:RADIATOR_VERSION = '1.4.3') :
#   RADIATOR_VERSION         installer une version précise (défaut : la dernière)
#   RADIATOR_INSTALL_DIR     dossier d'installation (défaut : %LOCALAPPDATA%\Radiator)
#   RADIATOR_DOWNLOAD_BASE   autre source des fichiers (défaut : releases GitHub)

& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'   # accélère nettement Invoke-WebRequest
  try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}

  $Repo = 'pnoualhier/Radiator'
  $InstallDir = if ($env:RADIATOR_INSTALL_DIR) { $env:RADIATOR_INSTALL_DIR } else { Join-Path $env:LOCALAPPDATA 'Radiator' }

  function Info($m) { Write-Host "> $m" -ForegroundColor Cyan }
  function Ok($m) { Write-Host "OK $m" -ForegroundColor Green }

  try {
    if ($env:OS -ne 'Windows_NT') { throw 'Ce script est destiné à Windows. Sous Linux ou macOS, utilisez : curl -fsSL .../install.sh | sh' }
    # Seule une version x64 est publiée ; Windows sur ARM l'exécute par émulation.
    $Arch = 'x64'

    $Version = $env:RADIATOR_VERSION
    if (-not $Version) {
      Info 'Recherche de la dernière version...'
      $release = Invoke-RestMethod -UseBasicParsing -Headers @{ 'User-Agent' = 'radiator-installer' } "https://api.github.com/repos/$Repo/releases/latest"
      $Version = $release.tag_name
    }
    $Version = $Version.TrimStart('v')
    if ($Version -notmatch '^\d+\.\d+') { throw "Version introuvable ($Version)." }

    $Base = if ($env:RADIATOR_DOWNLOAD_BASE) { $env:RADIATOR_DOWNLOAD_BASE } else { "https://github.com/$Repo/releases/download/v$Version" }
    $Name = "radiator-$Version-windows-$Arch"
    $File = "$Name.zip"

    $Tmp = Join-Path ([IO.Path]::GetTempPath()) ("radiator-" + [Guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $Tmp | Out-Null
    try {
      Info "Téléchargement de Radiator $Version (Windows $Arch)... (environ 60 Mo)"
      Invoke-WebRequest -UseBasicParsing -Uri "$Base/$File" -OutFile (Join-Path $Tmp $File)
      Invoke-WebRequest -UseBasicParsing -Uri "$Base/SHA256SUMS.txt" -OutFile (Join-Path $Tmp 'SHA256SUMS.txt')

      $line = Get-Content (Join-Path $Tmp 'SHA256SUMS.txt') | Where-Object { ($_ -split '\s+')[1] -in @($File, "*$File") } | Select-Object -First 1
      if (-not $line) { throw "Aucune somme de contrôle pour $File." }
      $expected = ($line -split '\s+')[0].ToLower()
      $actual = (Get-FileHash -Algorithm SHA256 (Join-Path $Tmp $File)).Hash.ToLower()
      if ($expected -ne $actual) { throw "Somme de contrôle incorrecte pour $File : fichier corrompu ou modifié. Installation annulée." }
      Ok 'Somme de contrôle SHA256 vérifiée.'

      Expand-Archive -Path (Join-Path $Tmp $File) -DestinationPath (Join-Path $Tmp 'x') -Force
      $src = Join-Path (Join-Path $Tmp 'x') $Name
      if (-not (Test-Path (Join-Path $src 'radiator.exe')) -or -not (Test-Path (Join-Path $src 'dist\index.html'))) {
        throw 'Archive inattendue : radiator.exe ou dossier dist absent.'
      }

      # Arrêter une instance en cours avant de remplacer les fichiers.
      Get-Process radiator -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "$InstallDir*" } | Stop-Process -Force -ErrorAction SilentlyContinue
      if (Test-Path $InstallDir) { Remove-Item -Recurse -Force $InstallDir }
      New-Item -ItemType Directory -Force -Path (Split-Path $InstallDir) | Out-Null
      Move-Item $src $InstallDir
      # Fichiers téléchargés et vérifiés : retirer la marque « provenant d'Internet ».
      Get-ChildItem -Recurse -File $InstallDir | Unblock-File
    }
    finally {
      Remove-Item -Recurse -Force $Tmp -ErrorAction SilentlyContinue
    }

    $Exe = Join-Path $InstallDir 'radiator.exe'
    $Shortcut = Join-Path ([Environment]::GetFolderPath('Programs')) 'Radiation France.lnk'
    $shell = New-Object -ComObject WScript.Shell
    $lnk = $shell.CreateShortcut($Shortcut)
    $lnk.TargetPath = $Exe
    $lnk.WorkingDirectory = $InstallDir
    $lnk.Description = 'Radiation France (Radiator) — version desktop'
    $lnk.Save()

    Ok "Radiator $Version installé dans $InstallDir"
    Write-Host ''
    Write-Host '  Lancer        : menu Démarrer > « Radiation France »'
    Write-Host "                  ou  & '$Exe'"
    Write-Host '  L''application s''ouvre dans le navigateur : http://localhost:3000/app'
    Write-Host '  Laissez la fenêtre ouverte pendant l''utilisation ; fermez-la pour arrêter.'
    Write-Host '  Mettre à jour : relancez la commande d''installation'
    Write-Host "  Désinstaller  : Remove-Item -Recurse -Force '$InstallDir', '$Shortcut'"
    Write-Host ''
    Write-Host '  Les valeurs du mode DÉMO sont des données d''essai. En cas d''urgence,'
    Write-Host '  suivez exclusivement les consignes des autorités.'
  }
  catch {
    Write-Host "ERREUR $($_.Exception.Message)" -ForegroundColor Red
  }
}
