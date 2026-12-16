"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=9)

# ---- EDIT FROM HERE: set this from the sound brief ----
# Napoleon and the rabbits: the narrator on top, a comic march score written here in numpy
# (pompous brass, pizzicato tiptoe, a galop for the stampede, a music box for the memoir),
# soft paw patter that follows the swarm, and every hand-placed event from film.js.
import numpy as np
from audio_kit import SR, _lp, _hp, _bp
SFX, MUSIC, VOICE = True, True, "vo.mp3"
D = info["dur"]; N = m.N
R = np.random.default_rng(1807)
ar = lambda d: np.arange(int(d * SR)) / SR
nf = lambda v: 440 * 2 ** ((v - 69) / 12)
noise = lambda n: R.standard_normal(n)
lerp = lambda a, b, x: a + (b - a) * x

def fade(s, a=.004, r=.02):
    n = len(s); ai = max(1, min(n, int(a * SR))); ri = max(1, min(n, int(r * SR)))
    s = s.copy(); s[:ai] *= np.linspace(0, 1, ai); s[-ri:] *= np.linspace(1, 0, ri); return s
def saw_ph(ph): return 2 * ((ph / (2 * np.pi)) % 1) - 1
def sq_ph(ph): return np.sign(np.sin(ph)) * .8 + np.sin(ph) * .2

# ---------------- music instruments (all on the music bus) ----------------
mus = m.mus
DRY = .38                                             # effects and beds under the voice
MG = .143                                             # whole score sits about 15 dB under the narrator
def mput(t, s, g=1., p=0.):
    i = int(t * SR)
    if i < 0 or i >= N: return
    j = min(N, i + len(s)); s = s[: j - i] * g * MG
    mus[0][i:j] += s * np.cos((p + 1) * np.pi / 4); mus[1][i:j] += s * np.sin((p + 1) * np.pi / 4)
def tuba(t, v, d, g=1.):
    k = ar(d + .08); f = nf(v); s = np.sin(2 * np.pi * f * k) + .45 * saw_ph(2 * np.pi * f * k) + .3 * np.sin(4 * np.pi * f * k)
    e = np.minimum(1, k / .03) * np.exp(-k * 2.2); mput(t, fade(_lp(s, 700) * e, .004, .06), .34 * g, -.1)
def brass(t, ch, d, g=1., p=0., bright=1800):
    k = ar(d + .1); e = np.minimum(1, k / .025) * (1 - .25 * np.minimum(1, k / .2)); vib = 1 + .004 * np.sin(2 * np.pi * 5.5 * k) * np.minimum(1, k / .3)
    s = sum(saw_ph(2 * np.pi * nf(v) * dt * np.cumsum(vib) / SR) for v in ch for dt in (1, 1.003))
    mput(t, fade(_lp(s, bright) * e, .005, .07), .05 * g, p)
def pizz(t, v, g=1., p=0.):
    k = ar(.45); f = nf(v); s = (np.sin(2 * np.pi * f * k) + .4 * np.sin(4 * np.pi * f * k) + .15 * np.sin(6 * np.pi * f * k)) * np.exp(-k * 11)
    mput(t, fade(_lp(s, 2600), .002, .05), .16 * g, p)
def bell(t, v, g=1., p=0., d=2.2):
    k = ar(d); f = nf(v); s = (np.sin(2 * np.pi * f * k) + .45 * np.sin(2 * np.pi * f * 2.76 * k) * np.exp(-k * 3) + .25 * np.sin(2 * np.pi * f * 5.4 * k) * np.exp(-k * 6)) * np.exp(-k * 2.4)
    mput(t, fade(s, .002, .2), .07 * g, p)
def xylo(t, v, g=1., p=0.):
    k = ar(.35); f = nf(v); s = (np.sin(2 * np.pi * f * k) + .5 * np.sin(2 * np.pi * f * 3.93 * k) * np.exp(-k * 30)) * np.exp(-k * 14)
    mput(t, fade(s, .001, .05), .09 * g, p)
def clar(t, v, d, g=1., p=.15):
    k = ar(d + .05); f = nf(v); s = sq_ph(2 * np.pi * f * k * (1 + .003 * np.sin(2 * np.pi * 5 * k)))
    e = np.minimum(1, k / .02) * np.exp(-k * 1.2); mput(t, fade(_lp(s, 1900) * e, .004, .05), .05 * g, p)
