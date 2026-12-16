"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: the beach is too crowded": two voiced characters (ElevenLabs lines placed by make_dialog.py, dialog.json;
# the "SHARK!" line goes through a megaphone), a sunny ukulele track that stops dead when the fin shows up and
# comes back for the shark's last line, a crowded beach bed that empties into calm waves after the panic,
# ElevenLabs effects in snd/ (megaphone squeal, crowd screaming, splash, flipper steps) and code-made pops, boings and stings.
import subprocess
import numpy as np
from audio_kit import SR, _lp, _hp, _bp, decode
from common import ffmpeg
D = info["dur"]; N = m.N
ar = lambda d: np.arange(int(d * SR)) / SR
EV = {}
for e in info["events"]:
    EV.setdefault(e["k"], []).append(e["t"])
ev = lambda k, i=0: EV[k][i]

def fade(s, a=.004, r=.03):
    n = len(s); ai = max(1, min(n, int(a * SR))); ri = max(1, min(n, int(r * SR)))
    s = s.copy(); s[:ai] *= np.linspace(0, 1, ai); s[-ri:] *= np.linspace(1, 0, ri); return s

_cache = {}
def clip(name, a=0., b=None, norm=None, r=.04):
    """A piece of snd/<name>.mp3 from a to b seconds."""
    if name not in _cache:
        _cache[name] = decode(f"snd/{name}.mp3")
    x = _cache[name]; x = x[int(a * SR): int(b * SR) if b else None]
    if norm: x = x / (np.abs(x).max() + 1e-6) * norm
    return fade(x, .004, r)

# where things are, for panning (world x 540 is the frame centre)
PAN = {"tower": -.45, "lg_chair": .05, "shark": .35, "sea": .2, "crowd": .1}

# ---------------- the voices ----------------
def megaphone_fx(x):
    """small horn speaker: band-limited, a little clipped, with a short metallic echo"""
    y = _bp(x, 420, 3600) * 3.2
    y = np.tanh(y * 1.6) / 1.6
    d = int(.011 * SR); z = y.copy(); z[d:] += .35 * y[:-d]
    return z
DL = json.load(open("dialog.json"))
act = np.zeros(N)                                   # where someone is talking, for ducking the music
for L in DL:
    x = decode(f"snd/{L['k']}.mp3")
    x = np.concatenate([x[int(a * SR):int(b * SR)] for a, b in L["keep"]])
    if L["k"] == "l2":
        x = megaphone_fx(x)
    hop = int(.05 * SR); n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)); loud = r[r > r.max() * .25]
    level = float(np.sqrt((loud ** 2).mean())) if len(loud) else float(r.max())
    target = {"l2": .08, "l4": .08}.get(L["k"], .085)
    x = fade(_hp(x, 90) * (target / max(level, 1e-6)), .01, .06)
    i = int(L["t0"] * SR); j = min(N, i + len(x)); m.vo[i:j] += x[:j - i]
    e = np.abs(x[:j - i]); k = int(.12 * SR); e = np.convolve(e, np.ones(k) / k, "same")
    act[i:j] = np.maximum(act[i:j], np.clip(e / (np.abs(x).max() * .18 + 1e-6), 0, 1))
print("voice peak", round(float(np.abs(m.vo).max()), 3))

# ---------------- music: sunny ukulele; dead stop when the fin shows; back for the shark's last line ----------------
MUS_G = .42
mu = decode("snd/music.mp3", 2)
STOP = ev("musicstop"); BACK = ev("musicback")
duck = 1 - .5 * np.clip(np.convolve(act, np.ones(int(.25 * SR)) / int(.25 * SR), "same"), 0, 1)
def lay(src_a, src_b, at, env_keys):
    seg_ = mu[int(src_a * SR):int(src_b * SR)]; i = int(at * SR); j = min(N, i + len(seg_)); seg_ = seg_[:j - i]
    tt = at + np.arange(len(seg_)) / SR; env = np.interp(tt, [k for k, _ in env_keys], [v for _, v in env_keys]) * duck[i:j]
    m.mus[0][i:j] += seg_[:, 0] * env * MUS_G; m.mus[1][i:j] += seg_[:, 1] * env * MUS_G
