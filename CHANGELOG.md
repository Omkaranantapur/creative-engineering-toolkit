# Changelog

## 2026-12-30
- Added ref-025 (`founder-story`): 80 s voiceover-led story reel; style word `story`; 16 effect words and moves; `skills/story-reel` template renderer.

## 2026-12-27
- Added ref-024 (`truck-art`): 12 fps tour announcement, 42-effect catalogue; twelve moves; one new sound effect.
- Added ref-023 (`dot-rider`): 59 s brand showreel, 98-effect catalogue; style word `showreel`; three new sound effects.
- Added ref-022 (`one-ball`): 43-effect match-cut reel with quality notes and process; four new sound effects.

## 2026-12-25
- Added ref-021 (`dot-story`): one-dot story reel; three new sound effects.
- Added ref-020 (`flow-text`): flow text product demo; three new sound effects.
- Added ref-019 (`portal-type`): typography film with 3D portal and logo morph; three new sound effects.
- Added ref-018 (`voice-story`): voice-led daily edit; style word `voiceover`; three new sound effects.
- Added ref-017 (`three-steps`): blue 3D explainer.
- Added ref-016 (`book-shelf`): 3D shelf selector.
- Added ref-015 (`card-globe`): 3D card fly-through into a globe.
- Added ref-014 (`spark-reel`): kinetic type, carousels, fast phase; three new sound effects.
- Added ref-013 (`letter-zoom`): picture scaling out of a mark between words.
- Added ref-012 (`grid-3d`): editorial grid, carousel and 3D pops.
- Added an original sound effects library (`references/sfx/`, `scripts/make_sfx.py`).

## 2026-12-24
- roblox-story-video: added a ready cast of twelve people and four animals, a measured music guide (`references/music.md`) and a new music engine; corrected the earlier music and effect notes in ref-011.
- Added ref-011 (blocky toy-world story), the `roblox` shortcut and `skills/roblox-story-video`: style sheet, brief template and a tested Three.js kit with voice, captions and sound.
- Added ref-010 (`viral-type`): fast typography reel with SFX cue times; new moves in MOVES.md.
- Added references/MOVES.md: move library and joining rules across ref-001 to ref-009.
- Every reference now has its own shortcut word. Added `scripts/build_lookup.py`, which builds `references/LOOKUP.pdf`; both are updated with every addition.
- Added `references/SHORTCUTS.md`: one-word style shortcuts, and `add` for new references. Tagged ref-005 to ref-009 `motion-graphics` so `motion` finds all nine.
- Added ref-009: area chart under a ceiling line, then stepped line.
- Added ref-008: world map spread, typed counter, zoom back to one country.
- Added ref-007: globe to street zoom with typed caption.
- Added ref-006: grey map, country highlight, typed name, map to news.
- Checklist: every reference video gets the same frame-by-frame method.
- Added ref-005: satellite zoom, region highlight, name tag, photo sheet.
- Added ref-004 (map split into districts, donuts and people) with `references/ref-004.md`.
- Added `references/CHECKLIST.md` (nine-point video analysis); added that breakdown to ref-001 to ref-003; corrected the label animation in ref-003.
- Added ref-003 (globe map animation: eased rotation, route draw-on, season colour swap) with `references/ref-003.md`.
- Added ref-002 (magnifier reveal: fisheye lens, halftone grain, minimal palette) with `references/ref-002.md`.
- Added ref-001 (red rotating-world title sequence) with a style breakdown in `references/ref-001.md`; `CLAUDE.md` now points to these files.

## 2026-12-20
- Reference Library: Connect GitHub (fine-grained token) saves, edits and deletes references directly in `docs/data/references.json`; installable web app (manifest, icons, service worker).
- Added the Reference Library site (`docs/`): static, no dependencies, data in `docs/data/references.json`. Added a reference-library section to `CLAUDE.md`.

## 2026-12-18 (update)
- Rive: replaced unreachable `rive-app/rive` with official runtimes `rive-app/rive-wasm` (web) and `rive-app/rive-react`, per owner decision. Their READMEs were not read.
- Owner policy: HyperFrames is the default video engine for work/employer projects; Remotion for personal projects (Remotion license threshold).

## 2026-12-18
- Initial creation of the toolkit.
- Registry of 30 tools checked against upstream READMEs/docs (snapshots dated 2026-10-25 to 2026-12-16).
- Flags raised: `rive-app/rive` not publicly reachable (not substituted); Blender MCP renamed to `mcp-for-blender` and GPL-3.0+ from v2.4.0; EffectCraft alpha; OpenCut rewrite in progress.
- Added CLAUDE.md, installation, usage and workflow guides, 8 workflow folders, templates and examples.
- Templates are untested snapshots.
