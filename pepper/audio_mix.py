"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the smartest business duo in town (part 5)": no narrator, like parts 1-4. The same sneaky pizzicato track
# (series sound) from frame 1, cut by a record scratch when the wind turns. ElevenLabs effects in snd/: a man's
# sneeze (the hook hit on frame 1), a woman's triple sneeze, Red's long build-up and giant sneeze, Purple's sneeze,
# a nose-blow honk and a gust of wind, plus the series' ka-ching, snicker, the bald man's "mmm" and the trombone.
# Code-made: the fan's hum, tissue fwips, sniffs, bills, dings, a slide whistle, the clothespin's ping, steps, birds.
import subprocess
import numpy as np
from audio_kit import SR, _lp, _hp, _bp, decode
from common import ffmpeg
D = info["dur"]; N = m.N
R = np.random.default_rng(2031)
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

# where each customer stands, for panning (world x 540 is the frame centre)
WALKS = {"c1": [(0, 250), (1.05, 214), (1.72, 712), (3.05, 712), (3.95, 1270)],
         "c2": [(0, -140), (2.3, -140), (3.3, 244), (4.92, 214), (5.42, 712), (6.25, 712), (7.05, 1270)],
         "c3": [(0, -140), (11.8, -140), (12.6, 300), (13.7, 300), (14.6, -170)]}
def pan_of(who, t):
    k = WALKS[who]; x = np.interp(t, [a for a, _ in k], [b for _, b in k]); return float(np.clip((x - 540) / 600, -.85, .85))
ZP, AP, BP, FP = -.49, .04, .59, -.2               # the pepper zone, Purple, Red, the fan

# ---------------- code-made sounds ----------------
def tone(f0, f1, d, wob=0., wobf=7., shape="sin"):
    k = ar(d); f = f0 * (f1 / f0) ** (k / d) * (1 + wob * np.sin(2 * np.pi * wobf * k)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == "sin" else np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)
def pop(t, g=.3, p=0., f=520):
    k = ar(.09); s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-k * 60))) / SR) * np.exp(-k * 38)
    m.put(t, fade(s, .001, .02), g, p, .15)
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
def flap(t, g=.14, p=0.):                          # the price tag flips over
    n = int(.11 * SR); k = np.arange(n) / SR
    m.put(t, _bp(m.noise(n), 700, 4200) * np.sin(np.pi * k / .11) ** 2, g, p, .1)
    m.sfx("impactwood-medium-002", t + .09, 1.8, 5000, g * .5, p, .15)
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
def twinkle(t, g=.03, p=0.):
    ding(t, g, p, 3136); ding(t + .05, g * .7, p, 4186)
def fan_hum(t0, t1, g=.05, p=0.):                  # the box fan: a motor hum and the chop of the blades
    d = t1 - t0; k = ar(d); s = tone(118, 118, d, .003, 3, "rich") * .45 + _bp(m.noise(len(k)), 300, 2400) * (.55 + .45 * np.sin(2 * np.pi * 14.5 * k))
    m.put(t0, fade(s * np.minimum(1, k / .05), .01, .3), g, p, .15)
def fwip(t, g=.13, p=0.):                          # a tissue whipped out of the box
    whoosh_q(t, .13, g, p, 1800, 7500); paper(t + .05, g * .5, p, 1)
def sniff(t, g=.12, p=0., n=2):                    # quick sniffs through the nose
    for i in range(n):
        d = .09; k = ar(d); s = _bp(m.noise(len(k)), 1400, 5200) * np.sin(np.pi * k / d) ** 1.5 * (.7 + .3 * k / d)
        m.put(t + i * .13, s, g * (1 + .2 * i), p, .1)
def ping(t, g=.12, p=0.):                          # the clothespin pops off its nose
    for f, a in ((2350, 1), (3520, .45), (5280, .2)):
        k = ar(.5); m.put(t, np.sin(2 * np.pi * f * k) * np.exp(-k * 9) * a, g, p, .3)
    pop(t, g * .8, p, 900)
def rustle(t0, t1, g=.06, p=0.):                   # bills fluttering in the air
    t = t0
    while t < t1:
        d = .03 + .03 * R.random(); k = ar(d)
        m.put(t, _bp(m.noise(len(k)), 2500, 9000) * np.sin(np.pi * k / d), g * (.6 + .4 * R.random()), p + .5 * (R.random() - .5), .15)
        t += .025 + .05 * R.random()
