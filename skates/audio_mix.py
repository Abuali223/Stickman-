"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the smartest business duo in town (part 6)": no narrator, like parts 1-5. The same sneaky pizzicato track
# (series sound) from frame 1; the giant's BOOM on the ice kills it, Purple's laugh brings it back, the trombone ends it.
# ElevenLabs effects in snd/: a man's "whoa" (the hook hit on frame 1, also the giant and Purple, pitched), a woman's
# wobbling "whoa", a body slam, a slide on ice, a wooden crash, the hose, skates gliding, ice freezing and Red's "nooo",
# plus the series' ka-ching, snicker, laugh and trombone. Code-made: snow crunches, ice cracks, snow whumps, pops,
# an innocent whistle, bonks, bills and dings.
import subprocess
import numpy as np
from audio_kit import SR, _lp, _hp, _bp, decode
from common import ffmpeg
D = info["dur"]; N = m.N
R = np.random.default_rng(2032)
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
def pan_x(x): return float(np.clip((x - 540) / 600, -.85, .85))     # world x to pan (540 is the frame centre)
AP, BP, BP2 = pan_x(200), pan_x(760), pan_x(850)                     # Purple behind the snowman; Red before and after the stall slides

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
def twinkle(t, g=.03, p=0.):
    ding(t, g, p, 3136); ding(t + .05, g * .7, p, 4186)
def flap(t, g=.14, p=0.):                          # the price tag flips over
    n = int(.11 * SR); k = np.arange(n) / SR
    m.put(t, _bp(m.noise(n), 700, 4200) * np.sin(np.pi * k / .11) ** 2, g, p, .1)
    m.sfx("impactwood-medium-002", t + .09, 1.8, 5000, g * .5, p, .15)
def slide_whistle(t, d, f0, f1, g=.08, p=0.):
    k = ar(d); s = tone(f0, f1, d, .012, 6) * np.minimum(1, k / .03) * np.clip((d - k) / .05, 0, 1)
    m.put(t, s + .02 * _bp(m.noise(len(k)), 1000, 4000), g, p, .3)
def thud_low(t, g=.26, p=0., f=50):
    k = ar(.45); s = np.sin(2 * np.pi * np.cumsum(f + 60 * np.exp(-k * 25)) / SR) * np.exp(-k * 8)
    m.put(t, s, g, p, .2)
def rustle(t0, t1, g=.06, p=0.):                   # bills fluttering in the air
    t = t0
    while t < t1:
        d = .03 + .03 * R.random(); k = ar(d)
        m.put(t, _bp(m.noise(len(k)), 2500, 9000) * np.sin(np.pi * k / d), g * (.6 + .4 * R.random()), p + .5 * (R.random() - .5), .15)
        t += .025 + .05 * R.random()
def crunch(t, g=.14, p=0., heavy=False):          # a boot in fresh snow: a quick burst of tiny crackles
    d = .16 if heavy else .12; k = ar(d); n = len(k)
    grains = np.zeros(n)
    for _ in range(int(40 * d / .12)):
        i = int(R.random() * n * .9); L = int(.004 * SR); grains[i:i + L] += R.standard_normal(min(L, n - i)) * (.4 + R.random())
    s = _bp(grains, 500 if heavy else 900, 4200) * np.sin(np.pi * k / d) ** .7 + _lp(m.noise(n), 500) * .3 * np.exp(-k * 30)
    m.put(t, s, g, p, .12)
    if heavy: thud_low(t, g * 1.4, p, 38)
def crack(t, g=.2, p=0.):                          # ice cracking under the giant
    for i in range(5):
        k = ar(.05); m.put(t + i * .028 + .01 * R.random(), _hp(m.noise(len(k)), 1800) * np.exp(-k * 90), g * (1 - .12 * i), p, .2)
    k = ar(.3); m.put(t, tone(2400, 900, .3, .05, 40) * np.exp(-k * 14), g * .25, p, .3)
def whump(t, g=.35, p=0.):                         # a body (or a stall) into deep snow
    d = .4; k = ar(d); s = _lp(m.noise(len(k)), 600) * np.exp(-k * 9) + .5 * _bp(m.noise(len(k)), 900, 3000) * np.exp(-k * 22)
    m.put(t, s, g, p, .15); thud_low(t, g * .8, p, 42)
def bonk(t, g=.22, p=0.):                          # a cartoon knock on a head
    m.sfx("impactwood-medium-002", t, 1.25, 6000, g, p, .15)
    k = ar(.35); m.put(t + .01, tone(330, 220, .35, .1, 22) * np.exp(-k * 9), g * .5, p, .3)
