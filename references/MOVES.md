# Move library: mix these across references

Each move is one reusable piece. "In" and "Out" say what the frame must look like before and after, which is what decides whether two moves can join. Details and timings are in `ref-NNN.md`. **Built** means it has been rendered in a video of ours; the rest are untested.

## Camera and map

| ID | Move | From | Time (s) | In → Out | Built |
|---|---|---|---|---|---|
| CAM-1 | Eased zoom on a flat map | 006, 008 | 1.7-4 | wide map → country close-up, or reverse | yes |
| CAM-2 | Globe turn with push-in and drift | 003 | 0.8 | globe → same globe, new region | yes |
| CAM-3 | Globe-to-street dive with hidden swaps | 007 | 2.7 | globe → one address | no |
| CAM-4 | Satellite zoom with a hidden jump | 005 | 1.2 | wide terrain → region | no |

## Highlight and label

| ID | Move | From | Time (s) | In → Out | Built |
|---|---|---|---|---|---|
| HI-1 | One accent country on grey land | 006 | 0.7-1 | grey map → one coloured shape | yes |
| HI-2 | Countries light up in turn, second colour in patches | 008 | 2-3 | grey map → many coloured | no |
| HI-3 | Even tint over a region, surroundings dim | 005 | 0.6 | terrain → marked region | no |
| LB-1 | Bar opens into a name tag, closes back | 005 | 0.2 | any → labelled point | no |
| LB-2 | Name typed inside the shape | 006 | 1 | shape → named shape | no |
| LB-3 | Typed caption, orange leading edge | 007 | 1 | any → titled frame | no |
| LB-4 | Vertical word roll in a clipped window | 003 | 0.25 | old word → new word | no |
| LB-5 | Letters snap in from tall strokes | 001 | 0.7 | empty → title | no |
| LB-6 | Hand-drawn arrow draws from a label | 009, 002 | 0.6 | label → pointed object | no |
| LB-7 | Word pop: appears high, drops to the line | 010 | 4 frames a word | empty → sentence | no |
| LB-8 | Scramble decode | 010 | 0.2 | empty or line → line | no |
| LB-9 | Size punch in instant steps | 010 | 0.6 | small word → full-frame word | no |
| LB-10 | Headline words arrive pale then solid, then shrink to a side cell | 012 | 0.7 | empty cell → side label | no |
| LB-11 | Text echo stack types, then collapses to one line | 014 | 1.6 | empty → one line | no |
| LB-12 | Hand-drawn circle and underline on words | 014 | 0.5 | a line of text → emphasis | no |

## Transitions

| ID | Move | From | Time (s) | Carries across | Built |
|---|---|---|---|---|---|
| TR-1 | Magnifier with fisheye grows into the next scene | 002 | 0.8-1.2 | nothing needed: the lens shows the next scene | yes |
| TR-2 | Line turns into stairs and splits open | 001 | 0.1 | one diagonal line | no |
| TR-3 | World rotates, fields swap | 001 | 0.35 | a centre pivot | yes |
| TR-4 | Map pushes left, sheet slides in from the right | 005 | 0.6 | direction of movement | no |
| TR-5 | Screen switches on into a rounded card | 006 | 0.3 | none: a deliberate break | no |
| TR-6 | Whole scene pushes down over a fixed grid | 009 | 0.45 | the background grid | no |
| TR-7 | Colour wave changes the data set | 008 | 2.5 | the map itself | no |
| TR-8 | A shape reshapes into the next object | built 2026-12-24 (not from a reference) | 0.7 | one shape | yes |
| TR-9 | Full-colour flash with a card that steps larger | 010 | 0.2 | a sound hit | no |
| TR-10 | Match cut: one thing stays locked, pictures swap | 010 | 2 frames each | the locked word or frame | no |
| TR-11 | Pictures shrink to a point, colour square grows into a cell | 012 | 0.6 | picture stack → solid cell | no |
| TR-12 | Page slide or push keeping the grid | 012 | 0.25 | grid → grid | no |
| TR-13 | A mark or letter grows into a picture and fills the frame | 013 | 1.6 | word lockup → full-frame footage | no |
| TR-14 | Full frame shrinks back between the words | 013 | 0.3 | footage → word lockup | no |
| TR-15 | A small arrow grows and flies across, next word types behind it | 014 | 0.5 | line → big word | no |
| TR-16 | Vertical push between sections | 014 | 0.3 | cards → lens | no |
| GR-5 | Curved card fan, rotating on an arc | 014 | 0.4 in | empty → carousel | no |
| GR-6 | Vertical image column, cards leave sideways one by one | 014 | 0.5 out | card → column → line | no |
| TR-17 | Card ball collapses into light, one-frame switch to a gradient orb | 015 | 0.3 | card globe → end screen | no |
| GR-7 | Camera flies through a cloud of cards | 015 | 1.5 | black → card cloud | no |
| GR-8 | Cloud gathers into a turning globe | 015 | 0.6 | card cloud → sphere | no |
| GR-10 | Icon rises on a pedestal with ripple pulses | 017 | 1.0 | empty stage → hero icon | no |
| GR-9 | Spine turns to cover, row slides so it stays centred | 016 | 0.45 | spine row → focused item | no |
| TR-18 | Lines from list rows meet at one icon that spins | 017 | 1.1 | list → single channel | no |

