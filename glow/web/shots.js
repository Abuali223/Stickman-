// ---------- characters ----------
const GUY = { cols: ['#4a7bd6', '#a9c8f5'], hat: 'nightcap', belt: false };
const SCI = { cols: ['#fdfdfb', '#fdfdfb'], vest: '#cfd8e3', hat: 'tuft', belt: false };
const POET = { cols: ['#2b2230', '#2b2230'], hat: 'beret', belt: false };
const C = (...a) => Object.assign({}, ...a);
const handheld = (t, a = 4) => shake(t * .35, a, 1, 2);
const K = (lt, a, b) => clamp((lt - a) / (b - a));
const popIn = (lt, a, d = .25) => backOut(K(lt, a, a + d));
const SIT = { legs: { L: [.95, -.95], R: [.95, -.95] }, arms: { L: { ik: [-.18, -.25] }, R: { ik: [.18, -.25] } } };
const sitY = (floor, s) => floor + .055 * s;
function sparkles(ctx, cx, cy, r, lt, t0, n = 5, seed = 1) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const a = R() * TAU, d = r * (.5 + R() * .6), k = lt - t0 - i * .06; const al = clamp(k * 6) * clamp((.75 - k) * 4); sparkle(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 40 + R() * 30, al); }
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
function arrow(ctx, x0, y0, x1, y1, k, col = '#ffe14d') {
  if (k <= 0) return; const x = lerp(x0, x1, k), y = lerp(y0, y1, k); const a = Math.atan2(y - y0, x - x0);
  line(ctx, x0, y0, x, y, 22, INK); line(ctx, x0, y0, x, y, 12, col);
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); path(ctx, [[18, 0], [-26, -26], [-26, 26]]); fillStroke(ctx, col, 7); ctx.restore();
}
function bolt(ctx, x, y, s, rot = 0, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  path(ctx, [[-10, -70], [30, -70], [8, -12], [34, -12], [-18, 74], [-2, 10], [-28, 10]]); fillStroke(ctx, '#ffe14d', 7); ctx.restore();
}
// hand position of a figure in world space (for props); local target already known
const wpt = (o, p) => [o.x + p[0] * o.s * (o.flip || 1), o.y + p[1] * o.s];

