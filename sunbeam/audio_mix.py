"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the smartest business duo in town (part 4)": no narrator, like parts 1-3. The same sneaky pizzicato track
# (series sound) from frame 1, cut by a record scratch when the light bounces off the bald head. ElevenLabs effects
# in snd/: a frying sizzle (the hook hit on frame 1), heat panting, a lick and "mmm", a heat-ray zap, gooey melting,
# Red's "nooo", plus the series' ka-ching, snicker, the bald man's "aaah", "huh?", steam and the sad trombone.
# Code-made: dings, the TING off the head, a light hum, pops, whooshes, slide whistles, bills, a splat, footsteps, birds.
import subprocess
import numpy as np
from audio_kit import SR, _lp, _hp, _bp, decode
from common import ffmpeg
D = info["dur"]; N = m.N
R = np.random.default_rng(2029)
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
WALKS = {"c1": [(0, 370), (.95, 370), (1.5, 585), (3.1, 585), (4.2, 1270)],
         "c2": [(0, -140), (2.3, -140), (3.7, 370), (4.38, 370), (4.93, 585), (6.6, 585), (7.6, 1270)],
         "c3": [(0, -140), (5.75, -140), (7.15, 370), (10.35, 370), (11.5, 1270)]}
def pan_of(who, t):
    k = WALKS[who]; x = np.interp(t, [a for a, _ in k], [b for _, b in k]); return float(np.clip((x - 540) / 600, -.85, .85))
def cust(t): return "c1" if t < 3.2 else "c2"
AP, BP, MP, HP = -.58, .42, .44, -.28               # Purple on the balcony, Red, the giant cone, the hot spot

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
def ding(t, g=.07, p=0., f0=1568):
    for f, a in ((f0, 1), (f0 * 1.5, .5), (f0 * 2, .25)):
        k = ar(.7); m.put(t, np.sin(2 * np.pi * f * k) * np.exp(-k * 6) * a, g, p, .4)
def flap(t, g=.14, p=0.):                          # the price card flips over
    n = int(.11 * SR); k = np.arange(n) / SR
    m.put(t, _bp(m.noise(n), 700, 4200) * np.sin(np.pi * k / .11) ** 2, g, p, .1)
    m.sfx("impactwood-medium-002", t + .09, 1.8, 5000, g * .5, p, .15)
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

def twinkle(t, g=.03, p=0.):                       # a glint of light
    ding(t, g, p, 3136); ding(t + .05, g * .7, p, 4186)
def hum(t0, t1, g=.04, p=0., f=220):               # the reflected beam buzzing in the air
    d = t1 - t0; k = ar(d); s = tone(f, f * 1.06, d, .01, 9, "rich") * .6 + _bp(m.noise(len(k)), 1500, 5000) * .25
    m.put(t0, fade(s * np.minimum(1, k / .08) * np.clip((d - k) / .2, 0, 1), .01, .1), g, p, .3)
def splat(t, g=.24, p=0.):                         # a scoop hits the counter
    k = ar(.22); m.put(t, _lp(m.noise(len(k)), 900) * np.exp(-k * 22), g, p, .1); pop(t, g * .6, p, 240)
def slurp(t, g=.1, p=0.):                          # a quick lick
    n = int(.16 * SR); k = np.arange(n) / SR; f = np.linspace(900, 2600, n)
    s = _bp(m.noise(n), 800, 4000) * np.sin(np.pi * k / .16) ** 2 * (.6 + .4 * np.sin(2 * np.pi * np.cumsum(f) / SR / 40))
    m.put(t, s, g, p, .1)

SIZ = clip("sizzle", 0, None, norm=1., r=.2)
def sizzle(t0, t1, g, p):
    d = t1 - t0; x = SIZ[: int(min(d, 2.9) * SR)]
    if d > 2.9: x = np.concatenate([x, SIZ[int(.4 * SR): int((.4 + d - 2.9) * SR)]])
    m.put(t0, fade(x, .002, .25), g, p, .15)

# ---------------- music: the series' sneaky track, cut when the light bounces off the bald head ----------------
MUS_G = .3
mu = decode("snd/music.mp3", 2)[:N]
STOP = ev("shock")                                 # 7.32
env = np.interp(np.arange(len(mu)) / SR, [0, .01, STOP - .06, STOP + .02, D], [1, 1, 1, 0, 0])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G
scratch(STOP - .05, .3)

# ---------------- ambience ----------------
m.street_bed([(0, .14), (STOP, .14), (STOP + .05, .1), (D, .1)])
for t in (.5, 2.0, 3.9, 6.1, 9.7, 11.3, 14.6):
    chirp(t + .2 * R.random(), .018 + .01 * R.random(), .3 + .5 * R.random())

