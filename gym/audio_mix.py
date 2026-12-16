"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=9)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the gym is full but you have a 200 iq plan": no narrator. A funky workout track (ElevenLabs music)
# that stops dead when the bar lands, ElevenLabs effects in snd/, and code-made pops, claps, clanks and steps.
# The gym ambience thins out once everyone has run for the shakes; the end is crickets and a sad trombone.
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
WALKS = {"hero": [(0, -150), (.2, -150), (3.0, 380), (16.3, 380), (18.6, -170), (19.8, -170), (22.0, 365), (31.6, 365), (33.1, 968), (33.7, 968), (35.0, 745), (50, 745)],
         "muscle": [(0, 770), (27.35, 770), (29.2, -260), (44.4, -260), (46.8, 870), (50, 870)],
         "lady": [(0, 200), (26.7, 200), (27.9, -200), (50, -200)],
         "selfie": [(0, 950), (26.9, 950), (28.75, -220), (50, -220)]}
def pan_of(who, t):
    k = WALKS[who]; x = np.interp(t, [a for a, _ in k], [b for _, b in k]); return float(np.clip((x - 540) / 560, -.9, .9))

# ---------------- code-made sounds ----------------
def tone(f0, f1, d, wob=0., wobf=7., shape="sin"):
    k = ar(d); f = f0 * (f1 / f0) ** (k / d) * (1 + wob * np.sin(2 * np.pi * wobf * k)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == "sin" else np.sin(ph) + .35 * np.sin(2 * ph) + .15 * np.sin(3 * ph)
def pop(t, g=.35, p=0., f=520):                   # bubbly cartoon pop for speech bubbles
    k = ar(.09); s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-k * 60))) / SR) * np.exp(-k * 38)
    m.put(t, fade(s, .001, .02), g, p, .15)
def whoosh_q(t, d=.32, g=.22, p=0., lo=500, hi=3500, up=True):
    n = int(d * SR); x = np.linspace(0, 1, n); e = np.sin(np.pi * x) ** 2
    s = _bp(m.noise(n), lo, hi) * e; s = s * (.6 + .8 * (x if up else 1 - x))
    m.put(t - d / 2, s, g, p, .2)
def alert(t, g=.14, p=0., f=1320):                # the little "!" sting over a head
    k = ar(.18); s = (np.sin(2 * np.pi * f * k) + .4 * np.sin(2 * np.pi * 2 * f * k)) * np.exp(-k * 22)
    m.put(t, fade(s, .001, .03), g, p, .25)
def clap(t, g=.22, p=0.):
    for j in range(2):
        d = .06; k = ar(d); s = _bp(m.noise(len(k)), 900, 4200) * np.exp(-k * 70)
        m.put(t + j * .009, s, g * (1 - .35 * j), p, .2)
def chuckle(t, g=.16, p=0., n=4, f0=128):         # big guy giggling at his phone: "heh-heh-heh"
    for i in range(n):
        d = .11; k = ar(d); f = f0 * (1.08 - .05 * i) * (1 - .18 * k / d)
        ph = np.cumsum(f) / SR; saw = 2 * (ph % 1) - 1
        s = _bp(saw + .25 * m.noise(len(k)), 350, 1900) * np.sin(np.pi * k / d) ** 1.5
        m.put(t + i * .15, s, g * (1 - .1 * i), p, .15)
def whimper(t, g=.12, p=0.):                      # the tiny "help..."
    for i, (a, b, d) in enumerate(((340, 300, .28), (320, 230, .42))):
        k = ar(d); s = tone(a, b, d, .03, 6.5, "rich") * np.sin(np.pi * k / d) ** 2
        m.put(t + i * .34, _bp(s, 250, 2400), g, p, .25)
def slide_whistle(t, d, f0, f1, g=.1, p=0.):
    k = ar(d); s = tone(f0, f1, d, .012, 6) * np.minimum(1, k / .03) * np.clip((d - k) / .05, 0, 1)
    m.put(t, s + .02 * _bp(m.noise(len(k)), 1000, 4000), g, p, .3)
