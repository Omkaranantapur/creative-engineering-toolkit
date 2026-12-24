#!/usr/bin/env python3
"""mix.py <project> [--music file] [--out name.mp4]: voice + original music bed + sound effects, then join to the picture.
Reads build/plan.json (from render.mjs). Shot fields used: sfx:[[name, seconds or spoken word, volume]], music:'playful'|'tense'|'warm'|'party'|'thin'|'none'.
A music value holds until another shot changes it. <project>/sfx/<name>.wav replaces a built-in sound."""
import argparse, json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
a = argparse.ArgumentParser(); a.add_argument("project"); a.add_argument("--music"); a.add_argument("--out", default="final.mp4"); a.add_argument("--music-db", type=float, default=-13); a = a.parse_args()
P = Path(a.project); B = P/"build"; SR = 44100; plan = json.loads((B/"plan.json").read_text()); D = plan["dur"]; N = int(D*SR); R = np.random.default_rng(1)
def load(f):
    r = subprocess.run(["ffmpeg","-v","error","-i",str(f),"-f","f32le","-ac","1","-ar",str(SR),"-"], capture_output=True, check=True).stdout; return np.frombuffer(r, np.float32).copy()
T = lambda d: np.arange(int(d*SR))/SR
def lp(x, f): # one-pole pairs via FFT
    F = np.fft.rfft(x, len(x)*2); q = np.fft.rfftfreq(len(x)*2, 1/SR); return np.fft.irfft(F/(1+(q/f)**4)**.5)[:len(x)]
def hp(x, f): return x-lp(x, f)
nz = lambda d: R.standard_normal(int(d*SR)); sw = lambda f0, f1, d: np.sin(2*np.pi*np.cumsum(np.geomspace(f0, f1, int(d*SR)))/SR); ex = lambda d, k: np.exp(-T(d)*k)
def bell(f, d=1.2, k=5): t = T(d); return sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*k*(1+i*.7))*g for i, (m, g) in enumerate(((1, 1), (2.76, .4), (5.4, .2))))
def seq(*p):
    n = max(int(t*SR)+len(x) for t, x in p); o = np.zeros(n)
    for t, x in p: o[int(t*SR):int(t*SR)+len(x)] += x
    return o