lay(0, STOP + .03, 0, [(0, 0), (.03, 1), (STOP - .03, 1), (STOP + .02, 0)])
lay(13.6, 13.6 + (D - BACK) + .1, BACK, [(BACK, 0), (BACK + .35, .9), (D - .6, .9), (D, 0)])

# ---------------- beds: the crowded beach empties into calm waves ----------------
PANIC = ev("panic")
crowd = clip("amb_crowd", 0, 9, r=.5); calm = clip("amb_calm", 0, 30, r=.6)
ce = np.interp(np.arange(len(crowd)) / SR, [0, .3, PANIC + .2, PANIC + 2.2, 9], [0, 1, 1, 0, 0])
m.put(0, crowd * ce / (np.abs(crowd).max() + 1e-6), .2, .1, .08)
cal = calm[int(2 * SR):]; cal = cal / (np.abs(cal).max() + 1e-6)
ke = np.interp(np.arange(len(cal)) / SR, [0, PANIC - 1.0, PANIC + 2.5, 30], [.35, .35, 1, 1])
m.put(0, cal * ke, .22, .15, .1)

# ---------------- code-made sounds ----------------
def tone(f0, f1, d, wob=0., wobf=7.):
    k = ar(d); f = f0 * (f1 / f0) ** (k / d) * (1 + wob * np.sin(2 * np.pi * wobf * k)); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def pop(t, g=.3, p=0., f=520):
    k = ar(.09); s = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-k * 60))) / SR) * np.exp(-k * 38)
    m.put(t, fade(s, .001, .02), g, p, .15)
def whoosh_q(t, d=.32, g=.22, p=0., lo=500, hi=3500, up=True):
    n = int(d * SR); x = np.linspace(0, 1, n); e = np.sin(np.pi * x) ** 2
    s = _bp(m.noise(n), lo, hi) * e * (.6 + .8 * (x if up else 1 - x)); m.put(t - d / 2, s, g, p, .2)
def alert(t, g=.13, p=0., f=1320):
    k = ar(.18); s = (np.sin(2 * np.pi * f * k) + .4 * np.sin(2 * np.pi * 2 * f * k)) * np.exp(-k * 22)
    m.put(t, fade(s, .001, .03), g, p, .25)
def sparkle(t, g=.07, p=0.):
    for i, f in enumerate((2093, 2637, 3136, 4186)):
        k = ar(.25); m.put(t + i * .045, np.sin(2 * np.pi * f * k) * np.exp(-k * 16), g, p, .4)
def slide_whistle(t, d, f0, f1, g=.08, p=0.):
    k = ar(d); s = tone(f0, f1, d, .012, 6) * np.minimum(1, k / .03) * np.clip((d - k) / .05, 0, 1)
    m.put(t, s, g, p, .3)
def thud_low(t, g=.25, p=0.):
    k = ar(.5); s = np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-k * 25)) / SR) * np.exp(-k * 7); m.put(t, s, g, p, .2)
def boing(t, g=.2, p=0., f0=420, f1=180, d=.35):                 # a rubber ball on a head
    k = ar(d); s = tone(f0, f1, d, .06, 18) * np.exp(-k * 9); m.put(t, fade(s, .002, .05), g, p, .2)
def thump_sand(t, g=.2, p=0.):
    n = int(.18 * SR); s = _lp(m.noise(n), 900) * np.exp(-np.arange(n) / SR * 26); m.put(t, s, g, p, .1); thud_low(t, g * .5, p)
def gulp(t, g=.14, p=0.):
    k = ar(.16); s = tone(520, 190, .16) * np.sin(np.pi * k / .16); m.put(t, s, g, p, .15)
def creak(t, g=.06, p=0., d=.28):
    k = ar(d); s = np.sign(np.sin(2 * np.pi * np.cumsum(140 + 40 * np.sin(k * 30)) / SR)) * np.sin(np.pi * k / d)
    m.put(t, _bp(s, 300, 2200), g, p, .15)
def drone(t0, t1, g=.12, p=0.):                                   # the fin: one low held note swelling, no melody
    d = t1 - t0; k = ar(d); env = (k / d) ** 1.6
    s = (np.sin(2 * np.pi * 58 * k) + .5 * np.sin(2 * np.pi * 116 * k + 1) + .25 * np.sin(2 * np.pi * 87 * k)) * env * (1 + .25 * np.sin(2 * np.pi * 6 * k))
    m.put(t0, fade(s, .05, .03), g, p, .2)