| TR-19 | Negative flash: inverted frames, near black, new shot | 018 | 0.15 | any shot → any shot | no |
| TR-20 | Tilted screen capture zooms until its video fills the frame | 018 | 2 | page → footage | no |
| TX-1 | Word-by-word caption that sharpens from blur, on the voice | 018 | 0.2 per word | any | no |
| DA-8 | Number counts up over footage, label tucks under | 018 | 1.5 | shot → figure | no |
| GR-11 | 3x3 footage wall, centre cell holds the words | 018 | 1 | words → wall → shot | no |

| TR-21 | Dive into the light at a tunnel's end, next scene grows inside | 019 | 0.4 | 3D tunnel → room | no |
| TR-22 | Text rows fill with picture from the centre out | 019 | 0.7 | huge type → full picture | no |
| TR-23 | Screen-high letters race past as a wipe | 019 | 0.35 | picture → blank paper | no |
| TX-2 | Type, delete, and feed picture tiles into the next word | 019 | 1 | scattered words → one word | no |
| GR-12 | Cards stack above and below a growing headline | 019 | 1.2 | blank → headline with cards | no |
| LO-1 | Mascot eye stretches into the first letter of the logo | 019 | 0.7 | character → logo | no |

| TR-24 | Soft colour tide rises and covers the screen | 020 | 0.2 | light → colour | no |
| TR-25 | Button shrinks to a dot and takes the scene to white | 020 | 0.5 | UI → headline | no |
| TR-26 | Pill morphs into a list of rows | 020 | 0.4 | input → results | no |
| TR-27 | Dashed path draws and the camera follows it to the next card | 020 | 1 | card → card | no |
| TX-3 | Flow text: word float-in, blur swap, morph to the next line | 020 | 0.2-0.4 | any | no |
| GR-13 | App tiles pop in a ring round a headline, big blurred ones in front | 020 | 0.5 | headline → ring | no |

| CAM-4 | Pin stays centred while the map style cuts under it | 021 | 0.3 each | map → card | no |
| TR-28 | Pixel dot fills frame, flashes, returns as a new world | 021 | 1 | photo → dot → scene | no |
| TR-29 | Dot grid turns to mosaic, then sharpens into a photo | 021 | 0.2 | pattern → photo | no |
| TR-30 | UI card holds while the world behind it swaps | 021 | 0.4 | scene → scene | no |
| TR-31 | Black ticker rows fill the frame, then peel off | 021 | 0.6 | icons → person | no |
| TX-4 | Giant type crash, then next word rebuilds from squashed letters | 021 | 0.45 | word → word | no |

