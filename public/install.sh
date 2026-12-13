#!/bin/sh
# Radiation France (Radiator) — installation de la version desktop (Linux, macOS).
#
#   curl -fsSL <adresse-du-site>/install.sh | sh
#
# Télécharge la dernière version publiée, vérifie sa somme SHA256, puis l'installe
# sans droits administrateur dans ~/.local/share/radiator, avec la commande
# « radiator » dans ~/.local/bin. Relancer la même commande met à jour.
#
# Variables facultatives :
#   RADIATOR_VERSION=1.4.3        installer une version précise (défaut : la dernière)
#   RADIATOR_INSTALL_DIR=...      dossier d'installation (défaut : ~/.local/share/radiator)
#   RADIATOR_BIN_DIR=...          dossier de la commande (défaut : ~/.local/bin)
#   RADIATOR_DOWNLOAD_BASE=...    autre source des fichiers (défaut : releases GitHub)
#
# Désinstallation : radiator-uninstall (installé avec la commande).
set -eu

REPO_URL="https://github.com/pnoualhier/Radiator"
INSTALL_DIR="${RADIATOR_INSTALL_DIR:-$HOME/.local/share/radiator}"
BIN_DIR="${RADIATOR_BIN_DIR:-$HOME/.local/bin}"

info() { printf '\033[1;34m›\033[0m %s\n' "$*"; }
ok() { printf '\033[1;32m✓\033[0m %s\n' "$*"; }
fail() { printf '\033[1;31m✗ %s\033[0m\n' "$*" >&2; exit 1; }
need() { command -v "$1" >/dev/null 2>&1 || fail "Commande « $1 » introuvable : installez-la puis relancez."; }

need curl
need uname
need mktemp

# ── Système et processeur ────────────────────────────────────────────────────
case "$(uname -s)" in
  Linux) OS=linux; EXT=tar.gz; need tar ;;
  Darwin) OS=macos; EXT=zip; need unzip ;;
  *) fail "Système non pris en charge : $(uname -s). Sous Windows, utilisez la commande PowerShell (install.ps1)." ;;
esac
case "$(uname -m)" in
  x86_64 | amd64) ARCH=x64 ;;
  aarch64 | arm64) ARCH=arm64 ;;
  *) fail "Processeur non pris en charge : $(uname -m) (x64 ou arm64 attendus)." ;;
esac
# Sous macOS, un terminal Rosetta annonce x86_64 sur une puce Apple : préférer arm64.
if [ "$OS" = macos ] && [ "$ARCH" = x64 ] && [ "$(sysctl -n hw.optional.arm64 2>/dev/null || echo 0)" = 1 ]; then
  ARCH=arm64
fi

if command -v sha256sum >/dev/null 2>&1; then
  sha256() { sha256sum "$1" | cut -d ' ' -f 1; }
elif command -v shasum >/dev/null 2>&1; then
  sha256() { shasum -a 256 "$1" | cut -d ' ' -f 1; }
else
  fail "Ni « sha256sum » ni « shasum » : impossible de vérifier le téléchargement."
fi

# ── Version ──────────────────────────────────────────────────────────────────
VERSION="${RADIATOR_VERSION:-}"
if [ -z "$VERSION" ]; then
  info "Recherche de la dernière version…"
  latest_url=$(curl -fsSLI -o /dev/null -w '%{url_effective}' "$REPO_URL/releases/latest") \
    || fail "Impossible de joindre les releases de Radiator. Vérifiez la connexion."
  VERSION=${latest_url##*/tag/v}
  case "$VERSION" in
    [0-9]*.[0-9]*) ;;
    *) fail "Version introuvable (réponse inattendue : $latest_url)." ;;
  esac
