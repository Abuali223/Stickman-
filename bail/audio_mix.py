"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: it's -20 outside, but the jail has heating": three voiced characters (ElevenLabs lines placed by
# make_dialog.py, dialog.json), a playful winter track that stops dead with a record scratch when the bail is paid
# and comes back for grandma, a wind bed that is loud outside and muffled inside the warm cell,
# ElevenLabs effects in snd/ (munching, handcuffs, a cell door, a fall in the snow, a slurp, snow steps)
# and code-made dings, whooshes, a police chirp, boings, claps and a facepalm.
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

# the camera follows the action, so pans stay small: snow street left, the cell right
PAN = {"street": -.2, "cop": -.15, "cell": .25, "gran": .15, "door": .2}

# ---------------- the voices ----------------
DL = json.load(open("dialog.json"))
act = np.zeros(N)                                   # where someone is talking, for ducking the music
for L in DL:
    x = decode(f"snd/{L['k']}.mp3")
    x = np.concatenate([x[int(a * SR):int(b * SR)] for a, b in L["keep"]])
    hop = int(.05 * SR); n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)); loud = r[r > r.max() * .25]
    level = float(np.sqrt((loud ** 2).mean())) if len(loud) else float(r.max())
    target = {"g4": .095, "m1": .08}.get(L["k"], .085)
    x = fade(_hp(x, 90) * (target / max(level, 1e-6)), .01, .06)
    i = int(L["t0"] * SR); j = min(N, i + len(x)); m.vo[i:j] += x[:j - i]
    e = np.abs(x[:j - i]); k = int(.12 * SR); e = np.convolve(e, np.ones(k) / k, "same")
    act[i:j] = np.maximum(act[i:j], np.clip(e / (np.abs(x).max() * .18 + 1e-6), 0, 1))
print("voice peak", round(float(np.abs(m.vo).max()), 3))

# ---------------- music: stops dead on the record scratch, comes back for grandma ----------------
MUS_G = .4
mu = decode("snd/music.mp3", 2)
STOP = ev("scratch"); BACK = ev("musicback")
duck = 1 - .5 * np.clip(np.convolve(act, np.ones(int(.25 * SR)) / int(.25 * SR), "same"), 0, 1)
def lay(src_a, src_b, at, env_keys):
    seg_ = mu[int(src_a * SR):int(src_b * SR)]; i = int(at * SR); j = min(N, i + len(seg_)); seg_ = seg_[:j - i]
    tt = at + np.arange(len(seg_)) / SR; env = np.interp(tt, [k for k, _ in env_keys], [v for _, v in env_keys]) * duck[i:j]
    m.mus[0][i:j] += seg_[:, 0] * env * MUS_G; m.mus[1][i:j] += seg_[:, 1] * env * MUS_G
# inside the warm cell the music opens up a little
lay(0, STOP + .03, 0, [(0, 0), (.4, .8), (10.6, .8), (11.4, 1), (STOP - .03, 1), (STOP + .02, 0)])
src = len(mu) / SR - (D - BACK) - .05           # the track's own ending lands on the film's last frame
lay(src, src + (D - BACK) + .05, BACK, [(BACK, 0), (BACK + .4, .9), (D - .5, .9), (D, 0)])

# ---------------- bed: icy wind, muffled behind the station wall ----------------
wind = clip("wind", 0, None, r=.5); wind = wind / (np.abs(wind).max() + 1e-6)
tt = np.arange(len(wind)) / SR
we = np.interp(tt, [0, .4, 9.4, 11.0, 21.25, 21.5, D - .4, D], [0, 1, 1, .22, .22, 1, 1, 0])
wl = _lp(wind, 1200)                                 # inside: only the low rumble gets through
m.put(0, wind * np.clip((we - .22) / .78, 0, 1), .2, -.1, .05)
m.put(0, wl * np.minimum(we, .22) / .22, .07, .05, .05)

# ---------------- code-made sounds ----------------
def tone(f0, f1, d, wob=0., wobf=7.):
    k = ar(d); f = f0 * (f1 / f0) ** (k / d) * (1 + wob * np.sin(2 * np.pi * wobf * k)); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def ding(t, g=.08, p=0.):
    for f, a in ((1568, 1), (2349, .5), (3136, .25)):
        k = ar(.7); m.put(t, np.sin(2 * np.pi * f * k) * np.exp(-k * 6) * a, g, p, .4)
def whoosh_q(t, d=.32, g=.22, p=0., lo=500, hi=3500, up=True):
    n = int(d * SR); x = np.linspace(0, 1, n); e = np.sin(np.pi * x) ** 2
    s = _bp(m.noise(n), lo, hi) * e * (.6 + .8 * (x if up else 1 - x)); m.put(t - d / 2, s, g, p, .2)
def chirp(t, g=.07, p=0.):                           # a police car's short "whoop"
    s = np.concatenate([tone(650, 1500, .14), tone(1500, 900, .1)])
    s = np.tanh(2.2 * s) * np.sin(np.pi * np.arange(len(s)) / len(s)) ** .5; m.put(t, fade(_bp(s, 400, 4000), .005, .03), g, p, .3)
def gulp(t, g=.14, p=0.):
    k = ar(.16); s = tone(520, 190, .16) * np.sin(np.pi * k / .16); m.put(t, s, g, p, .15)
def boing(t, g=.18, p=0., f0=180, f1=420, d=.4):     # bed springs
    k = ar(d); s = tone(f0, f1, d, .08, 22) * np.exp(-k * 7); m.put(t, fade(s, .002, .05), g, p, .2)
def pat(t, g=.1, p=0.):                              # a hand on a fat quilt
    n = int(.12 * SR); s = _lp(m.noise(n), 700) * np.exp(-np.arange(n) / SR * 32); m.put(t, s, g, p, .1)
