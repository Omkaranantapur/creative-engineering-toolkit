#!/usr/bin/env python3
"""Make original sound effects modelled on the timing and pitch measured in ref-012.

No audio from any reference video is used. Needs numpy.
Run: python3 scripts/make_sfx.py
"""
import wave
from pathlib import Path
import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "references/sfx"
rng = np.random.default_rng(11)


def t(d):
    return np.arange(int(d * SR)) / SR


def env(x, decay, attack=0.002):
    s = np.arange(len(x)) / SR
    return x * np.minimum(1, s / attack) * np.exp(-s / decay)


def band(d, lo, hi):
    spec = np.fft.rfft(rng.standard_normal(int(d * SR)))
    f = np.fft.rfftfreq(int(d * SR), 1 / SR)
    spec[(f < lo) | (f > hi)] = 0
    x = np.fft.irfft(spec, int(d * SR))
    return x / np.abs(x).max()


def tone(f, d, decay):
    return env(np.sin(2 * np.pi * f * t(d)), decay)


def mix(d, parts):
    out = np.zeros(int(d * SR))
    for at, gain, x in parts:
        i = int(at * SR)
        x = x[: len(out) - i]
        out[i:i + len(x)] += gain * x
    return out


def click(centre, width=1500, d=0.03):
    return env(band(d, centre - width, centre + width), 0.006, 0.0005)


def swell(d, lo, hi, peak_at):
    s = t(d)
    shape = np.where(s < peak_at, (s / peak_at) ** 2, np.clip((d - s) / (d - peak_at), 0, 1))
    return band(d, lo, hi) * shape[: int(d * SR)]


