#!/usr/bin/env python3
"""Lay toolkit sound effects on the scene joins of an edit.json.

Usage: python3 sfx_track.py edit.json sfx.wav
"""
import json, sys, wave
from pathlib import Path
import numpy as np

SFX = Path(__file__).resolve().parents[3] / "references/sfx"
BY_JOIN = {"tri-flash": "neg-flash", "white-pop": "bass-hit", "smear": "soft-whoosh", "focus": "soft-tap"}
BY_LAYOUT = {"tiles": ("count-up", 0), "endcard": ("end-hit", .35), "name": ("mark-snap", .4), "faces": ("tick-run", 0)}


def read(name):
    w = wave.open(str(SFX / f"{name}.wav"))
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float)
    return x.reshape(-1, w.getnchannels()).mean(1), w.getframerate()


scenes = json.loads(Path(sys.argv[1]).read_text("utf-8"))["scenes"]
cues, at = [], 0.0
for s in scenes:
    if s.get("in") in BY_JOIN:
        cues.append((at, BY_JOIN[s["in"]], .7))
    if s.get("layout") in BY_LAYOUT:
        name, off = BY_LAYOUT[s["layout"]]
        cues.append((at + off, name, .8))
    at += s["dur"]
rate = read("neg-flash")[1]
out = np.zeros(int(at * rate))
for t, name, gain in cues:
    x, r = read(name)
    assert r == rate, name
    i = int(t * rate)
    x = x[: max(len(out) - i, 0)]
    out[i:i + len(x)] += x * gain
w = wave.open(sys.argv[2], "wb")
w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
w.writeframes(np.clip(out, -32000, 32000).astype(np.int16).tobytes())
print(len(cues), "cues")
