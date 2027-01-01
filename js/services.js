// Your life in numbers, the city rating, emergencies, the law, errands and the daily turnover.
let S_ = null;
const SAVE = 'citylife-maple-bay-1';
const newState = (name, look) => ({ v: 1, name, look, time: 8, cash: 450, bank: 0, loan: 0, energy: 90, hunger: 80, fun: 70, smarts: 0, fitness: 0, charm: 0, job: null, jobs: {}, deeds: 0, law: 100, homes: { studio: { rent: 1, furn: [] } }, home: 'studio', inv: {}, outfits: [0], outfit: 0, wear: 0, cars: [], car: null, guns: [], gun: null, owned: [], news: [], step: 0, met: 0, shifts: 0, ate: 0, helped: 0, promos: 0, pos: null, sound: true, music: true });
function saveGame() { if (!S_) return; S_.pos = Player.room ? { x: Player.room.p.gate.x, z: Player.room.p.gate.z } : { x: Player.x, z: Player.z }; S_.people = PEOPLE.map(n => [Math.round(n.friend), Math.round(n.prog), n.goal.id, n.job ? n.job.rank : -1]); try { localStorage.setItem(SAVE, JSON.stringify(S_)); } catch (e) { } }
function loadGame() { try { const s = JSON.parse(localStorage.getItem(SAVE)); return s && s.v === 1 ? s : null; } catch (e) { return null; } }
function restorePeople() { if (!S_.people) return; S_.people.forEach((q, i) => { const n = PEOPLE[i]; if (!n) return; n.friend = q[0]; n.prog = q[1]; n.goal = GOALS.find(g => g.id === q[2]) || n.goal; if (n.job && q[3] >= 0) n.job.rank = q[3]; }); for (const id in STAFF) { STAFF[id] = [null, null, null, null, null]; } for (const n of PEOPLE) if (n.job) STAFF[n.job.place][n.job.rank] = n; }

const day = () => Math.floor(S_.time / 24) + 1, hour = () => S_.time % 24;
const clockText = (h = hour()) => { const H = Math.floor(h), m = Math.floor((h - H) * 60 / 10) * 10; return `${(H % 24 + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${H % 24 < 12 ? 'AM' : 'PM'}`; };
function earn(n, why) { S_.cash += n; Snd.coin(); toast(`+${money(n)}${why ? ' ' + why : ''}`, 'good'); }
function pay(n) { if (S_.cash >= n) { S_.cash -= n; return true; } if (S_.cash + S_.bank >= n) { S_.bank -= n - S_.cash; S_.cash = 0; return true; } Snd.bad(); toast(`You need ${money(n)} for that`, 'bad'); return false; }
const charmNow = () => S_.charm + (OUTFITS[S_.outfit].charm || 0) + S_.wear;
const skillNow = k => k === 'charm' ? charmNow() : S_[k];
function gainSkill(k, n) { const a = Math.floor(S_[k]); S_[k] = Math.min(100, S_[k] + n); if (Math.floor(S_[k]) > a) toast(`${{ smarts: '🧠 Smarts', fitness: '💪 Fitness', charm: '✨ Charm' }[k]} is now ${Math.floor(S_[k])}`, 'info'); }
function need(k, n) { S_[k] = clamp(S_[k] + n, 0, 100); }
function passTime(h) { S_.time += h; S_.hunger = clamp(S_.hunger - h * 3, 0, 100); }

