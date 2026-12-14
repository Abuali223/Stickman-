// ---------- characters ----------
const TOURIST = { cols: ['#2fb3a8', '#ffd54a'], hat: 'safari', belt: false };
const KID = { cols: PAL.red, hat: 'none', belt: false };
const LADY = { cols: PAL.purple, hat: 'none', belt: false, blush: true };
const CHEF = { cols: ['#ffffff', '#ffffff'], hat: 'chef', belt: false };
const SCI = { cols: ['#fdfdfb', '#fdfdfb'], vest: '#cfd8e3', hat: 'tuft', belt: false };
const KEEPER = { cols: ['#2f8a4a', '#2f8a4a'], hat: 'cap' };
const C = (base, extra) => Object.assign({}, base, extra);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const K = (lt, a, b) => clamp((lt - a) / (b - a));
const popIn = (lt, a, d = .25) => backOut(K(lt, a, a + d));
const NECK_EAT = { h: [.40, -.30], c1: [.34, -.98], c2: [.58, -.60], rot: 1.45 };
const NECK_FEED = { h: [.42, -.80], c1: [.26, -.98], c2: [.44, -1.02], rot: 1.15 };
function sparkles(ctx, cx, cy, r, lt, t0, n = 5, seed = 1) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = r * (.5 + R() * .6), k = lt - t0 - i * .06; const al = clamp(k * 6) * clamp((.75 - k) * 4); sparkle(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 40 + R() * 30, al); }
}
function hearts(ctx, cx, cy, lt, t0, n = 4, seed = 2, spread = 220) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const k = lt - t0 - i * .12; if (k <= 0) continue; const x = cx + (R() - .5) * spread + Math.sin(k * 4 + i) * 20, y = cy - k * 260; drawHeart(ctx, x, y, 34 + R() * 18, '#ff4d7e', clamp(1.4 - k), Math.sin(k * 3 + i) * .2); }
}
function bang(ctx, x, y, lt, t0, str = '!', size = 150, rot = .08) {
  const k = popIn(lt, t0, .2); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); text(ctx, str, 0, 0, size, '#ffe14d', INK, size * .12, 'Poppins', 700); ctx.restore();
}
function label(ctx, str, x, y, k, ax, ay) {
  if (k <= 0) return;
  if (ax != null) { ctx.save(); ctx.globalAlpha = clamp(k); line(ctx, x, y + 40, lerp(x, ax, clamp(k)), lerp(y + 40, ay, clamp(k)), 10, '#ffe14d'); ctx.restore(); }
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-.04);
  ctx.font = '700 62px Poppins'; const w = ctx.measureText(str).width + 60;
  rrect(ctx, -w / 2, -48, w, 96, 22); fillStroke(ctx, '#ffe14d', 9); text(ctx, str, 0, 2, 62, INK, null, 0, 'Poppins', 700);
  ctx.restore();
}

