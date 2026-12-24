#!/usr/bin/env python3
"""Narration with word timings.
  voice.py <project> [--voice af_heart] [--speed 1.12] [--pitch 1.0]   speak <project>/script.txt
  voice.py <project> --audio my_voice.mp3                              use the owner's recording instead
script.txt: one sentence or beat per line. "GRANDMA: text" uses the voice mapped in <project>/voices.json,
e.g. {"GRANDMA": {"voice": "bf_emma", "pitch": 0.95}}. "[pause 0.6]" on its own line adds silence.
Writes build/voice.wav and build/timing.json (words with start and end, loudness envelope, duration).
"""
import argparse, difflib, glob, json, os, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf, sherpa_onnx as so  # needs sherpa-onnx below 2.0, which drops words it has no entry for
VOICES = "af_alloy af_aoede af_bella af_heart af_jessica af_kore af_nicole af_nova af_river af_sarah af_sky am_adam am_echo am_eric am_fenrir am_liam am_michael am_onyx am_puck am_santa bf_alice bf_emma bf_isabella bf_lily bm_daniel bm_fable bm_george bm_lewis".split()  # model order
a = argparse.ArgumentParser(); a.add_argument("project"); a.add_argument("--voice", default="af_heart"); a.add_argument("--speed", type=float, default=1.08)
a.add_argument("--pitch", type=float, default=1.06); a.add_argument("--audio"); a.add_argument("--gap", type=float, default=.1); a.add_argument("--models", default=os.path.expanduser("~/.cache/roblox-story-video")); a = a.parse_args()
P = Path(a.project); B = P / "build"; B.mkdir(parents=True, exist_ok=True); SR = 24000
if a.voice not in VOICES: sys.exit("Voices: " + ", ".join(VOICES))
def model(kind, name):
    d = Path(a.models) / name
    if not d.exists():
        d.parent.mkdir(parents=True, exist_ok=True); u = f"https://github.com/k2-fsa/sherpa-onnx/releases/download/{kind}/{name}.tar.bz2"; print("downloading", u)
        subprocess.run(f'curl -fsSL "{u}" | tar xj -C "{d.parent}"', shell=True, check=True, executable="/bin/bash")
    return d
w = model("asr-models", "sherpa-onnx-nemo-ctc-en-conformer-small")  # gives a time for every word piece
asr = so.OfflineRecognizer.from_nemo_ctc(model=str(w/"model.int8.onnx"), tokens=str(w/"tokens.txt"), num_threads=os.cpu_count())
def rs(x, s, d): return np.interp(np.arange(0, len(x), s/d), np.arange(len(x)), x).astype(np.float32)
def hear(x):  # -> [(word, time)]
    s = asr.create_stream(); s.accept_waveform(16000, rs(x, SR, 16000)); asr.decode_stream(s); r = s.result; out = []
    for t, k in zip(r.tokens, r.timestamps):
        if t.startswith(" ") or not out: out.append([t.strip(), k])
        elif re.match(r"[A-Za-z0-9']", t): out[-1][0] += t
    return [(q, k) for q, k in out if re.search(r"\w", q)]
n = lambda q: re.sub(r"[^a-z0-9]", "", q.lower())
def active(x):  # first and last loud moment
    e = np.sqrt(np.convolve(x**2, np.ones(480)/480, "same")); i = np.where(e > .06*e.max())[0]; return i[0]/SR, i[-1]/SR
def align(x, words):  # known words -> times: match what was heard, fill the rest by length
    s, e = active(x); h = hear(x); T = [None]*len(words); 
    for m in difflib.SequenceMatcher(None, [n(q) for q in words], [n(q) for q, _ in h], autojunk=False).get_matching_blocks():
        for k in range(m.size): T[m.a+k] = min(max(h[m.b+k][1], s), e)
    T[0] = s; T.append(e); i = 0
    while i < len(T)-1:
        j = i+1
        while T[j] is None: j += 1
        L = np.cumsum([0]+[len(q)+1.5 for q in words[i:j]]); lo, hi = T[i], max(T[j], T[i]+.05*(j-i))
        for k in range(i+1, j): T[k] = lo+(hi-lo)*L[k-i]/L[-1]
        if T[j] <= T[i]: T[j] = T[i]+.05
        i = j
    return [(q, T[k], T[k+1]) for k, q in enumerate(words)]
