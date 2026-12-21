# Project notes for Claude

## Video rules (from the user)
- **Every video is in English:** narration, captions and all on-screen text. This holds for every style and skill.
- Talk to the user in Uzbek.

## House style (from the user's sample video, Dec 2026): use for every new video
- Format: a short "pov:" comedy sketch, about 10-15 s, vertical 1080x1920.
- One wide, mostly static shot of one bright, sunny cartoon scene. Signs in the scene explain the gag.
- Stick people with big white round heads, thick black outlines, coloured shirts, black stick limbs and big exaggerated faces.
- Story: a clever scheme or everyday situation that ends with a twist.
- Caption: one lowercase English "pov: ..." line, white with a black outline, at the top for the whole video, with an emoji.
- No narrator by default. Use playful music, cartoon sound effects and short reactions.
- Hook (from the user, Dec 2026): the first 5 s must hold viewers. Open in the middle of the gag on frame 1 (no walk-in from off-screen), with a sound hit on the first frame. The signs should make the scheme readable within 1-2 s, the first payoff should land by about 2.5 s, and an open question should hold past 5 s. A last frame that loops into the first helps rewatches.
- The sample is for format and look only. Every story must be original: never reuse its premise.
- Dialogue variant (the user asked for it in Dec 2026, first used in `pizza/`): the characters talk, voiced by ElevenLabs. Subtitles go at the bottom: white with a black outline, a few words at a time, the spoken word in yellow, above the Shorts UI (about y 1440). Mouths move with the voice. The `pov:` caption stays at the top.

## Channel defaults so far
- Narrator voice (only for narrated videos): ElevenLabs "Ethan – Energetic YouTube Narrator" (voice_id `uB5dGadiIOtRLnqbQl9M`), model eleven_v4, one take per script.
- Character voices for dialogue videos (ElevenLabs, eleven_v4, one take per line):
  - clever, quirky schemer: "Sheldon - Quirky, Clever, Enthusiastic" (voice_id `ujcXHLWtGPYXnqBoMBgg`);
  - gruff, deadpan guy: "Jacob L. - Gritty Mobster & Crime Boss" (voice_id `HL5gV63zyFQqj0CXhajI`).
  - laid-back, chill dude (used for the shark in `shark/`): "Jerry B. - California Surfer Dude | Laid-Back & Effortlessly Cool" (voice_id `rHWSYoq8UlV0YIBKMryp`).
  - sweet grandma (used in `bail/`): "Grandma Muffins Oxley" (voice_id `vFLqXa8bgbofGarf6fZh`).
  - Dialogue shorts can be short and punchy, about 17-25 s (like the user's second sample, Dec 2026); `shark/` is 22.5 s.
  - In `pizza/`, `make_dialog.py` places each line on the film's clock and writes `dialog.js` (words, subtitle chunks, mouth envelope) and `dialog.json` (for the mix).
- Best performer so far: the wordless series "pov: the smartest business duo in town" (Purple the schemer, Red the seller). Part 1 is `umbrella/`, part 2 is `chili/` (10.2k views in 10 h). The user asked to keep making new parts with the same duo, the same music and the same look, each with a new scheme and a twist.
- Videos are YouTube Shorts: vertical 9:16, 1080x1920.
- Channel name idea: StickFacts.
- Each video lives in its own folder here (`flamingo/`, `glow/`, `lift/`), with an `upload.md` holding the title, description and tags.