S = {
 "whoosh": lambda: lp(hp(nz(.32), 500), 3200)*np.sin(np.pi*T(.32)/.32)**2*.9, "pop": lambda: sw(320, 900, .09)*ex(.09, 25), "tick": lambda: hp(nz(.03), 3000)*ex(.03, 150),
 "ding": lambda: bell(1318)*.6, "coin": lambda: seq((0, bell(1976, .5, 12)*.5), (.07, bell(2637, .9, 7)*.6)), "sparkle": lambda: seq(*[(i*.055, bell(f, .6, 9)*.35) for i, f in enumerate((1568, 1976, 2349, 3136, 3951))]),
 "boom": lambda: (sw(110, 32, 1.3)*ex(1.3, 3.2)*1.3+lp(nz(1.3), 700)*ex(1.3, 4.5)*1.6), "thud": lambda: sw(140, 45, .25)*ex(.25, 14)*1.2+lp(nz(.25), 500)*ex(.25, 25), "splash": lambda: lp(hp(nz(.8), 400), 5000)*ex(.8, 6)*(1-np.exp(-T(.8)*80))+seq((.1, sw(300, 700, .1)*ex(.1, 20)*.5), (.25, sw(400, 900, .1)*ex(.1, 20)*.4), (.0, np.zeros(int(.8*SR))))[:int(.8*SR)],
 "boing": lambda: np.sin(2*np.pi*np.cumsum(180+120*np.sin(2*np.pi*11*T(.6))*ex(.6, 5)+90*T(.6))/SR)*ex(.6, 5), "slide_down": lambda: sw(1100, 220, .55)*.5*np.minimum(1, (.55-T(.55))*12), "slide_up": lambda: sw(260, 1200, .4)*.5*np.minimum(1, (.4-T(.4))*12),
 "crunch": lambda: hp(nz(.22), 1200)*(R.random(int(.22*SR)) > .55)*ex(.22, 11)*.7, "rustle": lambda: hp(nz(.4), 2500)*np.abs(np.sin(2*np.pi*9*T(.4)))*np.sin(np.pi*T(.4)/.4)*.4, "footstep": lambda: lp(nz(.09), 900)*ex(.09, 45)*1.3,
 "burp": lambda: lp(np.sign(np.sin(2*np.pi*np.cumsum(95-25*T(.55)+9*np.sin(2*np.pi*23*T(.55)))/SR))+.3*nz(.55), 650)*np.sin(np.pi*T(.55)/.55)**.6*.7, "cheer": lambda: lp(hp(nz(1.8), 500), 2600)*np.sin(np.pi*T(1.8)/1.8)*(.8+.2*np.sin(2*np.pi*6*T(1.8)))*.7,
 "suspense": lambda: seq((0, sw(98, 92, 1.6)*np.sin(np.pi*T(1.6)/1.6)*.6), (0, sw(147, 139, 1.6)*np.sin(np.pi*T(1.6)/1.6)*.35)), "fail": lambda: seq(*[(i*.2, lp(np.sign(np.sin(2*np.pi*f*T(.24 if i < 3 else .7))), 900)*np.minimum(1, T(.24 if i < 3 else .7)*60)*ex(.24 if i < 3 else .7, 3)*.4) for i, f in enumerate((311, 294, 277, 262))]),
 "tada": lambda: seq(*[(t, lp(np.sign(np.sin(2*np.pi*f*T(d)))+np.sign(np.sin(2*np.pi*f*1.004*T(d))), 2600)*ex(d, 2.5)*.2) for t, d in ((0, .16), (.18, 1.2)) for f in (523, 659, 784)]), "scratch": lambda: hp(lp(nz(.3), 4200), 700)*np.abs(np.sin(2*np.pi*4.5*T(.3)))*1.0, "crickets": lambda: seq(*[(k*.42+i*.045, np.sin(2*np.pi*4700*T(.03))*np.sin(np.pi*T(.03)/.03)*.5) for k in range(3) for i in range(4)]), "applause": lambda: hp(lp(sum(np.pad(nz(.03)*ex(.03, 120), (int(q*SR), int(2*SR)-int(q*SR)-int(.03*SR))) for q in R.random(90)*1.8), 6000), 700)*np.sin(np.pi*np.minimum(1, T(2)[:2*SR]/2))**.5,
 "cash": lambda: seq((0, hp(nz(.05), 2500)*ex(.05, 60)*.6), (.07, bell(2093, 1, 7)*.6), (.07, bell(2637, 1, 7)*.4)), "chime": lambda: bell(1568, 1.4, 3.2)*.6, "zap": lambda: np.sign(sw(1800, 140, .22))*ex(.22, 12)*.4, "gulp": lambda: seq((0, sw(240, 130, .1)*ex(.1, 12)), (.12, sw(160, 330, .09)*ex(.09, 14))),
 "meow": lambda: lp(sw(520, 820, .25)+.4*sw(1040, 1640, .25), 2500)*np.sin(np.pi*T(.25)/.25)*.5,
}
# ---------- music: one hypnotic loop for the whole video ----------
# Rules taken from the measured reference: plucked notes only, about 109 bpm, short loop that never resolves, a three-note
# pattern over four beats, nothing below 280 Hz, constant level with no ducking, and one real drop at the failure.
# The notes are original. Moods change the layers, never the clock or the harmony, so a mood change never sounds like an edit.
CHORDS = [(62, 66, 69), (61, 66, 69), (62, 67, 71), (62, 67, 70), (62, 66, 69), (62, 66, 71), (64, 67, 71), (62, 65, 70)]  # D, F#m, G, Gm, D, Bm, Em, Bb: ends one step short of home
def clock(d): # nearest whole number of bars, so the last beat runs straight into the first when the video replays
    n = max(1, round(d*108.9/240)); return n, 240*n/d
def note(m, d, g, soft=False):
    f = 440*2**((m-69)/12); t = T(d); k = 5.5 if soft else 7.5
    return g*(np.sin(2*np.pi*f*t)+(.1 if soft else .28)*np.sin(4*np.pi*f*t)*np.exp(-t*10)+(0 if soft else .12)*np.sin(2*np.pi*3.93*f*t)*np.exp(-t*30))*np.exp(-t*k)*np.minimum(1, t*(120 if soft else 500))
