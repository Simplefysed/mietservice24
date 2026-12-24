#!/usr/bin/env bash
# Rebuild the static files in public/crafter. Only needed after changes to the Blender scene.
# Usage: BLENDER=/path/to/blender GLTFPACK=/path/to/gltfpack bash scripts/hero/build.sh [source.blend]
# Tools used for the shipped files: Blender 5.3, gltfpack 1.3, cwebp.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
source_file=${1:-"$here/../../../blender-crafter/VW-Crafter-Lueck.blend"}
output="$here/../../public/crafter"
blender=${BLENDER:-blender}
gltfpack=${GLTFPACK:-gltfpack}
for tool in "$blender" "$gltfpack" cwebp; do
  command -v "$tool" >/dev/null || { echo "Missing tool $tool" >&2; exit 1; }
done
[[ -f "$source_file" ]] || { echo "Missing Blender file $source_file" >&2; exit 1; }

work="$(mktemp -d "${TMPDIR:-/tmp}/crafter.XXXXXXXX")"
trap 'rm -rf "$work"' EXIT

# Keep the camera, crop bounds and door travel in sync with components/crafter/scene.ts.
prepare_scene() {
  "$blender" -b -t 5 --disable-autoexec "$source_file" --python-exit-code 1 \
    -P "$here/studio.py" -- "$work/$1" "$2" "$3" "$4" crop
}

prepare_scene model model 1600 1
"$gltfpack" -i "$work/model.glb" -o "$work/crafter.glb" -kn -cc -vp 16 -ce ext -si 0.045 -se 0.00018 -sp
prepare_scene crafter closed 3600 80
prepare_scene open open 3600 72
prepare_scene cabin cabin 3600 64
prepare_scene studio studio 2200 40

compress() {
  cwebp -quiet -m 6 -sharp_yuv -q "$2" "$work/$1.png" -o "$work/$1.webp"
}
compress crafter 93
compress open 93
compress cabin 92
compress studio 87
cwebp -quiet -m 6 -sharp_yuv -q 91 -resize 1800 1080 "$work/crafter.png" -o "$work/crafter-sm.webp"
# Phones: the poster is the largest paint of the home page, so its size decides how fast the page feels.
cwebp -quiet -m 6 -sharp_yuv -q 85 -resize 1280 768 "$work/crafter.png" -o "$work/crafter-xs.webp"
cwebp -quiet -m 6 -sharp_yuv -q 85 -resize 2400 1440 "$work/crafter.png" -o "$work/crafter-md.webp"

mkdir -p "$output"
cp "$work"/crafter.glb "$work"/*.webp "$output/"