const SHOTS = [];
// A (0-2.40) hook: posing pink flamingo, camera flash, the pink drains on "pink?"
SHOTS.push({ start: 0, end: 2.40, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.02 + lt * .05, r: 0 };
  lagoonBG(ctx, t, cam);
  const drain = kf(lt, [[1.68, 0], [1.95, 1]]);
  const flick = lt > 1.36 && lt < 1.68 && Math.sin(lt * 55) > .4 ? .3 : 0;
  ripple(ctx, 700, 1150, 90, t);
  drawFlamingo(ctx, { x: 700, y: 1150, s: 740, oneLeg: true, neck: neckMix(NECK.up, NECK.proud, ease(K(lt, .05, .45))), col: flamCol(1 - Math.max(drain, flick)), bob: Math.sin(t * 2) * .004,
    face: drain > .4 ? { eyes: 'wide', look: [-.3, .2], brow: .35, browUp: 1 } : { eyes: 'half', look: [-.6, 0] } });
  drawBoardwalk(ctx, 1250);
  const lower = kf(lt, [[1.85, 0], [2.15, 1]]);
  const tx = 200, ty = 1330, ts = 640;
  drawStick(ctx, C(TOURIST, { x: tx, y: ty, s: ts, armLen: 1.25,
    arms: { L: { ik: [lerp(.1, -.3, lower), lerp(-.76, -.4, lower)], bend: -1 }, R: { ik: [lerp(.27, .32, lower), lerp(-.8, -.45, lower)] } },
    face: lower > .3 ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [1, 0] } : { eyes: 'normal', mouth: 'grin', look: [1, 0], eyesL: 'squint' } }));
  const camX = tx + lerp(.2, .26, lower) * ts, camY = ty + lerp(-.8, -.44, lower) * ts;
  drawCamera(ctx, camX, camY, 1.0, lerp(-.1, .3, lower));
  for (const ft of [0, 1.0]) { const k = lt - ft; if (k >= 0 && k < .25) { ctx.save(); ctx.translate(camX + 50, camY - 30); ctx.scale(1 - k * 2, 1 - k * 2); burst(ctx, 0, 0, 120, 10, '#fff6c4', 3); ctx.restore(); } }
  flash(ctx, .6 * (1 - K(lt, 0, .18)) + .45 * (lt > 1.0 ? 1 - K(lt, 1.0, 1.15) : 0));
  if (drain > 0) { const k = popIn(lt, 1.72, .25); ctx.save(); ctx.translate(560, 420); ctx.rotate(-.12 + Math.sin(t * 4) * .05); ctx.scale(k, k); text(ctx, '?', 0, 0, 260, '#ffe14d', INK, 24, 'Poppins', 700); ctx.restore(); }
} });
// B (2.40-4.40) "Everyone thinks they're born that way" - a crowd imagines a pink chick hatching
SHOTS.push({ start: 2.40, end: 4.40, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + lt * .03, r: 0 };
  ctx.save(); ctx.filter = 'blur(7px)'; lagoonBG(ctx, t, cam); drawFlamingo(ctx, { x: 820, y: 1050, s: 420, col: PINK, oneLeg: true }); drawBoardwalk(ctx, 1240); ctx.restore();
  applyCam(ctx, cam, 1);
  const born = 1.04, popped = lt > born + .05;
  [[200, TOURIST], [540, KID], [880, LADY]].forEach(([x, ch], i) => {
    const nod = Math.sin((lt - i * .12) * 8) * .08 * K(lt, 1.3, 1.5);
    const look = [(540 - x) / 500, -1];
    drawStick(ctx, C(ch, { x, y: 1330, s: 540, headTilt: nod, flip: x > 600 ? -1 : 1,
      arms: popped && i === 1 ? POSE.handsUp.arms : (i === 0 ? { L: [.3, -.1], R: [.9, -2.1] } : POSE.idle.arms),
      face: popped ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile', look } }));
  });
  const bk = popIn(lt, 0, .3);
  ctx.save(); ctx.translate(540, 500); ctx.scale(bk, bk); ctx.translate(-540, -500);
  thought(ctx, 540, 470, 680, 500, [[520, 790, 34], [530, 870, 20]]);
  ctx.save(); ellipse(ctx, 540, 470, 330, 240); ctx.clip();
  const crack = K(lt, .7, born), pop = easeOut(K(lt, born, born + .35));
  const ck = popIn(lt, born, .3);
  if (ck > 0) { burst(ctx, 540, 520, 170 * ck, 12, '#ffd6e6', 4); drawChick(ctx, { x: 540, y: 650, s: 330 * ck, col: '#ff9cc0', face: { eyes: 'happy' } }); }
  drawEgg(ctx, 540, 650, .8, crack, pop, lt < born ? Math.sin(lt * 30) * .05 * K(lt, .4, .6) : 0);
  ctx.restore();
  hearts(ctx, 540, 420, lt, born + .2, 3, 5, 380);
  ctx.restore();
} });
// C (4.40-7.44) "But every flamingo hatches as a fluffy grey chick"
SHOTS.push({ start: 4.40, end: 7.44, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const punch = kf(lt, [[0, 1.14], [.16, 1.0, easeOut]]);
  const cam = { x: 540 + hh[0], y: 980 + hh[1] - lt * 8, z: punch * kf(lt, [[.2, 1.0], [3.0, 1.12]]), r: 0 };
  lagoonBG(ctx, t, cam, { horizon: 720 });
  drawFlamingo(ctx, { x: 1010, y: 1330, s: 1500, flip: -1, col: PINK });
  drawNest(ctx, 540, 1310, 680, 280);
  const hatch = 1.5;
  const crack = K(lt, 1.04, 1.42), pop = easeOut(K(lt, hatch, hatch + .4));
  const wob = lt < hatch ? Math.sin(lt * 28) * .08 * K(lt, .3, .5) : 0;
  const ck = popIn(lt, hatch + .02, .3);
  if (lt > hatch) { const bk = popIn(lt, hatch, .18) * (1 - K(lt, hatch + .4, hatch + .7)); if (bk > 0) burst(ctx, 540, 860, 330 * bk, 13, '#ffe14d', 6); }
  if (ck > 0) {
    const fluff = lt > 1.76 && lt < 2.2 ? Math.sin(lt * 40) * .05 : 0;
    drawChick(ctx, { x: 540, y: 1040, s: 560 * ck, squash: 1 + fluff, col: GREY,
      face: lt > 2.56 ? { eyes: 'happy' } : { eyes: lt > hatch + .3 ? 'normal' : 'wide', look: [.2, .1], blink: lt > 2.4 && lt < 2.5 ? 1 : 0, mouth: lt > 2.56 ? 'open' : null } });
  }
  drawEgg(ctx, 540, 1040, 1.0, crack, pop, wob);
  if (lt > hatch) { const a = 1 - K(lt, hatch, hatch + .6); puff(ctx, 380, 990, 70 + (lt - hatch) * 90, t, '#fbf6ec', 4, a); puff(ctx, 700, 980, 70 + (lt - hatch) * 90, t, '#fbf6ec', 5, a); }
  if (lt > 2.56) { const k = K(lt, 2.56, 2.8); ctx.save(); ctx.globalAlpha = k * (1 - K(lt, 2.9, 3.04)); text(ctx, '♪', 820, 640 - k * 40, 120, '#ffffff', INK, 12, 'Poppins', 700); ctx.restore(); }
} });
// D (7.44-9.68) "It takes up to 3 years to turn pink" - grows up and slowly blushes
SHOTS.push({ start: 7.44, end: 9.68, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + lt * .04, r: 0 };
  lagoonBG(ctx, t, cam);
  const swap = .42, pinkT = 1.76;
  const k2 = kf(lt, [[.45, 0], [pinkT, 1]], x => x);
  ripple(ctx, 640, 1170, 100, t);
  if (lt < swap) drawChick(ctx, { x: 640, y: 1170, s: lerp(380, 440, lt / swap), col: GREY, face: { eyes: 'normal', look: [-.6, -.3] } });
  else drawFlamingo(ctx, { x: 640, y: 1170, s: lerp(560, 800, ease(K(lt, swap, 1.4))), col: hexMix(GREY, PINK, k2), neck: NECK.up, bob: Math.sin(t * 2) * .004,
    face: lt > pinkT ? { eyes: 'happy' } : { eyes: 'normal', look: [-.6, -.2] } });
  if (lt > swap - .05 && lt < swap + .4) { const a = 1 - K(lt, swap, swap + .4); puff(ctx, 640, 1000, 150 + (lt - swap) * 200, t, '#f3efe6', 6, a); }
  const flips = [0, .36, .72]; const yr = lt < flips[1] ? 1 : lt < flips[2] ? 2 : 3;
  const lastFlip = flips[yr - 1]; const sq = yr === 1 ? popIn(lt, 0, .25) : kf(lt, [[lastFlip, .2], [lastFlip + .18, 1, backOut]]);
  ctx.save(); ctx.translate(250, 480); ctx.scale(1, sq); ctx.translate(-250, -480);
  drawCalendar(ctx, 250, 480, .9, String(yr), yr > 1 ? 'YEARS' : 'YEAR', -.07);
  ctx.restore();
  if (yr === 3) { const k = popIn(lt, .72, .25) * (1 + .15 * Math.max(0, 1 - Math.abs(lt - .9) * 5)); if (k > 0) { ctx.save(); ctx.translate(250, 760); ctx.scale(k, k); ctx.rotate(-.05); text(ctx, 'UP TO', 0, 0, 64, '#ffe14d', INK, 12, 'Poppins', 700); ctx.restore(); } }
  if (lt > pinkT) { sparkles(ctx, 780, 600, 260, lt, pinkT, 6, 3); hearts(ctx, 760, 420, lt, pinkT + .1, 2, 4, 200); }
} });
// E (9.68-11.04) "The secret is lunch" - the chef lifts the cloche
SHOTS.push({ start: 9.68, end: 11.04, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.06], [1.36, 1.0]]), r: 0 };
  applyCam(ctx, cam, .2);
  const g = ctx.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#ffcf6b'); g.addColorStop(1, '#ff9e5e'); ctx.fillStyle = g; ctx.fillRect(-400, -400, 1900, 1600);
  ctx.save(); ctx.translate(540, 520); ctx.rotate(t * .2); for (let i = 0; i < 14; i++) { ctx.rotate(TAU / 14); path(ctx, [[-50, 0], [50, 0], [0, 1500]]); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); } ctx.restore();
  applyCam(ctx, cam, 1);
  const reveal = .72, lift = easeOut(K(lt, reveal, reveal + .2));
  const TOP = 1150;
  drawFlamingo(ctx, { x: 820, y: 1430, s: 860, flip: -1, col: PINK, neck: neckMix(NECK.up, NECK.look, ease(K(lt, reveal, reveal + .3))),
    face: lt > reveal + .05 ? (lt > 1.05 ? { eyes: 'happy' } : { eyes: 'wide', look: [-.6, .6], brow: .3, browUp: 1 }) : { eyes: 'normal', look: [-.8, .4] } });
  const shh = lt < .62;
  drawStick(ctx, C(CHEF, { x: 250, y: 1400, s: 680, armLen: 1.55,
    arms: { L: shh ? { ik: [-.03, -.67], bend: -1 } : [.5, -.3], R: { ik: [.40, -.66 - lift * .38] } },
    headTilt: shh ? .08 : 0,
    face: shh ? { eyes: 'smug', mouth: 'smirk', look: [.8, 0], browOne: 1 } : { eyes: 'happy', mouth: 'grin' } }));
  drawTable(ctx, TOP);
  // lunch: shrimp and algae on the plate
  ellipse(ctx, 520, TOP + 10, 230, 36); fillStroke(ctx, '#ffffff', 7);
  if (lift > 0) {
    if (lt < reveal + .45) burst(ctx, 520, TOP - 100, 250 * popIn(lt, reveal, .15) * (1 - K(lt, reveal + .25, reveal + .45)), 12, '#fff6c4', 9);
    drawAlgae(ctx, 430, TOP - 20, 55, 3, t * .3); drawAlgae(ctx, 620, TOP - 20, 50, 4, t * .3);
    [[440, -40, -.3], [520, -60, .1], [600, -40, .4], [480, -95, -.6], [560, -100, .5]].forEach(([x, y, r]) => drawShrimp(ctx, x, TOP + y, 55, r));
    for (let i = 0; i < 3; i++) { const k = (t * .8 + i * .33) % 1; ctx.save(); ctx.globalAlpha = (1 - k) * lift; ctx.beginPath(); ctx.moveTo(470 + i * 50, TOP - 130 - k * 120); ctx.quadraticCurveTo(490 + i * 50, TOP - 180 - k * 120, 470 + i * 50, TOP - 220 - k * 120); ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
  }
  drawCloche(ctx, 520, TOP + 10, .85, lift * 260 / .85, lift * .5);
  sparkles(ctx, 520, 980, 220, lt, reveal + .05, 5, 7);
} });
// F1 (11.04-12.96) "They eat tiny shrimp and algae" - head upside down, slurping underwater
const FOOD = [[180, 620, .55, 'S', 62], [890, 700, .7, 'S', 55], [280, 1180, .9, 'S', 70], [860, 1150, 1.1, 'S', 60], [130, 940, 1.3, 'S', 55],
  [230, 420, 1.45, 'A', 40], [940, 470, 1.55, 'A', 44], [480, 1330, 1.7, 'A', 46], [730, 1300, 1.8, 'A', 40]];
