# Tool Registry

Complete registry of all 30 tools. Last checked: **2026-12-18**. Each row links to a detail page with install steps, usage, requirements and license notes.

How the check was done: each repository's public README or official docs page was read through a web fetch service (its page snapshots are dated between 2026-10-25 and 2026-12-16). `rive-app/rive` could not be read at all. Version numbers are recorded only where the page stated them.

| # | Tool | Category | Repository | License | Status | Details |
|---|---|---|---|---|---|---|
| 1 | Remotion | Video, Animation & Motion | <https://github.com/remotion-dev/remotion> | Remotion License | OK | [page](tools/video-animation/remotion.md) |
| 2 | HyperFrames | Video, Animation & Motion | <https://github.com/heygen-com/hyperframes> | Apache-2.0 | OK | [page](tools/video-animation/hyperframes.md) |
| 3 | GSAP | Video, Animation & Motion | <https://github.com/greensock/GSAP> | GreenSock standard "no charge" license | OK | [page](tools/video-animation/gsap.md) |
| 4 | Motion Canvas | Video, Animation & Motion | <https://github.com/motion-canvas/motion-canvas> | MIT | OK | [page](tools/video-animation/motion-canvas.md) |
| 5 | Theatre.js | Video, Animation & Motion | <https://github.com/theatre-js/theatre> | Apache-2.0 | OK | [page](tools/video-animation/theatre-js.md) |
| 6 | Motion | Video, Animation & Motion | <https://github.com/motiondivision/motion> | MIT | OK | [page](tools/video-animation/motion.md) |
| 7 | Lottie (lottie-web) | Video, Animation & Motion | <https://github.com/airbnb/lottie-web> | MIT | OK | [page](tools/video-animation/lottie-web.md) |
| 8 | Rive | Video, Animation & Motion | <https://github.com/rive-app/rive-wasm> | MIT | Resolved | [page](tools/video-animation/rive.md) |
| 9 | Manim (Community Edition) | Video, Animation & Motion | <https://github.com/ManimCommunity/manim> | MIT | OK | [page](tools/video-animation/manim.md) |
| 10 | Three.js | 3D & Visual Effects | <https://github.com/mrdoob/three.js> | MIT | OK | [page](tools/3d-vfx/threejs.md) |
| 11 | React Three Fiber | 3D & Visual Effects | <https://github.com/pmndrs/react-three-fiber> | MIT | OK | [page](tools/3d-vfx/react-three-fiber.md) |
| 12 | Blender MCP | 3D & Visual Effects | <https://github.com/ahujasid/blender-mcp> | GPL-3.0-or-later from v2.4.0 | Flagged | [page](tools/3d-vfx/blender-mcp.md) |
| 13 | Postprocessing | 3D & Visual Effects | <https://github.com/pmndrs/postprocessing> | Zlib | OK | [page](tools/3d-vfx/postprocessing.md) |
| 14 | ShaderGradient | 3D & Visual Effects | <https://github.com/ruucm/shadergradient> | MIT | OK | [page](tools/3d-vfx/shadergradient.md) |
| 15 | EffectCraft | 3D & Visual Effects | <https://github.com/storytold/effectcraft> | MIT OR Apache-2.0 | Flagged | [page](tools/3d-vfx/effectcraft.md) |
| 16 | Remotion Skills | AI Design & Creative Skills | <https://github.com/remotion-dev/skills> | Not shown on the repo page | OK | [page](tools/ai-design/remotion-skills.md) |
| 17 | Meng To Skills | AI Design & Creative Skills | <https://github.com/MengTo/Skills> | MIT | OK | [page](tools/ai-design/meng-to-skills.md) |
| 18 | unslop | AI Design & Creative Skills | <https://github.com/heydamir/unslop> | CC BY 4.0 | OK | [page](tools/ai-design/unslop.md) |
| 19 | Impeccable | AI Design & Creative Skills | <https://github.com/pbakaus/impeccable> | Apache-2.0 | OK | [page](tools/ai-design/impeccable.md) |
| 20 | Taste Skill | AI Design & Creative Skills | <https://github.com/Leonxlnx/taste-skill> | MIT | OK | [page](tools/ai-design/taste-skill.md) |
| 21 | Hallmark | AI Design & Creative Skills | <https://github.com/Nutlope/hallmark> | MIT | OK | [page](tools/ai-design/hallmark.md) |
| 22 | ComfyUI | AI Image Processing | <https://github.com/Comfy-Org/ComfyUI> | GPL-3.0 | OK | [page](tools/image-processing/comfyui.md) |
| 23 | rembg | AI Image Processing | <https://github.com/danielgatis/rembg> | MIT | OK | [page](tools/image-processing/rembg.md) |
| 24 | Real-ESRGAN | AI Image Processing | <https://github.com/xinntao/Real-ESRGAN> | BSD-3-Clause | OK | [page](tools/image-processing/real-esrgan.md) |
| 25 | Figma Context MCP (Framelink) | Design Import & Screen Capture | <https://github.com/GLips/Figma-Context-MCP> | MIT | OK | [page](tools/design-import/figma-context-mcp.md) |
| 26 | Cap | Design Import & Screen Capture | <https://github.com/CapSoftware/Cap> | Mixed: AGPL-3.0 | OK | [page](tools/design-import/cap.md) |
| 27 | Kokoro | Audio & Subtitles | <https://github.com/hexgrad/kokoro> | Apache-2.0 | OK | [page](tools/audio-subtitles/kokoro.md) |
| 28 | whisper.cpp | Audio & Subtitles | <https://github.com/ggml-org/whisper.cpp> | MIT | OK | [page](tools/audio-subtitles/whisper-cpp.md) |
| 29 | OpenCut | Video Editing & Export | <https://github.com/OpenCut-app/OpenCut> | MIT | Flagged | [page](tools/video-export/opencut.md) |
| 30 | FFmpeg | Video Editing & Export | <https://github.com/FFmpeg/FFmpeg> | LGPL-2.1+ mostly; some optional parts GPL | OK | [page](tools/video-export/ffmpeg.md) |