// ---------- City rating ----------
function rating() {
  const j = S_.job && S_.jobs[S_.job], best = Math.max(0, ...Object.values(S_.jobs).map(q => q.rank + 1)), fr = PEOPLE.reduce((a, n) => a + (n.friend >= 70 ? 3 : n.friend >= 40 ? 1.5 : n.friend >= 15 ? .4 : 0), 0), own = Object.entries(S_.homes).filter(([, h]) => h.own).map(([id]) => HOMES.find(h => h.id === id).price), worth = S_.cash + S_.bank - S_.loan + own.reduce((a, b) => a + b, 0);
  const r = { career: Math.min(250, best * 40 + (j ? 10 : 0) + S_.owned.length * 30), civic: Math.min(300, Math.round(S_.deeds)), friends: Math.min(200, Math.round(fr * 5)), home: Math.min(150, own.length * 25 + Math.round(Math.sqrt(Math.max(0, worth)) * .35)), law: Math.round(S_.law - 50) * 2 };
  r.total = clamp(r.career + r.civic + r.friends + r.home + Math.min(0, r.law) + (S_.law >= 95 ? Math.min(100, day() * 5) : 0), 0, 1000); r.clean = S_.law >= 95 ? Math.min(100, day() * 5) : 0; r.tier = TIERS.filter(t => r.total >= t[0]).pop()[1]; r.stars = clamp(r.total / 760 * 5, 0, 5); return r;
}
let lastTier = null;
function checkTier() { const r = rating(); if (lastTier && r.tier !== lastTier && TIERS.findIndex(t => t[1] === r.tier) > TIERS.findIndex(t => t[1] === lastTier)) { Snd.big(); toast(`The city now knows you as: ${r.tier}!`, 'good'); addNews(`${S_.name} is now a ${r.tier}.`); Player.pose('cheer', 2); } lastTier = r.tier; return r; }
function deed(n, why) { S_.deeds += n; if (why) toast(`⭐ ${why}`, 'good'); }
function addNews(t, heard) { if (!heard) Net.tell(t); S_.news.unshift({ d: day(), t }); S_.news.length = Math.min(S_.news.length, 40); }

// ---------- Milestones shown on the right of the screen ----------
const STEPS = [
  ['Say hello', 'Walk up to somebody and press E.', s => s.met > 0, 30], ['Grab a bite', 'Buy food at a café, grocer or restaurant, then eat it from your phone (Tab).', s => s.ate > 0, 30], ['Find work', 'Go inside any business and apply at the counter.', s => !!s.job, 60], ['First shift', 'Work a shift at your job.', s => s.shifts > 0, 80],
  ['Lend a hand', 'Help with an emergency, run an errand or pick up litter.', s => s.deeds >= 10, 100], ['Move up', 'Earn your first promotion.', s => s.promos > 0, 200], ['Good company', 'Reach friend level with somebody (40 hearts).', () => PEOPLE.some(n => n.friend >= 40), 150], ['Set of wheels', 'Buy any vehicle at Zoom Motors.', s => s.cars.length > 0, 200],
  ['A place of your own', 'Buy a home from Keystone Realty or at its front door.', s => Object.values(s.homes).some(h => h.own), 500], ['Management material', 'Reach the third rank of a career.', s => Object.values(s.jobs).some(j => j.rank >= 2), 600], ['The top floor', 'Reach the top rank of any career.', s => Object.values(s.jobs).some(j => j.rank >= 4), 2500], ['Own the block', 'Buy a business.', s => s.owned.length > 0, 3000], ['City Legend', 'Raise your city rating to City Legend.', () => rating().tier === 'City Legend', 10000]];
function checkSteps() { const s = STEPS[S_.step]; if (s && s[2](S_)) { S_.step++; Snd.good(); toast(`Milestone: ${s[0]}`, 'info'); earn(s[3], 'milestone reward'); } }

