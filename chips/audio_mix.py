"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the smartest business duo in town (part 7)": no narrator, like parts 1-6. The same sneaky pizzicato track
# (series sound) from frame 1; it drops away when the whole picnic freezes thirsty, ducks under the sun's sizzle,
# dips at Purple's own gulp and dies on the trombone, then comes back so the end runs into the first frame.
# ElevenLabs effects in snd/: a big chip crunch (the hook hit on frame 1), quiet munching, a bag ripping open, a
# "WHAT?!", a "hmph", a gulp, plus older ones: stampede, chugging, "ahh", panting, sizzle, ka-ching, snicker,
# trombone. Code-made: the salt shaker, pops, dings, whooshes, a skid, grass steps, bills, a clap and birds.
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
AP, BP = pan_x(170), pan_x(860)                    # Purple behind his table, Red behind the counter
PIC = pan_x(455)                                   # the picnic on the hill
LINE = {1: pan_x(675), 2: pan_x(550), 3: pan_x(425)}
EA, EB = -.2, .3                                   # Purple and Red after the push-in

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
def rattle(t0, t1, g=.08, p=0., rate=5.4):          # the salt shaker: a gritty shake on every down-stroke
    t = t0
    while t < t1:
        d = .05; k = ar(d); m.put(t, _bp(m.noise(len(k)), 2500, 9000) * np.exp(-k * 50), g * (.8 + .4 * R.random()), p, .1)
        k = ar(.03); m.put(t + .02, _bp(m.noise(len(k)), 5000, 11000) * np.exp(-k * 90), g * .5, p, .1)
        t += 1 / rate
def grass(t, g=.1, p=0.):                          # a soft step on grass
    d = .09; k = ar(d); m.put(t, _lp(m.noise(len(k)), 700) * np.exp(-k * 45) + .25 * _bp(m.noise(len(k)), 2000, 6000) * np.exp(-k * 70), g, p, .1)
def skid(t, g=.18, p=0.):                          # sneakers skidding on grass and dirt
    d = .3; k = ar(d); s = _bp(m.noise(len(k)), 900, 3200) * np.sin(np.pi * k / d) ** .6 * (1 - .5 * k / d)
    m.put(t, s, g, p, .15); slide_whistle(t, .2, 1300, 700, .03, p)
def clap(t, g=.4, p=0.):                           # the high five
    k = ar(.07); m.put(t, _bp(m.noise(len(k)), 900, 6000) * np.exp(-k * 70), g, p, .25)
    k = ar(.12); m.put(t, _lp(m.noise(len(k)), 400) * np.exp(-k * 40), g * .5, p, .2)
def tap(t, g=.12, p=0.):                           # a plastic bottle caught or set down
    k = ar(.06); m.put(t, tone(900, 500, .06) * np.exp(-k * 60), g, p, .15); pop(t, g * .6, p, 420)
def tweet(t, g=.025, p=0.):                        # a far-off bird
    for i in range(2 + int(R.random() * 2)):
        d = .07; k = ar(d); f = 3200 + 600 * R.random()
        m.put(t + i * .11, tone(f, f * 1.3, d) * np.sin(np.pi * k / d), g, p, .4)

# ---------------- music: the series' sneaky track ----------------
MUS_G = .3
mu = decode("snd/music.mp3", 2)[:N]
FRZ, JMP, WHT, GP, TB = ev("freeze"), ev("stampede"), ev("what"), ev("gulpP"), ev("trombone")
env = np.interp(np.arange(len(mu)) / SR,
                [0, .01, FRZ - .03, FRZ + .05, JMP, JMP + .2, WHT - .05, WHT, WHT + .5, 5.4, 5.6, 6.9, 7.2, GP - .03, GP + .05, TB - .1, TB, 15.0, 15.35, D],
                [1, 1, 1, .12, .12, .95, .95, .45, 1, 1, .55, .55, 1, 1, .35, .35, 0, 0, .8, 1])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G