def pitch(x, p):
    if abs(p-1) < .005: return x
    with tempfile.TemporaryDirectory() as d:
        sf.write(d+"/a.wav", x, SR); subprocess.run(["ffmpeg","-v","error","-y","-i",d+"/a.wav","-af",f"asetrate={int(SR*p)},aresample={SR},atempo={1/p:.5f}",d+"/b.wav"], check=True); return sf.read(d+"/b.wav", dtype="float32")[0]
lines = [l.strip() for l in (P/"script.txt").read_text("utf-8").splitlines() if l.strip() and not l.startswith("#")]
cast = json.loads((P/"voices.json").read_text()) if (P/"voices.json").exists() else {}
W, out, t = [], [], 0.
if a.audio:
    subprocess.run(["ffmpeg","-v","error","-y","-i",a.audio,"-ac","1","-ar",str(SR),str(B/"in.wav")], check=True); x, _ = sf.read(B/"in.wav", dtype="float32")
    ws = [q for l in lines if not l.startswith("[") for q in re.sub(r"^[A-Z][A-Z ]+:\s*", "", l).split() if re.search(r"\w", q)]
    H, p = [], 0  # hear in chunks cut at quiet points, then align the whole script at once
    while p < len(x):
        e = min(len(x), p+14*SR)
        if e < len(x): e = min(((np.square(x[i:i+2400]).mean(), i+1200) for i in range(e-4*SR, e, 1200)))[1]
        H += [(q, k+p/SR) for q, k in hear(x[p:e])]; p = e
    hear = lambda _: H; W = align(x, ws); heard = [n(q) for q, _ in H]; r = difflib.SequenceMatcher(None, [n(q) for q in ws], heard, autojunk=False).ratio()
    print(f"recording matches the script {r:.0%}"); out = [x]; t = len(x)/SR
    if r < .85: print("WARNING: the recording differs from script.txt; correct the script to what is actually said")
else:
    k = model("tts-models", "kokoro-multi-lang-v1_0")
    tts = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=str(k/"model.onnx"), voices=str(k/"voices.bin"), tokens=str(k/"tokens.txt"), data_dir=str(k/"espeak-ng-data"), lexicon=f"{k}/lexicon-us-en.txt,{k}/lexicon-zh.txt"), num_threads=os.cpu_count())))
    for l in lines:
        m = re.match(r"\[pause ([\d.]+)\]", l)
        if m: out.append(np.zeros(int(float(m[1])*SR), np.float32)); t += len(out[-1])/SR; continue
        m = re.match(r"([A-Z][A-Z ]+):\s*(.+)", l); who, txt = (m[1], m[2]) if m else (None, l); c = cast.get(who, {})
        if who and not c: print(f"note: no voice set for {who}; using the narrator")
        g = tts.generate(txt, sid=VOICES.index(c.get("voice", a.voice)), speed=c.get("speed", a.speed)); x = pitch(np.array(g.samples, np.float32), c.get("pitch", a.pitch))
        s, e = active(x); x = x[int(max(0, s-.03)*SR):int((e+.06)*SR)]; x *= .5/max(1e-4, np.abs(x).max())
        W += [(q, t+u, t+v) for q, u, v in align(x, [q for q in txt.split() if re.search(r"\w", q)])]; out += [x, np.zeros(int(a.gap*SR), np.float32)]; t += len(x)/SR + int(a.gap*SR)/SR
    out.append(np.zeros(int(.35*SR), np.float32)); t += .35
x = np.concatenate(out); sf.write(B/"voice.wav", x, SR); h = SR//100; e = np.array([np.sqrt(np.mean(x[i:i+2*h]**2)) for i in range(0, len(x), h)]); e = np.clip(e/np.percentile(e, 95), 0, 1)
if W and W[0][1] < .12: W[0] = (W[0][0], 0.0, W[0][2])
json.dump({"duration": len(x)/SR, "words": [{"w": q, "s": round(u, 3), "e": round(v, 3)} for q, u, v in W], "envelope": [round(float(v), 2) for v in e]}, open(B/"timing.json", "w"))
print(f"{len(x)/SR:.1f} s, {len(W)} words, {len(W)/(len(x)/SR)*60:.0f} words a minute")
