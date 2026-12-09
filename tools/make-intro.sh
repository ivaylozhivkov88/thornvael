#!/usr/bin/env bash
set -euo pipefail

# Build 16:9 intro cinematic and 9:16 vertical Shorts/TikTok cut from story slides.
# Output goes to out/ (gitignored; do not commit out/).

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SLIDES_DIR="$ROOT_DIR/public/art/slides"
AUDIO_FILE="$ROOT_DIR/public/audio/music_cutscene_omen.m4a"
OUT_DIR="$ROOT_DIR/out"
TMP_DIR="$OUT_DIR/tmp_seg"

mkdir -p "$OUT_DIR" "$TMP_DIR"

SLIDES=(
  "slide_intro_village.jpg"
  "slide_act1_thornwick_rain.jpg"
  "slide_act1_ashbrook_gate.jpg"
  "slide_act2_redmarsh_stilts.jpg"
  "slide_act2_dry_cistern.jpg"
  "slide_act3_oakhaven_cliffs.jpg"
  "slide_act3_burning_harbor.jpg"
  "slide_act4_highcrest_spire.jpg"
)

# Generate 8s zoompan segments (1920x1080 @ 30fps)
SEGMENTS=()
for i in "${!SLIDES[@]}"; do
  img="$SLIDES_DIR/${SLIDES[$i]}"
  seg="$TMP_DIR/seg_${i}.mp4"
  ffmpeg -y -loop 1 -i "$img" \
    -vf "scale=2400:-1,zoompan=z='min(zoom+0.0005,1.12)':d=240:s=1920x1080:fps=30,format=yuv420p" \
    -t 8 -c:v libx264 -crf 20 -pix_fmt yuv420p "$seg"
  SEGMENTS+=("$seg")
done

# Chain segments with 0.6s xfade (each segment is 8s, so offset = (i+1)*7.4 - 0.6*... -> i*7.4 + 7.4)
INPUTS=()
for seg in "${SEGMENTS[@]}"; do
  INPUTS+=(-i "$seg")
done

FILTER=""
PREV="[0:v]"
for ((i=1; i<${#SEGMENTS[@]}; i++)); do
  OFFSET=$(awk "BEGIN { printf \"%.2f\", $i * 7.4 }")
  OUT_LABEL="[v$i]"
  if (( i == ${#SEGMENTS[@]} - 1 )); then
    OUT_LABEL="[vout]"
  fi
  FILTER+="${PREV}[${i}:v]xfade=transition=fade:duration=0.6:offset=${OFFSET}${OUT_LABEL};"
  PREV="$OUT_LABEL"
done
FILTER="${FILTER%;}"

# 16:9 master with music
ffmpeg -y "${INPUTS[@]}" -i "$AUDIO_FILE" \
  -filter_complex "$FILTER" \
  -map "[vout]" -map "${#SEGMENTS[@]}:a" \
  -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a aac -b:a 192k \
  -shortest "$OUT_DIR/intro-16x9.mp4"

# 9:16 vertical crop for YouTube Shorts / TikTok
ffmpeg -y -i "$OUT_DIR/intro-16x9.mp4" \
  -vf "crop=ih*9/16:ih:(iw-ih*9/16)/2:0,scale=1080:1920" \
  -c:v libx264 -crf 20 -pix_fmt yuv420p -c:a copy \
  "$OUT_DIR/intro-9x16.mp4"

echo "Done:"
ls -lh "$OUT_DIR/intro-16x9.mp4" "$OUT_DIR/intro-9x16.mp4"
