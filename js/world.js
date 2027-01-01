// Builds Maple Bay: streets, buildings, homes, park, beach, sky and sea.
const R = rng(77);
const outdoors = new THREE.Group(); scene.add(outdoors);
const WORLD = { places: {}, homes: {}, towers: [], spots: [], lamps: [], parking: [], solids: new Map(), benches: [], litter: [], doors: [], details: [] };
const CELL = 12, key = (a, b) => a * 4096 + b;
function addSolid(s) { if (s.cx == null) Object.assign(s, { cx: (s.x0 + s.x1) / 2, cz: (s.z0 + s.z1) / 2, hw: (s.x1 - s.x0) / 2, hd: (s.z1 - s.z0) / 2, c: 1, s: 0 }); for (let i = Math.floor(s.x0 / CELL); i <= Math.floor(s.x1 / CELL); i++) for (let j = Math.floor(s.z0 / CELL); j <= Math.floor(s.z1 / CELL); j++) { const k = key(i, j); let a = WORLD.solids.get(k); if (!a) WORLD.solids.set(k, a = []); a.push(s); } return s; }
// A box that blocks the way. It can stand at any angle: c and s turn world directions into the box's own
function solid(B, x, z, w, d, h, y = 0) {
  const p = B.at(x, z), t = B.t, q = Math.abs(t.c) < 1e-4, flat = q || Math.abs(t.s) < 1e-4, c = flat ? 1 : t.c, s = flat ? 0 : t.s, hw = (q ? d : w) / 2, hd = (q ? w : d) / 2, ex = Math.abs(c) * hw + Math.abs(s) * hd, ez = Math.abs(s) * hw + Math.abs(c) * hd;
  return addSolid({ x0: p[0] - ex, x1: p[0] + ex, z0: p[1] - ez, z1: p[1] + ez, y0: y, y1: y + h, cx: p[0], cz: p[1], hw, hd, c, s });
}
const wide = s => Math.max(s.hw, s.hd) > .6, inBox = (o, x, z, m) => { const dx = x - o.cx, dz = z - o.cz; return Math.abs(dx * o.c - dz * o.s) < o.hw + m && Math.abs(dx * o.s + dz * o.c) < o.hd + m; };
function solidsNear(x, z) { return WORLD.solids.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) || []; }
// Push a circle out of walls. Returns true when something was hit.
// Push a circle out of walls. Returns true when something was hit.
function collide(p, r, h = 1.6, step = .45, skip) {
  let hit = keepDry(p, r); const seen = new Set();
  for (const ox of [-r, r]) for (const oz of [-r, r]) for (const s of solidsNear(p.x + ox, p.z + oz)) {
    if (seen.has(s)) continue; seen.add(s); if (s.off || p.y + step >= s.y1 || p.y + h <= s.y0 || (skip && skip(s))) continue;
    const dx = p.x - s.cx, dz = p.z - s.cz; let a = dx * s.c - dz * s.s, b = dx * s.s + dz * s.c; const ca = clamp(a, -s.hw, s.hw), cb = clamp(b, -s.hd, s.hd), da = a - ca, db = b - cb, d = Math.hypot(da, db);
    if (d >= r) continue; hit = true;
    if (d > 1e-5) { a = ca + da / d * r; b = cb + db / d * r; } else if (s.hw - Math.abs(a) < s.hd - Math.abs(b)) a = (Math.sign(a) || 1) * (s.hw + r); else b = (Math.sign(b) || 1) * (s.hd + r);
    p.x = s.cx + a * s.c + b * s.s; p.z = s.cz - a * s.s + b * s.c;
  } return hit;
}
function groundAt(x, z, y = 0) { let g = baseGround(x, z); for (const s of solidsNear(x, z)) if (!s.off && s.y1 > g && s.y1 <= y + .5 && inBox(s, x, z, .15)) g = s.y1; return g; }

const WALLS = ['#f4b183', '#8fc7d9', '#f2d48f', '#b7a5dd', '#9fcf9b', '#ee9a9a', '#f3e3c6', '#84add9', '#e8b7cf', '#c9795f'], ACC = ['#4d5b8a', '#8c4b4b', '#3f7a70', '#704a80', '#5b5145', '#2f5f8f'];
const LEAF = ['#5cb84a', '#74c44d', '#479f52', '#93cf4f'], BLOOM = ['#ff9ac0', '#ffd34d', '#ff7a6b', '#ffffff', '#b58cff'];

// ---------- Props ----------
function tree(B, x, z, s = 1, kind = 0) {
  const far = B.far; const g = kind === 2 ? pick(['#ffb0cf', '#ff9dbf', '#ffc6dc'], R) : pick(LEAF, R), g2 = shade(g, .06);
  B.cyl(x, 0, z, .24 * s, .15 * s, 2.3 * s, '#8a5a3c', { seg: 8 });
  if (kind === 1) { for (let i = 0; i < 3; i++) B.add(G.cyl(1.5 - i * .35, .12, 1.9, 10), shade('#3d9258', i * .03), { x, y: (2.2 + i * 1.15) * s, z, s: [s, s, s], leaf: 1, sway: .04 }); }
  else { const o = { leaf: 1, sway: .06, d: far ? 0 : 1 }; B.ball(x, 3.3 * s, z, 1.55 * s, 1.35 * s, 1.55 * s, g, o); B.ball(x + .95 * s, 2.9 * s, z + .35 * s, .95 * s, .85 * s, .95 * s, g, { ...o, d: 0 }); B.ball(x - .85 * s, 3.05 * s, z - .4 * s, 1.0 * s, .9 * s, 1.0 * s, g2, { ...o, d: 0 }); B.ball(x + .1 * s, 4.3 * s, z - .1 * s, .95 * s, .8 * s, .95 * s, g2, o); }
  solid(B, x, z, .5, .5, 2.5);
}
function palm(B, x, z, y0) { let X = x, Y = y0; for (let i = 0; i < 6; i++) { B.cyl(X, Y, z, .2 - i * .012, .17 - i * .012, 1, '#b98a5a', { seg: 8 }); X += .05 * i; Y += .92; } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; B.ball(X + Math.cos(a) * 1.3, Y - .15, z + Math.sin(a) * 1.3, 1.55, .1, .38, '#4fae55', { ry: -a, rz: -.32, sway: .05, d: 1 }); } B.ball(X, Y - .25, z, .28, .28, .28, '#8a5a3c', { d: 1 }); solid(B, x, z, .5, .5, 5); }
function bush(B, x, z, s = 1) { B = B.D || B; const g = pick(LEAF, R); B.ball(x, .35 * s, z, .7 * s, .55 * s, .6 * s, g, { d: 1, leaf: 1, sway: .02 }); B.ball(x + .5 * s, .28 * s, z + .1, .5 * s, .42 * s, .5 * s, shade(g, .05), { d: 1, leaf: 1, sway: .02 }); }
function flowers(B, x, z, n = 6, r = .8) { B = B.D || B; for (let i = 0; i < n; i++) { const a = R() * TAU, q = R() * r, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; B.cyl(X, 0, Z, .02, .02, .32, '#4a9a4d', { seg: 4 }); B.ball(X, .36, Z, .11, .09, .11, pick(BLOOM, R), { d: 0, sway: .03 }); } }
function grass(B, x, z, w, d, n) { B = B.D || B; for (let i = 0; i < n; i++) { const X = x + (R() - .5) * w, Z = z + (R() - .5) * d; for (let k = 0; k < 3; k++) B.add(G.cyl(.06, .005, .3 + R() * .2, 4), k ? '#79cf52' : '#9be063', { x: X + (k - 1) * .1, y: .17, z: Z, rz: (k - 1) * -.35, sway: .05 }); } }
function lamp(B, x, z, r) {
  B.push(x, z, r); B.cyl(0, 0, 0, .16, .12, .5, '#46506e', { seg: 8 }); B.cyl(0, .5, 0, .07, .06, 4.3, '#55608a', { seg: 8 }); B.box(0, 4.7, .48, .09, .09, 1, '#55608a');
  B.ball(0, 4.55, .95, .28, .2, .28, '#fff1c4', { glow: 2.4, d: 0 }); B.ball(0, 4.72, .95, .33, .14, .33, '#46506e', { d: 0 }); WORLD.lamps.push(B.at(0, 1.2)); solid(B, 0, 0, .3, .3, 4); B.pop();
}
function bench(B, x, z, r, y = 0) { B = B.D || B; B.push(x, z, r); for (let i = 0; i < 3; i++) B.rbox(0, y + .44, -.16 + i * .17, 1.9, .07, .14, .03, '#d9995a', { n: 1 }); for (let i = 0; i < 2; i++) B.rbox(0, y + .66 + i * .2, -.3, 1.9, .15, .07, .03, '#d9995a', { n: 1 }); for (const s of [-.75, .75]) B.box(s, y, 0, .09, .45, .5, '#46506e'); const c = B.at(0, .12); WORLD.benches.push({ x: c[0], z: c[1], y, r: B.t.r, used: null }); solid(B, 0, -.05, 1.9, .5, .48, y); B.pop(); }
function hydrant(B, x, z) { B = B.D || B; B.cyl(x, 0, z, .17, .15, .55, '#ff5a4f', { seg: 10 }); B.ball(x, .58, z, .18, .15, .18, '#ff5a4f', { d: 1 }); B.ball(x, .36, z, .27, .08, .08, '#ffc94a', { d: 1 }); solid(B, x, z, .4, .4, .7); }
function bin(B, x, z) { B = B.D || B; B.cyl(x, 0, z, .26, .31, .8, '#3f8f6a', { seg: 12 }); B.cyl(x, .8, z, .34, .3, .1, '#2f6f52', { seg: 12 }); solid(B, x, z, .5, .5, .9); }
function planter(B, x, z, w = 1.4) { B = B.D || B; B.rbox(x, 0, z, w, .5, .7, .12, '#c9795f', { n: 1 }); for (let i = 0; i < 3; i++) B.ball(x + (i - 1) * w * .3, .6, z, .3, .28, .3, pick(LEAF, R), { d: 1, sway: .02 }); for (let i = 0; i < 4; i++) B.ball(x + (R() - .5) * w * .8, .82, z + (R() - .5) * .3, .09, .08, .09, pick(BLOOM, R), { d: 0 }); solid(B, x, z, w, .7, .6); }

// ---------- Windows ----------
function win(B, x, y, w, h, frame, lit, big) {
  B.box(x, y - .1, .05, w + .26, h + .22, .1, frame, { skip: '35' }); B.panel(x, y, .13, w, h, '#4f8fc4', { top: '#a8dcf4', glow: lit ? 1.45 + R() * .5 : 0 });
  if (big) { B.panel(x - w * .18, y + .05, .16, w * .14, h - .1, '#d3f2fc', { skew: w * .16 }); B.panel(x + w * .06, y + .05, .16, w * .05, h - .1, '#d3f2fc', { skew: w * .16 }); } else B.box(x, y - .2, .14, w + .4, .12, .26, frame, { skip: '5' });
}
function face(B, L, y0, fl, fh, acc, style, from = 0) {
  if (style === 1) { for (let f = from; f < fl; f++) win(B, 0, y0 + f * fh + .8, L - 2.4, fh - 1.5, '#f3f6ff', R() < .5, true); return; } // ribbon glass
  const n = Math.max(1, Math.floor((L - 2) / 3.1)), g = (L - 1.6) / n;
  for (let f = from; f < fl; f++) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * g; win(B, x, y0 + f * fh + .85, 1.35, 1.75, '#fff8ea', R() < .42);
    if (style === 2 && (i + f) % 3 === 0) { B.rbox(x, y0 + f * fh + .45, .5, 1.9, .14, 1, .06, acc, { n: 1 }); for (let k = -3; k <= 3; k++) B.box(x + k * .28, y0 + f * fh + .55, .95, .05, .6, .05, acc); B.box(x, y0 + f * fh + 1.12, .95, 1.8, .07, .09, acc); }
    else if (style === 0 && R() < .22) { B.rbox(x, y0 + f * fh + .5, .3, 1.5, .26, .36, .06, '#b5654a', { n: 1 }); for (let k = 0; k < 3; k++) B.ball(x + (k - 1) * .42, y0 + f * fh + .82, .32, .22, .18, .18, k % 2 ? pick(BLOOM, R) : '#5cb84a', { d: 0 }); }
  }
}
function door(B, x, z, col, w = 1.5, h = 2.5) { { const a = B.at(x, z); WORLD.doors.push({ x: a[0], z: a[1], r: B.t.r, w, h, col }); } B.box(x, 0, z + .03, w + .4, h + .25, .16, '#fff8ea', { skip: '35' }); B.rbox(x, 0, z + .08, w, h, .14, .06, col, { n: 1 }); B.panel(x, h * .42, z + .17, w * .6, h * .42, '#8fd0ee', { top: '#d3f2fc', glow: 1.6 }); B.ball(x + w * .36, h * .36, z + .2, .07, .07, .07, '#ffd34d', { d: 0 }); }
function awning(B, x, y, z, w, col) { solid(B, x, z + .8, w, 1.7, .9, y - .5); const n = Math.max(3, Math.round(w / .75)), s = w / n; for (let i = 0; i < n; i++) { const X = x - w / 2 + s * (i + .5), c = i % 2 ? '#fffaf0' : col; B.add(G.rbox(s, .1, 1.7, .04, 1), c, { x: X, y, z: z + .78, rx: .38 }); B.add(G.cyl(s / 2, s / 2, .08, 10), c, { x: X, y: y - .34, z: z + 1.56, rx: Math.PI / 2 }); } }
function sign(B, text, x, y, z, w, h, bg, fg, icon) { B.rbox(x, y - h / 2 - .12, z - .12, w + .3, h + .24, .22, .1, shade(bg, -.12), { n: 1 }); const m = signMesh(text, bg, fg, w, h, icon), p = B.at(x, z + .03); m.position.set(p[0], B.t.y + y, p[1]); m.rotation.y = B.t.r; outdoors.add(m); }

