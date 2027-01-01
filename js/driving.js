// Driving: smooth acceleration, held drifts that charge a boost, tyre smoke, skid marks and engine sound.
// A car has a direction of travel (psi) and points off it by a slip angle (beta). Grip pulls beta back to zero.
const TUNE = {
  throttleUp: 4.5, throttleDown: 7, brake: 24, coast: 2.6, steer: 6.5, yaw: 9,
  driftMin: 7.5, driftEnd: 4.5, slip: .44, slipSteer: .27, slipRate: 4.2, gripRate: 5.5, bite: .6, driftDrag: .42,
  charge: [.8, 1.9], boostTime: [0, .8, 1.5], boostTop: 1.24, boostAcc: 17
};
const newDrive = v => ({ u: v.v || 0, psi: v.r, beta: 0, st: 0, w: 0, th: 0, drift: 0, charge: 0, boost: 0, acc: 0, pitch: 0, kick: 0 });
const driftLevel = d => d.charge >= TUNE.charge[1] ? 2 : d.charge >= TUNE.charge[0] ? 1 : 0;

// One small step of the car itself, without the world around it. fx: right is +1, fz: forward is +1.
function driveStep(v, d, fx, fz, hand, dt) {
  const T = TUNE, m = v.model, sc = v.type === 'scooter' ? .55 : 1, sp = Math.abs(d.u); d.st = damp(d.st, -fx, fx ? T.steer : T.steer * 1.5, dt); d.th = damp(d.th, fz, Math.abs(fz) > Math.abs(d.th) ? T.throttleUp : T.throttleDown, dt);
  if (!d.drift && hand && fx && d.u > T.driftMin && fz >= 0) { d.drift = -Math.sign(fx); d.charge = 0; d.kick = .22; }
  else if (d.drift && (!hand || d.u < T.driftEnd || fz < 0)) { const l = d.u >= T.driftEnd && fz >= 0 ? driftLevel(d) : 0; d.drift = 0; d.charge = 0; if (l) { d.boost = T.boostTime[l]; d.fired = l; } }
  // Speed: a strong launch that eases off towards the top, then a gentle roll when you let go
  const top = m.max * (d.boost > 0 ? T.boostTop : 1); let a;
  if (hand && !d.drift) a = -Math.sign(d.u) * Math.min(T.brake, sp / dt); else if (d.th < -.02 && fz < 0) a = d.u > .4 ? T.brake * d.th : d.u > -7 ? 8 * d.th : 0;
  else if (fz > 0 && d.u < 0) a = T.brake * d.th; else if (fz > 0) a = d.u > top ? -Math.min(6, (d.u - top) / dt) : m.acc * 1.25 * d.th * (1 - Math.pow(clamp(d.u / top, 0, 1), 1.7)); else a = -Math.sign(d.u) * Math.min(T.coast, sp / dt);
  if (d.boost > 0) { d.boost -= dt; if (d.u < top && fz >= 0) a += T.boostAcc * Math.min(1, d.boost * 4); } if (d.drift) a -= Math.abs(d.beta) * d.u * T.driftDrag; d.u += a * dt; d.acc = damp(d.acc, a, 7, dt);
  // Direction: in a drift the nose swings out and the steering opens or tightens the arc
  if (d.drift) { const k = d.st * d.drift; d.kick -= dt; d.beta = damp(d.beta, d.drift * (T.slip + T.slipSteer * k) * sc, T.slipRate, dt); d.w = damp(d.w, d.drift * (.82 + .62 * k) * clamp(1.35 - sp * .014, .7, 1.25), 7, dt); d.psi += d.w * dt; d.charge += dt * (.55 + Math.abs(d.beta) * .9); }
  else { d.w = damp(d.w, d.st * clamp(d.u / 5, -1, 1) * (2.1 - Math.min(1.3, sp * .045)), T.yaw, dt); const b = d.beta * (1 - Math.exp(-T.gripRate * dt)); d.beta -= b; d.psi += d.w * dt + b * T.bite; }
  v.r = d.psi + d.beta; v.x += Math.sin(d.psi) * d.u * dt; v.z += Math.cos(d.psi) * d.u * dt; v.v = d.u;
}
// Posts, hydrants and bins: nudge the car around them and scrub a little speed, so they never end a good drift
const thin = s => s.hw < .4 && s.hd < .4;
function driveGlance(v, d, dt) { const s = Math.sin(v.r), c = Math.cos(v.r), sp = Math.abs(d.u), R = .95; for (const o of solidsNear(v.x, v.z)) { if (o.off || !thin(o) || o.y1 < v.y + .3) continue; const dx = o.cx - v.x, dz = o.cz - v.z, f = dx * s + dz * c, q = dx * c - dz * s; if (Math.abs(f) > v.L / 2 || Math.abs(q) > R) continue; const k = -(Math.sign(q) || 1), n = Math.min(R - Math.abs(q), (sp * .5 + 2) * dt); v.x += c * k * n; v.z -= s * k * n; if (v.hitO !== o) { v.hitO = o; if (sp > 6) { Snd.bump(); Player.shake = .16; d.u *= .88; } } return; } v.hitO = null; }
// Walls and other cars: lose only the speed that points into them, so the car slides along instead of sticking
function driveBump(v, d, me) {
  const s = Math.sin(v.r), c = Math.cos(v.r), q = v.L / 2 - .85, sc = v.type === 'scooter'; let px = 0, pz = 0;
  for (const o of q > .3 ? [q, -q] : [0]) { const p = { x: v.x + s * o, y: v.y, z: v.z + c * o }, x0 = p.x, z0 = p.z, w = collide(p, sc ? .45 : .98, 1.5, .3, thin), k = pushOutOfCars(p, sc ? .3 : .75, v); if (w || k) { v.x += p.x - x0; v.z += p.z - z0; px += p.x - x0; pz += p.z - z0; if (k?.mode === 'traffic') k.v = 0; } }
  const L = Math.hypot(px, pz); if (L < .003) return; px /= L; pz /= L; let vx = Math.sin(d.psi) * d.u, vz = Math.cos(d.psi) * d.u; const into = -(vx * px + vz * pz); if (into <= 0) return;
  vx += px * into * 1.15; vz += pz * into * 1.15; const sg = d.u < 0 ? -1 : 1, nu = Math.hypot(vx, vz) * .992; if (into > 6) { Snd.bump(); me.shake = Math.min(.5, into * .025); d.drift = 0; d.charge = 0; d.boost = 0; }
  if (nu > .3) { const a = Math.atan2(vx * sg, vz * sg), t = angDiff(d.psi, a); if (Math.abs(t) > 1.7) d.u = -nu * sg * .4; else { d.psi += t; d.beta = clamp(d.beta - t * .55, -.8, .8); d.u = nu * sg; } } else d.u = 0; v.v = d.u;
}
function drive(me, dt, fx, fz, lock) {
  const v = me.car, d = v.d ||= newDrive(v), hand = !lock && Keys.Space, n = Math.max(1, Math.ceil(dt * 75)); for (let i = 0; i < n; i++) { driveStep(v, d, fx, fz, hand, dt / n); driveGlance(v, d, dt / n); driveBump(v, d, me); }
  if (v.trial > 0 && (v.trial -= dt) <= 0) { const m = v.model; me.getOut(); v.remove(); S_.car = null; return dialog(m.n, `That was your test drive. It can be yours for ${money(m.p)}.`, [['Maybe later', null, 'b']]); }
  keepIn(v, 250); const gy = baseGround(v.x, v.z); v.y = damp(v.y, gy, gy > .3 ? 30 : 14, dt); v.slope = damp(v.slope || 0, gy > .3 ? slopeAt(v) : 0, 12, dt);
  const s = Math.sin(v.r), c = Math.cos(v.r), sc = v.type === 'scooter', sp = Math.abs(d.u), side = clamp(d.w * d.u / 22, -1.2, 1.2); v.lean = damp(v.lean, side * (sc ? -.42 : .085), 7, dt); v.pitch = damp(v.pitch || 0, clamp(-d.acc * (sc ? .0015 : .0032), -.07, .075), 8, dt);
  for (const n of PEOPLE) if (n.seen && !n.down && !(n.scare > 0) && dist2(n.x, n.z, v.x + Math.sin(d.psi) * d.u * .08, v.z + Math.cos(d.psi) * d.u * .08) < v.L / 2 + .5) { n.scare = 2.2; if (Net.guest) Net.send({ t: 'scare', i: n.id }); if (n.bench) { n.bench.used = null; n.bench = null; } if (sp > 5) { n.friend = Math.max(0, n.friend - 20); Snd.bump(); crime(1, `${n.name} had to dive out of the way!`, 8); d.u *= .5; } }
  if (d.fired) { Snd.boost(d.fired); me.shake = Math.max(me.shake || 0, .12); d.fired = 0; } const l = d.drift ? driftLevel(d) : 0; if (l > (d.lv || 0)) Snd.tone(l > 1 ? 880 : 660, .12, 'triangle', .12); d.lv = l;
  me.x = v.x; me.z = v.z; me.y = v.y; me.yaw = v.r; me.speed = sp; v.place(); Snd.engine(sp, Math.max(0, d.th), d.boost > 0); const cm = me.ch.mesh; cm.visible = sc; if (sc) { cm.position.set(v.x - s * .4, v.y + .42, v.z - c * .4); cm.rotation.y = v.r; animate(me.ch, dt, 0, 'drive'); }
  // The camera follows where the car is going, so a drift shows the car side-on
  me.lookT = Math.max(0, (me.lookT || 0) - dt); if (!me.lookT && sp > 2) me.cy += angDiff(me.cy, d.psi + d.beta * .3 + d.w * .1) * (1 - Math.exp(-(d.drift ? 4.2 : 3.4) * dt));
}

