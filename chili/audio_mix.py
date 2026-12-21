"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the smartest business duo in town (part 2)": no narrator, like part 1. The same sneaky pizzicato track
# as part 1 (series sound), cut by a record scratch when Purple bites his own chili. ElevenLabs effects in snd/:
# spicy yells, fire breath, steam whistles, chugging, grandma's "meh", a sob, and part 1's ka-ching, snicker
# and sad trombone. Code-made pops, crunches, whooshes, bill riffles, dings, footsteps and street birds.
import subprocess
import numpy as np
from audio_kit import SR, _lp, _hp, _bp, decode
from common import ffmpeg
D = info["dur"]; N = m.N
R = np.random.default_rng(2027)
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
WALKS = {"c1": [(0, -140), (.15, -140), (1.25, 168), (2.56, 168), (3.06, 1005), (4.22, 1005), (4.87, 1270)],
         "c2": [(0, -140), (3.3, -140), (4.4, 168), (5.71, 168), (6.21, 1005), (7.37, 1005), (8.02, 1270)],
         "gran": [(0, -140), (6.5, -140), (8.4, 168), (13.72, 168), (15.4, -180)]}
def pan_of(who, t):
    k = WALKS[who]; x = np.interp(t, [a for a, _ in k], [b for _, b in k]); return float(np.clip((x - 540) / 600, -.85, .85))
def cust(t): return "c1" if t < 3.2 else "c2"
AP, BP = -.27, .4                                  # Purple (chili half, left) and Red (water half, right)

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

# ---------------- music: part 1's sneaky track, cut when Purple bites ----------------
MUS_G = .32
mu = decode("snd/music.mp3", 2)[:N]
STOP = ev("musicstop")                             # 10.95
env = np.interp(np.arange(len(mu)) / SR, [0, .02, STOP - .06, STOP + .02, D], [0, 1, 1, 0, 0])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G

# ---------------- ambience ----------------
m.street_bed([(0, .15), (STOP, .15), (STOP + .05, .09), (D, .09)])
for t in (.5, 1.9, 4.1, 6.6, 8.9, 10.2, 12.4, 14.6):
    chirp(t + .2 * R.random(), .02 + .012 * R.random(), .3 + .5 * R.random())

# ---------------- footsteps ----------------
for t in EV.get("step", []):
    m.step(t, pan_of(cust(t), t), .18, "concrete")
for t in EV.get("dashstep", []):
    m.step(t, pan_of(cust(t), t), .22, "concrete")
for t in EV.get("stepgran", []):
    m.step(t, pan_of("gran", t), .11, "concrete")

# ---------------- the setup ----------------
rub(ev("rub"), 1.0, .05, AP)
for t in EV["offer"]:
    pop(t, .2, AP, 640)
for t in EV["pick"]:
    who = "gran" if 8 < t < 9 else ("A" if t > 10 else cust(t))
    pop(t, .18, AP if who == "A" else pan_of(who, t), 480)
for t in EV["crunch"]:
    who = "gran" if 8 < t < 9 else ("A" if t > 10 else cust(t))
    crunch(t, .14 if who == "gran" else .2, AP if who == "A" else pan_of(who, t))

# ---------------- the two customers: burn, fire, dash, pay, chug ----------------
YELL = clip("yell", 0, None, norm=1., r=.15)        # "HOOO-AAAH" starts 0.45 s in, then panting
for i, (t, pr) in enumerate(zip(EV["burn"][:2], (1.0, 1.12))):
    p = pan_of(cust(t), t); y = pitch(YELL, pr)
    m.put(t + .02 - .45 / pr, y, .34, p, .15)
for t, pr in zip(EV["fire"][:2], (1.0, 1.08)):
    m.put(t - .25, pitch(clip("firebreath", 0, None, norm=1.), pr), .3, pan_of(cust(t), t), .2)
for t in EV["steam"]:
    m.put(t - .15, clip("steam", 0, 1.1, norm=1., r=.25), .14, pan_of(cust(t), t), .2)
for t in EV["snicker"]:
    m.put(t + .15, clip("snicker", .7, 1.55, norm=1.), .24, AP, .2)
for t in EV["dash"]:
    whoosh_q(t + .2, .5, .24, .1, 400, 3000)