function roofProp(B, kind, y, z) {
  const b = (...a) => B.ball(...a), o = { d: 2 };
  B.push(0, z, 0, y); B.cyl(0, 0, 0, 1.1, 1.1, .3, '#55608a');
  if (kind === 'cafe') { B.cyl(0, .3, 0, 1.0, 1.5, 2, '#fffaf0', { seg: 20 }); B.cyl(0, 2.25, 0, 1.3, 1.3, .1, '#6b3f2a', { seg: 20 }); B.add(new THREE.TorusGeometry(.6, .16, 8, 16), '#fffaf0', { x: 1.6, y: 1.4 }); b(0, 3, 0, .3, .5, .2, '#ffffff'); b(.35, 3.7, 0, .22, .4, .18, '#ffffff'); }
  else if (kind === 'burger') { b(0, .9, 0, 1.9, .55, 1.9, '#e0954a'); B.cyl(0, 1, 0, 2, 2, .45, '#7a4030', { seg: 20 }); B.cyl(0, 1.45, 0, 2.15, 2.05, .2, '#ffcf3f', { seg: 8 }); B.cyl(0, 1.62, 0, 2.15, 2.1, .22, '#6cc24a', { seg: 14 }); b(0, 1.85, 0, 1.95, 1.25, 1.95, '#eea65a'); for (let i = 0; i < 12; i++) { const a = i * 2.4, q = .4 + i * .1; b(Math.cos(a) * q, 1.85 + 1.25 * Math.sqrt(1 - q * q / 3.8), Math.sin(a) * q, .11, .07, .11, '#fff3cf', { d: 0 }); } }
  else if (kind === 'pizza') { B.add(G.cyl(2.2, 2.2, .4, 3), '#ffcf4f', { x: 0, y: 2, z: 0, rx: Math.PI / 2 }); B.rbox(0, 2.9, 0, 4.1, .6, .75, .28, '#d98a42'); b(-.7, 2.35, .22, .36, .36, .14, '#d8432f'); b(.7, 2.2, .22, .36, .36, .14, '#d8432f'); b(0, 1.4, .22, .36, .36, .14, '#d8432f'); }
  else if (kind === 'jewelry') { B.add(G.cyl(.05, 1.6, 1.6, 8), '#7fe3f7', { y: 1.2, glow: .3 }); B.add(G.cyl(1.6, 1, .7, 8), '#c4f6ff', { y: 2.35, glow: .3 }); }
  else if (kind === 'gym') { B.add(G.cap(.18, 3.4), '#c9d0e4', { y: 1.5, rz: Math.PI / 2 }); for (const s of [-1, 1]) { B.add(G.cyl(1.1, 1.1, .4, 20), '#3b3f58', { x: s * 1.5, y: 1.5, rz: Math.PI / 2 }); B.add(G.cyl(.8, .8, .4, 20), '#ff5a5f', { x: s * 2, y: 1.5, rz: Math.PI / 2 }); } }
  else if (kind === 'grocery') { b(0, 1.5, 0, 1.4, 1.3, 1.4, '#ef4b4b'); B.cyl(0, 2.6, 0, .09, .07, .7, '#7a4a32'); b(.45, 3, 0, .5, .12, .25, '#5cb84a', { rz: .4 }); }
  else if (kind === 'florist') { B.cyl(0, 0, 0, .12, .12, 2, '#4a9a4d'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b(Math.cos(a) * .85, 2.5 + Math.sin(a) * .85, 0, .62, .62, .25, '#ff7fb0'); } b(0, 2.5, .15, .55, .55, .3, '#ffd34d'); }
  else if (kind === 'books') { for (const s of [-1, 1]) { B.add(G.rbox(2, .3, 2.4, .1, 1), '#3c5c46', { x: s * .95, y: .9, rz: s * .25 }); B.add(G.rbox(1.8, .35, 2.2, .1, 1), '#fff8ea', { x: s * .9, y: 1.15, rz: s * .25 }); } }
  else if (kind === 'clothes') { B.rbox(0, .5, 0, 1.9, 2.2, .7, .3, '#ffffff'); for (const s of [-1, 1]) B.add(G.rbox(1.3, .8, .7, .25), '#ffffff', { x: s * 1.2, y: 2.2, rz: s * -.5 }); b(0, 1.7, .34, .4, .4, .1, '#ff6fa0'); }
  else if (kind === 'furniture') { B.rbox(0, .4, 0, 3.4, .7, 1.4, .25, '#3fa79a'); B.rbox(0, .9, -.55, 3.4, 1.5, .55, .25, '#3fa79a'); for (const s of [-1, 1]) B.rbox(s * 1.6, .4, 0, .55, 1.25, 1.5, .25, '#37968a'); }
  else if (kind === 'mechanic') { B.cyl(0, 0, 0, .14, .14, 1.6, '#55608a'); const s = .75; B.add(G.rbox(.55, 3.6, .3, .1, 1), '#c9d0e4', { y: 3, rz: -s }); for (const k of [-1, 1]) { const x = Math.sin(s) * 1.9 * k, y = 3 + Math.cos(s) * 1.9 * k; B.add(new THREE.TorusGeometry(.55, .24, 8, 20, k > 0 ? 4.6 : TAU), '#dfe4f0', { x, y, rz: k > 0 ? 1.55 : 0 }); } B.add(new THREE.TorusGeometry(.95, .22, 8, 22), '#ffb02f', { y: 3, z: -.3 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; B.add(G.rbox(.36, .36, .3, .06, 1), '#ffb02f', { x: Math.cos(a) * 1.22, y: 3 + Math.sin(a) * 1.22, z: -.3, rz: a }); } }
  else if (kind === 'guns') { B.cyl(0, 0, 0, .14, .14, 1.4, '#55608a'); [2, 1.5, 1, .5].forEach((r, i) => B.add(G.cyl(r, r, .3 + i * .1, 28), i % 2 ? '#ffffff' : '#e5453a', { y: 2.9, rx: Math.PI / 2 })); B.add(G.cap(.05, 1.6), '#8a5a3c', { x: .5, y: 3.3, z: 1, rx: 1.9, ry: .5 }); b(.05, 2.95, .32, .14, .14, .14, '#ffc94a', { d: 1 }); }
  else if (kind === 'tech') { B.cyl(0, 0, 0, .12, .06, 5, '#dfe6f7'); b(0, 5, 0, .22, .22, .22, '#ff5a5f', { glow: 1, d: 1 }); B.add(G.cyl(.15, 1.3, .5, 16), '#ffffff', { x: 1.8, y: 1.3, rx: .9 }); }
  else if (kind === 'news') { b(0, 2, 0, 1.6, 1.6, 1.6, '#4aa3e0'); b(.5, 2.4, .9, .8, .6, .7, '#6cc24a'); b(-.8, 1.5, .8, .6, .7, .6, '#6cc24a'); }
  else if (kind === 'realty') { B.rbox(0, .3, 0, 2, 1.5, 1.6, .1, '#fff8ea'); B.add(G.cyl(1.7, .05, 1.2, 4), '#e25555', { y: 2.35, ry: Math.PI / 4 }); }
  B.pop();
}
function gable(B, x, y, z, w, d, h, col, wall) { // ridge along x, soft eaves
  const L = Math.hypot(d / 2 + .6, h), a = Math.atan2(h, d / 2 + .6); for (const s of [-1, 1]) B.add(G.rbox(w + 1.2, .34, L + .3, .15, 1), col, { x, y: y + h / 2 + .05, z: z + s * (d / 4 + .28), rx: s * a });
  B.add(G.cap(.2, w + .9), shade(col, .07), { x, y: y + h + .2, z, rz: Math.PI / 2 }); const c = lin(wall); for (const s of [-1, 1]) { const X = x + s * w / 2, v = [B.vert(X, y, z + d / 2, s, 0, 0, c), B.vert(X, y, z - d / 2, s, 0, 0, c), B.vert(X, y + h - .1, z, s, 0, 0, c)]; s > 0 ? B.i.push(...v) : B.i.push(v[0], v[2], v[1]); }
}
function yard(B, fz, gate, w = 23, small = true) {
  for (let q = fz + 2.8; q < gate; q += 1.15) B.prism(R() * .2 - .1, .02, q, 1.5, .85, .07, .35, '#e9dcc8', { seg: 2 });
  const f = 11.6; if (small) { const F = B.D || B; for (let i = -11; i <= 11; i += 1) if (Math.abs(i) > 1 && Math.abs(i - 7.5) > 1.6) F.rbox(i, 0, f, .2, .85, .12, .05, '#ffffff', { n: 1 }); for (const [x, L] of [[-6.5, 9.4], [3.9, 4], [10.3, 1.6]]) { F.box(x, .3, f, L, .09, .07, '#ffffff'); F.box(x, .58, f, L, .09, .07, '#ffffff'); } }
  B.cyl(1.9, 0, f + .1, .05, .05, 1, '#8a5a3c', { seg: 6 }); B.rbox(1.9, 1, f + .1, .32, .3, .5, .12, '#4aa3e0'); bush(B, -3.2, fz + .9); bush(B, 3.1, fz + .9, .9); flowers(B, -5, fz + 2.5, 8); flowers(B, 3.6, fz + 3.4, 6); tree(B, -8.5, 6.5, 1.1, R() < .25 ? 2 : 0); if (R() < .6) tree(B, 8.8, -8.5, 1.2, R() < .5 ? 1 : 0); grass(B, 0, 6, 20, 9, 14);
}

// ---------- Lay out the city ----------
function buildCity(progress) {
  const lotRot = q => q === 'full' || q >= 2 ? 0 : Math.PI, lotAt = q => q === 'full' ? [0, 0] : [q % 2 ? 12 : -12, q >= 2 ? 12 : -12];
  const inner = q => q === 2 || q === 1 ? 1 : -1; // which local side faces the neighbouring lot
  const taken = {}; for (const p of [...PLACES, ...HOMES]) taken[p.b + ':' + p.q] = p;
  const reg = (p, B, dx, dz, gz) => { const D = B.at(dx, dz), E = B.at(dx, gz), o = { ...p, door: { x: D[0], z: D[1] }, gate: { x: E[0], z: E[1] }, face: B.t.r, block: p.b }; if (p.kind) WORLD.places[p.id] = o; else WORLD.homes[p.id] = o; return o; };
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const B = new Builder(true), type = BLOCKS[r][c], X = bx(c), Z = bz(r), mid = W(X, Z), done = () => { const dm = B.D.mesh(); outdoors.add(B.mesh(), dm); WORLD.details.push({ m: dm, x: mid[0], z: mid[1] }); progress && progress((r * COLS + c) / 48); };
    if (type === 'river') { buildBank(B, r); done(); continue; }
    const green = type === 'sub' || type === 'park' || ['university', 'mansion', 'hospital'].includes(taken[[c, r] + ':full']?.id);
    pad(B, padShape(X, Z, 29, 3), .16, '#d9d2c5', '#efe7d8'); pad(B, padShape(X, Z, 23.8, 1), .175, '#d9d2c5', green ? '#86cf5b' : '#e0d6c8');
    B.D.warp = 1; for (let i = -6; i <= 6; i++) for (const s of [-26.4, 26.4]) { B.D.slab(X + i * 4, .175, Z + s, .07, 4.4, '#d6ccbb'); B.D.slab(X + s, .175, Z + i * 4, 4.4, .07, '#d6ccbb'); } B.D.warp = 0;
    const side = (k, x, z, f) => { const a = k * Math.PI / 2, u = X + x * Math.cos(a) + z * Math.sin(a), v = Z - x * Math.sin(a) + z * Math.cos(a); B.plant(u, v, a, .16); f(); B.pop(); };
    for (let k = 0; k < 4; k++) { for (const x of [-18, 6]) side(k, x, 28.1, () => lamp(B, 0, 0, 0)); for (const x of [-8, 17]) side(k, x, 27.6, () => { B.slab(0, .02, 0, 1.5, 1.5, '#a07a55'); tree(B, 0, 0, .82, type === 'down' ? 2 : 0); }); if (k % 2) side(k, -12.6, 28.2, () => hydrant(B, 0, 0)); if (type !== 'sub') side(k, 11.4, 28.1, () => bin(B, 0, 0)); }
    B.plant(X, Z, 0, .16);
    const full = taken[[c, r] + ':full'];
    if (type === 'park') buildPark(B, X, Z);
    else if (full) buildFull(B, full, reg);
    else if (type === 'auto') for (let q = 0; q < 4; q++) { const L = lotAt(q); B.plant(X + L[0], Z + L[1], lotRot(q), .16); showroom(B, taken[[c, r] + ':' + q], reg); B.pop(); }
    else for (let q = 0; q < 4; q++) {
      const L = lotAt(q), t = taken[[c, r] + ':' + q]; B.plant(X + L[0], Z + L[1], lotRot(q), .16);
      if (type === 'sub') { const v = COUNT.sub++, o = t ? { ...t, ...HOUSELOOK[t.id] } : { house: v % 3 ? 2 : 1, v, ...palette() }, fz = house(B, o); yard(B, fz, 12); B.slab(7.5, .04, 7, 3, 10, '#cfc6b8'); if (t) reg(t, B, 0, fz + 1.2, 14.2); else { const D = B.at(0, fz + 1.2), E = B.at(0, 14.2); WORLD.towers.push({ door: { x: D[0], z: D[1] }, gate: { x: E[0], z: E[1] }, block: [c, r], home: 1, h: 7, w: 9, face: B.t.r }); } }
      else {
        const o = t ? { ...t, big: 1, icon: t.kind && KINDS[t.kind].icon, ...LOOKS[t.id] } : design(type), h = building(B, o);
        if (o.prop) roofProp(B, t.kind, h + o.prop, o.prop > 1 ? o.zc : FRONT - 3.2); if (t) reg(t, B, 0, 12.1, 14.2); else { const D = B.at(0, 12.1), E = B.at(0, 14.2); WORLD.towers.push({ door: { x: D[0], z: D[1] }, gate: { x: E[0], z: E[1] }, block: [c, r], home: type === 'apt', h, w: o.w, name: o.name, icon: o.icon, success: o.success, fl: o.fl + 1, type, face: B.t.r }); }
        if (type === 'apt') { tree(B, -8, -9.5, .9); bench(B, 5, 12.6, 0); }
      } B.pop();
    }
    B.pop(); done();
  }
  buildRoads(); buildLanes(); buildRiver(); addRiver(); buildBeach(); buildNature(); buildLampPools();
}

