#!/usr/bin/env python3
"""Builds the dialogue timeline for the pizza film.
Reads snd/<line>.mp3 and the word timings from align/<line>.json, places every line on the film's clock,
and writes dialog.js (lines, words, subtitle chunks, a mouth envelope at 30 fps) for the picture
and dialog.json (where each piece of audio goes) for audio_mix.py.
usage: python3 make_dialog.py   (run in the film folder after tools/align.py has made align/*.json)"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, "tools")
from audio_kit import decode, SR

FPS = 30
# who, timeline start of the line's audio, the text as it reads on screen, how many spoken words each shown word covers
# (only "29" is two spoken words; " | " splits the subtitle chunks), and the audio pieces
# to keep (file seconds; the customer's "lock number three ... four" has its long pauses shortened).
F = 8.25 + 2.72            # the moment the courier says "forty": the delivery timer reads 29:40 here
LINES = [
    dict(k="c1", who="cus", t0=0.30, text="Thirty minutes, | or it's FREE. | And I just put | EIGHT locks on my door."),
    dict(k="d1", who="cou", t0=8.25, text="Pizza delivery! | 29 minutes, 40 seconds!", span={"29": 2}),
    dict(k="c2", who="cus", t0=F + 0.95, text="Coming! | Just a second..."),
    dict(k="d2", who="cou", t0=F + 3.05, text="Sir, the clock is ticking!"),
    dict(k="c3", who="cus", t0=F + 5.20, text="Safety first. | Lock number three... | lock number four...",
         keep=[(0, 1.85), (2.25, 4.10), (4.45, 5.95)]),
    dict(k="d3", who="cou", t0=F + 10.50, text="Ten seconds!"),
    dict(k="c4", who="cus", t0=F + 12.50, text="Lock number seven... | and... eight."),
    dict(k="c5", who="cus", t0=31.35, text="Oh NO! You're late! | (laughs) | I guess | the pizza is FREE!"),
    dict(k="d4", who="cou", t0=35.75, text="You're right. | Rules are rules."),
    dict(k="c6", who="cus", t0=40.15, text="Wait... | why are you eating it?"),
    dict(k="d5", who="cou", t0=42.85, text="Read the small print, pal. | Free... | for the driver."),
]

def remap(tf, keep):
    """file time -> time inside the kept, joined audio"""
    out = 0.
    for a, b in keep:
        if tf <= b:
            return out + max(0., tf - a)
        out += b - a
    return out

out_js, out_mix = [], []
for L in LINES:
    k = L["k"]; keep = L.get("keep")
    x = decode(f"snd/{k}.mp3")
    if keep:
        x = np.concatenate([x[int(a * SR):int(b * SR)] for a, b in keep])
    else:
        keep = [(0, len(x) / SR)]
    seg = [s for s in json.load(open(f"align/{k}.json")) if not s[0].startswith("<") and s[0] != "(NULL)" and not s[0].startswith("[")]
    span = L.get("span", {}); FIXED = {"(laughs)": (1.84, 2.42)}
    words, j, ch = [], 0, []
    for part in L["text"].split(" | "):
        ch.append([])
        for tk in part.split():
            ch[-1].append(len(words))
            if tk in FIXED:
                a, b = FIXED[tk]; words.append([tk, round(L["t0"] + a, 3), round(L["t0"] + b, 3)]); continue
            n = span.get(tk, 1); grp = seg[j:j + n]; j += n
            words.append([tk, round(L["t0"] + remap(grp[0][1], keep), 3), round(L["t0"] + remap(grp[-1][2], keep), 3)])
    assert j == len(seg), (k, j, len(seg), [s[0] for s in seg])
    # mouth envelope: RMS per frame, in dB under the line's loud level, eased
    hop = SR // FPS; n = len(x) // hop
    r = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1)) + 1e-9
    db = 20 * np.log10(r); top = np.percentile(db, 95)
    v = np.clip((db - (top - 26)) / 22, 0, 1)
    sm = np.zeros_like(v); a = 0.
    for i, q in enumerate(v):
        a = q if q > a else a * .55 + q * .45; sm[i] = a
    env = "".join(str(int(round(q * 9))) for q in sm)
    out_js.append(dict(k=k, who=L["who"], t0=L["t0"], t1=round(L["t0"] + len(x) / SR, 3), words=words,
                       chunks=ch, env=env))
    out_mix.append(dict(k=k, who=L["who"], t0=L["t0"], keep=keep))
    print(k, L["who"], f"{L['t0']:.2f}-{L['t0'] + len(x) / SR:.2f}", " | ".join(" ".join(words[i][0] for i in c) for c in ch))

Path("dialog.js").write_text("// made by make_dialog.py: do not edit by hand\nconst LINES=" + json.dumps(out_js, separators=(",", ":")) + ";\nconst TIMER_F=" + str(round(F, 3)) + ";\n")
json.dump(out_mix, open("dialog.json", "w"), indent=1)
print("timer 29:40 at", round(F, 2), " 30:00 at", round(F + 20, 2))