def sparkle(t, g=.08, p=0.):
    for i, f in enumerate((2093, 2637, 3136, 4186)):
        k = ar(.25); m.put(t + i * .045, np.sin(2 * np.pi * f * k) * np.exp(-k * 16), g, p, .4)
def plink(t, f, g=.07, p=0.):                     # tiptoe pizzicato
    k = ar(.16); s = (np.sin(2 * np.pi * f * k) + .3 * np.sin(4 * np.pi * f * k)) * np.exp(-k * 30)
    m.put(t, fade(s, .001, .02), g, p, .2)
def thud_low(t, g=.3, p=0.):
    k = ar(.5); s = np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-k * 25)) / SR) * np.exp(-k * 7)
    m.put(t, s, g, p, .2)
def tape_rush(t0, t1, g=.07):                     # time flying past under the card
    n = int((t1 - t0) * SR); x = np.linspace(0, 1, n)
    m.put(t0, _bp(m.noise(n), 1200, 6000) * np.sin(np.pi * x) ** 2 * (.5 + x), g, 0, .3)

# ---------------- music: funky workout track, dead stop when the bar lands ----------------
MUS_G = .3
mu = decode("snd/music.mp3", 2)[:N]
STOP = ev("musicstop")                             # 40.6
tt = np.arange(len(mu)) / SR
env = np.interp(tt, [0, .03, 8.05, 8.2, 9.45, 9.7, STOP - .04, STOP + .02, D], [0, 1, 1, .45, .45, 1, 1, 0, 0])
m.mus[0][: len(mu)] += mu[:, 0] * env * MUS_G
m.mus[1][: len(mu)] += mu[:, 1] * env * MUS_G

# ---------------- gym ambience: busy, then empty after the stampede ----------------
amb = decode("snd/amb.mp3")
xf = int(.5 * SR); loop = np.zeros(N + len(amb))       # overlap-add copies of the 30 s bed with 0.5 s crossfades
pos = 0
while pos < N:
    seg_ = amb.copy(); seg_[:xf] *= np.linspace(0, 1, xf); seg_[-xf:] *= np.linspace(1, 0, xf)
    loop[pos:pos + len(seg_)] += seg_; pos += len(amb) - xf
loop = loop[:N]
ae = np.interp(np.arange(len(loop)) / SR, [0, 26.8, 29.6, 40.4, 40.7, D], [.75, .75, .18, .18, .1, .1])
m.put(0, fade(loop * ae, .2, .6), .9, 0, .15)

# ---------------- footsteps (plants come from the film's walkers) ----------------
for who, g, srf in (("hero", .2, "wood"), ("muscle", .3, "wood"), ("lady", .12, "wood"), ("selfie", .13, "wood")):
    for t in info["plants"].get(who, []):
        if who == "hero" and 16.3 < t < 18.7:
            continue                                # tiptoe: plinks instead of steps
        m.step(t, pan_of(who, t), g, srf)
for i, t in enumerate(t for t in info["plants"].get("hero", []) if 16.3 < t < 18.7):
    plink(t, (784, 659, 523, 659)[i % 4], .07, pan_of("hero", t))

# ---------------- events ----------------
m.put(ev("whistle"), clip("whistle", 0, 2.7, norm=.9, r=.4), .3, pan_of("hero", 1.2), .3)
pop(3.45, .3, pan_of("hero", 3.45), 560); pop(4.95, .3, .4, 440)
for t in (3.62, 3.78):                             # the muscle guy's phone taps
    m.tick(t, .04, .4)
m.put(5.9, clip("ticking", .1, 2.6, norm=.8, r=.4), .12, .3, .2)   # waiting, arms crossed
whoosh_q(8.18, .4, .26, 0, 400, 3000, up=True)
m.put(8.35, clip("ticking", 3.2, 5.0, tempo=1.6, norm=.9), .2, 0, .2)
tape_rush(8.3, 9.3)
whoosh_q(9.47, .4, .24, 0, 400, 3000, up=False)
chuckle(ev("laugh"), .17, .4)
m.put(ev("gasp1") - .1, clip("gasp", .15, .9, norm=.8), .22, pan_of("hero", 13.6), .2)   # one gasp, the idea
m.put(ev("ding"), clip("ding", 0, 1.3, norm=.9), .34, pan_of("hero", 13.7), .3)
for i in range(3):                                 # rubbing hands
    m.cloth(14.6 + i * .2, pan_of("hero", 14.6), .1)
