#!/usr/bin/env bash
# Builds Porã and installs it to ~/.themes (Shell) and ~/.local/share/icons (icons).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
THEMES_DIR="$HOME/.themes"
ICONS_DIR="$HOME/.local/share/icons"

echo "== Building icon accents =="
"$ROOT/icons/build.sh"

echo "== Building shell variants =="
"$ROOT/shell/build.sh"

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

echo "Done."
echo "Select a Shell variant (e.g. Pora-Purple-Dark) with GNOME Tweaks or the"
echo "User Themes extension, and select an icon variant (e.g. Pora-Purple, or"
echo "Pora for the default Blue) under Appearance > Icons."
