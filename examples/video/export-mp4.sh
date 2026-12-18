#!/usr/bin/env bash
# Usage: export-mp4.sh in.mp4 out.mp4
set -euo pipefail
ffmpeg -i "$1" -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p \
  -c:a aac -b:a 192k -movflags +faststart "$2"
