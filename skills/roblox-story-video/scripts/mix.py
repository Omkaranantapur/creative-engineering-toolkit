#!/usr/bin/env python3
"""mix.py <project> [--music file] [--out name.mp4]: voice + original music bed + sound effects, then join to the picture.
Reads build/plan.json (from render.mjs). Shot fields used: sfx:[[name, seconds or spoken word, volume]], music:'playful'|'tense'|'warm'|'party'|'none'.
A music value holds until another shot changes it. <project>/sfx/<name>.wav replaces a built-in sound."""
import argparse, json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
a = argparse.ArgumentParser(); a.add_argument("project"); a.add_argument("--music"); a.add_argument("--out", default="final.mp4"); a.add_argument("--music-db", type=float, default=-19); a = a.parse_args()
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
 "tada": lambda: seq(*[(t, lp(np.sign(np.sin(2*np.pi*f*T(d)))+np.sign(np.sin(2*np.pi*f*1.004*T(d))), 2600)*ex(d, 2.5)*.2) for t, d in ((0, .16), (.18, 1.2)) for f in (523, 659, 784)]), "scratch": lambda: hp(lp(nz(.3), 4200), 700)*np.abs(np.sin(2*np.pi*4.5*T(.3)))*1.0, "meow": lambda: lp(sw(520, 820, .25)+.4*sw(1040, 1640, .25), 2500)*np.sin(np.pi*T(.25)/.25)*.5,
}
def pluck(f, d=.5, g=1.): t = T(d); return g*(np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*9)+.2*np.sin(8*np.pi*f*t)*np.exp(-t*22))*np.exp(-t*8.5)*np.minimum(1, t*400)
def bed(mood, d):  # small original bed, rebuilt each time
    M = {"playful": (112, [(0, 4, 7), (9, 12, 16), (5, 9, 12), (7, 11, 14)], [0, 9, 5, 7]), "party": (126, [(0, 4, 7), (5, 9, 12), (7, 11, 14), (0, 4, 7)], [0, 5, 7, 0]), "tense": (92, [(0, 3, 7), (0, 3, 8), (0, 3, 7), (-1, 2, 7)], [0, -4, 0, -1]), "warm": (84, [(0, 4, 7), (-3, 4, 9), (5, 9, 12), (2, 5, 11)], [0, -3, 5, -5])}[mood]
    bpm, ch, ba = M; q = 30/bpm; o = np.zeros(int((d+2)*SR)); hz = lambda s: 261.63*2**(s/12); i = 0; r = np.random.default_rng(7)
    def put(t, x, g=1):
        k = int(t*SR)
        if k < len(o): x = x[:len(o)-k]; o[k:k+len(x)] += x*g
    while i*q < d:
        c = ch[i//8 % 4]; e = i % 8
        if mood != "tense":
            if e in (0, 3, 4, 6): put(i*q, pluck(hz(c[(e+i//8) % 3]+12), .5), .34)
            if e in (2, 6) or (mood == "party" and e % 2): put(i*q, sum(pluck(hz(s), .22) for s in c), .15)
            if e % 4 == 0: put(i*q, pluck(hz(ba[i//8 % 4]-24+(7 if e == 4 else 0)), .7), .55)
            if mood != "warm" and e % 4 == 2: put(i*q, hp(nz(.05), 4500)*ex(.05, 80), .07)
            if mood == "party" and e % 2 == 0: put(i*q, sw(120, 45, .16)*ex(.16, 18), .5)
        else:
            if e in (0, 1, 4, 5): put(i*q, pluck(hz(c[e % 3]-12), .35), .32)
            if e == 0: put(i*q, sw(65, 55, 1.2)*np.sin(np.pi*T(1.2)/1.2), .4)
        i += 1
    o = o[:int(d*SR)]; f = min(len(o)//2, int(.06*SR)); o[:f] *= np.linspace(0, 1, f); o[-f:] *= np.linspace(1, 0, f); return o
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4]**2)) if np.any(np.abs(x) > 1e-4) else 1.
fit = lambda x: np.pad(x, (0, max(0, N-len(x))))[:N]
v = fit(load(B/"voice.wav")); v = hp(v, 90); v *= .16/rms(v); m = np.zeros(N); mood, seg = "playful", []
for s in plan["shots"]:
    mood = s.get("music") or mood
    if seg and seg[-1][0] == mood: seg[-1][2] = s["end"]
    else: seg.append([mood, s["start"], s["end"]])
src = fit(np.tile(load(a.music), 20)[:N]) if a.music else None
for md, t0, t1 in seg:
    if md == "none": continue
    k = int(t0*SR); x = (src[k:int(t1*SR)] if src is not None else bed(md, t1-t0)); x = x[:N-k]; m[k:k+len(x)] += x*(1/max(rms(x), 1e-3) if src is None else 1/rms(src))
e = np.sqrt(np.convolve(v**2, np.ones(4096)/4096, "same")); duck = 1-.45*np.clip(e/.12, 0, 1); m *= .16*10**(a.music_db/20)*duck*2.2; f = np.zeros(N); miss = set()
for i, s in enumerate(plan["shots"]):
    L = list(s["sfx"]);
    if i and s.get("cut") is not False and not any(q[1] < .1 for q in L) and i % 3 == 0: L.append(["whoosh", 0, .3])
    for name, t, g in L:
        own = P/"sfx"/f"{name}.wav"
        if own.exists(): x = load(own)
        elif name in S: x = S[name]()
        else: miss.add(name); continue
        x = np.nan_to_num(x)/max(1e-3, np.abs(x).max())*.3*g; k = max(0, int((s["start"]+t-(.12 if name == "whoosh" else 0))*SR)); x = x[:max(0, N-k)]; f[k:k+len(x)] += x
if miss: sys.exit(f"Unknown sounds {sorted(miss)}. Built in: {', '.join(sorted(S))}. Or add <project>/sfx/<name>.wav")
y = v+m+f; d = int(.012*SR); st = np.stack([y, v+f+np.concatenate([np.zeros(d), m[:-d]])], 1); st = np.tanh(st*1.1)/1.1; sf.write(B/"mix.wav", st, SR)
r = subprocess.run(["ffmpeg","-hide_banner","-i",str(B/"mix.wav"),"-af","loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json","-f","null","-"], capture_output=True, text=True).stderr; j = json.loads(r[r.rindex("{"):])
af = f"loudnorm=I=-14:TP=-1.5:LRA=7:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},aresample={SR}"
out = P/a.out; subprocess.run(["ffmpeg","-v","error","-y","-i",str(B/"picture.mp4"),"-i",str(B/"mix.wav"),"-map","0:v","-map","1:a","-c:v","copy","-af",af,"-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",str(out)], check=True); print(out)