def bed(mood, D_): # full-length circular layer for one mood
    n, bpm = clock(D_); e = 30/bpm; L = int(D_*SR); o = np.zeros(L); r = np.random.default_rng(7); cache = {}
    def put(i, x, g=1, late=0):
        k = int((i*e+late)*SR) % L; m = min(len(x), L-k); o[k:k+m] += x[:m]*g
        if len(x) > m: o[:len(x)-m] += x[m:]*g  # tail wraps round to the start
    for i in range(n*8):
        c = CHORDS[(i//8) % 8]; q = i % 8; h = .004*r.random(); v = .9+.2*r.random(); low = c[i % 3]; high = c[(i//3) % 3]+12
        if mood in ("playful", "party"):
            put(i, note(low, .7, 1), .62*v*(1.15 if i % 3 == 0 else .9), h)
            if i % 3 != 1: put(i, note(high, .8, 1), .55*v, h+.006)
            if mood == "party":
                if i % 2 == 0: put(i, note(c[(i//2) % 3]+24, .4, 1), .2*v, h)
                if q in (2, 6): put(i, hp(nz(.05), 5000)*ex(.05, 70), .12)
                if q in (0, 5): put(i, note(c[0]-12, .5, 1), .4)
        elif mood == "tense":
            put(i, note(low, .3, 1), .6*v*(1.3 if i % 3 == 0 else .7), h)
            if q == 0: put(i, note(c[2], 2.4, 1, True), .5)
        elif mood == "warm":
            if i % 2 == 0: put(i, note(c[(i//2) % 3], 1.2, 1, True), .8*v, h)
            if q in (0, 3, 6): put(i, note(high, 1.3, 1, True), .5*v, h)
        elif mood == "thin":
            if i % 3 == 0: put(i, note(high-12, 1.2, 1, True), .8*v, h)
    return o
LEVEL = {"playful": 0, "party": 1, "tense": -1, "warm": -1.5, "thin": -10, "none": None}
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4]**2)) if np.any(np.abs(x) > 1e-4) else 1.
fit = lambda x: np.pad(x, (0, max(0, N-len(x))))[:N]
v = fit(load(B/"voice.wav")); v = hp(v, 90); v *= .16/rms(v); m = np.zeros(N); mood, seg = "playful", []
for s in plan["shots"]:
    mood = s.get("music") or mood
    if seg and seg[-1][0] == mood: seg[-1][2] = s["end"]
    else: seg.append([mood, s["start"], s["end"]])
src = fit(np.tile(load(a.music), 20)[:N]) if a.music else None
bad = [md for md, *_ in seg if md not in LEVEL]
if bad: sys.exit(f"Unknown music {bad}. Use: {', '.join(LEVEL)}")
beds, act = {}, v[np.abs(v) > 1e-3]
for md, t0, t1 in seg: # every mood reads from the same position of the same loop
    if LEVEL[md] is None: continue
    if md not in beds: x = src if src is not None else fit(bed(md, D)); beds[md] = x/rms(x)
    k, j = int(t0*SR), min(N, int(t1*SR)); w = np.ones(j-k); c = min((j-k)//2, int(.05*SR))
    if k > 0: w[:c] = np.linspace(0, 1, c)
    if j < N-10: w[-c:] = np.linspace(1, 0, c)
    m[k:j] += beds[md][k:j]*w*10**(LEVEL[md]/20)
m *= rms(v)*10**(a.music_db/20); f = np.zeros(N); miss = set(); hits = []
for i, s in enumerate(plan["shots"]):
    L = list(s["sfx"])
    for name, t, g in L:
        own = P/"sfx"/f"{name}.wav"
        if own.exists(): x = load(own)
        elif name in S: x = S[name]()
        else: miss.add(name); continue
        hits.append(s["start"]+t); x = np.nan_to_num(x)/max(1e-3, np.abs(x).max())*.3*g; k = max(0, int((s["start"]+t-(.12 if name == "whoosh" else 0))*SR)); x = x[:max(0, N-k)]; f[k:k+len(x)] += x
if miss: sys.exit(f"Unknown sounds {sorted(miss)}. Built in: {', '.join(sorted(S))}. Or add <project>/sfx/<name>.wav")
quiet = [(t0, t1) for md, t0, t1 in seg if md in ("thin", "none")]; hits.sort(); g = np.diff([0]+hits+[D])
print(f"music {clock(D)[1]:.1f} bpm, {clock(D)[0]} whole bars; {len(hits)} effects, one every {D/max(1,len(hits)):.1f} s")
for x0, x1 in zip([0]+hits, hits+[D]):
    if x1-x0 > 5 and not any(q0 < x1 and q1 > x0 for q0, q1 in quiet): print(f"  note: no effect from {x0:.1f} to {x1:.1f} s")
if len(hits) and D/len(hits) < 1.4: print('  note: effects are crowded; the reference has one every 2.6 s, so keep only those that mark an action')
if not quiet and D > 25: print("  note: the music never drops. Give the failure shot music:'thin' or 'none'")
y = v+m+f; d = int(.012*SR); st = np.stack([y, v+f+np.concatenate([np.zeros(d), m[:-d]])], 1); st = np.tanh(st*1.1)/1.1; sf.write(B/"mix.wav", st, SR)
r = subprocess.run(["ffmpeg","-hide_banner","-i",str(B/"mix.wav"),"-af","loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json","-f","null","-"], capture_output=True, text=True).stderr; j = json.loads(r[r.rindex("{"):])
af = f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},aresample={SR}"
out = P/a.out; subprocess.run(["ffmpeg","-v","error","-y","-i",str(B/"picture.mp4"),"-i",str(B/"mix.wav"),"-map","0:v","-map","1:a","-c:v","copy","-af",af,"-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",str(out)], check=True); print(out)
