# Production Workflows

Ten end-to-end workflows. Each lists tools, why, how they combine, setup and how to test or export. Tool details: [TOOL_REGISTRY.md](TOOL_REGISTRY.md). Use only the steps a project needs.

Common export command (adjust size and quality):
```bash
ffmpeg -i in.mp4 -c:v libx264 -crf 18 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart out.mp4
```

## Contents
1. [Professional YouTube video](#1-professional-youtube-video)
2. [Instagram Reels and YouTube Shorts](#2-instagram-reels-and-youtube-shorts)
3. [Cinematic promotional video](#3-cinematic-promotional-video)
4. [Animated product advertisement](#4-animated-product-advertisement)
5. [Explainer video](#5-explainer-video)
6. [Educational animation](#6-educational-animation)
7. [Interactive 3D website](#7-interactive-3d-website)
8. [Motion graphics](#8-motion-graphics)
9. [AI-assisted video production](#9-ai-assisted-video-production)
10. [Voiceover and subtitle generation](#10-voiceover-and-subtitle-generation)

---

## 1. Professional YouTube video
**Tools:** Remotion or HyperFrames (composition), GSAP (timelines, if HyperFrames), Kokoro (voice), whisper.cpp (captions), FFmpeg (export). Optional: Cap (screen footage), Lottie (icons).
**Why:** one scripted, repeatable composition; captions from the final audio; a single export step.
**Steps:**
1. Script and storyboard; write the scene list with durations.
2. Generate voiceover ([workflow 10](#10-voiceover-and-subtitle-generation)); measure each clip.
3. Build scenes at 1920x1080, 30 or 60 fps; drive scene length from audio durations.
4. Add captions, lower thirds, transitions.
5. Render; encode with the export command.
**Setup:** Node 22.19+ (HyperFrames) or Node for Remotion; FFmpeg; Python for Kokoro.
**Test:** render a 5-second preview, check audio sync, caption timing and safe margins, then full render and watch end to end.
**Watch for:** Remotion license thresholds.

## 2. Instagram Reels and YouTube Shorts
**Tools:** Remotion or HyperFrames, Motion/GSAP, Kokoro, whisper.cpp, FFmpeg.
**Why:** vertical composition with big burned-in captions and fast pacing.
**Steps:**
1. Composition 1080x1920, 30 fps, 15 to 60 seconds.
2. Hook in the first two seconds; large high-contrast captions kept inside platform safe zones (leave top and bottom margins).
3. Burn word-level captions from whisper.cpp output.
4. Export H.264, `yuv420p`, AAC, `+faststart`.
**Test:** play on a phone; confirm captions are not covered by platform UI.
**Note:** exact platform specs change; check current Instagram/YouTube upload guidelines before final export.

## 3. Cinematic promotional video
**Tools:** Remotion or HyperFrames, Three.js or R3F + Postprocessing (3D shots), Blender MCP (modelled assets), GSAP, Lottie, FFmpeg.
**Why:** controlled camera moves, lighting and post effects with deterministic rendering.
**Steps:**
1. Moodboard, palette, type pair, shot list.
2. Produce 3D assets (Blender, export glTF) or render 3D scenes in the browser.
3. Apply Postprocessing (bloom, depth of field, colour grade) sparingly.
4. Composite with typography and transitions; grade consistently.
5. Render frames deterministically; encode with FFmpeg at higher quality (lower CRF).
**Test:** review stills of each shot, then full clip on a calibrated or at least a second display.
**Watch for:** GPU needs and heavy render times; do heavy Blender and WebGL capture on the user's machine.

## 4. Animated product advertisement
**Tools:** Figma Context MCP (brand/layout import), Remotion/HyperFrames, GSAP, Three.js/R3F (product turntable), rembg (cutouts), Real-ESRGAN (upscale stills), Kokoro, FFmpeg.
**Steps:**
1. Import layouts and tokens from Figma (token via environment variable).
2. Clean product images with rembg; upscale with Real-ESRGAN if needed.
3. Animate: product reveal, feature call-outs, price/CTA end card.
4. Add voiceover and captions if needed; export per placement (16:9, 1:1, 9:16).
**Test:** check each aspect ratio; check legal text legibility.

## 5. Explainer video
**Tools:** Motion Canvas (vector scenes), Kokoro (voice), whisper.cpp (captions), FFmpeg.
**Why:** generator-based scenes sync well to voice-over and are easy to revise.
**Steps:**
1. Script in short beats; record or generate voiceover first.
2. Scaffold per the Motion Canvas quickstart; one scene per beat.
3. Time animations to the audio; add captions.
4. Render via the editor's export; finish with FFmpeg if re-encoding is needed.
**Test:** watch with sound off (captions carry it) and with sound only.

## 6. Educational animation
**Tools:** Manim (maths/science), Motion Canvas (general), Kokoro, FFmpeg.
**Steps:**
1. Write the learning objective; one concept per scene.
2. Build scenes in Manim; preview with `manim -p -ql file.py SceneName`.
3. Final render at higher quality; add narration; export.
**Requirements:** Manim system dependencies per its installation docs.
**Test:** verify every equation/label on screen is correct; accuracy beats polish.

## 7. Interactive 3D website
**Tools:** Three.js or R3F, Postprocessing, ShaderGradient (background), Motion/GSAP (UI and scroll), Blender MCP (assets), a design-audit skill.
**Steps:**
1. Choose vanilla Three.js or R3F by the project's framework (R3F 8 with React 18, 9 with React 19).
2. Load optimised glTF assets; keep texture sizes sensible; add a non-3D fallback for low-power devices and reduced motion.
3. Add Postprocessing only where it improves the image.
4. Run an Impeccable/Hallmark audit pass; fix hierarchy, spacing, contrast.
**Test:** run in a real browser, check console errors, frame rate on a mid-range device, mobile layout, keyboard and reduced-motion handling.

## 8. Motion graphics
**Tools:** Remotion or HyperFrames, GSAP, Lottie, Motion, Theatre.js (dev tuning), optional EffectCraft (alpha) for experiments.
**Steps:**
1. Define timing grid and easing set (keep it small and consistent).
2. Build reusable components: title cards, lower thirds, transitions, data call-outs.
3. Tune keyframes visually if useful, then freeze values in code.
4. Export with alpha if needed (check the engine's docs for alpha-capable codecs).
**Test:** scrub frame by frame around transitions.

## 9. AI-assisted video production
**Tools:** ComfyUI (generated imagery/clips), rembg, Real-ESRGAN, Remotion/HyperFrames (assembly), Kokoro, whisper.cpp, FFmpeg. Skills: Remotion Skills, HyperFrames skills.
**Steps:**
1. Write brief and shot list. Decide what is generated and what is composed.
2. Generate assets in ComfyUI on a GPU machine; record seeds and workflow files.
3. Clean (rembg) and upscale (Real-ESRGAN) frames.
4. Assemble in the video engine; add voice and captions; export.
**Rules:** respect model licenses (ComfyUI is GPL; model weights have their own terms); disclose AI-generated media where platforms or clients require it; never commit keys.
**Test:** review for artifacts frame by frame; check licensing of every generated or downloaded asset.

## 10. Voiceover and subtitle generation
**Tools:** Kokoro, whisper.cpp, FFmpeg.
**Steps:**
1. Generate speech per paragraph with Kokoro (24 kHz WAV segments):
```python
from kokoro import KPipeline
import soundfile as sf
pipeline = KPipeline(lang_code='a')
for i, (gs, ps, audio) in enumerate(pipeline("Your script here.", voice='af_heart')):
    sf.write(f'vo_{i}.wav', audio, 24000)
```
2. Concatenate and loudness-normalise (FFmpeg `loudnorm` filter) the voice track.
3. For subtitles from any audio, convert to 16 kHz mono WAV, then run whisper.cpp:
```bash
ffmpeg -i vo.wav -ar 16000 -ac 1 -c:a pcm_s16le audio16k.wav
./build/bin/whisper-cli -f audio16k.wav   # see `--help` for SRT/VTT output flags
```
4. Proof-read the transcript; fix names and jargon.
5. Burn in or attach: `ffmpeg -i video.mp4 -vf subtitles=subs.srt out.mp4`, or ship `.srt` alongside.
**Test:** read subtitles against audio at three points (start, middle, end).
**Note:** the `-osrt`/`-ovtt` output flags were not stated in the README snapshot checked; confirm via `--help`.
