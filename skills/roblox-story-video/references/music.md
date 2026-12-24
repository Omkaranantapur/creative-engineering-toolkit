# Music: what the reference does and how to use it

Method: the voice was separated from everything else with a UVR MDX-Net model, then tempo, notes, loop length, level and effects were measured on what was left. A little voice remains in that layer. "Measured" and "reading" are kept apart: a sound file shows what was done, not how many people stayed.

## Measured

| Feature | Finding |
|---|---|
| Tempo | About 109 bpm, unchanged for the whole video |
| Loop | 17.6 s, eight bars. Repeats about six and a half times |
| Notes | Mostly the notes of E major, with a C natural in every fourth bar that does not belong |
| Rhythm | Two plucked lines in eighth notes, with accents every three eighths (0.82 s) against four beats |
| Range | Almost everything between 300 and 1300 Hz. No bass line, no drums, no singing |
| Level | Steady within about 2-3 dB. About 13 dB under the voice. It does not duck when the voice speaks |
| The drop | From 84 to 92 s it falls about 9 dB. In the same stretch clear effects stop for 13 s, against one every 2.6 s elsewhere |
| Return | Back to full level by about 92.5 s, just before the reveal |
| Effects | About 38 clear ones: 9 bright chimes, long low booms, sparkles and noise bursts, on actions rather than on cuts |
| Ending | No final chord. A chime at 115.2 s, then it stops |

## Reading: why it likely holds attention

1. **It never lands.** The odd fourth bar keeps asking for a next bar, and the loop never closes, so there is no natural place to leave.
2. **Three against four.** The accents drift across the beat, so a very short loop does not feel short.
3. **It stays out of the way.** No words, no bass, no drums, steady level. The story keeps all the attention.
4. **Change comes from elsewhere.** Music is the constant; words, cuts and effects are the news. One clear effect every two or three seconds keeps marking something new.
5. **The one real change is the drop.** After 84 s of sameness, quiet is the loudest event in the video.

Supporting research (general, not about this video): sudden loss of audio draws an involuntary attention response (Washington State University thesis, 2008); effects and jingles also draw it, but the response fades with repetition (Potter and colleagues, 2015), so vary effects and do not reuse one more than about three times; music with lyrics hurts memory for words while instrumental music has little effect (PMC10162369). An EEG study found attention rose with background music in film clips but did not depend on tempo (PMC9713244), so 109 bpm is a style choice, not a magic number.

## Rules for our videos

- One loop, one tempo, start to finish. Change layers with `music`, never the song.
- Mostly `playful`. `tense` as trouble builds, `party` for a false win, `warm` for a kind moment.
- Give the failure `thin` or `none` for 7% of the video or so (8 s in a 2 min video, 3-4 s in 45 s), and leave effects out there. One tiny sound at the end of it (`crickets`, `burp`) is the joke.
- Bring the music back a moment before the reveal, with `chime` or `sparkle` on the reveal word.
- One clear effect about every 2.5 s, on an action or noun. `mix.py` prints the rate and any gap over 5 s.
- Use a different sound each time where possible. Keep `boom` for at most three moments.
- No ending chord. `mix.py` stretches the tempo slightly so the video holds a whole number of bars and the last beat meets the first when it replays. This is our addition, not something the reference does.
- Owner's own track: `--music file`. It plays under the same levels and drops.
