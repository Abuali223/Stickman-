"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=11)

# ---- EDIT FROM HERE: set this from the sound brief ----
# "pov: late pizza = free pizza": two voiced characters (ElevenLabs lines placed by make_dialog.py, dialog.json),
# a sneaky mandolin track that stops dead on the timer's BEEP and comes back after the bite, a sunny street bed,
# ElevenLabs effects in snd/ (moped, knocks, locks, box, bite) and code-made beeps, pops, ticks and stings.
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

# where things are, for panning (world x 540 is the frame centre; the door is at 580)
PAN = {"door": .05, "scooter": -.6, "courier": -.15, "customer": .3}

# ---------------- the voices ----------------
# every line is brought to the same speech level (the whisper a little lower), then laid on the voice bus
DL = json.load(open("dialog.json"))
act = np.zeros(N)                                   # where someone is talking, for ducking the music
for L in DL:
    x = decode(f"snd/{L['k']}.mp3")
    x = np.concatenate([x[int(a * SR):int(b * SR)] for a, b in L["keep"]])
    hop = int(.05 * SR); n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)); loud = r[r > r.max() * .25]
    level = float(np.sqrt((loud ** 2).mean())) if len(loud) else float(r.max())
    target = .085 if L["k"] != "c1" else .07
    x = fade(_hp(x, 90) * (target / max(level, 1e-6)), .01, .06)
    i = int(L["t0"] * SR); j = min(N, i + len(x)); m.vo[i:j] += x[:j - i]
    e = np.abs(x[:j - i]); k = int(.12 * SR); e = np.convolve(e, np.ones(k) / k, "same")
    act[i:j] = np.maximum(act[i:j], np.clip(e / (np.abs(x).max() * .18 + 1e-6), 0, 1))
print("voice peak", round(float(np.abs(m.vo).max()), 3))

# ---------------- music: sneaky mandolin; dead stop on the BEEP; back after the bite ----------------
MUS_G = .45
mu = decode("snd/music.mp3", 2)
BEEP = ev("beep")
duck = 1 - .55 * np.clip(np.convolve(act, np.ones(int(.25 * SR)) / int(.25 * SR), "same"), 0, 1)
def lay(src_a, src_b, at, env_keys):
    seg_ = mu[int(src_a * SR):int(src_b * SR)]; i = int(at * SR); j = min(N, i + len(seg_)); seg_ = seg_[:j - i]
    tt = at + np.arange(len(seg_)) / SR; env = np.interp(tt, [k for k, _ in env_keys], [v for _, v in env_keys]) * duck[i:j]
    m.mus[0][i:j] += seg_[:, 0] * env * MUS_G; m.mus[1][i:j] += seg_[:, 1] * env * MUS_G
lay(0, BEEP + .02, 0, [(0, 0), (.04, 1), (BEEP - .02, 1), (BEEP + .015, 0)])
BACK = ev("bite") + .1; TROM = ev("trombone")
lay(20.0, 20.0 + (TROM - BACK) + .1, BACK, [(BACK, 0), (BACK + .5, .85), (TROM - .25, .85), (TROM + .05, 0)])

# ---------------- sunny street bed, looped with crossfades ----------------
amb = decode("snd/amb.mp3")
xf = int(.5 * SR); loop = np.zeros(N + len(amb)); pos = 0
while pos < N:
    s_ = amb.copy(); s_[:xf] *= np.linspace(0, 1, xf); s_[-xf:] *= np.linspace(1, 0, xf)
    loop[pos:pos + len(s_)] += s_; pos += len(amb) - xf
loop = loop[:N]
m.put(0, fade(loop / (np.abs(loop).max() + 1e-6), .3, .6), .16, -.25, .1)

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
def beep(t, d=.16, g=.2, p=0., f=2050):              # the delivery timer: square-ish digital beep
    k = ar(d); s = np.sign(np.sin(2 * np.pi * f * k)) * .5 + .5 * np.sin(2 * np.pi * f * k)
    m.put(t, fade(_lp(s, 6000), .002, .01), g, p, .12)
def plink(t, f, g=.07, p=0.):
    k = ar(.16); s = (np.sin(2 * np.pi * f * k) + .3 * np.sin(4 * np.pi * f * k)) * np.exp(-k * 30)
    m.put(t, fade(s, .001, .02), g, p, .2)
def sparkle(t, g=.07, p=0.):
    for i, f in enumerate((2093, 2637, 3136, 4186)):
        k = ar(.25); m.put(t + i * .045, np.sin(2 * np.pi * f * k) * np.exp(-k * 16), g, p, .4)
def slide_whistle(t, d, f0, f1, g=.08, p=0.):
    k = ar(d); s = tone(f0, f1, d, .012, 6) * np.minimum(1, k / .03) * np.clip((d - k) / .05, 0, 1)
    m.put(t, s, g, p, .3)
