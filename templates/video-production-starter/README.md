# Video production starter

A folder layout and checklist for a multi-tool video project.

```
my-video/
  brief.md            goal, audience, duration, format, deadline
  script.md           narration, one paragraph per scene
  audio/              voiceover wavs (Kokoro), music (licensed)
  captions/           .srt / .vtt (whisper.cpp)
  assets/             images, 3D, lottie json (check licenses)
  src/                video engine project (Remotion or HyperFrames)
  out/                renders (git-ignored)
  NOTES.md            tool choices, versions, how to render
```

Pipeline: `script.md` -> voiceover -> captions -> compose -> render -> FFmpeg export. Keys in `.env` only (git-ignored).