slide_whistle(15.45, .5, 380, 760, .05, -.2)       # gets up
m.sfx("impactwood-medium-001", ev("thud"), .8, 2400, .32, pan_of("hero", 22.2), .2); thud_low(ev("thud"), .1)
pop(23.62, .28, pan_of("hero", 23.6), 600)
m.put(ev("ahem") - .6, clip("ahem", .4, 1.7, norm=.95), .42, pan_of("hero", 23.6), .2)
m.put(ev("gasp") - .15, clip("gasp", 0, 1.5, norm=.9), .36, .15, .2)   # everybody gasps
alert(25.0, .12, .4); alert(25.3, .12, -.6, 1480); alert(25.65, .12, .7, 1180)
m.put(ev("phonedrop"), clip("phonedrop", 0, 1.1, norm=.9), .3, .3, .2)
m.put(ev("stampede") - .1, clip("stampede", .1, 3.3, norm=.95), .42, -.15, .2)
whoosh_q(ev("whooshby"), .5, .3, -.1, 300, 2600, up=False)
for t in EV["clap"]:
    clap(t, .24, pan_of("hero", t))
for t in EV["clank"]:
    m.sfx("impactmetal-heavy-001" if t < 34 else "impactmetal-heavy-002", t, .9, 5000, .34, pan_of("hero", t) - .1, .25)
m.put(ev("roll"), clip("roll", 2.0, 3.35, norm=.85, r=.2), .28, .25, .2)
m.sfx("impactglass-light-002", ev("crunch"), 1.1, 6000, .2, .25, .2); m.sfx("impactplate-light-001", ev("crunch"), 1.3, 6000, .14, .25, .2)
m.sfx("impactsoft-medium-001", ev("sit"), .8, 2400, .22, .2, .2)
m.sfx("impactmetal-medium-001", ev("unrack"), 1.0, 5000, .2, .15, .25)
m.put(ev("strain1") - .05, clip("strain", .1, .7, norm=.85), .26, .15, .2)
sparkle(ev("sparkle"), .07, .15)
slide_whistle(ev("uhoh"), .45, 900, 260, .09, .15)
m.put(ev("clang") - .01, clip("clang", 0, 1.5, norm=1., r=.3), .55, .1, .3); thud_low(ev("clang"), .26, .1)
m.put(ev("strain"), clip("strain", 1.5, 3.5, norm=.85, r=.35), .3, .1, .2)
for t in np.arange(40.7, 42.9, .3):                # the bar rattles on his chest while he kicks
    if R.random() < .6:
        m.sfx("impactmetal-light-00%d" % (1 + int(R.random() * 3)), t + .1 * R.random(), 1.3, 5000, .05, .15, .2)
pop(42.6, .18, -.05, 700); whimper(42.7, .12, -.05)
cr = clip("crickets", .3, 2.2, norm=.8, r=.5); m.put(ev("crickets"), fade(cr, .3, .5), .22, 0, .3)
pop(ev("huff"), .3, pan_of("muscle", ev("huff")), 420)
m.put(ev("huff") - .1, clip("huff", .1, 1.9, norm=.95, r=.3), .38, pan_of("muscle", ev("huff")), .2)
slide_whistle(ev("lift"), .48, 300, 1100, .07, .4)
m.put(ev("ting"), clip("ding", 0, .9, norm=.9), .2, .3, .3)
m.put(ev("phew") - .05, clip("phew", .1, 1.6, norm=.9), .3, .05, .2)
sparkle(ev("thumb"), .06, .3); pop(ev("thumb"), .2, .3, 760)
m.put(ev("trombone") - .1, clip("trombone", .05, 3.2, tempo=1.75, r=.25), .44, 0, .3)
m.tick(49.3, .05, .3)                              # the deadpan blink
for i, t in enumerate(EV.get("shutter", [])):      # selfie guy's camera
    if 0 < t < 25:
        m.put(t, clip("shutter", 0, .4, norm=.8), .14, .7, .15)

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
