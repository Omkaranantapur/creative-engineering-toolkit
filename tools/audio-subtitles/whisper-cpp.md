# 28. whisper.cpp

> C/C++ port of OpenAI Whisper for fast local speech recognition and subtitle generation.

| Field | Value |
|---|---|
| Category | Audio & Subtitles |
| Repository | <https://github.com/ggml-org/whisper.cpp> |
| Documentation | <https://github.com/ggml-org/whisper.cpp (README)> |
| License | MIT |
| Verification | Verified exists (ggml-org). |
| Last checked | 2026-12-18 |

## License notes
Permissive. Model weights come from OpenAI Whisper; confirm terms at download.

## Requirements and compatibility
C/C++ toolchain and CMake. whisper-cli runs only on 16-bit WAV.

## Install
```bash
cmake -B build
cmake --build build -j --config Release
sh ./models/download-ggml-model.sh base.en
```

## Basic usage
```bash
./build/bin/whisper-cli -f samples/jfk.wav

# Input must be 16-bit WAV. Convert with FFmpeg:
ffmpeg -i input.mp4 -ar 16000 -ac 1 -c:a pcm_s16le audio.wav
```

## Notes
Subtitle flags `-osrt` / `-ovtt` were NOT stated on the README page checked; confirm with `whisper-cli --help` before relying on them.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
