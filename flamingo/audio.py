import numpy as np, soundfile as sf, json
from scipy import signal
SR = 44100
import json as _j, os as _os
WARP = _j.load(open('audio/warp.json')) if _os.path.exists('audio/warp.json') else None
def toNew(x):
    if not WARP: return x
    A = WARP['anchors']
    if x <= A[0][0]: return x - A[0][0] + A[0][1]
    for i in range(len(A) - 1):
        if x <= A[i + 1][0]: k = (x - A[i][0]) / (A[i + 1][0] - A[i][0]); return A[i][1] + k * (A[i + 1][1] - A[i][1])
    return x - A[-1][0] + A[-1][1]
DUR = (WARP['new_end'] + 0.6 if WARP else 37.4) + 0.6
N = int(DUR * SR)
rng = np.random.default_rng(3)
def T(n): return np.arange(n) / SR
def env(n, a=.005, d=.2, curve=4):
    t = T(n); e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) * curve / max(d, 1e-4)); return e
def place(buf, x, at, g=1.0):
    i = int(toNew(at) * SR); j = min(len(buf), i + len(x))
    if i < 0 or i >= len(buf): return
    buf[i:j] += x[:j - i] * g
def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)

# ---------------- SFX ----------------
def whoosh(dur=.35, up=True):
    n = int(dur * SR); x = rng.standard_normal(n); t = T(n)
    lo, hi = bp(x, 250, 1200), bp(x, 1500, 6000); k = np.linspace(0, 1, n) if up else np.linspace(1, 0, n)
    e = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.5
    return (lo * (1 - k) + hi * k) * e * 1.6
def thud(f0=70, dur=.35, g=1):
    n = int(dur * SR); t = T(n); f = f0 * (1 + 1.5 * np.exp(-t * 30))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    x += lp(rng.standard_normal(n), 900) * np.exp(-t * 40) * .6
    return x * g
def clang(f0=520, dur=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for k, (r, a, d) in enumerate([(1, 1, 5), (2.76, .6, 7), (5.4, .4, 10), (8.9, .25, 14), (1.5, .5, 6)]):
        x += a * np.sin(2 * np.pi * f0 * r * t + k) * np.exp(-t * d)
    x += hp(rng.standard_normal(n), 2000) * np.exp(-t * 60) * .8
    return x * .5 + thud(90, dur, .7)[:n]
def pluck(f, dur=.5, bright=.5):
    n = int(dur * SR); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = bright * buf[i % p] + (1 - bright) * .5 * (buf[i % p] + buf[(i + 1) % p]) * .996 if False else .5 * (buf[i % p] + buf[(i + 1) % p]) * .995
    return out
def chime(f=1760, dur=.8):
    n = int(dur * SR); t = T(n)
    return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.01 * t) + .3 * np.sin(2 * np.pi * f * 3 * t)) * np.exp(-t * 6) * np.minimum(1, t / .003) * .5
def sparkle_sfx():
    out = np.zeros(int(.7 * SR))
    for i, f in enumerate([2093, 2637, 3136, 4186]): place(out, chime(f, .5) * .5, i * .05)
    return out
def tick(): n = int(.04 * SR); t = T(n); return hp(rng.standard_normal(n), 3000) * np.exp(-t * 200) * .8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 150) * .4
def pop(f=600):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 2 * t * 10); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 40)
def boing(f=220, dur=.5):
    n = int(dur * SR); t = T(n); fr = f * (1 + .35 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 3)) * (1 + t)
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 5) * .6
def tweet():
    out = np.zeros(int(1.2 * SR))
    for i in range(4):
        n = int(.1 * SR); t = T(n); fr = 3200 + 900 * np.sin(2 * np.pi * 30 * t)
        place(out, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .1) * .25, i * .25)
    return out
def scribble(dur=.18):
    n = int(dur * SR); t = T(n); return bp(rng.standard_normal(n), 1500, 6000) * (0.5 + .5 * np.sin(2 * np.pi * 30 * t)) * np.sin(np.pi * t / dur) * .5
def riser(dur=2.8):
    n = int(dur * SR); t = T(n); f = 200 * (2 ** (t / dur * 2.5))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(rng.standard_normal(n), 800, 5000) * .3 * (t / dur)
    return x * (t / dur) ** 2
