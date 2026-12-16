"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=9)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the smartest business duo in town": no narrator. A sneaky pizzicato track (ElevenLabs music),
# ElevenLabs cartoon effects in snd/, code-made whooshes, pops, drips, birds and footsteps.
# The music scratches to a stop as the whole can lands on the seller; then only drips and a sad trombone.
import subprocess
import numpy as np
from audio_kit import SR, _lp, _hp, _bp, decode
from common import ffmpeg
D = info["dur"]; N = m.N
R = np.random.default_rng(2026)
ar = lambda d: np.arange(int(d * SR)) / SR
EV = {}
for e in info["events"]:
    EV.setdefault(e["k"], []).append(e["t"])

def fade(s, a=.004, r=.03):
    n = len(s); ai = max(1, min(n, int(a * SR))); ri = max(1, min(n, int(r * SR)))
    s = s.copy(); s[:ai] *= np.linspace(0, 1, ai); s[-ri:] *= np.linspace(1, 0, ri); return s

_cache = {}
def clip(name, a=0., b=None, norm=None, tempo=1.):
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
    return fade(x, .004, .04)

def pitch(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)

# where each character stands, for panning their footsteps (world x 545 is the frame centre)
WALKS = {"c1": [(0, -140), (.25, -140), (2.15, 487), (4.05, 487), (4.55, 592), (5.35, 592), (6.85, 1290)],
         "c2": [(0, -140), (5.5, -140), (6.95, 487), (8.05, 487), (8.6, 592), (9.25, 592), (10.5, 1290)],
         "b": [(0, 858), (9.45, 858), (10.55, 487)]}
def pan_of(who, t):
    k = WALKS[who]; x = np.interp(t, [a for a, _ in k], [b for _, b in k]); return float(np.clip((x - 545) / 560, -.9, .9))
AP = -.5                                          # the balcony guy is on the left

# ---------------- code-made sounds ----------------
def tone(f0, f1, d, wob=0., wobf=7., shape="sin"):
    k = ar(d); f = f0 * (f1 / f0) ** (k / d) * (1 + wob * np.sin(2 * np.pi * wobf * k)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == "sin" else np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)
def pop(t, g=.35, p=0., f=520):                   # bubbly cartoon pop
    k = ar(.09); s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-k * 60))) / SR) * np.exp(-k * 38)
    m.put(t, fade(s, .001, .02), g, p, .15)
def boing_q(t, g=.3, p=0.):                       # the rising "huh?" under the question mark
    s = tone(240, 640, .32, .05, 18, "rich") * np.minimum(1, ar(.32) / .02) * np.exp(-ar(.32) * 3)
    m.put(t, fade(_lp(s, 3500), .003, .06), g, p, .2)
def whoosh_q(t, d=.32, g=.22, p=0., lo=500, hi=3500, up=True):   # quick swish for a duck or pop-up
    n = int(d * SR); x = np.linspace(0, 1, n); e = np.sin(np.pi * x) ** 2
    s = _bp(m.noise(n), lo, hi) * e; s = s * (.6 + .8 * (x if up else 1 - x))
    m.put(t - d / 2, s, g, p, .2)
def psst(t, g=.18, p=0.):
    n = int(.42 * SR); k = np.arange(n) / SR
    s = _bp(m.noise(n), 3500, 9000) * np.minimum(1, k / .03) * np.clip((.42 - k) / .12, 0, 1)
    m.put(t, s, g, p, .1); m.put(t - .05, _bp(m.noise(int(.03 * SR)), 300, 2000) * np.exp(-ar(.03) * 90), g * .8, p, .05)
def paper(t, g=.16, p=0., n=3, gap=.06):          # bills changing hands, a cash fan flick
    for i in range(n):
        d = .05 + .02 * R.random(); k = ar(d)
        m.put(t + i * gap, _bp(m.noise(len(k)), 2200, 8000) * np.exp(-k * 55), g * (1 - .15 * i), p, .1)
def slide_whistle(t, d, f0, f1, g=.1, p=0.):
    k = ar(d); s = tone(f0, f1, d, .012, 6) * np.minimum(1, k / .03) * np.clip((d - k) / .05, 0, 1)
    m.put(t, s + .02 * _bp(m.noise(len(k)), 1000, 4000), g, p, .3)
def scratch(t, g=.34):                            # the record scratch as the music dies
    d = .34; k = ar(d); speed = np.interp(k, [0, .07, .16, .26, d], [1, -1.4, 1.2, -.6, 0])
    ph = np.cumsum(np.abs(speed)) / SR
    s = _bp(m.noise(len(k)), 900, 5000) * (.5 + .5 * np.abs(speed)) + .5 * np.sin(2 * np.pi * 180 * ph * 30) * np.abs(speed)
    m.put(t, fade(s * np.clip((d - k) / .08, 0, 1), .002, .03), g, 0, .1)
def drip(t, g=.08, p=0.):
    f = 900 + 900 * R.random(); k = ar(.07)
    s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.2 * k / .07)) / SR) * np.exp(-k * 60)
    m.put(t, fade(s, .001, .015), g, p, .3)
