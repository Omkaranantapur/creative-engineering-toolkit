# 24. Real-ESRGAN

> Upscaling and restoration of low-resolution images and video frames.

| Field | Value |
|---|---|
| Category | AI Image Processing |
| Repository | <https://github.com/xinntao/Real-ESRGAN> |
| Documentation | <https://github.com/xinntao/Real-ESRGAN (README)> |
| License | BSD-3-Clause |
| Verification | Verified exists. Last-commit date not visible on the page; recent activity unconfirmed. |
| Last checked | 2026-12-18 |

## License notes
Permissive. Model weights: check their individual terms (not reviewed).

## Requirements and compatibility
Python >= 3.7, PyTorch >= 1.7. Portable NCNN-Vulkan binaries (v0.2.5.0) need no CUDA or PyTorch: ./realesrgan-ncnn-vulkan -i input.jpg -o output.png -n model_name

## Install
```bash
git clone, then:
pip install basicsr facexlib gfpgan
pip install -r requirements.txt
python setup.py develop
```

## Basic usage
```bash
python inference_realesrgan.py -n RealESRGAN_x4plus -i inputs --face_enhance
python inference_realesrgan.py -n RealESRGAN_x4plus_anime_6B -i inputs
```

## Notes
Prefer the NCNN portable build for simple upscales. Python dependency stack (basicsr) can conflict with new PyTorch; use an isolated venv.

---
*Details were read from the project's README/official docs on 2026-12-18. Anything not confirmed is marked "not stated" or "not verified". Re-check upstream before relying on versions or flags.*
