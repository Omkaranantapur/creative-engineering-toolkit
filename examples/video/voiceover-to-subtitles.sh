#!/usr/bin/env bash
# Usage: voiceover-to-subtitles.sh voice.wav
# Prepares 16 kHz mono WAV for whisper.cpp. Run whisper-cli afterwards (see --help for SRT output).
set -euo pipefail
ffmpeg -y -i "$1" -ar 16000 -ac 1 -c:a pcm_s16le audio16k.wav
echo "Now run: ./build/bin/whisper-cli -f audio16k.wav -m <path-to-ggml-model>"
