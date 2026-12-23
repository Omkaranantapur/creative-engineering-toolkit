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
| `maps` | map, globe | `map` | Map and globe moves |
| `charts` | graph, data | `data-viz` | Charts and figures |

## Using a shortcut

1. Find the entries in `docs/data/references.json` with that tag, then read each `references/<id>.md`.
2. The brief comes first. Take pacing, type, colour logic and motion from the references; do not copy any one of them.
3. If the owner also names an id or keyword (`podcast ref-012`), that reference leads and the others support it.
4. Shortcuts combine: `talking typo` means a talking head with typography-led text.
5. If no reference has the tag yet, say so and ask for one, or offer to go ahead on the brief alone. Never imply a style was loaded when it was not.

## Adding a reference

`/creative-toolkit add podcast` + the video, an optional keyword, and what the owner likes about it.

1. Analyse it with [CHECKLIST.md](CHECKLIST.md) and give it the next free id.
2. Put the shortcut's tag first in `tags`, then the owner's keyword (lowercase, hyphenated), then descriptive tags.
3. Several videos sent under one shortcut all get that tag, and each gets its own id.

## Adding a shortcut

`/creative-toolkit new shortcut <word>` + what it means. Add a row above with a tag no other row uses.