| CAM-5 | Camera slides across one black canvas of tilted cards, led by an object | 022 | 0.4 | card → card | no |
| TR-32 | Object flies at the lens, fills the frame, lands in a new scene | 022 | 0.25 | scene → scene | no |
| TR-33 | Head slices into discs, lid lifts, props burst out | 022 | 1.3 | portrait → collage | no |
| GR-14 | Variants swap every 3 frames with single negative frames | 022 | any | any footage | no |
| GR-15 | Lime scan line upgrades a print from draft to sharp | 022 | 0.5 | draft → final | no |

| TR-30 | Small dot travels to the next scene's focal point, stretching with speed | 023 | 0.4 | any → any | no |
| TR-31 | Invert strobe: colours swap on 2-5 frame beats | 023 | 0.2-0.8 | title → title | no |
| TR-32 | Caret swells into a block and takes the screen | 023 | 0.15 | typed word → colour scene | no |
| TR-33 | Dive into one tile of a board until it is the next scene | 023 | 0.5 | mosaic → detail | no |
| TR-34 | Window grows between two letters and pushes them off | 023 | 0.4 | letter pair → photo | no |
| TX-5 | Fixed word, the word beside it flips | 023 | 0.3 each | line → line | no |
| TX-6 | One digit added per beat, type shrinking to fit | 023 | 0.2 each | blank → year or number | no |
| GR-16 | Rounded chip slams down from oversize | 023 | 0.35 | colour → chip | no |

## Data and layout

| ID | Move | From | Time (s) | In → Out | Built |
|---|---|---|---|---|---|
| DA-1 | Map splits into a grid | 004 | 0.8 | map → unit tiles | yes |
| DA-2 | Units become donuts, then people | 004 | 1-1.5 | tiles → counted units | no |
| DA-3 | Number typed inside a drawn circle | 008 | 0.6 | empty → figure | no |
| DA-4 | Old figure shrinks inside a new circle | 008 | 0.8 | one figure → comparison | no |
| DA-5 | Area wipes up to a limit line | 009 | 3.5 | axes → data at limit | no |
| DA-6 | Stepped limit line over growing data | 009 | 5 | small chart → scaled chart | no |
| DA-7 | Photos stack on a paper sheet | 005 | 1 frame each | sheet → collage | no |

## Grid and 3D

| ID | Move | From | Time (s) | In → Out | Built |
|---|---|---|---|---|---|
| GR-1 | Dashed grid slides, carrying text and pictures | 012 | 0.3 | any layout → new layout | no |
| GR-2 | Carousel opens from behind one card | 012 | 0.4 | single card → row | no |
| GR-3 | Row fans into a diagonal and sweeps out | 012 | 0.8 | row → empty grid | no |
| GR-4 | 3D object pops past its cell, settles, turns | 012 | 0.6 | colour cell → product | no |

## Sound

Reusable effects are in `sfx/` (see `sfx/README.md`).

Give each cut or text change one hit, within 0.1 s. Use clicks for fast swaps, an impact for a size punch, a riser before a big cut. Cue times are in `ref-010.md`.

## Blocky 3D story

| ID | Move | From | Time (s) | In → Out | Built |
|---|---|---|---|---|---|
| ST-1 | Pull back from a person to reveal the giant object | 011 | 2-3.5 | person → whole world | yes |
| ST-2 | Hard cut on the phrase, action on the noun | 011 | 0.8-2.5 | any → any | yes |
| ST-3 | Slow push-in, 5-15% a second | 011 | whole shot | wide → tighter | yes |
| ST-4 | One-word caption pop with overshoot | 011 | 0.3 | word → next word | yes |
| ST-5 | Locked camera, day flickers, pile shrinks | 011 | 4 | big → small | no |
| ST-6 | Music and motion stop at the failure | 011 | 1-2 | busy → silent | yes |

## Truck-art poster (12 fps)

