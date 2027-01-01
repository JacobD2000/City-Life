// Characters (one rigidly skinned mesh each) and the residents' daily lives.
const JOINTS = [ // parent, rest position
  [-1, 0, .68, 0], [0, 0, .74, 0], [1, 0, 1.2, 0], [1, .245, 1.11, 0], [3, .285, .88, 0], [1, -.245, 1.11, 0], [5, -.285, .88, 0], [0, .115, .66, 0], [7, .115, .36, 0], [0, -.115, .66, 0], [9, -.115, .36, 0], [2, 0, 1.5, .2]];
function charGeo(L) {
  const B = new Builder(), skin = L.skin, hc = L.hairC, sh = L.shirt, pt = L.pants, k = L.kind, dark = '#2b2433', b = i => B.bone = i;
  b(0); B.ball(0, .7, 0, .215, .15, .175, k === 'dress' ? sh : pt); if (k !== 'dress') B.cyl(0, .76, 0, .205, .2, .06, k === 'suit' ? '#1d1a26' : '#6b4a35', { s: [1, 1, .84] });
  b(1); B.add(new THREE.LatheGeometry([[0, 0], [.17, 0], [.2, .04], [.205, .14], [.225, .3], [.21, .4], [.15, .46], [.08, .49], [0, .5]].map(p => new THREE.Vector2(...p)), 18), sh, { y: .73, s: [1, 1, .8] }); B.cyl(0, 1.16, 0, .075, .07, .12, skin);
  if (k === 'suit' || k === 'doctor') { B.add(G.rbox(.15, .3, .04, .02, 1), k === 'suit' ? '#ffffff' : '#8fe0d0', { y: 1.02, z: .155, rx: -.12 }); B.add(G.rbox(.045, .24, .03, .012, 1), k === 'suit' ? '#e2453c' : '#4aa3e0', { y: 1.01, z: .182, rx: -.12 }); if (L.tie) { B.add(G.rbox(.075, .36, .03, .012, 1), '#d8232f', { y: .93, z: .19, rx: -.04 }); B.ball(.1, 1.08, .165, .02, .02, .01, '#ffd34d', { d: 1 }); } }
  else if (k === 'police' || k === 'fire') { B.add(G.cyl(.05, .05, .03, 6), '#ffd34d', { x: .1, y: 1.06, z: .172, rx: Math.PI / 2 }); if (k === 'fire') for (const y of [.85, 1.0]) B.cyl(0, y, 0, .222, .224, .045, '#ffe34d', { s: [1, 1, .84], seg: 18 }); }
  else if (k === 'apron') { B.add(G.rbox(.3, .42, .04, .02, 1), L.acc || '#3c5c46', { y: .9, z: .17 }); }
  else if (k === 'casual') { B.add(new THREE.TorusGeometry(.085, .028, 6, 14), shade(sh, .12), { y: 1.18, rx: Math.PI / 2 }); if (L.stripe) B.cyl(0, .93, 0, .219, .224, .07, L.stripe, { s: [1, 1, .84], seg: 18 }); }
  if (k === 'dress') { b(0); B.add(G.cyl(.34, .19, .42, 18), sh, { y: .6, s: [1, 1, .85] }); B.cyl(0, .76, 0, .2, .2, .05, '#fff5e2', { s: [1, 1, .84] }); } if (k === 'doctor') { b(0); B.add(G.cyl(.27, .21, .32, 18), sh, { y: .6, s: [1, 1, .85] }); }
  for (const s of [1, -1]) {
    const o = s > 0 ? 0 : 1; b(3 + o * 2); B.ball(s * .235, 1.11, 0, .088, .088, .088, sh); B.add(G.cap(.068, .17), sh, { x: s * .265, y: 1.0, rz: s * .17 });
    b(4 + o * 2); const long = k !== 'casual' && k !== 'apron' && k !== 'dress'; B.add(G.cap(.056, .16), long ? sh : skin, { x: s * .292, y: .79, rz: s * .05 }); B.ball(s * .3, .665, .01, .072, .08, .072, k === 'fire' ? '#ffe34d' : skin); B.ball(s * .262, .69, .05, .03, .045, .03, k === 'fire' ? '#ffe34d' : skin, { d: 0 });
    b(7 + o * 2); B.add(G.cap(.088, .2), k === 'dress' ? skin : pt, { x: s * .115, y: .52 }); b(8 + o * 2); B.add(G.cap(.075, .18), k === 'dress' ? skin : pt, { x: s * .115, y: .24 }); B.rbox(s * .12, 0, .045, .155, .125, .29, .06, L.shoes || '#ffffff'); B.rbox(s * .12, 0, .045, .165, .035, .3, .015, dark, { n: 1 });
  }
  b(2); B.ball(0, 1.5, 0, .3, .305, .285, skin, { d: 4 }); for (const s of [1, -1]) B.ball(s * .295, 1.48, -.01, .05, .075, .045, skin, { d: 1 }); B.ball(0, 1.445, .285, .036, .032, .035, shade(skin, -.07), { d: 1 });
  B.add(new THREE.TorusGeometry(.062, .013, 6, 12, Math.PI), '#8c3540', { y: 1.385, z: .262, rz: Math.PI, rx: 0 }); for (const s of [1, -1]) B.ball(s * .175, 1.405, .222, .045, .026, .016, '#ff9d94', { d: 1, ry: s * .6 });
  for (const s of [1, -1]) B.add(G.cap(.014, .075), hc === '#e8b84e' ? '#b98a2f' : hc, { x: s * .112, y: 1.638, z: .243, rz: Math.PI / 2 - s * .12, rx: 0, ry: 0 });
  b(11); for (const s of [1, -1]) { B.ball(s * .108, 1.5, .238, .062, .083, .04, '#ffffff', { ry: s * .3 }); B.ball(s * .102, 1.495, .268, .036, .056, .02, dark, { ry: s * .28 }); B.ball(s * .09, 1.522, .286, .013, .017, .008, '#ffffff', { d: 1 }); }
  b(2); const H = L.hair; if (k === 'police') { B.cyl(0, 1.68, -.02, .31, .35, .1, '#2f4f9a', { seg: 20 }); B.cyl(0, 1.77, -.02, .35, .33, .04, '#2f4f9a', { seg: 20 }); B.add(G.cyl(.24, .24, .025, 18), dark, { y: 1.68, z: .2, rx: .2 }); B.ball(0, 1.74, .32, .04, .05, .02, '#ffd34d', { d: 1 }); } else if (k === 'fire') { B.ball(0, 1.6, -.02, .345, .3, .36, '#ffd34d', { d: 3 }); B.add(G.cyl(.42, .36, .05, 22), '#ffd34d', { y: 1.62, z: -.05, rx: -.12 }); B.add(G.rbox(.13, .15, .04, .02, 1), '#e5533d', { y: 1.72, z: .32, rx: -.3 }); }
  const cap = (x = 0) => B.ball(0, 1.555 + x, -.035, .325, .305, .31, hc, { d: 5 }); const hat = k === 'police' || k === 'fire';
  if (hat) { B.ball(0, 1.47, -.07, .305, .22, .28, hc); }
  else if (H === 0) { cap(); B.ball(.1, 1.76, .17, .17, .09, .13, hc, { rz: -.3 }); B.ball(-.1, 1.77, .15, .15, .09, .13, hc, { rz: .2 }); }
  else if (H === 1) { cap(); for (const s of [1, -1]) B.ball(s * .27, 1.42, -.03, .1, .21, .17, hc); B.ball(0, 1.4, -.17, .28, .24, .17, hc); B.ball(.08, 1.74, .18, .2, .08, .12, hc, { rz: -.25 }); }
  else if (H === 2) { cap(); B.ball(0, 1.25, -.19, .27, .4, .14, hc); for (const s of [1, -1]) B.ball(s * .26, 1.36, -.04, .085, .26, .13, hc); B.ball(-.09, 1.74, .18, .19, .08, .12, hc, { rz: .25 }); }
  else if (H === 3) { cap(); B.ball(0, 1.62, -.34, .11, .11, .11, L.acc || '#ff5a5f', { d: 1 }); B.ball(0, 1.42, -.42, .12, .25, .12, hc, { rx: .25 }); B.ball(.1, 1.75, .17, .17, .08, .12, hc, { rz: -.3 }); }
  else if (H === 4) { for (let i = 0; i < 22; i++) { const y = 1 - i / 21 * 1.05, q = Math.sqrt(1 - Math.min(1, y * y)), a = i * 2.4, x = Math.cos(a) * q, z = Math.sin(a) * q; if (z > .45 && y < .5) continue; B.ball(x * .29, 1.56 + y * .25, z * .28 - .04, .145, .145, .145, hc, { d: 1 }); } }
  else if (H === 5) { cap(); B.ball(0, 1.9, -.1, .14, .13, .14, hc); B.ball(.09, 1.75, .17, .16, .07, .12, hc, { rz: -.25 }); }
  else if (H === 6) { cap(); for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; B.ball(Math.sin(a) * .17, 1.83 + Math.cos(a) * .03, .1 - (i % 2) * .16, .075, .16, .085, hc, { rz: -a * .6, rx: .35, d: 1 }); } }
  else if (H === 8) { cap(-.01); for (let i = 0; i < 7; i++) { const a = i / 6; B.ball(.2 - a * .42, 1.76 + Math.sin(a * 2.6) * .075, .2 - a * .05, .13, .085, .17, hc, { rz: .35 - a * .8, rx: -.25, d: 2 }); } for (const s of [1, -1]) B.ball(s * .275, 1.53, -.06, .075, .17, .19, shade(hc, -.03)); B.ball(0, 1.48, -.2, .27, .22, .15, shade(hc, -.03)); }
  else { B.ball(0, 1.59, -.03, .322, .27, .308, L.acc || '#4aa3e0', { d: 3 }); B.add(G.cyl(.2, .2, .03, 18), L.acc || '#4aa3e0', { y: 1.64, z: .28, rx: .12 }); B.ball(0, 1.42, -.1, .29, .17, .24, hc); }
  if (L.glasses) for (const s of [1, -1]) B.add(new THREE.TorusGeometry(.078, .011, 6, 18), dark, { x: s * .108, y: 1.5, z: .3, ry: s * .2 }); if (L.mask) B.add(G.cyl(.305, .305, .13, 24), '#33303f', { y: 1.5, s: [1, 1, .96] }); if (L.mask) for (const s of [1, -1]) B.ball(s * .1, 1.5, .29, .05, .035, .02, '#ffffff', { d: 1 });
  if (L.jewel > 0) { b(1); B.add(new THREE.TorusGeometry(.1, .014, 6, 18), '#fff3cf', { y: 1.17, z: .03, rx: 1.2 }); } return B.geo();
}
function makeChar(look) {
  const bones = JOINTS.map(() => new THREE.Bone()); JOINTS.forEach((j, i) => { const p = j[0] >= 0 ? JOINTS[j[0]] : [0, 0, 0, 0]; bones[i].position.set(j[1] - p[1], j[2] - p[2], j[3] - p[3]); if (j[0] >= 0) bones[j[0]].add(bones[i]); });
  const m = new THREE.SkinnedMesh(charGeo(look), MAT.char); m.add(bones[0]); m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(bones)); m.castShadow = true; m.receiveShadow = false; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .9, 0), 1.7);
  return { mesh: m, b: bones, ph: Math.random() * 6, look, amp: 0, blink: Math.random() * 4, t: Math.random() * 9 };
}
function reskin(ch, look) { ch.mesh.geometry.dispose(); ch.mesh.geometry = charGeo(look); ch.look = look; }
// pose: walk (default), aim, gun, hands, sit, drive, wave, talk, lie, spray, air, cheer, work
function animate(ch, dt, speed = 0, pose = '') {
  const b = ch.b, run = clamp((speed - 2.4) / 3, 0, 1), k = 1 - Math.exp(-14 * dt); ch.t += dt; ch.ph += dt * (speed * (2.9 - run * .95) + .0001); ch.amp = damp(ch.amp, clamp(speed / 1.5, 0, 1), 10, dt);
  const s = Math.sin(ch.ph), c = Math.cos(ch.ph), A = ch.amp * (.55 + run * .4), br = Math.sin(ch.t * 2) * .02, T = { h: [0, 0, 0], y: .68 + Math.abs(c) * .045 * ch.amp, to: [run * .22 + .02, s * .12 * ch.amp, 0], hd: [-run * .12, Math.sin(ch.t * .5) * .12 * (1 - ch.amp), 0], al: [-s * A * .95, 0, .1], ar: [s * A * .95, 0, -.1], fl: -.25 - run * 1.1 * ch.amp - .1 * ch.amp, fr: -.25 - run * 1.1 * ch.amp - .1 * ch.amp, ll: [s * A, 0, 0], lr: [-s * A, 0, 0], sl: Math.max(0, -c) * A * 1.5 + .03, sr: Math.max(0, c) * A * 1.5 + .03 };
  if (pose === 'sit' || pose === 'drive') { T.y = pose === 'sit' ? .58 : .5; T.ll = [-1.5, .12, 0]; T.lr = [-1.5, -.12, 0]; T.sl = T.sr = 1.45; if (pose === 'drive') { T.al = [-1.15, 0, .1]; T.ar = [-1.15, 0, -.1]; T.fl = T.fr = -.35; } else { T.al = [-.5, 0, .1]; T.ar = [-.5, 0, -.1]; T.fl = T.fr = -.8; } }
  else if (pose === 'wave') { T.ar = [0, 0, -2.6]; T.fr = 0; T.ar[2] += Math.sin(ch.t * 11) * .3; T.hd = [0, 0, .1]; }
  else if (pose === 'talk') { T.ar = [-.5 + Math.sin(ch.t * 5) * .25, 0, -.25]; T.fr = -1 + Math.sin(ch.t * 6.5) * .3; T.al[0] = -.2; T.fl = -.6 + Math.sin(ch.t * 4) * .2; T.hd = [Math.sin(ch.t * 6) * .05, 0, Math.sin(ch.t * 3) * .05]; }
  else if (pose === 'work') { T.al = [-.75 + Math.sin(ch.t * 7) * .12, 0, .05]; T.ar = [-.75 - Math.sin(ch.t * 7) * .12, 0, -.05]; T.fl = T.fr = -.7; T.hd = [.18, Math.sin(ch.t * .7) * .2, 0]; }
  else if (pose === 'lie') { T.h = [-Math.PI / 2, 0, 0]; T.y = .17; T.al = [0, 0, .5]; T.ar = [0, 0, -.5]; T.ll = T.lr = [0, 0, 0]; T.sl = T.sr = 0; }
  else if (pose === 'spray') { T.al = [-1.35, -.4, .1]; T.ar = [-1.2, .35, -.1]; T.fl = T.fr = -.3; T.to[0] = -.08; }
  else if (pose === 'air') { T.al = [-.6, 0, 1]; T.ar = [-.6, 0, -1]; T.ll = [-.7, 0, 0]; T.lr = [.25, 0, 0]; T.sl = .9; T.sr = .7; }
  else if (pose === 'hands') { T.al = [-.35, 0, 2.75 + Math.sin(ch.t * 13) * .03]; T.ar = [-.35, 0, -2.75 + Math.sin(ch.t * 12) * .03]; T.fl = T.fr = -.15; T.hd = [.12, Math.sin(ch.t * 2) * .15, 0]; T.y -= .03; }
  else if (pose === 'aim') { const p = ch.aim || 0, rl = ch.reload > 0; T.to = [-p * .25, 0, 0]; T.hd = [-p * .55, 0, 0]; if (ch.two) { T.ar = [-.95 - p * .75, 0, .1]; T.fr = -.62; T.al = [-1.5 - p * .75, 0, rl ? -.2 : -.66]; T.fl = rl ? -1.1 : -.2; } else { T.ar = [-1.52 - p * .75, 0, .07]; T.fr = -.05; T.al = [-1.42 - p * .75, 0, rl ? -.1 : -.5]; T.fl = rl ? -.9 : -.12; } }
  else if (pose === 'gun') { if (ch.two) { T.ar = [-.3, 0, .05]; T.fr = -1; T.al = [-.85, 0, -.55]; T.fl = -.5; } else { T.ar = [-.15 + s * .1 * ch.amp, 0, -.08]; T.fr = -.55; } }
  else if (pose === 'cheer') { T.al = [0, 0, 2.7 + Math.sin(ch.t * 9) * .2]; T.ar = [0, 0, -2.7 + Math.sin(ch.t * 9) * .2]; T.fl = T.fr = -.2; T.y += Math.abs(Math.sin(ch.t * 7)) * .12; }
  const R3 = (i, v) => { const r = b[i].rotation; r.x += (v[0] - r.x) * k; r.y += (v[1] - r.y) * k; r.z += (v[2] - r.z) * k; }, R1 = (i, v) => { b[i].rotation.x += (v - b[i].rotation.x) * k; };
  b[0].position.y += (T.y - b[0].position.y) * k; R3(0, T.h); R3(1, [T.to[0] + br, T.to[1], T.to[2]]); R3(2, T.hd); R3(3, T.al); R3(5, T.ar); R1(4, T.fl); R1(6, T.fr); R3(7, T.ll); R3(9, T.lr); R1(8, T.sl); R1(10, T.sr);
  ch.blink -= dt; b[11].scale.y = ch.blink < .12 ? .12 : 1; if (ch.blink < 0) ch.blink = 1.5 + Math.random() * 4;
}

