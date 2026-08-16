#!/usr/bin/env bash
# Generates Pora-<Accent> icon theme overlays from icons/Pora + icons/accents/*.sed.
# Blue is the base Pora set itself (no overlay needed) — libadwaita's default accent.
set -euo pipefail

ICONS_DIR="$(cd "$(dirname "$0")" && pwd)"
BASE="$ICONS_DIR/Pora"
BUILD="$ICONS_DIR/build"
FILE_LIST="$ICONS_DIR/accents/files.txt"

rm -rf "$BUILD"
mkdir -p "$BUILD"

for sed_file in "$ICONS_DIR"/accents/*.sed; do
  accent="$(basename "$sed_file" .sed)"
  out="$BUILD/Pora-$accent"
  echo "Building Pora-$accent..."

  while IFS= read -r rel; do
    mkdir -p "$out/$(dirname "$rel")"
    cp "$BASE/$rel" "$out/$rel"
  done < "$FILE_LIST"

  find "$out" -name '*.svg' -exec sed -i -f "$sed_file" {} +

  cat > "$out/index.theme" <<EOF
[Icon Theme]
Name=Pora $accent
Comment=Porã icon theme ($accent accent) — beautiful in Tupi-Guarani. Based on Hatter (https://github.com/Mibea/Hatter)
Example=folder
Inherits=Pora,Adwaita,AdwaitaLegacy,hicolor
Hidden=false
Directories=scalable/places,scalable/apps,scalable/mimetypes,scalable/status

[scalable/places]
Context=Places
Size=128
MinSize=8
MaxSize=512
Type=Scalable

[scalable/mimetypes]
Context=MimeTypes
Size=128
MinSize=8
MaxSize=512
Type=Scalable

[scalable/apps]
Context=Applications
Size=128
MinSize=8
MaxSize=512
Type=Scalable

[scalable/status]
Context=Status
Size=128
MinSize=8
MaxSize=512
Type=Scalable
EOF
done

echo "Done. Built $(find "$BUILD" -maxdepth 1 -mindepth 1 -type d | wc -l) accent overlays in $BUILD"
