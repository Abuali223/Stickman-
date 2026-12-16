"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=9)

# ---- EDIT FROM HERE: set this from the sound brief ----
# Rooftop duel: synthesized energy sounds on every event, real CC0 impacts under them,
# an action score written here in numpy (drums, bass, stabs, pads, risers), and one shouted line.
import numpy as np
from audio_kit import SR, _lp, _hp, _bp
SFX, MUSIC, VOICE = True, True, "line.mp3"
D = info["dur"]; N = m.N
R = np.random.default_rng(21)
ar = lambda d: np.arange(int(d * SR)) / SR
nf = lambda v: 440 * 2 ** ((v - 69) / 12)
noise = lambda n: R.standard_normal(n)

def fade(s, a=.004, r=.02):
    n = len(s); ai = max(1, min(n, int(a * SR))); ri = max(1, min(n, int(r * SR)))
    s = s.copy(); s[:ai] *= np.linspace(0, 1, ai); s[-ri:] *= np.linspace(1, 0, ri); return s

def sweep(f0, f1, d, geo=True):
    f = np.geomspace(f0, f1, int(d * SR)) if geo else np.linspace(f0, f1, int(d * SR))
    return 2 * np.pi * np.cumsum(f) / SR

def saw_ph(ph): return 2 * ((ph / (2 * np.pi)) % 1) - 1

# ---------------- effects ----------------
def crackle(t, d, g, pan=0., rate=45, lo=1800, seed=1, wet=.2):
    n = int(d * SR); r = np.random.default_rng(seed); s = np.zeros(n + 900)
    for _ in range(max(1, int(d * rate))):
        st = int(r.integers(0, max(1, n))); ln = int(r.integers(60, 800)); a = r.uniform(.25, 1)
        s[st:st + ln] += r.standard_normal(ln) * np.exp(-np.arange(ln) / (ln / 4)) * a
    m.put(t, fade(_hp(s, lo), .005, .03), g, pan, wet)

def zap(t, d, f0, f1, g, pan=0.):
    k = ar(d); ph = sweep(f0, f1, d); s = saw_ph(ph) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 37 * k)))
    m.put(t, fade(_bp(s, 250, 5000) * np.exp(-k * 2 / d), .003, .05), g, pan, .2)

def crack(t, g=1., pan=0.):                          # lightning: a dry snap, a bright tear and a short rumble
    k = ar(1.6); n = noise(len(k))
    s = _hp(n, 500) * np.exp(-k * 38) * 1.3 + _bp(n, 120, 900) * np.exp(-k * 7) * .5 + _lp(noise(len(k)), 130) * np.exp(-k * 2.2) * np.minimum(1, k / .05) * 1.6
    m.put(t, s, g, pan, .35); crackle(t, .35, .5 * g, pan, rate=120, seed=int(t * 100))

def boom(t, g=1., pan=0., tail=2.2, low=40):         # energy explosion body
    k = ar(tail); n = noise(len(k))
    s = _lp(n, 160) * np.exp(-k * 2.6) * 2.6 + np.sin(2 * np.pi * (low + 70 * np.exp(-k * 14)) * k) * np.exp(-k * 3.2) * 1.4 + _bp(n, 400, 2500) * np.exp(-k * 9) * .5
    m.put(t, fade(s, .002, .3), g, pan, .5)

def whoom(t, d, g, pan0=0., pan1=0., lo=160, hi=1100):
    k = ar(d); x = k / d; e = np.sin(np.pi * x) ** 1.4; s = _bp(noise(len(k)), lo, hi) * e
    half = len(s) // 2
    m.put(t, s[:half], g, pan0, .3); m.put(t + half / SR, s[half:], g, pan1, .3)

def debris(t, n, g, seed):
    r = np.random.default_rng(seed)
    for i in range(n):
        m.sfx(f"impactplate-light-00{int(r.integers(0, 5))}", t + .08 + r.uniform(0, .7), r.uniform(.6, .95), 3500, g * r.uniform(.4, 1), r.uniform(-.6, .6), .3)