def clack(t, g=.12, p=0.):                         # skates buckled on: two little clicks
    for i in range(2):
        m.sfx("metalclick", t + i * .07, 1.3, 7000, g, p, .1)
def squeak(t, g=.06, p=0.):                        # the hose valve twisted to MAX
    d = .14; k = ar(d); m.put(t, tone(900, 1600, d, .04, 50) * np.sin(np.pi * k / d), g, p, .2)
def gulp(t, g=.12, p=0.):
    k = ar(.12); m.put(t, tone(380, 160, .12) * np.sin(np.pi * k / .12), g, p, .15); pop(t + .1, g * .5, p, 260)
def brr(t, g=.08, p=0.):                           # the giant shakes his head awake
    d = .3; k = ar(d); m.put(t, tone(180, 160, d, .3, 26, "rich") * np.sin(np.pi * k / d), g, p, .2)
def whistle(t0, t1, g=.05, p=0.):                  # Purple whistles innocently while someone walks past
    notes = [(0, 1568), (.22, 1976), (.44, 2349), (.66, 1976), (.92, 1568), (1.16, 1760), (1.38, 1319)]
    t = t0; base = 0
    while t < t1:
        for dt, f in notes:
            if t0 + base + dt >= t1 - .1: break
            d = .19; k = ar(d); s = tone(f, f * 1.01, d, .012, 6) * np.minimum(1, k / .02) * np.clip((d - k) / .05, 0, 1)
            m.put(t0 + base + dt, s + .03 * _bp(m.noise(len(k)), 2000, 6000) * np.sin(np.pi * k / d), g, p, .3)
        base += 1.62; t = t0 + base

# ---------------- music: the series' sneaky track; the BOOM kills it, Purple's laugh brings it back ----------------
MUS_G = .3
mu = decode("snd/music.mp3", 2)[:N]
BOOM = ev("boom")
env = np.interp(np.arange(len(mu)) / SR, [0, .01, 6.6, 6.8, BOOM - .03, BOOM, 8.6, 8.72, 13.3, 13.45, 15.0, 15.3, D],
                [1, 1, 1, .55, .55, 0, 0, .85, .85, 0, 0, .8, 1])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G

# ---------------- ambience: a breezy winter park ----------------
m.wind_bed([(0, .12), (D, .12)])

