#!/usr/bin/env python3
"""Builds the dialogue timeline for the bail film.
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
# who, timeline start of the line's audio, the text as it reads on screen (" | " splits the subtitle chunks),
# the audio pieces to keep (file seconds: long breaths and pauses are shortened) and words the aligner
# can't hear (a scream), given in file seconds.
LINES = [
    dict(k="g1", who="guy", t0=0.30, text="S-s-so... | c-c-cold..."),
    dict(k="c1", who="cop", t0=6.30, text="...You're under arrest."),
    dict(k="g2", who="guy", t0=7.90, text="Finally!"),
    dict(k="g3", who="guy", t0=11.75, text="Warm bed. | Free soup. | Best hotel in town.", keep=[(0.05, 0.6), (0.85, 4.91)]),
    dict(k="c2", who="cop", t0=16.60, text="Good news. | Your grandma | paid your bail."),
    dict(k="g4", who="guy", t0=19.35, text="Grandma, | NO!"),
    dict(k="m1", who="gran", t0=22.30, text="Merry Christmas, | sweetie!"),
    dict(k="c3", who="cop", t0=25.60, text="Oh, | come ON."),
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
    span = L.get("span", {}); FIXED = L.get("fixed", {})
    words, j, ch = [], 0, []
    for part in L["text"].split(" | "):
        ch.append([])
        for tk in part.split():
            ch[-1].append(len(words))
            if tk in FIXED:
                a, b = FIXED[tk]; words.append([tk, round(L["t0"] + remap(a, keep), 3), round(L["t0"] + remap(b, keep), 3)]); continue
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

Path("dialog.js").write_text("// made by make_dialog.py: do not edit by hand\nconst LINES=" + json.dumps(out_js, separators=(",", ":")) + ";\n")
json.dump(out_mix, open("dialog.json", "w"), indent=1)