## Flags that need a human decision
- **8. Rive**: URL REPLACED (owner-approved 2026-12-18): the originally listed `github.com/rive-app/rive` is not publicly reachable (git ls-remote asks for credentials, as GitHub does for missing or private repos). Official public runtime repos confirmed to exist: `rive-app/rive-wasm` (web, listed here) and `rive-app/rive-react` (React). Their README/license were not read; the MIT license comes from Rive's runtime docs.
- **12. Blender MCP**: Verified exists. RENAME FLAG: README now points to `ahujasid/mcp-for-blender` and the package name `mcp-for-blender`. The listed URL still resolves, but treat the new name as canonical for installs.
- **15. EffectCraft**: Verified exists. MATURITY FLAG: README calls it alpha, not yet recommended for production client work.
- **29. OpenCut**: Verified exists. MATURITY FLAG: README says the project is being rewritten; the previous version `opencut-classic` is what to use today; outside contributions not accepted yet.

## License quick view
- **Restricted or conditional (read before commercial use):** Remotion (company license above 3 employees), GSAP (GreenSock no-charge license), Theatre.js Studio (AGPL-3.0, dev-only), Cap (AGPL-3.0), ComfyUI (GPL-3.0), Blender MCP (GPL-3.0+ from v2.4.0), unslop (CC BY 4.0, attribution required), FFmpeg (LGPL, GPL for some builds).
- **Permissive:** Motion Canvas, Motion, Lottie, Manim, Three.js, React Three Fiber, Postprocessing (Zlib), ShaderGradient, EffectCraft, Meng To Skills, Impeccable, Taste Skill, Hallmark, rembg, Real-ESRGAN, Figma Context MCP, Kokoro, whisper.cpp, OpenCut, HyperFrames, Rive runtimes (per Rive docs).
- **No license shown:** Remotion Skills (link-only, not copied here).

## By need
| Need | Tools |
|---|---|
| Programmatic video | Remotion, HyperFrames |
| Timeline / UI animation | GSAP, Motion, Theatre.js |
| Explainers | Motion Canvas, Manim |
| Vector / interactive animation | Lottie, Rive |
| Web 3D | Three.js, React Three Fiber, Postprocessing, ShaderGradient |
| Blender 3D | Blender MCP |
| VFX compositing | EffectCraft (alpha) |
| Design quality | Impeccable, Taste Skill, Hallmark, unslop, Meng To Skills |
| Design import | Figma Context MCP |
| Image AI | ComfyUI, rembg, Real-ESRGAN |
| Voice and captions | Kokoro, whisper.cpp |
| Capture / edit / export | Cap, OpenCut, FFmpeg |