def scratch(t, g=.16, p=0.):                         # record scratch: the music stops
    d = .42; k = ar(d); f = 260 + 900 * np.abs(np.sin(2 * np.pi * k / d * 1.5))
    s = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .35 + _bp(m.noise(len(k)), 800, 5000) * .9) * np.exp(-k * 3)
    m.put(t - .02, fade(_bp(s, 300, 6000), .003, .05), g, p, .15)
def clap(t, g=.13, p=0.):
    n = int(.09 * SR); s = _bp(m.noise(n), 900, 5200) * np.exp(-np.arange(n) / SR * 55); m.put(t, s, g, p, .3)
def slap(t, g=.22, p=0.):                            # facepalm
    n = int(.14 * SR); s = _bp(m.noise(n), 500, 3200) * np.exp(-np.arange(n) / SR * 34)
    k = ar(.2); s2 = np.sin(2 * np.pi * np.cumsum(90 + 80 * np.exp(-k * 30)) / SR) * np.exp(-k * 18)
    m.put(t, s, g, p, .2); m.put(t, s2, g * .7, p, .1)
def rustle(t, d=.3, g=.06, p=0.):                    # a cardboard box
    n = int(d * SR); s = _bp(m.noise(n), 1500, 6000) * (np.abs(np.sin(np.arange(n) / SR * 2 * np.pi * 9)) ** 3); m.put(t, fade(s, .01, .05), g, p, .2)
def puff(t, g=.08, p=0.):                            # snow pushed by a body
    n = int(.25 * SR); s = _lp(m.noise(n), 1400) * np.exp(-np.arange(n) / SR * 12); m.put(t, s, g, p, .1)

# snow crunches cut from snd/steps.mp3
CR = [1.2, 1.85, 2.5, 3.15, 3.8, 4.45]
def crunch(t, i, g=.14, p=0.):
    a = CR[i % len(CR)]; m.put(t - .03, clip("steps", a - .03, a + .32, norm=.9, r=.08), g, p, .1)

# ---------------- out in the snow ----------------
for t in EV["copbite"]:
    m.put(t - .05, clip("munch", 0, .5, norm=.8), .06, PAN["cop"], .1)
ding(ev("idea"), .07, PAN["street"])
crunch(ev("standup"), 0, .12, PAN["street"]); m.cloth(ev("standup"), PAN["street"], .07)
whoosh_q(ev("snatch") + .04, .22, .16, PAN["street"], 700, 4000)
m.put(ev("munch") - .05, clip("munch", 0, 2.4, norm=.9, r=.2), .2, PAN["street"], .1)
chirp(ev("chirp"), .06, -.35); chirp(ev("chirp") + .32, .05, -.35)
m.sfx("impactmetal-light-001", ev("cuffsout"), 1.5, 6000, .08, PAN["cop"], .25)
m.sfx("impactmetal-light-003", ev("cuffsout") + .12, 1.7, 6000, .06, PAN["cop"], .25)
gulp(ev("gulp"), .13, PAN["street"])
m.put(ev("cuffs") - .15, clip("cuffs", .5, 1.5, norm=.9, r=.1), .2, PAN["street"], .15)

# ---------------- into the warm cell ----------------
i = 0
for k_, g_ in (("stepsnow", .13), ("stepsnow2", .14)):
    for t in EV.get(k_, []):
        crunch(t, i, g_, PAN["street"]); i += 1
for t in EV.get("stepin", []):
    m.step(t, .1, .13, "wood")
for t in EV.get("stepin2", []):
    m.step(t, .15, .16, "wood")
m.put(ev("clank") - .02, clip("door", .2, 2.0, norm=.95, r=.3), .3, PAN["door"], .3)
boing(ev("boing"), .14, PAN["cell"]); pat(ev("boing") + .02, .12, PAN["cell"])
m.put(ev("slurp") - .5, clip("slurp", .2, 1.3, norm=.8, r=.1), .09, PAN["cell"], .15)
for t in EV["pat"]:
    pat(t, .11, PAN["cell"])
m.sfx("creak2", ev("creak"), .8, 2400, .14, PAN["door"], .35)

# ---------------- bail is paid ----------------
for t in EV.get("stepgran", []):
    crunch(t, int(t * 7), .07, -.3)
m.sfx("impactplate-light-002", ev("spoon"), 1.6, 7000, .1, PAN["cell"], .3)
m.sfx("impactglass-light-001", ev("spoon") + .07, 1.4, 7000, .06, PAN["cell"], .3)
scratch(ev("scratch"), .15)
m.cloth(ev("grab"), PAN["cell"], .1)
whoosh_q(ev("fling") + .2, .5, .26, -.2, 300, 2600, up=False)
m.put(ev("thud") - .2, clip("snowthud", .75, 2.2, norm=.95, r=.3), .3, PAN["street"], .1); puff(ev("thud"), .08, PAN["street"])

# ---------------- grandma and the second donut ----------------
whoosh_q(ev("scarf") + .1, .3, .1, PAN["gran"], 600, 3000); m.cloth(ev("scarf") + .05, PAN["gran"], .1)
rustle(ev("box"), .3, .06, PAN["cop"]); m.sfx("impactwood-medium-001", ev("box") + .05, 1.4, 3000, .05, PAN["cop"], .2)
whoosh_q(ev("snatch2") + .04, .22, .17, PAN["street"], 700, 4000)
m.put(ev("munch2") - .05, clip("munch", 0, 2.4, norm=.9, r=.2), .18, PAN["street"], .1)
for t in EV["clap"]:
    clap(t, .11, PAN["gran"])
slap(ev("facepalm"), .2, PAN["cop"])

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
