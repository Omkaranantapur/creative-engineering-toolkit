# Installation Guide

Principle: install **only what the project needs**, locally where possible. Never install all 30 tools. Per-tool commands live on each page under `tools/`; this guide covers system requirements and the rules around them.

## 1. System requirements

| Requirement | Needed by | Notes |
|---|---|---|
| Node.js | Remotion, HyperFrames (22.19+), GSAP, Motion, Three.js, R3F, Motion Canvas, Theatre.js, Lottie, Rive, ShaderGradient, Figma Context MCP, skills installers (`npx`) | Impeccable and Taste Skill require Node 22+ for some features; Hallmark Node 18+. Check each page. |
| FFmpeg | HyperFrames (required), whisper.cpp input prep, final export | Install from ffmpeg.org or your package manager. Remotion manages its own FFmpeg. |
| Python | Manim, Kokoro, rembg (>=3.11, <3.14), Real-ESRGAN, ComfyUI (3.13 well supported) | Use a virtual environment per project. |
| espeak-ng | Kokoro | `apt-get install espeak-ng` on Linux. |
| Blender 3.0+ and uv | Blender MCP | Install uv with the official installer, not pip. |
| C/C++ toolchain + CMake | whisper.cpp | |
| Rust 1.95+ | EffectCraft (source build only) | Prebuilt installers exist. |
| GPU (NVIDIA/AMD/Intel/Apple) | ComfyUI (practically required), faster Real-ESRGAN/rembg | Real-ESRGAN also has NCNN-Vulkan binaries needing no CUDA. |
| Docker | Cap self-hosting | Optional. |
| proto (moonrepo) | OpenCut | |
| Chrome/Chromium | HyperFrames rendering, Taste Skill, Hallmark browser checks | |

## 2. Before touching a project

1. Identify the framework, package manager and lockfile (`package-lock.json`, `pnpm-lock.yaml`, `yarn.lock`, `bun.lockb`, `uv.lock`, `poetry.lock`).
2. Use that package manager. Do not introduce a second lockfile.
3. Check Node and Python versions against the tool's requirements.
4. Check peer dependencies. Known pairs: R3F 8 with React 18, R3F 9 with React 19; ShaderGradient needs `three >= 0.158.0`; Postprocessing lists `three` as a peer dependency (read its package.json).
5. Commit or stash first so changes are reversible.

## 3. Install patterns

**JS libraries (project-local):**
```bash
npm install gsap            # or pnpm add / yarn add / bun add to match the project
```

**Python tools (isolated):**
```bash
python3 -m venv .venv && . .venv/bin/activate
pip install "rembg[cpu,cli]"
```

**Agent skills (pick one design skill, not all):**
```bash
npx skills add nutlope/hallmark          # example
npx impeccable install
```

**MCP servers** (Blender MCP, Figma Context MCP): add to the MCP client config; see each tool page. Keep tokens in environment variables.

## 4. Ask first

Ask the user before: installing Blender, CUDA/GPU drivers, ComfyUI or any multi-GB model; changing global config (global npm packages, shell profiles, global MCP config); destructive changes to existing files; adding a paid-license dependency (Remotion for larger companies).

## 5. Secrets

- Never commit API keys, tokens or `.env` files. This repository's `.gitignore` blocks common secret files.
- Figma: use `FIGMA_API_KEY`. Blender MCP generators: use your own keys via environment variables.

## 6. Verifying an install

Run the smallest real test: render one frame (Remotion/HyperFrames), load the page and check the console (Three.js/R3F), run `ffmpeg -version`, run the one-line sample from the tool page.

## 7. Known environment limits

Sandboxed or cloud workspaces may have no GPU, no desktop, restricted network allowlists and no way to run desktop tools (Blender, Cap, EffectCraft, OpenCut desktop). Plan such steps for the user's own machine.