def hum(t0, t1, f, g, trem=6., pan=0., kind="red"):
    k = ar(t1 - t0); ph = 2 * np.pi * f * k
    if kind == "red": s = np.sin(ph) + .6 * np.sin(1.5 * ph + .3) + .3 * saw_ph(.5 * ph)
    else: s = saw_ph(ph) * .5 + np.sin(2 * ph) * .4
    s = _lp(s, 900 if kind == "red" else 2400) * (1 + .35 * np.sin(2 * np.pi * trem * k))
    m.put(t0, fade(s, .25, .25), g, pan, .1)

def scrape(t, d, g):
    k = ar(d); grit = np.abs(_lp(noise(len(k)), 40)); grit /= grit.max() + 1e-9
    m.put(t, fade(_bp(noise(len(k)), 700, 4200) * (.3 + grit) * np.exp(-k * .8), .01, .15), g, 0, .15)

# ---------------- the score ----------------
mus = [np.zeros(N), np.zeros(N)]
def mput(t, s, g=1., p=0.):
    i = int(t * SR)
    if i < 0 or i >= N: return
    j = min(N, i + len(s)); s = s[: j - i] * g
    mus[0][i:j] += s * np.cos((p + 1) * np.pi / 4); mus[1][i:j] += s * np.sin((p + 1) * np.pi / 4)

def kick(t, g=1.):
    k = ar(.5); s = np.sin(2 * np.pi * np.cumsum(46 + 90 * np.exp(-k * 32)) / SR) * np.exp(-k * 7) + _hp(noise(len(k)), 3000) * np.exp(-k * 250) * .25
    mput(t, s, .9 * g)
def snare(t, g=1.):
    k = ar(.35); s = _bp(noise(len(k)), 1300, 7500) * np.exp(-k * 17) * .9 + np.sin(2 * np.pi * 185 * k) * np.exp(-k * 28) * .55
    mput(t, s, .55 * g, .05)
def hat(t, g=1., op=False):
    k = ar(.3); s = _hp(noise(len(k)), 7500) * np.exp(-k * (13 if op else 60))
    mput(t, s, .22 * g, -.25)
def tom(t, f0, g=1., p=0.):
    k = ar(.6); s = np.sin(2 * np.pi * np.cumsum(f0 * (1 + .6 * np.exp(-k * 22))) / SR) * np.exp(-k * 6)
    mput(t, s, .7 * g, p)
def crash(t, g=1.):
    k = ar(2.8); n = noise(len(k)); s = (_hp(n, 4200) * .8 + _bp(n, 2000, 6000) * .4) * np.exp(-k * 1.8)
    mput(t, fade(s, .002, .4), .3 * g, .2); mput(t + .011, fade(_hp(noise(len(k)), 4200) * np.exp(-k * 1.8), .002, .4), .2 * g, -.3)
def bass(t, v, d, g=1.):
    k = ar(d); f = nf(v); s = saw_ph(2 * np.pi * f * k) + saw_ph(2 * np.pi * f * 1.006 * k + 1) + .7 * np.sin(2 * np.pi * f * .5 * k)
    mput(t, fade(_lp(s, 520) * np.exp(-k * 3.5), .004, .03), .3 * g)
def stab(t, ch, d, g=1., lp=2300):
    k = ar(d); s = sum(saw_ph(2 * np.pi * nf(v) * k * dt) for v in ch for dt in (1, 1.004, .997))
    mput(t, fade(_lp(s, lp) * np.exp(-k * 3.2), .003, .08), .055 * g)
def pad(t0, t1, ch, g=1., lp=900, p=0.):
    k = ar(t1 - t0 + .8); s = sum(saw_ph(2 * np.pi * nf(v) * k * dt + i) for i, v in enumerate(ch) for dt in (1, 1.005, .995))
    e = np.minimum(1, k / .45) * np.clip((t1 - t0 + .8 - k) / .8, 0, 1)
    mput(t0, _lp(s, lp) * e, .035 * g, p)
def braam(t, v, g=1., d=3.0):
    k = ar(d); s = sum(saw_ph(2 * np.pi * nf(x) * k * dt) for x in (v - 12, v, v + 7) for dt in (1, 1.007, .993))
    op = np.minimum(1, k / .25) * np.exp(-k * .9)
    s = _lp(s, 260) * (1 - op) + _lp(s, 1500) * op
    mput(t, fade(s * np.exp(-k * 1.1), .03, .5), .09 * g)