def pad(t0, t1, ch, g=1., lp=1000, trem=0., p=0.):
    k = ar(t1 - t0 + .6); s = sum(saw_ph(2 * np.pi * nf(v) * k * dt + i) for i, v in enumerate(ch) for dt in (1, 1.005, .995))
    e = np.minimum(1, k / .35) * np.clip((t1 - t0 + .6 - k) / .6, 0, 1) * (1 - trem * .5 * (1 + np.sin(2 * np.pi * 13 * k)))
    mput(t0, _lp(s, lp) * e, .02 * g, p)
def kick(t, g=1.):
    k = ar(.45); s = np.sin(2 * np.pi * np.cumsum(50 + 70 * np.exp(-k * 30)) / SR) * np.exp(-k * 8); mput(t, s, .45 * g)
def snare(t, g=1.):
    k = ar(.25); s = _bp(noise(len(k)), 1500, 7000) * np.exp(-k * 22) * .8 + np.sin(2 * np.pi * 200 * k) * np.exp(-k * 30) * .4
    mput(t, s, .22 * g, .1)
def cym(t, g=1., d=2.2):
    k = ar(d); s = (_hp(noise(len(k)), 4500) * .8 + _bp(noise(len(k)), 2200, 6000) * .4) * np.exp(-k * 2.2)
    mput(t, fade(s, .002, .3), .11 * g, .2)
def timp(t, v, g=1.):
    k = ar(1.2); f = nf(v); s = (np.sin(2 * np.pi * f * k) + .5 * np.sin(2 * np.pi * f * 1.5 * k) * np.exp(-k * 4)) * np.exp(-k * 3.2) + _lp(noise(len(k)), 300) * np.exp(-k * 25) * .4
    mput(t, s, .3 * g)
def troll(t0, t1, v, g0, g1, rate=18):
    t = t0
    while t < t1:
        x = (t - t0) / max(1e-3, t1 - t0); timp(t, v, lerp(g0, g1, x) * .5); t += 1 / rate
def sroll(t0, t1, g0, g1, rate=22):
    t = t0
    while t < t1:
        x = (t - t0) / max(1e-3, t1 - t0); snare(t, lerp(g0, g1, x) * .6); t += 1 / rate
def wahwah(t, g=1.):                                  # the deflating trombone on "rabbits"
    for i, (v0, v1, d) in enumerate([(65, 64, .3), (64, 63, .3), (63, 58, .9)]):
        k = ar(d); f = nf(v0) * (nf(v1) / nf(v0)) ** (k / d); ph = 2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 6 * k))) / SR
        s = saw_ph(ph) + saw_ph(ph * 1.004); s = _lp(s, 900) * np.minimum(1, k / .03) * (1 - .3 * (k / d))
        mput(t + i * .32, fade(s, .01, .1), .07 * g, .1)

# chords in B flat
I, IV, V, vi = [58, 62, 65], [63, 67, 70], [60, 65, 69], [62, 67, 70]
ROOT = {tuple(I): 46, tuple(IV): 39, tuple(V): 41, tuple(vi): 43}
def oompah(t0, bars, beat, prog, g=1., stab=False):
    for b in range(bars):
        ch = prog[b % len(prog)]; t = t0 + b * 2 * beat
        tuba(t, ROOT[tuple(ch)], beat * .9, g)
        if stab: brass(t + beat, [v + 12 for v in ch], beat * .45, .7 * g, .2, 1500)
        else:
            for v in ch: pizz(t + beat, v + 12, .55 * g, -.2)
def melody(t0, eighth, notes, inst, g=1.):
    for i, v in enumerate(notes):
        if v is None: continue
        L = 1
        while i + L < len(notes) and notes[i + L] is None and L < 3: L += 1
        if inst == 'clar': clar(t0 + i * eighth, v, eighth * L * .9, g)
        elif inst == 'xylo': xylo(t0 + i * eighth, v, g)
        elif inst == 'brass': brass(t0 + i * eighth, [v], eighth * L * .9, g, .15, 2200)
        elif inst == 'bell': bell(t0 + i * eighth, v, g)

