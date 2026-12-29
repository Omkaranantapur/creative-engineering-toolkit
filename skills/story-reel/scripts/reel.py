#!/usr/bin/env python3
"""story-reel: render a voiceover-led brand-story reel (style of ref-025) from a JSON edit list.

Usage: python3 reel.py edit.json out.mp4      Needs: numpy, opencv-python, Pillow, ffmpeg.
Paths in the JSON are relative to the JSON file. A missing "src" draws a labelled placeholder.
"""
import json, subprocess, sys, tempfile
from functools import lru_cache
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

FONT_DIRS = ["/usr/share/texmf/fonts/opentype/public/tex-gyre", "/usr/share/fonts", "/Library/Fonts",
             "/System/Library/Fonts", "C:/Windows/Fonts"]
FONTS = {False: ["texgyreheros-regular.otf", "Helvetica.ttc", "LiberationSans-Regular.ttf", "arial.ttf", "DejaVuSans.ttf"],
         True: ["texgyreheros-bold.otf", "Helvetica.ttc", "LiberationSans-Bold.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"]}
WHITE = (214, 226, 232)   # the flash and title white measured in ref-025


@lru_cache(None)
def font(size, bold=False):
    for name in FONTS[bold]:
        for d in FONT_DIRS:
            hit = next(Path(d).rglob(name), None) if Path(d).exists() else None
            if hit:
                return ImageFont.truetype(str(hit), size)
    sys.exit("No usable font found; install TeX Gyre Heros or Liberation Sans.")


def ease(p):
    return 1 - (1 - min(max(p, 0), 1)) ** 3


# ---------- pictures (all frames are RGB uint8) ----------
def cover(img, w, h, zoom=1.0, cx=.5, cy=.5):
    ih, iw = img.shape[:2]
    s = max(w / iw, h / ih) * zoom
    cw, ch = w / s, h / s
    x, y = (iw - cw) * cx, (ih - ch) * cy
    m = np.float32([[1 / s, 0, x], [0, 1 / s, y]])
    return cv2.warpAffine(img, m, (w, h), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)


class Source:
    """A still or a video; get(t) returns the frame t seconds in."""
    def __init__(self, path, label):
        self.img = self.cap = None
        self.pos, self.last = -1, None
        if path and Path(path).exists():
            self.img = cv2.imread(str(path))
            if self.img is None:
                self.cap = cv2.VideoCapture(str(path))
                self.fps = self.cap.get(cv2.CAP_PROP_FPS) or 24
            else:
                self.img = cv2.cvtColor(self.img, cv2.COLOR_BGR2RGB)
        else:
            if path:
                print("missing:", path, "(placeholder used)", file=sys.stderr)
            seed = sum(map(ord, label))
            r = np.random.default_rng(seed)
            a, b = r.integers(40, 220, 3), r.integers(10, 120, 3)
            g = np.linspace(0, 1, 720)[:, None, None]
            im = Image.fromarray((a * (1 - g) + b * g).astype(np.uint8).repeat(960, 1))
            d = ImageDraw.Draw(im)
            d.ellipse((370, 150, 590, 370), fill=(225, 190, 160))
            d.rounded_rectangle((300, 400, 660, 760), 90, fill=tuple(int(v) for v in b))
            d.text((480, 80), label, font=font(40, True), fill=(255, 255, 255), anchor="mm")
            self.img = np.array(im)

    def get(self, t):
        if self.img is not None:
            return self.img
        want = int(t * self.fps)
        if want < self.pos or want > self.pos + 60:
            self.cap.set(cv2.CAP_PROP_POS_FRAMES, want)
            self.pos = want - 1
        while self.pos < want:
            ok, f = self.cap.read()
            if not ok:
                break
            self.last, self.pos = cv2.cvtColor(f, cv2.COLOR_BGR2RGB), self.pos + 1
        if self.last is None:
            sys.exit("Could not read a video source")
        return self.last


# shadows / highlights measured across ref-025
GRADES = {"teal-gold": ((14, 19, 22), (190, 196, 160)), "warm": ((38, 26, 14), (200, 170, 120)),
          "blue-night": ((2, 6, 16), (110, 140, 180))}


@lru_cache(None)
def vignette(w, h, k):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    r = np.sqrt(((x / w - .5) * 2) ** 2 + ((y / h - .5) * 2) ** 2)
    return (1 - k * np.clip((r - .45) / .9, 0, 1) ** 1.2)[..., None]


