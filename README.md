# Creative Engineering Toolkit

A centralized collection of creative coding libraries, video production engines, animation frameworks, 3D tools, AI design skills, image processing tools, and media production utilities for AI-assisted development.

This is a reference repository: documentation, a verified registry, workflows and Claude-specific rules. It links to the official projects rather than copying their source.

> **Start here when using Claude:** [CLAUDE.md](CLAUDE.md)

## Table of contents

- [What is inside](#what-is-inside)
- [The 30 tools](#the-30-tools)
- [Documents](#documents)
- [How to use it with Claude](#how-to-use-it-with-claude)
- [Reference Library](#reference-library)
- [Items needing attention](#items-needing-attention)
- [Licensing and attribution](#licensing-and-attribution)
- [Repository layout](#repository-layout)

## What is inside

- A registry of 30 tools with repository links, licenses, requirements and install notes, checked on 2026-12-18.
- Rules for how Claude selects and combines tools, installs dependencies, and handles secrets and licenses.
- Ten end-to-end production workflows.
- Starter templates and small examples.

## The 30 tools

### A. Video, Animation & Motion
[Remotion](https://github.com/remotion-dev/remotion) · [HyperFrames](https://github.com/heygen-com/hyperframes) · [GSAP](https://github.com/greensock/GSAP) · [Motion Canvas](https://github.com/motion-canvas/motion-canvas) · [Theatre.js](https://github.com/theatre-js/theatre) · [Motion](https://github.com/motiondivision/motion) · [Lottie](https://github.com/airbnb/lottie-web) · [Rive](https://github.com/rive-app/rive-wasm) · [Manim](https://github.com/ManimCommunity/manim)

### B. 3D & Visual Effects
[Three.js](https://github.com/mrdoob/three.js) · [React Three Fiber](https://github.com/pmndrs/react-three-fiber) · [Blender MCP](https://github.com/ahujasid/blender-mcp) · [Postprocessing](https://github.com/pmndrs/postprocessing) · [ShaderGradient](https://github.com/ruucm/shadergradient) · [EffectCraft](https://github.com/storytold/effectcraft)

### C. AI Design & Creative Skills
[Remotion Skills](https://github.com/remotion-dev/skills) · [Meng To Skills](https://github.com/MengTo/Skills) · [unslop](https://github.com/heydamir/unslop) · [Impeccable](https://github.com/pbakaus/impeccable) · [Taste Skill](https://github.com/Leonxlnx/taste-skill) · [Hallmark](https://github.com/Nutlope/hallmark)

### D. AI Image Processing
[ComfyUI](https://github.com/Comfy-Org/ComfyUI) · [rembg](https://github.com/danielgatis/rembg) · [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN)

### E. Design Import & Screen Capture
[Figma Context MCP](https://github.com/GLips/Figma-Context-MCP) · [Cap](https://github.com/CapSoftware/Cap)

### F. Audio & Subtitles
[Kokoro](https://github.com/hexgrad/kokoro) · [whisper.cpp](https://github.com/ggml-org/whisper.cpp)

### G. Video Editing & Export
[OpenCut](https://github.com/OpenCut-app/OpenCut) · [FFmpeg](https://github.com/FFmpeg/FFmpeg)

Full table with licenses and status: [TOOL_REGISTRY.md](TOOL_REGISTRY.md).

## Documents

| File | Purpose |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Permanent instructions for Claude |
| [TOOL_REGISTRY.md](TOOL_REGISTRY.md) | All 30 tools, licenses, flags |
| [INSTALLATION_GUIDE.md](INSTALLATION_GUIDE.md) | System requirements and setup |
| [USAGE_GUIDE.md](USAGE_GUIDE.md) | Choosing and combining tools |
| [WORKFLOWS.md](WORKFLOWS.md) | End-to-end production workflows |
| [CHANGELOG.md](CHANGELOG.md) | Update log |
| [NOTICE.md](NOTICE.md) | Attribution and licensing notes |

## How to use it with Claude

1. Connect this repository to the project session (or add it as a repo in your workspace).
2. Ask for the project as usual. Claude reads `CLAUDE.md` and the registry, picks the smallest suitable stack, tells you what it chose, then builds and tests.
3. Tell Claude if you want a specific tool; that overrides automatic selection.

## Reference Library

A free, static site in `docs/` for storing your video, motion and web references: thumbnails, YouTube timestamps, "what to copy" notes, search and tags, and a **Copy prompt** button that turns a reference into a ready brief for Claude.

- Live (after enabling GitHub Pages, source: `main` branch, `/docs` folder): <https://omkaranantapur.github.io/creative-engineering-toolkit/>
- Saved references live in `docs/data/references.json`. Click **Connect GitHub** once (a fine-grained token limited to this repo, Contents read/write) and every new reference is committed automatically. Without a token, entries stay in the browser and can be handed to Claude with **Copy JSON**.
- Installable as an app: open the site in Chrome/Edge and choose Install, or on a phone use Share / menu, then Add to Home Screen.
- The site is public if the repository is public: store links and notes only, no secrets or private client material.

## Items needing attention

- **Rive:** the original `github.com/rive-app/rive` link was not publicly reachable; replaced (with owner approval) by the official runtimes `rive-app/rive-wasm` and `rive-app/rive-react`.
- **Blender MCP:** the README now points to the renamed `mcp-for-blender` project; it also changed to GPL-3.0+ from v2.4.0.
- **EffectCraft** is alpha; **OpenCut** is being rewritten.
- **Remotion** needs a paid Company License for for-profit organizations above 3 employees. Default policy: HyperFrames for work projects, Remotion for personal ones.

## Licensing and attribution

Original content in this repository is MIT licensed (see [LICENSE](LICENSE)). The 30 tools keep their own licenses; see [NOTICE.md](NOTICE.md). No third-party source or skill files are copied here.

## Repository layout

```
tools/       one page per tool, grouped by category
skills/      pointers to upstream AI skills (link-only)
workflows/   end-to-end production workflows
templates/   starter projects (untested snapshots)
examples/    small reference snippets
```