# ---------------- the hose: on while Purple sprays, louder at MAX ----------------
hz = clip("hose", 0, None, norm=1., r=.1)
def hose(t0, t1, g, p=AP):
    n = int((t1 - t0) * SR); s = np.tile(hz, n // len(hz) + 1)[:n]
    m.put(t0, fade(s, .05, .1), g, p, .15)
hose(0, 2.55, .06); hose(4.18, ev("max"), .06); hose(ev("max"), 8.42, .11)
squeak(ev("max") - .04, .07, AP); whoosh_q(ev("max") + .1, .35, .12, AP, 600, 4000)

# ---------------- footsteps in the snow ----------------
for t in EV.get("step2", []): crunch(t, .12, pan_x(np.interp(t, [2.45, 3.4], [-150, 280])))
for t in EV.get("step3", []): crunch(t, .2, pan_x(np.interp(t, [5.4, 6.7], [-280, 276])), heavy=True)
for t in EV.get("stepP", []): crunch(t, .11, AP + .1)
for i, t in enumerate((14.92, 15.12, 15.32)): crunch(t, .05 + .02 * i, -.8)      # someone new walking in from the left

# ---------------- the hook: a man mid-slip on frame 1 ----------------
WH = clip("whoa_m", .19, 1.1, norm=1., r=.12)       # the voice starts right on frame 1
m.put(0, WH, .5, pan_x(400), .15)
slide_whistle(0, .22, 700, 1700, .045, pan_x(400))
thud_low(ev("land1"), .22, pan_x(420)); crunch(ev("land1"), .1, pan_x(420))
m.put(ev("slide1"), clip("slide", .25, 1.1, norm=1., r=.15), .3, pan_x(480), .15)
m.sfx("impactwood-medium-002", ev("stop1"), .9, 3000, .12, pan_x(600), .15)
pop(ev("hat"), .16, pan_x(540), 700)
for t in EV["see1"] + EV["see2"]:
    ding(t, .05, -.05, 1760); pop(t + .02, .08, -.05, 700)

# ---------------- Red sells the skates ----------------
for t in EV["pay"]: paper(t, .15, .15, 1)
for t in EV["kaching"]: m.put(t - .1, clip("kaching", 0, 1.0), .36, .25, .2)
for t in EV["handoff"]: m.cloth(t, .1, .08)
for t in EV["skateson"] + EV["skateson3"]: clack(t, .1, 0)
SK = clip("skate", .3, 2.2, norm=1., r=.3)
for t in EV["skate"]: m.put(t, SK, .26, .45, .2)
m.put(ev("skate3"), SK, .3, -.5, .2)
m.put(ev("snicker") + .05, clip("snicker", .7, 1.55, norm=1.), .22, AP, .2)
ding(ev("thumbs"), .05, AP, 2093); ding(ev("thumbs") + .1, .035, AP, 2637)
twinkle(ev("wink"), .04, BP)
whistle(ev("whistle"), 4.06, .045, AP)
m.put(ev("whoaW"), clip("whoa_w", .05, .95, norm=1., r=.15), .42, pan_x(320), .15)
thud_low(ev("land2"), .18, pan_x(360)); crunch(ev("land2"), .09, pan_x(360))
m.put(ev("slide2"), clip("slide", .25, 1.0, norm=1., r=.15), .26, pan_x(460), .15)
flap(ev("tag"), .13, BP + .1)
m.put(ev("freeze"), clip("freeze", 0, None, norm=1., r=.2), .2, .3, .3)
twinkle(ev("freeze") + .35, .04, .5); twinkle(ev("freeze") + .6, .035, .7)
paper(ev("count"), .1, BP, 4, .07)
m.sfx("impactwood-medium-002", ev("jiggle"), .7, 2500, .08, BP, .15)

# ---------------- the giant ----------------
gulp(ev("gulp"), .12, BP)
slide_whistle(ev("wobble"), .14, 500, 900, .04, pan_x(310)); slide_whistle(ev("wobble") + .14, .14, 900, 450, .04, pan_x(310))
m.put(ev("whoaG"), pitch(clip("whoa_m", .15, 1.0, norm=1., r=.12), .74), .5, pan_x(320), .15)
m.put(BOOM, clip("slam", 0, 1.2, norm=1., r=.3), .62, pan_x(340), .2)
thud_low(BOOM, .4, pan_x(340), 36); crack(BOOM + .03, .2, pan_x(340))
m.put(ev("slide3"), clip("slide", .2, 1.3, norm=1., r=.2), .42, pan_x(420), .15)
m.put(ev("crash") - .05, clip("crash", 0, None, norm=1., r=.3), .62, pan_x(700), .2)
paper(ev("crash") + .02, .14, BP, 4, .03)
m.put(ev("nooo"), clip("nooo", .08, 1.35, norm=1., r=.15), .42, BP2, .15)
whump(ev("whump"), .42, .7)
rustle(ev("flutter"), 9.7, .05, .3)
pop(ev("popup"), .16, BP2, 600); whoosh_q(ev("popup") + .05, .2, .06, BP2, 800, 4000)

# ---------------- Purple laughs, slips and flies ----------------
m.put(ev("laugh"), clip("laugh", 0, None, norm=1., r=.15), .4, AP, .15)
m.put(ev("whoaP"), pitch(clip("whoa_m", .15, .95, norm=1., r=.12), 1.14), .45, pan_x(300), .15)
thud_low(ev("whoaP") + .18, .16, pan_x(300)); crunch(ev("whoaP") + .18, .08, pan_x(300))
m.put(ev("slideP"), clip("slide", .3, .8, norm=1., r=.12), .24, pan_x(330), .15)
bonk(ev("bonkG"), .22, pan_x(500))
whoosh_q(ev("fly") + .3, .6, .22, .2, 400, 3800); slide_whistle(ev("fly"), .62, 600, 1500, .045, .3)
whump(ev("whumpP"), .32, BP2 + .1)
for i in range(22):                                # his boots kicking the air
    t = ev("kick") + i * .21
    if t < D - .1: whoosh_q(t, .12, .025, BP2 + .15, 900, 3500)

# ---------------- the ending ----------------
brr(ev("wake"), .08, pan_x(560))
m.cloth(ev("pick"), pan_x(600), .08)
bonk(ev("bonk"), .2, BP2); twinkle(ev("bonk") + .06, .04, BP2)
m.put(ev("trombone"), clip("trombone", .1, 3.3, tempo=1.7), .42, .0, .3)
# the same "whoa" as frame 1 starts .19 s before the end, so the loop runs straight into the hook
m.put(D - .19, clip("whoa_m", 0, .19, norm=None, r=.01) / (np.abs(decode("snd/whoa_m.mp3")[int(.19 * SR):int(1.1 * SR)]).max() + 1e-6), .5, pan_x(400), .15)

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
