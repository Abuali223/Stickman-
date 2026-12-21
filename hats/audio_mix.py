"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the smartest business duo in town (part 3)": no narrator, like parts 1 and 2. The same sneaky pizzicato
# track (series sound), cut by a record scratch when Purple blasts his own face. ElevenLabs effects in snd/: the
# leaf blower, its big roar, lips flapping in the wind, the bald man's "aaah", a "huh?", Red's laugh, and the
# series' ka-ching, snicker and sad trombone. Code-made pops, plops, pats, whooshes, slide whistles, bill
# riffles, dings, footsteps and street birds.
import subprocess
import numpy as np
from audio_kit import SR, _lp, _hp, _bp, decode
from common import ffmpeg
D = info["dur"]; N = m.N
R = np.random.default_rng(2028)
ar = lambda d: np.arange(int(d * SR)) / SR
EV = {}
for e in info["events"]:
    EV.setdefault(e["k"], []).append(e["t"])
ev = lambda k, i=0: EV[k][i]

def fade(s, a=.004, r=.03):
    n = len(s); ai = max(1, min(n, int(a * SR))); ri = max(1, min(n, int(r * SR)))
    s = s.copy(); s[:ai] *= np.linspace(0, 1, ai); s[-ri:] *= np.linspace(1, 0, ri); return s

_cache = {}
def clip(name, a=0., b=None, norm=None, tempo=1., r=.04):
    """A piece of snd/<name>.mp3 from a to b seconds, optionally sped up without a pitch change."""
    key = (name, tempo)
    if key not in _cache:
        if tempo == 1.:
            _cache[key] = decode(f"snd/{name}.mp3")
        else:
            raw = subprocess.run([ffmpeg(), "-v", "error", "-i", f"snd/{name}.mp3", "-af", f"atempo={tempo}", "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"],
                                 capture_output=True, check=True).stdout
            _cache[key] = np.frombuffer(raw, "<f4").copy()
    x = _cache[key]; x = x[int(a * SR): int(b * SR) if b else None]
    if norm: x = x / (np.abs(x).max() + 1e-6) * norm
    return fade(x, .004, r)

def pitch(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)

# where each character stands, for panning (world x 540 is the frame centre)
WALKS = {"c1": [(0, -140), (.2, -140), (1.7, 520), (2.78, 520), (3.08, 585), (4.3, 585), (5.4, 1270)],
         "c2": [(0, -140), (3.55, -140), (5.05, 520), (6.1, 520), (6.4, 585), (7.65, 585), (8.75, 1270)],
         "c3": [(0, -140), (7.0, -140), (8.5, 520), (9.62, 520), (10.62, 1270)],
         "A": [(0, 245), (12.0, 245), (12.8, 575)]}
def pan_of(who, t):
    k = WALKS[who]; x = np.interp(t, [a for a, _ in k], [b for _, b in k]); return float(np.clip((x - 540) / 600, -.85, .85))
def cust(t): return "c1" if t < 3.3 else "c2"
AP, BP, SP = -.45, .4, .55                          # Purple behind the hedge, Red, the hat stand

# ---------------- code-made sounds ----------------
def tone(f0, f1, d, wob=0., wobf=7., shape="sin"):
    k = ar(d); f = f0 * (f1 / f0) ** (k / d) * (1 + wob * np.sin(2 * np.pi * wobf * k)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == "sin" else np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)
def pop(t, g=.3, p=0., f=520):
    k = ar(.09); s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-k * 60))) / SR) * np.exp(-k * 38)
    m.put(t, fade(s, .001, .02), g, p, .15)
def boing_q(t, g=.26, p=0.):                       # the rising "huh?" of the shrug
    s = tone(240, 640, .32, .05, 18, "rich") * np.minimum(1, ar(.32) / .02) * np.exp(-ar(.32) * 3)
    m.put(t, fade(_lp(s, 3500), .003, .06), g, p, .2)
def whoosh_q(t, d=.32, g=.22, p=0., lo=500, hi=3500, up=True):
    n = int(d * SR); x = np.linspace(0, 1, n); e = np.sin(np.pi * x) ** 2
    s = _bp(m.noise(n), lo, hi) * e; s = s * (.6 + .8 * (x if up else 1 - x))
    m.put(t - d / 2, s, g, p, .2)