// ---------- Pavement navigation ----------
const NAV = { n: [], e: [], d: new Map() };
(() => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (let k = 0; k < 4; k++) { const u = bx(c) + (k % 2 ? 26.2 : -26.2), v = bz(r) + (k > 1 ? 26.2 : -26.2), p = W(u, v); NAV.n.push({ x: p[0], z: p[1], u, v }); NAV.e.push([]); }
  const link = (a, b) => { const w = dist2(NAV.n[a].x, NAV.n[a].z, NAV.n[b].x, NAV.n[b].z) * (.9 + R() * .2); NAV.e[a].push([b, w]); NAV.e[b].push([a, w]); }, over = j => BRIDGES.includes(j);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const q = (r * COLS + c) * 4, wet = c === RC; if (!wet || over(r)) link(q, q + 1); link(q, q + 2); link(q + 1, q + 3); if (!wet || over(r + 1)) link(q + 2, q + 3); if (c < COLS - 1) { link(q + 1, q + 4); link(q + 3, q + 6); } if (r < ROWS - 1) { const d = q + COLS * 4; link(q + 2, d); link(q + 3, d + 1); } } })();
function navField(t) { let D = NAV.d.get(t); if (D) return D; D = new Float32Array(NAV.n.length).fill(1e9); D[t] = 0; const done = new Uint8Array(D.length); for (let i = 0; i < D.length; i++) { let u = -1, m = 1e9; for (let j = 0; j < D.length; j++) if (!done[j] && D[j] < m) { m = D[j]; u = j; } if (u < 0) break; done[u] = 1; for (const [v, w] of NAV.e[u]) if (m + w < D[v]) D[v] = m + w; } NAV.d.set(t, D); return D; }
function nearNode(x, z) { let b = 0, m = 1e9; for (let i = 0; i < NAV.n.length; i++) { const d = dist2(x, z, NAV.n[i].x, NAV.n[i].z); if (d < m) { m = d; b = i; } } return b; }
// a, b: {x,z,gate}. Long stretches are split on the plan, so people follow the curve of the pavement
function route(a, b) {
  const ga = a.gate || a, gb = b.gate || b, mid = [ga], far = q => q.z > COAST, pl = q => q.u != null ? [q.u, q.v] : plan(q.x, q.z), A = pl(ga), C = pl(gb);
  if (!(far(ga) && far(gb) && (ga.x - MOUTH) * (gb.x - MOUTH) > 0) && !(Math.abs(A[0] - C[0]) < 50 && Math.abs(A[1] - C[1]) < 1)) { let n = nearNode(ga.x, ga.z); const t = nearNode(gb.x, gb.z), D = navField(t); mid.push(NAV.n[n]); let guard = 0; while (n !== t && guard++ < 99) { let best = n, m = 1e9; for (const [v, w] of NAV.e[n]) if (D[v] + w < m) { m = D[v] + w; best = v; } n = best; mid.push(NAV.n[n]); } }
  mid.push(gb); const out = []; mid.forEach((q, i) => { const p = mid[i - 1]; if (p && !far(p) && !far(q)) { const c = pl(p), d = pl(q), n = Math.floor(Math.hypot(c[0] - d[0], c[1] - d[1]) / 14); for (let k = 1; k < n; k++) { const w = W(lerp(c[0], d[0], k / n), lerp(c[1], d[1], k / n)); out.push({ x: w[0], z: w[1] }); } } out.push({ x: q.x, z: q.z }); }); out.push({ x: b.x, z: b.z }); return out;
}
function gateFor(x, z) { if (z > 222) return { x, z: 228 }; const g = plan(x, z), c = clamp(Math.round(g[0] / P + 3.5), 0, COLS - 1), r = clamp(Math.round(g[1] / P + 2.5), 0, ROWS - 1), du = clamp(g[0] - bx(c), -26.2, 26.2), dv = clamp(g[1] - bz(r), -26.2, 26.2), q = Math.abs(du) > Math.abs(dv) || c === RC ? W(bx(c) + (Math.sign(du) || 1) * 26.2, bz(r) + dv) : W(bx(c) + du, bz(r) + (Math.sign(dv) || 1) * 26.2); return { x: q[0], z: q[1] }; }