// ---------- Smoke, sparks and skid marks ----------
const puffI = mkInst(150, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .72, depthWrite: false })), puffC = { smoke: new THREE.Color('#f3f0fa'), l1: new THREE.Color('#4fc3ff'), l2: new THREE.Color('#ff9a2b'), fire: new THREE.Color('#ffd34d') }; let puffs = [];
// Tire smoke: every puff is a little cartoon cloud made of round lobes, shaded like the clouds in the sky
const CLOUDS = [0, 1, 2].map(k => { const B = new Builder(), q = [[[0, .1, 0, .62], [.52, -.02, .12, .44], [-.5, 0, -.08, .46], [.1, .42, -.1, .42], [-.05, -.02, .5, .42], [.08, 0, -.5, .4]], [[0, 0, 0, .58], [.42, .22, .1, .46], [-.4, .24, .12, .42], [.1, .05, -.48, .46], [-.3, -.08, .42, .4], [.34, -.1, .4, .36], [0, .5, 0, .34]], [[-.2, 0, 0, .58], [.38, .06, 0, .52], [.08, .42, .05, .44], [-.56, .16, .16, .36], [.1, -.02, .46, .4], [.02, .05, -.46, .42]]][k]; for (const [x, y, z, r] of q) B.ball(x, y, z, r, r * .94, r, '#ffffff', { d: 2 }); const m = new THREE.InstancedMesh(B.mesh(MAT.cloud, false).geometry, makeToon({ fog: false, emissive: 0xb9b4e6, emissiveIntensity: .2 }), 60); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.setColorAt(0, new THREE.Color('#fff')); m.frustumCulled = false; m.count = 0; scene.add(m); return m; }); let clouds = [];
function cloud(x, y, z, vx, vy, vz, size, life) { if (clouds.length >= 170) clouds.shift(); clouds.push({ x, y, z, vx, vy, vz, size, life, t: 0, k: Math.floor(Math.random() * 3), r: Math.random() * TAU, w: (Math.random() - .5) * 2.4, sx: .85 + Math.random() * .35, sy: .8 + Math.random() * .3 }); }
// Pops up fast with a little overshoot, hangs and drifts, then shrinks away
function updateClouds(dt) { const n = [0, 0, 0]; clouds = clouds.filter(p => (p.t += dt) < p.life); for (const p of clouds) { if (n[p.k] >= 60) continue; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const f = Math.exp(-2.6 * dt); p.vx *= f; p.vz *= f; p.vy = lerp(.55, p.vy, f); p.r += p.w * dt; const k = p.t / p.life, pop = k < .22 ? 1.12 * Math.sin(k / .22 * 1.9) : lerp(1.06, 1.3, (k - .22) / .78), end = k > .6 ? 1 - smooth(.6, 1, k) : 1, near = clamp((Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z) - 2.4) / 3, 0, 1), q = Math.max(.001, p.size * pop * end * near); dum.position.set(p.x, p.y + q * .5, p.z); dum.rotation.set(0, p.r, 0); dum.scale.set(q * p.sx, q * p.sy, q); dum.updateMatrix(); CLOUDS[p.k].setMatrixAt(n[p.k], dum.matrix); CLOUDS[p.k].setColorAt(n[p.k]++, puffC.smoke); } dum.rotation.set(0, 0, 0); CLOUDS.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }); }
function puff(x, y, z, vx, vy, vz, size, life, col) { if (puffs.length >= 150) puffs.shift(); puffs.push({ x, y, z, vx, vy, vz, size, life, t: 0, col }); }
const SKIDS = 700, skidP = new Float32Array(SKIDS * 12), skidG = new THREE.BufferGeometry(), skidA = new THREE.BufferAttribute(skidP, 3); let skidN = 0, skidDirty = false;
{ const ix = []; for (let i = 0; i < SKIDS; i++) ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); skidA.setUsage(THREE.DynamicDrawUsage); skidG.setAttribute('position', skidA); skidG.setIndex(ix); const m = new THREE.Mesh(skidG, new THREE.MeshBasicMaterial({ color: '#2c2a3d', transparent: true, opacity: .42, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.frustumCulled = false; m.renderOrder = 1; outdoors.add(m); }
function skid(a, b, y) { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * .13, nz = dx / L * .13, o = (skidN++ % SKIDS) * 12; skidP.set([a[0] + nx, y, a[1] + nz, a[0] - nx, y, a[1] - nz, b[0] + nx, y, b[1] + nz, b[0] - nx, y, b[1] - nz], o); skidDirty = true; }
// Works for your own car and for your friend's, whose slip is read from how the car moves
function tyreFx(v, dt, slip, sp, lv, boost, hard) {
  const s = Math.sin(v.r), c = Math.cos(v.r), sc = v.type === 'scooter', on = sp > 4 && slip > .16 || hard, w = sc ? 0 : .78, back = v.L / 2 - .8, wheels = (sc ? [0] : [-1, 1]).map(k => [v.x - s * back + c * w * k, v.z - c * back - s * w * k]);
  if (on) { wheels.forEach((p, i) => { const q = v.sk?.[i]; if (!q) return; const L = dist2(p[0], p[1], q[0], q[1]); if (L > .3 && L < 5) skid(q, p, v.y + .035); }); if (!v.sk || dist2(wheels[0][0], wheels[0][1], v.sk[0][0], v.sk[0][1]) > .3) v.sk = wheels; } else v.sk = null;
  v.pf = (v.pf || 0) + (on ? dt * (13 + slip * 26) : 0); while (v.pf > 1) { v.pf--; const p = pick(wheels), R = () => Math.random() - .5; cloud(p[0] + R() * .4, v.y + .05, p[1] + R() * .4, R() * 2.2 - s * 1.4, 1.1 + Math.random() * 1.2, R() * 2.2 - c * 1.4, .34 + Math.min(slip, .9) * .55 + Math.random() * .3, .7 + Math.random() * .6); if (lv && Math.random() < .6) puff(p[0], v.y + .15, p[1], R() * 4 - s * 3, 2 + Math.random() * 2, R() * 4 - c * 3, .12, .3, lv > 1 ? puffC.l2 : puffC.l1); }
  if (boost) for (const p of wheels) puff(p[0] - s * .9, v.y + .42, p[1] - c * .9, -s * 5 + Math.random() - .5, .6, -c * 5 + Math.random() - .5, .2 + Math.random() * .12, .2, Math.random() < .5 ? puffC.fire : puffC.l2);
}
function updateDriveFx(dt, me) {
  const v = me.car, d = v?.d; let squeal = 0; if (v && d && !me.room) { const sl = Math.abs(d.beta), sp = Math.abs(d.u), hard = sp > 9 && Keys.Space && !d.drift && !UI.open; tyreFx(v, dt, sl, sp, d.drift ? driftLevel(d) : 0, d.boost > 0, hard); if (sp > 4) squeal = clamp((sl - .14) * 2.2, 0, 1) + (hard ? .5 : 0); }
  const o = Net.on ? Net.mate.car : null; if (o && o !== v && !me.room && !o.gone) { const k = Math.min(1, dt * 8), vx = (o.x - (o.px ?? o.x)) / dt, vz = (o.z - (o.pz ?? o.z)) / dt; o.fx_ = lerp(o.fx_ || 0, vx, k); o.fz_ = lerp(o.fz_ || 0, vz, k); const sp = Math.hypot(o.fx_, o.fz_), sl = sp > 4 && sp < 60 && o.v > 0 ? Math.abs(angDiff(Math.atan2(o.fx_, o.fz_), o.r)) : 0; tyreFx(o, dt, sl < 1.2 ? sl : 0, sp, 0, false, false); squeal = Math.max(squeal, clamp((sl - .14) * 2, 0, 1) * clamp(1 - dist2(o.x, o.z, me.x, me.z) / 60, 0, 1)); } if (o) { o.px = o.x; o.pz = o.z; }
  Snd.squeal(squeal); updateClouds(dt); puffs = puffs.filter(p => (p.t += dt) < p.life); puffs.forEach((p, i) => { p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vx *= 1 - 2 * dt; p.vz *= 1 - 2 * dt; const k = p.t / p.life; dum.position.set(p.x, p.y, p.z); dum.scale.setScalar(Math.max(.001, p.size * clamp((Math.hypot(p.x - camera.position.x, p.y - camera.position.y, p.z - camera.position.z) - 2) / 4, 0, 1) * Math.min(1, .35 + k * 2.4) * (k > .55 ? (1 - k) / .45 : 1))); dum.updateMatrix(); puffI.setMatrixAt(i, dum.matrix); puffI.setColorAt(i, p.col); });
  puffI.visible = SEE.out; puffI.count = puffs.length; puffI.instanceMatrix.needsUpdate = true; if (puffI.instanceColor) puffI.instanceColor.needsUpdate = true; if (skidDirty) { skidA.needsUpdate = true; skidDirty = false; }
}