// ---------- Errands ----------
let errand = null; // {title, stage:{text, at():{x,z}, npc?, item?}, ...}
function startCourier() { const o = Object.values(WORLD.places).filter(p => hourIn(hour(), ...KINDS[p.kind].open)), a = pick(o), homes = WORLD.towers, b = pick(homes), d = dist2(a.door.x, a.door.z, b.door.x, b.door.z); errand = { kind: 'courier', title: 'Courier run', text: `Pick up a parcel outside ${a.name}`, at: () => a.door, b, pay: Math.round(22 + d * .13), until: S_.time + 3, got: false, from: a }; toast('📦 Courier run started. Follow the yellow marker.', 'info'); }
function startFavour(n) {
  const q = Math.random(); if (q < .4) { const id = pick(['coffee', 'flowers', 'novel', 'pizza', 'apple', 'muffin']), it = ITEMS[id], shop = Object.values(WORLD.places).find(p => p.kind === it.at[0]); errand = { kind: 'fetch', npc: n, item: id, title: `A favor for ${n.name}`, text: `Bring ${n.name} a ${it.n.toLowerCase()} (sold at ${shop.name})`, at: () => S_.inv[id] ? n : shop.door, pay: it.p + 20 }; return `Could you bring me a ${it.n.toLowerCase()}? ${shop.name} has the good ones. I will pay you back, and then some.`; }
  if (q < .7) { const m = pick(PEOPLE.filter(p => p !== n)); errand = { kind: 'message', npc: n, to: m, title: `A favor for ${n.name}`, text: `Take a note to ${m.name}`, at: () => m, pay: 28 }; return `Would you take this note to ${m.name}? I would go myself, but we are in the middle of a very silly argument.`; }
  const s = pick(WORLD.spots); errand = { kind: 'pet', npc: n, title: `A favor for ${n.name}`, text: `Look for ${n.name.split(' ')[0]}'s cat around ${s.name}`, at: () => errand.got ? n : s, pay: 35, spot: s }; spawnCat(s); return `My cat slipped out again. Somebody saw her near ${s.name}. Could you look? She is orange and very sure of herself.`;
}
let cat = null; function spawnCat(s) { if (cat) scene.remove(cat); const B = new Builder(); B.rbox(0, .16, 0, .2, .22, .46, .09, '#f09a45'); B.ball(0, .47, .24, .15, .14, .13, '#f09a45'); for (const k of [-1, 1]) { B.add(G.cyl(.05, .005, .1, 6), '#f09a45', { x: k * .09, y: .62, z: .24 }); B.ball(k * .055, .49, .35, .025, .035, .015, '#2b2433', { d: 0 }); for (const z of [-.14, .15]) B.cyl(k * .06, 0, z, .035, .035, .2, '#fff3e0'); } B.add(G.cap(.035, .32), '#f09a45', { y: .5, z: -.27, rx: -.3 }); cat = B.mesh(MAT.char); cat.position.set(s.x + 2, baseGround(s.x, s.z), s.z); scene.add(cat); }
function finishErrand(n, line) { const e = errand; errand = null; earn(e.pay, 'errand'); deed(6, 'Errand done'); gainSkill('charm', .6); if (n) { n.friend = Math.min(100, n.friend + 16); n.prog += 20; if (n.prog >= 100) { addNews(n.goal.done(n.name)); toast(`You helped ${n.name} ${n.goal.t}!`, 'good'); deed(12); finishGoal(n); } } return line; }