# ---------------- the crowded beach ----------------
whoosh_q(ev("throw") + .1, .3, .14, .2, 700, 3000)
boing(ev("bonk"), .22, PAN["tower"]); pop(ev("bonk"), .16, PAN["tower"], 380)
for t in EV["bounce"]:
    pop(t, .1, -.1, 260); thump_sand(t, .08, -.1)
m.cloth(ev("grab"), PAN["tower"], .1)
m.put(ev("squeal") - .05, clip("mega", 0, .55, norm=.9, r=.15), .07, PAN["tower"], .15)
sc = clip("scream", .05, 3.4, norm=.95, r=.8)
m.put(PANIC - .02, sc * np.interp(np.arange(len(sc)) / SR, [0, 1.6, 3.35], [1, .85, 0]), .5, PAN["crowd"], .15)
n = int(.25 * SR); m.put(ev("splat"), _lp(m.noise(n), 1600) * np.exp(-np.arange(n) / SR * 18), .12, .3, .1); pop(ev("splat"), .08, .3, 200)
for t in info["plants"].get("crowd", []):
    m.step(t, 0., .07, "grass")

# ---------------- the lifeguard gets the beach ----------------
m.sfx("impactsoft-medium-002", ev("megadrop"), 1.1, 3000, .18, PAN["tower"], .15)
slide_whistle(ev("jump"), .34, 1300, 520, .07, -.3)
thump_sand(ev("land"), .26, -.2); m.sfx("impactsoft-medium-001", ev("land"), .8, 2200, .16, -.2, .15)
whoosh_q(ev("flip") + .1, .24, .18, PAN["tower"], 800, 4000); m.sfx("impactwood-heavy-001", ev("flip") + .2, 1.3, 3500, .1, PAN["tower"], .2)
for t in info["plants"].get("lg", []):
    if t < 17:
        m.step(t, -.1, .14, "grass")
creak(ev("sit"), .07, PAN["lg_chair"]); m.cloth(ev("sit"), PAN["lg_chair"], .08)
pop(ev("shades"), .08, PAN["lg_chair"], 1700)

# ---------------- the fin, the shark ----------------
drone(ev("fin"), ev("splash") + .02, .14, PAN["sea"])
n = int(1.0 * SR); m.put(ev("fin"), _bp(m.noise(n), 600, 3000) * np.sin(np.pi * np.arange(n) / n) ** 2, .05, PAN["sea"], .3)
m.put(ev("splash") - .38, clip("splash", .3, 3.0, norm=.95, r=.8), .48, PAN["sea"], .2); thud_low(ev("splash"), .18, PAN["sea"])
FLOP = [.41, .99, 1.58, 2.1, 2.71, 3.23]
for i, t in enumerate(EV["flop"]):
    a = FLOP[i % len(FLOP)]; m.put(t - .03, clip("flipper", a - .02, a + .28, norm=.9, r=.08), .22, PAN["shark"] - .1, .12)
creak(ev("sit2"), .1, PAN["shark"], .4); thud_low(ev("sit2"), .14, PAN["shark"])
pop(ev("shades2"), .09, PAN["shark"], 1600); pop(ev("shadesup"), .08, PAN["lg_chair"], 1500)
gulp(ev("gulp"), .16, PAN["lg_chair"])
alert(ev("alert"), .14, PAN["lg_chair"])
whoosh_q(ev("zoom") + .05, .22, .2, 0., 500, 3000)

# ---------------- AAAAH ----------------
whoosh_q(ev("leap") + .08, .25, .2, -.1, 600, 4000); slide_whistle(ev("leap"), .2, 600, 1400, .06, -.1)
whoosh_q(ev("whoosh") + .3, .6, .26, -.6, 300, 2600, up=False)
for t in info["plants"].get("lg", []):
    if t > 17:
        m.step(t, -.5, .16, "grass")
pop(ev("shadesland"), .07, -.05, 1300)
pop(ev("shrug"), .06, PAN["shark"], 700)
sparkle(ev("ting"), .07, PAN["shark"])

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