def thump_box(t, g=.12, p=0.):                     # an empty cardboard box shaken upside down
    k = ar(.09); m.put(t, _lp(m.noise(len(k)), 700) * np.exp(-k * 45), g, p, .1); pop(t, g * .4, p, 300)
def pff(t, g=.1, p=0.):                            # a puff of dust
    d = .35; k = ar(d); m.put(t, _lp(m.noise(len(k)), 1200) * np.sin(np.pi * k / d) ** 2 * np.exp(-k * 4), g, p, .2)
def wind(t0, t1, g=.06, p=0., lo=200, hi=1400):
    d = t1 - t0; k = ar(d); s = _bp(m.noise(len(k)), lo, hi) * np.sin(np.pi * k / d) ** 1.5 * (.7 + .3 * np.sin(2 * np.pi * 2.3 * k))
    m.put(t0, s, g, p, .3)
def plip(t, g=.1, p=0.):                           # a drop from Red's nose
    k = ar(.12); s = np.sin(2 * np.pi * np.cumsum(700 + 1400 * k / .12) / SR) * np.exp(-k * 35)
    m.put(t, s, g, p, .3)
def squeak(t, g=.05, p=0.):                        # a bill rubbed on a shiny head
    d = .07; k = ar(d); m.put(t, tone(1900, 2700, d, .02, 40) * np.sin(np.pi * k / d), g, p, .2)
def rattle(t0, t1, g=.05, p=0.):                   # pepper grains shaken out of the sack
    t = t0
    while t < t1:
        k = ar(.012); m.put(t, _bp(m.noise(len(k)), 3000, 9000) * np.exp(-k * 300), g * (.5 + .5 * R.random()), p, .1); t += .008 + .012 * R.random()

# ---------------- music: the series' sneaky track, dipped while the wind dies, cut when it turns ----------------
MUS_G = .3
mu = decode("snd/music.mp3", 2)[:N]
STOP = ev("scratch")                               # 7.0
env = np.interp(np.arange(len(mu)) / SR, [0, .01, 5.6, 5.85, 6.45, 6.62, STOP - .06, STOP + .02, D], [1, 1, 1, .5, .5, 1, 1, 0, 0])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G
scratch(STOP - .05, .3)

# ---------------- ambience: the street and the fan ----------------
m.street_bed([(0, .13), (STOP, .13), (STOP + .05, .1), (D, .1)])
fan_hum(0, D, .045, FP)
for t in (1.4, 3.7, 6.0, 11.25, 12.2, 14.4):
    chirp(t + .2 * R.random(), .018 + .01 * R.random(), .3 + .5 * R.random())

# ---------------- footsteps ----------------
for k, who, g in (("step", "c1", .17), ("step2", "c2", .13), ("step3", "c3", .17)):
    for t in EV.get(k, []):
        m.step(t, pan_of(who, t), g, "concrete")

# ---------------- the hook: a man mid-sneeze in the pepper on frame 1 ----------------
m.put(0, clip("sneeze_m", 1.0, None, norm=1., r=.15), .55, ZP, .15)
thud_low(0, .12, ZP)
t2 = ev("sneeze1b")                                # the second, smaller one
m.put(t2 - .3, pitch(clip("sneeze_m", .1, .42, norm=1., r=.05), 1.12), .17, ZP, .12)
m.put(t2 - .05, pitch(clip("sneeze_m", .98, None, norm=1., r=.12), 1.12), .32, ZP, .12)
m.put(ev("sneezeW"), clip("sneeze_w3", 0, None, norm=1., r=.15), .5, ZP, .15)
for t in EV["see"]:
    ding(t, .05, -.3, 1760); pop(t + .02, .08, -.3, 700)
for t in EV["fwip"]:
    fwip(t, .14, BP)

# ---------------- Red sells the cure ----------------
for t in EV["pay"]:
    paper(t, .15, .25, 1)
for t in EV["kaching"]:
    m.put(t - .1, clip("kaching", 0, 1.0), .36, .33, .2)
for t in EV["handoff"]:
    m.cloth(t, .25, .08)
