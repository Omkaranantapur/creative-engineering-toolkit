---
name: roblox-story-video
description: Makes a finished vertical story video in a blocky, Roblox-style 3D toy world from a script or brief, with narration, one-word pop captions, music and sound effects. Use whenever the owner types /roblox-story-video, /roblox or roblox, or asks for a Roblox-style, blocky avatar or toy-world story, reel or short, sends a script for "that style", or says "like the haystack video", even if they do not name this skill.
---

# Roblox-style story video

Turns the owner's script into an MP4: blocky characters acting out every line, hard cuts on the words, one-word captions, voice, music and effects. Everything is modelled in code with Three.js, so no footage, game assets or accounts are needed.

Read `references/style.md` before planning shots (the measured style), `references/brief.md` for the brief, `references/music.md` before placing music and effects, and `references/kit.md` before writing `story.js`. Look at `assets/cast.webp`: twelve ready characters and four animals, used by name. `example/` is a complete working story.

## Workflow

1. **Read the brief.** Follow it strictly; add ideas only when asked. If the script is missing, write one and get a yes first. Fill smaller gaps with defaults and say so. Ask at most three questions, and only ones that change the result. When the brief names no characters, cast from the ready set by role.
2. **Check length.** About 200 words a minute. Say so if the script does not fit.
3. **Set up** a project folder:
   ```bash
   mkdir -p video && cd video && npm init -y && npm i three@0 playwright-core
   pip install --break-system-packages "sherpa-onnx<2" soundfile numpy
   ```
   Versions 2 and up of sherpa-onnx skip words they have no entry for, so stay below 2. ffmpeg and a Chromium are also needed. The voice and timing models (about 460 MB) download from GitHub on first use.
4. **Voice first**, because every cut hangs on it. Write `script.txt`, then:
   ```bash
   python3 SKILL/scripts/voice.py . --voice af_heart --pitch 1.06 --speed 1.08   # bright young narrator
   python3 SKILL/scripts/voice.py . --audio their_recording.mp3                   # or the owner's own voice
   ```
   `NAME: line` in the script uses that character's voice from `voices.json`. Never imitate a real person's voice.
5. **Plan the shots.** One per phrase, 0.8 to 2.5 s each. For a video over 40 s, show the owner the shot list (line, picture, camera, mood) and the cast before building.
6. **Write `story.js`.** One function per place, so each location stays identical. Put the hidden detail in shot 1.
7. **Look before rendering:**
   ```bash
   node SKILL/scripts/render.mjs . plan        # cut times and averages
   node SKILL/scripts/render.mjs . sheet       # start, middle, end of every shot
   node SKILL/scripts/render.mjs . stills 0,4.2
   ```
   Open every sheet. Check: faces visible, nobody cut in half, the named object in frame when it is named, no caption over a face or the joke, neighbouring shots differ in size, hidden detail visible at time 0.
8. **Render and mix:**
   ```bash
   node SKILL/scripts/render.mjs . video       # resumable; run in the background for long videos
   python3 SKILL/scripts/mix.py . --out name.mp4
   ```
   Roughly half a second a frame at 720x1280 without a GPU: a 60 s video takes about 15 minutes, 1080x1920 about twice that. After changing a shot, delete only the files in `build/parts/` that cover it (150 frames each, named by first frame) and run again.
9. **Check the result:** length, the effect rate and warnings `mix.py` prints, loudness near -14 LUFS, stills from the finished file, and transcribe the final mix to confirm every word is clear.
10. **Deliver** the MP4 with one line on anything assumed. Then offer changes by line number.

## What matters most

- **Say it, show it.** Each noun appears as it is spoken, and the action happens on its word (`S.word`).
- **Something always moves:** the camera, the actor, a background person, and drifting bits in the air.
- **Hard cuts only.** Speed comes from shot length, not transitions.
- **One loop, one drop.** The music stays constant and unresolved; it falls away once, at the failure, together with the effects.
- **People keep their rule.** Dad is always confident and wrong. Consistency is what makes the return funny.
- **Specific over generic.** Give each story its own giant object, dominant colour and cast. Build custom props from basic shapes when no kit item fits.

## Limits

- Style only. Do not copy the reference's story, characters, signs or music, and do not add the Roblox logo, name, real game items or known characters to the picture. Do not label a video as made by or in Roblox.
- Real people are not turned into characters without the owner saying they have agreed.
- Captions and the built-in voices are English. For another language ask for a recording, and check that the caption font covers the script; this has not been tested.
- Music is generated and original: a plucked loop in the measured style, not a composed score. If the owner sends a track, use `--music file` and ask whether they have the rights for client work.
- The kit gives satin plastic, crisp shadows and bright sets. It does not do cloth, realistic hair or finger movement.
