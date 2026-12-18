# 23. rembg

> Automatic image background removal via CLI, Python library, HTTP server or Docker.

| Field | Value |
|---|---|
| Category | AI Image Processing |
| Repository | <https://github.com/danielgatis/rembg> |
| Documentation | <https://github.com/danielgatis/rembg (README)> |
| License | MIT |
| Verification | Verified exists. |
| Last checked | 2026-12-18 |

## License notes
Model weights have their own licenses; check each model before commercial use.

## Requirements and compatibility
Python >=3.11 and <3.14. Models download on first use to ~/.rembg/models/ (default bria-rmbg is about 1 GB).

## Install
```bash
pip install "rembg[cpu,cli]"      # CPU
pip install "rembg[gpu]"            # NVIDIA
```

## Basic usage
```bash
rembg i input.png output.png
rembg p path/to/input path/to/output   # batch

from rembg import remove
from PIL import Image
Image.open('input.png')
output = remove(Image.open('input.png'))
output.save('output.png')
```

## Notes
Default model download is large; mention before running on metered connections.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
