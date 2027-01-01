// The shape of Maple Bay. The streets are planned on a simple grid (u, v), then bent into curves (x, z).
// Anything that follows a street is worked out on the plan and bent afterwards, so roads, kerbs, traffic and maps always agree.
const RC = 5, RU = bx(RC), RIV = 21, BRIDGES = [1, 3, 5], BW = 10.6, DECK = 3.2, SC = 1.08, COAST = 223;
const NOROAD = new Set(['v1,0', 'h0,2', 'v2,2', 'v7,4', 'h7,4', 'h1,5']), RINGS = [[4, 3], [2, 1]], RR = 12.6, RI = 5;
function W(u, v) {
  const t = 1 - smooth(-30, 214, v);
  return [SC * u + t * (31 * Math.sin(v / 90 + .7) + 5 * Math.sin(u / 62 + v / 95)), COAST + (v - COAST) * SC + t * (30 * Math.sin(u / 100 + .35) + 5 * Math.sin(v / 70 + u / 120))];
}
// How the plan is stretched at a point: where one step along u and one step along v end up
function bend(u, v) { const e = .5, a = W(u + e, v), b = W(u - e, v), c = W(u, v + e), d = W(u, v - e); return [a[0] - b[0], a[1] - b[1], c[0] - d[0], c[1] - d[1]]; }
const turnAt = (u, v) => { const J = bend(u, v); return Math.atan2(J[2] - J[1], J[0] + J[3]); };
const headAt = (u, v, du, dv) => { const J = bend(u, v); return Math.atan2(J[0] * du + J[2] * dv, J[1] * du + J[3] * dv); };
const stretch = (u, v, du, dv) => { const J = bend(u, v); return Math.hypot(J[0] * du + J[2] * dv, J[1] * du + J[3] * dv); };
// Back from the world to the plan: a stored first guess, then an exact correction
const UN = { s: 8, x0: -440, z0: -400, nx: 111, nz: 82, t: null };
function newton(x, z, g, n) { for (let i = 0; i < n; i++) { const p = W(g[0], g[1]), J = bend(g[0], g[1]), ex = x - p[0], ez = z - p[1], D = J[0] * J[3] - J[2] * J[1]; g[0] += (ex * J[3] - ez * J[2]) / D; g[1] += (ez * J[0] - ex * J[1]) / D; if (ex * ex + ez * ez < 1e-7) break; } return g; }
function plan(x, z) {
  const q = UN; if (!q.t) { q.t = new Float32Array(q.nx * q.nz * 2); for (let j = 0; j < q.nz; j++) { let g = null; for (let i = 0; i < q.nx; i++) { const X = q.x0 + i * q.s, Z = q.z0 + j * q.s; g = newton(X, Z, g || [X / SC, COAST + (Z - COAST) / SC], 30); q.t[(j * q.nx + i) * 2] = g[0]; q.t[(j * q.nx + i) * 2 + 1] = g[1]; } } }
  const a = (x - q.x0) / q.s, b = (z - q.z0) / q.s, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i >= q.nx - 1 || j >= q.nz - 1) return z > 260 ? [x / SC, COAST + (z - COAST) / SC] : newton(x, z, [x / SC, COAST + (z - COAST) / SC], 12);
  const f = a - i, h = b - j, k = (j * q.nx + i) * 2, m = k + q.nx * 2, T = q.t, L = o => (T[k + o] * (1 - f) + T[k + 2 + o] * f) * (1 - h) + (T[m + o] * (1 - f) + T[m + 2 + o] * f) * h; return newton(x, z, [L(0), L(1)], 1);
}

// ---------- Which streets exist ----------
const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const vRoad = (i, r) => i >= 0 && i <= COLS && r >= 0 && r < ROWS && !NOROAD.has(`v${i},${r}`);
const hRoad = (c, j) => c >= 0 && c < COLS && j >= 0 && j <= ROWS && !(c === RC && !BRIDGES.includes(j)) && !NOROAD.has(`h${c},${j}`);
const hasRoad = (i, j, d) => d === 0 ? hRoad(i, j) : d === 1 ? vRoad(i, j) : d === 2 ? hRoad(i - 1, j) : vRoad(i, j - 1);
const ringAt = (i, j) => RINGS.some(q => q[0] === i && q[1] === j);
const exits = (i, j) => [0, 1, 2, 3].filter(d => hasRoad(i, j, d));
const hasLights = (i, j) => !ringAt(i, j) && exits(i, j).length > 2;
const deckH = (u, v) => { const d = Math.abs(u - RU); if (d >= 29) return 0; for (const j of BRIDGES) if (Math.abs(v - roadZ(j)) <= BW + .6) return DECK * (Math.cos(Math.PI * d / 29) + 1) / 2; return 0; };