def riser(t0, t1, g=1., f0=180, f1=1400):
    d = t1 - t0; k = ar(d); x = k / d
    s = np.sin(sweep(f0, f1, d)) * .35 + _hp(noise(len(k)), 1500) * x * .5 + saw_ph(sweep(f0 / 2, f1 / 2, d)) * .15
    mput(t0, s * x ** 2, .5 * g)
def roll(t0, t1, g0, g1, r0=8, r1=24):
    t = t0
    while t < t1:
        x = (t - t0) / (t1 - t0); snare(t, lerp(g0, g1, x) * .6); t += 1 / lerp(r0, r1, x)
def pluck(t, v, g=1., p=0.):
    k = ar(2.2); f = nf(v); s = (np.sin(2 * np.pi * f * k) + .3 * np.sin(4 * np.pi * f * k) + .1 * np.sin(6 * np.pi * f * k)) * np.exp(-k * 2.6)
    mput(t, fade(_lp(s, 3000), .004, .1), .12 * g, p)
lerp = lambda a, b, x: a + (b - a) * x

DM, BB, CC, AA, FF, DD, GM = [50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52], [53, 57, 60], [50, 54, 57], [55, 58, 62]
ROOT = {id(DM): 38, id(BB): 34, id(CC): 36, id(AA): 33, id(FF): 41, id(DD): 38, id(GM): 43}
B = 60 / 128; BAR = 4 * B

def groove(t0, t1, prog, g=1., hats16=False, bass16=False, stabs=True, padg=1.):
    """Full kit + bass + stabs + pad on a 128 bpm grid starting at t0."""
    t, n = t0, 0
    while t < t1 - .05:
        ch = prog[n % len(prog)]; rt = ROOT[id(ch)]; e = min(t1, t + BAR)
        pad(t, e, ch, padg * g, 1100)
        if stabs: stab(t, [v + 12 for v in ch], .5, g)
        for q in range(16):
            tt = t + q * B / 4
            if tt >= t1 - .02: break
            if q in (0, 6, 8, 11): kick(tt, g * (1 if q in (0, 8) else .75))
            if q in (4, 12): snare(tt, g)
            if q % 2 == 0 or hats16: hat(tt, g * (.9 if q % 4 == 0 else .55), op=(q == 14))
            if (q % 2 == 0) or bass16: bass(tt, rt + (12 if q in (6, 14) else 0), B / (4 if bass16 else 2) * .9, g)
        t += BAR; n += 1

