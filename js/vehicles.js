// Cars: shapes, traffic that obeys lights, parked cars, and emergency vehicles that do not.
const CARGEO = {};
function carGeo(type, col) {
  const k = type + col; if (CARGEO[k]) return CARGEO[k]; if (AUTO[type]) return CARGEO[k] = buildAuto(AUTO[type], col); const B = new Builder(), glass = '#79c4ea', dk = '#2f3046', wheel = (x, z, r = .36) => { for (const s of [-1, 1]) { B.add(G.cyl(r, r, .26, 18), dk, { x: s * x, y: r, z, rz: Math.PI / 2 }); B.add(G.cyl(r * .55, r * .55, .29, 12), '#eef1fa', { x: s * x, y: r, z, rz: Math.PI / 2 }); } };
  const lights = (w, y, f, b) => { for (const s of [-1, 1]) { B.ball(s * w, y, f, .17, .14, .08, '#fff6d0', { glow: 2.2, d: 1 }); B.ball(s * w, y, -b, .17, .1, .06, '#ff4b4b', { glow: .9, d: 1 }); } };
  if (type === 'scooter') { B.rbox(0, .32, -.1, .42, .16, 1.2, .07, col); B.rbox(0, .45, -.5, .44, .42, .62, .16, col); B.rbox(0, .86, -.45, .36, .12, .7, .06, dk); B.add(G.rbox(.42, .8, .12, .05), col, { y: .75, z: .5, rx: -.2 }); B.add(G.cap(.03, .6), dk, { y: 1.18, z: .42, rz: Math.PI / 2 }); B.ball(0, 1.08, .55, .13, .13, .1, '#fff6d0', { glow: 2.2, d: 1 }); for (const z of [.68, -.6]) { B.add(G.cyl(.27, .27, .14, 16), dk, { y: .27, z, rz: Math.PI / 2 }); B.add(G.cyl(.14, .14, .16, 12), '#eef1fa', { y: .27, z, rz: Math.PI / 2 }); } }
  else if (['van', 'ambulance', 'bus', 'truck', 'fire'].includes(type)) {
    const L = { van: 4.4, ambulance: 5.2, bus: 9, truck: 6, fire: 7.4 }[type], H = { van: 1.75, ambulance: 2.1, bus: 2.5, truck: 2.2, fire: 2 }[type], W = type === 'van' ? 1.95 : 2.15; B.rbox(0, .36, 0, W, H, L, .32, col); B.rbox(0, .28, 0, W + .08, .3, L + .1, .1, dk);
    B.add(G.rbox(W - .25, H * .42, .14, .1, 1), glass, { y: .36 + H * .66, z: L / 2 - .05, rx: -.05 }); B.rbox(0, .36 + H * .47, L / 2 - 1.1, W + .04, H * .38, 1.15, .1, glass, { n: 1 }); lights(W / 2 - .32, .72, L / 2 + .02, L / 2 + .02);
    if (type === 'bus') { for (let i = 0; i < 5; i++) B.rbox(0, .36 + H * .47, 1.7 - i * 1.25, W + .04, H * .38, 1, .1, glass, { n: 1 }); B.rbox(0, .95, 0, W + .05, .16, L - .7, .03, '#ffffff', { n: 1 }); } if (type === 'van') { B.rbox(0, .36 + H * .47, -.5, W + .04, H * .38, 1.3, .1, glass, { n: 1 }); B.rbox(0, .36 + H, -.3, W - .5, .12, 2.4, .05, '#fff8ea', { n: 1 }); }
    if (type === 'ambulance') { B.rbox(0, 1.05, -.2, W + .05, .24, L - .6, .04, '#ff5a5f', { n: 1 }); for (const s of [-1, 1]) { B.rbox(s * (W / 2 + .02), 1.65, -1, .05, .22, .7, .02, '#ff5a5f', { n: 1 }); B.rbox(s * (W / 2 + .02), 1.41, -1, .05, .7, .22, .02, '#ff5a5f', { n: 1 }); } }
    if (type === 'fire') { B.rbox(0, .95, 0, W + .05, .2, L - .5, .04, '#ffffff', { n: 1 }); for (const s of [-1, 1]) B.box(s * .35, .36 + H + .18, -.6, .08, .1, 5, '#eef1fa'); for (let i = 0; i < 9; i++) B.box(0, .36 + H + .2, -2.9 + i * .58, .7, .06, .08, '#eef1fa'); for (let i = 0; i < 3; i++) B.rbox(0, 1.25, -.1 - i * 1.15, W + .06, .75, .95, .05, '#c9d0e4', { n: 1 }); B.ball(0, 2.55, -3, .35, .35, .35, '#ffc94a', { d: 1 }); } wheel(W / 2 - .1, L / 2 - 1.05, .42); wheel(W / 2 - .1, -L / 2 + 1.05, .42);
  } else {
    const S = type === 'sport', H = type === 'hatch', L = H ? 3.5 : 4.3, W = S ? 1.95 : 1.85, bh = S ? .5 : .62, cz = H ? -.25 : -.2, cl = H ? 2.1 : S ? 1.9 : 2.3, ch = S ? .5 : .68; B.rbox(0, .3, 0, W, bh, L, .24, col); B.rbox(0, .24, 0, W + .06, .22, L + .12, .09, dk, { n: 1 }); B.rbox(0, .3 + bh - .14, cz, W - .22, ch + .14, cl, .26, glass); B.rbox(0, .3 + bh + ch - .12, cz, W - .3, .17, cl - .5, .08, col, { n: 1 }); for (const s of [-1, 1]) { B.add(G.rbox(.09, ch, .13, .03, 1), col, { x: s * (W / 2 - .14), y: .3 + bh + ch / 2 - .05, z: cz - .1 }); B.ball(s * (W / 2 + .1), .3 + bh + .1, cz + cl / 2 - .15, .13, .09, .09, col, { d: 1 }); }
    lights(W / 2 - .3, .62, L / 2 - .01, L / 2 - .01); if (S) { B.rbox(0, 1.12, -L / 2 + .25, W - .1, .07, .42, .03, dk, { n: 1 }); for (const s of [-1, 1]) B.box(s * .6, .78, -L / 2 + .3, .07, .36, .2, dk); B.rbox(0, .32, 0, .34, bh + .02, L + .01, .05, '#ffffff', { n: 1 }); } if (type === 'taxi') { B.rbox(0, .3 + bh + ch, cz, .7, .22, .3, .07, '#ffffff', { glow: 1.3 }); for (let i = 0; i < 9; i++) B.box(0, .66, -1.5 + i * .36, W + .03, .11, .18, '#3c3c50'); } if (type === 'police') { B.rbox(0, .42, cz, W + .04, bh - .16, 1.7, .05, '#ffffff', { n: 1 }); } wheel(W / 2 - .07, L / 2 - .78); wheel(W / 2 - .07, -L / 2 + .76);
  } return CARGEO[k] = B.geo();
}
const CARLEN = { scooter: 1.8, hatch: 3.5, sedan: 4.3, sport: 4.3, taxi: 4.3, police: 4.3, van: 4.4, ambulance: 5.2, bus: 9, truck: 6, fire: 7.4 }; for (const k in AUTO) CARLEN[k] = AUTO[k].L * AUTOSCALE;
const beaconMat = [new THREE.MeshBasicMaterial({ color: '#ff3b3b' }), new THREE.MeshBasicMaterial({ color: '#3b7bff' }), new THREE.MeshBasicMaterial({ color: '#565674' })], beaconGeo = new THREE.SphereGeometry(.17, 10, 8);
const CARSET = [];
class Vehicle {
  constructor(type, col, x, z, r, mode) { this.type = type; this.col = col; this.x = x; this.z = z; this.r = r; this.mode = mode; this.v = 0; this.y = 0; this.L = CARLEN[type]; this.mesh = new THREE.Mesh(carGeo(type, col), MAT.char); this.mesh.castShadow = true; this.mesh.receiveShadow = false; this.lean = 0; this.mesh.rotation.order = 'YXZ'; scene.add(this.mesh); if (['police', 'ambulance', 'fire'].includes(type)) this.beacons = [-1, 1].map(s => { const b = new THREE.Mesh(beaconGeo, beaconMat[2]); b.position.set(s * .42, { police: 1.5, ambulance: 2.55, fire: 2.5 }[type], type === 'police' ? -.28 : this.L / 2 - .9); this.mesh.add(b); return b; }); CARSET.push(this); Net.born(this); }
  place() { this.mesh.position.set(this.x, this.y, this.z); this.mesh.rotation.set((this.pitch || 0) + (this.slope || 0), this.r, this.lean); if (this.beacons) { const on = this.siren, k = Math.floor(performance.now() / 180) % 2; this.beacons[0].material = on && k ? beaconMat[0] : beaconMat[2]; this.beacons[1].material = on && !k ? beaconMat[1] : beaconMat[2]; } }
  remove() { scene.remove(this.mesh); CARSET.splice(CARSET.indexOf(this), 1); this.gone = true; Net.dead(this); }
  toJSON() { return null; }
}
const greenFor = (i, j, d) => { if (!hasLights(i, j)) return true; const t = (FXU.uTime.value + (i * 5 + j * 3)) % 22, ew = d % 2 === 0; return ew ? t < 9.5 : t >= 11 && t < 20.5; };
const onward = (i, j, d) => { const o = [0, 1, 3].map(q => (d + q) % 4).filter(e => hasRoad(i, j, e)); return o.length ? o : [(d + 2) % 4]; };
// A leg is one street on the plan, from just after one crossing to just before the next
function startLeg(c, i, j, d) { c.node = [i, j]; c.dir = d; c.from = lanePt(i, j, d, 8); const n = [i + DIRS[d][0], j + DIRS[d][1]]; c.to = lanePt(n[0], n[1], d, -8); c.next = n; c.s = 0; c.turn = null; c.len = P - 16; }
const STREETCOLS = ['#ff6b5e', '#4aa8ff', '#ffc94a', '#f4f5fb', '#6cc24a', '#5b6690', '#3fa79a', '#b9bfcc'], streetCol = (t, r) => STREETCOLS[(t.charCodeAt(0) * 3 + t.length + Math.floor(r() * 3)) % STREETCOLS.length];
function spawnTraffic(n) {
  const types = ['civic', 'civic', 'crv', 'prius', 'model3', 'modely', 'mini', 'beetle', 'f150', 'bronco', 'wrangler', 'mustang', 'charger', 'm3', 'x5', 'p911', 'van', 'taxi', 'taxi', 'taxi', 'truck', 'bus'];
  for (let k = 0, g = 0; k < n && g < 900; g++) { const i = Math.floor(Math.random() * (COLS + 1)), j = Math.floor(Math.random() * (ROWS + 1)), d = Math.floor(Math.random() * 4); if (!hasRoad(i, j, d)) continue; const t = pick(types), c = {}; startLeg(c, i, j, d); const s = Math.random(), u = lerp(c.from.u, c.to.u, s), v = lerp(c.from.v, c.to.v, s), [x, z] = W(u, v); if (CARSET.some(o => dist2(o.x, o.z, x, z) < 13)) continue; const q = new Vehicle(t, t === 'taxi' ? '#ffcf3f' : t === 'bus' ? '#3fb8a8' : t === 'truck' ? pick(['#ff8a5c', '#8fc7f0']) : streetCol(t, Math.random), x, z, headAt(u, v, ...DIRS[d]), 'traffic'); startLeg(q, i, j, d); q.s = s * q.len; q.top = 9 + Math.random() * 4; k++; }
}
function spawnParked() {
  for (let i = 0; i < 64; i++) { const k = R() < .5, s = R() < .5 ? -1 : 1, off = (Math.floor(R() * 6) - 2.5) * 6.4, a = Math.floor(R() * (k ? COLS + 1 : COLS)), b = Math.floor(R() * (k ? ROWS : ROWS + 1)), ok = k ? vRoad(a, b) : hRoad(a, b) && a !== RC, u = k ? roadX(a) + s * 5.7 : bx(a) + off, v = k ? bz(b) + off : roadZ(b) + s * 5.7, [x, z] = W(u, v), r = k ? headAt(u, v, 0, -s) : headAt(u, v, s, 0); if (!ok || CARSET.some(o => o.mode === 'parked' && dist2(o.x, o.z, x, z) < 6)) continue; const t = pick(['civic', 'crv', 'prius', 'beetle', 'mini', 'model3', 'f150', 'wrangler', 'mustang', 'challenger', 'x5', 'van'], R); new Vehicle(t, streetCol(t, R), x, z, r, 'parked'); }
  for (const q of WORLD.parking) { const c = CARS.find(k => k.id === q.show); const v = new Vehicle(c.body, c.col, q.x, q.z, q.r, 'show'); v.model = c; }
}
// Gap to the nearest thing in front, in metres
function gapAhead(c, look, me) {
  const sx = Math.sin(c.r), sz = Math.cos(c.r); let g = look; const test = (x, z, half, wide) => { const dx = x - c.x, dz = z - c.z, f = dx * sx + dz * sz; if (f <= 0 || f > look + c.L) return; if (Math.abs(dx * sz - dz * sx) < wide) g = Math.min(g, f - c.L / 2 - half); };
  for (const o of CARSET) if (o !== c && o.mode !== 'parked' && o.mode !== 'show' && Math.abs(o.x - c.x) < 30 && Math.abs(o.z - c.z) < 30) { if (o.mode === 'traffic' && Math.cos(o.r - c.r) < -.3) continue; test(o.x, o.z, o.L / 2, 1.9); } for (const n of PEOPLE) if (n.seen && Math.abs(n.x - c.x) < 14 && Math.abs(n.z - c.z) < 14) test(n.x, n.z, .6, 1.5); if (!me.car && !me.ride && !me.room) test(me.x, me.z, .8, 1.7); const M = Net.mate; if (M && !M.car && !M.room) test(M.x, M.z, .8, 1.7); return g;
}
// Sit on a bridge: height, and the nose up or down with the slope
function hill(c, y) { c.y = y; c.slope = y > .3 ? slopeAt(c) : 0; }
function slopeAt(c) { const s = Math.sin(c.r), k = Math.cos(c.r), a = baseGround(c.x + s * 1.3, c.z + k * 1.3), b = baseGround(c.x - s * 1.3, c.z - k * 1.3); return Math.min(a, b) < .05 && Math.max(a, b) < .3 ? 0 : clamp(-Math.atan2(a - b, 2.6), -.25, .25); }
function updateTraffic(dt, me) {
  const sirens = CARSET.filter(c => c.siren);
  for (const c of CARSET) {
    if (c.net) Net.carTick(c);
    else if (c.mode === 'traffic') {
      if (!SEE.out && !(Net.on && !Net.mate.room)) { continue; } let want = c.turn ? 5.5 : c.top; const g = gapAhead(c, 13, me); if (g < 12) want = Math.min(want, Math.max(0, (g - 1.8) * 1.3)); if (!c.turn) { const left = c.len - c.s - 6.5 - c.L / 2; if (left > -1.5 && left < 14 && !greenFor(c.next[0], c.next[1], c.dir)) want = Math.min(want, Math.max(0, (left - .3) * 1.1)); }
      let shift = 0; for (const s of sirens) if (dist2(s.x, s.z, c.x, c.z) < 26) { want = Math.min(want, 2); shift = 1.5; } c.shift = damp(c.shift || 0, shift, 3, dt); if (want < .4 && c.v < .4) { c.stuck = (c.stuck || 0) + dt; if (c.stuck > 16 && g < 3) { want = 3; if (c.stuck > 19) c.stuck = 0; } } else if (c.stuck < 16) c.stuck = 0;
      c.v += clamp(want - c.v, -16 * dt, 5 * dt); const D0 = DIRS[c.dir]; c.s += c.v * dt / (c.sc || SC); let g2, r;
      if (!c.turn) { if (c.s >= c.len) { const opts = onward(c.next[0], c.next[1], c.dir), d = opts.includes(c.dir) && Math.random() < .5 ? c.dir : pick(opts); c.s -= c.len; c.turn = makeTurn(c.next[0], c.next[1], c.dir, d); } }
      if (c.turn && c.s >= c.turn.len) { const s = c.s - c.turn.len, d = c.turn.d; startLeg(c, c.next[0], c.next[1], d); c.s = s; }
      if (c.turn) { const t = clamp(c.s / c.turn.len, 0, 1); g2 = c.turn.at(t); const h = c.turn.at(Math.min(1.02, t + .02)); c.sc = SC; r = headAt(g2[0], g2[1], h[0] - g2[0], h[1] - g2[1]); } else { const t = c.s / c.len, D = DIRS[c.dir]; g2 = [lerp(c.from.u, c.to.u, t) - D[1] * c.shift, lerp(c.from.v, c.to.v, t) + D[0] * c.shift]; const J = bend(g2[0], g2[1]), hx = J[0] * D[0] + J[2] * D[1], hz = J[1] * D[0] + J[3] * D[1]; c.sc = Math.hypot(hx, hz); r = Math.atan2(hx, hz); }
      [c.x, c.z] = W(g2[0], g2[1]); hill(c, deckH(g2[0], g2[1])); c.r += angDiff(c.r, r) * Math.min(1, dt * 12);
    } else if (c.mode === 'route') {
      const t = c.path[0]; if (!t) { c.v = 0; if (c.done) { const f = c.done; c.done = null; f(c); } } else { const dx = t.x - c.x, dz = t.z - c.z, d = Math.hypot(dx, dz), last = c.path.length === 1, turnA = Math.abs(angDiff(c.r, Math.atan2(dx, dz))); let want = last ? Math.min(c.top, d * 1.4 + 1) : turnA > .5 ? 7 : c.top; if (!me.car && dist2(c.x, c.z, me.x, me.z) < 9 && !me.room) { const f = (me.x - c.x) * Math.sin(c.r) + (me.z - c.z) * Math.cos(c.r); if (f > 0 && f < 8 && Math.abs((me.x - c.x) * Math.cos(c.r) - (me.z - c.z) * Math.sin(c.r)) < 1.8) want = 0; } c.v += clamp(want - c.v, -22 * dt, 10 * dt); const q = Math.min(d, c.v * dt); c.x += dx / (d || 1) * q; c.z += dz / (d || 1) * q; c.r += angDiff(c.r, Math.atan2(dx, dz)) * Math.min(1, dt * 7); if (d < (last ? .6 : 2.5)) c.path.shift(); } hill(c, Math.max(0, baseGround(c.x, c.z)));
    }
    c.mesh.visible = SEE.out && dist2(c.x, c.z, Door.view.out.x, Door.view.out.z) < 330; if (c.mesh.visible) c.place();
  }
}
// Chase something that moves: keep the current route until the target has really gone somewhere else
function pursue(v, x, z) { if (v.goal && dist2(v.goal[0], v.goal[1], x, z) < 14) return; v.goal = [x, z]; v.path = driveRoute(v.x, v.z, x, z); }
function dispatch(type, from, tx, tz, done) { const col = { police: '#3b5bb0', ambulance: '#ffffff', fire: '#e5453a' }[type], v = new Vehicle(type, col, from[0], from[1], Math.PI, 'route'); v.home = from; v.path = driveRoute(from[0], from[1], tx, tz); v.top = type === 'fire' ? 21 : 24; v.siren = true; v.done = done; return v; }
function sendHome(v) { v.siren = false; v.top = 13; v.path = [...driveRoute(v.x, v.z, v.home[0], v.home[1]), { x: v.home[0], z: v.home[1] }]; v.done = c => c.remove(); }