// Height of the bare ground on the plan: streets 0, pavements .16, water below
function groundG(u, v) {
  const dr = Math.abs(u - RU); if (v < -COAST || Math.abs(u) > COLS * P / 2 + RW / 2) return dr < RIV ? -1.5 : .1;
  const gi = u / P + COLS / 2, gj = v / P + ROWS / 2, i = Math.round(gi), j = Math.round(gj), fx = Math.abs(gi - i) * P, fz = Math.abs(gj - j) * P;
  if (dr < 29) { if (BRIDGES.includes(j) && fz < BW) return deckH(u, v) + (fz < RW / 2 ? 0 : .16); return dr < RIV ? -1.5 : .16; }
  if (fx < 13 && fz < 13 && ringAt(i, j)) { const d = Math.hypot(fx, fz); if (d < RR) return d < RI ? .35 : 0; }
  const a = fx < RW / 2, b = fz < RW / 2; if (a && b) return 0; if (a) return vRoad(i, Math.floor(gj)) ? 0 : .16; if (b) return hRoad(Math.floor(gi), j) ? 0 : .16; return .16;
}
const MOUTH = RU * SC, MW = RIV * SC; // where the river meets the sea
function baseGround(x, z) {
  if (x > 1000) return 0; if (z > COAST) return z < 233 ? .16 : Math.abs(x - MOUTH) < MW ? -1.5 : .16 - (z - 233) * .034; const g = plan(x, z); return groundG(g[0], g[1]);
}
// Railings along the river and the bridges, and the edge of the map
function keepDry(p, r) {
  if (p.x > 1000) return false; if (p.z > COAST) { const d = p.x - MOUTH; if (Math.abs(d) >= MW + r) return false; if (p.z < 233 + r * .5 && Math.abs(d) < MW) { const z = clamp(p.z, COAST + r, 233 - r); const h = z !== p.z; p.z = z; return h; } if (p.z < 233) return false; p.x = MOUTH + (Math.sign(d) || 1) * (MW + r); return true; }
  const g = plan(p.x, p.z), d = g[0] - RU, R = r / SC; if (Math.abs(d) >= RIV + R) return false;
  const j = BRIDGES.find(q => Math.abs(g[1] - roadZ(q)) < BW); if (j != null) { if (Math.abs(d) > RIV) return false; const v = clamp(g[1], roadZ(j) - BW + R, roadZ(j) + BW - R); if (v === g[1]) return false; g[1] = v; } else if (g[1] > COAST - .5) return false; else g[0] = RU + (Math.sign(d) || 1) * (RIV + R); [p.x, p.z] = W(g[0], g[1]); return true;
}
function keepIn(p, z1 = 262) { if (p.x > 1000) return; if (p.z > COAST) { p.x = clamp(p.x, -345, 345); p.z = Math.min(p.z, z1); return; } const g = plan(p.x, p.z), u = clamp(g[0], -318, 318), v = Math.max(g[1], -246); if (u !== g[0] || v !== g[1]) [p.x, p.z] = W(u, v); }

