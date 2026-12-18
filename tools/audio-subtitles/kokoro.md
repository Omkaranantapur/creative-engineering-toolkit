# 27. Kokoro

> Inference library for the 82M-parameter Kokoro text-to-speech model.

| Field | Value |
|---|---|
| Category | Audio & Subtitles |
| Repository | <https://github.com/hexgrad/kokoro> |
| Documentation | <https://github.com/hexgrad/kokoro (README)> |
| License | Apache-2.0 (code and model weights per README) |
| Verification | Verified exists. |
| Last checked | 2026-12-18 |

## License notes
Permissive.

## Requirements and compatibility
espeak-ng. Python range not stated (README conda example uses 3.9). Apple Silicon: set PYTORCH_ENABLE_MPS_FALLBACK=1. lang_code must match the voice: a, b, e, f, h, i, j, p, z.

## Install
```bash
pip install kokoro>=0.9.4 soundfile
apt-get install espeak-ng      # Linux; Windows: espeak-ng releases page
```

## Basic usage
```python
from kokoro import KPipeline
import soundfile as sf

pipeline = KPipeline(lang_code='a')   # a = American English
generator = pipeline("Hello from Kokoro.", voice='af_heart')
for i, (gs, ps, audio) in enumerate(generator):
    sf.write(f'{i}.wav', audio, 24000)
```

## Notes
Output is 24 kHz audio per generated segment; concatenate segments before muxing.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