def paper(t, g=.16, p=0., n=3, gap=.06):           # bills: a slap, a riffle, a fan flick
    for i in range(n):
        d = .05 + .02 * R.random(); k = ar(d)
        m.put(t + i * gap, _bp(m.noise(len(k)), 2200, 8000) * np.exp(-k * 55), g * (1 - .15 * i), p, .1)
def crunch(t, g=.2, p=0.):                         # a bite into a crisp pepper
    for i, dt in enumerate((0, .045, .1)):
        n = int(.06 * SR); k = np.arange(n) / SR
        m.put(t + dt, _bp(m.noise(n), 1400, 7000) * np.exp(-k * 70) * (1 - .25 * i), g, p, .08)
    m.put(t, _lp(m.noise(int(.08 * SR)), 600) * np.exp(-ar(.08) * 45), g * .6, p, .05)
def rub(t, d=1.0, g=.05, p=0.):                    # palms rubbing together
    n = int(d * SR); k = np.arange(n) / SR
    s = _bp(m.noise(n), 1200, 5000) * (np.abs(np.sin(2 * np.pi * 3.2 * k)) ** 2) * np.minimum(1, k / .1) * np.clip((d - k) / .15, 0, 1)
    m.put(t, s, g, p, .1)
def ding(t, g=.07, p=0., f0=1568):
    for f, a in ((f0, 1), (f0 * 1.5, .5), (f0 * 2, .25)):
        k = ar(.7); m.put(t, np.sin(2 * np.pi * f * k) * np.exp(-k * 6) * a, g, p, .4)
def gulp(t, g=.16, p=0., f=1.):
    k = ar(.14); s = tone(560 * f, 200 * f, .14) * np.sin(np.pi * k / .14); m.put(t, s, g, p, .1)
def flap(t, g=.14, p=0.):                          # the price card flips over
    n = int(.11 * SR); k = np.arange(n) / SR
    m.put(t, _bp(m.noise(n), 700, 4200) * np.sin(np.pi * k / .11) ** 2, g, p, .1)
    m.sfx("impactwood-medium-002", t + .09, 1.8, 5000, g * .5, p, .15)
def crinkle(t, d=.18, g=.08, p=0.):                # a plastic bottle squeezed
    n = int(d * SR); k = np.arange(n) / SR
    s = _bp(m.noise(n), 2500, 9000) * (R.random(n) > .985) * 6 + _bp(m.noise(n), 3000, 8000) * .15
    m.put(t, fade(s * np.sin(np.pi * k / d), .002, .02), g, p, .1)
def hmph(t, g=.16, p=0.):                          # a short offended huff through the nose
    d = .2; k = ar(d); s = _lp(tone(170, 130, d, shape="rich"), 900) * np.sin(np.pi * k / d) ** .7
    m.put(t, s * .7 + _bp(m.noise(len(k)), 400, 2000) * np.exp(-k * 14) * .5, g, p, .1)
def slide_whistle(t, d, f0, f1, g=.08, p=0.):
    k = ar(d); s = tone(f0, f1, d, .012, 6) * np.minimum(1, k / .03) * np.clip((d - k) / .05, 0, 1)
    m.put(t, s + .02 * _bp(m.noise(len(k)), 1000, 4000), g, p, .3)
def scratch(t, g=.32):                             # the record scratch as the music dies
    d = .34; k = ar(d); speed = np.interp(k, [0, .07, .16, .26, d], [1, -1.4, 1.2, -.6, 0])
    ph = np.cumsum(np.abs(speed)) / SR
    s = _bp(m.noise(len(k)), 900, 5000) * (.5 + .5 * np.abs(speed)) + .5 * np.sin(2 * np.pi * 180 * ph * 30) * np.abs(speed)
    m.put(t, fade(s * np.clip((d - k) / .08, 0, 1), .002, .03), g, 0, .1)
def thud_low(t, g=.26, p=0.):
    k = ar(.45); s = np.sin(2 * np.pi * np.cumsum(50 + 60 * np.exp(-k * 25)) / SR) * np.exp(-k * 8)
    m.put(t, s, g, p, .2)
def chirp(t, g=.03, p=0.):
    f = 2600 + 1600 * R.random(); n = 2 + int(R.random() * 3)
    for i in range(n):
        d = .05 + .03 * R.random(); k = ar(d)
        s = np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(np.pi * k / d))) / SR) * np.sin(np.pi * k / d) ** 2
        m.put(t + i * .085, s, g, p, .35)

def pat(t, g=.12, p=0.):                           # a palm patting a bare head
    k = ar(.07); m.put(t, _lp(m.noise(len(k)), 1400) * np.exp(-k * 60), g, p, .05); pop(t, g * .5, p, 300)