// ---------- Emergencies ----------
const fxBall = new THREE.SphereGeometry(1, 10, 8); const fxFlame = fxBall.clone(); { const p = fxFlame.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = y > 0 ? 1 - y * .55 : 1; p.setXYZ(i, p.getX(i) * k, y > 0 ? y * 1.9 : y, p.getZ(i) * k); } }
const mkInst = (n, mat, g = fxBall) => { const m = new THREE.InstancedMesh(g, mat, n); m.frustumCulled = false; m.count = 0; scene.add(m); return m; };
const flameI = mkInst(90, new THREE.MeshBasicMaterial({ color: '#ffffff' }), fxFlame), smokeI = mkInst(40, new THREE.MeshBasicMaterial({ color: '#57536b', transparent: true, opacity: .7 })), waterI = mkInst(140, new THREE.MeshBasicMaterial({ color: '#9fe4ff' })); const dum = new THREE.Object3D(), fcol = [new THREE.Color('#ff5a2b'), new THREE.Color('#ffa12b'), new THREE.Color('#ffe36b')];
let incident = null, nextIncident = 40, heat = 0, calm = 0, water = [];
const nowS = () => FXU.uTime.value;
const INC_TXT = { fire: '🔥 Fire reported', medical: '🚑 Somebody has collapsed', theft: '🚨 Robbery in progress' };
const thiefChar = () => makeChar({ skin: pick(SKINS), hair: 7, hairC: '#2b2230', acc: '#33303f', shirt: '#3c3c50', pants: '#2b2b3a', kind: 'casual', stripe: '#ffffff', mask: 1, shoes: '#ffffff' });
function startIncident(type) {
  if (incident || Net.guest) return; const me = Net.on && !Net.mate.room && (Player.room || Math.random() < .5) ? Net.mate : Player; type ||= pick(['fire', 'medical', 'theft', 'medical', 'fire', 'theft']); const near = a => a.map(q => [q, dist2((q.door || q).x, (q.door || q).z, me.x, me.z)]).filter(q => q[1] > 18).sort((p, q) => p[1] - q[1]).slice(0, 7).map(q => q[0]);
  if (type === 'fire') { const t = pick(near(WORLD.towers)), f = { x: Math.sin(t.face), z: Math.cos(t.face) }; incident = { type, x: t.door.x, z: t.door.z, hp: 100, f, h: Math.min(t.h, 14), w: Math.min(t.w || 15, 15), seeds: Array.from({ length: 30 }, () => [Math.random(), Math.random(), Math.random()]) }; incident.unit = dispatch('fire', WORLD.bays.fire, t.gate.x, t.gate.z, () => incident && (incident.arrived = nowS())); }
  else if (type === 'medical') { const o = near(PEOPLE.filter(n => n.state === 'walk' && !n.talking && !(n.ko > 0) && Math.abs(n.x) < 330 && n.z < 230)); if (!o.length) return; const n = pick(o); n.down = true; incident = { type, x: n.x, z: n.z, n }; incident.unit = dispatch('ambulance', WORLD.bays.hospital, n.x, n.z, () => incident && (incident.arrived = nowS())); }
  else { const p = WORLD.places[pick(['jewelry', 'jewelry2', 'bank', 'bank2', 'grocery'])], ch = thiefChar(); scene.add(ch.mesh); incident = { type, x: p.gate.x, z: p.gate.z, ch, yaw: 0, node: nearNode(p.gate.x, p.gate.z), last: -1, t0: nowS(), from: p }; incident.unit = dispatch('police', WORLD.bays.police, p.gate.x, p.gate.z, null); }
  incident.start = nowS(); announce(incident); Net.incident();
}
function announce(i) { const type = i.type; toast(`${INC_TXT[type]}${type === 'theft' ? ' at ' + i.from.name : ''}. Red marker on your map.`, 'bad'); Snd.tone(660, .2, 'square', .06); Snd.tone(880, .25, 'square', .06, .22);
}
function endIncident(byPlayer, msg, byMate) {
  const i = incident; if (Net.on) Net.send({ t: 'i-', by: byMate ? 1 : 0, msg: byMate || !byPlayer ? msg : '' }); incident = null; nextIncident = 60 + Math.random() * 70; if (i.ch) { scene.remove(i.ch.mesh); i.ch.mesh.geometry.dispose(); } if (i.unit && !i.unit.gone && i.type !== 'medical') sendHome(i.unit); if (byPlayer) reward(i, msg); else if (msg && !byMate) addNews(msg, true);
}
// Used by whoever helped: first aid, catching a thief, or a fire put out. In a shared city the host decides, and a friend close by shares the credit
function helpDone(I, mate) {
  if (!I || incident !== I || I.loaded) return; if (Net.guest) return Net.send({ t: 'done', k: I.type }); const m = Net.mate, by = mate ? Player : m, both = Net.on && !by.room && dist2(by.x, by.z, I.x, I.z) < 30;
  if (I.type === 'medical') { I.n.down = false; I.n.at = { x: I.n.x, z: I.n.z, gate: gateFor(I.n.x, I.n.z) }; I.n.state = 'hang'; I.n.until = S_.time + .2; if (I.unit && !I.unit.gone) sendHome(I.unit); } endIncident(!mate || both, I.type === 'medical' ? `${I.n.name} is back on their feet!` : 'You caught the thief!', !!mate || both);
}
function reward(i, msg) {
  { if (i.type === 'medical') { i.n.friend = Math.min(100, i.n.friend + 30); gainSkill('smarts', .5); } const svc = S_.job && KINDS[WORLD.places[S_.job].kind].service === i.type; S_.helped++; deed(22, msg); earn(svc ? 140 : 60, svc ? 'call-out pay' : 'thank-you from the city'); if (svc) { S_.jobs[S_.job].perf = Math.min(100, S_.jobs[S_.job].perf + 15); } addNews(`${S_.name} ${i.type === 'fire' ? 'helped put out a fire downtown.' : i.type === 'theft' ? 'stopped a robbery at ' + i.from.name + '.' : 'gave first aid to ' + i.n.name + '.'}`); Snd.good(); }
}
function spurt(x, y, z, tx, ty, tz, dt) { for (let k = 0; k < 3; k++) if (water.length < 138) { const T = .55 + Math.random() * .12; water.push({ x, y, z, vx: (tx - x) / T + (Math.random() - .5), vz: (tz - z) / T + (Math.random() - .5), vy: (ty - y) / T + 9.8 * T / 2 + (Math.random() - .5), t: T }); } }
function updateServices(dt) {
  const me = Player, t = nowS(), I = incident;
  if (Net.guest) { if (I) Net.incidentTick(I, dt); }
  else if (!I) { if (!UI.open || Net.on) nextIncident -= dt; if (nextIncident < 0 && ((!me.room && !heat) || (Net.on && !Net.mate.room))) startIncident(); }
  else if (I.type === 'fire') {
    const d = dist2(I.x, I.z, me.x, me.z); if (I.arrived) { I.hp -= 6 * dt; const u = I.unit; spurt(u.x, 2.6, u.z, I.x - I.f.x, 1 + Math.random() * I.h * .5, I.z - I.f.z); } if (me.spray && d < 17) { I.hp -= 13 * dt; I.help = (I.help || 0) + dt; } const M = Net.mate; if (M && M.spray && !M.room && dist2(I.x, I.z, M.x, M.z) < 18) { I.hp -= 13 * dt; I.mhelp = (I.mhelp || 0) + dt; }
    if (I.hp <= 0) { const a = (I.help || 0) > 2, b = (I.mhelp || 0) > 2; endIncident(a, a || b ? 'You helped put the fire out!' : 'Fire Station 7 put out a fire.', b); } }
  else if (I.type === 'medical') { if (I.arrived && t - I.arrived > 2.5 && !I.loaded) { I.loaded = true; const n = I.n; n.carried = true; I.unit.top = 24; I.unit.path = [...driveRoute(I.unit.x, I.unit.z, ...WORLD.bays.hospital), { x: WORLD.bays.hospital[0], z: WORLD.bays.hospital[1] }]; I.unit.done = c => { n.down = n.carried = false; const h = WORLD.places.hospital; n.at = h; n.state = 'inside'; n.visit = 'visit'; n.x = h.door.x; n.z = h.door.z; n.until = S_.time + 3; n.doing = 'recovering at the hospital'; c.remove(); }; endIncident(false, `${I.n.name} was taken to Maple Bay Hospital and is recovering.`); } }
  else if (I.type === 'theft') {
    const d = dist2(I.x, I.z, me.x, me.z), g = NAV.n[I.node], dx = g.x - I.x, dz = g.z - I.z, q = Math.hypot(dx, dz), sp = t - I.start < 3 ? 2 : 4.9; if (q < .5) { const o = NAV.e[I.node].map(e => e[0]).filter(k => k !== I.last), far = o.sort((a, b) => dist2(NAV.n[b].x, NAV.n[b].z, me.x, me.z) - dist2(NAV.n[a].x, NAV.n[a].z, me.x, me.z)); I.last = I.node; I.node = Math.random() < .6 ? far[0] : pick(o); } else { I.x += dx / q * sp * dt; I.z += dz / q * sp * dt; I.yaw += angDiff(I.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 8); }
    I.y_ = groundAt(I.x, I.z, .2); I.ch.mesh.position.set(I.x, I.y_, I.z); I.ch.mesh.rotation.y = I.yaw; I.ch.mesh.visible = SEE.out; animate(I.ch, dt, sp); const u = I.unit; if (!I.re || t - I.re > 3) { I.re = t; pursue(u, I.x, I.z); } if (t - I.start > 50 && dist2(u.x, u.z, I.x, I.z) < 11) endIncident(false, `Police caught a thief near ${I.from.name}.`); else if (t - I.start > 150) endIncident(false, `A thief got away from ${I.from.name}.`); }
  // flames, smoke, water
  let f = 0, s = 0; if (incident?.type === 'fire') { const J = incident, k = clamp(J.hp / 100, .15, 1); for (const q of J.seeds) { const ph = (t * (.8 + q[2] * .6) + q[0]) % 1, side = (q[0] - .5) * (J.w || 15), X = J.x - J.f.x * .7 + J.f.z * side, Z = J.z - J.f.z * .7 - J.f.x * side, Y = .3 + q[1] * J.h * .7; for (let c = 0; c < 3; c++) { const z = (1 - ph) * (1 - c * .28) * k * (.75 + q[2] * .6); dum.position.set(X + J.f.x * (.15 + c * .18), Y + ph * 2.4, Z + J.f.z * (.15 + c * .18)); dum.scale.set(z * 1.15, z * 1.25, z * 1.15); dum.updateMatrix(); flameI.setMatrixAt(f, dum.matrix); flameI.setColorAt(f++, fcol[c]); } if (s < 40) { const p2 = (t * .25 + q[1]) % 1; dum.position.set(X + p2 * 4, Y + 3 + p2 * 15, Z); dum.scale.setScalar((.5 + p2 * 2) * k); dum.updateMatrix(); smokeI.setMatrixAt(s++, dum.matrix); } } }
  flameI.count = SEE.out ? f : 0; smokeI.count = SEE.out ? s : 0; if (f) { flameI.instanceMatrix.needsUpdate = true; flameI.instanceColor.needsUpdate = true; smokeI.instanceMatrix.needsUpdate = true; }
  water = water.filter(w => (w.t -= dt) > -.02); water.forEach((w, i) => { w.vy -= 9.8 * dt; w.x += w.vx * dt; w.y += w.vy * dt; w.z += w.vz * dt; dum.position.set(w.x, w.y, w.z); dum.scale.setScalar(.15); dum.updateMatrix(); waterI.setMatrixAt(i, dum.matrix); }); waterI.count = water.length; waterI.instanceMatrix.needsUpdate = true;
  if (!me.room) for (const c of CARSET) if (c.siren) { const d = dist2(c.x, c.z, me.x, me.z); if (d < 110) { Snd.siren(.07 * (1 - d / 110)); break; } }
  updateHeat(dt);
}

