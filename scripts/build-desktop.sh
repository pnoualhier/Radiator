#!/usr/bin/env bash
# Builds the standalone desktop packages of Radiator (Debian, Windows, macOS).
# Requires bun, zip and dpkg-deb. Output goes to release/.
#   scripts/build-desktop.sh [version]
set -euo pipefail
cd "$(dirname "$0")/.."

VERSION="${1:-$(sed -nE "s/^const APP_VERSION = '([^']+)';/\1/p" src/hooks/useAppUpdate.ts)}"
OUT=release
WORK="$OUT/work"
rm -rf "$OUT"
mkdir -p "$WORK"

echo "==> Radiator $VERSION : build du frontend"
npx vite build

compile() { # target outfile
  echo "==> Compilation $1"
  bun build desktop/main.ts --compile --minify --target="$1" \
    --define 'process.env.NODE_ENV="production"' --external vite --outfile "$2"
}

stage() { # name target exe-name
  local dir="$WORK/$1"
  mkdir -p "$dir"
  compile "$2" "$dir/$3"
  cp -r dist "$dir/dist"
  cp LICENSE "$dir/"
  cp desktop/LISEZMOI.txt "$dir/"
}

# Windows
stage "radiator-$VERSION-windows-x64" bun-windows-x64 radiator.exe
(cd "$WORK" && zip -qr "../radiator-$VERSION-windows-x64.zip" "radiator-$VERSION-windows-x64")

# macOS (Intel + Apple Silicon)
for arch in x64 arm64; do
  stage "radiator-$VERSION-macos-$arch" "bun-darwin-$arch" radiator
  (cd "$WORK" && zip -qry "../radiator-$VERSION-macos-$arch.zip" "radiator-$VERSION-macos-$arch")
done

# Linux tarball + Debian packages
for arch in x64 arm64; do
  stage "radiator-$VERSION-linux-$arch" "bun-linux-$arch" radiator
  tar -C "$WORK" -czf "$OUT/radiator-$VERSION-linux-$arch.tar.gz" "radiator-$VERSION-linux-$arch"

  debarch=$([ "$arch" = x64 ] && echo amd64 || echo arm64)
  pkg="$WORK/deb-$debarch"
  mkdir -p "$pkg/DEBIAN" "$pkg/usr/bin" "$pkg/usr/share/radiator" \
    "$pkg/usr/share/applications" "$pkg/usr/share/icons/hicolor/512x512/apps" \
    "$pkg/usr/share/doc/radiator"
  install -m 755 "$WORK/radiator-$VERSION-linux-$arch/radiator" "$pkg/usr/bin/radiator"
  cp -r dist "$pkg/usr/share/radiator/dist"
  cp public/pwa-512x512.png "$pkg/usr/share/icons/hicolor/512x512/apps/radiator.png"
  cp LICENSE "$pkg/usr/share/doc/radiator/copyright"
  cat > "$pkg/usr/share/applications/radiator.desktop" <<DESK
[Desktop Entry]
Type=Application
Name=Radiation France
Comment=Surveillance radiologique (version desktop)
Exec=radiator
Icon=radiator
Terminal=true
Categories=Science;Education;
DESK
  cat > "$pkg/DEBIAN/control" <<CTRL
Package: radiator
Version: $VERSION
Section: science
Priority: optional
Architecture: $debarch
Maintainer: Radiator <https://github.com/pnoualhier/Radiator>
Depends: xdg-utils
Homepage: https://github.com/pnoualhier/Radiator
Description: Radiation France - surveillance radiologique (desktop)
 Lance localement le serveur Radiator et ouvre l'application dans le
 navigateur par défaut (http://localhost:3000/app).
CTRL
  dpkg-deb --root-owner-group --build "$pkg" "$OUT/radiator_${VERSION}_${debarch}.deb" >/dev/null
done

rm -rf "$WORK"
(cd "$OUT" && sha256sum * > SHA256SUMS.txt)
echo "==> Paquets prêts dans $OUT/ :"
ls -lh "$OUT"