if MUSIC:
    # A. the conqueror: a pompous march that deflates on "rabbits"
    sroll(0, .32, .3, 1); b = .6
    oompah(.32, 4, b, [I, V, IV, V], 1.1, stab=True)
    melody(.32, b / 2, [70, None, 74, 77, 77, None, 75, 74, 74, 75, 77, 79, 77, None, None, None], 'brass', 1.1)
    for i in range(16): snare(.32 + i * b / 2, .35 + .25 * (i % 2 == 0))
    kick(.32); kick(1.52); kick(2.72); kick(3.92); cym(.32, .7)
    wahwah(5.12, 1.2)
    # B. peace at Tilsit: soft chords and bells
    timp(6.45, 46, 1.0); cym(6.47, .5, 3)
    for i, ch in enumerate([IV, I, V, I]): pad(6.3 + i * .85, 6.3 + (i + 1) * .85 + .1, [v - 12 for v in ch], 1.0)
    for i, v in enumerate([70, 74, 77, 82, 79, 75, 70, 74, 77, 81, 77, 72]): bell(6.55 + i * .26, v, .8, (-.3, .3)[i % 2])
    # C. the hunt is set up: a bouncy pizzicato march with a clarinet tune
    b = .5; oompah(9.7, 10, b, [I, V, IV, I], .9)
    tune = [65, None, 70, 74, 72, 69, 65, 69, 67, 70, 75, 70, 74, None, 70, None]
    melody(9.7, .25, tune + tune[:12] + [70, 72, 74, 77] + [77, None, 74, None, 72, None, None, None], 'clar', .9)
    for i in range(10): snare(9.7 + i + .5, .3); snare(9.7 + i + .75, .18)
    # D. the cages: tiptoe, climbing, then nothing at all
    walk = [41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51]
    for i, v in enumerate(walk): pizz(19.9 + i * .49, v + 12, .9, -.2); pizz(19.9 + i * .49 + .245, v + 24 + 7, .45, .25)
    pad(20.7, 25.2, [53, 57, 60], .7, 800, trem=.8); brass(22.34, [58, 62, 65, 70], .25, 1.0, 0, 2400); timp(22.34, 41, .7)
    # E. they ran straight at Napoleon: galop
    b = .395; cym(25.7, 1.2); kick(25.7, 1.2); oompah(25.7, 3, b, [I, V, I], 1.0, stab=True)
    run = [70, 72, 74, 75, 77, 79, 81, 82, 81, 79, 77, 75, 74, 72, 70, 69]
    melody(25.7, b / 4, run + run[::-1] + run, 'xylo', 1.0)
    brass(26.78, [62, 66, 69, 74], .5, 1.6, 0, 2600); cym(26.78, .7)
    # F. the farm: a folk tune, small
    for i in range(6): t = 27.95 + i * .52; pizz(t, [46, 41][i % 2] + 12, .8, -.2); pizz(t + .26, [62, 65, 69, 65][i % 4] + 12, .45, .2)
    melody(28.0, .26, [74, 72, 70, None, 72, 74, 77, None, 75, 74, 72, None], 'bell', .7)
    # G. the rabbit's idea: dreamy bells
    pad(31.0, 34.4, [58, 62, 65], .7, 900)
    for i, v in enumerate([74, 77, 82, 77, 79, 82, 86, 82, 81, 77, 74, 72]): bell(31.1 + i * .27, v, .55, (-.3, .3)[i % 2])
    # H. the swarm: the galop at full size
    b = .395; cym(34.5, 1.3); kick(34.5, 1.2)
    nb_ = int((41.7 - 34.5) / (2 * b)); oompah(34.5, nb_, b, [I, I, V, V, I, IV, V, I], 1.05, stab=True)
    theme = [77, 74, 70, 74, 77, 74, 70, 74, 72, 69, 65, 69, 72, 74, 76, 77, 82, 77, 74, 77, 79, 75, 72, 75, 77, None, 72, None, 70, None, None, None]
    melody(34.5, b / 2, theme + theme[:len(theme)], 'xylo', 1.0)
    for i in range(int((41.7 - 34.5) / (b / 2))): snare(34.5 + i * b / 2, .45 if i % 2 else .25)
    for t in (36.3, 38.5): cym(t, .6)
    # I. the emperor's decision: tremolo and a timpani roll
    pad(41.7, 45.3, [55, 58, 62], 1.1, 1100, trem=1.0); pad(43.4, 45.3, [51, 55, 58], .8, 900, trem=1.0)
    troll(41.9, 45.2, 43, .2, 1.0); brass(45.3, [55, 58, 62, 67], .18, 1.6, 0, 2400); brass(45.55, [55, 58, 62, 67], .4, 1.8, 0, 2400); timp(45.3, 43, 1.2); timp(45.55, 43, 1.4)
    # J. the retreat: the fastest galop, ending on the door slam
    b = .341; cym(45.62, 1.0); nb_ = int((50.4 - 45.62) / (2 * b)); oompah(45.62, nb_, b, [I, V, I, V, IV, V, I, V], 1.0, stab=True)
    chrom = list(range(70, 86)) + list(range(85, 69, -1))
    melody(45.62, b / 4, (chrom * 3)[: int((50.4 - 45.62) / (b / 4))], 'xylo', .85)
    for i in range(int((50.4 - 45.62) / (b / 2))): snare(45.62 + i * b / 2, .5 if i % 2 else .3)
    cym(50.45, 1.1); kick(50.45, 1.3)
    for i, v in enumerate([46, 45, 44, 41]): tuba(50.6 + i * .16, v, .15 if i < 3 else .45, .9)
    # K. years later: a music box, and a wink at the end
    for i, v in enumerate([74, 77, 82, 72, 75, 81, 70, 74, 77, 74, 72, 70, 69, 72, 77]): bell(51.15 + i * .29, v + 12, .45, (-.2, .2)[i % 2], 1.6)
    pad(51.1, 55.2, [46, 58, 62], .5, 700)
    for v in (70, 74, 77, 82): bell(54.3, v + 12, .55, 0, 2.6)
    cym(54.3, .35, 2.5)