# ---------------- footsteps ----------------
for k, who, g in (("step", "c1", .17), ("step2", "c2", .13), ("step3", "c3", .17)):
    for t in EV.get(k, []):
        m.step(t, pan_of(who, t), g, "concrete")

# ---------------- the hook: a man frying in the beam on frame 1 ----------------
sizzle(0, 1.05, .34, HP)
m.put(0, clip("pant", 0, 1.0, norm=1., r=.15), .24, HP, .12)
m.put(.1, clip("steam", .2, 1.2, norm=1., r=.2), .12, HP, .15)
sizzle(ev("heat2"), 4.45, .3, HP)                  # the second customer steps into it
m.put(ev("heat2") + .1, pitch(clip("pant", 0, .9, norm=1., r=.15), 1.22), .2, HP, .12)
for t in EV["see"]:
    ding(t, .055, pan_of(cust(t), t), 1760); boing_q(t + .02, .1, pan_of(cust(t), t))
for t in EV["snicker"]:
    m.put(t + .1, clip("snicker", .7, 1.55, norm=1.), .22, AP, .2)
for t in np.arange(0, 7.1, 2.35):                  # the mirror glints now and then
    twinkle(t + .9, .02, -.4)

# ---------------- Red sells the cure ----------------
for j, t in enumerate(EV["pay"]):
    paper(t, .15, .25, (1, 2)[j], .045)
for t in EV["kaching"]:
    m.put(t - .1, clip("kaching", 0, 1.0), .38, .33, .2)
for t in EV["handoff"]:
    m.cloth(t, .15, .08)
for j, t in enumerate(EV["lick"]):
    slurp(t, .1, .1)
    x = clip("mmm", 0, None, norm=1., r=.15)
    m.put(t + .02, x if j == 0 else pitch(x, 1.18), .26, .1, .12)
    ding(t + .08, .03, .1, 2637); ding(t + .16, .025, .1, 3520)   # cool relief
for t in EV["grab"] + EV["pass"]:
    m.cloth(t, BP, .06)
flap(ev("tag"), .12, .7)
pop(ev("cardup"), .14, BP, 600); ding(ev("cardup") + .1, .05, BP, 2093)

# ---------------- the bald man: the light bounces off his head ----------------
for t in (5.95, 6.45, 6.9):
    twinkle(t, .025, pan_of("c3", t))
T = ev("ting")
ding(T, .13, HP, 2093); ding(T + .01, .08, HP, 3136); pop(T, .12, HP, 1400)
m.put(T + .02, clip("zap", 0, None, norm=1., r=.3), .16, .1, .2)
hum(T + .05, 9.45, .035, .15)
m.put(ev("bliss") - .05, clip("ahh", .04, None, norm=1., r=.3), .3, HP, .15)
m.put(ev("confused") - .02, pitch(clip("huh", .02, .55, norm=1., r=.08), .84), .2, AP, .15)
pop(ev("shock"), .14, BP, 800)
m.put(ev("meltA"), clip("melt", 0, None, norm=1., r=.2), .26, MP, .2)
slide_whistle(ev("meltA") + .08, .62, 1150, 420, .06, MP)
whoosh_q(ev("glasses") - .05, .2, .08, HP, 900, 4000); m.sfx("metalclick", ev("glasses") + .06, 1.3, 6000, .07, HP, .1)
sizzle(ev("heatRed"), 8.78, .26, BP)
m.put(ev("heatRed") + .05, clip("steam", .2, 1.0, norm=1., r=.2), .12, BP, .15)
m.put(ev("meltB") - .02, clip("melt", .1, 1.0, norm=1., r=.15), .22, .62, .15)
m.put(ev("meltC") - .02, clip("melt", 0, .9, norm=1., r=.15), .22, .22, .15)
m.put(9.05, clip("groan", 0, None, norm=1., r=.15), .3, BP, .15)
whoosh_q(ev("lower") + .1, .3, .09, AP, 500, 2600, up=False); m.cloth(ev("lower") + .15, AP, .07)
ding(ev("thumbs"), .05, HP, 2093); ding(ev("thumbs") + .1, .035, HP, 2637)
splat(ev("splat"), .24, .25)

# ---------------- Purple waves sorry with the mirror ----------------
hmph(ev("glare"), .2, BP)
whoosh_q(ev("wave"), .22, .1, AP, 700, 3600); whoosh_q(ev("wave") + .16, .2, .08, AP, 700, 3600, up=False)
Z = ev("zap")
m.put(Z - .02, clip("zap", 0, None, norm=1., r=.3), .3, BP, .2)
ding(Z, .07, BP, 2093)
sizzle(Z + .02, 13.3, .3, BP)
m.put(ev("sink") + .1, clip("steam", .2, None, norm=1., r=.3), .16, BP, .15)
slide_whistle(ev("sink"), .8, 900, 240, .07, BP)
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