fi
VERSION=${VERSION#v}
BASE="${RADIATOR_DOWNLOAD_BASE:-$REPO_URL/releases/download/v$VERSION}"
NAME="radiator-$VERSION-$OS-$ARCH"
FILE="$NAME.$EXT"

# ── Téléchargement et vérification ───────────────────────────────────────────
TMP=$(mktemp -d 2>/dev/null || mktemp -d -t radiator)
trap 'rm -rf "$TMP"' EXIT INT TERM

info "Téléchargement de Radiator $VERSION ($OS $ARCH)…"
curl -fL --progress-bar -o "$TMP/$FILE" "$BASE/$FILE" || fail "Téléchargement impossible : $BASE/$FILE"
curl -fsSL -o "$TMP/SHA256SUMS.txt" "$BASE/SHA256SUMS.txt" || fail "Sommes de contrôle introuvables : $BASE/SHA256SUMS.txt"

expected=$(awk -v f="$FILE" '$2 == f || $2 == "*" f { print $1 }' "$TMP/SHA256SUMS.txt")
[ -n "$expected" ] || fail "Aucune somme de contrôle pour $FILE."
actual=$(sha256 "$TMP/$FILE")
[ "$expected" = "$actual" ] || fail "Somme de contrôle incorrecte pour $FILE : fichier corrompu ou modifié. Installation annulée."
ok "Somme de contrôle SHA256 vérifiée."

# ── Installation ─────────────────────────────────────────────────────────────
if [ "$EXT" = zip ]; then
  unzip -q "$TMP/$FILE" -d "$TMP/x"
else
  mkdir -p "$TMP/x" && tar -xzf "$TMP/$FILE" -C "$TMP/x"
fi
[ -x "$TMP/x/$NAME/radiator" ] && [ -f "$TMP/x/$NAME/dist/index.html" ] || fail "Archive inattendue : binaire ou dossier dist absent."

mkdir -p "$(dirname "$INSTALL_DIR")" "$BIN_DIR"
rm -rf "$INSTALL_DIR.new"
mv "$TMP/x/$NAME" "$INSTALL_DIR.new"
rm -rf "$INSTALL_DIR"
mv "$INSTALL_DIR.new" "$INSTALL_DIR"
# Binaire non signé par Apple : retirer la quarantaine s'il y en a une.
[ "$OS" = macos ] && xattr -dr com.apple.quarantine "$INSTALL_DIR" 2>/dev/null || true

cat > "$BIN_DIR/radiator" <<EOF
#!/bin/sh
exec "$INSTALL_DIR/radiator" "\$@"
EOF
chmod +x "$BIN_DIR/radiator"

DESKTOP_FILE=""
if [ "$OS" = linux ]; then
  DESKTOP_FILE="${XDG_DATA_HOME:-$HOME/.local/share}/applications/radiator.desktop"
  mkdir -p "$(dirname "$DESKTOP_FILE")"
  cat > "$DESKTOP_FILE" <<EOF
[Desktop Entry]
Type=Application
Name=Radiation France
Comment=Surveillance radiologique (Radiator, version desktop)
Exec="$INSTALL_DIR/radiator"
Icon=$INSTALL_DIR/dist/pwa-512x512.png
Terminal=true
Categories=Science;Education;
EOF
fi

{
  echo '#!/bin/sh'
  echo "rm -rf \"$INSTALL_DIR\" \"$BIN_DIR/radiator\""
  [ -n "$DESKTOP_FILE" ] && echo "rm -f \"$DESKTOP_FILE\""
  echo "rm -f \"$BIN_DIR/radiator-uninstall\""
  echo 'echo "Radiator a été désinstallé."'
} > "$BIN_DIR/radiator-uninstall"
chmod +x "$BIN_DIR/radiator-uninstall"

ok "Radiator $VERSION installé dans $INSTALL_DIR"
echo
case ":$PATH:" in
  *":$BIN_DIR:"*) echo "  Lancer         : radiator" ;;
  *)
    echo "  Lancer         : $BIN_DIR/radiator"
    echo "  (ajoutez $BIN_DIR à votre PATH pour taper simplement « radiator »)"
    ;;
esac
echo "  L'application s'ouvre dans le navigateur : http://localhost:3000/app"
echo "  Laissez le terminal ouvert pendant l'utilisation ; Ctrl+C pour arrêter."
echo "  Mettre à jour  : relancez la commande d'installation"
echo "  Désinstaller   : radiator-uninstall"
echo
echo "  Les valeurs du mode DÉMO sont des données d'essai. En cas d'urgence,"
echo "  suivez exclusivement les consignes des autorités."
