#!/usr/bin/env bash
# Compiles shell/sass/gnome-shell.scss for every accent x {light,dark} combo
# into shell/build/Pora-<Accent>-<Mode>/gnome-shell/gnome-shell.css
set -euo pipefail

SHELL_DIR="$(cd "$(dirname "$0")" && pwd)"
SASS_DIR="$SHELL_DIR/sass"
BUILD="$SHELL_DIR/build"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

ACCENTS=(Blue Teal Green Yellow Orange Red Pink Purple Slate)
MODES=(light dark)

rm -rf "$BUILD"

for accent in "${ACCENTS[@]}"; do
  for mode in "${MODES[@]}"; do
    variant="Pora-$accent-$(tr '[:lower:]' '[:upper:]' <<< "${mode:0:1}")${mode:1}"
    out_dir="$BUILD/$variant/gnome-shell"
    mkdir -p "$out_dir"

    wrapper="$TMP/$variant.scss"
    cat > "$wrapper" <<EOF
@import "accents";
@import "colors-$mode";
\$accent-name: "$accent";
\$accent_color: map-get(\$accents, \$accent-name);
@import "common";
EOF

    echo "Building $variant..."
    sassc -I "$SASS_DIR" "$wrapper" "$out_dir/gnome-shell.css"

    if [ -d "$SHELL_DIR/assets" ] && [ -n "$(ls -A "$SHELL_DIR/assets" 2>/dev/null)" ]; then
      cp -r "$SHELL_DIR/assets" "$out_dir/assets"
    fi
  done
done

echo "Done. Built $(find "$BUILD" -maxdepth 1 -mindepth 1 -type d | wc -l) shell variants in $BUILD"
