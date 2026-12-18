# Usage Guide

How to choose and combine tools. Details and verified commands are on each page under `tools/`.

## 1. Decision guide

**What is the output?**
- **MP4 / video file** → pick a video engine: Remotion (React, rich ecosystem, license thresholds) or HyperFrames (plain HTML, no build step, Apache-2.0).
- **Web page / interactive experience** → Three.js or R3F for 3D, Motion or GSAP for UI motion, Lottie or Rive for designed vector animation.
- **Explainer** → Motion Canvas (code-driven vector scenes, voice-over sync) or Manim (maths/education).
- **Image set** → ComfyUI generation, rembg cutouts, Real-ESRGAN upscales.
- **Design-faithful build from Figma** → Figma Context MCP, then a design-quality skill.

## 2. Remotion vs HyperFrames

| Question | Choose |
|---|---|
| Personal project, React, reusable components, Studio UI | Remotion |
| Work/employer project (default) | HyperFrames |
| Company above 3 employees and unwilling to buy a license | HyperFrames |
| Want to write plain HTML/CSS/JS and reuse GSAP/Lottie/Three.js | HyperFrames |
| Need Remotion-specific skills and ecosystem | Remotion + Remotion Skills |

## 3. Animation libraries

| Library | Best at | Avoid when |
|---|---|---|
| GSAP | Precise timelines, scroll-driven sequences, SVG | Simple hover transitions in React (Motion is lighter to wire) |
| Motion | Declarative React/Vue UI motion, layout animation | Frame-accurate video timelines |
| Theatre.js | Visually tuning keyframes | Production bundles that would include the AGPL Studio |
| Lottie | Playing designer-made After Effects exports | Needing interactive state logic |
| Rive | Interactive state-machine animation | You only need a one-off animation (Lottie is simpler) |
| Motion Canvas | Voice-synced vector explainers | Maths-heavy content (Manim) |
| Manim | Mathematical animation | Non-Python stacks |

## 4. 3D stack

Three.js (vanilla) or R3F (React) for scenes. Add Postprocessing for bloom, depth of field, grading. ShaderGradient for ambient gradient backgrounds. Blender MCP for modelled assets, then export glTF for the web. Keep draw calls and texture sizes modest; test on a mid-range device.

## 5. Combinations that work well

| Goal | Stack |
|---|---|
| Captioned voiceover video | Kokoro → whisper.cpp → Remotion/HyperFrames → FFmpeg |
| 3D product ad | Blender MCP (asset) → Three.js/R3F + Postprocessing → Remotion capture → FFmpeg |
| Motion graphics | Remotion + GSAP + Lottie |
| Explainer | Motion Canvas or Manim + Kokoro + FFmpeg |
| Polished marketing site | Figma Context MCP → Motion/GSAP → Impeccable/Hallmark audit |

## 6. Design skills

Use one primary skill for generation (Taste Skill or Hallmark), one for audit (Impeccable), and unslop for a rescue pass on an existing AI-looking interface. Meng To Skills is a catalogue to cherry-pick from (GSAP, Three.js, video and media playbooks). Skills disagree on taste; the brief decides.

## 6a. Skills not copied here

`skills/` holds pointers only. Install from upstream (commands on each tool page). Remotion Skills shows no license, unslop is CC BY 4.0.

## 7. Quality checklist before delivery

- Typography: intentional type pair, readable sizes, consistent scale.
- Hierarchy: one clear focal point per scene.
- Motion: eased, purposeful, consistent durations; no gratuitous animation.
- Colour: consistent palette, contrast checked, grade applied.
- Audio: loudness normalised, no clipping, voice clear.
- Export: correct resolution, frame rate, `yuv420p`, `+faststart`, tested playback.

## 8. Common pitfalls

- Mixing R3F major versions with the wrong React.
- Shipping Theatre.js Studio to production.
- Feeding whisper.cpp non-WAV input.
- Kokoro without espeak-ng.
- Committing the Figma token.
- Assuming `libx264` exists in every FFmpeg build.
