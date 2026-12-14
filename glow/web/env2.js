// ---------- flamingo world: lagoon, flamingo rig, chick, egg, nest, food and props ----------
function hexMix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, '0')).join(''); }
const PINK = '#f46e9b', PINK_D = '#e0457c', GREY = '#b9b3b3', PALE = '#f4eee9';
const flamCol = (k, base = PALE) => hexMix(base, PINK, k);
function bez(p0, p1, p2, p3, t) { const u = 1 - t; return [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]); }

// extra hats for the stick people (drawn over the head outline)
const HATS = {
  safari(ctx, hx, hy, hr) {
    ctx.beginPath(); ctx.ellipse(hx, hy - hr * .38, hr * 1.5, hr * .2, 0, 0, TAU); fillStroke(ctx, '#cfae74', .014);
    ctx.beginPath(); ctx.ellipse(hx, hy - hr * .42, hr * 1.0, hr * .82, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#e6ca93', .014);
    ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy - hr * .42, hr * 1.0, hr * .82, 0, Math.PI, 0); ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(hx - hr * 1.2, hy - hr * .62, hr * 2.4, hr * .16);
    ctx.fillStyle = 'rgba(90,60,20,.18)'; ctx.fillRect(hx + hr * .3, hy - hr * 1.4, hr, hr); ctx.restore();
  },
  cap(ctx, hx, hy, hr) {
    ctx.beginPath(); ctx.ellipse(hx + hr * .35, hy - hr * .5, hr * .85, hr * .17, 0, 0, TAU); fillStroke(ctx, '#245f35', .014);
    ctx.beginPath(); ctx.ellipse(hx, hy - hr * .52, hr * 1.0, hr * .72, 0, Math.PI, 0); ctx.closePath(); fillStroke(ctx, '#2f8a4a', .014);
    circle(ctx, hx, hy - hr * 1.22, hr * .1); fillStroke(ctx, '#245f35', .01);
    ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy - hr * .52, hr * 1.0, hr * .72, 0, Math.PI, 0); ctx.closePath(); ctx.clip(); ctx.fillStyle = 'rgba(0,30,10,.2)'; ctx.fillRect(hx + hr * .3, hy - hr * 1.4, hr, hr); ctx.restore();
    // badge
    circle(ctx, hx - hr * .05, hy - hr * .82, hr * .16); fillStroke(ctx, '#f46e9b', .009);
  },
  chef(ctx, hx, hy, hr) {
    const puffs = [[-.5, -1.38, .42], [0, -1.6, .5], [.5, -1.38, .42]];
    ctx.beginPath(); puffs.forEach(([x, y, r]) => { ctx.moveTo(hx + x * hr + r * hr, hy + y * hr); ctx.arc(hx + x * hr, hy + y * hr, r * hr, 0, TAU); });
    ctx.lineWidth = .028; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
    rrect(ctx, hx - hr * .78, hy - hr * 1.22, hr * 1.56, hr * .5, .02); fillStroke(ctx, '#ffffff', .014);
    ctx.fillStyle = 'rgba(60,60,90,.12)'; ctx.fillRect(hx + hr * .2, hy - hr * 1.2, hr * .55, hr * .46);
  },
  tuft(ctx, hx, hy, hr) {
    ctx.lineWidth = .016; ctx.strokeStyle = INK; ctx.lineCap = 'round';
    for (const [a, b] of [[-.3, -.55], [0, -.2], [.3, .25]]) { ctx.beginPath(); ctx.moveTo(hx + a * hr, hy - hr * .98); ctx.quadraticCurveTo(hx + (a + b * .3) * hr, hy - hr * 1.4, hx + (a + b) * hr, hy - hr * 1.35); ctx.stroke(); }
  },
};