| ID | Move | From | Time (s) | In → Out | Built |
|---|---|---|---|---|---|
| TA-1 | Counter-scrolling ornament borders | 024 | whole shot | any → framed stage | no |
| TA-2 | Speed-smear drive-in with colour strobe | 024 | 0.6 | empty stage → subject held | no |
| TA-3 | Headlight flicker and idle creep on a hold | 024 | 1-3 | held subject → same | no |
| TA-4 | Zoom-blur punch, crash zoom-out from a sign | 024 | 0.4 | wide → detail → scene | no |
| TA-5 | Hard cut to blur, rack into focus | 024 | 0.5 | any → first-person shot | no |
| TA-6 | Beat colour strobe on a locked layout | 024 | 1 | one palette → several → one | no |
| TA-7 | Same word, new script every frame | 024 | 0.9 | one word → title | no |
| TA-8 | Glow title slam, scene dims | 024 | 0.1 in | busy scene → title | no |
| TA-9 | Whip-up exit into a new set | 024 | 0.25 | title → character stage | no |
| TA-10 | Word behind subject with downward echo stack | 024 | 1-1.4 | stage with character → same, new word | no |
| TA-11 | Palette-swap cut, layout stays | 024 | 0.1 | card → card | no |
| TA-12 | White flash, then one list line per frame | 024 | 0.7 | card → lineup | no |

## Brand-story reel (24 fps, voiceover, ref-025)

Built in `skills/story-reel` (tested with placeholders only) except BS-6, BS-7 and BS-10, which are partial: use `quad`/`tri` stagger and `smear`.

| Move | Needs on screen | What happens | Leaves on screen |
|---|---|---|---|
| BS-1 tri-flash | any shot | negative left 2/3, white right 2/3, blur, sharp (4 frames) | new shot sharp |
| BS-2 white-pop to black | any shot | one frame of cool white panel | black with one word |
| BS-3 focus-snap | hard cut point | blur 14 px, 6 px, sharp | sharp shot |
| BS-4 orange vault | photos ready | card centre, shuffle every 5 frames, type around it | card on orange |
| BS-5 bar-before-word | a word slot | white bar 1-2 frames, then the word | word in place |
| BS-6 grid grow | live shot | cells pop in, newest one negative for a frame | full collage |
| BS-7 centre hole | collage | middle cell to black, captions inside | caption box |
| BS-8 counting wall | card or shot | thumbnail wall scrolls with blur, number counts, unit drops | number and unit |
| BS-9 year slam | black | bold year slides in with sideways blur, 12 frames | year centred |
| BS-10 streak exit | shot on black | picture smears off sideways | black, caption stays |
| BS-11 name drop | split screen | lead words, big name, arrow draws | name and arrow |
| BS-12 quad boxes | phrase start | 2x2 footage, label caption at the cross | four live cells |
| BS-13 face wall | black | grid jumps 2x2, 6x4, 14x10 | wall of faces |
| BS-14 line-build | black | words fade and settle left to right | full sentence |
| BS-15 triptych fill | black | columns arrive one by one as negatives | three speakers |
| BS-16 glow end card | black | word, big quoted keyword, follow-up line | held call to action |

## Joining rules

1. **Carry one thing across** every join: a shape, a line, a colour, a direction or a lens. If nothing carries, use TR-1.
2. **Overlap by 0.2-0.3 s.** The next move starts before the last one settles.
3. **Match direction and speed** at the join: leave fast, arrive fast, then ease out.
4. **One big move at a time.** Labels and details animate in the holds.
5. **One palette per video**: background, neutral, text and one accent. Recolour borrowed moves to fit.
6. **One motion style per video**: either smooth, or stepped (2-3 frame holds). Default to smooth when the owner asks for no jitter.
7. **Two type families at most.**
8. **Leave reading time**: about 0.3 s a word on screen. Say so if the script will not fit the length.
9. **At most two show transitions** (TR-1, TR-3, TR-8) in a short video.

## Pairs that join well (untested unless both are marked built)

- CAM-1 → HI-1 → TR-8: map to diagram (used in the India and China video).
- Diagram → TR-1 → headline (used in the India and China video).
- CAM-3 → LB-1 → TR-4 → DA-7: place, name, then photos.
- HI-2 → DA-3 → DA-4: spread, then the numbers.
- HI-1 → DA-1 → DA-2: country to the people in it.