# ---------------- ambience: a breezy, sunny valley ----------------
m.wind_bed([(0, .05), (D, .05)])
for t, p in ((.9, -.7), (3.9, .8), (6.4, -.6), (9.6, .7), (11.6, -.8), (13.6, .6)): tweet(t, .022, p)

# ---------------- the hook: the whole picnic crunching on frame 1 ----------------
CR = clip("crunch", .38, None, norm=1., r=.12)       # the crunch starts right on frame 1
m.put(0, CR, .55, PIC, .15); pop(0, .14, PIC, 640); thud_low(0, .1, PIC, 60)
MU = clip("munch", 0, None, norm=1., r=.2)
m.put(.0, MU[: int((FRZ - .02) * SR)] * np.linspace(1, .7, int((FRZ - .02) * SR)), .14, PIC, .15)
for i, t in enumerate(EV["crunch"]): m.put(t, clip("crunch", .4, .85, norm=1., r=.08), .2, PIC + (-.12, .1, -.05, .14, -.15)[i % 5], .12)
m.cloth(ev("catch"), PIC - .1, .1); pop(ev("catch"), .08, PIC - .1, 500)
m.put(ev("rip") - .62, clip("bag", .5, None, norm=1., r=.1), .3, PIC - .15, .15)
m.cloth(.42, AP + .2, .06); tap(.47, .06, AP + .2)
rattle(.62, 1.45, .09, AP + .15)

# ---------------- everyone gets thirsty at once ----------------
m.put(FRZ + .03, clip("gulp", 0, 1.2, norm=1., r=.15), .42, PIC, .2)
for i in range(3): pop(ev("bang") + i * .05, .14, PIC + (i - 1) * .15, 700 + 90 * i)
ding(ev("bang") + .02, .04, PIC, 1760)
whoosh_q(1.97, .2, .08, PIC + .2, 900, 4000)
m.put(JMP, clip("stampede", 2.55, 3.85, norm=1., r=.25), .5, (PIC + LINE[2]) / 2, .15)
flap(ev("flip"), .14, BP); ding(ev("ding"), .08, BP, 1568); twinkle(ev("ding") + .12, .04, BP)
skid(ev("skid"), .2, LINE[2]); thud_low(ev("skid") + .05, .1, LINE[2], 70)
m.put(WHT - .08, clip("what", .08, .95, norm=1., r=.12), .52, LINE[2], .15)

# ---------------- paying $30 ----------------
m.put(ev("hmph") - .1, clip("hmph", .05, .8, norm=1., r=.1), .45, LINE[3], .15)
m.cloth(ev("pocket"), LINE[1], .08); paper(ev("pocket") + .04, .1, LINE[1], 2)
m.put(ev("kaching") + .02, clip("kaching", 0, 1.0), .34, BP - .1, .2)
for t in EV["throw"]: whoosh_q(t + .05, .22, .1, LINE[2], 800, 4000)
m.put(ev("kaching2") - .1, clip("kaching", 0, 1.0), .34, BP - .1, .2); paper(ev("kaching2"), .08, BP - .1, 2)
m.cloth(ev("handoff"), BP - .2, .08); tap(ev("handoff") + .02, .08, LINE[1])
for t in EV["toss"]: whoosh_q(t + .12, .28, .1, BP - .1, 700, 3800); slide_whistle(t, .26, 900, 1500, .025, BP - .15)
for t in EV["catch2"]: tap(t, .12, LINE[2] if t < 6 else LINE[3])
CH = clip("chug", .22, 1.15, norm=1., r=.12)
m.put(ev("chug1"), CH, .3, LINE[1], .15); m.put(ev("chug2"), pitch(CH, 1.06), .3, LINE[2], .15)
m.put(ev("chug3"), pitch(CH, .94), .4, LINE[3], .15)
AH = clip("ahh", .02, 1.5, norm=1., r=.25)
m.put(ev("ahh1"), pitch(AH, 1.28), .32, LINE[1], .15); m.put(ev("ahh2"), pitch(AH, 1.12), .32, LINE[2], .15)
m.put(ev("ahh3"), pitch(AH, .93), .4, LINE[3], .15)