def waves(dur):
    n = int(dur * SR); t = T(n); x = lp(rng.standard_normal(n), 700, 2)
    return x * (0.5 + .5 * np.sin(2 * np.pi * t / 4.5) ** 2) * .5
def heartbeat():
    out = np.zeros(int(.8 * SR)); place(out, thud(55, .3, .8), 0); place(out, thud(50, .3, .6), .22); return out


def midi(m): return 440 * 2 ** ((m - 69) / 12)
def slide(f0, f1, dur=.4, g=1.0):
    n = int(dur * SR); t = T(n); f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / .01) * np.minimum(1, (dur - t) / .05) * .5 * g
def slurp(dur=.28):
    n = int(dur * SR); t = T(n); f = 300 * (1 + 3 * t / dur)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .4 + bp(rng.standard_normal(n), 600, 3000) * .5
    return x * np.sin(np.pi * t / dur) * (0.6 + .4 * np.sin(2 * np.pi * 35 * t))
def squeak(f=1400):
    n = int(.09 * SR); t = T(n); fr = f * (1 + .4 * np.sin(np.pi * t / .09))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .09) * .35
def beep(f=880, dur=.14):
    n = int(dur * SR); t = T(n); return np.sign(np.sin(2 * np.pi * f * t)) * .25 * np.minimum(1, (dur - t) / .02)
def wahwah():
    out = np.zeros(int(1.6 * SR))
    for i, (m, d) in enumerate([(55, .3), (54, .3), (53, .3), (52, .7)]):
        n = int(d * SR); t = T(n); f = midi(m) * (1 + .03 * np.sin(2 * np.pi * 6 * t) * (i == 3))
        ph = np.cumsum(f) / SR; x = lp((2 * (ph % 1) - 1), 1200) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .05)
        place(out, x * .45, i * .3)
    return out
def scratch():
    n = int(.25 * SR); t = T(n); x = rng.standard_normal(n)
    f = 400 + 3000 * np.abs(np.sin(2 * np.pi * 6 * t)); y = np.zeros(n)
    for k in range(0, n, 512): seg = x[k:k + 512]; y[k:k + 512] = bp(seg, max(200, f[k] * .7), min(9000, f[k] * 1.4)) if len(seg) > 20 else 0
    return y * np.sin(np.pi * t / .25) * 1.4
def shutter():
    out = np.zeros(int(.2 * SR)); place(out, tick() * .9, 0); place(out, thud(180, .06, .3), .002); place(out, tick() * .7, .07); return out
def plop(f=500):
    n = int(.12 * SR); t = T(n); fr = f * (1 + 3 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 30) * .5