# ---------------- effects ----------------
def thump(t, g=.2, pan=0., lo=900):                     # a paw on grass
    k = ar(.09); s = _lp(noise(len(k)), lo) * np.exp(-k * 60) + np.sin(2 * np.pi * 85 * k) * np.exp(-k * 45) * .8
    m.put(t, s, g, pan, .08)
def patter(t0, t1, rate, g, seed):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        thump(t, g * r.uniform(.4, 1), r.uniform(-.7, .7), r.uniform(500, 1400)); t += r.exponential(1 / rate)
def boing(t, g=.2, pan=0.):
    k = ar(.45); f = 220 * (1 + 1.6 * k / .45) * (1 + .18 * np.sin(2 * np.pi * 16 * k) * np.exp(-k * 5))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-k * 6); m.put(t, fade(s, .003, .05), g, pan, .2)
def horn(t, g=.3):                                       # a hunting call from off to the right
    for i, (v, d) in enumerate([(65, .18), (69, .18), (72, .3), (69, .14), (72, .14), (77, .6)]):
        st = t + sum(x[1] for x in [(65, .18), (69, .18), (72, .3), (69, .14), (72, .14), (77, .6)][:i])
        k = ar(d + .05); f = nf(v); ph = 2 * np.pi * f * k * (1 + .005 * np.sin(2 * np.pi * 5 * k))
        s = (saw_ph(ph) + .6 * np.sin(ph)) * np.minimum(1, k / .03) * np.exp(-k * .8)
        m.put(st, fade(_lp(s, 1600), .01, .06), g, .55, .6)
def paper(t, g=.12, d=.4):
    k = ar(d); s = _bp(noise(len(k)), 2000, 7000) * (np.abs(np.sin(2 * np.pi * 9 * k)) ** 3) * np.exp(-k * 3)
    m.put(t, s, g, -.2, .15)
def coins(t, g=.12, pan=.1):
    r = np.random.default_rng(int(t * 100))
    for i in range(7):
        k = ar(.25); f = r.uniform(3200, 6400); s = np.sin(2 * np.pi * f * k) * np.exp(-k * r.uniform(18, 35)) + .3 * np.sin(2 * np.pi * f * 1.5 * k) * np.exp(-k * 40)
        m.put(t + i * r.uniform(.02, .05), s, g * r.uniform(.5, 1), pan, .15)
def bubble(t, g=.14):
    k = ar(.09); s = np.sin(2 * np.pi * np.cumsum(300 + 900 * k / .09) / SR) * np.exp(-k * 25); m.put(t, s, g, .2, .2)
def ding(t, g=.12):
    k = ar(1.4); s = (np.sin(2 * np.pi * 1568 * k) + .4 * np.sin(2 * np.pi * 1568 * 2.7 * k) * np.exp(-k * 5)) * np.exp(-k * 3)
    m.put(t, s, g, .25, .3)
def shoo(t, g=.11, pan=0.):                              # "shhh!": the men waving the rabbits off
    d = R.uniform(.28, .42); k = ar(d); e = np.sin(np.pi * k / d) ** .7
    m.put(t, _bp(noise(len(k)), 2300, 7200) * e, g, pan, .3)
    k2 = ar(.12); m.put(t + d - .04, _bp(noise(len(k2)), 300, 900) * np.exp(-k2 * 20), g * .5, pan, .2)