const SHOTS = [];
// A (0-3.12) hook: lights out, and the guy starts glowing on "glowing"
SHOTS.push({ start: 0, end: 3.12, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.0 + ease(K(lt, 0, 3.1)) * .1 };
  const lamp = 1 - K(lt, .36, .4);
  bedroomBG(ctx, t, cam, { lamp });
  const gx = 470, gy = 1330, gs = 640;
  const sw = [(225 - gx) / gs, (900 - gy) / gs];
  const reach = kf(lt, [[0, .85], [.36, 1], [.8, 0]]);
  const look = ease(K(lt, 1.3, 1.7));
  const fig = C(GUY, { x: gx, y: gy, s: gs, armLen: 1.2,
    arms: { L: { ik: [lerp(lerp(-.22, sw[0], reach), -.14, look), lerp(lerp(-.33, sw[1], reach), -.62, look)] }, R: { ik: [lerp(.22, .14, look), lerp(-.33, -.62, look)] } },
    face: look > .3 ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [0, .7] } : { eyes: 'normal', mouth: 'smile', look: [-1, 0] } });
  drawStick(ctx, fig);
  const d = .9 * K(lt, .38, .5);
  darkness(ctx, d, NIGHT);
  if (d > 0) {
    applyCam(ctx, cam, .85); nightWindow(ctx, 760, 560, t, d * .7); applyCam(ctx, cam, 1);
    const gk = ease(K(lt, 1.5, 2.1)) * (.85 + .15 * Math.sin(t * 5));
    glowAura(ctx, fig, gk);
    darkFig(ctx, fig, d, gk * .55);
    for (let i = 0; i < 12; i++) { const R = rng(30 + i); const tt = lt - 1.6 - R() * .9; if (tt <= 0) continue; const ph = (tt * .6) % 1; photonDot(ctx, gx + (R() - .5) * 340, gy - gs * .6 - ph * 380, 8, gk * Math.sin(ph * Math.PI)); }
  }
  bang(ctx, 290, 640, lt, 2.25, '?!', 170, -.1);
} });
// B (3.12-4.24) "Not a metaphor": a poet's line gets stamped out
SHOTS.push({ start: 3.12, end: 4.24, tr: 'cut', draw(ctx, lt, t) {
  const hit = K(lt, .32, .42); const sh = hit > 0 && lt < .7 ? shake(t, 14 * (1 - K(lt, .32, .7)), 3) : [0, 0];
  const hh = handheld(t, 4);
  const cam = { x: 540 + hh[0] + sh[0], y: 960 + hh[1] + sh[1], z: 1.04 + lt * .05 };
  stageBG(ctx, t, cam);
  const shock = hit > .5;
  drawStick(ctx, C(POET, { x: 380, y: 1330, s: 640, arms: { L: { ik: [-.42, -.86] }, R: { ik: [.03, -.5] } }, headTilt: shock ? -.05 : .08,
    face: shock ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [1, -.5] } : { eyes: 'half', mouth: 'smile', look: [1, -.4] } }));
  speechBubble(ctx, 680, 520, 560, 300, 520, 760, popIn(lt, 0, .18));
  if (lt > 0) { const k = popIn(lt, 0, .18); ctx.save(); ctx.translate(680, 520); ctx.scale(k, k);
    text(ctx, 'YOU LIGHT UP', 0, -50, 64, INK, null, 0); text(ctx, 'MY LIFE', -30, 40, 64, INK, null, 0); drawHeart(ctx, 150, 40, 36, '#ff4d7e'); ctx.restore(); }
  stampX(ctx, 680, 520, hit);
} });
// C (4.24-6.72) "Your body really gives off light": light streams out of him
SHOTS.push({ start: 4.24, end: 6.72, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + ease(K(lt, 0, 2.5)) * .08 };
  gridBG(ctx, t, cam);
  const gx = 540, gy = 1290, gs = 700;
  const on = ease(K(lt, 1.0, 1.6));
  const fig = C(GUY, { x: gx, y: gy, s: gs, arms: { L: [lerp(.3, 1.25, on), -.3], R: [lerp(.3, 1.25, on), -.3] }, face: on > .5 ? { eyes: 'happy', mouth: 'grin' } : { eyes: 'normal', mouth: 'smile', look: [0, .4] } });
  const rim = K(lt, .2, .32) * (1 - K(lt, .5, .9));
  glowAura(ctx, fig, .2 + .65 * on + rim * .6, on > 0 ? GLOWC : '#ffffff');
  drawStick(ctx, fig);
  if (lt > .95) for (let i = 0; i < 56; i++) {
    const R = rng(100 + i); const a = R() * TAU; const p = 1.0 + R() * .7; const age = (((lt - .95) / p) + R()) % 1;
    const r0 = gs * (.12 + R() * .14), cx = gx + (R() - .5) * gs * .18, cy = gy - gs * (.2 + R() * .62);
    const d = r0 + age * 560; photonDot(ctx, cx + Math.cos(a) * d, cy + Math.sin(a) * d, 7 + R() * 5, on * Math.sin(age * Math.PI));
  }
  applyCam(ctx, { x: 540, y: 960, z: 1 }, 1);
  label(ctx, 'REAL LIGHT', 540, 330, popIn(lt, 1.68));
} });
// D (6.72-10.96) "your eyes can't see it ... a thousand times too faint"
SHOTS.push({ start: 6.72, end: 10.96, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + ease(K(lt, 0, 4.2)) * .05 };
  softRoomBG(ctx, cam, '#c9e4f3', '#e9d6b8');
  const gx = 330, gy = 1330, gs = 620;
  const shrug = ease(K(lt, 3.1, 3.35));
  const conf = lt > .75;
  const fig = C(GUY, { x: gx, y: gy, s: gs, armLen: 1.05,
    arms: { L: { ik: [lerp(.06, -.36, shrug), lerp(-.66, -.62, shrug)] }, R: { ik: [lerp(.32, .36, shrug), lerp(-.76, -.62, shrug)] } }, headTilt: shrug * .08,
    face: shrug > .5 ? { eyes: 'half', mouth: 'flat', browUp: 1 } : conf ? { eyes: 'normal', mouth: 'frown', look: [1, -.6], browAng: -.25 } : { eyes: 'squint', mouth: 'flat', eyesR: 'normal', look: [1, -.7] } });
  drawStick(ctx, fig);
  const mp = wpt(fig, [lerp(.06, -.36, shrug), lerp(-.66, -.62, shrug)]);
  drawMagnifier(ctx, mp[0] + 40, mp[1] - 70, 62, -.4 - shrug * .5);
  bang(ctx, gx + 150, gy - gs * .765 - 190, lt, 1.15, '?', 160, .12);
  const er = 140 * popIn(lt, .32, .3);
  if (er > 1) drawEyeball(ctx, 280, 420, er, t, kf(lt, [[.6, 0], [1.0, .55], [1.4, .42], [3.0, .5]]), [.4, .7]);
  // meter: the eye limit high up, "you" a sliver at the bottom
  const mx = 800, top = 430, bot = 1150, mk = popIn(lt, .9, .3);
  if (mk > 0) {
    ctx.save(); ctx.translate(mx, (top + bot) / 2); ctx.scale(mk, mk); ctx.translate(-mx, -(top + bot) / 2);
    rrect(ctx, mx - 75, top - 20, 150, bot - top + 40, 34); fillStroke(ctx, '#1b2040', 9);
    ctx.setLineDash([26, 18]); line(ctx, mx - 75, top + 30, mx + 75, top + 30, 10, '#ffe14d'); ctx.setLineDash([]);
    text(ctx, 'EYES SEE', mx, top - 80, 46, '#fff', INK, 12);
    const h = 14 * K(lt, 1.3, 1.6); rrect(ctx, mx - 55, bot - 10 - h, 110, h, 6); ctx.fillStyle = '#8ff0ff'; ctx.fill(); photonDot(ctx, mx, bot - 12, 14, K(lt, 1.3, 1.6) * (.6 + .4 * Math.sin(t * 6)), '143,240,255');
    text(ctx, 'YOU', mx, bot + 70, 46, '#fff', INK, 12);
    ctx.restore();
  }
  const ak = ease(K(lt, 2.4, 2.9)); arrow(ctx, mx - 150, bot - 30, mx - 150, top + 60, ak);
  label(ctx, '1000x', 650, 790, popIn(lt, 2.6, .3));
} });
// E (10.96-15.76) "In 2009, scientists in Japan sat people in total darkness"
SHOTS.push({ start: 10.96, end: 15.76, tr: 'cut', draw(ctx, lt, t) {
  const fl = lt > 3.6 && lt < 3.78 ? (Math.sin(lt * 90) > 0 ? .9 : .2) : 0;
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + ease(K(lt, 0, 4.8)) * .06 };
  labBG(ctx, t, cam);
  drawStool(ctx, 370, sitY(1330, 600) - .3 * 600 + 12, .62);
  const guy = C(GUY, SIT, { x: 370, y: sitY(1330, 600), s: 600, face: { eyes: 'normal', mouth: 'smile', look: [1, 0] } });
  drawStick(ctx, guy);
  const wk = backOut(K(lt, 1.36, 1.86)); const sx = lerp(1300, 790, wk), walking = lt > 1.36 && lt < 1.9;
  const point = ease(K(lt, 2.64, 2.9));
  const st = Math.sin(lt * 18);
  const sci = C(SCI, { x: sx, y: 1330, s: 600, flip: -1, bob: walking ? -Math.abs(st) * .015 : 0,
    legs: walking ? { L: [st * .35, -.1], R: [-st * .35, -.1] } : undefined,
    arms: { L: [.3, -.1], R: point > 0 ? { ik: [lerp(.2, .48, point), lerp(-.33, -.66, point)] } : [.3, -.1] },
    face: { eyes: 'normal', mouth: point > .5 ? 'grin' : 'smile', look: [1, 0] } });
  if (lt > 1.36) drawStick(ctx, sci);
  const yk = popIn(lt, .24, .3); if (yk > 0) drawYearCard(ctx, 300, 330, .85 * yk, '2009', -.06);
  const fk = popIn(lt, 2.16, .3); if (fk > 0) drawFlagJP(ctx, 690, 230, .85 * fk, t);
  const d = Math.max(.9 * K(lt, 3.66, 3.8), fl);
  darkness(ctx, d, NIGHT);
  if (d > 0) {
    applyCam(ctx, cam, .85); darkRoomSign(ctx, 245, 560, d, t); applyCam(ctx, cam, 1);
    darkFig(ctx, guy, d); if (lt > 1.36) darkFig(ctx, sci, d);
  }
} });
// F (15.76-18.48) "...in front of an ultra sensitive camera"
SHOTS.push({ start: 15.76, end: 18.48, tr: 'whip', draw(ctx, lt, t) {
  const hit = K(lt, 1.44, 1.5); const sh = hit > 0 && lt < 2 ? shake(t, 10 * (1 - K(lt, 1.44, 2)), 3) : [0, 0];
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0] + sh[0], y: 960 + hh[1] + sh[1], z: 1.0 + ease(K(lt, 0, 2.7)) * .08 };
  labBG(ctx, t, cam);
  drawStool(ctx, 290, sitY(1330, 560) - .3 * 560 + 12, .58);
  const guy = C(GUY, SIT, { x: 290, y: sitY(1330, 560), s: 560, face: { eyes: 'wide', look: [1, 0] } });
  drawStick(ctx, guy);
  darkness(ctx, .8, NIGHT);
  applyCam(ctx, cam, .85); darkRoomSign(ctx, 245, 560, 1, t); applyCam(ctx, cam, 1);
  darkFig(ctx, guy, 1, .05);
  const cx = lerp(1400, 790, backOut(K(lt, .2, .75)));
  drawBigCamera(ctx, cx, 1330, .9, t, { led: lt > .8 && Math.sin(t * 7) > -.2 ? 1 : 0, glint: K(lt, 1.84, 2.0) * (1 - K(lt, 2.2, 2.6)) });
  darkness(ctx, .32, NIGHT);
  if (lt > .8 && Math.sin(t * 7) > -.2) photonDot(ctx, cx + 99, 1330 - 657, 16, .9, '255,70,60');
  const dk = popIn(lt, 1.04, .3);
  if (dk > 0) { ctx.save(); ctx.translate(780, 520); ctx.scale(dk, dk); drawDial(ctx, 0, 0, 180, kf(lt, [[1.1, .05], [1.44, 1.04, easeIn], [1.6, .94], [1.8, .99]]) + (lt > 1.8 ? Math.sin(t * 30) * .01 : 0)); ctx.restore(); }
  bang(ctx, 560, 360, lt, 1.5, 'MAX!', 90, -.12);
} });
// G (18.48-20.80) "And the camera saw them glow": the screen lights up
SHOTS.push({ start: 18.48, end: 20.80, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.02 + ease(K(lt, 0, 2.3)) * .08 };
  gridBG(ctx, t, cam, '#0b1030', '#05081a');
  const k = ease(K(lt, .88, 1.6));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = ctx.createRadialGradient(540, 720, 100, 540, 720, 900); sg.addColorStop(0, `rgba(${Math.round(lerp(60, 255, k))},${Math.round(lerp(80, 150, k))},${Math.round(lerp(140, 90, k))},.35)`); sg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = sg; ctx.fillRect(-500, -400, 2100, 2600); ctx.restore();
  drawMonitor(ctx, 540, 720, 820, 600, () => {
    const R = rng(Math.floor(t * 20)); for (let i = 0; i < 70; i++) { ctx.fillStyle = `rgba(120,140,255,${R() * .12})`; ctx.fillRect(130 + R() * 820, 420 + R() * 600, 6, 6); }
    heatFigure(ctx, C(GUY, SIT, { x: 540, y: sitY(1000, 420), s: 420 }), k, k, k * .4, t);
    recBadge(ctx, 180, 470, t);
  });
  const sci = C(SCI, { x: 230, y: 1560, s: 600, arms: { L: [.3, -.1], R: { ik: [.25, -.6] } }, face: lt > 1.5 ? { eyes: 'wide', mouth: 'o', browUp: 1, look: [.6, -.8] } : { eyes: 'normal', mouth: 'flat', look: [.6, -.8] } });
  drawStick(ctx, sci);
  bang(ctx, 430, 1100, lt, 1.52, '!', 170, .1);
} });
// H (20.80-24.88) "The brightest part? Your face, especially your cheeks." thermal close-up
SHOTS.push({ start: 20.80, end: 24.88, tr: 'whip', draw(ctx, lt, t) {
  const z = kf(lt, [[0, 1.0], [1.4, 1.02], [1.85, 1.45], [3.0, 1.52], [3.4, 1.9]]);
  const cy = kf(lt, [[0, 960], [1.4, 960], [1.85, 700], [3.0, 700], [3.4, 750]]);
  const hh = handheld(t, 2);
  const cam = { x: 540 + hh[0], y: cy + hh[1], z };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#04050c'; ctx.fillRect(0, 0, W, H);
  applyCam(ctx, cam, 1);
  const ck = K(lt, 3.1, 3.4) * (.85 + .15 * Math.sin(t * 7));
  heatFigure(ctx, C(GUY, { x: 540, y: 1530, s: 1100, arms: { L: [.35, -.1], R: [.35, -.1] } }), 1, .55 + .45 * K(lt, 1.5, 1.9), ck, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); scanlines(ctx, 0, 0, W, H);
  recBadge(ctx, 140, 250, t); heatLegend(ctx, 920, 520, 520, 1);
  label(ctx, 'FACE', 540, 300, popIn(lt, 1.52) * (1 - K(lt, 2.9, 3.05)));
  if (lt > 3.1) {
    const sx = 205 * z, sy = (756 - cy) * z + 960;
    label(ctx, 'CHEEKS', 540, 300, popIn(lt, 3.12));
    arrow(ctx, 470, 370, 540 - sx + 60, sy - 70, ease(K(lt, 3.2, 3.45)));
    arrow(ctx, 610, 370, 540 + sx - 60, sy - 70, ease(K(lt, 3.2, 3.45)));
    sparkles(ctx, 540 - sx, sy, 90, lt, 3.25, 3, 4); sparkles(ctx, 540 + sx, sy, 90, lt, 3.3, 3, 5);
  }
} });
// I (24.88-28.00) "It comes from your cells burning food for energy."
SHOTS.push({ start: 24.88, end: 28.00, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + ease(K(lt, 0, 3.1)) * .06 };
  cellBG(ctx, t, cam, 0);
  const fire = ease(K(lt, 1.28, 1.6));
  const be = ease(K(lt, 1.55, 2.0));
  const chew = lt > 2.0 && lt < 2.5 ? Math.abs(Math.sin((lt - 2) * 20)) * .05 : 0;
  ctx.save(); ctx.translate(540, 900); ctx.scale(1 + chew, 1 - chew); ctx.translate(-540, -900);
  drawMito(ctx, 540, 820, .95, t, fire + (lt > 2.05 ? .3 * K(lt, 2.05, 2.3) : 0), { look: lt < 2 ? -1 : 0, happy: lt > 2.25 });
  ctx.restore();
  if (lt > 1.5 && lt < 2.02) drawBurger(ctx, lerp(-120, 540, be), lerp(420, 860, be) - Math.sin(be * Math.PI) * 220, lerp(1, .35, be), be * 4);
  const ek = popIn(lt, 2.24, .3);
  if (ek > 0) {
    drawBattery(ctx, 540, 400, 320 * ek, 140 * ek, K(lt, 2.3, 2.9), ek > .9 ? 'ENERGY' : '');
    for (let i = 0; i < 4; i++) bolt(ctx, 540 + [-330, 330, -260, 260][i], 820 + [-160, -160, 200, 200][i], .9 * ek, [-.3, .3, .5, -.5][i], (.6 + .4 * Math.sin(t * 12 + i)) * ek);
  }
} });
// J (28.00-32.96) "That makes free radicals, and their reactions release tiny flashes of light."
const MOLS = [[800, 600], [360, 480], [850, 1000], [230, 760], [560, 360]];
const HITS = [2.64, 3.12, 3.6, 3.9, 4.32];
const RADS = [
  [[.45, [300, 1060]], [.85, [560, 960]], [2.14, [620, 860]], [2.64, MOLS[0]], [3.1, [700, 760]], [3.82, [620, 600]], [4.32, MOLS[4]], [5.0, [700, 300]]],
  [[.6, [300, 1060]], [1.0, [450, 860]], [2.62, [430, 720]], [3.12, MOLS[1]], [3.7, [330, 600]], [5.0, [420, 700]]],
  [[.75, [300, 1060]], [1.15, [690, 1060]], [3.1, [760, 1080]], [3.6, MOLS[2]], [4.2, [900, 1120]], [5.0, [820, 1150]]],
  [[.9, [300, 1060]], [1.3, [250, 960]], [3.4, [300, 900]], [3.9, MOLS[3]], [4.5, [200, 600]], [5.0, [260, 560]]],
];
SHOTS.push({ start: 28.00, end: 32.96, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + ease(K(lt, 0, 5)) * .06 };
  const dk = .55 + .35 * K(lt, 1.9, 2.6);
  cellBG(ctx, t, cam, dk);
  MOLS.forEach(([mx, my], i) => {
    const hit = lt > HITS[i]; const glow = hit ? clamp(1 - (lt - HITS[i]) * .3) : 0;
    if (hit) photonDot(ctx, mx, my, 40, .5 * glow + .2, '255,190,90');
    drawMolecule(ctx, mx + Math.sin(t * 1.3 + i) * 10, my + Math.cos(t * 1.1 + i) * 10, 60, hit ? '#ffb04d' : '#6ab8ff', Math.sin(t * .8 + i) * .3);
  });
  drawMito(ctx, 300, 1060, .5, t, 1, { look: 1 });
  RADS.forEach((keys, i) => {
    if (lt < keys[0][0]) return;
    const p = kf(lt, keys); const j = shake(t, 10, 2, i * 3); const born = popIn(lt, keys[0][0], .3);
    drawRadical(ctx, p[0] + j[0], p[1] + j[1], 62 * born, t + i, Math.sin(t * 3 + i) * .4);
  });
  HITS.forEach((h, i) => { const k = (lt - h) / .7; flashPop(ctx, MOLS[i][0], MOLS[i][1], k, 1.3); });
  label(ctx, 'FREE RADICALS', 540, 230, popIn(lt, .9) * (1 - K(lt, 2.3, 2.45)));
  if (lt > 4.32) sparkles(ctx, 540, 640, 380, lt, 4.34, 7, 9);
} });
// K (32.96-35.68) "The glow even follows a daily clock."
SHOTS.push({ start: 32.96, end: 35.68, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.02 + ease(K(lt, 0, 2.7)) * .06 };
  softRoomBG(ctx, cam, '#f4d9a6', '#c08d5e');
  const hours = 8 + kf(lt, [[.96, 0], [2.0, 12]]);
  const wob = lt > 2.0 ? Math.sin((lt - 2) * 30) * .08 * (1 - K(lt, 2, 2.5)) : 0;
  const ck = popIn(lt, 0, .3);
  ctx.save(); ctx.translate(540, 560); ctx.scale(ck, ck); drawClock(ctx, 0, 0, 280, hours, wob); ctx.restore();
  const f = .5 + .5 * Math.cos((hours - 16) / 24 * TAU);
  const fig = C(GUY, { x: 540, y: 1540, s: 500, face: lt > .96 && lt < 2.1 ? { eyes: 'wide', mouth: 'o', look: [0, -1] } : { eyes: 'normal', mouth: 'smile', look: [0, -1] } });
  glowAura(ctx, fig, .45 + .55 * f, '#58dcff', 'source-over');
  drawStick(ctx, fig);
} });
// L (35.68-39.36) "It's dimmest in the morning, and brightest in the late afternoon."
SHOTS.push({ start: 35.68, end: 39.36, tr: 'whip', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 960 + hh[1], z: 1.0 + ease(K(lt, 0, 3.7)) * .05 };
  const k = ease(K(lt, 1.35, 1.85));
  daySky(ctx, t, cam, k);
  const yawn = lt > .25 && lt < 1.0;
  const up = k;
  const fig = C(GUY, { x: 470, y: 1300, s: 640,
    arms: { L: { ik: [lerp(-.22, -.36, up), lerp(-.33, -.95, up)] }, R: { ik: [lerp(.26, .36, up), lerp(-.5, -.95, up)] } },
    face: up > .5 ? { eyes: 'happy', mouth: 'grin' } : yawn ? { eyes: 'squint', mouth: 'o' } : { eyes: 'half', mouth: 'flat' } });
  glowAura(ctx, fig, .12 + .8 * k, k > .5 ? '#fff3a6' : '#d9f6ff', 'source-over');
  drawStick(ctx, fig);
  if (up < .6) { const cp = wpt(fig, [lerp(.26, .36, up), lerp(-.5, -.95, up)]); ctx.save(); ctx.globalAlpha = 1 - K(up, 0, .6); drawCoffee(ctx, cp[0] + 20, cp[1] + 30, .9, t); ctx.restore(); }
  if (k > .5) sparkles(ctx, 470, 850, 300, lt, 1.6, 6, 3);
  // glow meter
  const mx = 870, top = 470, bot = 1080;
  rrect(ctx, mx - 55, top, 110, bot - top, 30); fillStroke(ctx, '#ffffff', 9);
  const lv = .12 + .82 * k; rrect(ctx, mx - 38, bot - 17 - (bot - top - 34) * lv, 76, (bot - top - 34) * lv, 18); ctx.fillStyle = hexMix('#9fd8ff', '#ffc23a', k); ctx.fill();
  text(ctx, 'GLOW', mx, top - 55, 50, '#fff', INK, 12);
  drawClock(ctx, 190, 330, 110, lerp(10, 16, k));
  label(ctx, k > .5 ? 'BRIGHTEST' : 'DIMMEST', 560, 330, k > .5 ? popIn(lt, 1.6) : popIn(lt, .24) * (1 - K(lt, 1.35, 1.5)));
} });
// M (39.36-end) "So you're not invisible in the dark. You're just glowing too faintly to notice." back to the dark room, lights on to loop
SHOTS.push({ start: 39.36, end: 44.4, tr: 'cut', draw(ctx, lt, t) {
  const hh = handheld(t, 3);
  const cam = { x: 540 + hh[0], y: 900 + hh[1], z: 1.12 - ease(K(lt, 0, 4.4)) * .12 };
  const on = K(lt, 4.36, 4.4);
  bedroomBG(ctx, t, cam, { lamp: on });
  const gx = 470, gy = 1330, gs = 640;
  const sw = [(225 - gx) / gs, (900 - gy) / gs];
  const reach = ease(K(lt, 3.95, 4.36));
  const pres = ease(K(lt, 2.1, 2.4)) * (1 - ease(K(lt, 3.3, 3.6)));
  const wink = lt > 3.9 && lt < 4.4;
  const fig = C(GUY, { x: gx, y: gy, s: gs, armLen: 1.2,
    arms: { L: { ik: [lerp(lerp(-.22, -.36, pres), sw[0], reach), lerp(lerp(-.33, -.6, pres), sw[1], reach)] }, R: { ik: [lerp(.22, .36, pres), lerp(-.33, -.6, pres)] } },
    headTilt: Math.sin(lt * 2) * .04,
    face: wink ? { eyes: 'normal', eyesL: 'happy', mouth: 'smirk', look: [0, 0] } : on > .5 ? { eyes: 'normal', mouth: 'smile', look: [-1, 0] } : { eyes: 'normal', mouth: 'smile', look: [0, 0] } });
  drawStick(ctx, fig);
  const d = .9 * (1 - on);
  if (d > 0) {
    darkness(ctx, d, NIGHT);
    applyCam(ctx, cam, .85); nightWindow(ctx, 760, 560, t, d * .7); applyCam(ctx, cam, 1);
    const gk = kf(lt, [[0, .4], [2.1, .4], [2.5, .95], [3.2, .9], [3.6, .14], [4.4, .14]]) * (.88 + .12 * Math.sin(t * 5));
    glowAura(ctx, fig, gk);
    darkFig(ctx, fig, d, gk * .5);
    if (lt > 2.3 && lt < 3.5) for (let i = 0; i < 10; i++) { const R = rng(60 + i); const ph = ((lt - 2.3) * .7 + R()) % 1; photonDot(ctx, gx + (R() - .5) * 360, gy - gs * .6 - ph * 400, 8, gk * Math.sin(ph * Math.PI)); }
    if (lt > 3.92) sparkle(ctx, gx - 62, gy - gs * .72, 34 * popIn(lt, 3.92, .2), 1 - K(lt, 4.2, 4.36));
  }
} });