if MUSIC:
    # 0-4.9 night, a dark pad and a swell into the landing
    pad(.3, 4.9, [38, 45, 50], .9, 420)
    riser(3.4, 4.9, .7, 90, 900)
    # 4.9 landing: braam and hit, then a tense ostinato
    braam(4.9, 38, 1.2); kick(4.9, 1.3); crash(4.9, .8)
    t = 5.4
    for ch, n in [(DM, 2), (BB, 1)]:
        for _ in range(n):
            pad(t, t + BAR, ch, .7, 650)
            for q in range(8): bass(t + q * B / 2, ROOT[id(ch)], B / 2 * .85, .55)
            tom(t + 2 * B, 95, .35, .3); t += BAR
    # 9.5 the villain wakes: low braam, toms, hats come in
    braam(9.5, 34, 1.0)
    t = 9.5
    for i, ch in enumerate([BB, CC]):
        pad(t, t + BAR, ch, .8, 800)
        for q in range(8):
            bass(t + q * B / 2, ROOT[id(ch)], B / 2 * .85, .7)
            hat(t + q * B / 2, .45 if q % 2 else .7)
        tom(t, 110, .6, -.3); tom(t + 1.5 * B, 95, .55, .3); tom(t + 3 * B, 82, .6, 0); t += BAR
    pad(t, 14.1, AA, .9, 900)
    for q in range(int((14.1 - t) / (B / 2))):
        bass(t + q * B / 2, 33, B / 2 * .85, .75); hat(t + q * B / 2, .7)
    roll(12.9, 14.05, .2, .7, 6, 14)
    # 14.1-16.45 the charge and the line: the drums step aside, a riser carries it, a roll slams into "go"
    pad(14.1, 16.45, [45, 52, 57, 61], 1.0, 1000)
    riser(14.1, 16.42, 1.0, 120, 1600)
    roll(15.95, 16.43, .5, 1.0, 12, 30)
    # 16.45-29.7 the fight
    braam(16.45, 38, 1.1); crash(16.45, 1.0)
    groove(16.45, 27.2, [DM, BB, CC, AA], 1.0)
    for i, tt in enumerate(np.arange(27.2, 28.3, B / 2)): tom(tt, [130, 115, 100, 88, 78, 70, 64, 58, 54][min(i, 8)], .7, .4 - .1 * i)
    kick(28.32, 1.4); crash(28.32, 1.0); braam(28.32, 34, 1.0)
    groove(28.32 + B, 29.7, [BB], .85, stabs=False)
    for tt in (20.36, 24.8): crash(tt, .8); kick(tt, 1.2)
    # 29.7-35 he is down: drums stop, a heartbeat, a slow falling line, then hope at the spark
    pad(29.75, 33.6, [38, 45, 50, 53], 1.0, 520)
    for tt in np.arange(30.2, 33.5, 1.05): kick(tt, .5); kick(tt + .24, .32)
    for i, v in enumerate([69, 65, 62, 64, 60, 57]): pluck(30.3 + i * .55, v, .8, .2 * ((-1) ** i))
    pad(33.6, 35.1, [46, 53, 58, 62], 1.0, 800)
    for i, v in enumerate([62, 65, 69, 74]): pluck(33.6 + i * .22, v, 1.0, -.2 + .13 * i)
    # 35-38.9 power-up: a riser, a pulse, and a build that climbs to D major
    riser(35.0, 35.9, .9, 100, 1200)
    braam(35.9, 38, 1.3); kick(35.9, 1.4); crash(35.9, .9)
    t = 35.9 + B
    for ch in [BB, CC]:
        pad(t, t + BAR, ch, 1.0, 1300)
        for q in range(8): bass(t + q * B / 2, ROOT[id(ch)], B / 2 * .85, .8); kick(t + q * B / 2, .55 if q % 2 else .8)
        t += BAR
    roll(36.8, 38.85, .3, 1.0, 8, 28); riser(37.4, 38.88, .9, 200, 2000)
    # 38.9-44.1 the beam clash: everything, double-time
    braam(38.9, 38, 1.4); crash(38.9, 1.0)
    groove(38.9, 43.0, [DM, BB, CC], 1.1, hats16=True, bass16=True)
    pad(43.0, 44.1, DD, 1.2, 1600); roll(43.0, 44.08, .5, 1.2, 10, 32); riser(43.0, 44.08, 1.0, 250, 2400)
    # 44.1 the blast; a breath of silence; then calm
    braam(44.1, 38, 1.5, 4.0); kick(44.1, 1.6); crash(44.1, 1.2)
    pad(45.2, 48.5, [38, 45, 50, 53], .8, 480)
    # 49.6-54 the hero walks to the edge: a warm resolve that lands on D major
    pad(49.6, 51.4, BB, .8, 900); pad(51.4, 52.6, CC, .9, 1000); pad(52.6, D, [50, 54, 57, 62], 1.0, 1200)
    for i, v in enumerate([62, 65, 70, 69, 67, 69, 74]): pluck(49.8 + i * .45, v, .7, -.25 + .08 * i)
    kick(52.6, .7); crash(52.6, .5)
    pk = max(np.abs(mus[0]).max(), np.abs(mus[1]).max(), 1e-6)
    duck = m.curve([(0, 1), (14.35, 1), (14.5, .42), (15.95, .42), (16.2, 1), (D, 1)])
    for ch in range(2): m.mus[ch] += mus[ch] / pk * .5 * duck

