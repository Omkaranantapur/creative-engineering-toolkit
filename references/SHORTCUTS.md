# Shortcuts

One word that loads a whole style. The owner types it after the skill name, with the brief:

`/creative-toolkit podcast` + the brief and clip

| Shortcut | Also accept | Loads references tagged | Meaning |
|---|---|---|---|
| `podcast` | clip, clipping, podcast clip | `podcast` | Short clips cut from a podcast or interview |
| `talking` | talking head, th | `talking-head` | One person speaking to camera |
| `typo` | typography, kinetic text | `typography` | Text is the main visual |
| `motion` | motion graphics, mg | `motion-graphics` | Reels built from shapes, maps, charts and cut-outs |
| `animated` | animation, animated reel | `animated-reel` | Drawn or illustrated reels with characters or scenes |
| `roblox` | roblox style, blocky, toy world | `roblox` | Blocky 3D story videos, built with skills/roblox-story-video (read its SKILL.md) |
| `voiceover` | vo, voice over, daily edit | `voice-over` | Edits cut to a recorded voice |
| `maps` | map, globe | `map` | Map and globe moves |
| `showreel` | reel, portfolio reel | `showreel` | Many short pieces joined into one fast reel |
| `story` | brand story, founder story, documentary reel | `brand-story` | Voiceover-led brand or founder story, built with skills/story-reel (read its SKILL.md) |
| `charts` | graph, data | `data-viz` | Charts and figures |

## Single references

Each reference also has its own word: `/creative-toolkit magnifier` + the brief loads just that one. The owner can rename any of these.

| Word | Reference |
|---|---|
| `red-world` | ref-001 |
| `magnifier` | ref-002 |
| `season-globe` | ref-003 |
| `map-split` | ref-004 |
| `photo-sheet` | ref-005 |
| `typed-map` | ref-006 |
| `street-zoom` | ref-007 |
| `map-spread` | ref-008 |
| `ceiling-chart` | ref-009 |
| `viral-type` | ref-010 |
| `haystack` | ref-011 |
| `grid-3d` | ref-012 |
| `letter-zoom` | ref-013 |
| `spark-reel` | ref-014 |
| `card-globe` | ref-015 |
| `book-shelf` | ref-016 |
| `three-steps` | ref-017 |
| `voice-story` | ref-018 |
| `portal-type` | ref-019 |
| `flow-text` | ref-020 |
| `dot-story` | ref-021 |
| `one-ball` | ref-022 |
| `dot-rider` | ref-023 |
| `truck-art` | ref-024 |
| `founder-story` | ref-025 |

## Effect words (ref-025)

Put any of these in a brief to ask for one move. Recipes are BS-1 to BS-16 in `MOVES.md`.

`tri-flash` `white-pop` `focus-snap` `orange-vault` `bar-before-word` `grid-grow` `centre-hole` `counting-wall` `year-slam` `streak-exit` `name-drop` `quad-boxes` `face-wall` `line-build` `triptych-fill` `glow-end-card`

## Using a shortcut

1. For a single-reference word, read only that reference. For a style word, find the entries in `docs/data/references.json` with that tag, then read each `references/<id>.md`.
2. The brief comes first. Take pacing, type, colour logic and motion from the references; do not copy any one of them.
3. If the owner also names an id or keyword (`podcast ref-012`), that reference leads and the others support it.
4. Shortcuts combine: `talking typo` means a talking head with typography-led text.
5. If no reference has the tag yet, say so and ask for one, or offer to go ahead on the brief alone. Never imply a style was loaded when it was not.

## Every time something new is added

The owner asked (2026-12-24) for this to happen automatically, without being asked again.

1. Analyse a new video with [CHECKLIST.md](CHECKLIST.md) and give it the next free id. Add it to `docs/data/references.json`, with the style's tag first in `tags`.
2. Add its own word under "Single references". Use the owner's keyword; if they gave none, choose a short one and tell them.
3. If it fits no existing style, add a style row in the first table, with a tag no other row uses.
4. Run `python3 scripts/build_lookup.py`, look at the pages, and send the owner the new `references/LOOKUP.pdf`.
5. Update `CHANGELOG.md`, push to `main`, and tell the owner the new words.

The owner can type `/creative-toolkit add podcast` + the video, an optional keyword and what they like, or just send the video. If the style is unclear, pick the closest and say which. Several videos at once each get their own id and word.

`/creative-toolkit new shortcut <word>` + what it means adds a style row; then do steps 4 and 5.