def scratch(t, g=.06, pan=0.):
    k = ar(.12); m.put(t, _bp(noise(len(k)), 2500, 8000) * np.exp(-k * 30) * (1 + np.sin(2 * np.pi * 70 * k)), g, pan, .1)
def gulp(t, g=.16):
    k = ar(.2); s = np.sin(2 * np.pi * np.cumsum(420 * np.exp(-k * 7)) / SR) * np.exp(-k * 14); m.put(t, s, g, 0, .1)
def birds(t0, t1, g=.035, seed=3):
    r = np.random.default_rng(seed); t = t0
    while t < t1:
        f0 = r.uniform(2800, 4600); n = r.integers(2, 5); pan = r.uniform(-.8, .8)
        for j in range(n):
            k = ar(.07); f = f0 * (1 + .35 * np.sin(np.pi * k / .07)); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * k / .07)
            m.put(t + j * .09, s, g, pan, .4)
        t += r.uniform(.9, 2.6)
def water(t0, t1, g=.1):
    n = int((t1 - t0) * SR); k = np.arange(n) / SR
    s = _bp(noise(n), 150, 900) * (.6 + .4 * np.sin(2 * np.pi * .6 * k)) + _bp(noise(n), 1500, 4000) * .15 * (np.sin(2 * np.pi * 1.3 * k) > .7)
    m.put(t0, fade(s, .3, .3), g, 0, .2)
def quill(t0, t1, g=.05):
    t = t0; r = np.random.default_rng(5)
    while t < t1:
        d = r.uniform(.08, .22); k = ar(d); s = _bp(noise(len(k)), 3000, 9000) * np.sin(np.pi * k / d) * (1 + .5 * np.sin(2 * np.pi * 40 * k))
        m.put(t, s, g, .25, .1); t += d + r.uniform(.03, .12)
def crackle(t0, t1, g=.04):
    r = np.random.default_rng(8); t = t0
    while t < t1:
        k = ar(.02); m.put(t, _hp(noise(len(k)), 2000) * np.exp(-k * 200), g * r.uniform(.3, 1), -.4, .2); t += r.exponential(.18)
def hooves(t0, t1, g=.22):
    t = t0; i = 0
    while t < t1:
        m.sfx("impactwood-medium-00%d" % (i % 5), t, 1.15, 2600, g * (1 - .5 * (t - t0) / (t1 - t0)), -.4, .3); t += (.13, .21)[i % 2]; i += 1

if SFX:
    m.wind_bed([(0, .35), (6.1, .35), (6.25, 0), (D, 0)])
    m.crowd(0, 6.2, .05)
    water(6.2, 9.75, .12)
    m.air_bed([(0, 0), (9.6, 0), (9.75, 1.2), (27.85, 1.2), (27.95, 1), (31, 1), (31.05, 1.2), (50.95, 1.2), (51.05, 0), (D, 0)])
    birds(9.8, 27.8, .03, 3); birds(28, 31, .04, 4); birds(31.1, 50.8, .025, 5)
    m.room_bed([(0, 0), (50.95, 0), (51.05, .5), (D, .5)])
    crackle(51.0, D - .3, .05)
    # paws: a few at the cages, a stampede, milling, the swarm and the chase
    patter(21.0, 22.6, 6, .1, 1); patter(25.75, 28.2, 38, .16, 2); patter(28.2, 34.5, 10, .1, 3); patter(31.0, 34.5, 8, .12, 4)
    patter(34.5, 45.5, 30, .15, 5); patter(45.55, 48.6, 40, .17, 6); patter(48.6, 50.6, 30, .16, 7)
    for t in info["plants"].get("run", []): m.step(t, -.2, .3, "grass")
    for e in info["events"]:
        t, k, p, g = e["t"], e["k"], e.get("p", 0), e.get("g", 1)
        if k == "whoosh": m.whoosh(t, 0, .9, .22)
        elif k == "hop": thump(t, .25 * g, .4)
        elif k == "boing": boing(t, .16 * g, .2)
        elif k == "title": m.sfx("impactsoft-heavy-001", t, .7, 500, .3, 0, .4)
        elif k == "cloth": m.cloth(t, 0, .12)
        elif k == "clasp": m.sfx("impactsoft-medium-002", t, 1.0, 1800, .25, 0, .2); m.cloth(t + .05, 0, .1)
        elif k == "cheer": m.cloth(t, .1, .12)
        elif k == "horn": horn(t, .2)
        elif k == "bow": m.cloth(t, -.3, .12)
        elif k == "paper": paper(t)
        elif k == "latch": m.sfx("metallatch", t, .9, 4000, .22, p, .3)
        elif k == "thunk": m.sfx("impactwood-medium-00%d" % (int(t * 10) % 5), t, .8, 1800, .3, p, .35); m.sfx("creak%d" % (1 + int(t * 10) % 3), t - .25, 1.1, 2400, .08, p, .3)
        elif k == "gunup": m.cloth(t, .2, .14); m.cloth(t + .12, .35, .1)
        elif k == "click": m.sfx("metalclick", t, 1.0, 5000, .22, .3, .25)
        elif k == "stampede": m.whoosh(t + .3, .3, 1.2, .2)
        elif k == "gasp": m.whoosh(t, -.1, .5, .18)
        elif k == "coins": coins(t)
        elif k == "thought": bubble(t)
        elif k == "ding": ding(t)
        elif k == "swarm": pass
        elif k == "scrabble": pass
        elif k == "claw": scratch(t, .07, (-.3, .3)[int(t * 10) % 2])
        elif k == "shoo": shoo(t, .1, p)
        elif k == "gulp": gulp(t)
        elif k == "plop": thump(t + .38, .18, -.1)
        elif k == "leap": m.whoosh(t, -.3, .5, .2)
        elif k == "thudin": m.sfx("impactwood-medium-00%d" % (int(t * 10) % 5), t, .7, 900, .3 * g, -.3, .3); m.sfx("creak1", t + .02, 1.3, 2000, .06 * g, -.3, .3)
        elif k == "slam": m.door_stop(t, -.3)
        elif k == "hooves": hooves(t, 51.6, .2)
        elif k == "quill": quill(t, 52.9, .06)