m.put(ev("honk") - .1, clip("honk", .15, .95, norm=1., r=.12), .46, .3, .12)
m.put(ev("toot"), pitch(clip("honk", .25, .6, norm=1., r=.08), 1.55), .2, .3, .12)
m.put(ev("snicker") + .05, clip("snicker", .7, 1.55, norm=1.), .22, AP, .2)
ding(ev("thumbs"), .05, AP, 2093); ding(ev("thumbs") + .1, .035, AP, 2637)
twinkle(ev("wink"), .04, BP)
flap(ev("tag"), .13, .75)
rattle(ev("pour"), ev("pour") + .2, .06, FP); m.cloth(ev("pour") - .12, AP, .06)

# ---------------- the wind turns ----------------
wind(ev("windtwitch"), ev("windtwitch") + .5, .05, -.4)
m.put(ev("gust") - .08, clip("gust", 0, None, norm=1., r=.4), .4, 0, .2)
wind(ev("gust"), ev("gust") + 1.4, .05, .3, 300, 2000)
for t in (7.27, 7.37):
    m.sfx("impactwood-medium-002", t, 2.3, 6500, .05, AP, .1)
sniff(ev("sniffR"), .14, BP)
m.cloth(ev("boxgrab"), BP, .08)
for i in range(3):
    thump_box(ev("boxshake") + i * .05, .11, BP)
pff(ev("dust"), .1, BP)

# ---------------- Red's giant sneeze ----------------
# the take's "aaah" builds from 1.2 s and the CHOO lands at 2.88 s; lift the quiet start so every stage is heard
big = clip("sneeze_big", 0, None, norm=1., r=.2); kb = np.arange(len(big)) / SR
big = big * np.interp(kb, [0, 1.15, 1.3, 1.9, 2.4, 9], [0, 0, 3.2, 1.8, 1, 1])
m.put(ev("big") - 2.88, fade(big, .01, .2), .58, BP, .15)
slide_whistle(ev("build"), 9.24 - ev("build"), 260, 1050, .045, BP)
B9 = ev("big")
thud_low(B9, .3, .3); whoosh_q(B9 + .1, .5, .2, -.2, 300, 3000, up=False)
paper(B9 + .02, .16, BP, 4, .03); rustle(B9 + .05, B9 + .5, .09, .2)
ping(ev("ping"), .1, AP); slide_whistle(ev("ping") + .02, .5, 900, 1500, .03, -.2)
m.sfx("impactwood-medium-002", ev("ping") + 1.39, 2.6, 6000, .05, -.7, .1)   # the clothespin lands on the road
rustle(ev("flutter"), 10.7, .05, 0)
sniff(ev("sniffP"), .12, AP, 2)
m.put(ev("psneeze") - .52, clip("sneeze_p", 0, None, norm=1., r=.15), .5, AP - .1, .15)
whoosh_q(ev("psneeze") + .15, .45, .18, -.5, 400, 3600, up=False); rustle(ev("psneeze"), ev("psneeze") + .4, .07, -.5)
plip(ev("drip"), .09, BP)

# ---------------- the bald man gets it all ----------------
for i in range(4):
    squeak(ev("polish") + i * .045, .045, pan_of("c3", 13.0))
T = ev("ting")
ding(T, .1, -.4, 2093); twinkle(T + .02, .05, -.4)
m.put(ev("mmm"), clip("mmm", 0, None, norm=1., r=.15), .26, pan_of("c3", 13.06), .12)
ding(ev("thumbs3"), .05, -.4, 2093); ding(ev("thumbs3") + .1, .035, -.4, 2637)
m.put(ev("trombone"), clip("trombone", .1, 3.3, tempo=1.7), .42, .0, .3)
# both of them, a tiny sneeze: it runs straight into the big one on frame 1
E = ev("end")
m.put(E - .52, pitch(clip("sneeze_p", 0, 1.1, norm=1., r=.1), 1.18), .2, AP, .12)
m.put(E - 1.0, pitch(clip("sneeze_m", .6, 1.4, norm=1., r=.1), .92), .18, BP, .12)

print("music peak", round(float(np.abs(m.mus[0]).max()), 3), "sfx peak", round(float(np.abs(m.dry[0]).max()), 3))
# ---- TO HERE ----
m.write("audio.wav", fade_in=.01, fade_out=(.08, .03))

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