for t in EV["grabbottle"]:
    m.sfx("impactglass-light-002", t, 1.5, 7000, .07, .6, .2); m.sfx("impactglass-light-004", t + .05, 1.8, 7000, .05, .6, .2)
for t in EV["slap"]:
    paper(t, .16, .6, 2, .04); m.sfx("impactwood-medium-001", t, 1.3, 3000, .07, .6, .15)
for t in EV["kaching"]:
    m.put(t - .1, clip("kaching", 0, 1.0), .42, .5, .2)
for t in EV["handoff"]:
    crinkle(t, .15, .07, .7); m.cloth(t, .7, .08)
CH_GULP = clip("chug", .15, 1.0, norm=1., r=.1)
CH_AHH = clip("chug", 1.1, 2.7, norm=1., r=.3)
for t, pr in zip(EV["chug"][:2], (1.0, 1.1)):
    p = pan_of(cust(t), t)
    m.put(t, pitch(CH_GULP, pr), .16, p, .1)
    for j in range(3):
        gulp(t + .05 + j * .16, .15, p, pr)
for t, pr in zip(EV["ahh"][:2], (1.0, 1.1)):
    m.put(t - .1, pitch(CH_AHH, pr), .28, pan_of(cust(t), t), .15)
for t in EV["flip"]:
    flap(t, .14, BP); ding(t + .14, .05, BP, 1760)

# ---------------- Red counts the money, the grandma arrives ----------------
for j in range(5):
    paper(ev("fan") + j * .14, .09, BP, 2, .03)
ding(ev("thumbs"), .045, AP, 2093)
m.put(ev("meh") - .9 - .05, clip("meh", .6, None, norm=1., r=.2), .3, pan_of("gran", 9.6), .15)
hmph(ev("hmph"), .18, AP)

# ---------------- Purple bites his own chili ----------------
scratch(ev("burn", 2) - .04, .3)
m.put(ev("burn", 2) + .05 - .45 / .88, pitch(YELL, .88), .46, AP, .2)
m.put(ev("fire", 2) - .25, pitch(clip("firebreath", 0, None, norm=1.), .85), .4, AP, .25)
m.put(ev("steambig") - .15, clip("steam", 0, None, norm=1., r=.4), .2, AP, .25)
m.put(12.6, clip("steam", .9, 2.0, norm=1., r=.3), .08, AP, .25)          # the steam keeps hissing
slide_whistle(ev("jump"), .18, 500, 1100, .07, AP)
thud_low(ev("land"), .2, AP); m.step(ev("land"), AP, .2, "concrete")

# ---------------- the cooler is empty, the grandma has a bottle ----------------
m.sfx("impactplank-medium-002", ev("cooler"), .75, 2000, .16, .6, .3)
m.sfx("impactplank-medium-003", ev("cooler") + .14, .7, 2000, .11, .6, .3)
boing_q(ev("shrug"), .22, BP)
m.sfx("metalclick", ev("bag"), 1.1, 5000, .1, -.6, .2); m.cloth(ev("bag") + .04, -.6, .08)
pop(ev("bottleup") - .02, .16, -.6, 560); ding(ev("bottleup") + .03, .08, -.6, 1568); ding(ev("bottleup") + .15, .06, -.6, 2093)
whoosh_q(ev("point"), .22, .14, AP, 700, 3800)
whoosh_q(ev("toss") + .1, .4, .24, .05, 500, 3200)
for j in range(4):
    paper(ev("toss") + .05 + j * .08, .06, .1 - j * .1, 1)
paper(ev("catch"), .17, AP, 3, .035); m.cloth(ev("catch"), AP, .1)
m.put(ev("sob") - .08, clip("sob", 0, 1.1, norm=1., r=.35), .24, BP, .2)
m.cloth(ev("swap") - .04, -.45, .1); paper(ev("swap"), .13, -.45, 3); crinkle(ev("swap") + .05, .15, .06, -.35)
t0 = ev("chug", 2)
m.put(t0, pitch(CH_GULP, .9), .16, AP, .1)
for j in range(4):
    gulp(t0 + .05 + j * .18, .15, AP, .88)
for j, t in enumerate(np.arange(ev("cashfan"), 15.2, .34)):           # the grandma counts her $100 on the way out
    paper(t, .075, pan_of("gran", t), 2, .04)
m.put(ev("trombone"), clip("trombone", .1, 3.3, tempo=1.7), .42, .0, .3)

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
