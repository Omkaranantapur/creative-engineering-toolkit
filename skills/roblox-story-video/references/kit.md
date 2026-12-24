# Kit reference

Units: a person is about 5.4 high and 4 wide with arms. +z faces the camera, +x is screen right. `ry` turns a body: 0 faces the camera, positive turns to screen right.

## Project folder
`script.txt`, `voices.json` (optional), `story.js`, `sfx/` (optional own sounds), `build/` (made by the tools).

## story.js
```js
import * as K from 'kit';
export default {
  size: [720, 1280], fps: 30, time: 'day',
  caption: { color: '#E7FD11', y: .67, size: .083, names: ['Kevin'] },  // names keep their capital when they start a sentence
  cast: { pip: { ...look } },
  shots: [ { cue, cam, stage, time, music, sfx, lead, shadow } ],
};
```
- `cue`: first words of the phrase that starts the shot. Cues are searched in order, so repeated phrases are safe. A number means seconds.
- `lead`: seconds the cut comes before the word (default .06). `delay` pushes it later.
- `stage(S)`: builds the shot once and returns `(t, p, T, level) => {}`. t = seconds in the shot, p = 0 to 1, T = video time, level = voice loudness 0 to 1 for the speaker's mouth.
- The update must depend only on those numbers. Use `S.rng()` or `K.rng(seed)` while building, never `Math.random()` or stored state, or frames will not match between runs.
- `S.word('two')` returns when that word is spoken inside the shot. `S.word('two', 1)` is its second use. Time actions to it.
- `S.add(...)` takes meshes, groups and fx. `S.cast('pip')` or `S.cast({look})` makes a character.

## Camera
`cam: { from, to, look, lookTo, fov, fovTo, ease, time, shake, roll }`. ease: linear, inout, out, in, snap (crash zoom), back.

The frame is narrow. Visible width = 1.125 x distance x tan(fov / 2):

| fov | width per unit of distance | one full body | two people | face |
|---|---|---|---|---|
| 58 | 0.62 | 8 | 13 | 4.5 |
| 70 | 0.79 | 7 | 11 | 3.5 |

Distances are to the subject, not to the origin: subtract the subject's own z. Push in 5-15% per second; use `snap` for punchlines.

## Characters
**Ready cast** (`scripts/cast.js`, picture in `assets/cast.webp`): pip mina dash zara mum dad nani gramps professor chef shopkeeper officer. Use `S.cast('pip')` with no setup. Each entry has a role, a comic rule, a voice for `voices.json`, a prop, and its usual poses and faces: stay inside the rule. A story's own `cast` entry with the same name wins; to change one detail use `{ ...K.CAST.dad.look, shirt: '#fff' }`. Animals: `import { ANIMALS } from '/kit/scripts/cast.js'`, then `K.animal(...ANIMALS.biscuit.animal)`: biscuit boss moti gerald. `node render.mjs <folder> cast` makes transparent pictures of them all.

Look: `skin shirt accent print under pants shoes sole hair hairColor brow eyes lashes freckles glasses beard mustache hat hatColor belt cape sash necklace skirt sleeve longSleeves gloves coat pocket badge tie shawl backpack shades goggles earrings bow bindi size`
- print: star, bolt, heart, stripes, jacket, overalls, apron, suit, or a number as text
- hair: none, short, spiky, swept, curly, bob, long, bun, ponytail, pigtails
- hat: tophat, straw, fedora, cap, beanie, crown, chef, helmet
- faces: happy, neutral, sad, shock, smug, angry, closed, worried
- poses: idle, talk, walk, run, carry, hold, wave, cheer, raise, point, think, shrug, shock, facepalm, sad, dig, hug, sit, fly, flail, lie, dance, sneak

`c.at(x,y,z,ry).pose('wave', T).face('happy').mouth(level)`. Keyed: `c.pose([[0,'idle'],[.6,'raise']], t)`; poses blend in .16 s. Third argument adds joint offsets, e.g. `{ rz: .3 }` (l/r arms: lx lz le, rx rz re; legs ll rl; body y tilt roll turn; head hx hy hz). `c.hold(obj,'r')`, `c.wear(obj)`, `c.blink = false`.

`crowd(S, n, (i, R) => [x, y, z, ry])` makes townsfolk; animate each with an offset pose. `animal('dog'|'cat'|'cow'|'chicken'|'pig'|'frog'|'sheep'|'horse', colour)` has `.root .at() .idle(t) .move(t)`.

## Sets and props
ground(kind), patch(kind,w,d,x,z): grass sand dirt snow paving road wood water, or a hex. house barn stall(text) grandBuilding(text) tree('round'|'pine') well fence bunting hill cloud rock car sign(text,w,h) signpost(text). `at(obj,x,y,z,ry,scale)` places things.

`item(...)`: coin bread paper crate gift key gem trophy phone shovel spoon balloon pizza egg book bag.

Anything else: build it from box ball tube cone ring group. A few well-chosen shapes in strong colours read better than detail. `pile(() => item('coin'), 1500, r, h)` makes a mountain of one thing; `scatter(n,[x0,z0,x1,z1],{colors,h})` makes grass, straw or flowers near the lens.

Times: day, sunset, night, gloomy, gold.

## Effects (`S.add(K.fx...)`)
drift, snow, burst, confetti, splash, puff, explosion (adds flash and shake), glint, rays. The ones with a start time take it first: `fx.puff(t0, [x,y,z], {size})`.

## Sound
`sfx: [['pop', .2, .8], ['splash', 'one', 1]]`: name, seconds into the shot or a spoken word, volume. Nothing is added automatically.

Names: whoosh pop tick ding chime coin cash sparkle boom thud splash boing zap gulp slide_down slide_up crunch rustle footstep burp cheer applause crickets suspense fail tada scratch meow.

`music`: playful, party, tense, warm, thin (about 10 dB down, one voice), none. Holds until changed. Read [music.md](music.md) before choosing.