sfx = np.zeros(N)
for w in [2.40, 7.44, 11.04, 15.44, 21.20, 28.80, 33.76]: place(sfx, whoosh(.36), w - .22, .35)
for c in [4.40, 9.68, 12.96, 18.88, 23.44, 30.24]: place(sfx, whoosh(.22, False), c - .05, .15)
place(sfx, waves(9.7), 0, .14); place(sfx, waves(5), 23.44, .14)
# A hook
place(sfx, shutter(), 0.0, .7); place(sfx, shutter(), 1.0, .7)
place(sfx, slide(900, 220, .45), 1.68, .45); place(sfx, pop(420), 1.72, .4)
# B imagined pink chick
place(sfx, pop(520), 2.42, .35)
for i in range(3): place(sfx, tick(), 3.12 + i * .1, .3)
place(sfx, pop(700), 3.44, .5); place(sfx, sparkle_sfx(), 3.5, .3)
# C real grey chick
place(sfx, scratch(), 4.38, .4)
for i in range(10): place(sfx, thud(160 + (i % 2) * 30, .06, .25), 4.75 + i * .07)
for i in range(4): place(sfx, tick(), 5.44 + i * .1, .4)
place(sfx, pop(380), 5.90, .6); place(sfx, thud(70, .3, .5), 5.90); place(sfx, sparkle_sfx(), 5.95, .3)
place(sfx, boing(330, .35), 6.16, .25); place(sfx, tweet(), 6.96, .5)
# D three years
for i, tt in enumerate([7.44, 7.80, 8.16]): place(sfx, scribble(.12), tt, .5); place(sfx, pop(500 + i * 120), tt + .05, .3)
place(sfx, whoosh(.4, False), 7.84, .25); place(sfx, sparkle_sfx(), 9.20, .4); place(sfx, chime(1568, 1.0), 9.22, .3)
# E lunch
place(sfx, hp(rng.standard_normal(int(.45 * SR)), 2500) * np.sin(np.pi * T(int(.45 * SR)) / .45) * .25, 9.86)
place(sfx, clang(1100, .6) * .35, 10.40); place(sfx, sparkle_sfx(), 10.45, .4); place(sfx, pop(650), 10.42, .4)
# F1 slurping
for tS in [.55, .7, .9, 1.05, 1.1, 1.3, 1.45, 1.55, 1.62, 1.7, 1.8]: place(sfx, slurp(), 11.04 + tS + .1, .3)
for i in range(6): place(sfx, plop(400 + i * 90), 11.1 + i * .3, .15)
# F2 pigment
place(sfx, pop(560), 13.44, .45); place(sfx, chime(1320, .8), 13.48, .3)
place(sfx, pop(760), 14.32, .45); place(sfx, boing(260, .35), 14.34, .25)
place(sfx, chime(1046, 1.0), 14.88, .4); place(sfx, sparkle_sfx(), 14.92, .3)
# G liver -> feathers
place(sfx, pop(600), 15.60, .4)
for i in range(10): place(sfx, plop(700), 15.5 + i * .09, .12)
for i in range(4): place(sfx, thud(90, .18, .5), 16.0 + i * .14)
place(sfx, chime(1175, 1.0), 16.48, .4); place(sfx, whoosh(.3), 16.42, .25)
for i in range(18): place(sfx, plop(600 + i * 45), 17.19 + i * .066, .22)
place(sfx, sparkle_sfx(), 18.40, .45)
# H pale
for i in range(5): place(sfx, whoosh(.5, False) * .5, 19.3 + i * .25, .15)
place(sfx, pop(420), 20.56, .5); place(sfx, slide(700, 300, .5), 20.58, .4)
# I zoo food
for i in range(9): place(sfx, plop(260 + (i % 3) * 40), 21.95 + i * .085, .4)
place(sfx, sparkle_sfx(), 22.2, .25)
for i in range(3): place(sfx, thud(140, .08, .35), 22.96 + i * .12)
place(sfx, pop(700), 23.10, .4); place(sfx, chime(1568, 1.0), 23.12, .35)
# J red milk
for i in range(6): place(sfx, plop(520), 23.44 + .72 + i * .3 + .33, .4)
place(sfx, chime(1318, 1.0), 25.12, .35)
# K draining
place(sfx, slide(900, 260, 2.1, .6), 26.3, .25)
place(sfx, beep(880), 28.05, .5); place(sfx, beep(880), 28.25, .5); place(sfx, wahwah(), 28.40, .5)
# L1 mating march
for i in range(10): place(sfx, thud(150, .06, .3), 28.8 + i * .145)
for i in range(4): place(sfx, pop(600 + i * 100), 29.12 + i * .1, .3)
# L2 makeup
place(sfx, whoosh(.35), 30.48, .25); place(sfx, chime(1760, .8), 30.80, .3); place(sfx, pop(640), 31.76, .4)
for i in range(8): place(sfx, squeak(1200 + (i % 2) * 300), 32.4 + i * .075, .5)
place(sfx, sparkle_sfx(), 33.04, .45); place(sfx, chime(2093, .8), 33.1, .25)
# M payoff
place(sfx, whoosh(.6, False), 34.72, .3); place(sfx, pop(560), 34.95, .4)
place(sfx, pop(720), 36.24, .45); place(sfx, shutter(), 37.13, .8); place(sfx, sparkle_sfx(), 37.15, .4)

