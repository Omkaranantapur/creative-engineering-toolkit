# Reference analysis checklist

The owner asked (2026-12-24) that every reference video be analysed against all nine points. Give each its own line in a "Nine-point breakdown" section; write "none" where the clip has nothing, never skip.

1. **Colours used**: hex values measured from frames, and the job of each.
2. **Background colour**: hex, texture, gradient or vignette.
3. **Animation**: what each element does.
4. **Motion**: speed, easing, frame stepping, camera moves.
5. **Transition**: how one scene becomes the next, with timing.
6. **Font used**: compare rendered candidate fonts against a crop; name the closest free font and confidence. It is a resemblance, not an identification.
7. **Text effects**: grain, halftone, blur, distortion, colour fringe, shadow.
8. **Text animation**: how text enters, changes and leaves; inspect consecutive frames.
9. **Creative movement**: the one or two ideas that make the clip distinctive.

State what was measured and what is estimated. Analyse sound only as far as it can actually be checked.

## Method for every video

Every reference gets the same depth as ref-005:

- Check size, frame rate, length and audio level.
- Look over the whole clip, then step frame by frame through each change.
- Measure movement, timing and colours from the frames.
- Answer every point the owner names with the video, under "Owner likes".
- Write a timeline table and a rebuild recipe.
- Save it as `references/ref-NNN.md`, add it to `docs/data/references.json` and `CHANGELOG.md`, and push to `main`.
- Add each new animation or transition to `references/MOVES.md`, with what must be on screen before and after.

## Sound effects

For every reference, list each sound cue with its time. Add new kinds of effect to `scripts/make_sfx.py` as original sounds, and list them in `sfx/README.md`. Never store the video's own audio.