def grade(a, name):
    if name in (None, "none"):
        return a
    f = a.astype(np.float32) / 255
    lum = (f @ np.float32([.3, .59, .11]))[..., None]
    if name == "mono":
        f = np.repeat(np.clip((lum - .5) * 1.35 + .45, 0, 1), 3, 2)
    else:
        lo, hi = (np.float32(c) / 255 for c in GRADES[name])
        f = lum + (f - lum) * .8                       # lower saturation
        f = f * f * (3 - 2 * f) * .5 + f * .5          # soft S curve
        tint = lo + lum * (hi - lo)
        f = f * .68 + tint * .32
    h, w = a.shape[:2]
    return (np.clip(f * vignette(w, h, .65), 0, 1) * 255).astype(np.uint8)


def hblur(a, k):
    return cv2.blur(a, (max(int(k), 1), 1))


# ---------- text ----------
def text(a, s, xy, size, bold=False, anchor="mm", alpha=1.0, fill=(255, 255, 255), glow=0, spacing=0):
    if not s or alpha <= 0:
        return a
    h, w = a.shape[:2]
    mask = Image.new("L", (w, h))
    d = ImageDraw.Draw(mask)
    f = font(int(size), bold)
    if spacing:
        widths = [d.textlength(c, font=f) + spacing for c in s]
        x = xy[0] - (sum(widths) - spacing) / 2
        for c, cw in zip(s, widths):
            d.text((x, xy[1]), c, 255, f, anchor="lm")
            x += cw
    else:
        d.text(xy, s, 255, f, anchor=anchor)
    m = np.array(mask, np.float32)[..., None] / 255 * alpha
    out = a.astype(np.float32)
    if glow:
        g = cv2.GaussianBlur(m, (0, 0), glow)[..., None]
        out = out + (255 - out) * np.clip(g * .8, 0, 1)
    return (out * (1 - m) + np.float32(fill) * m).astype(np.uint8)


def phrases(words, max_words=3, gap=.35):
    """[[word, start, end], ...] -> captions that build up one word at a time, then reset."""
    out, cur = [], []
    for i, (word, s, e) in enumerate(words):
        if cur and (len(cur) >= max_words or s - words[i - 1][2] > gap or cur[-1][-1] in ".,?!"):
            cur = []
        cur.append(word)
        nxt = words[i + 1][1] if i + 1 < len(words) else e + .4
        out.append([s, min(nxt, e + .4), " ".join(cur).rstrip(".,")])
    return out