def shower(t0, t1, p=-.08):                       # the can's rose pattering on a head
    seg = clip("pour", 3.0, 3.0 + (t1 - t0) + .12, norm=1.)
    m.put(t0, seg, .3, p, .25)
    t = t0
    while t < t1:
        drip(t, .045 + .04 * R.random(), p + .2 * (R.random() - .5)); t += .025 + .03 * R.random()
def chirp(t, g=.03, p=0.):
    f = 2600 + 1600 * R.random(); n = 2 + int(R.random() * 3)
    for i in range(n):
        d = .05 + .03 * R.random(); k = ar(d)
        s = np.sin(2 * np.pi * np.cumsum(f * (1 + .35 * np.sin(np.pi * k / d))) / SR) * np.sin(np.pi * k / d) ** 2
        m.put(t + i * .085, s, g, p, .35)
def thud_low(t, g=.3):
    k = ar(.5); s = np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-k * 25)) / SR) * np.exp(-k * 7)
    m.put(t, s, g, 0, .2)

# ---------------- music: the sneaky track, cut by a record scratch ----------------
MUS_G = .34
mu = decode("snd/music.mp3", 2)[:N]
STOP = EV["musicstop"][0]                          # 10.84
env = np.interp(np.arange(len(mu)) / SR, [0, .02, STOP - .04, STOP + .03, D], [0, 1, 1, 0, 0])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G

# ---------------- ambience ----------------
m.street_bed([(0, .16), (STOP, .16), (STOP + .05, .08), (D, .08)])
for t in (.6, 1.7, 4.3, 6.2, 8.3, 9.9, 12.6):
    chirp(t + .2 * R.random(), .022 + .012 * R.random(), .3 + .5 * R.random())

# ---------------- footsteps (plants come from the film's walker) ----------------
for who, g in (("c1", .2), ("c2", .17), ("b", .2)):
    for t in info["plants"].get(who, []):
        m.step(t, pan_of(who, t), g, "concrete")

# ---------------- events ----------------
for t in EV.get("pour", []):
    shower(t, t + (.65 if t < 5 else .55))
s0 = EV["sputter"][0]
m.put(s0, clip("sputter", .08, .8), .5, -.08, .15)                       # customer 1 sputters
m.put(7.06, pitch(clip("sputter", .4, 1.0), 1.15), .36, -.08, .15)        # customer 2, a little higher
m.put(EV["groan"][0], pitch(clip("groan", 0, 1.15), 1.12), .42, -.05, .15)
for t in EV.get("duck", []):
    d0 = {3.12: 3.21, 7.84: 7.73, 12.14: 12.26}.get(round(t, 2), t)
    whoosh_q(d0, .3, .2, AP, 400, 2600, up=False)
for t in EV.get("popup", []):
    whoosh_q(t + .1, .28, .16, AP, 700, 3800, up=True)
pop(EV["huh"][0] - .04, .32, -.05, 620); boing_q(EV["huh"][0], .26, -.05)
psst(EV["psst"][0], .16, .45)
for t in (3.76, 7.6):                                                       # rummaging under the counter
    m.sfx("impactwood-medium-001", t, 1.1, 2400, .12, .45, .2); paper(t + .08, .06, .45, 2)
for t in EV.get("swap", []):
    m.cloth(t - .05, .3, .12); paper(t, .14, .25, 3)
for t in EV.get("kaching", []):
    m.put(t - .12, clip("kaching", 0, 1.0), .5, .4, .2)
for t_open in (5.27, 9.17):                                                 # umbrella snaps open (snap sits 0.65 s into the file)
    m.put(t_open - .65, clip("umbrella", 0, 1.2, norm=1.), .45, .1, .2)
m.put(EV["snicker"][0], clip("snicker", .7, 1.55, norm=1.), .34, AP, .2)
paper(EV["cash"][0], .16, .35, 4, .045)
slide_whistle(10.45, .26, 520, 1250, .07, AP)                               # the can goes up
for i in range(3):                                                          # the seller waves the cash fan
    paper(10.58 + i * .11, .1, .0, 2, .03)
scratch(STOP - .02, .34)
DUMP = EV["dump"][0]                                                        # 11.0, water leaves the can
m.put(DUMP - .05, clip("dump", 0, 1.6, norm=1.), .62, -.05, .3)
m.splash(11.03, -.05, .7); thud_low(11.03, .22)
for t in np.arange(11.5, 13.45, .3):
    drip(t + .12 * R.random(), .07 + .03 * R.random(), -.05 + .15 * (R.random() - .5))
m.put(EV["trombone"][0], clip("trombone", .1, 3.2, tempo=1.3), .44, .0, .3)
whoosh_q(EV["zoom"][0] + .1, .36, .2, 0, 300, 2400, up=True); thud_low(12.42, .2)
m.tick(12.97, .05, 0)                                                       # the deadpan blink

print("music peak", round(float(np.abs(m.mus[0]).max()), 3), "sfx peak", round(float(np.abs(m.dry[0]).max()), 3))
# ---- TO HERE ----
m.write("audio.wav", fade_in=.02, fade_out=(.28, .03))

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