if VOICE:
    m.voice(VOICE, at=.5, gain_db=-1.5)
v_rms = float(np.sqrt(np.mean(m.vo[m.vo != 0] ** 2))) if m.vo.any() else 0
mu = (mus[0] + mus[1]) / 2; mu_rms = float(np.sqrt(np.mean(mu[np.abs(mu) > 1e-5] ** 2))) if np.abs(mu).max() > 0 else 0
m.dry[0] *= DRY; m.dry[1] *= DRY; m.wet *= DRY
dr = (m.dry[0] + m.dry[1]) / 2; print("dry peak", round(float(np.abs(dr).max()), 3)); dr_rms = float(np.sqrt(np.mean(np.tanh(dr / max(np.abs(dr).max(), 1.2) * 2.2) ** 2))) * .72
print("sfx/voice dB", round(20 * np.log10(dr_rms * .55 / max(v_rms, 1e-9)), 1))
print("voice peak", round(float(np.abs(m.vo).max()), 3), "voice rms", round(v_rms, 4), "music rms", round(mu_rms, 4), "music/voice dB", round(20 * np.log10(max(mu_rms * .55, 1e-9) / max(v_rms, 1e-9)), 1))
# ---- TO HERE ----
m.write("audio.wav")

# Final level for Shorts: a gentle compressor and limiter, then a two-pass loudness match
# to -16 LUFS with true peak under -1.5 dBFS.
import json as _json, re as _re, subprocess as _sp
from common import ffmpeg as _ff
_pre = "acompressor=threshold=-24dB:ratio=3:attack=5:release=160:makeup=4dB,alimiter=limit=0.7:attack=3:release=80:level=false"
_ln = "loudnorm=I=-16:TP=-1.5:LRA=11"
_r = _sp.run([_ff(), "-hide_banner", "-i", "audio.wav", "-af", f"{_pre},{_ln}:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
_m = _json.loads(_r[_r.rfind("{"):_r.rfind("}") + 1])
_two = f"{_ln}:measured_I={_m['input_i']}:measured_TP={_m['input_tp']}:measured_LRA={_m['input_lra']}:measured_thresh={_m['input_thresh']}:offset={_m['target_offset']}:linear=true"
_sp.run([_ff(), "-y", "-loglevel", "error", "-i", "audio.wav", "-af", f"{_pre},{_two}", "-ar", "44100", "-c:a", "pcm_s16le", "audio_n.wav"], check=True)
os.replace("audio_n.wav", "audio.wav")
_r = _sp.run([_ff(), "-hide_banner", "-i", "audio.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
_t = _r[_r.rfind("Summary:"):]
print("final level", _re.findall(r"I:\s+(-?[\d.]+) LUFS", _t), "peak", _re.findall(r"Peak:\s+(-?[\d.]+)", _t))
