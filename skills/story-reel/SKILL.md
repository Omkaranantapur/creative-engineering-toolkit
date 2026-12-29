---
name: story-reel
description: Makes a voiceover-led brand or founder story reel (centred word captions, negative flash joins, photo cards, grids, counting walls, year slam, comment end card) from a script, voiceover and footage. Use for founder-story, story reel, documentary reel, or "like the founder video".
---

# story-reel

Style source: `references/ref-025.md` (read it first). Moves BS-1 to BS-16 in `references/MOVES.md`.

## Ask for (at most 3 questions, only if missing)
Script or recorded voiceover; photos and clips; size (default 960x720, or 1080x1920 for Reels) and the comment keyword.

## Steps
1. Script order: hook with a number, origin, setback, turning point, proof, lesson, offer, comment keyword. About 2.7 words a second.
2. Voiceover: use the owner's recording. Get word times with whisper.cpp and check every word by ear or with the owner.
3. Write one scene per spoken phrase in `edit.json` (copy `example/edit.json`). Cut on the stressed word.
4. `python3 scripts/sfx_track.py edit.json sfx.wav` then `python3 scripts/reel.py edit.json out.mp4`.
5. Check stills from every scene, caption contrast and audio sync before sending.

## edit.json
Top level: `size`, `fps`, `voice`, `music` (file name should contain "music" so it is ducked), `sfx`, `words` ([word, start, end]) or `captions` ([start, end, text]), `scenes`.

Each scene: `dur` (s), `layout`, `in` (`cut`, `tri-flash`, `white-pop`, `focus`, `smear`), `src` (path or list), `grade` (`teal-gold`, `warm`, `blue-night`, `mono`, `none`), `push`, `start` (s into a clip), `focus` ([x, y] 0-1).

| layout | extra keys |
|---|---|
| `full`, `black` | `spaced` (letter spacing) |
| `inset` | `bg` (#hex), `scale`, `flip_every` |
| `split`, `tri`, `quad` | `stagger` (frames) |
| `stat` | `lead`, `big`, `lines` [[text, at_s, size]], `flip_every` |
| `name` | `lead`, `text` |
| `tiles` | `count`, `unit`, `speed` |
| `faces` | many `src` |
| `bigtype`, `line`, `endcard` | `text`; end card also `top`, `sub` |

## Rules
- Captions stay dead centre; keep faces off the centre or move the frame with `focus`.
- Use the tri-flash only on section changes (about one every 4-6 s).
- Use only footage the owner has the right to use; never the reference's footage, brands, people or script.
- Landscape and portrait sizes other than 4:3 are untested: check stills.