if SFX:
    m.wind_bed([(0, .55), (4.9, .4), (16.4, .25), (29.7, .45), (35, .25), (44.6, .4), (D, .6)])
    m.street_bed([(0, .6), (D, .6)])
    hum(9.5, 44.12, 55, .08, 5.5, .2, "red"); hum(31.2, 35.1, 49, .12, 7, .1, "red")
    for a, b in [(5.0, 14.1), (18.8, 35.0), (46.0, 49.5)]: crackle(a, b - a, .05, -.15, rate=9, seed=int(a * 10))
    hum(35.9, 44.12, 92, .06, 9, -.2, "blue")
    for t in info["plants"].get("hero", []): m.step(t, -.2, .26, "concrete")
    for t in info["plants"].get("vil", []): m.step(t, .25, .3, "concrete"); m.sfx("impactsoft-medium-001", t, .55, 500, .12, .25, .2)
    for e in info["events"]:
        t, k = e["t"], e["k"]
        if k == "thunder": m.thunder(t, .42, -.3)
        elif k == "streak":
            k2 = ar(.95); m.put(t, fade(np.sin(sweep(2200, 260, .95)) * np.minimum(1, k2 / .3), .01, .05), .07, -.1, .2)
            crackle(t, .9, .25, -.1, rate=70, seed=3); m.whoosh(t + .8, 0, .7, .5)
        elif k == "land":
            boom(t, .9, 0, 2.4, 36); m.sfx("impactmetal-heavy-002", t, .5, 1800, .5, 0, .4); m.sfx("impactsoft-heavy-001", t, .55, 600, .7, 0, .3)
            crackle(t, .6, .45, 0, rate=160, seed=5); debris(t, 6, .18, 7)
        elif k == "crackle": crackle(t, .3, .22, -.2, rate=60, seed=int(t * 10))
        elif k == "aura": whoom(t - .1, 1.4, .25, .4, .4, 60, 400)
        elif k == "charge":
            k2 = ar(2.35); s = saw_ph(sweep(70, 260, 2.35)) * (k2 / 2.35) ** 1.5
            m.put(t, fade(_bp(s, 150, 3000), .05, .08), .3, -.1, .15); crackle(t + .15, 2.2, .3, -.1, rate=90, seed=8)
        elif k == "go": m.whoosh(t + .1, 0, .6, .35)
        elif k == "gather": whoom(t - .05, .4, .3, .3, .3, 200, 1500)
        elif k == "gather2":
            k2 = ar(.95); m.put(t, fade(np.sin(sweep(60, 240, .95)) * (k2 / .95) ** 2, .02, .02), .4, .3, .2); whoom(t, .95, .3, .3, .3, 100, 900)
        elif k == "wave":
            k2 = ar(1.3); s = (_lp(noise(len(k2)), 500) * 1.4 + _bp(noise(len(k2)), 300, 2400) * .5) * np.minimum(1, k2 / .08) * (1 - .3 * k2 / 1.3)
            half = len(s) // 2; m.put(t, s[:half], .45, .4, .3); m.put(t + half / SR, s[half:], .45, -.4, .3)
        elif k == "orb":
            k2 = ar(.95); s = np.sin(2 * np.pi * (170 + 25 * np.sin(2 * np.pi * 13 * k2)) * k2) + _bp(noise(len(k2)), 300, 1500) * .6
            half = len(s) // 2; m.put(t, fade(s[:half], .02, .01), .3, .3, .25); m.put(t + half / SR, fade(s[half:], .01, .05), .3, -.4, .25)
        elif k == "jump": m.whoosh(t + .15, 0, .5, .3); m.cloth(t, 0, .1)
        elif k == "land2": m.sfx("impactsoft-medium-002", t, .7, 900, .5, 0, .25); m.step(t + .03, 0, .25, "concrete")
        elif k == "burst": boom(t, .45, -.4, 1.4, 50); crackle(t, .4, .3, -.4, rate=100, seed=int(t * 10)); m.sfx("impactpunch-heavy-001", t, .7, 1500, .35, -.4, .3)
        elif k == "spin": m.whoosh(t + .2, .3, .45, .4); m.whoosh(t + .4, .3, .35, .3)
        elif k == "bolt": crack(t, .9, -.1)
        elif k == "hit": m.sfx("impactmetal-heavy-001", t, .65, 2600, .55, .4, .35); debris(t, 5, .2, 11)
        elif k == "deflect": m.sfx("impactmetal-light-002", t, 1.1, 6000, .35, .1, .4); zap(t, .4, 2000, 600, .2, .1)
        elif k == "boom":
            boom(t, 1.1, 0, 2.8, 34); crack(t, .6, 0); m.sfx("impactpunch-heavy-003", t, .55, 1600, .6, 0, .4); m.sfx("impactmetal-heavy-004", t, .45, 1400, .5, 0, .5)
        elif k == "slam":
            boom(t, 1.1, .3, 2.6, 32); m.sfx("impactsoft-heavy-003", t, .5, 700, .8, .3, .3); m.sfx("impactwood-heavy-002", t, .45, 1500, .5, .3, .3); debris(t, 9, .22, 13)
            k2 = ar(1.25); m.put(t, (_lp(noise(len(k2)), 420) * 1.3) * np.exp(-k2 * 1.2), .4, -.1, .3)
        elif k == "shield":
            k2 = ar(1.27); s = np.sin(2 * np.pi * (330 + 12 * np.sin(2 * np.pi * 9 * k2)) * k2) + .4 * np.sin(2 * np.pi * 660 * k2)
            m.put(t, fade(_bp(s, 200, 3000), .08, .15), .18, -.2, .3); zap(t, .25, 400, 1800, .25, -.2)
        elif k == "shieldhit":
            m.sfx("impactmetal-heavy-003", t, .55, 2200, .6, -.2, .4); boom(t, .55, -.2, 1.4, 45)
            k2 = ar(.85); m.put(t, fade(_lp(noise(len(k2)), 700) * 1.2, .01, .1), .35, 0, .2); crackle(t, .85, .35, -.1, rate=120, seed=17)
        elif k == "scrape": scrape(t, .9, .35)
        elif k == "kneel": m.sfx("impactsoft-medium-003", t + .3, .65, 700, .3, -.3, .2); m.cloth(t + .2, -.3, .12)
        elif k == "spark": zap(t, .3, 900, 2400, .16, -.2); crackle(t, .35, .25, -.2, rate=70, seed=int(t * 10))
        elif k == "power":
            k2 = ar(.9); m.put(t, fade(np.sin(sweep(80, 700, .9)) * (k2 / .9) ** 2 + _hp(noise(len(k2)), 2000) * (k2 / .9) ** 3 * .4, .02, .01), .35, 0, .3)
            crackle(t, .9, .3, 0, rate=110, seed=19)
        elif k == "pulse": boom(t, .8, 0, 2.2, 38); whoom(t, 1.2, .4, -.3, .3, 90, 900); crackle(t, .5, .4, 0, rate=150, seed=23)
        elif k == "beam":
            d = 44.12 - t; k2 = ar(d); ramp = np.minimum(1, k2 / .15) * (1 + .5 * np.clip((k2 - (43.3 - t)) / .8, 0, 1))
            blue = _bp(saw_ph(2 * np.pi * 110 * k2) + saw_ph(2 * np.pi * 165.4 * k2), 250, 3500) * (1 + .3 * np.sin(2 * np.pi * 41 * k2))
            red = _lp(saw_ph(2 * np.pi * 55 * k2) + .8 * saw_ph(2 * np.pi * 82.6 * k2) + _lp(noise(len(k2)), 200) * 2, 500) * (1 + .25 * np.sin(2 * np.pi * 7 * k2))
            m.put(t, fade(blue * ramp, .01, .02), .12, -.35, .2); m.put(t, fade(red * ramp, .01, .02), .2, .35, .2)
            crackle(t + .15, d - .15, .3, 0, rate=80, seed=29); crack(t, .5, 0)
        elif k == "blast":
            boom(t, 1.3, 0, 3.4, 30); crack(t, .8, 0); m.sfx("impactpunch-heavy-004", t, .5, 1500, .7, 0, .5); m.sfx("impactmetal-heavy-000", t, .42, 1200, .55, 0, .6)
            debris(t, 12, .22, 31); m.whoosh(t + .25, .5, .8, .35)
        elif k == "thud": m.sfx("impactsoft-heavy-002", t, .62, 800, .65, .4, .3); m.sfx("impactpunch-medium-002", t, .7, 1500, .3, .4, .3)
        elif k == "poof":
            k2 = ar(.28); m.put(t - .28, (k2 / .28) ** 3 * _bp(noise(len(k2)), 300, 2000), .25, .3, .3)
            whoom(t, 1.3, .35, .3, .3, 90, 700); crackle(t + .05, .6, .2, .3, rate=60, seed=37)
if VOICE:
    m.voice(VOICE, at=14.45, gain_db=-1.0)
    c = m.curve([(0, 1), (14.35, 1), (14.5, .55), (15.95, .55), (16.2, 1), (D, 1)])
    for ch in range(2): m.dry[ch] *= c
    m.wet *= c
# ---- TO HERE ----
m.write("audio.wav")

# Final level for Shorts: a gentle compressor and limiter so the big hits do not hold the
# whole mix down, then a two-pass loudness match to -16 LUFS with true peak under -1.5 dBFS.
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