// ---------- A new day ----------
function newDay() {
  const news = [], lines = []; peopleDay(news); for (const q of news.slice(0, 6)) addNews(q.t); for (const [id, h] of Object.entries(S_.homes)) if (h.rent) { const H = HOMES.find(q => q.id === id), c = rentOf(H); if (S_.cash + S_.bank >= c) { if (S_.cash >= c) S_.cash -= c; else { S_.bank -= c - S_.cash; S_.cash = 0; } lines.push(`Rent for ${H.name}: -${money(c)}`); } else { S_.loan += c; lines.push(`Rent for ${H.name} went on your tab: ${money(c)}`); } }
  if (S_.bank > 0) { const i = Math.floor(Math.min(S_.bank * .004, 400)); if (i) { S_.bank += i; lines.push(`Savings interest: +${money(i)}`); } } if (S_.loan > 0) { const i = Math.ceil(S_.loan * .01); S_.loan += i; lines.push(`Loan interest: -${money(i)}`); } for (const id of S_.owned) { const p = WORLD.places[id], c = Math.round(KINDS[p.kind].price * (.02 + Math.random() * .02)); S_.bank += c; lines.push(`${p.name} profit: +${money(c)}`); } S_.law = Math.min(100, S_.law + 4);
  toast(`Day ${day()}. ${lines.join('. ')}`, 'info'); saveGame();
}
const rentOf = h => Math.max(18, Math.round(h.price / 150));