# ---------- layouts ----------
def frame_for(sc, srcs, t, n, W, H, fps):
    """One scene frame without captions. t = seconds into the scene, n = frames into it."""
    u, kind = H / 720, sc.get("layout", "full")
    dur = sc["dur"]
    g = sc.get("grade", "teal-gold")
    z = 1 + (sc.get("push", .04)) * t / dur
    black = np.zeros((H, W, 3), np.uint8)

    def pic(i, w, h, zoom=z):
        s = srcs[i % len(srcs)]
        return grade(cover(s.get(sc.get("start", 0) + t), w, h, zoom, *sc.get("focus", [.5, .5])), g)

    if kind == "full":
        return pic(0, W, H)
    if kind == "black":
        return black
    if kind == "inset":                                  # card on black or on the accent field
        if sc.get("bg"):
            c = np.float32([int(sc["bg"][i:i + 2], 16) for i in (1, 3, 5)])
            a = (c * vignette(W, H, .75)).astype(np.uint8)
        else:
            a = black
        k = sc.get("scale", .66)
        cuts = sc.get("flip_every")                      # fast photo shuffle
        i = int(n // cuts) if cuts else 0
        cw, ch = int(W * k), int(H * k)
        a[(H - ch) // 2:(H - ch) // 2 + ch, (W - cw) // 2:(W - cw) // 2 + cw] = pic(i, cw, ch)
        return a
    if kind in ("split", "tri", "quad"):
        cols, rows = {"split": (2, 1), "tri": (3, 1), "quad": (2, 2)}[kind]
        a = black
        for i in range(cols * rows):
            born = i * sc.get("stagger", 4)              # panels arrive one by one, each with a negative frame
            if n < born:
                continue
            x, y = i % cols * W // cols, i // cols * H // rows
            w, h = W // cols - 3, H // rows - 3
            p = pic(i, w, h)
            a[y:y + h, x:x + w] = 255 - p if n == born else p
        return a
    if kind == "faces":                                  # grid pull-back: 2x2 -> 6x5 -> 14x10
        steps = [(2, 2), (6, 4), (14, 10)]
        cols, rows = steps[min(int(t / dur * 3), 2)]
        cw, ch = W // cols, H // rows
        a = black
        tiles = [cv2.resize(pic(i, 240, 300, 1), (max(cw - 3, 1), max(ch - 3, 1))) for i in range(len(srcs))]
        for i in range(cols * rows):
            x, y = i % cols * cw, i // cols * ch
            a[y:y + ch - 3, x:x + cw - 3] = tiles[(i * 7 + i // cols) % len(tiles)]
        return cover(a, W, H, 1.15 - .15 * ease((t % (dur / 3)) / (dur / 3)))
    if kind == "tiles":                                  # scrolling thumbnail wall + counter
        cw, ch = W // 3, int(H * .31)
        a = black
        off = int(t * sc.get("speed", 900) * u)
        tiles = [cv2.resize(pic(i, 320, 180, 1), (cw - 14, ch - 24)) for i in range(len(srcs))]
        for r in range(-1, H // ch + 2):
            for c in range(3):
                y = r * ch - off % ch
                k = (r + off // ch) * 3 + c
                y0, y1 = max(y, 0), min(y + ch - 24, H)
                if y1 > y0:
                    a[y0:y1, c * cw + 7:c * cw + cw - 7] = tiles[k % len(tiles)][y0 - y:y1 - y]
        v = max(0, 1 - t / (dur * .6))
        a = cv2.blur(a, (3, 1 + int(40 * v * u)))
        a = (a * .75).astype(np.uint8)
        if "count" in sc:
            val = int(sc["count"] * ease(t / (dur * .55)))
            a = text(a, f"{val:,}", (W / 2, H / 2), 90 * u, glow=3)
            if t > dur * .65:
                a = text(a, sc.get("unit", ""), (W / 2, H / 2 + 62 * u), 42 * u)
        return a
    if kind == "bigtype":                                # year slides in with sideways smear
        p = ease(n / 12)
        a = text(black, sc["text"], (W / 2 - (1 - p) * W, H / 2), 250 * u, True, fill=WHITE)
        return hblur(a, 1 + 120 * u * (1 - p))
    if kind == "stat":                                   # "These [photo] 2 / LINE / LINE"
        a = (np.float32([205, 90, 14]) * vignette(W, H, .75)).astype(np.uint8)
        cw, ch = int(200 * u), int(280 * u)
        x, y = W // 2 - cw // 2, int(210 * u)
        a[y:y + ch, x:x + cw] = pic(int(n // sc.get("flip_every", 5)), cw, ch)
        a = text(a, sc.get("lead", ""), (x - 20 * u, y + ch / 2), 32 * u, anchor="rm")
        a = text(a, sc.get("big", ""), (x + cw + 90 * u, y + ch / 2), 180 * u)
        for k, (line, at, size) in enumerate(sc.get("lines", [])):
            if t >= at:
                yy = y + ch + (45 + 55 * k) * u
                if n - int(at * fps) < 2:                # solid bar for two frames before the word
                    a[int(yy - size * u / 3):int(yy + size * u / 3), int(W / 2 - 180 * u):int(W / 2 + 180 * u)] = WHITE
                else:
                    a = text(a, line, (W / 2, yy), size * u, glow=2 if size > 40 else 0)
        return a
    if kind == "name":                                   # "This is NAME" with a drawn arrow
        a = black
        a[:, :W // 2] = pic(0, W // 2, H)
        a[:, W // 2:] = pic(1, W - W // 2, H)
        a[:, W // 2 - 3:W // 2 + 3] = WHITE
        x = int(W * .28)
        a = text(a, sc.get("lead", "This is"), (x, H * .47), 40 * u)
        if t > .25:
            a = text(a, sc["text"], (x, H * .55), 76 * u)
        if t > .4:
            p = ease((t - .4) / .25)
            q = np.float32([[W * .5, H * .25], [W * .39, H * .28], [W * .355, H * .40]])
            pts = np.array([(1 - s) ** 2 * q[0] + 2 * (1 - s) * s * q[1] + s * s * q[2] for s in np.linspace(0, p, 30)], np.int32)
            a = np.ascontiguousarray(a)
            cv2.polylines(a, [pts], False, (255, 255, 255), max(int(5 * u), 2), cv2.LINE_AA)
            tip, back = pts[-1], pts[-6]
            v = (tip - back) / (np.linalg.norm(tip - back) + 1e-6)
            side = np.array([-v[1], v[0]])
            head = np.array([tip + v * 14 * u, tip - v * 10 * u + side * 12 * u, tip - v * 10 * u - side * 12 * u], np.int32)
            cv2.fillPoly(a, [head], (255, 255, 255), cv2.LINE_AA)
        return a
    if kind == "line":                                   # sentence builds left to right on black
        a = black
        words = sc["text"].split()
        size = 34 * u
        widths = [font(int(size)).getlength(w + " ") for w in words]
        x = W / 2 - sum(widths) / 2
        every = sc.get("every", max(int(dur * fps * .7 / len(words)), 3))
        for i, (w, wd) in enumerate(zip(words, widths)):
            a = text(a, w, (x, H / 2 + min((n - i * every) / 4, 1) * -3 * u + 3 * u), size, anchor="lm",
                     alpha=min(max((n - i * every + 1) / 4, 0), 1))
            x += wd
        return a
    if kind == "endcard":
        a = text(black, sc.get("top", "Comment"), (W / 2, H * .455), 40 * u, alpha=min(n / 4, 1), glow=4)
        a = text(a, '\u201c%s\u201d' % sc["text"], (W / 2, H * .53), 76 * u, True, alpha=min(max(n - 8, 0) / 4, 1), glow=7)
        return text(a, sc.get("sub", ""), (W / 2, H * .595), 24 * u, alpha=min(max(n - 26, 0) / 6, 1), glow=3)
    sys.exit("Unknown layout: " + kind)


def transition(a, kind, n, W):
    """Applied to the first frames of the incoming scene (the whole picture, captions included)."""
    third = W // 3
    if kind == "tri-flash":
        if n == 0:                                       # negative on the left two thirds
            a = a.copy(); a[:, :2 * third] = 255 - a[:, :2 * third]
        elif n == 1:                                     # blown-out light on the right two thirds
            a = a.copy(); b = cv2.blur(a[:, third:], (15, 15)).astype(np.float32)
            a[:, third:] = np.clip(b * 1.9 + 60, 0, 255).astype(np.uint8)
        elif n == 2:
            a = cv2.GaussianBlur(a, (0, 0), 14)
        elif n == 3:
            a = cv2.GaussianBlur(a, (0, 0), 6)
    elif kind == "white-pop" and n == 0:
        a = a.copy(); a[:, third:] = WHITE
    elif kind == "focus" and n < 3:
        a = cv2.GaussianBlur(a, (0, 0), (12, 7, 3)[n])
    elif kind == "smear" and n < 5:
        a = hblur(a, (160, 110, 70, 30, 10)[n])
    return a


def main(spec_path, out):
    spec = json.loads(Path(spec_path).read_text("utf-8"))
    base = Path(spec_path).resolve().parent
    W, H = spec.get("size", [960, 720])
    fps = spec.get("fps", 24)
    u = H / 720
    caps = spec.get("captions") or phrases(spec.get("words", []))
    tmp = Path(tempfile.mkdtemp()) / "v.mp4"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(fps), "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", str(tmp)],
                           stdin=subprocess.PIPE)
    total, clock = 0, 0.0
    for k, sc in enumerate(spec["scenes"]):
        names = sc.get("src", [])
        names = names if isinstance(names, list) else [names]
        srcs = [Source(base / p if p else None, f"{sc.get('layout', 'full')} {k + 1}.{i + 1}")
                for i, p in enumerate(names or [None] * 6)]
        clock += sc["dur"]
        for n in range(round(clock * fps) - total):
            now = total / fps
            a = frame_for(sc, srcs, n / fps, n, W, H, fps)
            if sc.get("captions", sc.get("layout") not in ("stat", "name", "line", "endcard", "bigtype", "tiles")):
                word = next((c[2] for c in caps if c[0] <= now < c[1]), "")
                size = (44 if sc.get("layout") == "black" else 32) * u
                a = text(a, word, (W / 2, H / 2), size, spacing=sc.get("spaced", 0) * u)
            a = transition(np.ascontiguousarray(a), sc.get("in", "cut"), n, W)
            enc.stdin.write(np.ascontiguousarray(a).tobytes())
            total += 1
    enc.stdin.close()
    if enc.wait():
        sys.exit("ffmpeg failed")
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(tmp)]
    audio = [base / spec[k] for k in ("voice", "music", "sfx") if spec.get(k)]
    for p in audio:
        cmd += ["-i", str(p)]
    if audio:
        vol = [1.0 if spec.get("voice") and i == 0 else (.22 if "music" in p.stem else .5) for i, p in enumerate(audio)]
        graph = "".join(f"[{i + 1}:a]volume={v}[a{i}];" for i, v in enumerate(vol))
        graph += "".join(f"[a{i}]" for i in range(len(audio))) + f"amix=inputs={len(audio)}:normalize=0,alimiter=limit=0.89,apad[a]"
        cmd += ["-filter_complex", graph, "-map", "0:v", "-map", "[a]", "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "copy", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)
    print(out, total, "frames", round(total / fps, 2), "s")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