def plop(t, g=.2, p=SP):                           # a hat drops onto the stand
    k = ar(.12); m.put(t, _lp(m.noise(len(k)), 900) * np.exp(-k * 40), g, p, .1); pop(t, g * .7, p, 360)
    m.sfx("impactwood-medium-002", t + .01, 1.4, 3000, g * .3, p, .15)
def hat_fly(t0, t1, g=.06, p0=0., f=1.):           # a slide whistle up and down while a hat sails over
    mid = (t0 + t1) / 2
    slide_whistle(t0, mid - t0, 620 * f, 1250 * f, g, p0); slide_whistle(mid, t1 - mid, 1250 * f, 700 * f, g, (p0 + SP) / 2)
    whoosh_q(t0 + .1, .35, .16, p0, 600, 3800)
def rattle(t, d=.42, g=.09, p=AP):                 # the blower coughs and rattles
    for i, dt in enumerate(np.arange(0, d, .07)):
        m.sfx("metalclick", t + dt, .8 + .5 * R.random(), 4000, g * (.7 + .3 * R.random()), p, .15)
        if i % 2 == 0:
            k = ar(.06); m.put(t + dt, _lp(m.noise(len(k)), 300) * np.exp(-k * 50), g * 1.4, p, .1)
def rustle(t, d=.3, g=.06, p=AP):                  # leaves of the hedge
    n = int(d * SR); k = np.arange(n) / SR
    m.put(t, _bp(m.noise(n), 2000, 7000) * np.sin(np.pi * k / d) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 11 * k))), g, p, .15)

# ---------------- music: the series' sneaky track, cut when Purple blasts himself ----------------
MUS_G = .32
mu = decode("snd/music.mp3", 2)[:N]
STOP = ev("musicstop")                             # 10.5
env = np.interp(np.arange(len(mu)) / SR, [0, .02, STOP - .06, STOP + .02, D], [0, 1, 1, 0, 0])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G

# ---------------- ambience ----------------
m.street_bed([(0, .15), (STOP, .15), (STOP + .05, .09), (D, .09)])
for t in (.4, 1.2, 3.3, 6.9, 8.0, 12.2, 14.9):
    chirp(t + .2 * R.random(), .02 + .012 * R.random(), .3 + .5 * R.random())

# ---------------- footsteps ----------------
for k, who, g in (("step", "c1", .17), ("step2", "c2", .14), ("step3", "c3", .17), ("stepA", "A", .2)):
    for t in EV.get(k, []):
        m.step(t, pan_of(who, t), g, "concrete")

# ---------------- the scheme: blast, hat off, it sails onto Red's stand ----------------
BLOW = clip("blower", .15, None, norm=1., r=.12)
ROAR = clip("sputter", 0, 1.1, norm=1., r=.25)
for i, (a, b) in enumerate(zip(EV["blowon"], EV["blowoff"])):
    d = b - a + .18
    m.put(a - .03, fade(BLOW[: int(d * SR)], .03, .14), .26, AP, .15)
    whoosh_q(a + d / 2, d, .1, -.1, 300, 2500)
ding(.55, .035, BP, 2637)                          # Red winks
for j, t in enumerate(EV["hatoff"] + EV["hatoffA"]):
    who = "A" if j == 2 else cust(t)
    pop(t, .2, pan_of(who, t), 700)
CAP, SUN, BUCK = EV["plop"]
for t0, t1, f in ((EV["hatoff"][0], CAP, 1.0), (EV["hatoff"][1], SUN, 1.1), (EV["hatoffA"][0], BUCK, .85)):
    hat_fly(t0, t1, .055, pan_of("c1", t0) if t0 < 3 else (pan_of("c2", t0) if t0 < 8 else AP), f)
for t in EV["plop"]:
    plop(t)
for t in EV["pat"]:
    pat(t, .13, pan_of(cust(t), t))
for t, pr in zip(EV["huh"], (1.0, 1.28)):
    m.put(t - .02, pitch(clip("huh", .02, .55, norm=1., r=.08), pr), .26, pan_of(cust(t), t), .15)
for t in EV["see"]:
    ding(t, .055, pan_of(cust(t), t), 1760); boing_q(t + .02, .1, pan_of(cust(t), t))
for t in EV["snicker"]:
    m.put(t + .1, clip("snicker", .7, 1.55, norm=1.), .24, AP, .2)

