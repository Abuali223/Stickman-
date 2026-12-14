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
def click(): out = np.zeros(int(.12 * SR)); place(out, tick() * 1.0, 0); place(out, thud(160, .06, .4), .003); return out
for w in [3.12, 6.72, 10.96, 18.48, 24.88, 32.96, 39.36]: place(sfx, whoosh(.36), w - .22, .35)
for c in [4.24, 15.76, 20.80, 28.00, 35.68]: place(sfx, whoosh(.22, False), c - .05, .14)
# A hook
place(sfx, click(), .38, .8); place(sfx, slide(520, 90, .5), .42, .25)
place(sfx, sparkle_sfx(), 1.52, .45); place(sfx, chime(1760, 1.2), 1.56, .25)
place(sfx, pop(640), 2.25, .45); place(sfx, boing(300, .35), 2.28, .2)
# B stamp
place(sfx, pop(520), 3.12, .35); place(sfx, scratch(), 3.30, .4)
place(sfx, thud(60, .3, .9), 3.44); place(sfx, clang(300, .5) * .3, 3.44)
# C photons
for i in range(14): place(sfx, chime(1800 + (i % 5) * 220, .3), 5.28 + i * .1, .08)
place(sfx, pop(700), 5.92, .45); place(sfx, chime(1568, .9), 5.95, .3)
# D eyes, meter, 1000x
place(sfx, pop(480), 7.04, .45); place(sfx, squeak(1300), 7.40, .4)
place(sfx, pop(560), 7.62, .35); place(sfx, beep(1500, .06), 8.04, .25)
place(sfx, pop(760), 7.87, .4)
place(sfx, slide(300, 1300, .5, .7), 9.12, .3); place(sfx, pop(820), 9.32, .45)
place(sfx, boing(200, .45), 9.84, .3)
# E 2009, Japan, lights out
place(sfx, pop(560), 11.20, .45)
for i in range(4): place(sfx, thud(150, .06, .3), 12.32 + i * .14)
place(sfx, pop(660), 13.12, .4); place(sfx, whoosh(.3, False), 13.16, .15); place(sfx, pop(500), 13.62, .3)
place(sfx, click(), 14.56, .9); place(sfx, tick(), 14.62, .4); place(sfx, slide(400, 60, .6), 14.62, .3)
# F camera, dial
place(sfx, whoosh(.4), 15.92, .35); place(sfx, thud(90, .25, .5), 16.46); place(sfx, beep(1800, .06), 16.56, .25)
place(sfx, pop(600), 16.80, .4); place(sfx, slide(200, 1500, .42, .6), 16.84, .3)
for i in range(3): place(sfx, beep(1000, .1), 17.22 + i * .14, .35)
place(sfx, pop(760), 17.26, .4); place(sfx, chime(2600, .6), 17.60, .3)
# G reveal on the screen
place(sfx, riser(1.0) * .7, 18.9, .35); place(sfx, sparkle_sfx(), 19.6, .4); place(sfx, chime(1318, 1.0), 19.64, .25)
place(sfx, pop(700), 20.0, .45)
# H thermal zoom
place(sfx, whoosh(.45), 22.15, .3); place(sfx, pop(620), 22.32, .4)
place(sfx, whoosh(.4), 23.62, .25); place(sfx, pop(760), 23.92, .4); place(sfx, sparkle_sfx(), 23.98, .45); place(sfx, chime(1760, 1.0), 24.0, .3)
# I furnace, burger, energy
place(sfx, hp(rng.standard_normal(int(.5 * SR)), 900) * np.exp(-T(int(.5 * SR)) * 6) * .5, 26.14)
for i in range(18): place(sfx, tick(), 26.25 + i * .09 + (i % 3) * .02, .18)
place(sfx, whoosh(.35), 26.42, .3); place(sfx, slide(420, 120, .25), 26.86, .4); place(sfx, plop(300), 26.92, .4)
place(sfx, slide(200, 900, .45, .6), 27.10, .3); place(sfx, chime(1568, 1.0), 27.24, .35)
for i in range(5): place(sfx, beep(900 + i * 150, .05), 27.2 + i * .12, .15)
# J radicals and flashes
for i, tt in enumerate([28.45, 28.60, 28.75, 28.90]): place(sfx, pop(380 + i * 60), tt, .45); place(sfx, boing(240 + i * 30, .3), tt + .02, .15)
place(sfx, pop(700), 28.90, .35)
for i, tt in enumerate([30.64, 31.12, 31.60, 31.90, 32.32]): place(sfx, chime([1318, 1568, 1760, 2093, 2349][i], .9), tt, .35); place(sfx, sparkle_sfx(), tt + .02, .3); place(sfx, thud(120, .08, .3), tt - .02)
place(sfx, sparkle_sfx(), 32.36, .4)
# K clock
place(sfx, pop(520), 32.98, .35)
for i in range(22): place(sfx, tick(), 33.92 + i * .048, .3)
place(sfx, clang(1046, .8) * .4, 34.96)
# L morning to afternoon
place(sfx, pop(520), 35.92, .35); place(sfx, slide(520, 240, .6), 35.98, .22)
place(sfx, whoosh(.6, False), 37.0, .3); place(sfx, slide(300, 900, .5, .6), 37.05, .2)
place(sfx, pop(760), 37.28, .4); place(sfx, sparkle_sfx(), 37.3, .45); place(sfx, chime(1760, 1.0), 38.4, .25)
# M payoff and lights back on (loop)
place(sfx, riser(.8) * .6, 40.9, .3); place(sfx, sparkle_sfx(), 41.9, .35)
place(sfx, slide(900, 300, .5), 42.62, .2)
place(sfx, sparkle_sfx(), 43.28, .45); place(sfx, chime(2093, .7), 43.30, .25)
place(sfx, click(), 43.76, .9)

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
place(music, strings((50, 57, 62, 65), 3.2, .38), 0)
for k, m in enumerate([62, 65, 69, 74, 77, 81]): place(music, glock(m, 1.0, .28), 1.52 + k * .1)
playful(3.12, 10.96, DM, .7, glock_on=False)
sneak(10.96, 18.48, .8)
place(music, strings((50, 57, 62, 66), 2.4, .4), 18.48)
for k, m in enumerate([74, 78, 81, 86]): place(music, glock(m, 1.0, .3), 19.36 + k * .15)
playful(20.8, 32.96, DMAJ, .75, glock_on=True)
playful(32.96, 39.36, DMAJ, .8)
place(music, strings((50, 57, 62, 66), 4.5, .45), 39.36)
for k, m in enumerate([74, 78, 81, 78, 74, 69]): place(music, glock(m, 1.1, .26), 39.6 + k * .6)
for m in (62, 66, 69, 74): place(music, pizz(m - 12, .8, .5), 43.76); place(music, glock(m + 12, 1.3, .25), 43.76)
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