SOUNDS = {
    "soft-tap": mix(.25, [(0, 1, tone(71, .25, .06)), (0, .2, tone(1197, .1, .015))]),
    "chord-pop": mix(.4, [(0, 1, tone(262, .4, .09)), (0, .7, tone(528, .4, .08)),
                          (0, .7, tone(663, .4, .07))]),
    "ping-ticks": mix(.45, [(a, 1, mix(.1, [(0, 1, tone(6076, .1, .018)), (0, .3, click(15000))]))
                            for a in (0, .11, .224, .334)]),
    "zip-ratchet": mix(.42, [(a, 1, click(18700, 1200)) for a in
                             (0, .04, .07, .14, .174, .209, .244, .279, .314, .349)]
                       + [(a, .5, click(1200, 700)) for a in (0, .14, .244, .349)]),
    "winder-ratchet": mix(.75, [(a, 1, mix(.05, [(0, 1, tone(9700, .05, .008)), (0, .6, click(5000, 3000))]))
                                for a in (0, .07, .14, .209, .284, .349, .419, .514, .559, .623, .698)]),
    "type-ticks": mix(.4, [(i * .035, 1, click(18500, 1500)) for i in range(9)]
                      + [(i * .07, .5, click(2500, 1500)) for i in range(5)]),
    "bike-bell": mix(1.1, [(a, g, mix(1, [(0, w, tone(f, 1, .28)) for f, w in
                                          ((3964, .6), (6828, 1), (10508, .9), (14407, .4))]))
                           for a, g in ((0, 1), (.045, .7), (.2, .8), (.245, .6))]),
    "spin-whoosh": swell(.45, 9000, 17000, .12),
    "soft-whoosh": swell(.35, 500, 8000, .2),
    "bass-hit": mix(.45, [(0, 1, tone(55, .45, .12)), (0, .5, tone(90, .2, .05)),
                          (0, .12, click(3000, 2000))]),
    "fast-pulse": mix(2.0, [(i * .102, 1 if i % 4 == 0 else .55, click(7000, 5000, .05))
                            for i in range(19)]
                      + [(i * .408, .9, tone(60, .3, .09)) for i in range(5)]),
    "end-hit": mix(1.8, [(0, 1, tone(55, .8, .25))]
                   + [(0, g, tone(f, 1.8, .55)) for f, g in
                      ((1721, .25), (3050, .3), (4194, .22), (7340, .1))]),
    "riser": mix(1.2, [(0, 1, swell(1.2, 150, 2500, 1.15))]),
    "shutter-burst": mix(1.2, [(i * .125, 1 if i % 3 == 0 else .7,
                                mix(.08, [(0, 1, click(4500, 3000)), (.022, .8, click(17500, 1200))]))
                               for i in range(9)]),
    "neg-flash": mix(.5, [(0, .8, swell(.3, 3000, 18000, .26)), (.26, 1, click(17000, 1500, .08)),
                          (.26, .9, tone(60, .24, .07))]),
    "count-up": mix(1.6, [(x, .5 + .5 * x / 1.45, mix(.06, [(0, 1, tone(2400 + 700 * x, .06, .008)),
                                                           (0, .5, click(17500, 1200))]))
                          for x in (1.45 * (.5 - np.cos(np.pi * np.linspace(0, 1, 26)) / 2) * .4
                                    + 1.45 * np.linspace(0, 1, 26) * .6)]),
    "card-stack": mix(1.1, [(a, g, mix(.12, [(0, 1, swell(.09, 1500, 9000, .06)), (.07, .8, tone(140, .05, .012))]))
                            for a, g in ((0, 1), (.21, .9), (.42, .8), (.68, .65))]),
    "glint-rise": mix(1.1, [(i * .13, .5 + .1 * i, tone(2600 * 1.16 ** i, .35, .07)) for i in range(6)]),
    "morph-chirp": mix(.9, [(0, .9, env(np.sin(2 * np.pi * (300 * t(.45) + 2400 * t(.45) ** 2)), .3, .02)),
                            (.45, 1, click(3000, 2000, .05)), (.45, .8, tone(180, .15, .04))]
                       + [(.5 + i * .05, .4, tone(f, .25, .05)) for i, f in enumerate((5200, 6400, 7800, 9300))]),
    "click-ripple": mix(.6, [(0, 1, click(3500, 2500)), (.012, .7, tone(900, .08, .015)),
                             (.05, .35, tone(1760, .5, .1)), (.09, .2, tone(2640, .45, .09))]),
    "tile-pops": mix(.9, [(a, 1, tone(f, .12, .022)) for a, f in
                          ((0, 520), (.07, 660), (.14, 780), (.23, 620), (.31, 880), (.4, 990))]),
    "notify-ding": mix(.7, [(0, .8, tone(1318, .5, .12)), (.09, 1, tone(1976, .6, .16)),
                            (.09, .25, tone(3952, .3, .06))]),
    "pixel-blips": mix(.7, [(i * .09, 1, np.sign(np.sin(2 * np.pi * f * t(.07))) * .5) for i, f in
                            enumerate((330, 440, 660, 440, 880, 1320))]),
    "scan-glitch": mix(1.0, [(a, g, click(f, 1800, .06)) for a, g, f in
                             ((0, 1, 9000), (.05, .6, 3000), (.11, .9, 14000), (.3, .5, 6000), (.34, .8, 11000))]
                       + [(.4 + i * .055, .35, tone(2100, .03, .006)) for i in range(10)]),
    "toggle-snap": mix(.25, [(0, 1, click(4200, 2500, .02)), (.075, .8, click(2200, 1500, .025)),
                             (.075, .5, tone(620, .12, .025))]),
    "ball-thock": mix(.3, [(0, 1, tone(190, .16, .03)), (0, .5, tone(430, .08, .015)), (0, .7, click(1500, 900, .025))]),
    "ball-flyby": mix(.55, [(0, 1, band(.5, 250, 2600) * np.sin(np.pi * t(.5) / .5) ** 3),
                            (.24, .6, tone(90, .25, .08))]),
    "collage-burst": mix(.8, [(i * .045, 1 - i * .07, mix(.12, [(0, 1, tone(380 + 140 * i, .09, .02)),
                                                               (0, .5, click(3000, 2000, .02))]))
                              for i in range(9)] + [(0, .8, tone(70, .3, .09))]),
    "upscale-sweep": mix(.7, [(0, .6, band(.6, 3000, 11000) * (t(.6) / .6) ** 2 * np.clip((.6 - t(.6)) * 20, 0, 1)),
                              (.55, 1, tone(1760, .14, .04))]),
    "dot-flick": mix(.3, [(0, .7, swell(.22, 1500, 9000, .16)), (.17, 1, tone(1480, .12, .02))]),
    "tick-run": mix(1.5, [(i * .188, 1 if i % 4 == 0 else .6, click(12000, 4000, .03)) for i in range(8)]),
    "mark-snap": mix(.7, [(0, .8, click(3000, 2200, .03)), (.01, 1, tone(98, .6, .16)), (.06, .3, tone(2093, .5, .12))]),
    "word-strobe": mix(1.0, [(i / 12, 1, mix(.08, [(0, 1, click(2500 + 700 * (i % 3), 1200, .02)),
                                               (0, .5, tone(330, .06, .012))])) for i in range(11)]),
}
LEVEL = {"soft-tap": .5, "chord-pop": .6, "ping-ticks": .6, "soft-whoosh": .3, "bike-bell": .35}


def write(name, x, level):
    x = x / np.abs(x).max() * level
    fade = int(.004 * SR)
    x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
    return x


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    reel = []
    for name, x in SOUNDS.items():
        x = write(name, x, LEVEL.get(name, .55))
        reel += [x, np.zeros(int(.6 * SR))]
        print(name, f"{len(x) / SR:.2f}s")
    write("all-sounds-preview", np.concatenate(reel), .6)