function buildPark(B, X, Z) {
  for (const a of [0, Math.PI / 2]) { B.push(0, 0, a); B.slab(0, .03, 0, 3.4, 47.6, '#f0dfc0'); B.pop(); }
  B.cyl(0, .02, 0, 7.5, 7.5, .03, '#f0dfc0', { seg: 32 }); // gazebo
  B.cyl(0, 0, 0, 3.6, 3.4, .35, '#fff8ea', { seg: 8 }); solid(B, 0, 0, 6, 6, .5); for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; B.cyl(Math.cos(a) * 3, .35, Math.sin(a) * 3, .12, .12, 2.9, '#ffffff', { seg: 8 }); solid(B, Math.cos(a) * 3, Math.sin(a) * 3, .25, .25, 3.2); } B.add(G.cyl(4.3, .2, 2, 8), '#ef6f6c', { y: 4.25 }); B.ball(0, 5.4, 0, .3, .3, .3, '#ffd34d');
  B.cyl(-13, .02, 12, 8.3, 8.3, .1, '#d9c7a8', { seg: 36 }); B.cyl(-13, .06, 12, 7.5, 7.5, .1, '#4fbfe6', { seg: 36 }); B.cyl(-13, .1, 12, 5.6, 5.6, .08, '#6fd2f0', { seg: 36 }); for (let i = 0; i < 9; i++) { const a = i * 1.9, q = 3 + R() * 4; B.cyl(-13 + Math.cos(a) * q, .17, 12 + Math.sin(a) * q, .45, .45, .05, '#4fae55', { seg: 10 }); if (i % 3 === 0) B.ball(-13 + Math.cos(a) * q, .3, 12 + Math.sin(a) * q, .2, .14, .2, '#ffb0cf', { d: 0 }); }
  for (let i = 0; i < 4; i++) { const a = i * 1.6, x = -13 + Math.cos(a) * 3.5, z = 12 + Math.sin(a) * 3.5; B.ball(x, .32, z, .34, .2, .22, '#fff8ea', { d: 1, ry: a }); B.ball(x + .25 * Math.cos(a), .58, z - .25 * Math.sin(a), .15, .15, .15, '#3f9a5f', { d: 1 }); }
  // playground
  B.cyl(13, .02, 12, 8, 8, .04, '#f7cf8a', { seg: 30 }); B.rbox(13, 2, 9, 2.2, .2, 2.2, .08, '#4aa3e0', { n: 1 }); for (const a of [-1, 1]) for (const b of [-1, 1]) B.cyl(13 + a, 0, 9 + b, .1, .1, 3.6, '#ffc94a', { seg: 8 }); B.add(G.cyl(1.9, .1, 1.3, 4), '#ef4b4b', { x: 13, y: 4.1, z: 9, ry: Math.PI / 4 }); B.add(G.rbox(1.2, .15, 4.6, .07, 1), '#ff8a4c', { x: 13, y: 1.15, z: 12, rx: .48 }); solid(B, 13, 9, 2.4, 2.4, 3.5);
  B.push(13, 16.5); for (const s of [-2.2, 2.2]) for (const q of [-.7, .7]) B.add(G.cap(.08, 2.9), '#7a5ae0', { x: s, y: 1.4, z: q, rx: q > 0 ? -.42 : .42 }); B.add(G.cap(.08, 4.4), '#7a5ae0', { y: 2.75, rz: Math.PI / 2 }); for (const s of [-1, 1]) { B.box(s - .25, .6, 0, .03, 2.1, .03, '#55608a'); B.box(s + .25, .6, 0, .03, 2.1, .03, '#55608a'); B.rbox(s, .55, 0, .7, .08, .3, .04, '#ef4b4b', { n: 1 }); } B.pop();
  // mural wall
  B.rbox(13, 0, -19, 12, 3.2, .5, .15, '#fff8ea', { n: 1 }); [['#4aa3e0', -3.6, 1.5, 1.2], ['#ffc94a', 2.8, 2.1, .8], ['#6cc24a', -1, 1, 1], ['#ff7fb0', 4.4, 1, .7], ['#7a5ae0', .9, 1.9, .9]].forEach(m => B.ball(13 + m[1], m[2], -18.74, m[3], m[3], .06, m[0])); solid(B, 13, -19, 12, .6, 3.2);
  for (let i = 0; i < 26; i++) { const x = (R() - .5) * 44, z = (R() - .5) * 44; if (Math.abs(x) < 3.5 || Math.abs(z) < 3.5 || dist2(x, z, 0, 0) < 9.5 || dist2(x, z, -13, 12) < 10 || dist2(x, z, 13, 12) < 9.5 || (x > 6 && z < -15)) continue; tree(B, x, z, 1 + R() * .5, pick([0, 0, 1, 2], R)); }
  for (const [x, z, r] of [[-5.6, 5.6, Math.PI * .75], [5.6, 5.6, -Math.PI * .75], [5.6, -5.6, -Math.PI * .25], [-5.6, -5.6, Math.PI * .25]]) { B.push(x, z, 0); bench(B, 0, 0, Math.round(r / (Math.PI / 2)) * Math.PI / 2); B.pop(); }
  for (let i = 0; i < 10; i++) flowers(B, (R() < .5 ? -1 : 1) * (3 + R() * 1), (R() - .5) * 40, 7, .9); grass(B, 0, 0, 44, 44, 90);
  for (const [x, z] of [[-5, 1], [5, 1], [-5, 14], [-6, 17], [9, 18], [1, 15], [0, -12], [-14, -10], [-9, -16], [12, -16], [0, 7.5], [-2, -7.2]]) { const a = B.at(x, z), g = Math.abs(x) > Math.abs(z) ? W(X + Math.sign(x) * 26.2, Z) : W(X, Z + (Math.sign(z) || 1) * 26.2); WORLD.spots.push({ x: a[0], z: a[1], gate: { x: g[0], z: g[1] }, name: 'the park' }); }
}