// ---------- Finding the way by car ----------
const LANE = 2.6, lanePt = (i, j, d, out) => { const D = DIRS[d]; return { u: roadX(i) + D[0] * out - D[1] * LANE, v: roadZ(j) + D[1] * out + D[0] * LANE }; };
// A turn at a crossing, or the way round a roundabout. Returns the point on the plan at t from 0 to 1
function makeTurn(i, j, d0, d1) {
  const a = lanePt(i, j, d0, -8), b = lanePt(i, j, d1, 8), U = roadX(i), V = roadZ(j);
  if (ringAt(i, j)) { const A = Math.atan2(a.v - V, a.u - U), q = (d1 - d0 + 4) % 4; let B = Math.atan2(b.v - V, b.u - U); while (B >= A) B -= TAU; if (q === 1 && A - B > 3) B += TAU; const R = Math.hypot(8, LANE) + .3; return { d: d1, len: Math.abs(A - B) * R, at: t => { const w = lerp(A, B, t), k = 4 * t * (1 - t) * .6; return [U + Math.cos(w) * (R + k), V + Math.sin(w) * (R + k)]; } }; }
  const m = d0 === d1 ? { u: (a.u + b.u) / 2, v: (a.v + b.v) / 2 } : DIRS[d0][0] ? { u: b.u, v: a.v } : { u: a.u, v: b.v }; return { d: d1, len: Math.hypot(a.u - b.u, a.v - b.v) * (d0 === d1 ? 1 : 1.12), at: t => { const s = 1 - t; return [s * s * a.u + 2 * s * t * m.u + t * t * b.u, s * s * a.v + 2 * s * t * m.v + t * t * b.v]; } };
}
// The closest street. v: it runs north to south on the plan. side and r place a car at the kerb
function nearestRoad(x, z) {
  const g = plan(x, Math.min(z, COAST)); let b = null, m = 1e9; const gi = clamp(Math.round(g[0] / P + COLS / 2), 0, COLS), gj = clamp(Math.round(g[1] / P + ROWS / 2), 0, ROWS);
  for (let i = gi - 1; i <= gi + 1; i++) for (let r = gj - 2; r <= gj + 1; r++) if (vRoad(i, r)) { const v = clamp(g[1], roadZ(r), roadZ(r + 1)), d = Math.hypot(g[0] - roadX(i), g[1] - v); if (d < m) { m = d; b = { v: 1, i, j: r, pu: roadX(i), pv: v, side: Math.sign(g[0] - roadX(i)) || 1 }; } }
  for (let c = gi - 2; c <= gi + 1; c++) for (let j = gj - 1; j <= gj + 1; j++) if (hRoad(c, j)) { const u = clamp(g[0], roadX(c), roadX(c + 1)), d = Math.hypot(g[0] - u, g[1] - roadZ(j)); if (d < m) { m = d; b = { v: 0, i: c, j, pu: u, pv: roadZ(j), side: Math.sign(g[1] - roadZ(j)) || 1 }; } }
  [b.x, b.z] = W(b.pu, b.pv); return b;
}
// A parking spot at the kerb near a point, clear of crossings
function kerbSpot(x, z) { const n = nearestRoad(x, z), mid = n.v ? bz(n.j) : bx(n.i); let u = n.pu, v = n.pv; if (n.v) { v = clamp(v, mid - 17, mid + 17); u += n.side * 5.6; } else { u = clamp(u, mid - 17, mid + 17); v += n.side * 5.6; } const q = W(u, v); return { x: q[0], z: q[1], r: n.v ? headAt(u, v, 0, -n.side) : headAt(u, v, n.side, 0) }; }
function driveRoute(x, z, tx, tz) {
  const a = nearestRoad(x, z), b = nearestRoad(tx, tz), out = [], put = (u, v) => { const q = W(u, v); out.push({ x: q[0], z: q[1] }); }, run = (u0, v0, u1, v1) => { const n = Math.max(1, Math.round(Math.hypot(u1 - u0, v1 - v0) / 14)); for (let k = 1; k <= n; k++) put(lerp(u0, u1, k / n), lerp(v0, v1, k / n)); };
  const ends = n => n.v ? [[n.i, n.j], [n.i, n.j + 1]] : [[n.i, n.j], [n.i + 1, n.j]], off = (n, i, j) => Math.hypot(n.pu - roadX(i), n.pv - roadZ(j)); put(a.pu, a.pv);
  if (a.v === b.v && a.i === b.i && a.j === b.j) { run(a.pu, a.pv, b.pu, b.pv); return out; }
  const K = (i, j) => j * (COLS + 1) + i, D = new Map(), from = new Map(), todo = []; for (const [i, j] of ends(a)) { D.set(K(i, j), off(a, i, j)); todo.push([i, j]); } while (todo.length) { todo.sort((p, q) => D.get(K(...p)) - D.get(K(...q))); const [i, j] = todo.shift(), w = D.get(K(i, j)); for (const d of exits(i, j)) { const n = [i + DIRS[d][0], j + DIRS[d][1]], k = K(...n); if (D.has(k) && D.get(k) <= w + P) continue; D.set(k, w + P); from.set(k, [i, j, d]); todo.push(n); } }
  let end = ends(b).sort((p, q) => D.get(K(...p)) + off(b, ...p) - D.get(K(...q)) - off(b, ...q))[0]; const path = [end]; while (from.has(K(...path[0]))) { const f = from.get(K(...path[0])); path.unshift([f[0], f[1]]); }
  const dirOf = (u, v) => Math.abs(u) > Math.abs(v) ? (u > 0 ? 0 : 2) : v > 0 ? 1 : 3; let cu = a.pu, cv = a.pv, d = dirOf(roadX(path[0][0]) - cu, roadZ(path[0][1]) - cv);
  path.forEach(([i, j], k) => { const nx = path[k + 1], e = nx ? dirOf(nx[0] - i, nx[1] - j) : dirOf(b.pu - roadX(i), b.pv - roadZ(j)), A = lanePt(i, j, d, -8); if (Math.hypot(cu - roadX(i), cv - roadZ(j)) > 9) run(cu, cv, A.u, A.v); const T = makeTurn(i, j, d, e), n = ringAt(i, j) ? Math.ceil(T.len / 5) : 2; for (let q = 1; q <= n; q++) put(...T.at(q / n)); const B = lanePt(i, j, e, 8); cu = B.u; cv = B.v; d = e; });
  run(cu, cv, b.pu, b.pv); return out;
}