// ---------- lagoon world ----------
function drawHills(ctx, hz) {
  for (const [x, w, h] of [[-300, 430, 270], [260, 380, 340], [760, 460, 290], [1320, 430, 310]]) { ellipse(ctx, x, hz + 10, w, h); fillStroke(ctx, '#b6c2ee', 5, 'rgba(80,90,150,.55)'); }
  for (const [x, w, h] of [[-120, 380, 160], [470, 300, 120], [1000, 430, 180]]) { ellipse(ctx, x, hz + 10, w, h); fillStroke(ctx, '#7fcc8c', 5, '#3f7d4f'); }
}
function drawReeds(ctx, x, base, n, seed, t = 0, h = 260) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const bx = x + (R() - .5) * 160, hh = h * (.6 + R() * .6), sw = Math.sin(t * 1.5 + i) * 10;
    ctx.beginPath(); ctx.moveTo(bx - 9, base); ctx.quadraticCurveTo(bx + sw * .5, base - hh * .6, bx + sw, base - hh); ctx.quadraticCurveTo(bx + 6 + sw * .5, base - hh * .6, bx + 9, base); ctx.closePath(); fillStroke(ctx, i % 2 ? '#4fae5c' : '#62c26b', 4, '#245e33');
    if (R() > .5) { rrect(ctx, bx + sw - 10, base - hh - 10, 20, 60, 10); fillStroke(ctx, '#8a5530', 4); }
  }
}
function lagoonBG(ctx, t, cam, o = {}) {
  const hz = o.horizon || 820;
  applyCam(ctx, cam, .08); drawSky(ctx, o.skyTop || '#45b2ef', o.skyBot || '#d6f2fb', -400, hz + 100);
  if (o.sun !== false) { applyCam(ctx, cam, .1); const s = o.sun || [850, 250, 80]; drawSun(ctx, s[0], s[1], s[2], t, o.sunPow || .9); }
  applyCam(ctx, cam, .14); drawCloud(ctx, 180 + t * 6, 300, 110, 1); drawCloud(ctx, 880 + t * 4, 170, 80, 2); drawCloud(ctx, -60 + t * 5, 560, 70, 4, .9);
  applyCam(ctx, cam, .25); drawHills(ctx, hz);
  applyCam(ctx, cam, .45); drawSea(ctx, hz, t, 2600, o.water || ['#b4ecef', '#62cbd8', '#2c9fb8']);
  if (o.reeds !== false) { drawReeds(ctx, 60, hz + 70, 5, 8, t, 200); drawReeds(ctx, 1030, hz + 90, 5, 9, t, 230); }
  applyCam(ctx, cam, 1);
}
function ripple(ctx, x, y, r, t, a = 1) {
  ctx.save(); ctx.globalAlpha = a;
  for (let i = 0; i < 2; i++) { const k = ((t * .6 + i * .5) % 1); ellipse(ctx, x, y, r * (.6 + k), r * (.6 + k) * .22); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(235,255,255,${.7 * (1 - k)})`; ctx.stroke(); }
  ctx.restore();
}
function drawBoardwalk(ctx, top, tint = 0) {
  const g = ctx.createLinearGradient(0, top, 0, top + 700); g.addColorStop(0, mix('#c98d52', '#1a0f12', tint)); g.addColorStop(1, mix('#e0a868', '#1a0f12', tint));
  ctx.fillStyle = g; ctx.fillRect(-800, top, 2700, 2000);
  for (let j = 0; j < 9; j++) { const y = top + Math.pow(j / 9, 1.6) * 900; line(ctx, -800, y, 1900, y, 4 + j * .6, mix('#8a5428', '#000', tint)); }
  ctx.fillStyle = 'rgba(60,30,10,.28)'; ctx.fillRect(-800, top, 2700, 16);
  line(ctx, -800, top, 1900, top, 8, INK);
}

// ---------- the flamingo rig ----------
const NECK = {
  up: { h: [.17, -1.08], c1: [.31, -.80], c2: [.01, -.97], rot: 0 },
  proud: { h: [.12, -1.12], c1: [.30, -.84], c2: [-.02, -1.0], rot: -.15 },
  look: { h: [.24, -1.0], c1: [.33, -.82], c2: [.10, -.94], rot: .35 },
  down: { h: [.42, -.47], c1: [.34, -1.0], c2: [.54, -.74], rot: 1.25 },
  feed: { h: [.33, -.52], c1: [.32, -1.02], c2: [.44, -.70], rot: 1.05 },
  tail: { h: [-.15, -.80], c1: [.34, -1.08], c2: [-.24, -1.05], rot: 2.7 },
  chest: { h: [.19, -.80], c1: [.36, -1.0], c2: [.33, -.86], rot: 1.5 },
  flag: { h: [.13, -1.16], c1: [.24, -.88], c2: [.06, -1.04], rot: -.1 },
};
function neckMix(a, b, k) { const L = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)]; return { h: L(a.h, b.h), c1: L(a.c1, b.c1), c2: L(a.c2, b.c2), rot: lerp(a.rot, b.rot, k) }; }
const NECK0 = [.12, -.69];
function flamingoHead(ctx, x, y, rot, col, f = {}, blush = 0) {
  ctx.save(); ctx.translate(x, y);
  ctx.save(); ctx.rotate(rot);
  const bill = () => { ctx.beginPath(); ctx.moveTo(.035, -.036); ctx.quadraticCurveTo(.105, -.05, .128, 0); ctx.quadraticCurveTo(.138, .05, .11, .088); ctx.quadraticCurveTo(.096, .042, .062, .03); ctx.quadraticCurveTo(.045, .026, .03, .03); ctx.closePath(); };
  bill(); ctx.fillStyle = '#f8e9d8'; ctx.fill();
  ctx.save(); bill(); ctx.clip(); ctx.fillStyle = '#241c23'; ctx.beginPath(); ctx.moveTo(.09, -.1); ctx.lineTo(.2, -.1); ctx.lineTo(.2, .2); ctx.lineTo(.07, .2); ctx.lineTo(.085, .03); ctx.closePath(); ctx.fill(); ctx.restore();
  bill(); fillStroke(ctx, null, .012);
  ctx.restore();
  circle(ctx, 0, 0, .058); fillStroke(ctx, col, .014);
  ctx.save(); circle(ctx, 0, 0, .058); ctx.clip(); ctx.fillStyle = 'rgba(80,10,40,.12)'; ctx.fillRect(-.06, .015, .12, .06); ctx.restore();
  if (blush > 0) { ellipse(ctx, .012, .022, .024, .013); ctx.fillStyle = `rgba(230,40,100,${.55 * blush})`; ctx.fill(); }
  // eye (stays upright)
  const ex = -.01, ey = -.014, kind = f.eyes || 'normal';
  ctx.lineWidth = .009; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  if (kind === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + .01, .02, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  else if (kind === 'closed') { line(ctx, ex - .02, ey + .004, ex + .02, ey + .004, .009); }
  else if (kind === 'x') { line(ctx, ex - .016, ey - .016, ex + .016, ey + .016, .009); line(ctx, ex + .016, ey - .016, ex - .016, ey + .016, .009); }
  else {
    const r = kind === 'wide' ? .033 : .027, blink = f.blink || 0;
    ctx.save(); ellipse(ctx, ex, ey, r, r * (1 - blink * .9)); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke(); ellipse(ctx, ex, ey, r, r * (1 - blink * .9)); ctx.clip();
    const lk = f.look || [0, 0]; const pr = kind === 'wide' ? r * .32 : r * .5;
    circle(ctx, ex + lk[0] * r * .45, ey + lk[1] * r * .45, pr); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, ex + lk[0] * r * .45 - pr * .35, ey + lk[1] * r * .45 - pr * .35, pr * .32); ctx.fillStyle = '#fff'; ctx.fill();
    if (kind === 'half') { ctx.fillStyle = col; ctx.fillRect(ex - r - .01, ey - r - .01, r * 2 + .02, r * 1.05); line(ctx, ex - r, ey + .002, ex + r, ey + .002, .009); }
    ctx.restore();
  }
  if (f.brow != null) { ctx.save(); ctx.translate(ex, ey - .042 - (f.browUp || 0) * .01); ctx.rotate(f.brow); line(ctx, -.02, 0, .02, 0, .009); ctx.restore(); }
  ctx.restore();
}
function drawFlamingo(ctx, o) {
  const s = o.s || 600, fl = o.flip || 1, col = o.col || PINK;
  const dark = hexMix(col, '#7a1840', .3), wingC = hexMix(col, '#c0305f', .35), legC = o.legCol || hexMix(col, '#e86a86', .55);
  ctx.save(); ctx.translate(o.x, o.y);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); ellipse(ctx, 0, 0, .15, .028); ctx.fillStyle = 'rgba(20,40,60,.2)'; ctx.fill(); ctx.restore(); }
  ctx.scale(s * fl, s); ctx.translate(0, o.bob || 0); ctx.rotate(o.lean || 0);
  // legs
  const leg = (pts) => { ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach(p => ctx.lineTo(...p)); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = .032; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = .017; ctx.strokeStyle = legC; ctx.stroke(); circle(ctx, pts[1][0], pts[1][1], .017); fillStroke(ctx, legC, .009); };
  const foot = (x, y) => { path(ctx, [[x - .012, y - .01], [x + .075, y - .004], [x + .06, y + .01], [x - .016, y + .01]]); fillStroke(ctx, legC, .009); };
  if (o.walk != null) {
    for (const [hx, ph] of [[-.03, 0], [.03, Math.PI]]) { const p = o.walk + ph; const fx = hx + Math.sin(p) * .13, lift = Math.max(0, Math.cos(p)) * .09; leg([[hx, -.55], [(hx + fx) / 2 - .035, -.29 - lift * .4], [fx, -lift]]); foot(fx, -lift); }
  } else if (o.oneLeg) {
    leg([[-.02, -.55], [-.1, -.4], [.05, -.47]]);
    leg([[.01, -.55], [-.005, -.28], [.0, 0]]); foot(0, 0);
  } else {
    leg([[-.04, -.55], [-.055, -.29], [-.05, 0]]); foot(-.05, 0);
    leg([[.03, -.55], [.02, -.29], [.04, 0]]); foot(.04, 0);
  }
  // tail
  path(ctx, [[-.19, -.665], [-.3, -.6], [-.28, -.575], [-.31, -.55], [-.18, -.585]]); fillStroke(ctx, dark, .012);
  // body
  const body = () => ellipse(ctx, -.03, -.64, .2, .118, -.14);
  body(); fillStroke(ctx, col, .014);
  ctx.save(); body(); ctx.clip();
  ctx.fillStyle = 'rgba(90,10,50,.13)'; ctx.fillRect(-.3, -.6, .6, .2);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ellipse(ctx, .02, -.715, .11, .025, -.14); ctx.fill();
  if (o.pattern > 0) { ctx.globalAlpha *= o.pattern; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) shrimpIcon(ctx, -.2 + i * .11 + (j % 2) * .05, -.72 + j * .07, .035, .4); ctx.globalAlpha = o.alpha != null ? o.alpha : 1; }
  if (o.feathers) o.feathers(ctx);
  ctx.restore();
  body(); fillStroke(ctx, null, .014);
  // wing + black flight feathers
  ctx.beginPath(); ctx.moveTo(.1, -.7); ctx.quadraticCurveTo(-.05, -.77, -.245, -.635); ctx.quadraticCurveTo(-.08, -.6, .1, -.7); fillStroke(ctx, wingC, .012);
  ctx.beginPath(); ctx.moveTo(-.15, -.648); ctx.quadraticCurveTo(-.22, -.66, -.27, -.618); ctx.quadraticCurveTo(-.2, -.61, -.15, -.62); fillStroke(ctx, '#2a2228', .01);
  // neck
  const N = o.neck || NECK.up;
  ctx.beginPath(); ctx.moveTo(...NECK0); ctx.bezierCurveTo(...N.c1, ...N.c2, ...N.h);
  ctx.lineCap = 'round'; ctx.lineWidth = .075; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = .049; ctx.strokeStyle = col; ctx.stroke();
  circle(ctx, NECK0[0] - .01, NECK0[1] + .02, .04); ctx.fillStyle = col; ctx.fill();
  if (o.neckGlow > 0) { ctx.save(); ctx.globalAlpha *= o.neckGlow; ctx.beginPath(); ctx.moveTo(...NECK0); ctx.bezierCurveTo(...N.c1, ...N.c2, ...N.h); ctx.lineWidth = .03; ctx.strokeStyle = '#ff3d83'; ctx.stroke(); ctx.restore(); }
  flamingoHead(ctx, N.h[0], N.h[1], N.rot + (o.headRot || 0), col, o.face || {}, o.blush || 0);
  if (o.bib > 0) {
    // a checked napkin tied round the neck
    const p = bez(NECK0, N.c1, N.c2, N.h, .62);
    ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(o.bib, o.bib);
    const nap = () => { ctx.beginPath(); ctx.moveTo(-.05, -.01); ctx.lineTo(.07, -.01); ctx.quadraticCurveTo(.09, .09, .02, .16); ctx.quadraticCurveTo(-.06, .09, -.05, -.01); ctx.closePath(); };
    nap(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.save(); nap(); ctx.clip(); ctx.fillStyle = 'rgba(224,57,47,.8)'; for (let i = -4; i < 6; i++) { ctx.fillRect(-.06 + i * .03, -.02, .015, .2); } ctx.fillStyle = 'rgba(224,57,47,.45)'; for (let j = 0; j < 7; j++) ctx.fillRect(-.06, -.01 + j * .03, .16, .015); ctx.restore();
    nap(); fillStroke(ctx, null, .01);
    ellipse(ctx, .0, -.015, .065, .018); fillStroke(ctx, '#ffffff', .009);
    circle(ctx, .075, -.02, .016); fillStroke(ctx, '#ffffff', .008);
    ctx.restore();
  }
  ctx.restore();
}
// world position of a point given in flamingo units
const fpt = (o, p) => [o.x + p[0] * (o.s || 600) * (o.flip || 1), o.y + p[1] * (o.s || 600)];

// ---------- chick, egg, nest ----------
function fluffBlob(ctx, cx, cy, r, n, col, seed = 1, lw = .026) {
  const R = rng(seed); const bl = [[cx, cy, r * .86]];
  for (let i = 0; i < n; i++) { const a = i / n * TAU; bl.push([cx + Math.cos(a) * r * .78, cy + Math.sin(a) * r * .78, r * (.3 + R() * .1)]); }
  ctx.beginPath(); bl.forEach(([x, y, rr]) => { ctx.moveTo(x + rr, y); ctx.arc(x, y, rr, 0, TAU); }); ctx.lineWidth = lw; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = col; ctx.fill();
}
function drawChick(ctx, o) {
  const s = o.s || 300, col = o.col || GREY;
  ctx.save(); ctx.translate(o.x, o.y); if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.shadow !== false) { ctx.save(); ctx.scale(s, s); ellipse(ctx, 0, 0, .17, .03); ctx.fillStyle = 'rgba(20,40,60,.2)'; ctx.fill(); ctx.restore(); }
  ctx.scale(s * (o.flip || 1), s * (o.squash || 1)); ctx.rotate(o.lean || 0);
  for (const dx of [-.06, .06]) { line(ctx, dx, -.14, dx, 0, .05, INK); line(ctx, dx, -.14, dx, -.005, .03, '#d8c3c3'); ellipse(ctx, dx + .03, 0, .05, .018); fillStroke(ctx, '#d8c3c3', .012); }
  fluffBlob(ctx, 0, -.27, .18, 12, col, 3);
  ctx.save(); ellipse(ctx, 0, -.27, .17, .17); ctx.clip(); ctx.fillStyle = 'rgba(60,40,60,.12)'; ctx.fillRect(.0, -.5, .3, .5); ctx.restore();
  // wing nub
  ctx.beginPath(); ctx.moveTo(-.1, -.3); ctx.quadraticCurveTo(-.2, -.22, -.08, -.18); fillStroke(ctx, hexMix(col, '#555060', .18), .014);
  fluffBlob(ctx, .06, -.49, .115, 9, col, 7, .022);
  // straight baby bill
  path(ctx, [[.15, -.5], [.25, -.49], [.24, -.455], [.15, -.46]]); fillStroke(ctx, '#5d5459', .012);
  const f = o.face || {}; const kind = f.eyes || 'normal';
  for (const ex of [.02, .11]) {
    if (kind === 'happy') { ctx.beginPath(); ctx.arc(ex, -.5, .025, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = .012; ctx.strokeStyle = INK; ctx.stroke(); continue; }
    const r = kind === 'wide' ? .042 : .034, blink = f.blink || 0;
    ctx.save(); ellipse(ctx, ex, -.51, r, r * (1 - blink * .9)); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = .011; ctx.strokeStyle = INK; ctx.stroke(); ellipse(ctx, ex, -.51, r, r * (1 - blink * .9)); ctx.clip();
    const lk = f.look || [.3, 0]; circle(ctx, ex + lk[0] * r * .4, -.51 + lk[1] * r * .4, r * .55); ctx.fillStyle = INK; ctx.fill();
    circle(ctx, ex + lk[0] * r * .4 - r * .2, -.51 + lk[1] * r * .4 - r * .22, r * .2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  }
  if (f.mouth === 'open') { ellipse(ctx, .2, -.46, .03, .02); ctx.fillStyle = '#7a2630'; ctx.fill(); }
  ctx.restore();
}
function drawEgg(ctx, x, y, s, crack = 0, pop = 0, wob = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(wob); ctx.scale(s, s);
  const eggP = () => ellipse(ctx, 0, -130, 100, 130);
  // bottom shell
  ctx.save(); ctx.beginPath(); ctx.rect(-200, -125, 400, 300); ctx.clip(); eggP(); fillStroke(ctx, '#fbf6ec', 7); ctx.restore();
  // top shell, flies off with pop
  ctx.save(); ctx.translate(pop * 140, -pop * 420); ctx.rotate(pop * 1.4);
  ctx.save(); ctx.beginPath(); ctx.rect(-200, -400, 400, 275); ctx.clip(); eggP(); fillStroke(ctx, '#fbf6ec', 7); ctx.restore();
  ctx.restore();
  if (!pop) { ctx.save(); eggP(); ctx.clip(); ctx.fillStyle = 'rgba(120,90,80,.12)'; ctx.fillRect(25, -280, 120, 300); ctx.fillStyle = 'rgba(255,255,255,.6)'; ellipse(ctx, -40, -190, 22, 40, -.3); ctx.fill(); ctx.restore(); }
  if (crack > 0) {
    const pts = [[-100, -125], [-70, -105], [-45, -140], [-15, -110], [15, -145], [45, -112], [72, -138], [100, -125]];
    const n = Math.max(2, Math.round(pts.length * crack));
    ctx.beginPath(); ctx.moveTo(...pts[0]); for (let i = 1; i < n; i++) ctx.lineTo(...pts[i]); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  }
  ctx.restore();
}
function drawNest(ctx, x, y, w, h) {
  const shape = () => { ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * .38, y - h * .7, x - w * .3, y - h); ctx.quadraticCurveTo(x, y - h * 1.12, x + w * .3, y - h); ctx.quadraticCurveTo(x + w * .38, y - h * .7, x + w / 2, y); ctx.closePath(); };
  shape(); fillStroke(ctx, '#b07f52', 6);
  ctx.save(); shape(); ctx.clip();
  for (let i = 1; i < 6; i++) { const yy = y - h * i / 6; ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.quadraticCurveTo(x, yy + 14, x + w, yy - 4); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(110,70,40,.35)'; ctx.stroke(); }
  ctx.fillStyle = 'rgba(70,40,20,.22)'; ctx.fillRect(x + w * .12, y - h * 1.2, w, h * 1.3);
  ctx.restore();
  ellipse(ctx, x, y - h - 2, w * .3, h * .1); fillStroke(ctx, '#8d6240', 5);
}

// ---------- food, pigment and props ----------
function shrimpIcon(ctx, x, y, r, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x, y, r, Math.PI * .1, Math.PI * 1.35); ctx.lineWidth = r * .7; ctx.strokeStyle = '#c42a5e'; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }
function drawShrimp(ctx, x, y, s, rot = 0, col = '#ff8f86') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const segs = []; for (let i = 0; i < 7; i++) { const a = -2.6 + i * .5; segs.push([Math.cos(a) * .5, Math.sin(a) * .5, .24 - i * .022]); }
  // antennae + legs
  ctx.lineWidth = .04; ctx.strokeStyle = INK; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(segs[0][0], segs[0][1]); ctx.quadraticCurveTo(-.9, -.9, -1.0, -.2); ctx.moveTo(segs[0][0], segs[0][1]); ctx.quadraticCurveTo(-.7, -1.0, -.95, -.6); ctx.stroke();
  for (let i = 1; i < 5; i++) { const [sx, sy] = segs[i]; line(ctx, sx * .8, sy * .8 + .05, sx * .55, sy * .55 + .2, .04); }
  ctx.beginPath(); segs.forEach(([sx, sy, r]) => { ctx.moveTo(sx + r, sy); ctx.arc(sx, sy, r, 0, TAU); }); ctx.lineWidth = .07; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); segs.forEach(([sx, sy, r]) => { ctx.moveTo(sx + r * .5, sy - r * .3); ctx.arc(sx, sy - r * .3, r * .45, 0, TAU); }); ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fill();
  const [tx, ty] = segs[6]; path(ctx, [[tx, ty], [tx + .32, ty + .02], [tx + .26, ty + .22]]); fillStroke(ctx, col, .05);
  circle(ctx, segs[0][0] - .08, segs[0][1] - .06, .07); ctx.fillStyle = INK; ctx.fill(); circle(ctx, segs[0][0] - .1, segs[0][1] - .08, .025); ctx.fillStyle = '#fff'; ctx.fill();
  ctx.restore();
}
function drawAlgae(ctx, x, y, r, seed = 1, t = 0) {
  const R = rng(seed);
  for (let i = 0; i < 6; i++) { const a = R() * TAU, d = r * R() * .7; const px = x + Math.cos(a + t) * d, py = y + Math.sin(a + t) * d; circle(ctx, px, py, r * (.22 + R() * .15)); fillStroke(ctx, i % 3 ? '#79c24f' : '#a7d64a', r * .06, '#2f6b2a'); circle(ctx, px + r * .05, py - r * .04, r * .06); ctx.fillStyle = '#ff9a2a'; ctx.fill(); }
}
function drawCarrot(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (const [a, l] of [[-.5, .4], [0, .5], [.5, .4]]) { ctx.save(); ctx.translate(0, -.5); ctx.rotate(a); ellipse(ctx, 0, -l / 2, .07, l / 2); fillStroke(ctx, '#4fae5c', .03); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-.14, -.5); ctx.quadraticCurveTo(-.12, .1, 0, .55); ctx.quadraticCurveTo(.12, .1, .14, -.5); ctx.quadraticCurveTo(0, -.57, -.14, -.5); fillStroke(ctx, '#ff8a1f', .035);
  for (let i = 0; i < 4; i++) { const yy = -.35 + i * .2; line(ctx, -.09 + i * .02, yy, -.02 + i * .015, yy + .02, .025); }
  ctx.fillStyle = 'rgba(160,60,0,.18)'; ctx.beginPath(); ctx.moveTo(.02, -.52); ctx.quadraticCurveTo(.12, .1, 0, .55); ctx.quadraticCurveTo(.08, .1, .14, -.5); ctx.fill();
  ctx.restore();
}
function drawPigment(ctx, x, y, r, col = '#ff8a1f', glow = 0, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, 0, r * .2, 0, 0, r * 2.4); g.addColorStop(0, `rgba(255,170,60,${.6 * glow})`); g.addColorStop(1, 'rgba(255,140,40,0)'); ctx.fillStyle = g; ctx.fillRect(-r * 3, -r * 3, r * 6, r * 6); ctx.restore(); }
  const hex = []; for (let i = 0; i < 6; i++) hex.push([Math.cos(i * TAU / 6) * r, Math.sin(i * TAU / 6) * r]);
  path(ctx, hex); fillStroke(ctx, col, r * .16);
  circle(ctx, 0, 0, r * .38); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
  ctx.restore();
}
function drawHeart(ctx, x, y, r, col = '#ff4d7e', a = 1, rot = 0) {
  if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(0, r * .35); ctx.bezierCurveTo(-r * 1.2, -r * .4, -r * .5, -r * 1.2, 0, -r * .45); ctx.bezierCurveTo(r * .5, -r * 1.2, r * 1.2, -r * .4, 0, r * .35); fillStroke(ctx, col, r * .14);
  ellipse(ctx, -r * .32, -r * .5, r * .14, r * .22, -.6); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill(); ctx.restore();
}
function drawCamera(ctx, x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -70, -45, 140, 90, 14); fillStroke(ctx, '#3b3f4a', 7); rrect(ctx, -40, -62, 50, 22, 6); fillStroke(ctx, '#3b3f4a', 6);
  circle(ctx, 8, 2, 34); fillStroke(ctx, '#20232a', 7); circle(ctx, 8, 2, 18); fillStroke(ctx, '#5a8fd8', 5); circle(ctx, 2, -5, 6); ctx.fillStyle = '#fff'; ctx.fill();
  rrect(ctx, 38, -36, 22, 14, 4); fillStroke(ctx, '#fff6c4', 4);
  ctx.restore();
}
function flash(ctx, a) { if (a <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(255,255,245,${clamp(a)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
function thought(ctx, x, y, w, h, tail, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a;
  const blobs = []; const n = 10; for (let i = 0; i < n; i++) { const an = i / n * TAU; blobs.push([x + Math.cos(an) * w * .5, y + Math.sin(an) * h * .5, Math.min(w, h) * .2]); }
  ctx.beginPath(); blobs.forEach(([bx, by, r]) => { ctx.moveTo(bx + r, by); ctx.arc(bx, by, r, 0, TAU); }); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
  ellipse(ctx, x, y, w * .5, h * .5); ctx.fill();
  for (const [tx, ty, r] of tail) { circle(ctx, tx, ty, r); fillStroke(ctx, '#ffffff', 8); }
  ctx.restore();
}
function drawCloche(ctx, x, y, s, lift = 0, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ellipse(ctx, 0, 0, 230, 34); fillStroke(ctx, '#c9cfd8', 7);
  ctx.save(); ctx.translate(-150 * tilt, -lift); ctx.rotate(-tilt * .5);
  ctx.beginPath(); ctx.moveTo(-200, -6); ctx.quadraticCurveTo(-200, -230, 0, -232); ctx.quadraticCurveTo(200, -230, 200, -6); ctx.closePath(); fillStroke(ctx, '#e3e8ef', 8);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(70,80,110,.2)'; ctx.fillRect(40, -260, 200, 270); ctx.fillStyle = 'rgba(255,255,255,.75)'; ellipse(ctx, -90, -150, 28, 70, .5); ctx.fill(); ctx.restore();
  circle(ctx, 0, -248, 26); fillStroke(ctx, '#c9cfd8', 7);
  rrect(ctx, -210, -16, 420, 22, 10); fillStroke(ctx, '#c9cfd8', 6);
  ctx.restore(); ctx.restore();
}
function drawTable(ctx, top, x0 = -200, x1 = 1280) {
  rrect(ctx, x0, top, x1 - x0, 900, 0); fillStroke(ctx, '#fbf3e6', 7);
  ctx.save(); rrect(ctx, x0, top, x1 - x0, 900, 0); ctx.clip();
  ctx.fillStyle = 'rgba(224,57,47,.85)'; for (let x = x0; x < x1; x += 120) ctx.fillRect(x, top, 60, 900); for (let y = top + 30; y < top + 900; y += 120) { ctx.fillStyle = 'rgba(224,57,47,.45)'; ctx.fillRect(x0, y, x1 - x0, 60); }
  ctx.fillStyle = 'rgba(60,10,20,.18)'; ctx.fillRect(x0, top, x1 - x0, 30); ctx.restore();
  line(ctx, x0, top, x1, top, 8, INK);
}
function drawLiver(ctx, x, y, s, col = '#a33d48', pulse = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + pulse * .12), s * (1 + pulse * .12));
  ctx.beginPath(); ctx.moveTo(-1, -.1); ctx.bezierCurveTo(-1.05, -.75, .2, -.8, 1, -.45); ctx.bezierCurveTo(1.25, -.2, .8, .5, .1, .45); ctx.bezierCurveTo(-.4, .45, -.3, .1, -.55, .3); ctx.bezierCurveTo(-.85, .45, -.98, .2, -1, -.1); fillStroke(ctx, col, .09);
  ellipse(ctx, -.25, -.35, .35, .1, -.2); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  ctx.restore();
}
function drawFence(ctx, y, t = 0) {
  for (let x = -100; x < 1200; x += 220) { rrect(ctx, x - 16, y - 330, 32, 360, 6); fillStroke(ctx, '#9a6232', 5); }
  rrect(ctx, -200, y - 300, 1500, 26, 8); fillStroke(ctx, '#b47a43', 5); rrect(ctx, -200, y - 120, 1500, 26, 8); fillStroke(ctx, '#b47a43', 5);
  ctx.strokeStyle = 'rgba(80,90,100,.45)'; ctx.lineWidth = 3;
  for (let x = -300; x < 1400; x += 44) { ctx.beginPath(); ctx.moveTo(x, y - 290); ctx.lineTo(x + 180, y - 110); ctx.moveTo(x + 180, y - 290); ctx.lineTo(x, y - 110); ctx.stroke(); }
}
function drawBucket(ctx, x, y, s, label, fill = '#a8743e', hl = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -200, 140, Math.PI, 0); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#9aa3ad'; ctx.stroke();
  // pellets heap
  ellipse(ctx, 0, -200, 128, 34); fillStroke(ctx, fill, 6);
  const R = rng(5); for (let i = 0; i < 16; i++) { circle(ctx, -100 + R() * 200, -215 + R() * 26, 11); fillStroke(ctx, hexMix(fill, '#ffffff', .2), 3); }
  if (hl > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(0, -210, 10, 0, -210, 260); g.addColorStop(0, `rgba(255,90,160,${.5 * hl})`); g.addColorStop(1, 'rgba(255,90,160,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -480, 600, 560); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-135, -200); ctx.lineTo(135, -200); ctx.lineTo(110, 0); ctx.lineTo(-110, 0); ctx.closePath(); fillStroke(ctx, '#aab4bf', 7);
  ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(40,50,70,.2)'; ctx.fillRect(40, -220, 120, 240); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-100, -200, 22, 200); ctx.restore();
  for (const yy of [-170, -30]) line(ctx, -130 + (yy + 200) * .1, yy, 130 - (yy + 200) * .1, yy, 6, '#7d8792');
  if (label) { rrect(ctx, -82, -130, 164, 68, 10); fillStroke(ctx, '#fff8ea', 5); text(ctx, label, 0, -95, 40, '#4a2614', null, 0, 'Poppins', 700); }
  ctx.restore();
}
function drawBottle(ctx, x, y, s, rot = 0, level = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const shape = () => { ctx.beginPath(); ctx.moveTo(-26, -200); ctx.lineTo(26, -200); ctx.lineTo(26, -140); ctx.quadraticCurveTo(70, -120, 70, -70); ctx.lineTo(70, 80); ctx.quadraticCurveTo(70, 100, 50, 100); ctx.lineTo(-50, 100); ctx.quadraticCurveTo(-70, 100, -70, 80); ctx.lineTo(-70, -70); ctx.quadraticCurveTo(-70, -120, -26, -140); ctx.closePath(); };
  shape(); ctx.fillStyle = 'rgba(230,245,255,.9)'; ctx.fill();
  ctx.save(); shape(); ctx.clip(); ctx.fillStyle = '#ff4d8d'; ctx.fillRect(-80, 100 - 190 * level, 160, 200); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(-55, -100, 16, 180); ctx.restore();
  shape(); fillStroke(ctx, null, 7);
  rrect(ctx, -32, -228, 64, 34, 8); fillStroke(ctx, '#3b3236', 6);
  rrect(ctx, -60, -40, 120, 80, 10); fillStroke(ctx, '#fff8ea', 5); text(ctx, 'PINK', 0, 0, 36, '#d42a6a', null, 0, 'Poppins', 700);
  ctx.restore();
}
function drawCalendar(ctx, x, y, s, label, sub, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rrect(ctx, -150, -170, 300, 340, 22); fillStroke(ctx, '#fffaf0', 9);
  ctx.save(); rrect(ctx, -150, -170, 300, 340, 22); ctx.clip(); ctx.fillStyle = '#e0392f'; ctx.fillRect(-160, -180, 320, 110); ctx.restore();
  rrect(ctx, -150, -170, 300, 340, 22); fillStroke(ctx, null, 9);
  for (const rx of [-80, 80]) { rrect(ctx, rx - 12, -200, 24, 60, 10); fillStroke(ctx, '#9aa3ad', 6); }
  text(ctx, sub, 0, -118, 44, '#ffffff', null, 0, 'Poppins', 700);
  text(ctx, label, 0, 40, 150, INK, null, 0, 'Poppins', 700);
  ctx.restore();
}
function drawMirror(ctx, x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rrect(ctx, -30, 330, 60, 260, 10); fillStroke(ctx, '#c79a3a', 7); ellipse(ctx, 0, 590, 150, 30); fillStroke(ctx, '#c79a3a', 7);
  ellipse(ctx, 0, 0, 240, 340); fillStroke(ctx, '#e8c04a', 10);
  ellipse(ctx, 0, 0, 205, 305); const g = ctx.createLinearGradient(-200, -300, 200, 300); g.addColorStop(0, '#d9f3ff'); g.addColorStop(1, '#9fd2ee'); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ellipse(ctx, 0, 0, 205, 305); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(-160, -60); ctx.lineTo(-60, -260); ctx.lineTo(-20, -260); ctx.lineTo(-120, -60); ctx.fill(); ctx.restore();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * .55; const bx = Math.cos(a) * 262, by = Math.sin(a) * 370; if (by > 250) continue; circle(ctx, bx, by, 24); const on = .7 + .3 * Math.sin(t * 6 + i); fillStroke(ctx, `rgba(255,${Math.round(230 + 25 * on)},${Math.round(150 + 60 * on)},1)`, 5); }
  ctx.restore();
}
function drawGland(ctx, x, y, r, glow = 0) {
  if (glow > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 2, x, y, r * 4); g.addColorStop(0, `rgba(255,80,150,${.8 * glow})`); g.addColorStop(1, 'rgba(255,80,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); ctx.restore(); }
  circle(ctx, x, y, r); fillStroke(ctx, '#ffb36b', r * .28);
}
function drawBattery(ctx, x, y, w, h, level, label, blink = 0) {
  rrect(ctx, x - w / 2, y - h / 2, w, h, 20); fillStroke(ctx, '#ffffff', 10);
  rrect(ctx, x + w / 2 + 4, y - h * .2, 24, h * .4, 6); fillStroke(ctx, INK, 0); ctx.fillStyle = INK; ctx.fill();
  const lv = clamp(level); const col = lv > .3 ? '#ff4d8d' : (blink ? '#ff3b30' : '#ffb3c8');
  if (lv > 0) { rrect(ctx, x - w / 2 + 16, y - h / 2 + 16, (w - 32) * lv, h - 32, 10); ctx.fillStyle = col; ctx.fill(); }
  if (label) text(ctx, label, x, y - h / 2 - 56, 70, '#ffffff', INK, 14, 'Poppins', 700);
}
function fallingFeather(ctx, x, y, s, rot, col) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(28, -10, 0, 60); ctx.quadraticCurveTo(-28, -10, 0, -60); fillStroke(ctx, col, 5); line(ctx, 0, -50, 0, 75, 4);
  ctx.restore();
}