// Traffic signals
const signalSets = [];
function buildSignals() {
  const B = new Builder(), on = {}, mk = c => new THREE.MeshBasicMaterial({ color: c }); const mats = { g: mk('#4fff8a'), r: mk('#ff4b4b'), x: mk('#3a3b52') }, geo = new THREE.SphereGeometry(.16, 10, 8);
  for (let i = 0; i <= COLS; i++) for (let j = 0; j <= ROWS; j++) if (hasLights(i, j)) for (const [sx, sz, d] of [[-1, 1, 0], [-1, -1, 1], [1, -1, 2], [1, 1, 3]]) { const D = DIRS[d]; if (!hasRoad(i, j, (d + 2) % 4)) continue; B.plant(roadX(i) + sx * 8, roadZ(j) + sz * 8, Math.atan2(-D[0], -D[1])); B.cyl(0, 0, 0, .1, .07, 4.4, '#46506e', { seg: 8 }); B.rbox(0, 3.3, .12, .46, 1.15, .32, .12, '#2f3046'); solid(B, 0, 0, .25, .25, 4); const a = B.at(0, .32), x = B.t.x, z = B.t.z; B.pop(); const red = new THREE.Mesh(geo, mats.r), gr = new THREE.Mesh(geo, mats.x); red.position.set(a[0], 4.15, a[1]); gr.position.set(a[0], 3.65, a[1]); outdoors.add(red, gr); signalSets.push({ i, j, d, red, gr, x, z }); }
  outdoors.add(B.mesh()); signalSets.mats = mats;
}
function updateSignals(me) { const m = signalSets.mats; for (const s of signalSets) { const g = greenFor(s.i, s.j, s.d), vis = Math.abs(s.x - me.x) < 150 && Math.abs(s.z - me.z) < 150; s.red.visible = s.gr.visible = vis; if (vis) { s.red.material = g ? m.x : m.r; s.gr.material = g ? m.g : m.x; } } }
