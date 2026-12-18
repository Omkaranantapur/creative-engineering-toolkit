# 22. ComfyUI

> Node-graph GUI, API and backend for diffusion image and video models.

| Field | Value |
|---|---|
| Category | AI Image Processing |
| Repository | <https://github.com/Comfy-Org/ComfyUI> |
| Documentation | <https://docs.comfy.org/> |
| License | GPL-3.0 |
| Verification | Verified exists (Comfy-Org). |
| Last checked | 2026-12-18 |

## License notes
Copyleft. Model weights and custom nodes carry their own licenses.

## Requirements and compatibility
Python 3.13 well supported (3.12 option); PyTorch 2.7 minimum, newer recommended; GPU strongly recommended (NVIDIA, AMD ROCm, Intel XPU, Apple Silicon supported).

## Install
```bash
Desktop app (Windows/macOS, recommended), Windows portable builds, or manual: git clone, then pip install -r requirements.txt
pip install comfy-cli && comfy install
```

## Basic usage
```bash
python main.py
```

## Notes
Large system install and model downloads: ask before installing. Not available in cloud workspaces without a GPU in practical terms.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