# ---------------- the stubborn one, the sun, and the free bag ----------------
for t in EV["step3"]: grass(t, .1, LINE[3] - .05)
for t in EV["step3b"]: grass(t, .12, LINE[3] - .05)
SZ = clip("sizzle", 0, 1.55, norm=1., r=.4)
m.put(ev("sizzle"), SZ, .22, LINE[3] - .1, .2); slide_whistle(ev("sizzle") + .5, .5, 900, 380, .03, LINE[3])
PA = clip("pant", 0, None, norm=1., r=.15)
m.put(ev("pant"), PA[: int(.62 * SR)], .26, LINE[3], .15); m.put(6.64, fade(PA[: int(.8 * SR)], .02, .1), .3, LINE[3], .15)
m.put(ev("offer") - .55, clip("bag", .45, .9, norm=1., r=.08), .16, AP + .25, .15); pop(6.27, .12, AP + .2, 760); twinkle(6.3, .035, AP + .2)
for i in range(3): whoosh_q(ev("shakeno") + i * .06, .07, .05, LINE[3], 1200, 4500)
whoosh_q(ev("throw", 1) + .05, .22, .12, LINE[3], 700, 3800)
m.put(ev("wallet") - .1, clip("kaching", 0, 1.0), .42, BP - .1, .2); thud_low(ev("wallet"), .16, BP - .1, 80)
m.sfx("impactwood-medium-002", ev("wallet"), 1.1, 4000, .14, BP - .1, .15)
for i in range(6):                                 # Red counts the pile
    t = ev("count") + .1 + i * .39
    paper(t, .07, BP, 1)

# ---------------- back up the hill; Purple walks over ----------------
for i, t in enumerate(np.arange(9.5, 10.35, .25)): grass(t, .05, PIC + .2 - .1 * (i % 3))
for t in EV["sit"]: m.cloth(t, PIC, .07); thud_low(t, .06, PIC, 90)
for t in EV["stepP"]: grass(t, .09, pan_x(np.interp(t, [9.95, 10.95], [170, 670])))
for t in EV["crunchL"]:
    if t < GP - .1: m.put(t, clip("crunch", .4, .8, norm=1., r=.06), .07, PIC - .2, .1)

# ---------------- the split ----------------
for i, t in enumerate(EV["deal"]): paper(t, .11, pan_x(745) if i % 2 == 0 else pan_x(950), 1)
clap(ev("clap"), .38, pan_x(765)); twinkle(ev("clap") + .04, .05, pan_x(765)); ding(ev("clap") + .03, .04, pan_x(765), 2093)

# ---------------- the twist: Purple ate his own chip ----------------
m.cloth(ev("pocketP"), EA, .07)
m.put(ev("crunchP"), CR, .5, EA, .15)
m.put(GP, clip("gulp", 0, 1.2, norm=1., r=.15), .45, EA, .2)
ding(ev("show"), .06, EB - .2, 1568); twinkle(ev("show") + .08, .045, EB - .2)
m.nb(13.86, 350, 2400, .6, .12, .4, .16, EA)          # Purple's sigh
m.sfx("impactwood-medium-002", ev("slap"), 1.25, 4500, .22, EA + .2, .15); paper(ev("slap"), .18, EA + .2, 1)
m.put(TB, clip("trombone", .1, 3.3, tempo=1.7), .42, .0, .3)
tap(14.24, .1, EA + .2)
m.put(ev("chugP"), CH, .32, EA, .15)
m.put(ev("snicker") + .05, clip("snicker", .7, 1.55, norm=1.), .24, EB, .2)
rustle(14.55, 15.5, .035, EB)
m.put(ev("loop"), clip("crunch", .4, .85, norm=1., r=.06), .08, -.6, .1)      # the picnic, still crunching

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