function column(B, x, y, z, h, r = .45, col = '#fffaf0') { B.cyl(x, y, z, r, r * .86, h, col, { seg: 14 }); B.box(x, y, z, r * 2.8, .3, r * 2.8, col); B.box(x, y + h - .3, z, r * 2.8, .35, r * 2.8, col); solid(B, x, z, r * 2, r * 2, h); }
function pediment(B, y, z, w, h, d, col) { const c = lin(col); for (const s of [1, -1]) { const v = [B.vert(-w / 2, y, z + s * d / 2, 0, 0, s, c), B.vert(w / 2, y, z + s * d / 2, 0, 0, s, c), B.vert(0, y + h, z + s * d / 2, 0, 0, s, c)]; s > 0 ? B.i.push(...v) : B.i.push(v[0], v[2], v[1]); } const a = Math.atan2(h, w / 2), L = Math.hypot(h, w / 2); for (const s of [-1, 1]) B.add(G.rbox(L + .6, .4, d + .6, .12, 1), shade(col, -.05), { x: s * w / 4, y: y + h / 2 + .1, z, rz: -s * a }); }
function buildFull(B, p, reg) {
  const { col, acc, id } = p, sg = (t, y, z, w, bg, fg) => sign(B, t, 0, y, z, w, 1.5, bg, fg, KINDS[p.kind]?.icon);
  const wing = (x, z, w, d, fl, c = col, st = 0) => { const h = 1 + fl * 3.5; B.prism(x, 0, z, w, d, h, 1, c, { grad: .85 }); B.prism(x, 0, z, w + .4, d + .4, .5, 1.1, shade(c, -.25)); B.prism(x, h - .2, z, w + .8, d + .8, .6, 1.3, shade(c, -.12), { top: '#c4bed2' }); for (const [cx, cz, r, L] of [[x, z + d / 2, 0, w], [x + w / 2, z, Math.PI / 2, d], [x, z - d / 2, Math.PI, w], [x - w / 2, z, -Math.PI / 2, d]]) { B.push(cx, cz, r); face(B, L, .7, fl, 3.5, acc, st); B.pop(); } solid(B, x, z, w, d, h); return h; };
  if (id === 'hospital') {
    wing(-12, -8, 18, 22, 4); wing(12, -8, 18, 22, 4); const h = wing(0, -6, 14, 20, 6, '#ffffff', 1); B.push(0, 4); door(B, 0, .02, '#4aa3e0', 2.6, 2.7); B.rbox(0, 3.3, 2, 9, .4, 4.4, .15, acc, { n: 1 }); for (const s of [-1, 1]) column(B, s * 4, 0, 3.6, 3.3, .25); sg(p.name, 4.9, .6, 12, '#ff5a5f', '#ffffff'); B.pop();
    for (const r of [0, 1]) B.rbox(0, h - 4.6, 4.2, r ? 1.1 : 3.3, r ? 3.3 : 1.1, .3, .1, '#ff5a5f', { n: 1, y: h - 3 }); B.cyl(0, h + .4, -6, 4.5, 4.5, .15, '#55608a', { seg: 24 }); for (const s of [-1.2, 1.2]) B.box(s, h + .55, -6, .5, .04, 3.2, '#ffffff'); B.box(0, h + .55, -6, 2.4, .04, .5, '#ffffff'); B.slab(13, .02, 14, 14, 18, '#8d8ba0'); B.slab(0, .02, 14.5, 5, 19, '#f0e4d0'); tree(B, -10, 12, 1.1); tree(B, -17, 17, 1.2); flowers(B, -6, 10, 12, 1.5); bench(B, -6, 15, Math.PI / 2); reg(p, B, 0, 5.4, 26.2); WORLD.bays = WORLD.bays || {}; WORLD.bays.hospital = B.at(13, 14);
  } else if (id === 'cityhall') {
    wing(0, -12, 42, 16, 2); B.prism(0, 0, -5, 20, 10, 9, .5, '#fff5e2', { grad: .88 }); solid(B, 0, -5, 20, 10, 9); B.box(0, 0, 2.5, 20, .5, 5, '#e6dcc8'); B.box(0, 0, 5.6, 20, .25, 1.2, '#e6dcc8'); solid(B, 0, 2.6, 20, 6, .35); for (let i = 0; i < 6; i++) if (i) for (const s of [-1, 1]) if (i <= 3) column(B, s * (i * 3 - .6), .5, 4, 8, .5); B.box(0, 8.5, 1, 21, .9, 8, '#fff5e2'); pediment(B, 9.4, 1, 21, 3.4, 8, '#fff5e2'); B.ball(0, 10.6, 5.05, .9, .9, .15, acc);
    B.cyl(0, 8, -12, 6, 6, 4.5, '#fff5e2', { seg: 24 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; B.cyl(Math.cos(a) * 6, 8.5, -12 + Math.sin(a) * 6, .3, .3, 4, '#ffffff', { seg: 8 }); } B.cyl(0, 12.4, -12, 6.7, 6.7, .5, '#ffffff', { seg: 24 }); B.ball(0, 12.9, -12, 5.9, 5.2, 5.9, acc, { d: 4 }); B.cyl(0, 17.8, -12, .8, .6, 1.6, '#fff5e2'); B.cyl(0, 19.2, -12, .1, .05, 4, '#dfe6f7'); B.rbox(.95, 21.6, -12, 1.8, 1.1, .08, .03, '#ffc94a', { n: 1 });
    B.push(0, 0, 0, .4); door(B, 0, 0, '#7a4a3a', 2.6, 3.4); sg(p.name, 6, .3, 9, acc, '#ffffff'); B.pop(); B.cyl(0, .01, 15, 9, 9, .03, '#e2cfae', { seg: 32 }); B.cyl(0, 0, 15, 4, 4.1, .7, '#fff5e2', { seg: 28 }); B.cyl(0, .5, 15, 3.5, 3.5, .15, '#4fbfe6', { seg: 28 }); B.cyl(0, .5, 15, .5, .4, 2, '#fff5e2'); B.cyl(0, 2.3, 15, .7, 1.8, .4, '#fff5e2', { seg: 20 }); B.cyl(0, 2.62, 15, 1.6, 1.6, .12, '#6fd2f0', { seg: 20 }); solid(B, 0, 15, 7.4, 7.4, .9); WORLD.fountain = B.at(0, 15);
    for (const s of [-1, 1]) { bench(B, s * 8, 15, s * -Math.PI / 2); bench(B, s * 8, 20, s * -Math.PI / 2); tree(B, s * 15, 10, 1.2, 2); tree(B, s * 20, 18, 1.2, 2); planter(B, s * 12, 21); } reg(p, B, 0, 1.3, 26.2);
    for (const [x, z] of [[-6.5, 11], [6.5, 11], [-6, 19], [6, 19], [0, 21], [-11, 15], [11, 15], [3, 22]]) { const a = B.at(x, z), g = B.at(x, 26.2); WORLD.spots.push({ x: a[0], z: a[1], gate: { x: g[0], z: g[1] }, name: 'City Hall plaza', block: p.b }); }
  } else if (id === 'police' || id === 'fire') {
    const f = id === 'fire', h = wing(-9, -4, 20, 22, f ? 2 : 3); wing(12, -4, 20, 22, 1, f ? shade(col, -.06) : '#dfe6f7'); B.push(12, 7); for (let i = 0; i < (f ? 3 : 2); i++) { const n = f ? 3 : 2, W = f ? 5.2 : 7, x = (i - (n - 1) / 2) * (W + .9); B.box(x, .05, .1, W + .5, 3.9, .15, '#ffffff', { skip: '5' }); B.box(x, .05, .16, W, 3.6, .15, f ? '#ffe7b8' : '#8fa6d6', { skip: '5' }); for (let k = 1; k < 5; k++) B.box(x, k * .72, .25, W, .06, .05, '#77778c'); } B.pop(); B.slab(12, .02, 16, 20, 15, '#8d8ba0');
    B.push(-9, 7); door(B, 0, .02, f ? '#ffc94a' : '#2f4f9a', 2.2, 2.6); B.rbox(0, 2.95, 1, 6, .3, 2.2, .1, f ? '#ffc94a' : '#ffffff', { n: 1 }); sign(B, p.name, 0, 4.1, .4, 13, 1.4, f ? '#a8322a' : '#2f4f9a', '#ffffff', KINDS[p.kind].icon); B.pop();
    if (f) { B.prism(-15, 0, -11, 5, 5, 17, .6, shade(col, .05)); B.prism(-15, 17, -11, 6, 6, .6, .8, '#ffc94a'); B.add(G.cyl(3.6, .1, 3, 4), '#55608a', { x: -15, y: 19, z: -11, ry: Math.PI / 4 }); B.ball(-15, 14, -8.3, 1, 1, .5, '#ffc94a'); solid(B, -15, -11, 5, 5, 17); }
    else { B.ball(-9, h + 1.8, 6, 1.5, 1.5, .3, '#ffc94a'); B.ball(-9, h + 1.8, 6.2, .9, .9, .25, '#2f4f9a'); B.box(-9, h + .3, 6, .2, .5, .2, '#55608a'); B.cyl(-15, h, -8, .15, .08, 9, '#dfe6f7'); B.ball(-15, h + 9, -8, .2, .2, .2, '#ff5a5f', { glow: 1, d: 1 }); }
    tree(B, -19, 14, 1.1); tree(B, -3, 18, 1); flowers(B, -14, 12, 10, 1.4); bench(B, -15, 17, 0); reg(p, B, -9, 8.4, 26.2); WORLD.bays = WORLD.bays || {}; WORLD.bays[id] = B.at(12, 16);
  } else if (id === 'university') {
    wing(-14, -8, 18, 14, 3, col, 0); wing(14, -8, 18, 14, 3, col, 0); wing(0, -10, 12, 16, 4, shade(col, .05)); B.prism(0, 0, -3, 7, 7, 22, .5, shade(col, .08)); solid(B, 0, -3, 7, 7, 22); B.prism(0, 21.5, -3, 8, 8, .7, .7, '#fff5e2'); B.add(G.cyl(5.2, .1, 6, 4), acc, { y: 25, z: -3, ry: Math.PI / 4 }); for (let k = 0; k < 4; k++) { B.push(0, -3, k * Math.PI / 2); B.ball(0, 18.5, 3.5, 1.9, 1.9, .2, '#fff8ea', { glow: .6 }); B.box(0, 18.5, 3.72, .16, 1.3, .05, '#3c3c50'); B.box(.4, 18.4, 3.72, .9, .16, .05, '#3c3c50'); B.pop(); }
    B.push(0, .5); door(B, 0, .02, acc, 2.4, 3); sg(p.name, 4.6, .4, 9.5, acc, '#ffffff'); B.pop(); B.slab(0, .03, 13, 4, 23, '#f0dfc0'); for (const s of [-1, 1]) { tree(B, s * 7, 8, 1.3); tree(B, s * 15, 14, 1.4, 2); tree(B, s * 20, 6, 1.2); bench(B, s * 4, 15, s * -Math.PI / 2); flowers(B, s * 3.4, 20, 9, 1); } grass(B, 0, 13, 44, 20, 40); reg(p, B, 0, 1.9, 26.2); for (const [x, z] of [[-9, 12], [9, 13], [-12, 18], [12, 18], [0, 17]]) { const a = B.at(x, z), g = B.at(0, 26.2); WORLD.spots.push({ x: a[0], z: a[1], gate: { x: g[0], z: g[1] }, name: 'the campus lawn' }); }
  } else if (id === 'cars') {
    B.prism(0, 0, -13, 40, 15, 6.5, 2.5, col, { grad: .9 }); B.prism(0, 6.3, -13, 42, 17, .9, 3, acc); solid(B, 0, -13, 40, 15, 7); B.push(0, -5.5); for (const x of [-14.5, -7.5, 7.5, 14.5]) win(B, x, .5, 6, 4.6, '#ffffff', 1, true); door(B, 0, .02, acc, 3, 3); sg(p.name, 5.6, .5, 13, acc, '#ffffff'); B.pop(); B.slab(0, .02, 9, 46, 28, '#a9a6b8');
    for (let i = 0; i < 8; i++) { const x = -21 + i * 6; B.slab(x, .04, 12, .14, 7, '#ffffff'); } for (let i = 0; i < 5; i++) { const q = B.at(-18 + i * 6 + (i > 2 ? 6 : 0), 12); WORLD.parking.push({ x: q[0], z: q[1], r: B.t.r + Math.PI, show: ['sedan', 'prius', 'crv', 'supra', 'van'][i] }); } for (const s of [-22, 22]) { B.cyl(s, 0, 22, .12, .1, 8, '#dfe6f7'); for (let i = 0; i < 3; i++) B.rbox(s + (s < 0 ? .9 : -.9), 7 - i * 1.5, 22, 1.7, 1.1, .08, .03, ['#ff5a5f', '#ffc94a', '#4aa3e0'][i], { n: 1, sway: .05 }); } carTower(B, 19, 1); reg(p, B, 0, -4, 26.2);
  } else if (id === 'mansion') { const fz = house(B, { ...p }); wing(-17, -4, 9, 12, 2); wing(17, -4, 9, 12, 2); for (const s of [-1, 1]) { B.add(G.cyl(7.3, .1, 3, 4), acc, { x: s * 17, y: 9.6, z: -4, ry: Math.PI / 4 }); tree(B, s * 18, 15, 1.4, 2); tree(B, s * 9, 18, 1.2, 1); flowers(B, s * 4, 10, 14, 1.6); flowers(B, s * 4, 17, 14, 1.6); } B.slab(0, .03, 14, 4, 21, '#f0dfc0'); B.cyl(0, 0, 12.5, 2.2, 2.2, .6, '#fff5e2', { seg: 20 }); B.cyl(0, .5, 12.5, 1.8, 1.8, .14, '#4fbfe6', { seg: 20 }); B.ball(0, 1.2, 12.5, .4, .8, .4, '#fff5e2'); solid(B, 0, 12.5, 4, 4, .8); B.rbox(13, 0, -17, 16, .25, 8, .1, '#fff5e2', { n: 1 }); B.box(13, .2, -17, 14, .1, 6, '#4fbfe6'); grass(B, 0, 14, 44, 18, 50); reg(p, B, 0, fz + 1.4, 26.2); }
}

// ---------- Streets, drawn on the plan and bent into place ----------
// The outline of a block with rounded corners. Corners beside a roundabout are cut back
function padShape(X, Z, h, r) {
  const pts = [], side = [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]]; side.forEach(([sx, sz, q], k) => { for (let i = 0; i <= 4; i++) { const a = (q + i / 4) * Math.PI / 2; pts.push([X + sx * (h - r) + Math.sin(a) * r, Z + sz * (h - r) + Math.cos(a) * r]); } const n = side[(k + 1) % 4], A = pts[pts.length - 1], a0 = ((n[2]) * Math.PI / 2), E = [X + n[0] * (h - r) + Math.sin(a0) * r, Z + n[1] * (h - r) + Math.cos(a0) * r]; for (let i = 1; i < 14; i++) pts.push([lerp(A[0], E[0], i / 14), lerp(A[1], E[1], i / 14)]); });
  if (h > 26) for (const [i, j] of RINGS) for (const p of pts) { const dx = p[0] - roadX(i), dz = p[1] - roadZ(j), d = Math.hypot(dx, dz); if (d < RR) { p[0] = roadX(i) + dx / d * RR; p[1] = roadZ(j) + dz / d * RR; } } return pts;
}
function pad(B, pts, y, col, top, y0 = 0) {
  const c = lin(col), ct = lin(top), q = pts.map(p => W(p[0], p[1])), n = q.length, t = B.t; B.t = { c: 1, s: 0, x: 0, y: 0, z: 0, r: 0 }; let mx = 0, mz = 0; for (const p of q) { mx += p[0] / n; mz += p[1] / n; } const m = B.vert(mx, y, mz, 0, 1, 0, ct), f = q.map(p => B.vert(p[0], y, p[1], 0, 1, 0, ct)); for (let i = 0; i < n; i++) B.i.push(m, f[i], f[(i + 1) % n]);
  for (let i = 0; i < n; i++) { const a = q[i], b = q[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; B.quad(B.vert(a[0], y0, a[1], nx, 0, nz, c), B.vert(b[0], y0, b[1], nx, 0, nz, c), B.vert(b[0], y, b[1], nx, 0, nz, c), B.vert(a[0], y, a[1], nx, 0, nz, c)); } B.t = t;
}
// A flat sheet between two plan corners, cut fine enough to follow the curves
function sheet(B, u0, v0, u1, v1, y, col, s = 5) { const c = lin(col), n = Math.max(1, Math.ceil((u1 - u0) / s)), m = Math.max(1, Math.ceil((v1 - v0) / s)), o = B.v, w = B.warp; B.warp = 1; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) B.vert(lerp(u0, u1, i / n), y, lerp(v0, v1, j / m), 0, 1, 0, c); B.warp = w; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = o + j * (n + 1) + i; B.quad(a + n + 1, a + n + 2, a + 1, a); } }
// An upright sheet along a plan line, from y0 to y1, facing the side (fu, fv) points to
function wall(B, u0, v0, u1, v1, y0, y1, fu, fv, col, s = 5) { const c = lin(col), n = Math.max(1, Math.ceil(Math.hypot(u1 - u0, v1 - v0) / s)), w = B.warp; let p = null; B.warp = 1; for (let i = 0; i <= n; i++) { const u = lerp(u0, u1, i / n), v = lerp(v0, v1, i / n), h = headAt(u, v, fu, fv), nx = Math.sin(h), nz = Math.cos(h), k = deckH(u, v), a = B.vert(u, y0 < 0 ? y0 - k : y0, v, nx, 0, nz, c, .8), b = B.vert(u, y1, v, nx, 0, nz, c); if (p) (u1 - u0) * fv - (v1 - v0) * fu > 0 ? B.quad(p[0], a, b, p[1]) : B.quad(a, p[0], p[1], b); p = [a, b]; } B.warp = w; }
function buildRoads() {
  const B = new Builder(), asphalt = '#6f7089', dash = '#fff6d8', yel = '#ffd34d', line = '#a9abc2', h = RW / 2; B.warp = 1;
  const road = (u, v, k, a, b) => { // a street 58 long around (u, v). k: it runs along v. a, b: what waits at its two ends
    const at = (s, o, w, l, y, c) => k ? B.slab(u + o, y, v + s, w, l, c) : B.slab(u + s, y, v + o, l, w, c), long = !k && Math.abs(u - RU) < 1;
    k ? sheet(B, u - h, v - 29, u + h, v + 29, 0, asphalt) : sheet(B, u - 29, v - h, u + 29, v + h, 0, asphalt, long ? 2.5 : 5);
    for (let q = -5; q <= 5; q++) at(q * 4.2, 0, .18, 2.2, .025, yel); for (const s of [-1, 1]) for (let q = -5; q <= 5; q++) at(q * 4, s * 4.8, .1, 4, .025, line);
    for (const [s, e] of [[-1, a], [1, b]]) { const z = e.ring ? 20 : 26.4; for (let q = -3; q < 3; q++) at(s * z, (q + .5) * 2.2, 1.15, 3.2, .03, dash); if (e.stop) at(s * (z - 2.5), (k ? -s : s) * 3.2, 6, .4, .03, dash); }
  }, end = (i, j) => ({ ring: ringAt(i, j), stop: hasLights(i, j) });
  for (let i = 0; i <= COLS; i++) for (let r = 0; r < ROWS; r++) if (vRoad(i, r)) road(roadX(i), bz(r), 1, end(i, r), end(i, r + 1)); for (let c = 0; c < COLS; c++) for (let j = 0; j <= ROWS; j++) if (hRoad(c, j)) road(bx(c), roadZ(j), 0, end(c, j), end(c + 1, j));
  for (let i = 0; i <= COLS; i++) for (let j = 0; j <= ROWS; j++) { sheet(B, roadX(i) - h, roadZ(j) - h, roadX(i) + h, roadZ(j) + h, 0, asphalt); sheet(B, roadX(i) - h - 2.8, roadZ(j) - h - 2.8, roadX(i) + h + 2.8, roadZ(j) + h + 2.8, -.015, asphalt); } B.warp = 0;
  const C = new Builder(); RINGS.forEach(([i, j], k) => {
    const U = roadX(i), V = roadZ(j), ring = r => Array.from({ length: 40 }, (_, q) => [U + Math.sin(q / 40 * TAU) * r, V + Math.cos(q / 40 * TAU) * r]); pad(C, ring(RR), .004, asphalt, asphalt); pad(C, ring(RI), .35, '#fff8ea', '#fff8ea'); pad(C, ring(RI - .6), .4, '#86cf5b', '#86cf5b'); C.plant(U, V); solid(C, 0, 0, RI * 1.5, RI * 1.5, 1);
    for (let q = 0; q < 12; q++) { const a = q / 12 * TAU; C.ball(Math.sin(a) * 3.7, .55, Math.cos(a) * 3.7, .5, .35, .5, BLOOM[q % 5], { d: 1 }); } C.cyl(0, .3, 0, 2, 1.8, 1, '#fff5e2', { seg: 20 });
    if (k) { for (let q = 0; q < 3; q++) { C.cyl(0, 1.2 + q * 1.3, 0, 1.5 - q * .45, 1.5 - q * .45, .25, '#fff5e2', { seg: 20 }); C.cyl(0, 1.3 + q * 1.3, 0, .3, .25, 1.3, '#fff5e2'); } C.ball(0, 5.2, 0, .4, .5, .4, '#6fd2f0', { glow: .3 }); }
    else { C.prism(0, 1.2, 0, 1.5, 1.5, 7, .2, '#c9795f'); C.prism(0, 8, 0, 2.3, 2.3, 2.3, .25, '#fff5e2'); for (let q = 0; q < 4; q++) { C.push(0, 0, q * Math.PI / 2); C.add(G.cyl(.85, .85, .1, 20), '#ffffff', { y: 9.15, z: 1.17, rx: Math.PI / 2, glow: .7 }); C.box(0, 9.15, 1.24, .1, .6, .05, '#3c3c50'); C.box(.2, 9.1, 1.24, .45, .1, .05, '#3c3c50'); C.pop(); } C.add(G.cyl(1.9, .05, 2.4, 4), '#3f7a70', { y: 11.5, ry: Math.PI / 4 }); C.ball(0, 12.9, 0, .25, .25, .25, '#ffd34d', { d: 1 }); } C.pop();
  }); outdoors.add(B.mesh(MAT.world, false), C.mesh());
}
// Where a street was left out: a green lane between houses, or a car-free shopping street
function buildLanes() {
  const B = new Builder(); for (const q of NOROAD) {
    const k = q[0] === 'v', [a, b] = q.slice(1).split(',').map(Number), u = k ? roadX(a) : bx(a), v = k ? bz(b) : roadZ(b), city = q === 'v2,2', P0 = s => k ? [u, v + s] : [u + s, v], put = (s, o, r, f) => { B.plant(k ? u + o : u + s, k ? v + s : v + o, k ? r : r + Math.PI / 2, .16); f(); B.pop(); };
    k ? sheet(B, u - 7, v - 29, u + 7, v + 29, .16, city ? '#f0dcc0' : '#86cf5b') : sheet(B, u - 29, v - 7, u + 29, v + 7, .16, city ? '#f0dcc0' : '#86cf5b'); for (const s of [-1, 1]) k ? wall(B, u - 7, v + s * 29, u + 7, v + s * 29, 0, .16, 0, s, '#d9d2c5') : wall(B, u + s * 29, v - 7, u + s * 29, v + 7, 0, .16, s, 0, '#d9d2c5');
    if (!city) k ? sheet(B, u - 1.5, v - 29, u + 1.5, v + 29, .18, '#f0dfc0') : sheet(B, u - 29, v - 1.5, u + 29, v + 1.5, .18, '#f0dfc0'); else for (let s = -6; s <= 6; s++) put(s * 4.3, 0, 0, () => B.slab(0, .02, 0, 12, .25, '#dcb98e'));
    for (let s = -2; s <= 2; s++) { put(s * 11, 4.8, 0, () => city ? planter(B, 0, 0, 2.4) : tree(B, 0, 0, 1.1 + R() * .4, s % 2 ? 2 : 0)); put(s * 11 + 5, -4.8, 0, () => city ? tree(B, 0, 0, .9, 2) : (flowers(B, 0, 0, 8, 1.2), bush(B, 1.5, 0))); } put(3, 2.6, -Math.PI / 2, () => bench(B, 0, 0, 0)); put(-9, -2.6, Math.PI / 2, () => bench(B, 0, 0, 0)); for (const s of [-18, 16]) put(s, 3.2, Math.PI / 2, () => lamp(B, 0, 0, Math.PI));
    if (city) for (let s = -24; s <= 24; s += 6) { const A = W(u - 8, v + s), C = W(u + 8, v + s); for (let i = 0; i <= 10; i++) { const t = i / 10; B.ball(lerp(A[0], C[0], t), 6.2 - Math.sin(t * Math.PI) * 1.1, lerp(A[1], C[1], t), .16, .2, .16, '#fff1c4', { glow: 2.2, d: 0 }); } } const g = W(u, v), e = W(...P0(27)); WORLD.spots.push({ x: g[0], z: g[1], gate: { x: e[0], z: e[1] }, name: city ? 'Lantern Lane' : 'the green lane' });
  } outdoors.add(B.mesh());
}
// The riverside walk on both banks
function buildBank(B, r) {
  const v = bz(r), top = r ? v - 36 : -COAST, bot = r < ROWS - 1 ? v + 36 : COAST;
  for (const s of [-1, 1]) {
    const a = RU + s * 21, b = RU + s * 29; let t0 = top; for (const j of [...BRIDGES.map(roadZ).filter(q => q >= top && q <= bot), null]) { const e = j == null ? bot : Math.min(bot, j - 7); if (e > t0) { sheet(B, Math.min(a, b), t0, Math.max(a, b), e, .16, '#efe7d8', 4); wall(B, b, t0, b, e, 0, .16, s, 0, '#d9d2c5'); } t0 = j + 7; } B.warp = 1; for (let q = top + 2; q < bot; q += 4) if (!BRIDGES.some(j => Math.abs(q - roadZ(j)) < BW)) B.slab(RU + s * 25, .175, q, 8, .08, '#d6ccbb'); B.warp = 0;
    for (let q = top + 1; q < bot; q += 2) { if (BRIDGES.some(j => Math.abs(q - roadZ(j)) < BW + .8)) continue; B.plant(RU + s * 21.3, q, 0, .16); B.cyl(0, 0, 0, .07, .07, 1, '#46506e', { seg: 6 }); for (const y of [.5, .95]) B.box(0, y, 0, .07, .07, 2.3, '#55608a'); B.pop(); }
    for (const q of [-22, -8, 8, 22]) { B.plant(RU + s * 27, v + q, s * -Math.PI / 2, .16); lamp(B, 0, 0, 0); B.pop(); } for (const q of [-15, 1, 15]) { B.plant(RU + s * 26.6, v + q, 0, .16); B.slab(0, .02, 0, 1.6, 1.6, '#a07a55'); tree(B, 0, 0, 1, q === 1 ? 2 : 0); B.pop(); } for (const q of [-4, 11]) { B.plant(RU + s * 23.6, v + q, s * -Math.PI / 2, .16); bench(B, 0, 0, 0); B.pop(); }
    const p = W(RU + s * 23, v + 4), g = W(RU + s * 26.2, v + 4); WORLD.spots.push({ x: p[0], z: p[1], gate: { x: g[0], z: g[1] }, name: 'the riverside' });
  }
}
const beam3 = (B, a, b, t, col, o) => { const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz); B.add(G.rbox(1, 1, 1, .1, 1), col, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, ry: -Math.atan2(dz, dx), rz: Math.asin(dy / L), s: [L, t, t], ...o }); };
const at3 = (u, y, v) => { const p = W(u, v); return [p[0], y, p[1]]; };
function buildRiver() {
  const B = new Builder(), N = 5, stone = '#d8cdb8'; for (const s of [-1, 1]) wall(B, RU + s * RIV, -700, RU + s * RIV, COAST + 12, -2.5, .16, -s, 0, '#b9a58a', 4);
  for (const j of BRIDGES) {
    const V = roadZ(j), famous = j === 3, red = j === 5, rail = famous ? '#3f8fd8' : red ? '#ef5a4f' : '#e8ddc8';
    for (const s of [-1, 1]) { const e = V + s * BW, k = V + s * RW / 2; sheet(B, RU - 29, Math.min(e, k), RU + 29, Math.max(e, k), .16, famous ? '#dfe6f7' : '#efe7d8', 2.5); wall(B, RU - 29, k, RU + 29, k, 0, .16, 0, -s, '#d9d2c5', 2.5); wall(B, RU - 24, e, RU + 24, e, -1, famous || red ? .2 : 1.1, 0, s, famous ? '#3f8fd8' : red ? '#c9463c' : stone, 2.5); if (!famous && !red) wall(B, RU - 24, e, RU + 24, e, .16, 1.1, 0, -s, stone, 2.5); }
    sheet(B, RU - 24, V - BW, RU + 24, V + BW, -.95, '#8d95ad', 2.5); // underside
    for (let q = -24; q <= 24; q += 2) for (const s of [-1, 1]) { const u = RU + q, y = deckH(u, V) + .16; B.plant(u, V + s * (BW - .15), 0, y); if (famous || red) { B.box(0, 0, 0, .14, 1.15, .14, q % 4 ? '#ffffff' : rail); } else { B.rbox(0, 1.05, 0, 2.3, .2, .5, .06, '#fff5e2', { n: 1 }); if (q % 8 === 0) { B.rbox(0, 0, 0, .8, 1.5, .8, .1, '#fff5e2', { n: 1 }); B.ball(0, 1.75, 0, .32, .32, .32, '#fff1c4', { glow: 2.2, d: 1 }); } } B.pop(); }
    if (famous || red) for (const s of [-1, 1]) for (let q = -24; q < 24; q += 2) { const e = V + s * (BW - .15), a = RU + q, b = a + 2; beam3(B, at3(a, deckH(a, V) + 1.3, e), at3(b, deckH(b, V) + 1.3, e), .17, rail); beam3(B, at3(a, deckH(a, V) + .75, e), at3(b, deckH(b, V) + .75, e), .09, '#ffffff'); }
    if (famous) buildTowerBridge(B, V);
    else if (red) { for (const s of [-1, 1]) { let p = null; for (let i = 0; i <= 20; i++) { const u = RU - 24 + i * 2.4, y = .4 + Math.sin(i / 20 * Math.PI) * 11, q = at3(u, y, V + s * (BW + .3)); if (p) beam3(B, p, q, .75, '#ef5a4f'); if (i % 2 === 0 && i && i < 20) beam3(B, q, at3(u, deckH(u, V), V + s * (BW + .3)), .12, '#ffffff'); p = q; } } for (let i = 6; i <= 14; i += 2) { const u = RU - 24 + i * 2.4, y = .4 + Math.sin(i / 20 * Math.PI) * 11; beam3(B, at3(u, y, V - BW - .3), at3(u, y, V + BW + .3), .35, '#ef5a4f'); } }
    else for (const s of [-1, 1]) for (const q of [-14, 0, 14]) { B.plant(RU + q, V + s * (BW + .05), s < 0 ? Math.PI : 0); B.add(G.cyl(5.2, 5.2, .1, 24), '#4b4a66', { y: -1.9, rx: Math.PI / 2, s: [1, 1, q ? .66 : .78] }); B.pop(); if (s > 0 && q < 14) { B.plant(RU + q + 7, V); B.prism(0, -2.5, 0, 2.6, BW * 2.16 + 3, 2.6, 1.2, '#b9a58a'); B.pop(); } }
  }
  // the promenade over the river mouth, and the water itself
  for (const s of [0, 1]) for (let i = 0; i <= 12; i++) { const x = MOUTH - MW + i * MW / 6, z = s ? 232.9 : 223.1; B.box(x, .16, z, .12, 1, .12, '#8a5a3c'); if (i < 12) B.box(x + MW / 12, 1.05, z, MW / 6, .1, .12, '#a87a4d'); } for (let i = 0; i <= 3; i++) for (const z of [225, 231]) B.cyl(MOUTH - MW * .75 + i * MW / 2, -3, z, .25, .25, 3, '#8a5a3c', { seg: 8 });
  outdoors.add(B.mesh()); const A = new Builder(); sheet(A, RU - RIV, -700, RU + RIV, 257, -.52, '#4fc3ee', 6); const g = A.geo(), q = A.v / 2; WORLD.riverGeo = g;
  // little boats that putter up and down and fit under every bridge
  WORLD.boats = [0, 1, 2].map(k => { const C = new Builder(), c = ['#ef5a4f', '#3f8fd8', '#ffb03a'][k]; C.add(G.rbox(2.8, 1.1, 8, .5), c, { y: .1 }); C.ball(0, .1, 4, 1.35, .52, 1.6, c); C.rbox(0, .55, 0, 2.5, .2, 7, .08, '#fff8ea', { n: 1 }); C.rbox(0, .7, -1, 2, .95, 3.4, .2, '#fff8ea'); C.rbox(0, 1.6, -1, 2.3, .16, 3.8, .07, c, { n: 1 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) C.rbox(s * .98, .95, -2 + i, .1, .45, .7, .05, '#79c4ea', { n: 1 }); C.ball(0, .95, 3, .2, .2, .2, '#fff1c4', { glow: 2, d: 1 }); const m = C.mesh(); outdoors.add(m); return { m, o: k * 160, lane: k === 1 ? -9 : 9, sp: 3.2 + k * .5 }; });
}
function updateBoats(t) { for (const b of WORLD.boats) { const L = 420, q = ((t * b.sp + b.o) % (L * 2)), up = q > L, v = -214 + (up ? L * 2 - q : q), u = RU + (up ? 1 : -1) * 9, p = W(u, v); b.m.position.set(p[0], -.5 + Math.sin(t * 1.5 + b.o) * .06, p[1]); b.m.rotation.set(0, headAt(u, v, 0, up ? -1 : 1), Math.sin(t * 1.1 + b.o) * .03); } }
// Two stone towers with blue roofs and gold tips, high walkways between them and chains down to the banks
function buildTowerBridge(B, V) {
  const st = '#e6d6b4', st2 = '#cdb88f', blue = '#3f8fd8', roof = '#4a5f8f', gold = '#ffcf4a', Y = 11, T = 35, D = 11.5;
  for (const s of [-1, 1]) {
    B.plant(RU + s * D, V); B.prism(0, -2.6, 0, 11, 33, 3, 4, '#b9a58a'); B.prism(0, .3, 0, 9.6, 31.5, .5, 4, st2);
    for (const q of [-1, 1]) { B.prism(0, 0, q * 13.2, 8.6, 4, Y + .5, .5, st); solid(B, 0, q * 13.4, 8.6, 3.8, T); B.prism(0, 4, q * 13.2, 8.9, 4.3, .5, .6, st2); B.prism(0, 8, q * 13.2, 8.9, 4.3, .5, .6, st2); }
    B.prism(0, Y - 2, 0, 8.6, 30.4, T - Y + 2, .7, st, { grad: .95 }); solid(B, 0, 0, 8.6, 30.4, T - Y + 2, Y - 2); for (const y of [Y, Y + 8, Y + 16, T - .4]) B.prism(0, y, 0, 9.4, 31.2, .6, .9, st2);
    for (const f of [0, 1]) { B.push(f ? -4.3 : 4.3, 0, f ? -Math.PI / 2 : Math.PI / 2); // the arch over the road, then rows of pointed windows
      { const c = lin(st2), ar = x => Y - 2.2 - 6 * Math.pow(Math.abs(x) / 11.3, 2.1); for (let i = -12; i < 12; i++) { const a = i * 11.3 / 12, b = a + 11.3 / 12; B.quad(B.vert(a, ar(a), .2, 0, 0, 1, c), B.vert(b, ar(b), .2, 0, 0, 1, c), B.vert(b, Y, .2, 0, 0, 1, c), B.vert(a, Y, .2, 0, 0, 1, c)); B.quad(B.vert(a, ar(a), -1.2, 0, -1, 0, c, .7), B.vert(b, ar(b), -1.2, 0, -1, 0, c, .7), B.vert(b, ar(b), .2, 0, -1, 0, c, .7), B.vert(a, ar(a), .2, 0, -1, 0, c, .7)); } } B.add(G.cyl(1.5, 1.5, .2, 24), gold, { y: Y + 4.3, z: .1, rx: Math.PI / 2 }); B.add(G.cyl(1.2, 1.2, .3, 24), '#fff8ea', { y: Y + 4.3, z: .1, rx: Math.PI / 2, glow: .7 });
      for (let r = 0; r < 3; r++) for (let i = -2; i <= 2; i++) { if (!r && !i) continue; const y = Y + 1.8 + r * 8, x = i * 4.4; B.box(x, y, 0, 2, 4, .16, '#fff5e2'); B.panel(x, y + .2, .2, 1.5, 3, '#4f8fc4', { top: '#a8dcf4', glow: 1.6 }); B.add(G.cyl(.02, 1.06, 1.3, 4), '#fff5e2', { x, y: y + 4.5, z: 0, rx: 0, s: [1, -1, .15] }); B.add(G.cyl(1.25, .02, 1.5, 4), '#fff5e2', { x, y: y + 4.7, z: 0, s: [1, 1, .12] }); } B.pop(); }
    for (const f of [0, 1]) { B.push(0, f ? -15.2 : 15.2, f ? Math.PI : 0); for (let r = -1; r < 3; r++) { const y = Y + 1.8 + r * 8; for (const x of r < 0 ? [0] : [-1.3, 1.3]) { B.box(x, y, 0, 1.9, 4, .16, '#fff5e2'); B.panel(x, y + .2, .2, 1.4, 3, '#4f8fc4', { top: '#a8dcf4', glow: 1.6 }); B.add(G.cyl(1.2, .02, 1.5, 4), '#fff5e2', { x, y: y + 4.7, z: 0, s: [1, 1, .12] }); } } B.pop(); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) { B.cyl(a * 4.2, 2, b * 15, 1.45, 1.3, T, st2, { seg: 8 }); B.cyl(a * 4.2, T + 1.4, b * 15, 1.7, 1.7, .6, '#fff5e2', { seg: 8 }); B.add(G.cyl(1.6, .05, 6, 8), roof, { x: a * 4.2, y: T + 5, z: b * 15 }); B.cyl(a * 4.2, T + 7.8, b * 15, .1, .04, 2, gold, { seg: 6 }); B.ball(a * 4.2, T + 8.3, b * 15, .32, .32, .32, gold, { d: 1 }); }
    hip(B, 0, T + .2, 0, 9, 27, 9, roof, .25); for (const q of [-1, 0, 1]) { B.cyl(0, T + 9, q * 3, .2, .05, q ? 2 : 5, gold, { seg: 6 }); } B.ball(0, T + 14, 0, .5, .5, .5, gold, { d: 1 }); for (const f of [-1, 1]) for (const q of [-7, 0, 7]) { B.push(f * 4.2, q, f * Math.PI / 2); B.box(0, T + .2, -.8, 2.4, 2.6, 1.8, '#fff5e2'); B.panel(0, T + .7, .12, 1.4, 1.7, '#4f8fc4', { top: '#a8dcf4', glow: 1.6 }); B.add(G.cyl(1.9, .05, 1.8, 4), roof, { y: T + 3.7, z: -.8, ry: Math.PI / 4 }); B.pop(); } B.pop();
  }
  for (const q of [-1, 1]) { // walkways
    const v = V + q * 8, y = Y + 13.5; for (let i = 0; i < 4; i++) { const a = RU - 7.5 + i * 3.75, b = a + 3.75; for (const e of [-1.5, 1.5]) { beam3(B, at3(a, y, v + e), at3(b, y, v + e), .4, blue); beam3(B, at3(a, y + 3, v + e), at3(b, y + 3, v + e), .4, blue); beam3(B, at3(a, y + (i % 2 ? 3 : 0), v + e), at3(b, y + (i % 2 ? 0 : 3), v + e), .25, '#ffffff'); } beam3(B, at3(a, y + .1, v), at3(b, y + .1, v), 1, '#dfe6f7', { s: [4.2, .3, 3] }); beam3(B, at3(a, y + 3.2, v), at3(b, y + 3.2, v), 1, '#dfe6f7', { s: [4.2, .3, 3.4] }); beam3(B, at3(a, y + 1.5, v), at3(b, y + 1.5, v), 1, '#a8dcf4', { s: [4.2, 2.4, 2.6], glow: 1.3 }); }
    for (const s of [-1, 1]) { const e = V + q * (BW + .5); let p = null; for (let i = 0; i <= 10; i++) { const t = i / 10, u = RU + s * (D + 4.4 + t * 15), y2 = 1.4 + Math.pow(1 - t, 2) * 21, n = at3(u, y2, e); if (p) beam3(B, p, n, .7, blue); if (i && i < 10) beam3(B, n, at3(u, deckH(u, V), e), .16, '#ffffff'); p = n; } B.plant(RU + s * 31.5, V + q * (BW + .9), 0, 0); B.prism(0, 0, 0, 2.6, 2.6, 6, .3, st); B.prism(0, 6, 0, 3.1, 3.1, .5, .4, st2); B.add(G.cyl(1.9, .05, 2.6, 4), roof, { y: 7.8, ry: Math.PI / 4 }); B.ball(0, 9.3, 0, .25, .25, .25, gold, { d: 1 }); solid(B, 0, 0, 2.6, 2.6, 6); B.pop(); }
  }
}
function buildBeach() {
  const B = new Builder(), W = 760; B.box(0, 0, 228, W, .16, 10, '#e3b985', { skip: '3' }); for (let i = 0; i < 190; i++) B.slab(-W / 2 + i * 4, .175, 228, .08, 10, '#c99b68');
  const c = lin('#f7e0a8'), c2 = lin('#dcbf86'), ny = .9994; for (const [x0, x1] of [[-W / 2, MOUTH - MW], [MOUTH + MW, W / 2]]) { const a = B.vert(x0, .16 - 2.6, 311, 0, ny, .03, c2), b = B.vert(x1, .16 - 2.6, 311, 0, ny, .03, c2), d = B.vert(x1, .16, 233, 0, ny, .03, c), e = B.vert(x0, .16, 233, 0, ny, .03, c); B.quad(a, b, d, e); } for (const s of [-1, 1]) for (let i = 0; i < 9; i++) B.ball(MOUTH + s * (MW + .6 + R()), -.1 - i * .2, 236 + i * 6, 1.6 + R(), 1 + R() * .5, 2.6, ['#b9a58a', '#a8987f'][i % 2], { d: 1 });
  for (let i = 0; i < 26; i++) { const x = -250 + i * 20; if (Math.abs(x - 36) < 9 || Math.abs(x - MOUTH) < MW + 7) continue; if (i % 2) { B.push(x, 226, Math.PI); lamp(B, 0, 1.5, 0); B.pop(); bench(B, x + 4, 231.4, 0, .16); } const px = x + R() * 8; palm(B, px, 236 + R() * 5, baseGround(0, 238) - .1); }
  for (let i = 0; i < 22; i++) { const x = -230 + R() * 460, z = 241 + R() * 9, y = baseGround(0, z); if (Math.abs(x - 36) < 8 || Math.abs(x - MOUTH) < MW + 5) continue; const col = pick(['#ff5a5f', '#4aa3e0', '#ffc94a', '#6cc24a', '#ff8a4c'], R); B.cyl(x, y, z, .05, .05, 2.5, '#ffffff', { seg: 6 }); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, a2 = (k + 1) / 8 * TAU, C = lin(k % 2 ? '#ffffff' : col), m = B.vert(x, y + 2.75, z, 0, 1, 0, C), p = B.vert(x + Math.sin(a) * 1.6, y + 2.1, z + Math.cos(a) * 1.6, Math.sin(a) * .4, .9, Math.cos(a) * .4, C), q = B.vert(x + Math.sin(a2) * 1.6, y + 2.1, z + Math.cos(a2) * 1.6, Math.sin(a2) * .4, .9, Math.cos(a2) * .4, C); B.i.push(m, p, q, m, q, p); } B.add(G.rbox(1, .06, 2, .03, 1), shade(col, .15), { x: x + 1.3, y: y + .06, z: z + .3, rx: .034 }); WORLD.spots.push({ x: x + 1.3, z: z + 1.5, gate: { x, z: 228 }, name: 'the beach', beach: 1 }); }
  // pier
  B.box(36, .25, 266, 6, .3, 68, '#c99b68'); addSolid({ x0: 33, x1: 39, z0: 232, z1: 300, y0: -3, y1: .55 }); for (let i = 0; i < 34; i++) B.slab(36, .56, 233 + i * 2, 6, .07, '#a87a4d'); for (let i = 0; i < 9; i++) for (const s of [-2.9, 2.9]) { B.cyl(36 + s, -3.5, 234 + i * 8, .2, .2, 5, '#8a5a3c', { seg: 8 }); } for (const s of [-2.9, 2.9]) { B.box(36 + s, 1.35, 266, .1, .1, 66, '#a87a4d'); addSolid({ x0: 36 + s - .1, x1: 36 + s + .1, z0: 233, z1: 300, y0: .5, y1: 1.5 }); } addSolid({ x0: 33, x1: 39, z0: 299.7, z1: 300, y0: .5, y1: 1.5 }); B.box(36, 1.35, 299.8, 6, .1, .1, '#a87a4d'); for (const z of [250, 270, 290]) { B.push(33.4, z, Math.PI / 2, .55); lamp(B, 0, 0, 0); B.pop(); }
  // lighthouse and boats
  B.ball(-120, -1.5, 330, 17, 5, 13, '#b9a58a'); for (let i = 0; i < 5; i++) B.cyl(-120, 3 + i * 4, 330, 3 - i * .3, 2.7 - i * .3, 4, i % 2 ? '#ffffff' : '#ef4b4b', { seg: 20 }); B.cyl(-120, 23, 330, 2.3, 2.3, .4, '#55608a', { seg: 20 }); B.cyl(-120, 23.4, 330, 1.2, 1.2, 2, '#fff1c4', { glow: 2.6 }); B.add(G.cyl(1.9, .1, 1.7, 16), '#ef4b4b', { x: -120, y: 26.2, z: 330 });
  for (const [x, z, k] of [[90, 330, '#ff8a4c'], [-30, 380, '#4aa3e0'], [170, 420, '#6cc24a'], [10, 318, '#ffffff']]) { B.ball(x, -.4, z, 4.2, 1.2, 1.5, k, { d: 2 }); B.cyl(x, 0, z, .12, .08, 8, '#8a5a3c', { seg: 6 }); const C = lin('#fffaf0'), a = [B.vert(x + .2, 1.6, z, 0, 0, 1, C), B.vert(x + 3.6, 1.6, z, 0, 0, 1, C), B.vert(x + .2, 7.8, z, 0, 0, 1, C)]; B.i.push(...a, a[0], a[2], a[1]); }
  outdoors.add(B.mesh());
}
function buildNature() {
  const B = new Builder(); B.far = true; const E = COLS * P / 2 + RW / 2; for (const [a, b, c, d] of [[-900, -COAST, -E, COAST], [E, -COAST, 900, COAST], [-900, -740, RU - RIV, -COAST], [RU + RIV, -740, 900, -COAST]]) sheet(B, a, b, c, d, .1, '#86cf5b', 14);
  for (let i = 0; i < 46; i++) { const a = Math.PI + (i / 45) * Math.PI, q = 500 + R() * 190, x = Math.cos(a) * q * 1.15, z = Math.sin(a) * q + 90, s = 60 + R() * 70; if (Math.abs(x - W(RU, clamp((z - 20) / SC, -700, 200))[0]) < s * 1.3 + 30 && z < 0) continue; B.ball(x, -12, z, s * 1.3, 24 + R() * 48, s, pick(['#6fbf62', '#63b36b', '#7fcb5c'], R), { d: 3 }); }
  for (let i = 0; i < 10; i++) { const x = -640 + i * 142; B.ball(x, -40, -720 - R() * 100, 140, 150 + R() * 90, 110, '#8fb6d9', { d: 3 }); }
  for (let i = 0; i < 260; i++) { const side = R(); let x, z; if (side < .4) { x = (R() - .5) * 660; z = -238 - R() * 90; } else { x = (side < .7 ? -1 : 1) * (308 + R() * 90); z = -230 + R() * 440; } if (Math.abs(x - RU) < RIV + 4 && z < -COAST) continue; [x, z] = W(x, z); tree(B, x, z, 1.1 + R() * .9, R() < .45 ? 1 : 0); }
  outdoors.add(B.mesh()); const C = new Builder(); for (let i = 0; i < 26; i++) { const a = R() * TAU, q = 200 + R() * 620, x = Math.cos(a) * q, z = Math.sin(a) * q, y = 120 + R() * 70, s = 9 + R() * 13; for (let k = 0; k < 6; k++) C.ball(x + (k - 2.5) * s * .75, y + Math.sin(k * 1.9) * s * .18, z + Math.cos(k * 2.3) * s * .4, s * (.8 + .5 * Math.sin((k + .8) / 6 * Math.PI)), s * .55 * (.7 + .6 * Math.sin((k + .8) / 6 * Math.PI)), s * .8, '#ffffff'); }
  WORLD.clouds = C.mesh(MAT.cloud, false); WORLD.clouds.receiveShadow = false; outdoors.add(WORLD.clouds);
}
function buildLampPools() {
  const p = [], c = [], ix = []; let v = 0; for (const [x, z] of WORLD.lamps) { const y = baseGround(x, z) + .06; p.push(x, y, z); c.push(1, .72, .34); const b = v++; for (let i = 0; i <= 20; i++) { const a = i / 20 * TAU; p.push(x + Math.sin(a) * 6.5, y, z + Math.cos(a) * 6.5); c.push(0, 0, 0); v++; if (i) ix.push(b, v - 2, v - 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
  WORLD.pools = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); outdoors.add(WORLD.pools);
}

// ---------- Sky, sea and light ----------
const sun = new THREE.DirectionalLight(0xffffff, 2.6), hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1.5); scene.add(sun, sun.target, hemi);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 420 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06;
scene.fog = new THREE.Fog(0xbfe8ff, 160, 900);
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunD: { value: new THREE.Vector3(0, 1, 0) }, sunC: { value: new THREE.Color() }, night: FXU.uNight, t: FXU.uTime };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 d; uniform vec3 top,hor,sunD,sunC; uniform float night,t; float h(vec3 p){ return fract(sin(dot(p,vec3(12.98,78.2,37.7)))*43758.5); }
  void main(){ vec3 n=normalize(d); float y=max(n.y,0.); float b=pow(y,.55); b=mix(b,floor(b*9.+.5)/9.,.35); vec3 c=mix(hor,top,b); float s=dot(n,sunD);
  c=mix(c,sunC*1.25,smoothstep(.9985,.9988,s)); c+=sunC*(smoothstep(.985,.9985,s)*.16+smoothstep(.9,1.,s)*.12)*(1.-night*.6);
  vec3 g=floor(n*150.); float st=step(.9975,h(g))*smoothstep(.45,.15,length(fract(n*150.)-.5))*smoothstep(.05,.3,n.y); c+=vec3(.9,.95,1.)*st*night*(.6+.4*sin(t*2.+h(g+1.)*40.)); gl_FragColor=vec4(c,1.); }` }));
sky.renderOrder = -10; sky.frustumCulled = false; outdoors.add(sky);
const seaU = { t: FXU.uTime, deep: { value: new THREE.Color('#1f8fd0') }, shal: { value: new THREE.Color('#5fdbe0') }, hor: skyU.hor, lit: { value: 1 } };
const sea = new THREE.Mesh(new THREE.PlaneGeometry(2600, 1200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: seaU,
  vertexShader: 'varying vec3 w; void main(){ vec4 q=modelMatrix*vec4(position,1.); w=q.xyz; gl_Position=projectionMatrix*viewMatrix*q; }',
  fragmentShader: `varying vec3 w; uniform float t,lit; uniform vec3 deep,shal,hor;
  vec2 r2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5); }
  float cell(vec2 p){ vec2 i=floor(p),f=fract(p); float a=9.,b=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y),o=.5+.4*sin(t*.7+6.28*r2(i+g)); float d=length(g+o-f); if(d<a){b=a;a=d;}else if(d<b)b=d; } return b-a; }
  void main(){ float shore=w.z-253.5+sin(w.x*.12+t*.5)*1.2+sin(w.x*.05-t*.3)*1.5; float dist=length(w-cameraPosition);
  vec3 c=mix(shal,deep,smoothstep(2.,48.,floor(shore/7.)*7.)); vec2 p=w.xz*.3+vec2(sin(w.z*.16+t*.4)*.3,t*.05); float f=cell(p); float fade=smoothstep(340.,60.,dist);
  c=mix(c,vec3(1.),(1.-smoothstep(.025,.055,f))*.6*fade); c=mix(c,c*.86,(1.-smoothstep(.03,.07,cell(p+vec2(.13,.16))))*fade*.6);
  float fo=shore+sin(t*.9)*1.4; c=mix(c,vec3(1.),step(fo,1.1)*.92); c=mix(c,vec3(1.),step(abs(fo-4.5-sin(w.x*.3)*.5),.28)*.6);
  c*=lit; c=mix(c,hor,smoothstep(350.,1100.,dist)); gl_FragColor=vec4(c,1.); }` }));
sea.position.set(0, -.55, 834); outdoors.add(sea);
const riverMat = new THREE.ShaderMaterial({ uniforms: seaU, vertexShader: sea.material.vertexShader, fragmentShader: sea.material.fragmentShader.replace(/float shore=[^;]+;/, 'float shore=14.+sin(w.x*.1+w.z*.07+t*.3)*3.;').replace(/float fo=.*?;(?= c=mix)/, '').replace(/c=mix\(c,vec3\(1\.\),step\(fo.*?\.6\);/, '').replace('w.xz*.3+vec2(sin(w.z*.16+t*.4)*.3,t*.05)', 'w.xz*.3+vec2(sin(w.z*.16+t*.4)*.3,-t*.3)') });
function addRiver() { const m = new THREE.Mesh(WORLD.riverGeo, riverMat); outdoors.add(m); }

const SKYKEYS = [ // hour, top, horizon, sun colour, sun strength, ambient sky, ambient ground, ambient strength, night
  [0, '#131b45', '#35407d', '#9db4ff', .75, '#5a6bb8', '#3a3566', 1.0, 1], [5, '#1e2a5e', '#6a5a94', '#9db4ff', .7, '#6674ba', '#453e6c', 1.05, 1], [6.5, '#5a8fd6', '#ffc59a', '#ffc08a', 1.8, '#b6a8dc', '#a08a92', 1.35, .35],
  [7.8, '#2f9df2', '#c9f0ff', '#fff1d2', 2.75, '#b4cdfa', '#c8b6b0', 2.15, 0], [16, '#2f9df2', '#c9f0ff', '#fff1d2', 2.75, '#b4cdfa', '#c8b6b0', 2.15, 0], [18.4, '#4a74c9', '#ffb374', '#ffab66', 2.3, '#b79bd6', '#a5828a', 1.35, .3], [20, '#242f6b', '#a0608f', '#b9a8ff', .8, '#6f70bd', '#4a406e', 1.05, .95], [24, '#131b45', '#35407d', '#9db4ff', .75, '#5a6bb8', '#3a3566', 1.0, 1]];
const INDOORS = new THREE.Color('#2d2950'), _a = new THREE.Color(), _b = new THREE.Color();
function updateSky(h, focus, inside, cam = camera) {
  let i = 0; while (i < SKYKEYS.length - 2 && SKYKEYS[i + 1][0] <= h) i++; const A = SKYKEYS[i], B = SKYKEYS[i + 1], t = clamp((h - A[0]) / (B[0] - A[0]), 0, 1), mix = (o, k) => o.copy(_a.set(A[k])).lerp(_b.set(B[k]), t);
  mix(skyU.top.value, 1); mix(skyU.hor.value, 2); mix(sun.color, 3); sun.intensity = lerp(A[4], B[4], t); mix(hemi.color, 5); mix(hemi.groundColor, 6); hemi.intensity = lerp(A[7], B[7], t); const night = lerp(A[8], B[8], t); FXU.uNight.value = inside ? .55 : night;
  const day = h > 5.8 && h < 19.3, a = day ? (h - 5.8) / 13.5 * Math.PI : ((h + 24 - 19.3) % 24) / 10.5 * Math.PI, d = skyU.sunD.value.set(-Math.cos(a), Math.sin(a) * .85 + .22, .5).normalize();
  skyU.sunC.value.copy(sun.color); scene.fog.color.copy(skyU.hor.value); seaU.lit.value = lerp(1, .3, night);
  scene.background = inside ? INDOORS : null; if (inside) { sun.color.set('#fff1d6'); sun.intensity = 2.3; hemi.color.set('#cfc6f0'); hemi.groundColor.set('#c9a892'); hemi.intensity = 1.7; d.set(.35, .9, .55).normalize(); }
  const s = 140 / 1024, fx = Math.round(focus.x / s) * s, fz = Math.round(focus.z / s) * s; sun.target.position.set(fx, 0, fz); sun.position.set(fx, 0, fz).addScaledVector(d, 210); sky.position.copy(cam.position);
  for (const q of WORLD.details) q.m.visible = dist2(q.x, q.z, focus.x, focus.z) < (Door.d?.win ? 260 : 115); if (WORLD.pools) WORLD.pools.material.color.setScalar(night * .5); if (WORLD.clouds) { WORLD.clouds.rotation.y = FXU.uTime.value * .002; MAT.cloud.emissiveIntensity = .5 * (1 - night); MAT.cloud.color.setScalar(1 - night * .5); }
}

// ---------- Map picture, shared by the minimap and the phone ----------
const MAPS = { s: 1.5, x0: -360, z0: -290, w: 720, h: 600, cv: null };
function drawMap() {
  const c = MAPS.cv = document.createElement('canvas'), s = MAPS.s; c.width = MAPS.w * s; c.height = MAPS.h * s; const g = c.getContext('2d'); g.setTransform(s, 0, 0, s, -MAPS.x0 * s, -MAPS.z0 * s);
  const poly = (p, col) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.closePath(); g.fillStyle = col; g.fill(); }, line = (u0, v0, u1, v1, w, col, dash) => { g.beginPath(); const n = 24; for (let i = 0; i <= n; i++) { const p = W(lerp(u0, u1, i / n), lerp(v0, v1, i / n)); i ? g.lineTo(...p) : g.moveTo(...p); } g.lineWidth = w; g.strokeStyle = col; g.setLineDash(dash || []); g.stroke(); g.setLineDash([]); };
  g.fillStyle = '#8ed66b'; g.fillRect(-360, -290, 720, 514); g.fillStyle = '#f7e0a8'; g.fillRect(-360, 223, 720, 33); g.fillStyle = '#4fc3ee'; g.fillRect(-360, 255, 720, 80); line(RU, -330, RU, 245, 45, '#4fc3ee');
  const cols = { sub: '#a5df80', apt: '#f0d9b8', shop: '#ffe0a3', down: '#c8d2ef', park: '#7ccb5a', full: '#e9e0f3' }; for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) if (q !== RC) poly(padShape(bx(q), bz(r), 29, 5).map(p => W(...p)), cols[BLOCKS[r][q]]); for (const s of [-1, 1]) line(RU + s * 25, -COAST, RU + s * 25, COAST, 8.5, '#efe7d8'); for (const q of NOROAD) { const [a, b] = q.slice(1).split(',').map(Number); q[0] === 'v' ? line(roadX(a), bz(b) - 29, roadX(a), bz(b) + 29, 14, q === 'v2,2' ? '#f0dcc0' : '#9bdc72') : line(bx(a) - 29, roadZ(b), bx(a) + 29, roadZ(b), 14, '#9bdc72'); }
  g.lineCap = 'round'; for (const [w, c] of [[17, '#6f7089'], [14, '#8587a3']]) { for (let i = 0; i <= COLS; i++) for (let r = 0; r < ROWS; r++) if (vRoad(i, r)) line(roadX(i), roadZ(r), roadX(i), roadZ(r + 1), w, c); for (let q = 0; q < COLS; q++) for (let j = 0; j <= ROWS; j++) if (hRoad(q, j)) line(roadX(q), roadZ(j), roadX(q + 1), roadZ(j), w, c); for (const [i, j] of RINGS) { const p = W(roadX(i), roadZ(j)); g.beginPath(); g.arc(...p, w * .97, 0, TAU); g.fillStyle = c; g.fill(); } } g.lineCap = 'butt';
  for (const [i, j] of RINGS) { const p = W(roadX(i), roadZ(j)); g.beginPath(); g.arc(...p, 5.5, 0, TAU); g.fillStyle = '#9bdc72'; g.fill(); } for (const s of [-1, 1]) { line(RU - 24, roadZ(3) + s * 9, RU + 24, roadZ(3) + s * 9, 3, '#3f8fd8'); const p = W(RU + s * 11.5, roadZ(3)); g.save(); g.translate(...p); g.rotate(-turnAt(RU, 0)); g.fillStyle = '#e6d6b4'; g.strokeStyle = '#4a5f8f'; g.lineWidth = 1.5; g.fillRect(-4.5, -15, 9, 30); g.strokeRect(-4.5, -15, 9, 30); g.restore(); }
  g.fillStyle = '#c99b68'; g.fillRect(-360, 223, 720, 10); g.fillRect(33, 230, 6, 70); { const p = W(bx(3), bz(3)), a = turnAt(bx(3), bz(3)); g.fillStyle = '#4fc3ee'; g.beginPath(); g.arc(p[0] - 13 * Math.cos(a) + 12 * Math.sin(a), p[1] + 13 * Math.sin(a) + 12 * Math.cos(a), 8, 0, TAU); g.fill(); }
  g.fillStyle = '#3c3c5026'; const done = new Set(); for (const a of WORLD.solids.values()) for (const o of a) if (!done.has(o) && Math.min(o.hw, o.hd) > 3 && o.x0 < 1000 && o.y1 > 3) { done.add(o); g.save(); g.translate(o.cx, o.cz); g.rotate(-Math.atan2(o.s, o.c)); g.beginPath(); g.roundRect(-o.hw, -o.hd, o.hw * 2, o.hd * 2, 2); g.fill(); g.restore(); }
}