SHOTS.push({ start: 11.04, end: 12.96, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.05 + lt * .03, r: 0 };
  applyCam(ctx, cam, 1);
  const sk = ctx.createLinearGradient(0, -300, 0, 230); sk.addColorStop(0, '#45b2ef'); sk.addColorStop(1, '#d6f2fb'); ctx.fillStyle = sk; ctx.fillRect(-300, -400, 1700, 640);
  const g = ctx.createLinearGradient(0, 230, 0, 1700); g.addColorStop(0, '#86dfe8'); g.addColorStop(1, '#1f7f9e'); ctx.fillStyle = g; ctx.fillRect(-300, 230, 1700, 1900);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 100 + i * 220 + Math.sin(t * .7 + i) * 30; path(ctx, [[x - 30, 230], [x + 30, 230], [x + 140, 1600], [x + 20, 1600]]); ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill(); } ctx.restore();
  ctx.beginPath(); ctx.moveTo(-300, 230); for (let x = -300; x <= 1400; x += 40) ctx.lineTo(x, 230 + Math.sin(x * .03 + t * 3) * 8); ctx.lineWidth = 8; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  // sand + weeds
  ctx.beginPath(); ctx.moveTo(-300, 1600); for (let x = -300; x <= 1400; x += 100) ctx.quadraticCurveTo(x + 50, 1570 + Math.sin(x) * 20, x + 100, 1600); ctx.lineTo(1400, 2200); ctx.lineTo(-300, 2200); ctx.closePath(); fillStroke(ctx, '#f0d9a0', 6);
  drawReeds(ctx, 980, 1610, 3, 21, t, 330); drawReeds(ctx, 90, 1610, 3, 22, t, 260);
  // legs from above
  const S = 950, legC = hexMix(PINK, '#e86a86', .55);
  for (const [x0, x1, x2] of [[300, 285, 310], [410, 398, 430]]) { ctx.beginPath(); ctx.moveTo(x0, -200); ctx.lineTo(x1, 800); ctx.lineTo(x2, 1590); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 30; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = legC; ctx.stroke(); circle(ctx, x1, 800, 16); fillStroke(ctx, legC, 8); path(ctx, [[x2 - 10, 1580], [x2 + 70, 1585], [x2 + 56, 1600], [x2 - 14, 1600]]); fillStroke(ctx, legC, 8); }
  // neck dipping down, head upside down
  const head = [650 + Math.sin(t * 2) * 10, 1030 + Math.sin(t * 3) * 10];
  ctx.beginPath(); ctx.moveTo(760, -200); ctx.bezierCurveTo(920, 400, 470, 640, head[0], head[1]); ctx.lineCap = 'round'; ctx.lineWidth = .075 * S; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = .049 * S; ctx.strokeStyle = PINK; ctx.stroke();
  const rot = Math.PI + .25;
  ctx.save(); ctx.translate(head[0], head[1]); ctx.scale(S, S); flamingoHead(ctx, 0, 0, rot, PINK, { eyes: lt > .5 ? 'happy' : 'normal', look: [-.5, .3] }); ctx.restore();
  const mouth = [head[0] + (.11 * Math.cos(rot) - .06 * Math.sin(rot)) * S, head[1] + (.11 * Math.sin(rot) + .06 * Math.cos(rot)) * S];
  // food drifting in, then slurped
  let slurp = 0;
  const items = FOOD.concat([[1150, 860, 1.05, 'S', 150, 'hero'], [760, 1160, 1.62, 'A', 85, 'hero']]);
  items.forEach(([x0, y0, tS, kind, sz, hero], i) => {
    let x = x0 + Math.sin(t * 1.3 + i) * 25, y = y0 + Math.cos(t * 1.1 + i) * 18, s = sz;
    if (hero && kind === 'S') { x = kf(lt, [[.6, 1150], [.95, 800]]); y = 900 + Math.sin(t * 4) * 15; if (lt < .6) return; }
    if (hero && kind === 'A' && lt < 1.2) return;
    if (hero && kind === 'A') s = sz * popIn(lt, 1.22, .25);
    const k = K(lt, tS, tS + .28);
    if (k >= 1) return;
    if (k > 0) { x = lerp(x, mouth[0], easeIn(k)); y = lerp(y, mouth[1], easeIn(k)); s *= 1 - k * .8; slurp = Math.max(slurp, 1 - Math.abs(k - .7) * 2); }
    if (kind === 'S') drawShrimp(ctx, x, y, s, Math.sin(t * 3 + i) * .3 + (hero ? 0 : i)); else drawAlgae(ctx, x, y, s, i + 1, t);
  });
  if (slurp > 0) { ctx.save(); ctx.globalAlpha = clamp(slurp); for (let i = 0; i < 3; i++) { const a = -2.2 + i * .5; line(ctx, mouth[0] + Math.cos(a) * 60, mouth[1] + Math.sin(a) * 60, mouth[0] + Math.cos(a) * 110, mouth[1] + Math.sin(a) * 110, 10, '#ffffff'); } ctx.restore(); }
  for (let i = 0; i < 12; i++) { const k = (t * .35 + i * .083) % 1; circle(ctx, 120 + (i * 97) % 880 + Math.sin(t * 2 + i) * 15, 1550 - k * 1300, 8 + (i % 3) * 5); ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,255,255,${.7 * (1 - k)})`; ctx.stroke(); }
} });
// F2 (12.96-15.44) "full of the pigment that makes carrots orange"
SHOTS.push({ start: 12.96, end: 15.44, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.1], [.4, 1.0, easeOut], [2.48, 1.04]]), r: 0 };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createRadialGradient(540, 700, 60, 540, 800, 1300); g.addColorStop(0, '#fff4c2'); g.addColorStop(.5, '#ffd36b'); g.addColorStop(1, '#ff9a3c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.translate(540, 760); ctx.rotate(t * .15); for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); path(ctx, [[-60, 250], [60, 250], [0, 1500]]); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fill(); } ctx.restore();
  applyCam(ctx, cam, 1);
  const pig = .48, carrot = 1.36, orange = 1.92;
  const lookAt = lt < carrot ? [-1, -.3] : lt < orange ? [1, -.3] : [0, 0];
  const ck = popIn(lt, carrot, .25);
  drawStick(ctx, C(SCI, { x: 540, y: 1240, s: 640, armLen: 1.45,
    arms: { L: { ik: [-.42, -.74] }, R: ck > 0 ? { ik: [lerp(.3, .42, ck), lerp(-.4, -.74, ck)] } : [.4, -.2] },
    face: lt > orange ? { eyes: 'wide', mouth: 'grin', browUp: 1 } : { eyes: 'normal', mouth: lt > pig ? 'o' : 'smile', look: lookAt, browOne: lt > pig ? -1 : 0 } }));
  const sh = [540 - .42 * 640, 1240 - .74 * 640 - 40], cr = [540 + .42 * 640, 1240 - .74 * 640 - 70];
  drawShrimp(ctx, sh[0], sh[1], 120, -.2 + Math.sin(t * 3) * .05);
  if (ck > 0) drawCarrot(ctx, cr[0], cr[1], 260 * ck, .35);
  // pigment rings float out of the shrimp, then the carrot
  const emit = (src, t0, n, seed) => { const R = rng(seed); for (let i = 0; i < n; i++) { const k = lt - t0 - i * .15; if (k <= 0) continue; const x = src[0] + (R() - .5) * 120 + Math.sin(k * 3 + i) * 20, y = src[1] - 80 - k * 220; const a = clamp(k * 5) * clamp((1.6 - k) * 2); ctx.save(); ctx.globalAlpha = a; drawPigment(ctx, x, y, 34 + R() * 14, '#ff8a1f', .6, k * 2); ctx.restore(); } };
  emit(sh, pig, 5, 3); if (lt > orange) emit(cr, orange - .05, 4, 4);
  const bp = popIn(lt, pig, .3);
  if (bp > 0) { ctx.save(); ctx.translate(540, 330); ctx.scale(bp, bp); drawPigment(ctx, 0, 0, 120, '#ff8a1f', 1, t * .5); ctx.restore(); }
  if (lt > orange) { const k = popIn(lt, orange, .25); ctx.save(); ctx.translate(540, 560); ctx.scale(k, k); text(ctx, '=', 0, 0, 200, '#ffffff', INK, 18, 'Poppins', 700); ctx.restore(); sparkles(ctx, 540, 520, 380, lt, orange, 6, 9); }
} });
// G (15.44-18.88) mechanism: liver turns it pink, then every new feather
const FEATHERS = (() => { const f = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 8; i++) { const x = -.23 + i * .058 + (j % 2) * .029, y = -.72 + j * .045; const ex = (x + .03) / .2, ey = (y + .64) / .118; if (ex * ex + ey * ey < .95) f.push([x, y]); } const liv = [.03, -.62]; f.sort((a, b) => Math.hypot(a[0] - liv[0], a[1] - liv[1]) - Math.hypot(b[0] - liv[0], b[1] - liv[1])); return f.map((p, i) => [p[0], p[1], 1.75 + i / f.length * 1.2]); })();
SHOTS.push({ start: 15.44, end: 18.88, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 2);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [3.44, 1.06]]), r: 0 };
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1d4f8a'); g.addColorStop(1, '#0e2547'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, cam, .5); ctx.strokeStyle = 'rgba(140,200,255,.13)'; ctx.lineWidth = 3; for (let x = -200; x < 1300; x += 90) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, 2200); ctx.stroke(); } for (let y = -300; y < 2200; y += 90) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(1400, y); ctx.stroke(); }
  applyCam(ctx, cam, 1);
  const pinkT = 1.04, done = 2.96;
  const all = kf(lt, [[done, 0], [done + .25, 1]]);
  const o = { x: 420, y: 1660, s: 1000, col: hexMix(PALE, PINK, all), neck: NECK.up,
    face: lt > done ? { eyes: 'happy' } : { eyes: 'normal', look: [-.3, .9] },
    feathers: (c) => { for (const [x, y, tf] of FEATHERS) { const k = K(lt, tf, tf + .12); c.beginPath(); c.arc(x, y, .032, 0, Math.PI); c.fillStyle = hexMix(PALE, PINK_D, k); c.fill(); c.lineWidth = .006; c.strokeStyle = 'rgba(34,28,34,.45)'; c.stroke(); if (k > 0 && k < 1) { circle(c, x, y + .01, .05 * (1 - k)); c.fillStyle = `rgba(255,255,255,${.6 * (1 - k)})`; c.fill(); } } } };
  drawFlamingo(ctx, o);
  const p0 = fpt(o, NECK0), p1 = fpt(o, o.neck.c1), p2 = fpt(o, o.neck.c2), p3 = fpt(o, o.neck.h);
  const liv = fpt(o, [.03, -.62]);
  ctx.save(); ctx.setLineDash([14, 14]); ctx.beginPath(); ctx.moveTo(...p3); ctx.bezierCurveTo(...p2, ...p1, ...p0); ctx.lineTo(...liv); ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(120,80,90,.45)'; ctx.stroke(); ctx.restore();
  const pulse = lt > .56 && lt < 1.2 ? Math.abs(Math.sin((lt - .56) * 12)) : 0;
  drawLiver(ctx, liv[0], liv[1], 64, lt > pinkT ? '#c2405a' : '#a33d48', pulse);
  if (lt > pinkT && lt < pinkT + .5) { const a = 1 - K(lt, pinkT, pinkT + .5); puff(ctx, liv[0] + 60, liv[1] - 50, 60 + (lt - pinkT) * 80, t, '#ffb3cf', 8, a); }
  // orange food in, down the neck
  for (let j = 0; j < 12; j++) {
    const ts = j * .09; const u = (lt - ts) / .75; if (u <= 0 || u >= 1) continue;
    const pos = u < .8 ? bez(p3, p2, p1, p0, u / .8) : [lerp(p0[0], liv[0], (u - .8) / .2), lerp(p0[1], liv[1], (u - .8) / .2)];
    const pinked = lt > pinkT && u > .85;
    circle(ctx, pos[0], pos[1], 16); fillStroke(ctx, pinked ? '#ff4d8d' : '#ff9a2a', 5);
  }
  // pink out to every feather
  for (const [x, y, tf] of FEATHERS) { const k = K(lt, tf - .35, tf); if (k <= 0 || k >= 1) continue; const dst = fpt(o, [x, y]); const px = lerp(liv[0], dst[0], k), py = lerp(liv[1], dst[1], k) - Math.sin(k * Math.PI) * 70; circle(ctx, px, py, 13); fillStroke(ctx, '#ff4d8d', 4); }
  label(ctx, 'LIVER', 800, 770, popIn(lt, .16, .25), liv[0] + 50, liv[1] - 40);
  if (lt > pinkT && lt < 1.75) bang(ctx, 820, 1100, lt, pinkT, 'PINK!', 96, -.06);
  if (lt > done) sparkles(ctx, 420, 900, 300, lt, done, 7, 11);
} });
// H (18.88-21.20) "Without it, new feathers grow in pale" - zoo pool, pink feathers fall out
function zooBG(ctx, t, cam, pool = 1150) {
  applyCam(ctx, cam, .1); drawSky(ctx, '#58bdf0', '#dff5fc', -400, 900);
  applyCam(ctx, cam, .15); drawCloud(ctx, 200 + t * 5, 260, 100, 2); drawCloud(ctx, 850 + t * 4, 380, 80, 5);
  applyCam(ctx, cam, .4); ctx.fillStyle = '#86cf6e'; ctx.fillRect(-500, 820, 2100, 500); line(ctx, -500, 820, 1600, 820, 6, '#3f7d4f');
  for (const [x, r] of [[100, 120], [330, 90], [800, 140], [1020, 100]]) { circle(ctx, x, 780, r); fillStroke(ctx, '#4fae5c', 5, '#245e33'); }
  drawFence(ctx, 960, t);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#d9d2c3'; ctx.fillRect(-500, pool - 120, 2100, 60); line(ctx, -500, pool - 120, 1600, pool - 120, 6, INK);
  const g = ctx.createLinearGradient(0, pool - 60, 0, pool + 900); g.addColorStop(0, '#9be0ea'); g.addColorStop(1, '#3fa9c2'); ctx.fillStyle = g; ctx.fillRect(-500, pool - 60, 2100, 1200);
  line(ctx, -500, pool - 60, 1600, pool - 60, 5, 'rgba(34,28,34,.6)');
}
SHOTS.push({ start: 18.88, end: 21.20, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [1.6, 1.06], [1.8, 1.14, easeOut]]), r: 0 };
  zooBG(ctx, t, cam, 1150);
  const pale = 1.68;
  const k = 1 - kf(lt, [[.35, 0], [pale, 1]]);
  const o = { x: 560, y: 1240, s: 780, col: hexMix(PALE, PINK, k), neck: lt < pale ? neckMix(NECK.up, NECK.chest, ease(K(lt, .2, .6))) : neckMix(NECK.chest, NECK.look, ease(K(lt, pale, pale + .2))),
    face: lt > pale ? { eyes: 'wide', look: [-.5, 0], brow: .35, browUp: 1 } : { eyes: 'normal', look: [.3, .8] } };
  // reflection
  ctx.save(); ctx.beginPath(); ctx.rect(-500, o.y, 2100, 1200); ctx.clip(); ctx.translate(0, o.y * 2); ctx.scale(1, -1); drawFlamingo(ctx, Object.assign({}, o, { alpha: .25, shadow: false })); ctx.restore();
  ripple(ctx, 560, 1240, 110, t);
  drawFlamingo(ctx, o);
  const R = rng(17);
  for (let i = 0; i < 9; i++) { const ts = .45 + i * .14; const kk = lt - ts; const sx = 560 + (R() - .5) * 300, sy = 640 + R() * 140; if (kk < 0) continue; const y = Math.min(1235, sy + kk * 380 + kk * kk * 120), x = sx + Math.sin(kk * 4 + i) * 50; fallingFeather(ctx, x, y, .9, Math.sin(kk * 5 + i) * .8, PINK); }
  if (lt > pale) { bang(ctx, 900, 340, lt, pale, '!', 180); const sa = K(lt, pale + .1, pale + .3); sweat(ctx, 670, 420 + (lt - pale) * 60, 40, sa); }
} });
// I (21.20-23.44) "so zoos mix pigment into their food"
SHOTS.push({ start: 21.20, end: 23.44, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 1000 + hh[1], z: kf(lt, [[0, 1.0], [2.24, 1.05]]), r: 0 };
  zooBG(ctx, t, cam, 1260);
  const mixT = .72, pig = .96, food = 1.76;
  const pour = kf(lt, [[mixT - .15, 0], [mixT + .1, 1], [1.55, 1], [1.7, 0]]);
  const pk = kf(lt, [[pig, 0], [1.4, 1]]);
  const eat = kf(lt, [[food - .1, 0], [food + .15, 1]]);
  const flush = kf(lt, [[food + .15, 0], [food + .4, 1]]);
  if (flush > 0) { const bk = popIn(lt, food + .15, .2) * (1 - K(lt, food + .4, food + .6)); if (bk > 0) burst(ctx, 820, 620, 260 * bk, 12, '#ffd6e6', 13); }
  drawFlamingo(ctx, { x: 860, y: 1250, s: 760, flip: -1, col: hexMix(PALE, PINK, flush), neck: neckMix(NECK.look, NECK_EAT, eat),
    face: flush > .5 ? { eyes: 'happy' } : { eyes: 'normal', look: [-.8, .5] } });
  drawBucket(ctx, 570, 1250, 1.0, 'FOOD', hexMix('#a8743e', '#ff5d9a', pk), pk * (1 - flush));
  const hand = [270 + .33 * 640, 1240 - .62 * 640];
  drawStick(ctx, C(KEEPER, { x: 270, y: 1240, s: 640, armLen: 1.3, arms: { L: [.4, -.2], R: { ik: [.33, -.62] } },
    face: flush > .5 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile', look: [1, .3] } }));
  const brot = pour * 2.1;
  drawBottle(ctx, hand[0] + 30, hand[1] - 40, .9, brot, 1 - K(lt, mixT, 1.55) * .8);
  if (pour > .8) { const mx = hand[0] + 30 + Math.sin(brot) * 190, my = hand[1] - 40 - Math.cos(brot) * 190; ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(mx + 60, my + 40, 570, 1040); ctx.lineWidth = 22; ctx.strokeStyle = INK; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#ff4d8d'; ctx.stroke(); }
  if (flush > 0) sparkles(ctx, 760, 700, 280, lt, food + .2, 6, 13);
} });
// J (23.44-26.00) "Parents even feed chicks a red milk"
SHOTS.push({ start: 23.44, end: 26.00, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [2.56, 1.1]]), r: 0 };
  lagoonBG(ctx, t, cam, { horizon: 760 });
  const feed = .72, red = 1.68;
  const bend = ease(K(lt, .3, feed));
  const parent = { x: 880, y: 1310, s: 860, flip: -1, col: PINK, neck: neckMix(NECK.up, NECK_FEED, bend), face: { eyes: lt > red ? 'happy' : 'normal', look: [-.4, .8] } };
  drawFlamingo(ctx, parent);
  drawNest(ctx, 430, 1300, 580, 240);
  const beg = lt > .2 && lt < feed ? Math.sin(lt * 30) * .04 : 0;
  drawChick(ctx, { x: 430, y: 1065, s: 460, col: GREY, lean: beg, face: { eyes: lt > feed + .3 ? 'happy' : 'wide', look: [.6, -.8], mouth: 'open' } });
  const tip = (() => { const N = parent.neck; const rot = N.rot; const lx = N.h[0] + .11 * Math.cos(rot) - .088 * Math.sin(rot), ly = N.h[1] + .11 * Math.sin(rot) + .088 * Math.cos(rot); return fpt(parent, [lx, ly]); })();
  const mouth = [430 + .21 * 460, 1065 - .47 * 460];
  if (lt > feed) {
    for (let i = 0; i < 6; i++) { const k = ((lt - feed - i * .3) / .35); if (k <= 0 || k >= 1) continue; const x = lerp(tip[0], mouth[0], k), y = lerp(tip[1], mouth[1], k * k); const big = lt > red ? 1.4 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(big, big); ctx.beginPath(); ctx.moveTo(0, -22); ctx.quadraticCurveTo(16, 0, 0, 14); ctx.quadraticCurveTo(-16, 0, 0, -22); fillStroke(ctx, '#e0392f', 5); ctx.restore(); }
    hearts(ctx, 430, 700, lt, feed + .4, 4, 8, 260);
  }
  if (lt > red) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(tip[0], tip[1] + 40, 5, tip[0], tip[1] + 40, 200); g.addColorStop(0, `rgba(255,60,60,${.45 * K(lt, red, red + .2)})`); g.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(tip[0] - 220, tip[1] - 180, 440, 440); ctx.restore(); label(ctx, 'RED MILK', 300, 470, popIn(lt, red, .25), tip[0] - 20, tip[1] + 20); }
} });
// K (26.00-28.80) "and give away so much color they turn almost white"
SHOTS.push({ start: 26.00, end: 28.80, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [2.8, 1.06]]), r: 0 };
  lagoonBG(ctx, t, cam, { horizon: 760 });
  const lvl = 1 - kf(lt, [[.3, 0], [2.4, .9]], x => x);
  const tired = lt > 1.6;
  const parent = { x: 770, y: 1260, s: 800, flip: -1, col: hexMix(PALE, PINK, lvl), neck: NECK.up, lean: tired ? Math.sin(t * 2) * .02 : 0,
    face: tired ? { eyes: 'half', look: [-.6, .3], brow: -.3 } : { eyes: 'normal', look: [-.8, .5] } };
  drawFlamingo(ctx, parent);
  drawNest(ctx, 300, 1290, 460, 200);
  drawChick(ctx, { x: 300, y: 1095, s: lerp(380, 440, K(lt, .3, 2.4)), col: GREY, face: { eyes: 'happy' } });
  for (let i = 0; i < 10; i++) { const k = ((lt * .9 - i * .1) % 1 + 1) % 1; if (lt < .3 + i * .1) continue; const src = fpt(parent, [-.03, -.64]); const x = lerp(src[0], 320, k), y = lerp(src[1], 880, k) - Math.sin(k * Math.PI) * 140; drawHeart(ctx, x, y, 22 * (1 - k * .4), '#ff6fa0', (1 - k) * clamp(lvl * 1.3)); }
  drawBattery(ctx, 300, 470, 300, 130, lvl, 'PINK', Math.sin(t * 14) > 0 ? 1 : 0);
  if (lt > 2.0) { const sa = K(lt, 2.0, 2.2); sweat(ctx, 560, 380 + (lt - 2.0) * 60, 36, sa); }
  if (lt > 2.4) { label(ctx, 'ALMOST WHITE', 640, 240, popIn(lt, 2.4, .25)); }
} });
// L1 (28.80-30.24) "And in mating season" - the flock marches and head-flags
SHOTS.push({ start: 28.80, end: 30.24, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0] + lt * 20, y: 960 + hh[1], z: 1.02, r: 0 };
  lagoonBG(ctx, t, cam, { skyTop: '#ff8fb8', skyBot: '#ffd59a', sun: [540, 640, 110], sunPow: 1.2, water: ['#ffc6d2', '#f59ab4', '#c46a9a'], reeds: false });
  for (let i = 0; i < 4; i++) {
    const x = -60 + i * 270 + lt * 110, ph = t * 7 + i * 1.3;
    const fo = { x, y: 1150 + (i % 2) * 40, s: 520, col: i % 2 ? PINK : '#ff5d92', walk: ph, neck: NECK.flag, headRot: Math.sin(t * 9 + i) * .45, face: { eyes: 'happy' } };
    drawFlamingo(ctx, fo);
  }
  hearts(ctx, 540, 600, lt, .3, 6, 3, 800);
  const k = popIn(lt, .32, .25); if (k > 0) { ctx.save(); ctx.translate(540, 300); ctx.scale(k, k); drawHeart(ctx, 0, 0, 120, '#ff4d7e', 1, Math.sin(t * 3) * .1); ctx.restore(); }
} });
// L2 (30.24-33.76) "they rub pink oil from a gland onto their feathers, like makeup"
SHOTS.push({ start: 30.24, end: 33.76, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.0], [3.5, 1.06]]), r: 0 };
  applyCam(ctx, cam, .2);
  const g = ctx.createLinearGradient(0, 0, 0, 1300); g.addColorStop(0, '#ffe0ea'); g.addColorStop(1, '#ffb7cc'); ctx.fillStyle = g; ctx.fillRect(-400, -400, 1900, 1800);
  const R = rng(4); for (let i = 0; i < 26; i++) { circle(ctx, R() * 1300 - 100, R() * 1200 - 100, 14); ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fill(); }
  applyCam(ctx, cam, 1);
  ctx.fillStyle = '#e9a7c0'; ctx.fillRect(-400, 1260, 1900, 900); line(ctx, -400, 1260, 1500, 1260, 7, INK);
  drawMirror(ctx, 250, 650, .82, t);
  const rub = .24, oil = .56, gland = 1.52, onto = 1.84, makeup = 2.80;
  let neck;
  if (lt < rub) neck = NECK.look;
  else if (lt < onto) neck = neckMix(NECK.look, NECK.tail, ease(K(lt, rub, rub + .35)));
  else if (lt < makeup) neck = neckMix(NECK.tail, NECK.chest, ease(K(lt, onto, onto + .3)));
  else neck = neckMix(NECK.chest, NECK.proud, ease(K(lt, makeup, makeup + .2)));
  const rubbing = lt > onto + .3 && lt < makeup ? Math.sin(lt * 26) * .12 : 0;
  const deep = kf(lt, [[onto + .2, 0], [makeup, 1]]);
  const o = { x: 740, y: 1250, s: 800, flip: -1, col: hexMix(PINK, '#ff2e79', deep), neck, headRot: rubbing, blush: K(lt, makeup, makeup + .2),
    neckGlow: K(lt, oil, oil + .2) * (1 - K(lt, onto + .2, onto + .6)),
    face: lt > makeup + .1 ? { eyes: lt > makeup + .3 && lt < makeup + .7 ? 'happy' : 'normal', look: [-1, 0] } : lt > onto ? { eyes: 'closed' } : { eyes: 'normal', look: [-1, .2] } };
  drawFlamingo(ctx, o);
  const gl = fpt(o, [-.2, -.64]);
  drawGland(ctx, gl[0], gl[1], 18, K(lt, oil, oil + .2) * (1 - K(lt, onto + .4, onto + .8)));
  label(ctx, 'GLAND', 880, 560, popIn(lt, gland, .25) * (1 - K(lt, makeup, makeup + .2)), gl[0], gl[1] - 20);
  if (lt > onto + .3) { const R2 = rng(6); for (let i = 0; i < 6; i++) { const k = ((lt - onto - .3) * 1.5 - i * .15) % 1; if (k < 0) continue; const p = fpt(o, [-.1 + R2() * .2, -.72 + R2() * .1]); sparkle(ctx, p[0], p[1] - k * 80, 26, (1 - k) * .9); } }
  if (lt > makeup) { sparkles(ctx, 620, 380, 200, lt, makeup, 6, 21); hearts(ctx, 250, 600, lt, makeup + .1, 3, 9, 200); }
} });
// M (33.76-end) payoff: "it's just wearing its lunch"
SHOTS.push({ start: 33.76, end: 37.9, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: kf(lt, [[0, 1.08], [2.4, 1.0], [4.1, 1.04]]), r: 0 };
  lagoonBG(ctx, t, cam, { sun: [820, 260, 90], sunPow: 1.1 });
  const isnt = .96, wear = 2.48, lunch = 3.12;
  const pat = kf(lt, [[isnt, 0], [isnt + .3, 1]]);
  ripple(ctx, 700, 1170, 90, t);
  const fo = { x: 700, y: 1170, s: 740, oneLeg: true, col: PINK, pattern: pat, bib: popIn(lt, wear, .3), bob: Math.sin(t * 2) * .004,
    neck: neckMix(NECK.up, NECK.proud, ease(K(lt, wear, wear + .3))),
    face: lt > lunch && lt < lunch + .5 ? { eyes: 'happy' } : lt > isnt ? { eyes: 'half', look: [-.6, 0] } : { eyes: 'normal', look: [-.6, 0] } };
  drawFlamingo(ctx, fo);
  if (lt > isnt && lt < isnt + .7) { const k = K(lt, isnt, isnt + .7); ctx.save(); ctx.globalAlpha = 1 - k; const yy = lerp(300, 1170, k); line(ctx, 480, yy, 960, yy, 14, '#7ff0ff'); ctx.restore(); }
  if (pat > 0) label(ctx, '= SHRIMP', 820, 900, popIn(lt, isnt + .2, .25) * (1 - K(lt, wear, wear + .2)));
  drawBoardwalk(ctx, 1250);
  const shoot = lt > lunch + .1;
  const tx = 200, ty = 1330, ts = 640;
  drawStick(ctx, C(TOURIST, { x: tx, y: ty, s: ts, armLen: 1.25,
    arms: shoot ? { L: { ik: [.1, -.76], bend: -1 }, R: { ik: [.27, -.8] } } : { L: [.4, -.2], R: [.95, -2.1] },
    face: shoot ? { eyes: 'normal', mouth: 'grin', look: [1, 0], eyesL: 'squint' } : { eyes: lt > isnt ? 'wide' : 'normal', mouth: lt > isnt ? 'o' : 'smile', look: [1, -.2], browUp: lt > isnt ? 1 : 0 } }));
  if (shoot) { const cx = tx + .2 * ts, cy = ty - .8 * ts; drawCamera(ctx, cx, cy, 1.0, -.1); const k = lt - lunch - .25; if (k >= 0 && k < .25) { ctx.save(); ctx.translate(cx + 50, cy - 30); ctx.scale(1 - k * 2, 1 - k * 2); burst(ctx, 0, 0, 120, 10, '#fff6c4', 3); ctx.restore(); } flash(ctx, lt > lunch + .25 ? .55 * (1 - K(lt, lunch + .25, lunch + .45)) : 0); }
  if (lt > lunch) { sparkles(ctx, 760, 520, 260, lt, lunch, 7, 31); hearts(ctx, 760, 420, lt, lunch + .1, 3, 12, 260); }
} });