# ---------------- music (procedural sea-shanty jig, D minor, 6/8) ----------------
BPM = 132  # dotted-quarter = beat; eighth = 60/BPM/... use eighth duration
E8 = 60 / BPM / 2 * 1.0  # eighth note seconds (6/8 feel)
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def saw_pad(f, dur, g=.2):
    n = int(dur * SR); t = T(n); vib = 1 + .004 * np.sin(2 * np.pi * 5.5 * t)
    ph = np.cumsum(f * vib) / SR; x = 2 * (ph % 1) - 1 + .6 * (2 * ((ph * 1.005) % 1) - 1)
    x = lp(x, 1400); e = np.minimum(1, t / .06) * np.minimum(1, (dur - t) / .08)
    return x * e * g
mel = [62, 65, 69, 67, 65, 64, 62, 64, 65, 64, 62, 61, 62, 65, 69, 72, 70, 69, 67, 65, 64, 62, 61, 62]  # 24 eighths = 4 bars of 6/8
chords = [(50, 57, 62, 65), (48, 55, 60, 64), (46, 53, 58, 62), (45, 52, 57, 61)]
plk_cache = {}
def plk(m, dur):
    k = (m, round(dur, 2))
    if k not in plk_cache: plk_cache[k] = pluck(midi(m), dur)
    return plk_cache[k]
music = np.zeros(N)
def jig(t0, t1, g=1.0, mel_on=True, bass_on=True, pad_on=True, drum=True, mel_g=.55):
    t = t0; i = 0
    while t < t1:
        bar = (i // 6) % 4; ch = chords[bar]
        if bass_on and i % 6 == 0: place(music, plk(ch[0] - 12, E8 * 6) * .7, t, g)
        if pad_on and i % 6 == 0:
            for m in ch[1:]: place(music, saw_pad(midi(m), min(E8 * 6, t1 - t)), t, g * .25)
        if mel_on and i % 3 == 0: place(music, plk(mel[i % 24], E8 * 3) * .8, t, g * mel_g)
        # light percussion: frame drum on 1 and 4
        if drum and i % 6 == 0: place(music, thud(100, .12, .15), t, g)
        t += E8; i += 1
def drone(t0, t1, g=1.0):
    n = int((t1 - t0) * SR); t = T(n)
    x = (np.sin(2 * np.pi * 73.4 * t) + .5 * np.sin(2 * np.pi * 110 * t + 1) + .3 * np.sin(2 * np.pi * 146.8 * t * 1.003)) * (0.7 + .3 * np.sin(2 * np.pi * .3 * t))
    x *= np.minimum(1, t / .4) * np.minimum(1, (t1 - t0 - t) / .4)
    place(music, x * .25, t0, g)
# ---- whimsical comedic underscore (replaces jig) ----
music = np.zeros(N)
BEAT = 60 / 104
def pizz(m, dur=.45, g=1.0):
    k = ('pz', m, round(dur, 2))
    if k not in plk_cache:
        x = pluck(midi(m), dur); n = len(x); t = T(n)
        x = bp(x, 180, 3500) * np.exp(-t * 7) + bp(rng.standard_normal(n), 1500, 5000) * np.exp(-t * 300) * .15
        plk_cache[k] = x / (np.max(np.abs(x)) + 1e-9)
    return plk_cache[k] * g
def glock(m, dur=1.2, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m)
    x = (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + .15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 12))
    return x * np.exp(-t * 3.5) * np.minimum(1, t / .002) * .5 * g
def reed(m, dur=.22, g=1.0):
    n = int(dur * SR); t = T(n); f = midi(m); ph = (f * t) % 1
    x = lp(np.sign(np.sin(2 * np.pi * ph)) * .6 + (2 * ph - 1) * .4, 900)
    return x * np.minimum(1, t / .015) * np.exp(-t * 6) * np.minimum(1, (dur - t) / .03) * .5 * g
def strings(ms, dur, g=1.0):
    n = int(dur * SR); t = T(n); x = np.zeros(n)
    for m in ms:
        for d in (-.004, 0, .005):
            ph = np.cumsum(midi(m) * (1 + d) * (1 + .003 * np.sin(2 * np.pi * 5 * t))) / SR; x += 2 * (ph % 1) - 1
    x = lp(x / (len(ms) * 3), 1100); e = np.minimum(1, t / .5) * np.minimum(1, (dur - t) / .5)
    return x * e * g
