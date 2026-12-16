"""Sound mix for one film. build.py runs this inside the film folder.
Edit the marked block only. Plants and EVENTS come from film.js, so sound stays on the picture's clock."""
import json, os, sys
sys.path.insert(0, os.environ["STICKMAN_SCRIPTS"])
from audio_kit import Mix

info = json.load(open("film.json"))
m = Mix(info["dur"], seed=9)

# ---- EDIT FROM HERE: set this from the sound brief ----
import numpy as np
from audio_kit import SR
SFX, MUSIC, VOICE = True, True, "vo.mp3"
D = info["dur"]
OUT, STOP, ON = 15.14, 17.06, 34.58          # lights out, car stops, lights back on (film.js T)

def tone(freqs, d, decay, g=1.):
    k = np.arange(int(d * SR)) / SR
    s = sum(np.sin(2 * np.pi * f * k) * w for f, w in freqs)
    return s * np.exp(-k * decay) * np.minimum(1, k / .004) * g

def chime(t, g=.16, pan=0.):                  # the lift's two-tone bell
    m.put(t, tone([(659.25, 1), (1318.5, .25), (1977.8, .08)], 1.6, 3.0), g, pan, .45)
    m.put(t + .32, tone([(523.25, 1), (1046.5, .25), (1569.8, .08)], 2.0, 2.6), g, pan, .45)

def sweep(t, f0, f1, d, g):                   # power-down / power-up whine
    k = np.arange(int(d * SR)) / SR
    f = np.geomspace(f0, f1, len(k)); ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.minimum(1, k / .03) * np.minimum(1, (d - k) / .12)
    m.put(t, (np.sin(ph) + .3 * np.sin(2 * ph)) * env, g, 0, .3)

if SFX:
    # the hall is a quiet office; inside the car it closes in; in the dark there is almost nothing
    m.room_bed([(0, .5), (9.6, .5), (10.0, .2), (OUT - .05, .2), (OUT + .05, 0), (ON, 0), (ON + .1, .2), (36.9, .2), (37.3, .45), (D, .4)])
    m.air_bed([(0, 0), (OUT, 0), (OUT + .1, 1), (ON, 1), (ON + .2, 0), (D, 0)])
    m.drone([(0, 0), (13.3, 0), (13.6, .22), (OUT, .22), (OUT + .2, .1), (STOP, .1), (STOP + .2, 0),
             (35.3, 0), (35.6, .22), (36.6, .22), (36.9, 0), (D, 0)])
    for t in info["plants"].get("sam0", []): m.step(t, -.1, .2, "concrete")
    for t in info["plants"].get("sam1", []): m.step(t, -.1, .18, "concrete")
    for t in info["plants"].get("mia", []): m.step(t, .35, .18, "concrete")
    for t in info["plants"].get("sam7", []): m.step(t, -.15, .2, "carpet")
    for t in info["plants"].get("mia7", []): m.step(t, .15, .2, "carpet")
    for e in info["events"]:
        t, k = e["t"], e["k"]
        if k in ("btn", "press"):
            m.sfx("metalclick", t, .95 + .1 * ((t * 7) % 1), 5200, .3, -.3, .15)
        elif k == "tick": m.tick(t, .05, .2)
        elif k == "ding": chime(t)
        elif k == "ding2": chime(t, .14)
        elif k == "slide":
            m.nb(t, 300, 2200, .55, .08, .3, .07, 0)
            m.sfx("metallatch", t + .45, .8, 3000, .16, 0, .25)
        elif k == "thud":
            m.sfx("impactmetal-medium-002", t, .6, 1800, .22, 0, .3)
        elif k == "motor":
            m.nb(t, 45, 180, 1.2, .4, .5, .18, 0)
        elif k == "buzz":
            k2 = np.arange(int(.42 * SR)) / SR
            bz = np.sign(np.sin(2 * np.pi * 120 * k2)) * .5 + np.sin(2 * np.pi * 240 * k2)
            bz *= (np.sin(2 * np.pi * 11 * k2) > -.2) * np.minimum(1, k2 / .01)
            m.put(t, bz, .04, .1, .1)
        elif k == "power":
            m.sfx("impactmetal-heavy-001", t, .55, 900, .25, 0, .35)
            sweep(t, 420, 55, .7, .05)
        elif k == "jolt":
            m.sfx("impactmetal-heavy-003", t, .5, 1400, .5, 0, .45)
            m.sfx("impactsoft-heavy-001", t, .55, 400, .55, 0, .3)
            m.nb(t, 30, 140, .8, .005, .7, .5, 0)
        elif k == "creak": m.sfx("creak3", t, .8 + .06 * (t % 1), 2600, .18, .2, .4)
        elif k == "sigh": m.sigh(t, .2)
        elif k == "cloth":
            m.cloth(t, -.2, .12); m.cloth(t + .15, .2, .12)
        elif k == "powerup":
            sweep(t, 70, 380, .9, .045)
            m.sfx("metalclick", t, .7, 3000, .2, 0, .3)
        elif k == "doorlight":
            m.sfx("metallatch", t, .95, 3600, .1, -.3, .3)
if MUSIC:
    m.music(mood="warm")
    # the music drops away while they are stuck in silence, and comes back with the joke
    c = m.curve([(0, .9), (14.7, .9), (15.3, .12), (25.3, .12), (26.6, .8), (31, 1), (D, 1)])
    m.mus[0] *= c; m.mus[1] *= c
if VOICE:
    m.voice(VOICE, at=.5)
# ---- TO HERE ----
m.write("audio.wav")
