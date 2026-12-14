// ---------- glow world: night bedroom, lab, ultra-sensitive camera, thermal view, cell, clock ----------
const GLOWC = '#8ff0ff', GOLD = '#ffe27a', NIGHT = '#0a0d24';

HATS.nightcap = (ctx, hx, hy, hr) => {
  const cone = () => { ctx.beginPath(); ctx.moveTo(hx - hr * 1.0, hy - hr * .42); ctx.bezierCurveTo(hx - hr * .9, hy - hr * 1.55, hx + hr * .4, hy - hr * 1.95, hx + hr * 1.55, hy - hr * 1.0); ctx.bezierCurveTo(hx + hr * .95, hy - hr * 1.2, hx + hr * .9, hy - hr * .8, hx + hr * 1.0, hy - hr * .42); ctx.closePath(); };
  cone(); ctx.fillStyle = '#4a7bd6'; ctx.fill();
  ctx.save(); cone(); ctx.clip(); ctx.fillStyle = '#a9c8f5';
  for (let i = -4; i < 7; i++) { const bx = hx + i * hr * .5; ctx.beginPath(); ctx.moveTo(bx, hy - hr * 2.2); ctx.lineTo(bx + hr * .22, hy - hr * 2.2); ctx.lineTo(bx + hr * 1.0, hy); ctx.lineTo(bx + hr * .78, hy); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(20,30,80,.18)'; ctx.fillRect(hx + hr * .3, hy - hr * 2.2, hr * 2, hr * 2.2); ctx.restore();
  cone(); fillStroke(ctx, null, .014);
  rrect(ctx, hx - hr * 1.08, hy - hr * .62, hr * 2.16, hr * .32, hr * .15); fillStroke(ctx, '#fdfaf2', .014);
  circle(ctx, hx + hr * 1.6, hy - hr * .95, hr * .25); fillStroke(ctx, '#fdfaf2', .014);
};
HATS.beret = (ctx, hx, hy, hr) => {
  ctx.save(); ctx.translate(hx + hr * .15, hy - hr * .8); ctx.rotate(.18);
  ellipse(ctx, 0, 0, hr * 1.05, hr * .38); fillStroke(ctx, '#c2344a', .014);
  ctx.save(); ellipse(ctx, 0, 0, hr * 1.05, hr * .38); ctx.clip(); ctx.fillStyle = 'rgba(60,0,20,.22)'; ctx.fillRect(hr * .2, -hr, hr, hr * 2); ctx.restore();
  line(ctx, 0, -hr * .38, hr * .06, -hr * .6, .018);
  ctx.restore();
};

// soft light around a stick figure (same pose), 'lighter' for dark scenes, 'source-over' for daylight
function glowAura(ctx, o, k, col = GLOWC, mode = 'lighter') {
  if (k <= 0) return;
  const base = Object.assign({}, o, { sil: col, shadow: false, eyesGlow: false, prop: null, propBehind: null, alpha: null });
  ctx.save(); ctx.globalCompositeOperation = mode;
  ctx.globalAlpha = clamp(k) * .95; ctx.filter = `blur(${Math.max(4, Math.round(o.s * .075))}px)`; drawStick(ctx, Object.assign({}, base, { y: o.y + o.s * .02, s: o.s * 1.05 }));
  ctx.globalAlpha = clamp(k) * .85; ctx.filter = `blur(${Math.max(2, Math.round(o.s * .02))}px)`; drawStick(ctx, base);
  ctx.restore();
}
// the same figure as a dark silhouette with glowing eyes (tint 0..1 lifts it toward the glow colour)
function darkFig(ctx, o, a = 1, tint = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(a);
  drawStick(ctx, Object.assign({}, o, { sil: hexMix('#11143a', '#5fc8e6', tint), eyesGlow: true, shadow: false, alpha: null, prop: null, propBehind: null }));
  ctx.restore();
}
function photonDot(ctx, x, y, r, a = 1, col = '255,236,140') {
  if (a <= 0) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(a);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(.3, `rgba(${col},.5)`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  circle(ctx, x, y, r * .6); ctx.fillStyle = '#fffdf0'; ctx.fill(); ctx.restore();
}
function flashPop(ctx, x, y, k, s = 1) {
  if (k <= 0 || k >= 1) return;
  const a = 1 - k;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const r = (60 + 140 * easeOut(k)) * s; const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,255,230,${a})`); g.addColorStop(.35, `rgba(255,225,120,${a * .6})`); g.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  sparkle(ctx, x, y, (40 + 50 * backOut(Math.min(1, k * 3))) * s, a);
}

// ---- night bedroom ----
function nightWindow(ctx, x, y, t, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  rrect(ctx, x - 160, y - 200, 320, 400, 18); fillStroke(ctx, '#fff6e6', 10);
  rrect(ctx, x - 135, y - 175, 270, 350, 8);
  const g = ctx.createLinearGradient(0, y - 175, 0, y + 175); g.addColorStop(0, '#0e1747'); g.addColorStop(1, '#2b3c8a'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); rrect(ctx, x - 135, y - 175, 270, 350, 8); ctx.clip();
  const R = rng(4); for (let i = 0; i < 14; i++) { const sx = x - 130 + R() * 260, sy = y - 170 + R() * 300; const tw = .5 + .5 * Math.sin(t * 3 + i * 1.7); circle(ctx, sx, sy, 3 + R() * 3); ctx.fillStyle = `rgba(255,250,220,${.4 + .6 * tw})`; ctx.fill(); }
  circle(ctx, x + 50, y - 80, 52); ctx.fillStyle = '#fff4c8'; ctx.fill(); circle(ctx, x + 75, y - 95, 46); ctx.fillStyle = '#16205a'; ctx.fill();
  ctx.restore();
  line(ctx, x, y - 175, x, y + 175, 10, '#fff6e6'); line(ctx, x - 135, y, x + 135, y, 10, '#fff6e6');
  rrect(ctx, x - 135, y - 175, 270, 350, 8); fillStroke(ctx, null, 7);
  // curtains
  for (const side of [-1, 1]) {
    ctx.beginPath(); const cx = x + side * 170;
    ctx.moveTo(cx - side * 20, y - 240); ctx.lineTo(cx + side * 80, y - 240); ctx.quadraticCurveTo(cx + side * 60, y, cx + side * 90, y + 260); ctx.lineTo(cx - side * 10, y + 260); ctx.quadraticCurveTo(cx - side * 50, y + 40, cx - side * 20, y - 240); ctx.closePath();
    fillStroke(ctx, '#7a4bc4', 7);
  }
  rrect(ctx, x - 270, y - 262, 540, 26, 12); fillStroke(ctx, '#8a5a32', 6);
  ctx.restore();
}
function drawSwitch(ctx, x, y, on) {
  rrect(ctx, x - 45, y - 65, 90, 130, 16); fillStroke(ctx, '#fffaf0', 7);
  rrect(ctx, x - 16, y - 38, 32, 76, 10); fillStroke(ctx, '#e8e2d6', 5);
  rrect(ctx, x - 13, on ? y - 34 : y + 2, 26, 32, 8); fillStroke(ctx, on ? '#ffe14d' : '#9aa3ad', 4);
}
function ceilingLamp(ctx, x, lamp, t) {
  line(ctx, x, -300, x, 150, 7, INK);
  if (lamp > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = lamp;
    const g = ctx.createRadialGradient(x, 250, 10, x, 250, 520); g.addColorStop(0, 'rgba(255,240,170,.85)'); g.addColorStop(.4, 'rgba(255,220,130,.25)'); g.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 600, -300, 1200, 1100); ctx.restore();
  }
  circle(ctx, x, 262, 34); fillStroke(ctx, lamp > .5 ? '#fff6c0' : '#c9c2b2', 6);
  path(ctx, [[x - 40, 150], [x + 40, 150], [x + 120, 250], [x - 120, 250]]); fillStroke(ctx, '#e0392f', 7);
  ctx.save(); path(ctx, [[x - 40, 150], [x + 40, 150], [x + 120, 250], [x - 120, 250]]); ctx.clip(); ctx.fillStyle = 'rgba(60,0,10,.2)'; ctx.fillRect(x + 20, 140, 120, 120); ctx.restore();
}
function bedroomBG(ctx, t, cam, o = {}) {
  const lamp = o.lamp == null ? 1 : o.lamp;
  applyCam(ctx, cam, .85);
  ctx.fillStyle = '#f4d9a6'; ctx.fillRect(-700, -700, 2500, 2100);
  ctx.fillStyle = 'rgba(226,176,110,.32)'; for (let x = -700; x < 1800; x += 130) ctx.fillRect(x, -700, 46, 2100);
  nightWindow(ctx, 760, 560, t);
  ctx.save(); ctx.translate(250, 470); ctx.rotate(-.05); rrect(ctx, -105, -135, 210, 270, 10); fillStroke(ctx, '#3a4fa8', 7); star5(ctx, 0, -35, 58, .2, '#ffe14d'); text(ctx, 'DREAM', 0, 80, 44, '#fff', null, 0); ctx.restore();
  ctx.fillStyle = '#fff6e6'; ctx.fillRect(-700, 1262, 2500, 50); line(ctx, -700, 1262, 1800, 1262, 6, INK);
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 1310, 0, 2100); g.addColorStop(0, '#c08d5e'); g.addColorStop(1, '#8e6040');
  ctx.fillStyle = g; ctx.fillRect(-700, 1310, 2500, 1000);
  for (let i = 1; i < 9; i++) line(ctx, -700, 1310 + i * i * 13, 1800, 1310 + i * i * 13, 4, 'rgba(70,40,20,.35)');
  line(ctx, -700, 1310, 1800, 1310, 7, INK);
  ellipse(ctx, 540, 1520, 400, 72); fillStroke(ctx, '#d65a6e', 6); ellipse(ctx, 540, 1520, 310, 52); ctx.lineWidth = 6; ctx.strokeStyle = '#f6c2c8'; ctx.stroke();
  drawSwitch(ctx, o.swX || 225, o.swY || 900, lamp > .5);
  applyCam(ctx, cam, .9); ceilingLamp(ctx, 540, lamp, t); applyCam(ctx, cam, 1);
}

// ---- poet stage ----
function stageBG(ctx, t, cam) {
  applyCam(ctx, cam, .8);
  const g = ctx.createLinearGradient(0, -400, 0, 1400); g.addColorStop(0, '#2a1446'); g.addColorStop(1, '#5a2a6e'); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 2200);
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -200 : 1280;
    for (let i = 0; i < 5; i++) { const x = x0 - side * i * 70; ctx.beginPath(); ctx.moveTo(x, -400); ctx.quadraticCurveTo(x - side * 30, 600, x - side * (20 + Math.sin(t + i) * 6), 1400); ctx.lineTo(x - side * 70, 1400); ctx.quadraticCurveTo(x - side * 90, 600, x - side * 70, -400); ctx.closePath(); fillStroke(ctx, i % 2 ? '#b8243a' : '#d0304a', 5); }
  }
  applyCam(ctx, cam, 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.moveTo(470, -200); ctx.lineTo(610, -200); ctx.lineTo(900, 1320); ctx.lineTo(180, 1320); ctx.closePath(); ctx.fillStyle = 'rgba(255,240,190,.14)'; ctx.fill(); ctx.restore();
  rrect(ctx, -700, 1300, 2500, 900, 0); fillStroke(ctx, '#7a4a2a', 7);
  for (let i = 1; i < 7; i++) line(ctx, -700, 1300 + i * i * 16, 1800, 1300 + i * i * 16, 4, 'rgba(40,20,10,.35)');
  ellipse(ctx, 540, 1330, 380, 60); ctx.fillStyle = 'rgba(255,240,190,.22)'; ctx.fill();
}
function speechBubble(ctx, x, y, w, h, tx, ty, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  ctx.beginPath(); ctx.moveTo(x - 40, y + h / 2 - 10); ctx.lineTo(tx, ty); ctx.lineTo(x + 40, y + h / 2 - 10); ctx.closePath(); fillStroke(ctx, '#fff', 9);
  rrect(ctx, x - w / 2, y - h / 2, w, h, 50); fillStroke(ctx, '#fff', 9);
  ctx.beginPath(); ctx.moveTo(x - 36, y + h / 2 - 14); ctx.lineTo(tx, ty); ctx.lineTo(x + 36, y + h / 2 - 14); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
function stampX(ctx, x, y, k, rot = -.15) {
  if (k <= 0) return; const sc = 1.6 - .6 * easeOut(clamp(k));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc); ctx.globalAlpha = clamp(k * 3);
  for (const a of [Math.PI / 4, -Math.PI / 4]) { ctx.save(); ctx.rotate(a); rrect(ctx, -200, -36, 400, 72, 30); fillStroke(ctx, '#e0392f', 10); ctx.restore(); }
  ctx.save(); ctx.rotate(Math.PI / 4); rrect(ctx, -200, -36, 400, 72, 30); ctx.fillStyle = '#e0392f'; ctx.fill(); ctx.restore();
  ctx.restore();
}

// ---- science backdrop (navy grid) ----
function gridBG(ctx, t, cam, top = '#13235a', bot = '#0a1238') {
  applyCam(ctx, cam, .6);
  const g = ctx.createLinearGradient(0, -300, 0, 2200); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
  ctx.strokeStyle = 'rgba(120,180,255,.14)'; ctx.lineWidth = 3;
  for (let x = -700; x < 1800; x += 90) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, 2600); ctx.stroke(); }
  for (let y = -700; y < 2600; y += 90) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(1800, y); ctx.stroke(); }
  applyCam(ctx, cam, 1);
}
function softRoomBG(ctx, cam, wall = '#bfe0f2', floor = '#e9d6b8', fy = 1310) {
  applyCam(ctx, cam, .85);
  ctx.fillStyle = wall; ctx.fillRect(-700, -700, 2500, 2100);
  ctx.fillStyle = 'rgba(255,255,255,.18)'; for (let y = -700; y < 1400; y += 140) ctx.fillRect(-700, y, 2500, 60);
  applyCam(ctx, cam, 1);
  ctx.fillStyle = floor; ctx.fillRect(-700, fy, 2500, 1000); line(ctx, -700, fy, 1800, fy, 7, INK);
}
function drawEyeball(ctx, x, y, r, t, squint = 0, look = [0, 0]) {
  ctx.save();
  circle(ctx, x, y, r); fillStroke(ctx, '#fffdf8', r * .06);
  ctx.save(); circle(ctx, x, y, r); ctx.clip();
  const R = rng(9); ctx.strokeStyle = 'rgba(220,60,70,.55)'; ctx.lineWidth = r * .025;
  for (let i = 0; i < 6; i++) { const a = R() * TAU; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.quadraticCurveTo(x + Math.cos(a + .2) * r * .75, y + Math.sin(a + .2) * r * .75, x + Math.cos(a - .1) * r * .55, y + Math.sin(a - .1) * r * .55); ctx.stroke(); }
  const ix = x + look[0] * r * .35, iy = y + look[1] * r * .35;
  circle(ctx, ix, iy, r * .46); fillStroke(ctx, '#3f8fd8', r * .04);
  circle(ctx, ix, iy, r * .22); ctx.fillStyle = INK; ctx.fill();
  circle(ctx, ix - r * .14, iy - r * .14, r * .1); ctx.fillStyle = '#fff'; ctx.fill();
  const lid = r * 2 * clamp(squint) * .5;
  ctx.fillStyle = '#f2c7a8'; ctx.fillRect(x - r, y - r, r * 2, lid); ctx.fillRect(x - r, y + r - lid, r * 2, lid);
  if (lid > 0) { line(ctx, x - r, y - r + lid, x + r, y - r + lid, r * .05); line(ctx, x - r, y + r - lid, x + r, y + r - lid, r * .05); }
  ctx.restore();
  circle(ctx, x, y, r); fillStroke(ctx, null, r * .06);
  ctx.restore();
}
function drawMagnifier(ctx, x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  rrect(ctx, -14, r * .9, 28, r * 1.3, 12); fillStroke(ctx, '#8a5530', 6);
  circle(ctx, 0, 0, r); ctx.fillStyle = 'rgba(190,230,255,.45)'; ctx.fill(); ctx.lineWidth = r * .16; ctx.strokeStyle = '#3b3f4a'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .7, Math.PI * 1.1, Math.PI * 1.45); ctx.lineWidth = r * .08; ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.stroke();
  ctx.restore();
}
function drawYearCard(ctx, x, y, s, year, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -170, -150, 340, 300, 22); fillStroke(ctx, '#fffaf0', 9);
  ctx.save(); rrect(ctx, -170, -150, 340, 300, 22); ctx.clip(); ctx.fillStyle = '#e0392f'; ctx.fillRect(-180, -160, 360, 100); ctx.restore();
  rrect(ctx, -170, -150, 340, 300, 22); fillStroke(ctx, null, 9);
  for (const rx of [-90, 90]) { rrect(ctx, rx - 12, -180, 24, 60, 10); fillStroke(ctx, '#9aa3ad', 6); }
  text(ctx, 'YEAR', 0, -102, 44, '#fff', null, 0);
  text(ctx, year, 0, 50, 118, INK, null, 0);
  ctx.restore();
}
function drawFlagJP(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -10, -40, 20, 420, 8); fillStroke(ctx, '#9aa3ad', 6); circle(ctx, 0, -46, 18); fillStroke(ctx, '#e8c04a', 5);
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push([10 + u * 260, -20 + Math.sin(t * 5 - u * 4) * 12 * u]); }
  for (let i = 10; i >= 0; i--) { const u = i / 10; pts.push([10 + u * 260, 160 + Math.sin(t * 5 - u * 4) * 12 * u]); }
  path(ctx, pts); fillStroke(ctx, '#ffffff', 7);
  circle(ctx, 140, 70 + Math.sin(t * 5 - 2) * 6, 50); ctx.fillStyle = '#d7263d'; ctx.fill();
  ctx.restore();
}
function labBG(ctx, t, cam) {
  applyCam(ctx, cam, .85);
  ctx.fillStyle = '#d6e6ee'; ctx.fillRect(-700, -700, 2500, 2100);
  ctx.strokeStyle = 'rgba(80,120,150,.25)'; ctx.lineWidth = 4;
  for (let x = -700; x < 1800; x += 110) { ctx.beginPath(); ctx.moveTo(x, -700); ctx.lineTo(x, 1300); ctx.stroke(); }
  for (let y = -700; y < 1300; y += 110) { ctx.beginPath(); ctx.moveTo(-700, y); ctx.lineTo(1800, y); ctx.stroke(); }
  // shelf with flasks
  rrect(ctx, 520, 760, 520, 24, 8); fillStroke(ctx, '#8a5a32', 6);
  [[580, '#5ad1a0'], [680, '#ff8a5c'], [780, '#7aa8ff'], [880, '#ffd34d'], [970, '#d07aff']].forEach(([fx, c], i) => {
    ctx.beginPath(); ctx.moveTo(fx - 14, 680); ctx.lineTo(fx - 14, 700); ctx.lineTo(fx - 40, 758); ctx.lineTo(fx + 40, 758); ctx.lineTo(fx + 14, 700); ctx.lineTo(fx + 14, 680); ctx.closePath(); fillStroke(ctx, '#f4fbff', 5);
    ctx.beginPath(); ctx.moveTo(fx - 30, 735); ctx.lineTo(fx - 40, 758); ctx.lineTo(fx + 40, 758); ctx.lineTo(fx + 30, 735); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
  });
  darkRoomSign(ctx, 245, 560, 0, t);
  ctx.fillStyle = '#c8d8e2'; ctx.fillRect(-700, 1262, 2500, 50); line(ctx, -700, 1262, 1800, 1262, 6, INK);
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 1310, 0, 2100); g.addColorStop(0, '#9fb3c4'); g.addColorStop(1, '#6f8396'); ctx.fillStyle = g; ctx.fillRect(-700, 1310, 2500, 1000);
  for (let i = 1; i < 9; i++) line(ctx, -700, 1310 + i * i * 13, 1800, 1310 + i * i * 13, 4, 'rgba(40,60,80,.3)');
  line(ctx, -700, 1310, 1800, 1310, 7, INK);
}
function darkRoomSign(ctx, x, y, lit = 0, t = 0) {
  rrect(ctx, x - 165, y - 55, 330, 110, 16); fillStroke(ctx, '#2b2230', 7);
  if (lit > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(lit) * (.85 + .15 * Math.sin(t * 4)); const g = ctx.createRadialGradient(x, y, 20, x, y, 260); g.addColorStop(0, 'rgba(255,60,60,.55)'); g.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - 260, y - 260, 520, 520); ctx.restore(); }
  text(ctx, 'DARK ROOM', x, y + 2, 46, lit > 0 ? '#ff7a7a' : '#ff5a5a', null, 0);
}
function drawStool(ctx, x, top, s = 1) {
  ctx.save(); ctx.translate(x, top); ctx.scale(s, s);
  for (const lx of [-70, 0, 70]) line(ctx, lx * .6, 10, lx, 220, 14, INK);
  line(ctx, -55, 140, 55, 140, 9, INK);
  ellipse(ctx, 0, 0, 105, 26); fillStroke(ctx, '#e0392f', 7);
  ctx.restore();
}
function drawBigCamera(ctx, x, floor, s, t, o = {}) {
  ctx.save(); ctx.translate(x, floor); ctx.scale(s, s);
  for (const [fx, fy] of [[-150, 0], [150, 0], [20, 10]]) line(ctx, 0, -430, fx, fy, 16, '#3b3f4a');
  rrect(ctx, -26, -470, 52, 60, 10); fillStroke(ctx, '#3b3f4a', 6);
  // body
  rrect(ctx, -150, -700, 300, 240, 26); fillStroke(ctx, '#e9edf2', 8);
  ctx.save(); rrect(ctx, -150, -700, 300, 240, 26); ctx.clip(); ctx.fillStyle = 'rgba(30,40,60,.14)'; ctx.fillRect(40, -710, 130, 260); ctx.restore();
  for (let i = 0; i < 5; i++) { rrect(ctx, 150, -680 + i * 42, 50, 22, 8); fillStroke(ctx, '#9aa3ad', 5); }
  rrect(ctx, -110, -670, 130, 46, 10); fillStroke(ctx, '#2b2230', 5); text(ctx, 'ULTRA', -45, -646, 30, '#8ff0ff', null, 0);
  // lens (points left)
  rrect(ctx, -290, -650, 150, 140, 18); fillStroke(ctx, '#2b2f3a', 8);
  ellipse(ctx, -292, -580, 36, 80); fillStroke(ctx, '#1b1e26', 8);
  ellipse(ctx, -294, -580, 22, 54); ctx.fillStyle = '#3a6fb8'; ctx.fill();
  ellipse(ctx, -300, -600, 7, 16); ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
  // LED
  const led = o.led == null ? 1 : o.led;
  circle(ctx, 110, -730, 18); fillStroke(ctx, led > .5 ? '#ff3b30' : '#6a2a2a', 5);
  if (led > .5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(110, -730, 0, 110, -730, 70); g.addColorStop(0, 'rgba(255,60,50,.7)'); g.addColorStop(1, 'rgba(255,60,50,0)'); ctx.fillStyle = g; ctx.fillRect(40, -800, 140, 140); ctx.restore(); }
  ctx.restore();
  if (o.glint > 0) sparkle(ctx, x - 300 * s, floor - 600 * s, 70 * s * o.glint, o.glint);
}
function drawDial(ctx, x, y, r, v, labelStr = 'SENSITIVITY') {
  ctx.save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#fffaf0', 9);
  const segs = [['#5ad17a', 0, .5], ['#ffd34d', .5, .78], ['#ff4d4d', .78, 1]];
  segs.forEach(([c, a, b]) => { ctx.beginPath(); ctx.arc(0, 0, r * .8, Math.PI + a * Math.PI, Math.PI + b * Math.PI); ctx.lineWidth = r * .14; ctx.strokeStyle = c; ctx.stroke(); });
  for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; line(ctx, Math.cos(a) * r * .58, Math.sin(a) * r * .58, Math.cos(a) * r * .68, Math.sin(a) * r * .68, 5); }
  const a = Math.PI + clamp(v, 0, 1.02) * Math.PI;
  line(ctx, 0, 0, Math.cos(a) * r * .78, Math.sin(a) * r * .78, 12, '#2b2230');
  circle(ctx, 0, 0, r * .09); fillStroke(ctx, '#2b2230', 0); ctx.fillStyle = '#2b2230'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, r, Math.PI, 0); ctx.closePath(); fillStroke(ctx, null, 9);
  text(ctx, labelStr, 0, 52, 46, '#ffffff', INK, 12);
  ctx.restore();
}
function drawMonitor(ctx, x, y, w, h, screenFn) {
  rrect(ctx, x - 40, y + h / 2, 80, 150, 8); fillStroke(ctx, '#3b3f4a', 7);
  rrect(ctx, x - 170, y + h / 2 + 140, 340, 40, 14); fillStroke(ctx, '#3b3f4a', 7);
  rrect(ctx, x - w / 2 - 30, y - h / 2 - 30, w + 60, h + 60, 30); fillStroke(ctx, '#2b2f3a', 9);
  ctx.save(); rrect(ctx, x - w / 2, y - h / 2, w, h, 10); ctx.clip(); ctx.fillStyle = '#04050c'; ctx.fillRect(x - w / 2, y - h / 2, w, h);
  screenFn(); scanlines(ctx, x - w / 2, y - h / 2, w, h); ctx.restore();
  rrect(ctx, x - w / 2, y - h / 2, w, h, 10); fillStroke(ctx, null, 6);
}
function scanlines(ctx, x, y, w, h) { ctx.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = y; yy < y + h; yy += 8) ctx.fillRect(x, yy, w, 3); }
function recBadge(ctx, x, y, t) {
  if (Math.sin(t * 6) > -.3) { circle(ctx, x, y, 16); ctx.fillStyle = '#ff3b30'; ctx.fill(); }
  text(ctx, 'REC', x + 70, y + 2, 40, '#ffffff', null, 0);
}
// thermal-camera look of a stick figure: dim body, hotter face, hottest cheeks
function heatFigure(ctx, o, k, faceK = 1, cheekK = 0, t = 0) {
  if (k <= 0) return;
  const s = o.s, hx = o.x, hy = o.y - .765 * s, hr = .19 * s;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(k);
  ctx.filter = `blur(${Math.max(3, Math.round(s * .035))}px)`;
  drawStick(ctx, Object.assign({}, o, { sil: '#4a2ab8', shadow: false, eyesGlow: false, alpha: null, prop: null }));
  ctx.filter = `blur(${Math.max(2, Math.round(s * .012))}px)`;
  drawStick(ctx, Object.assign({}, o, { sil: '#3a1f8a', shadow: false, eyesGlow: false, alpha: null, prop: null }));
  ctx.filter = 'none';
  const g = ctx.createRadialGradient(hx, hy + hr * .3, hr * .05, hx, hy, hr * 1.2);
  g.addColorStop(0, `rgba(255,240,160,${.95 * faceK})`); g.addColorStop(.45, `rgba(255,140,60,${.85 * faceK})`); g.addColorStop(.8, `rgba(210,50,140,${.6 * faceK})`); g.addColorStop(1, 'rgba(120,30,170,0)');
  ctx.fillStyle = g; circle(ctx, hx, hy, hr * 1.2); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  for (const side of [-1, 1]) { ellipse(ctx, hx + side * hr * .38, hy - hr * .05, hr * .2, hr * .14); ctx.fillStyle = `rgba(70,20,120,${.55 * faceK})`; ctx.fill(); }
  ellipse(ctx, hx, hy + hr * .62, hr * .22, hr * .08); ctx.fillStyle = `rgba(150,40,110,${.4 * faceK})`; ctx.fill();
  ctx.globalCompositeOperation = 'lighter';
  for (const side of [-1, 1]) {
    const cx = hx + side * hr * .5, cy = hy + hr * .32, r = hr * (.45 + .05 * Math.sin(t * 6 + side));
    const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); cg.addColorStop(0, `rgba(255,255,240,${cheekK})`); cg.addColorStop(.5, `rgba(255,235,130,${.75 * cheekK})`); cg.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = cg; circle(ctx, cx, cy, r); ctx.fill();
  }
  ctx.restore();
}
function heatLegend(ctx, x, y, h, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(0, y + h, 0, y); g.addColorStop(0, '#2a1670'); g.addColorStop(.35, '#a8309a'); g.addColorStop(.7, '#ff8a3c'); g.addColorStop(1, '#fff6c0');
  rrect(ctx, x - 26, y, 52, h, 18); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#fff'; ctx.stroke();
  text(ctx, 'BRIGHT', x, y - 40, 36, '#fff', INK, 10); text(ctx, 'DIM', x, y + h + 40, 36, '#fff', INK, 10);
  ctx.restore();
}

// ---- inside a cell ----
function cellBG(ctx, t, cam, dark = 0) {
  applyCam(ctx, cam, .5);
  const g = ctx.createLinearGradient(0, -300, 0, 2200); g.addColorStop(0, hexMix('#ffd0de', '#2a1650', dark)); g.addColorStop(1, hexMix('#ff9fbf', '#140a30', dark)); ctx.fillStyle = g; ctx.fillRect(-700, -700, 2500, 3300);
  // ER folds
  ctx.lineWidth = 16; ctx.strokeStyle = hexMix('#ffb6cc', '#3b2270', dark); ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); for (let x = -300; x < 1400; x += 20) { const y = 300 + k * 420 + Math.sin(x * .012 + k + t * .4) * 40; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  applyCam(ctx, cam, .75);
  const R = rng(21); for (let i = 0; i < 36; i++) { const x = R() * 1300 - 100, y = R() * 2100 - 100 + Math.sin(t + i) * 10; circle(ctx, x, y, 8 + R() * 10); ctx.fillStyle = hexMix('#e86a96', '#6a4ac0', dark); ctx.fill(); }
  applyCam(ctx, cam, 1);
  // membrane edges
  for (const side of [-1, 1]) {
    ctx.beginPath(); const x0 = side < 0 ? -40 : 1120;
    for (let y = -200; y < 2200; y += 30) { const x = x0 + side * Math.sin(y * .006 + t * .6) * 30; y === -200 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.lineWidth = 70; ctx.strokeStyle = hexMix('#ffe2a8', '#5a3fa0', dark); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  }
}
function drawFire(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  [['#ff4d2e', 1], ['#ff9a1f', .72], ['#ffe14d', .45]].forEach(([c, k], i) => {
    const f = 1 + .08 * Math.sin(t * 14 + i * 2);
    ctx.beginPath(); ctx.moveTo(-90 * k, 0); ctx.quadraticCurveTo(-110 * k, -120 * k * f, -30 * k, -190 * k * f); ctx.quadraticCurveTo(-20 * k, -110 * k, 0, -230 * k * f); ctx.quadraticCurveTo(40 * k, -130 * k, 50 * k, -170 * k * f); ctx.quadraticCurveTo(110 * k, -90 * k, 90 * k, 0); ctx.closePath();
    i === 0 ? fillStroke(ctx, c, 6) : (ctx.fillStyle = c, ctx.fill());
  });
  ctx.restore();
}
// mitochondrion as a little bean-shaped furnace with a face
function drawMito(ctx, x, y, s, t, fire = 0, face = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const bean = () => { ctx.beginPath(); ctx.ellipse(0, 0, 330, 190, 0, 0, TAU); };
  bean(); fillStroke(ctx, '#ff9a4d', 10);
  ctx.save(); bean(); ctx.clip();
  ctx.lineWidth = 14; ctx.strokeStyle = '#ffc48a'; ctx.beginPath();
  for (let i = 0; i <= 12; i++) { const px = -300 + i * 50; const py = (i % 2 ? -1 : 1) * 110; i === 0 ? ctx.moveTo(px, py) : ctx.quadraticCurveTo(px - 25, -py, px, py); } ctx.stroke();
  ctx.fillStyle = 'rgba(120,40,0,.16)'; ctx.fillRect(80, -200, 300, 400);
  ctx.restore();
  bean(); fillStroke(ctx, null, 10);
  // furnace door
  circle(ctx, 0, 40, 105); fillStroke(ctx, '#3b3236', 10);
  ctx.save(); circle(ctx, 0, 40, 92); ctx.clip(); ctx.fillStyle = '#1a1012'; ctx.fillRect(-100, -60, 200, 200);
  if (fire > 0) { drawFire(ctx, 0, 140, .7 * fire, t); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 60, 0, 0, 60, 110); g.addColorStop(0, `rgba(255,200,80,${.6 * fire})`); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.fillRect(-110, -60, 220, 220); }
  ctx.restore();
  circle(ctx, 0, 40, 92); fillStroke(ctx, null, 8);
  // face
  for (const side of [-1, 1]) {
    const ex = side * 70, ey = -95;
    if (face.happy) { ctx.beginPath(); ctx.arc(ex, ey + 8, 22, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke(); }
    else { circle(ctx, ex, ey, 24); fillStroke(ctx, '#fff', 7); circle(ctx, ex + (face.look || 0) * 8, ey + 3, 11); ctx.fillStyle = INK; ctx.fill(); }
  }
  ellipse(ctx, -130, -40, 28, 14); ellipse(ctx, 130, -40, 28, 14); ctx.fillStyle = 'rgba(255,90,90,.35)'; ctx.fill();
  ctx.restore();
}
function drawBurger(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -20, 110, 70, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#e8a24a', 8);
  for (const [sx, sy] of [[-40, -60], [10, -72], [50, -50], [-10, -45]]) { ellipse(ctx, sx, sy, 8, 4, .3); ctx.fillStyle = '#fff3d6'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-120, -14); for (let i = 0; i <= 8; i++) ctx.lineTo(-120 + i * 30, -14 + (i % 2 ? 18 : 0)); ctx.lineTo(120, 0); ctx.lineTo(-120, 0); ctx.closePath(); fillStroke(ctx, '#5ad17a', 6);
  rrect(ctx, -115, 0, 230, 38, 18); fillStroke(ctx, '#7a3b22', 8);
  rrect(ctx, -105, 38, 210, 34, 14); fillStroke(ctx, '#e8a24a', 8);
  ctx.restore();
}
function drawRadical(ctx, x, y, r, t, rot = 0, mood = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; const rr = i % 2 ? r * .78 : r * (1.08 + .06 * Math.sin(t * 9 + i)); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
  path(ctx, pts); fillStroke(ctx, '#e8364a', r * .08);
  ctx.rotate(-rot);
  for (const side of [-1, 1]) { circle(ctx, side * r * .3, -r * .08, r * .17); fillStroke(ctx, '#fff', r * .05); circle(ctx, side * r * .28, -r * .04, r * .08); ctx.fillStyle = INK; ctx.fill(); line(ctx, side * r * .5, -r * .42, side * r * .12, -r * .25, r * .08); }
  if (mood > 0) { ctx.beginPath(); ctx.moveTo(-r * .25, r * .35); ctx.lineTo(-r * .1, r * .28); ctx.lineTo(0, r * .36); ctx.lineTo(r * .12, r * .28); ctx.lineTo(r * .26, r * .35); ctx.lineWidth = r * .07; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke(); }
  const ea = t * 5; circle(ctx, Math.cos(ea) * r * 1.45, Math.sin(ea) * r * .6, r * .14); fillStroke(ctx, '#ffe14d', r * .04);
  ctx.restore();
}
function drawMolecule(ctx, x, y, r, col = '#6ab8ff', rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const atoms = [[0, 0, 1], [r * 1.05, -r * .55, .7], [-r * 1.0, -r * .5, .7], [r * .1, r * 1.05, .62]];
  atoms.slice(1).forEach(([ax, ay]) => line(ctx, 0, 0, ax, ay, r * .22, INK));
  atoms.forEach(([ax, ay, k]) => { circle(ctx, ax, ay, r * .55 * k); fillStroke(ctx, col, r * .09); circle(ctx, ax - r * .15 * k, ay - r * .15 * k, r * .14 * k); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); });
  ctx.restore();
}

// ---- clock and daylight ----
function drawClock(ctx, x, y, r, hours, wob = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(wob);
  circle(ctx, 0, 0, r); fillStroke(ctx, '#3a4fa8', r * .05);
  circle(ctx, 0, 0, r * .86); fillStroke(ctx, '#fffaf0', r * .03);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; const l = i % 5 ? .05 : .1; line(ctx, Math.sin(a) * r * .8, -Math.cos(a) * r * .8, Math.sin(a) * r * (.8 - l), -Math.cos(a) * r * (.8 - l), i % 5 ? r * .012 : r * .025); }
  [['12', 0], ['3', 3], ['6', 6], ['9', 9]].forEach(([s, h]) => { const a = h / 12 * TAU; text(ctx, s, Math.sin(a) * r * .55, -Math.cos(a) * r * .55, r * .2, INK, null, 0); });
  const ha = hours / 12 * TAU, ma = (hours % 1) * TAU;
  line(ctx, 0, 0, Math.sin(ha) * r * .42, -Math.cos(ha) * r * .42, r * .06, INK);
  line(ctx, 0, 0, Math.sin(ma) * r * .66, -Math.cos(ma) * r * .66, r * .035, '#e0392f');
  circle(ctx, 0, 0, r * .06); ctx.fillStyle = INK; ctx.fill();
  ctx.restore();
}
function drawCoffee(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 3; i++) { ctx.beginPath(); const sx = -25 + i * 25; ctx.moveTo(sx, -70); ctx.bezierCurveTo(sx - 20, -100 - Math.sin(t * 3 + i) * 10, sx + 20, -130, sx, -165); ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(55, -30, 26, -1.2, 1.2); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  rrect(ctx, -55, -70, 110, 100, 16); fillStroke(ctx, '#ffffff', 7);
  ctx.fillStyle = '#e0392f'; ctx.fillRect(-52, -35, 104, 24);
  ctx.restore();
}
function daySky(ctx, t, cam, k) {
  const top = hexMix('#8fd0f5', '#f39a52', k), bot = hexMix('#fde9d6', '#ffe3a6', k);
  applyCam(ctx, cam, .1); drawSky(ctx, top, bot, -400, 1000);
  const sx = lerp(170, 880, k), sy = 640 - Math.sin(k * Math.PI) * 330 + k * 60;
  applyCam(ctx, cam, .12); drawSun(ctx, sx, sy, 78, t, lerp(.7, 1, k));
  applyCam(ctx, cam, .18); drawCloud(ctx, 240 + t * 5, 300, 100, 1); drawCloud(ctx, 860 + t * 3, 200, 70, 3);
  applyCam(ctx, cam, .3); drawHills(ctx, 1060);
  applyCam(ctx, cam, 1);
  const g = ctx.createLinearGradient(0, 1240, 0, 2100); g.addColorStop(0, hexMix('#7fcc8c', '#c7b45a', k * .6)); g.addColorStop(1, hexMix('#4f9e62', '#8e7a3a', k * .6));
  ctx.fillStyle = g; ctx.fillRect(-700, 1240, 2500, 1000); line(ctx, -700, 1240, 1800, 1240, 7, INK);
  if (k > 0) { ctx.save(); ctx.globalAlpha = k * .22; ctx.fillStyle = '#ff9a3a'; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillRect(0, 0, W, H); ctx.restore(); }
}