# ---------------- Red sells each hat back ----------------
for t in EV["tag"]:
    flap(t, .12, SP)
for t in EV["cardup"]:
    pop(t, .14, BP, 600); ding(t + .1, .05, BP, 2093)
for t in EV["grab"]:
    m.cloth(t, SP, .07)
for j, t in enumerate(EV["pay"]):
    paper(t, .15, .3, (1, 2, 4)[j], .045)
for t in EV["kaching"]:
    m.put(t - .1, clip("kaching", 0, 1.0), .4, .35, .2)
for t in EV["handoff"]:
    m.cloth(t, .15, .08)
for j, t in enumerate(EV["puton"]):
    whoosh_q(t - .12, .24, .09, .1, 800, 4000); pop(t, .14, .1, 420)

# ---------------- the bald man: nothing to blow off ----------------
m.put(ev("bliss") - .05, clip("ahh", .04, None, norm=1., r=.3), .3, pan_of("c3", 8.6), .15)
ding(ev("thumbs"), .05, pan_of("c3", 9.4), 2093); ding(ev("thumbs") + .1, .035, pan_of("c3", 9.4), 2637)
m.put(ev("confused") - .02, pitch(clip("huh", .02, .55, norm=1., r=.08), .84), .2, AP, .15)

# ---------------- Purple tests the blower on himself ----------------
rattle(ev("shake"), .42, .08)
whoosh_q(ev("turn") + .15, .3, .08, AP, 500, 3000); m.sfx("metalclick", ev("turn") + .28, .9, 4000, .07, AP, .15)
m.sfx("metalclick", ev("peer"), 1.4, 6000, .04, AP, .1)
scratch(ev("blastface") - .04, .3)
m.put(ev("blastface") - .02, ROAR, .38, AP, .2)
m.put(ev("blastface") + .02, clip("flap", 0, .5, norm=1., r=.1), .28, AP, .15)
m.put(ev("laugh") - .08, clip("laugh", .02, 1.32, norm=1., r=.12), .32, BP, .15)
for t in EV["standup"]:
    rustle(t, .35, .07, AP); m.cloth(t + .05, AP, .09)

# ---------------- $50, the point, the shrug, Purple pays ----------------
ding(11.66, .05, SP, 1568); ding(11.78, .05, SP, 2093)
whoosh_q(ev("point"), .22, .14, .05, 700, 3800)
boing_q(ev("shrug") + .08, .2, BP)
m.put(ev("trombone"), clip("trombone", .1, 3.3, tempo=1.7), .42, .0, .3)
for t in np.arange(ev("cashfan"), 15.3, .3):        # Red fans the cash
    paper(t, .07, BP, 2, .035)

print("music peak", round(float(np.abs(m.mus[0]).max()), 3), "sfx peak", round(float(np.abs(m.dry[0]).max()), 3))
# ---- TO HERE ----
m.write("audio.wav", fade_in=.02, fade_out=(.35, .03))

# Final level for Shorts: a gentle compressor and limiter, then a two-pass loudness match
# to -14 LUFS with true peak under -1.5 dBFS.
import json as _json, re as _re, subprocess as _sp
from common import ffmpeg as _ff
_pre = "acompressor=threshold=-22dB:ratio=2.5:attack=5:release=150:makeup=3dB,alimiter=limit=0.7:attack=3:release=80:level=false"
_ln = "loudnorm=I=-14:TP=-1.5:LRA=11"
_r = _sp.run([_ff(), "-hide_banner", "-i", "audio.wav", "-af", f"{_pre},{_ln}:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
_m = _json.loads(_r[_r.rfind("{"):_r.rfind("}") + 1])
_two = f"{_ln}:measured_I={_m['input_i']}:measured_TP={_m['input_tp']}:measured_LRA={_m['input_lra']}:measured_thresh={_m['input_thresh']}:offset={_m['target_offset']}:linear=true"
_sp.run([_ff(), "-y", "-loglevel", "error", "-i", "audio.wav", "-af", f"{_pre},{_two}", "-ar", "44100", "-c:a", "pcm_s16le", "audio_n.wav"], check=True)
os.replace("audio_n.wav", "audio.wav")
_r = _sp.run([_ff(), "-hide_banner", "-i", "audio.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
_t = _r[_r.rfind("Summary:"):]
print("final level", _re.findall(r"I:\s+(-?[\d.]+) LUFS", _t), "peak", _re.findall(r"Peak:\s+(-?[\d.]+)", _t))
