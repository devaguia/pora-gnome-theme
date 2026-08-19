#!/usr/bin/env bash
# Builds Porã and installs it to ~/.themes (Shell) and ~/.local/share/icons (icons).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
THEMES_DIR="$HOME/.themes"
ICONS_DIR="$HOME/.local/share/icons"
EXTENSIONS_DIR="$HOME/.local/share/gnome-shell/extensions"
EXTENSION_UUID="pora-menu-blur@aguia.dev"

echo "== Building icon accents =="
"$ROOT/icons/build.sh"

echo "== Building shell variants =="
"$ROOT/shell/build.sh"

echo "== Building extension stylesheet =="
"$ROOT/extension/build-stylesheet.sh"

echo "== Installing icons =="
mkdir -p "$ICONS_DIR"
rm -rf "$ICONS_DIR/Pora"
cp -r "$ROOT/icons/Pora" "$ICONS_DIR/Pora"
for dir in "$ROOT"/icons/build/*/; do
  name="$(basename "$dir")"
  rm -rf "$ICONS_DIR/$name"
  cp -r "$dir" "$ICONS_DIR/$name"
done
gtk-update-icon-cache "$ICONS_DIR/Pora" >/dev/null 2>&1 || true
for dir in "$ROOT"/icons/build/*/; do
  gtk-update-icon-cache "$ICONS_DIR/$(basename "$dir")" >/dev/null 2>&1 || true
done

echo "== Installing shell theme =="
mkdir -p "$THEMES_DIR"
for dir in "$ROOT"/shell/build/*/; do
  name="$(basename "$dir")"
  rm -rf "$THEMES_DIR/$name"
  cp -r "$dir" "$THEMES_DIR/$name"
done

echo "== Installing companion extension (menu blur) =="
mkdir -p "$EXTENSIONS_DIR"
rm -rf "${EXTENSIONS_DIR:?}/$EXTENSION_UUID"
cp -r "$ROOT/extension" "$EXTENSIONS_DIR/$EXTENSION_UUID"
glib-compile-schemas "$EXTENSIONS_DIR/$EXTENSION_UUID/schemas"

echo "Done."
echo "Select Pora (Appearance > Shell) with GNOME Tweaks or the User Themes"
echo "extension — it follows your system Accent Color automatically."
echo "Separately, pick a matching icon variant (e.g. Pora-Purple, or Pora"
echo "for the default Blue) under Appearance > Icons."
echo
echo "GNOME Shell only detects a brand-new extension after a restart. On"
echo "Wayland that means log out and back in (X11: Alt+F2, r, Enter also"
echo "works). Then run:"
echo "  gnome-extensions enable $EXTENSION_UUID"
