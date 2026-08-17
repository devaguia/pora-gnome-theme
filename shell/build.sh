#!/usr/bin/env bash
# Builds the single "Pora" theme from the vendored Adwaita dark base
# (shell/vendor/gnome-shell-dark.css) plus shell/overrides.scss appended
# on top. (shell/vendor/gnome-shell-light.css is kept for reference but
# not built — Porã is a single always-dark/glass theme, not light+dark.)
#
# Accent color is NOT baked in here: modern GNOME Shell resolves
# -st-accent-color / -st-accent-fg-color at runtime from
# org.gnome.desktop.interface accent-color, so the theme automatically
# follows whichever of the 9 accents the user has picked in Settings. Only
# the icon theme needs separate per-accent builds (see icons/build.sh),
# since full-color icon SVGs can't read that setting live.
set -euo pipefail

SHELL_DIR="$(cd "$(dirname "$0")" && pwd)"
VENDOR="$SHELL_DIR/vendor"
BUILD="$SHELL_DIR/build"

rm -rf "$BUILD"

out="$BUILD/Pora/gnome-shell"
mkdir -p "$out"

cp "$VENDOR/gnome-shell-dark.css" "$out/gnome-shell.css"
cp "$VENDOR/pad-osd.css" "$out/"
cp "$VENDOR"/*.svg "$out/"

echo "" >> "$out/gnome-shell.css"
echo "/* Porã overrides */" >> "$out/gnome-shell.css"
sassc "$SHELL_DIR/overrides.scss" >> "$out/gnome-shell.css"

echo "Built Pora in $BUILD"