// ---------- Residents ----------
const PEOPLE = []; const STAFF = {};
const uniform = { police: ['police', '#3b5bb0', '#26376b'], fire: ['fire', '#5b4a3a', '#5b4a3a'], hospital: ['doctor', '#ffffff', '#6fb9c9'], cafe: ['apron', '#fff5e2', '#4a4458'], burger: ['apron', '#ffd24f', '#4a4458'], pizza: ['apron', '#ffffff', '#3d4d7a'], grocery: ['apron', '#c9f0b0', '#3d4d7a'], florist: ['apron', '#ffd6e6', '#5b8a5c'] };
function randLook(job) {
  const u = job && uniform[job.kind], suit = job && (job.rank > 2 || ['bank', 'realty', 'cityhall', 'jewelry', 'trump'].includes(job.kind)), cloth = pick(['#ff7a6b', '#4aa8ff', '#ffc94a', '#6cc24a', '#b58cff', '#ff9ac0', '#3fa79a', '#fff0d8', '#ff8a4c'], R), L = { skin: pick(SKINS, R), hair: Math.floor(R() * 8), hairC: pick(HAIRS.slice(0, R() < .8 ? 6 : 8), R), shirt: cloth, pants: pick(['#3d4d7a', '#4a4458', '#7a6248', '#56708f', '#8a4b57'], R), kind: R() < .2 ? 'dress' : 'casual', shoes: pick(['#ffffff', '#ff6b5e', '#4a4458', '#ffd34d'], R), glasses: R() < .18, stripe: R() < .3 ? '#ffffff' : 0, acc: pick(['#ff5a5f', '#4aa3e0', '#ffc94a', '#6cc24a'], R) };
  if (suit) Object.assign(L, { kind: 'suit', shirt: pick(['#3b4a7a', '#5b4a6b', '#3f6a66', '#7a4a52', '#8a7a62'], R), pants: '#33334a', shoes: '#3a2c2c' }); if (u) { Object.assign(L, { kind: u[0], shirt: u[1], pants: u[2] }); if (u[0] === 'apron') L.acc = PLACES.find(p => p.id === job.place).acc; } return L;
}
function makeResident(job) {
  const i = PEOPLE.length, homes = WORLD.towers.filter(t => t.home), n = { id: i, name: FIRST[i % FIRST.length] + ' ' + pick(LAST, R), trait: pick(Object.keys(TRAITS), R), job, home: pick(homes, R), friend: 0, off: R() * 2 - 1, pace: 1.25 + R() * .55, side: (R() - .5) * 2.2, prog: Math.floor(R() * 70), goal: pick(GOALS.filter(g => job || !g.job), R), state: 'inside', until: 0, x: 0, z: 0, y: 0, yaw: 0, doing: '', chatAt: -9 };
  n.look = randLook(job); n.ch = makeChar(n.look); n.scale = .93 + R() * .14; n.ch.mesh.scale.setScalar(n.scale); n.ch.mesh.visible = false; scene.add(n.ch.mesh); n.at = n.home; PEOPLE.push(n); return n;
}
function initPeople() {
  const crew = p => { STAFF[p.id] = [null, null, null, null, null]; const [a, b] = KINDS[p.kind].open; for (let r = 1; r < 5; r++) { const n = makeResident({ place: p.id, kind: p.kind, rank: r, start: b - a >= 23 ? [7, 15, 9, 22][r - 1] : r % 2 ? a : Math.max(a, b - 8) }); STAFF[p.id][r] = n; } };
  PLACES.filter(p => !p.late).forEach(crew); for (let i = 0; i < 18; i++) makeResident(null); PLACES.filter(p => p.late).forEach(crew);
}
function placePeople() { for (const n of PEOPLE) { n.at = n.home; n.state = 'inside'; n.path = null; decide(n); if (n.state === 'walk') { const at = n.goal_.stay; if (at === 'work' || at === 'sleep') arrive(n); else { let t = Math.random() * (n.path.length - 1), i = Math.floor(t); t -= i; n.x = lerp(n.path[i].x, n.path[i + 1].x, t); n.z = lerp(n.path[i].z, n.path[i + 1].z, t); n.path.splice(0, i + 1); } } } }
const hourIn = (h, a, b) => a <= b ? h >= a && h < b : h >= a || h < b;
const nearby = (n, a, k) => a.map(o => [o, dist2((o.door || o).x, (o.door || o).z, n.x, n.z)]).sort((p, q) => p[1] - q[1]).slice(0, k).map(q => q[0]);
function decide(n) {
  const h = S_.time % 24, wake = 6 + n.off, bed = 22.3 + n.off; n.bench && (n.bench.used = null, n.bench = null);
  const go = (to, stay, len, doing) => { n.goal_ = { to, stay, len }; n.doing = doing; if (n.at === to && n.state === 'inside') { n.until = S_.time + len; return; } const from = n.state === 'inside' ? n.at : { x: n.x, z: n.z, gate: n.at?.gate || gateFor(n.x, n.z) }, d = from.door || from; n.x = d.x; n.z = d.z; const T = to.door ? { x: to.door.x, z: to.door.z, gate: to.gate } : to; n.path = route({ x: d.x, z: d.z, gate: from.gate }, T); n.state = 'walk'; n.inRoom = null; };
  if (n.job && hourIn(h, n.job.start, (n.job.start + 8) % 24)) { const p = WORLD.places[n.job.place]; return go(p, 'work', ((n.job.start + 8 - h) % 24 + 24) % 24, 'working at ' + p.name); }
  if (!hourIn(h, wake, bed)) return go(n.home, 'sleep', ((wake - h) % 24 + 24) % 24, 'at home'); const q = Math.random();
  if (q < .28) { const o = Object.values(WORLD.places).filter(p => hourIn(h, ...KINDS[p.kind].open) && !KINDS[p.kind].service); if (o.length) { const p = pick(nearby(n, o, 7)); return go(p, 'visit', .4 + Math.random() * .8, 'visiting ' + p.name); } }
  if (q < .5) { const o = WORLD.benches.filter(b => !b.used); const b = pick(nearby(n, o, 12)); b.used = n; n.bench = b; return go({ x: b.x, z: b.z, gate: gateFor(b.x, b.z) }, 'sit', .5 + Math.random(), 'taking a break on a bench'); }
  if (q < .9) { const s = pick(nearby(n, WORLD.spots, 18)); return go({ x: s.x + Math.random() - .5, z: s.z + Math.random() - .5, gate: s.gate }, 'hang', .4 + Math.random() * .8, 'enjoying ' + s.name); } go(n.home, 'home', .6, 'at home');
}
function arrive(n) { const g = n.goal_; n.path = null; n.at = g.to; n.until = S_.time + Math.max(.1, g.len); if (g.stay === 'sit' || g.stay === 'hang') { n.state = g.stay; n.x = g.to.x; n.z = g.to.z; n.pose = g.stay === 'hang' && Math.random() < .35 ? 'talk' : ''; if (n.bench) n.yaw = n.bench.r; } else { n.state = 'inside'; n.visit = g.stay; const d = g.to.door || g.to; n.x = d.x; n.z = d.z; } }
const callStaff = id => { for (const n of PEOPLE) if (n.job?.place === id && n.state === 'walk' && n.goal_.stay === 'work' && !n.down) arrive(n); };
function updatePeople(dt, me, room) {
  const out = SEE.out, O = Door.view.out, I = Door.view.room; for (const n of PEOPLE) {
    const m = n.ch.mesh; let sp = 0, pose = '', show = false;
    if (n.ko > 0) { show = koTick(n, dt, room); pose = 'lie'; }
    else if (Net.guest && !n.talking && n.state !== 'inside') [sp, pose, show] = Net.personTick(n, me, me.room);
    else if (n.down) { pose = 'lie'; show = out && !n.carried; }
    else if (n.talking || n.held && Net.on) { const w = n.talking ? me : Net.mate; pose = n.talking === 2 ? 'wave' : 'talk'; const dy = Math.atan2(w.x - n.x, w.z - n.z); n.yaw += angDiff(n.yaw, dy) * Math.min(1, dt * 8); show = n.talking ? true : out; if (n.state === 'sit') pose = 'sit'; if (n.held && !n.talking && n.state === 'inside') show = n.inRoom === room && !!room; }
    else if (n.scare > 0) { n.scare -= dt; sp = 4.6; const w = n.scareBy && Net.mate || me, a = Math.atan2(n.x - w.x, n.z - w.z); n.yaw += angDiff(n.yaw, a) * Math.min(1, dt * 6); n.x += Math.sin(n.yaw) * sp * dt; n.z += Math.cos(n.yaw) * sp * dt; const q = { x: n.x, y: .16, z: n.z }; collide(q, .3); n.x = q.x; n.z = q.z; show = out; if (n.scare <= 0) { n.scareBy = null; n.at = { x: n.x, z: n.z, gate: gateFor(n.x, n.z) }; n.state = 'hang'; n.until = S_.time; } }
    else if (n.state === 'walk') {
      show = out; const t = n.path[0]; if (!t) { arrive(n); continue; } const last = n.path.length < 2, nx = n.path[1] || t; let tx = t.x, tz = t.z; if (!last && n.path.length > 2) { tx += n.side * .55; tz += n.side * .55; }
      const dx = tx - n.x, dz = tz - n.z, d = Math.hypot(dx, dz); const [pd, who] = Net.closest(n, me, me.room); sp = n.pace * (pd > 95 ? 9 : 1); // out of sight, commutes go quickly
      if (pd < 1.1 && !who.car) { const ax = n.x - who.x, az = n.z - who.z; n.x += (ax * .8 - az * .8) * dt * 2; n.z += (az * .8 + ax * .8) * dt * 2; } if (d < .35) { n.path.shift(); if (!n.path.length) arrive(n); } else { n.yaw += angDiff(n.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7); const q = Math.min(d, sp * dt); n.x += dx / d * q; n.z += dz / d * q; }
      if (who === me && pd < 5 && pd > 1.5 && n.friend >= 40 && !me.car) pose = 'wave';
    } else if (n.state === 'sit') { show = out; pose = 'sit'; if (S_.time > n.until) decide(n); }
    else if (n.state === 'hang') { show = out; pose = n.pose; if (Math.random() < dt * .15) n.turn = Math.random() * TAU; if (n.turn != null) n.yaw += angDiff(n.yaw, n.turn) * Math.min(1, dt * 3); if (S_.time > n.until) decide(n); }
    else { if (S_.time > n.until && !n.hold && !Net.guest) decide(n); if (room && n.at === room.p && !room.isHome) { if (n.inRoom !== room) { const s = room.slots.find((q, i) => !q.who && (n.visit === 'work' ? true : i > 1)); if (s) { s.who = n; n.slot = s; n.inRoom = room; } } if (n.inRoom === room) { show = true; n.x = n.slot.x; n.z = n.slot.z; if (!n.talking) n.yaw = n.slot.r; pose = n.visit === 'work' ? 'work' : 'talk'; } } }
    if (room && me.room === room && n.inRoom === room && !(n.ko > 0) && !n.safe && (Gun.id || Heist.at === room) && !room.range) pose = 'hands';
    n.sp = sp; n.ps = pose; if (n.inRoom && (n.inRoom !== room || n.state !== 'inside')) { n.slot && (n.slot.who = null); n.inRoom = null; }
    const V = n.inRoom ? I : O, d = dist2(n.x, n.z, V.x, V.z); m.visible = show && d < 170; n.seen = m.visible; n.dist = m.visible ? d : 999; if (!m.visible) continue;
    const gy = n.inRoom ? 0 : n.state === 'sit' && n.bench ? n.bench.y : groundAt(n.x, n.z, n.y); n.y = damp(n.y, gy, 12, dt); m.position.set(n.x, n.y, n.z); m.rotation.y = n.yaw; if (d < 75) animate(n.ch, dt, sp, pose); else if ((n.skip = !n.skip)) animate(n.ch, dt * 2, sp, pose);
  }
}
// Each new day, every resident moves their own life forward
function peopleDay(news) {
  for (const n of PEOPLE) { n.prog += 3 + Math.random() * 9; if (n.friend > 0 && n.friend < 60) n.friend -= .5; if (n.prog >= 100) { news.push({ n, t: n.goal.done(n.name) }); finishGoal(n); } }
}
function finishGoal(n) { if (n.goal.id === 'promo' && n.job && n.job.rank < 4) { const s = STAFF[n.job.place], up = s[n.job.rank + 1]; if (up) { up.job.rank--; n.job.rank++; s[n.job.rank] = n; s[up.job.rank] = up; } } if (n.goal.id === 'home') n.home = pick(WORLD.towers.filter(t => t.home === 1)); n.prog = 0; n.goal = pick(GOALS.filter(g => g !== n.goal && (!g.job || (n.job && n.job.rank < 4)))); }