def thud_low(t, g=.25, p=0.):
    k = ar(.5); s = np.sin(2 * np.pi * np.cumsum(46 + 60 * np.exp(-k * 25)) / SR) * np.exp(-k * 7); m.put(t, s, g, p, .2)

# ---------------- the arrival ----------------
mi = clip("moped_in", 0, 4.0, norm=.9, r=.3)
m.put(ev("moped_in"), mi, .42, PAN["scooter"], .15)
m.cloth(ev("hop"), PAN["courier"], .1); m.sfx("impactsoft-medium-002", ev("hop") + .33, .9, 2400, .16, PAN["courier"], .15)
for who, g, srf in (("courier", .22, "concrete"), ("customer", .16, "wood")):
    for t in info["plants"].get(who, []):
        if who == "customer" and 8.3 < t < 9.7:
            continue                                  # tiptoe: plinks instead of steps
        m.step(t, PAN[who], g, srf)
for i, t in enumerate(t for t in info["plants"].get("customer", []) if 8.3 < t < 9.7):
    plink(t, (784, 659, 523, 659, 784)[i % 5], .06, PAN["customer"])
m.put(ev("knock"), clip("knock", .3, 1.75, norm=.9, r=.1), .5, PAN["door"], .25)

# ---------------- the stall: eight locks ----------------
UNL = [(.5, 1.15), (3.72, 4.3), (4.8, 5.45)]           # three clean unlock sounds in unlock.mp3
for i, t in enumerate(EV["click"]):
    a, b = UNL[i % 3]
    m.put(t - .08, clip("unlock", a, b, norm=.85, r=.08), .3, PAN["door"] + .1, .2)
    m.sfx("metalclick" if i % 2 else "metallatch", t, 1.1 + .06 * (i % 3), 6000, .2, PAN["door"] + .1, .15)
    pop(t + .02, .08, .2, 900 + 60 * i)
plink(ev("pop"), 1046, .06, PAN["customer"])          # "safety first" finger
alert(ev("alert"), .12, PAN["courier"])
one = clip("knock", .44, .62, norm=.9, r=.05)          # a single knock, for the panicked fast knocking
for k in range(7):
    t = 21.3 + (np.pi / 2 + k * np.pi) / 15
    if t > ev("knock_fast") - .05:
        m.put(t - .02, one, .3, PAN["door"], .2)
for t in np.arange(27.95, BEEP - .1, .5):              # tick... tock... under the countdown
    m.tick(t, .07 if int((t - 27.95) / .5) % 2 == 0 else .05, PAN["customer"])
for t in EV["count"]:
    pop(t, .2, PAN["customer"], 640)

# ---------------- 30:00 ----------------
for k in range(4):
    beep(BEEP + k * .24, .15, .22, PAN["scooter"])
m.sfx("dooropen-1", ev("dooropen"), 1.25, 5000, .3, PAN["door"] + .15, .2)
whoosh_q(ev("dooropen") + .08, .22, .2, .2, 600, 3000)
m.sfx("impactwood-heavy-001", ev("doorbang"), .8, 2600, .38, .35, .3); thud_low(ev("doorbang"), .16, .35)
pop(31.3, .1, .3, 760)

# ---------------- the twist ----------------
m.put(ev("boxopen") - .16, clip("box", 0, 1.9, norm=.9, r=.15), .3, PAN["courier"], .15)
bt = clip("bite", 0, 3.9, norm=.95, r=.3)
be = np.interp(np.arange(len(bt)) / SR, [0, .55, .9, 3.9], [1, 1, .55, .45])
m.put(ev("bite") - .22, bt * be, .42, PAN["courier"], .12)
alert(ev("alert2"), .14, PAN["customer"], 1480)
whoosh_q(ev("whoosh") + .2, .5, .26, -.3, 300, 2600)
sparkle(ev("ding"), .07, -.4)
# the highlighter swipe on the small print
n = int(.45 * SR); m.put(ev("ding"), _bp(m.noise(n), 2500, 7000) * np.linspace(1, .2, n) * (1 + .5 * np.sin(np.arange(n) / SR * 2 * np.pi * 18)), .05, -.4, .1)

# ---------------- off he goes ----------------
m.sfx("impactsoft-medium-001", ev("sit"), .8, 2400, .2, PAN["scooter"], .15)
slide_whistle(ev("flip"), .3, 500, 1000, .06, PAN["scooter"])
mo = clip("moped_out", 0, 4.0, norm=.9, r=.8)
mo = mo * np.interp(np.arange(len(mo)) / SR, [0, 1.6, 2.4, 4.0], [1, 1, .5, 0])
m.put(ev("moped_out") - .14, mo, .4, -.7, .15)
m.put(ev("trombone") - .1, clip("trombone", .05, 3.2, tempo=1.55, r=.25), .46, .2, .3)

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