# progressions (root, chord tones) in midi
DM = [(38, (62, 65, 69)), (43, (62, 67, 71)), (38, (62, 65, 69)), (45, (61, 64, 67))]   # Dm G Dm A7
DMAJ = [(38, (62, 66, 69)), (43, (62, 67, 71)), (45, (61, 64, 69)), (38, (62, 66, 69))]  # D G A D
motif = [(0, 74), (.5, 77), (1, 81), (2, 79), (2.5, 77), (3, 76)]  # glock line over 1 bar
def playful(t0, t1, prog, g=1.0, glock_on=True, stabs=True):
    t = t0; bar = 0
    while t < t1 - .05:
        root, ch = prog[bar % 4]
        place(music, pizz(root, .5, .9), t, g); place(music, pizz(root + 7, .5, .7), t + 2 * BEAT, g)
        if stabs:
            for bt in (1, 3): 
                for m in ch: place(music, pizz(m - 12, .3, .28), t + bt * BEAT, g)
        if glock_on and bar % 2 == 0:
            for (bt, m) in motif:
                mm = m if prog is DM else m + (1 if m % 12 in (5,) else 0)
                if t + bt * BEAT < t1: place(music, glock(mm, 1.0, .35), t + bt * BEAT, g)
        t += 4 * BEAT; bar += 1
def sneak(t0, t1, g=1.0):
    steps = [38, 38, 41, 40, 39, 38, 36, 37]
    t = t0; i = 0
    while t < t1 - .05:
        place(music, reed(steps[i % 8] + 12, .2, .8), t, g); place(music, pizz(steps[i % 8], .35, .6), t, g)
        t += BEAT * (1 if i % 2 == 0 else 1); i += 1

music = np.zeros(N)
playful(0, 7.44, DM, .8, glock_on=False)
playful(7.44, 15.44, DMAJ, .75, glock_on=True)
place(music, strings((50, 57, 62, 66), 3.5, .4), 15.44)
for k, m in enumerate([62, 66, 69, 74, 78, 81, 86, 90, 93]): place(music, glock(m, .9, .25 + k * .02), 17.19 + k * .14)
playful(18.88, 23.44, DM, .65, glock_on=False)
place(music, strings((50, 57, 62, 66), 2.7, .35), 23.44)
for k in range(4): place(music, glock([74, 78, 81, 78][k], 1.0, .25), 23.6 + k * .6)
place(music, strings((50, 56, 62, 65), 2.8, .3), 26.0)
for k in range(4): place(music, pizz([45, 44, 43, 42][k], .6, .5), 26.1 + k * .6)
playful(28.8, 33.76, DMAJ, .8, glock_on=True)
playful(33.76, 37.3, DMAJ, .9)
place(music, strings((50, 57, 62, 66), 1.4, .5), 37.25)
for m in (62, 66, 69, 74): place(music, pizz(m - 12, .8, .5), 37.3); place(music, glock(m + 12, 1.3, .25), 37.3)
music = lp(music, 6000)

# ---------------- VO + mix ----------------
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
vo = signal.resample_poly(vo, SR, vsr)
vo = hp(vo, 90)
# gentle compression
envv = np.abs(signal.hilbert(vo)); envv = lp(envv, 20)
gain = np.where(envv > .15, (.15 / np.maximum(envv, 1e-6)) ** .4, 1.0); vo = vo * gain
vo = vo / np.max(np.abs(vo)) * .9
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]
# duck music under VO
venv = lp(np.abs(VO), 6); vtrack = np.clip(venv / .05, 0, 1)
duck = 1 - .55 * vtrack
mixL = VO * 1.0 + music * .22 * duck + sfx * .7
mixR = mixL.copy()
out = np.stack([mixL, mixR], 1)
fade = np.ones(N); fl = int(.5 * SR); fade[-fl:] = np.linspace(1, 0, fl); out *= fade[:, None]
pk = np.max(np.abs(out)); out = out / pk * .89
sf.write('audio/mix.wav', out, SR)
print('done', out.shape, 'rms dB', 20 * np.log10(np.sqrt(np.mean(out ** 2))))
