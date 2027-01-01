// Playing together. One player hosts: the city (clock, residents, traffic, emergencies) runs on their computer.
// The other joins with a code. The two games talk straight to each other, on the same Wi-Fi or across the internet.
// Everyone keeps their own money, job, homes and friendships. Whatever arrives from the other side is checked before use.
// Most home networks connect directly. Strict ones (some phone hotspots, schools, offices) need a relay that passes the traffic along.
// To add one, get a free TURN account and put it here, for example: [{ urls: 'turn:relay.example.com:443', username: 'you', credential: 'password' }]
const RELAY = [];
const NETV = 'mp8', POSES = ['', 'sit', 'drive', 'wave', 'talk', 'work', 'lie', 'spray', 'air', 'cheer', 'aim', 'gun', 'hands', 'kick', 'push'], NN = v => Number.isFinite(+v) ? +v : 0, TXT = (v, n = 40) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n), r2 = v => Math.round(v * 100) / 100;
const ICE = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }, ...RELAY] } };
const Net = {
  on: false, guest: false, hosting: false, busy: '', err: '', code: '', peer: null, conn: null, fast: null, mate: null, ids: new Map(), n: 0, fresh: [], quiet: false, now: 0, seq: 0, rtt: 0, via: '', log: [],

  // ---------- Connecting ----------
  lib() { return window.Peer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'; s.integrity = 'sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu'; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => no(new Error('offline')); document.head.append(s); }); },
  say(busy, err = '') { this.busy = busy; this.err = err; this.redraw(); },
  fail(e) {
    const t = e?.type || e?.message, m = { 'peer-unavailable': 'No open game has that code. Check the code, and ask your friend to keep their game open.', offline: 'The connection helper could not load. Check your internet connection.', network: 'Could not reach the service that matches codes. Check your internet connection.', 'browser-incompatible': 'This browser cannot play together. Try Chrome or Edge.' }[t] || 'The connection did not work. Please try again.';
    if (this.on) return; if (this.hosting && this.code) return; this.reset(); this.say('', m);
  },
  async host() {
    this.reset(); this.say('Opening your game…'); try { await this.lib(); } catch (e) { return this.fail(e); } this.hosting = true;
    const open = k => { const A = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', code = Array.from(crypto.getRandomValues(new Uint8Array(6)), v => A[v % A.length]).join(''), p = this.peer = new Peer('citylife-maple-' + code, ICE); p.on('open', () => { if (this.peer !== p || this.code) return; this.code = code; if (!Game.on) begin(); this.say(''); this.panel(); }); p.on('connection', c => this.accept(c)); p.on('disconnected', () => { if (this.peer === p && !p.destroyed) setTimeout(() => { if (this.peer === p && !p.destroyed && p.disconnected) p.reconnect(); }, 3000); }); p.on('error', e => { if (this.peer !== p) return; if (e.type === 'unavailable-id' && k < 4 && !this.code) { p.destroy(); open(k + 1); } else this.fail(e); }); }; open(0);
  },
  accept(c) {
    const full = this.on || this.conn?.open; c.on('open', () => { if (full) { c.send({ t: 'no', why: 'That game already has two players.' }); setTimeout(() => c.close(), 800); return; } this.wire(c); });
  },
  async join(code) {
    code = TXT(code, 20).toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 6) return this.say('', 'A code has 6 letters and numbers.'); this.reset(); this.last = code; this.say('Looking for your friend…'); try { await this.lib(); } catch (e) { return this.fail(e); }
    const p = this.peer = new Peer(ICE); p.on('error', e => this.peer === p && this.fail(e)); p.on('open', () => { if (this.conn || this.peer !== p) return; const c = this.conn = p.connect('citylife-maple-' + code, { serialization: 'json', reliable: true }); c.on('open', () => { if (this.peer !== p) return; this.wire(c); this.send({ t: 'hello', v: NETV, n: PEOPLE.length, me: this.card() }); }); c.on('error', () => this.peer === p && this.fail({})); });
    this.timer = setTimeout(() => { if (!this.on && this.peer === p) { this.reset(); this.say('', 'Your friend was found, but the two networks would not connect. Strict networks block this. Try again, or have one of you switch to another Wi-Fi.'); } }, 25000);
  },
  wire(c) {
    this.conn = c; c.on('data', m => { if (this.conn !== c) return; try { this.hear(m); } catch (e) { console.error('net', e); } }); c.on('close', () => this.conn === c && this.drop()); c.on('error', () => { });
    // Positions go over a second, lossy channel: a late position is worth less than the next one
    try { const f = this.fast = c.peerConnection.createDataChannel('pos', { negotiated: true, id: 200, ordered: false, maxRetransmits: 0 }); f.onmessage = e => { if (this.conn !== c || !this.on) return; try { this.move(JSON.parse(e.data)); } catch (x) { console.error('net', x); } }; } catch (e) { this.fast = null; }
  },
  send(m) { if (this.conn?.open) this.conn.send(m); },
  quick(m) { const s = JSON.stringify(m); if (this.fast?.readyState === 'open') { if (this.fast.bufferedAmount < 60000) this.fast.send(s); } },
  card() { const homes = {}; for (const k in S_.homes) homes[k] = S_.homes[k].furn; return { name: S_.name, look: Player.look(S_.look), homes }; },
  reset() { clearTimeout(this.timer); const p = this.peer; this.peer = this.conn = this.fast = null; this.on = this.guest = this.hosting = false; this.code = ''; this.busy = ''; if (p) try { p.destroy(); } catch (e) { } },

  // ---------- Starting and ending a visit ----------
  meet(card) {
    const m = this.mate = { x: 0, wx: 0, y: .2, z: 0, yaw: 0, speed: 0, pose: '', room: null, car: null, buf: [], ping: performance.now(), homes: {}, parkQ: 0 }; this.dressMate(card); m.ch = makeChar(m.look); m.ch.mesh.visible = false; scene.add(m.ch.mesh); this.skew = null; this.seq = this.lastQ = this.lastW = 0; this.exp = S_.time; this.sk = this.gsk = 0; this.sent = {}; this.cardS = JSON.stringify(this.card()); this.T = { p: 0, w: 0, c: 0, g: 0, n: 0 }; this.bench = -1; this.talkN = null; this.hp = 0; this.on = true;
    this.ids.clear(); this.fresh = []; for (const v of CARSET) if (v.mode !== 'show') this.born(v); Ticker.start();
  },
  dressMate(c) {
    const L = c?.look || {}, col = (v, d) => /^#[0-9a-f]{6}$/i.test(v) ? v : d, m = this.mate; m.name = TXT(c?.name, 16) || 'Friend'; m.look = { skin: col(L.skin, SKINS[1]), hair: clamp(Math.floor(NN(L.hair)), 0, 7), hairC: col(L.hairC, HAIRS[1]), acc: col(L.acc, '#4aa3e0'), shirt: col(L.shirt, '#4aa8ff'), pants: col(L.pants, '#3d4d7a'), shoes: col(L.shoes, '#ffffff'), kind: ['casual', 'suit', 'dress', 'police', 'fire', 'doctor', 'apron'].includes(L.kind) ? L.kind : 'casual', glasses: !!L.glasses, mask: L.mask ? 1 : 0, jewel: NN(L.jewel) };
    const H = {}; for (const h of HOMES) if (Array.isArray(c?.homes?.[h.id])) H[h.id] = c.homes[h.id].filter(f => FURNITURE.some(q => q.id === f)); for (const id in H) if (!S_.homes[id] && JSON.stringify(H[id]) !== JSON.stringify(m.homes[id]) && ROOMS[id] && Player.room !== ROOMS[id]) dropRoom(id); m.homes = H; if (m.ch) reskin(m.ch, m.look);
  },
  furn(id) { return S_.homes[id]?.furn || this.mate?.homes[id] || []; },
  // The guest's own traffic and emergencies step aside for the host's
  arriveAt(w) {
    clearTimeout(this.timer); this.guest = true; const me = Player; if (!Game.on) begin(); closeUI(); me.getOut(); if (incident?.ch) { scene.remove(incident.ch.mesh); } incident = null; this.quiet = true; heat = 0; standDown(); for (const v of [...CARSET]) if (v.mode !== 'show' && v !== S_.car) v.remove(); this.quiet = false;
    for (const b of WORLD.benches) b.used = null; me.sit = null; for (const n of PEOPLE) { n.down = n.carried = false; n.bench = null; n.scare = 0; n.talking = 0; n.state = 'inside'; n.at = n.home; n.buf = []; n.path = null; }
    const t = NN(w.time), gap = (((t - S_.time) % 24) + 24) % 24; S_.time += gap; if (errand?.until) errand.until += gap; Game.day = day(); this.meet(w.me); this.off = S_.time - t; FXU.uTime.value = NN(w.u); this.litter(w.lit); me.leaveRoom(true);
    me.x = clamp(NN(w.x) + 1.6, -400, 400); me.z = clamp(NN(w.z) + .8, -350, 260); keepIn(me); me.y = groundAt(me.x, me.z, 1) + .05; collide(me, .4); pushOutOfCars(me, .5); me.yaw = me.cy = NN(w.r); updateCamera(.1, true); this.say(''); toast(`You joined ${this.mate.name}'s city. Press T to chat.`, 'good'); Snd.big();
  },
  drop(why) {
    const was = this.on, m = this.mate, g = this.guest, name = m?.name; clearTimeout(this.timer); this.on = false; const me = Player; if (!was) { if (this.hosting) { this.conn = this.fast = null; return; } if (this.peer) { this.reset(); this.say('', why || 'The connection closed. Please try again.'); } return; }
    if (me.ride) this.hop(); scene.remove(m.ch.mesh); m.ch.mesh.geometry.dispose(); for (const c of m.cops || []) { stunned.delete(c); scene.remove(c.ch.mesh); } this.mate = null; this.quiet = true; for (const v of [...CARSET]) if (v.net) { if (g && v.mode === 'parked' && !v.mate) { v.net = false; } else if (v === S_.car) { v.net = false; v.mode = 'parked'; } else v.remove(); } this.quiet = false; for (const b of WORLD.benches) if (b.used === 'mate') b.used = null; for (const n of PEOPLE) { n.held = false; n.buf = null; }
    this.ids.clear(); this.fresh = []; if (g) { if (incident) { if (incident.ch) scene.remove(incident.ch.mesh); incident = null; } nextIncident = 60; for (const b of WORLD.benches) if (b.used !== me) b.used = null; for (const n of PEOPLE) { n.down = n.carried = false; n.bench = null; } this.guest = false; placePeople(); spawnTraffic(46); this.reset(); } else { this.conn = this.fast = null; if (!this.hosting) this.reset(); }
    if (!Game.leaving) { toast(why || `${name} left the city`, 'info'); Ticker.stop(); this.redraw(); }
  },
  leave() { this.send({ t: 'bye' }); const c = this.conn, was = this.on; this.hosting = false; if (was) this.drop('You are playing on your own again'); setTimeout(() => { try { c && c.close(); } catch (e) { } }, 250); const p = this.peer; this.peer = null; this.code = ''; setTimeout(() => { try { p && p.destroy(); } catch (e) { } }, 400); this.conn = null; this.say(''); },

  // ---------- Things that must arrive: events ----------
  hear(m) {
    if (!m || typeof m !== 'object') return; const M = this.mate, me = Player; if (M) M.ping = performance.now();
    if (!this.on) {
      if (m.t === 'no') { const w = TXT(m.why, 120); this.reset(); this.say('', w); }
      else if (m.t === 'hello' && this.hosting) { if (m.v !== NETV || m.n !== PEOPLE.length) return this.send({ t: 'no', why: 'Your two copies of the game are different versions. Share the newest copy with your friend and try again.' }); this.guest = false; this.meet(m.me); const p = me.room ? me.room.p.gate : me; this.send({ t: 'hi', me: this.card(), time: S_.time, u: FXU.uTime.value, x: p.x, z: p.z, r: me.yaw, lit: this.litterList() }); this.people(true); if (incident) this.incident(); if (UI.open && $('mp')) closeUI(); toast(`${this.mate.name} joined your city. Press T to chat.`, 'good'); Snd.big(); }
      else if (m.t === 'hi' && !this.hosting) this.arriveAt(m); return;
    }
    const v = m.id != null && this.ids.get(String(m.id)), n = PEOPLE[m.i];
    switch (m.t) {
      case 'bye': return this.drop(`${M.name} left the city`);
      case 'me': return this.dressMate(m.me);
      case 'chat': M.say = { t: TXT(m.s, 120), to: performance.now() + 7000 }; this.line(M.name, M.say.t); Snd.talk(); return;
      case 'pose': if (['wave', 'cheer'].includes(m.p)) { M.pz = m.p; M.pzT = 2; } return;
      case 'five': M.pz = 'cheer'; M.pzT = 1.4; me.pose('cheer', 1.4); need('fun', 6); Snd.good(); toast(`🙌 High five with ${M.name}!`, 'good'); return;
      case 'give': { const a = Math.floor(clamp(NN(m.n), 0, 1e6)); if (a) earn(a, `from ${M.name}`); return; }
      case 'gift': if (Object.hasOwn(ITEMS, m.k)) { S_.inv[m.k] = (S_.inv[m.k] || 0) + 1; Snd.good(); toast(`${ITEMS[m.k].i} ${M.name} gave you: ${ITEMS[m.k].n}`, 'good'); } return;
      case 'news': addNews(TXT(m.s, 140), true); toast('📰 ' + TXT(m.s, 140), 'info'); return;
      case 'ping': return this.send({ t: 'pong', k: m.k }); case 'pong': this.rtt = Math.round(performance.now() - NN(m.k)); return;
      case 'v+': for (const q of Array.isArray(m.l) ? m.l : []) this.carIn(q); return;
      case 'v-': if (v) { if (me.ride === v) this.hop(); if (me.car === v) me.exitCar(); if (M.car === v) M.car = null; if (S_.car === v) S_.car = null; this.quiet = true; v.remove(); this.quiet = false; this.ids.delete(v.id); } return;
      case 'take': if (v) { if (me.car === v) { if (!this.guest) return this.send({ t: 'deny', id: v.id }); this.mute = true; me.exitCar(); this.mute = false; } v.net = true; v.siren = false; v.mode = 'mate'; v.buf = []; M.car = v; } return;
      case 'deny': if (v && me.car === v) { this.mute = true; me.exitCar(); this.mute = false; v.net = true; v.mode = 'mate'; v.buf = []; toast(`${M.name} got there first`, 'info'); } return;
      case 'park': if (v && me.car !== v) { Object.assign(v, { x: NN(m.x), z: NN(m.z), r: NN(m.r), y: NN(m.y), v: 0, lean: 0, mode: 'parked', buf: [] }); if (M.car === v) M.car = null; M.parkQ = NN(m.q); } return;
      case 'bench': { for (const b of WORLD.benches) if (b.used === 'mate') b.used = null; const b = WORLD.benches[m.k]; if (b && !b.used) b.used = 'mate'; return; }
      case 'lit': { const l = WORLD.litter[m.k]; if (l) l.visible = false; return; }
      case 'litter': return this.litter(m.l);
      case 'done': if (!this.guest && incident && incident.type === m.k && ['medical', 'theft'].includes(m.k)) helpDone(incident, true); return;
      case 'skip': if (!this.guest) { const d = clamp(NN(m.h), 0, 24); S_.time += d; this.exp += d; this.gsk += d; if (errand?.until) errand.until += d; if (d > .4) toast(`🕒 ${M.name} moved the clock on to ${clockText()}`, 'info'); } return;
      case 'staff': if (!this.guest && WORLD.places[m.k]) callStaff(m.k); return;
      case 'talk': if (!this.guest) for (const q of PEOPLE) q.held = q === n; return;
      case 'scare': if (!this.guest && n && !n.down) { n.scare = 2.2; n.scareBy = M; if (n.bench) { n.bench.used = null; n.bench = null; } } return;
      case 'shot': if (Object.hasOwn(GUNS, m.g) && Array.isArray(m.o) && Array.isArray(m.e)) { const at = a => Array.isArray(a) ? [0, 1, 2].map(k => clamp(NN(a[k]), -900, 9000)) : [0, 0, 0], rm = me.room ? me.room.p.id : 0, o = at(m.o), d = Math.hypot(o[0] - me.x, o[2] - me.z); if ((m.r || 0) === rm) { if (M.ch) M.ch.recoil = 1; shotFx(m.g, o, m.e.slice(0, 9).map(at), clamp(1 - d / 220, .05, .9), !!rm); } } return;
      case 'ms': return Shop.hear(m.k, m.v); case 'mj': return Shop.hearJob(m); case 'mx': if (Shop.job) { const g = S_.garage; g.job = null; g.D = {}; } return;
      case 'hs': return Heist.hear(m.b, m.s);
      case 'bang': if (!this.guest) scarePeople(NN(m.x), NN(m.z), M); return;
      case 'ko': if (!this.guest && n && !n.safe && !n.down && !(n.ko > 0)) koPerson(n, [clamp(NN(m.x), -2, 2), 0, clamp(NN(m.z), -2, 2)]); return;
      case 'hitc': { const u = SQ.find(u => u.of && u.k === m.i); if (u && !(u.of.ko > 0)) hurtCop(u.of, clamp(NN(m.d), 0, 400), [clamp(NN(m.dx), -2, 2), 0, clamp(NN(m.dz), -2, 2)]); return; }
      case 'boom': if (Object.hasOwn(CARLEN, m.type) && /^#[0-9a-f]{6}$/i.test(m.col)) blowUp({ type: m.type, col: m.col, x: NN(m.x), y: NN(m.y), z: NN(m.z), r: NN(m.r) }); return;
      case 'pp': if (this.guest) for (const q of Array.isArray(m.l) ? m.l : []) this.personIn(q); return;
      case 'i+': if (this.guest) this.incidentIn(m); return;
      case 'i-': if (this.guest && incident) { const i = incident; incident = null; if (i.ch) { scene.remove(i.ch.mesh); i.ch.mesh.geometry.dispose(); } if (m.by) reward(i, TXT(m.msg, 120)); else if (m.msg) addNews(TXT(m.msg, 140)); } return;
    }
  },
  incident() { const I = incident; if (!this.on || this.guest || !I) return; this.send({ t: 'i+', k: I.type, x: r2(I.x), z: r2(I.z), h: I.h, f: I.f, hp: I.hp, n: I.n?.id, from: I.from?.id, unit: I.unit?.id }); },
  incidentIn(m) {
    if (incident?.ch) scene.remove(incident.ch.mesh); const I = incident = { type: m.k, x: NN(m.x), z: NN(m.z), hp: NN(m.hp), yaw: 0, buf: [], start: nowS(), uid: String(m.unit) }; if (m.k === 'fire') { I.h = clamp(NN(m.h), 2, 20); I.f = { x: NN(m.f?.x), z: NN(m.f?.z) }; I.seeds = Array.from({ length: 30 }, () => [Math.random(), Math.random(), Math.random()]); } else if (m.k === 'medical' && PEOPLE[m.n]) I.n = PEOPLE[m.n]; else if (m.k === 'theft' && WORLD.places[m.from]) { I.from = WORLD.places[m.from]; I.ch = thiefChar(); scene.add(I.ch.mesh); } else { incident = null; return; } announce(I);
  },
  incidentTick(I, dt) { if (I.type === 'fire' && I.arrived) { const u = this.ids.get(I.uid); if (u) spurt(u.x, 2.6, u.z, I.x - I.f.x, 1 + Math.random() * I.h * .5, I.z - I.f.z); } if (I.type === 'theft') { const s = this.at(I.buf, 220), x0 = I.x, z0 = I.z; if (s) { I.x = s[1]; I.z = s[2]; I.yaw = s[3]; } I.ch.mesh.position.set(I.x, groundAt(I.x, I.z, .2), I.z); I.ch.mesh.rotation.y = I.yaw; I.ch.mesh.visible = SEE.out; animate(I.ch, dt, Math.min(6, dist2(x0, z0, I.x, I.z) / dt)); } },
  litterList() { return WORLD.litter.map(l => l.visible ? [r2(l.position.x), r2(l.position.z)] : 0); },
  litter(a) { if (!Array.isArray(a)) return; WORLD.litter.forEach((l, i) => { const q = a[i]; l.visible = !!q; if (q) l.position.set(NN(q[0]), .17, NN(q[1])); }); },
  newDay() { if (this.on && !this.guest) this.send({ t: 'litter', l: this.litterList() }); },
  tell(t) { if (this.on && t.startsWith(S_.name)) this.send({ t: 'news', s: t }); },

  // ---------- Vehicles: whoever moves one sends it, the other side follows ----------
  born(v) { if (!this.on || this.quiet || v.mode === 'show') return; v.id = (this.guest ? 'g' : 'h') + ++this.n; v.net = false; this.ids.set(v.id, v); this.fresh.push(v); },
  dead(v) { if (!this.on || this.quiet || !v.id) return; this.ids.delete(v.id); this.send({ t: 'v-', id: v.id }); },
  carIn(q) { if (!Array.isArray(q)) return; const [id, type, col, x, z, r, y, mode, model, own] = q; if (!Object.hasOwn(CARLEN, type) || !/^#[0-9a-f]{6}$/i.test(col) || this.ids.has(String(id)) || this.ids.size > 400) return; this.quiet = true; const v = new Vehicle(type, col, NN(x), NN(z), NN(r), ['traffic', 'route', 'parked'].includes(mode) ? mode : 'mate'); this.quiet = false; v.y = NN(y); v.id = String(id); v.net = true; v.buf = []; v.mate = !!own; const c = CARS.find(k => k.id === model); if (c) v.model = c; this.ids.set(v.id, v); if (v.mode === 'mate') this.mate.car = v; },
  carTick(v) { if (v.mode === 'parked') return; const s = this.at(v.buf, v.mode === 'mate' ? 120 : 220); if (!s) return; v.x = s[1]; v.z = s[2]; v.r = s[3]; v.v = s[4]; v.lean = s[6] || 0; if (v.mode === 'mate') { v.y = s[5]; v.slope = v.y > .3 ? slopeAt(v) : 0; } else hill(v, Math.max(0, baseGround(v.x, v.z))); },
  take(v) { if (!this.on || !v.id) return; v.net = false; v.buf = null; this.send({ t: 'take', id: v.id }); },
  park(v) { if (this.on && v.id && !this.mute) this.send({ t: 'park', id: v.id, x: r2(v.x), z: r2(v.z), r: r2(v.r), y: r2(v.y), q: this.seq }); },
  driving(v) { return this.on && v.net && v.mode === 'mate' && this.mate.car === v; },
  ride(v) { const me = Player; me.ride = v; me.sit = null; Snd.click(); toast(`Riding with ${this.mate.name}. Press F to get out.`, 'info'); },
  hop() { const v = Player.ride; Player.ride = null; if (v) Player.stepOut(v); },
  rideTick(dt) {
    const me = Player, v = me.ride, cm = me.ch.mesh; if (!this.driving(v) || v.gone) return this.hop(); this.carTick(v); me.x = v.x; me.z = v.z; me.y = v.y; me.yaw = v.r; me.speed = 0; const sc = v.type === 'scooter'; cm.visible = sc; if (sc) { cm.position.set(v.x - Math.sin(v.r) * .85, v.y + .46, v.z - Math.cos(v.r) * .85); cm.rotation.y = v.r; animate(me.ch, dt, 0, 'drive'); }
    me.lookT = Math.max(0, (me.lookT || 0) - dt); if (!me.lookT && Math.abs(v.v) > 2) me.cy += angDiff(me.cy, v.r) * Math.min(1, dt * 3);
  },

  // ---------- Residents ----------
  closest(n, me, room) { const a = room ? 99 : dist2(n.x, n.z, me.x, me.z), m = this.on && !this.mate.room ? this.mate : null, b = m ? dist2(n.x, n.z, m.x, m.z) : 999; return b < a ? [b, m] : [a, me]; },
  people(all) { const out = []; for (const n of PEOPLE) { const st = n.carried ? 'carried' : n.down || n.ko > 0 && n.state !== 'inside' ? 'down' : n.scare > 0 ? 'walk' : n.state, at = st === 'inside' && n.at && WORLD.places[n.at.id] === n.at ? n.at.id : 0, rec = [n.id, st, at, st === 'inside' ? n.visit || 0 : 0, n.doing, st === 'sit' && n.bench ? WORLD.benches.indexOf(n.bench) : -1], s = rec.join('|'); if (all || n.sentS !== s) { n.sentS = s; out.push(rec); } } for (let i = 0; i < out.length; i += 40) this.send({ t: 'pp', l: out.slice(i, i + 40) }); },
  personIn(q) { const n = Array.isArray(q) && PEOPLE[q[0]]; if (!n || !['walk', 'sit', 'hang', 'inside', 'down', 'carried'].includes(q[1])) return; if (n.bench) { if (n.bench.used === n) n.bench.used = null; n.bench = null; } n.down = q[1] === 'down' || q[1] === 'carried'; n.carried = q[1] === 'carried'; n.state = q[1]; n.at = WORLD.places[q[2]] || n.home; n.visit = TXT(q[3], 8); n.doing = TXT(q[4], 60); if (n.state === 'inside') { const d = n.at.door; n.x = d.x; n.z = d.z; n.buf = []; } const b = WORLD.benches[q[5]]; if (b) { n.bench = b; if (!b.used) b.used = n; } },
  personTick(n, me, room) { if (n.scare > 0) n.scare -= 1 / 60; if (n.carried) return [0, '', false]; const s = this.at(n.buf || [], 220); if (!s) return [0, '', false]; n.x = s[1]; n.z = s[2]; n.yaw = s[3]; let pose = POSES[s[5]] || ''; if (n.down) pose = 'lie'; else if (n.state === 'walk' && n.friend >= 40 && !room && !me.car && dist2(n.x, n.z, me.x, me.z) < 5) pose = 'wave'; return [s[4], pose, SEE.out]; },

  // ---------- Positions ----------
  push(b, f) { const l = b[b.length - 1]; if (l && f[0] <= l[0]) return; b.push(f); if (b.length > 14) b.shift(); },
  // Where something was a moment ago, blended between the two nearest updates. Index 3 is always an angle.
  at(b, delay) { if (!b || !b.length) return null; const t = this.now - this.skew - delay; while (b.length > 2 && b[1][0] <= t) b.shift(); const a = b[0], c = b[1]; if (!c) return a; if (dist2(a[1], a[2], c[1], c[2]) > 30) return t < c[0] ? a : c; const k = clamp((t - a[0]) / (c[0] - a[0]), 0, 1 + Math.min(1.2, 200 / (c[0] - a[0]))); return c.map((v, i) => i === 3 ? a[3] + angDiff(a[3], v) * k : i === 5 && !(c.length > 6) ? (k < .5 ? a[5] : v) : a[i] + (v - a[i]) * k); },
  move(m) {
    const M = this.mate, now = performance.now(), t = NN(m.c); if (!M) return; M.ping = now; this.skew = this.skew == null ? now - t : Math.min(this.skew + .05, now - t); if (this.skew < now - t - 3000) this.skew = now - t;
    if (Array.isArray(m.p)) {
      if (m.q <= this.lastQ) return; this.lastQ = m.q; const p = m.p.map(NN), room = m.r && placeById(m.r) ? m.r : null; if (room !== M.room) { M.room = room; M.buf = []; } this.push(M.buf, [t, p[0], p[2], p[3], p[1], 0, p[4]]); M.pose = POSES[p[5]] || ''; M.flags = p[6]; M.gun = GUNIDS[p[7] - 1] || null; M.aim = clamp(p[8] || 0, -1.3, 1.3); M.bag = clamp(p[9] || 0, 0, 2); M.ol = Array.isArray(m.o) ? m.o.slice(0, 8).map(q => Array.isArray(q) ? q.map(NN) : [0, 0, 0, 0, 0]) : [];
      const v = Array.isArray(m.v) && m.q > M.parkQ && this.ids.get(String(m.v[0])); if (v && Player.car !== v) { const q = m.v.map(NN); v.net = true; v.mode = 'mate'; M.car = v; v.buf ||= []; this.push(v.buf, [t, q[1], q[2], q[3], q[4], q[5], q[6]]); } else if (!v && !m.v) M.car = null;
    } else if (m.w) {
      for (const q of Array.isArray(m.l) ? m.l : []) { const v = this.ids.get(String(q[0])); if (v && v.net && v.mode !== 'mate') { const a = q.map(NN); if (v.mode === 'parked') v.mode = 'route'; v.siren = !!a[5]; this.push(v.buf ||= [], [t, a[1], a[2], a[3], a[4], .02, 0]); } }
      if (this.guest) {
        for (const q of Array.isArray(m.h) ? m.h : []) { const n = PEOPLE[q[0]]; if (n && n.buf) { const a = q.map(NN); this.push(n.buf, [t, a[1], a[2], a[3], a[4], a[5]]); } } if (m.w <= this.lastW) return; this.lastW = m.w;
        this.skipped(); const want = NN(m.T) + this.off + this.sk - NN(m.s), d = want - S_.time; if (Math.abs(d) > .03) { S_.time = want; this.exp = want; if (errand?.until) errand.until += d; if (d > .4) toast(`🕒 ${M.name} moved the clock on to ${clockText()}`, 'info'); } const u = NN(m.u) - FXU.uTime.value; if (Math.abs(u) > .25) FXU.uTime.value += u; const I = incident; if (I && Array.isArray(m.i)) { I.hp = NN(m.i[3]); I.arrived = !!m.i[4]; I.loaded = !!m.i[5]; if (I.type === 'theft') this.push(I.buf, [t, NN(m.i[0]), NN(m.i[1]), NN(m.i[2])]); else { I.x = NN(m.i[0]); I.z = NN(m.i[1]); } }
      }
    }
  },
  tick(dt) {
    if (!this.on) return; const me = Player, M = this.mate, T = this.T, now = this.now = performance.now(); if (now - M.ping > 15000) return this.drop(`The connection to ${M.name} was lost`);
    // A jump in my own clock means I slept, worked or studied, so the shared clock moves too
    this.skipped();
    if (this.fresh.length) { const l = this.fresh.filter(v => !v.gone).map(v => [v.id, v.type, v.col, r2(v.x), r2(v.z), r2(v.r), r2(v.y), v.mode, v.model?.id || 0, v.mine ? 1 : 0]); this.fresh = []; for (let i = 0; i < l.length; i += 40) this.send({ t: 'v+', l: l.slice(i, i + 40) }); }
    if ((T.p -= dt) < 0) { T.p = .05; const r = me.room, v = me.car, o = SQ.filter(u => u.of).map(u => [r2(u.of.x - (r ? r.x : 0)), r2(u.of.z), r2(u.of.yaw), u.of.ko > 0 ? 1 : 0, u.k]); this.quick({ c: Math.round(now), q: ++this.seq, p: [r2(me.x - (r ? r.x : 0)), r2(me.y), r2(me.z), r2(me.yaw), r2(me.speed), Math.max(0, POSES.indexOf(me.shown || '')), (me.spray ? 1 : 0) + (me.ride ? 2 : 0), GUNIDS.indexOf(Gun.id) + 1, r2(-me.cp), Heist.gear || Heist.loot ? r2(1 + Heist.full) : 0], r: r ? r.p.id : 0, v: v ? [v.id, r2(v.x), r2(v.z), r2(v.r), r2(v.v), r2(v.y), r2(v.lean)] : 0, o }); }
    if ((T.w -= dt) < 0) {
      T.w = .1; const k = this.wn = (this.wn || 0) + 1, slow = k % 10 === 0, far = (x, z, R) => dist2(x, z, M.x, M.z) > R, l = [], h_ = []; for (const v of CARSET) if (!v.net && v.id && (v.mode === 'traffic' || v.mode === 'route') && (slow || !far(v.x, v.z, 240))) l.push([v.id, r2(v.x), r2(v.z), r2(v.r), r2(v.v), v.siren ? 1 : 0]);
      const m = { w: k, c: Math.round(now), l }; if (!this.guest) { for (const n of PEOPLE) if ((n.state !== 'inside' || n.down) && !n.carried && (slow || !far(n.x, n.z, 185))) h_.push([n.id, r2(n.x), r2(n.z), r2(n.yaw), r2(n.sp || 0), Math.max(0, POSES.indexOf(n.ps || ''))]); const I = incident; Object.assign(m, { h: h_, T: S_.time, s: this.gsk, u: r2(FXU.uTime.value), i: I ? [r2(I.x), r2(I.z), r2(I.yaw || 0), r2(I.hp || 0), I.arrived ? 1 : 0, I.loaded ? 1 : 0] : 0 }); } this.quick(m);
    }
    if (!this.guest && (T.g -= dt) < 0) { T.g = .25; this.people(); }
    if ((T.c -= dt) < 0) { T.c = 1; const s = JSON.stringify(this.card()); if (s !== this.cardS) { this.cardS = s; this.send({ t: 'me', me: this.card() }); } }
    if ((T.n -= dt) < 0) { T.n = 3; this.send({ t: 'ping', k: Math.round(now) }); this.route(); }
    const b = me.sit ? WORLD.benches.indexOf(me.sit) : -1; if (b !== this.bench) { this.bench = b; this.send({ t: 'bench', k: b }); } if (this.guest) { const q = UI.open ? PEOPLE.find(n => n.talking) || null : null; if (q !== this.talkN) { this.talkN = q; this.send({ t: 'talk', i: q ? q.id : -1 }); } }
    this.mateTick(dt, M, me);
  },
  skipped() { const d = Math.min(24, S_.time - this.exp); this.exp = S_.time; if (d > .004 && this.guest) { this.sk += d; this.send({ t: 'skip', h: d }); } },
  mateTick(dt, M, me) {
    const s = this.at(M.buf, 120), same = (me.room ? me.room.p.id : null) === M.room, here = M.room ? SEE.room?.p.id === M.room : SEE.out, ch = M.ch, cm = ch.mesh; if (s) { M.x = s[1]; M.z = s[2]; M.yaw = s[3]; M.y = s[4]; M.speed = s[6]; } const X = M.room ? (here ? SEE.room.x + M.x : 0) : M.x; M.wx = X; let pose = M.pose, show = !!s && here, sp = M.speed; const ride = M.flags & 2, v = ride ? me.car : M.car; M.spray = M.flags & 1;
    if ((M.pzT -= dt) > 0 && !pose) pose = M.pz; if (ride || M.car) { show = show && v?.type === 'scooter'; pose = 'drive'; sp = 0; if (show) { const k = ride ? .85 : .4; cm.position.set(v.x - Math.sin(v.r) * k, v.y + .42, v.z - Math.cos(v.r) * k); cm.rotation.y = v.r; } } else { cm.position.set(X, M.y, M.z); cm.rotation.y = M.yaw; }
    cm.visible = show && (!!M.room || dist2(M.x, M.z, Door.view.out.x, Door.view.out.z) < 260); holdGun(ch, M.gun); holdBag(ch, M.bag); ch.aim = M.aim; gunTick(ch, dt); if (cm.visible) animate(ch, dt, sp, pose); M.near = same && dist2(X, M.z, me.x, me.z) < 7; if (M.near && !UI.open) need('fun', dt * .12);
    if (M.spray && incident?.type === 'fire' && !me.room) { const I = incident; spurt(M.x + Math.sin(M.yaw) * .6, M.y + 1, M.z + Math.cos(M.yaw) * .6, I.x - I.f.x + Math.random() * 3 - 1.5, 1 + Math.random() * I.h * .5, I.z - I.f.z + Math.random() * 3 - 1.5); }
    M.cops ||= []; const ol = same ? M.ol || [] : []; for (let i = 0; i < Math.max(ol.length, M.cops.length); i++) { const o = ol[i]; let c = M.cops[i]; if (!o) { if (c) { c.on = false; c.ch.mesh.visible = false; c.ko = 0; } continue; } if (!c) { c = M.cops[i] = { ch: makeChar(copLook()), x: 0, z: 0, y: 0, yaw: 0 }; scene.add(c.ch.mesh); holdGun(c.ch, 'pistol'); } const X = o[0] + (me.room ? me.room.x : 0), k = !c.on || dist2(c.x, c.z, X, o[1]) > 20 ? 999 : 9, x0 = c.x, z0 = c.z; c.on = true; c.i = o[4]; c.x = damp(c.x, X, k, dt); c.z = damp(c.z, o[1], k, dt); c.y = me.room ? 0 : groundAt(c.x, c.z, .2); c.yaw = o[2]; c.ko = o[3] ? 1 : 0; if (c.ko) stunned.add(c); const v = k > 99 ? 0 : Math.min(6, dist2(x0, z0, c.x, c.z) / dt); c.ch.mesh.visible = true; c.ch.mesh.position.set(c.x, c.y, c.z); c.ch.mesh.rotation.y = c.yaw; gunTick(c.ch, dt); animate(c.ch, dt, v, c.ko ? 'lie' : v < 1 ? 'aim' : ''); }
  },
  async route() { try { const st = await this.conn.peerConnection.getStats(); let pr = null; const c = {}; st.forEach(s => { if (s.type === 'candidate-pair' && s.nominated && s.state === 'succeeded') pr = s; if (s.type === 'local-candidate' || s.type === 'remote-candidate') c[s.id] = s; }); if (pr) { const a = c[pr.localCandidateId]?.candidateType, b = c[pr.remoteCandidateId]?.candidateType; this.via = a === 'relay' || b === 'relay' ? 'through a relay' : a === 'host' && b === 'host' ? 'on the same network' : 'directly over the internet'; } } catch (e) { } },

  // ---------- Things to do together ----------
  targets(add) { const M = this.mate, me = Player; if (!this.on || M.car || M.flags & 2 || (me.room ? me.room.p.id : null) !== M.room) return; add(dist2(M.wx, M.z, me.x, me.z), 2, `Say hi to ${M.name}`, () => this.menu(), -.4); },
  menu() {
    const M = this.mate; if (!M) return; if (!Player.sit) Player.face = Math.atan2(M.wx - Player.x, M.z - Player.z); const gifts = Object.keys(S_.inv), act = f => () => { closeUI(); f(); }; dialog(M.name, 'What would you like to do?', [['🙌 High five', act(() => { this.send({ t: 'five' }); Player.pose('cheer', 1.4); need('fun', 6); Snd.good(); }), 'g'], ['👋 Wave', act(() => this.emote('wave')), 'b'], ['💵 Give money', () => dialog(M.name, `You have ${money(S_.cash)} in cash.`, [...[20, 100, 500, 2500, 10000].map(n => [money(n), () => { if (!this.on || S_.cash < n) return; S_.cash -= n; this.send({ t: 'give', n }); Snd.coin(); closeUI(); toast(`You gave ${M.name} ${money(n)}`, 'good'); }, 'g', S_.cash < n]), ['Never mind', () => this.menu()]]), 'y'], gifts.length && ['🎁 Give something from my bag', () => dialog(M.name, 'What would you like to give?', [...gifts.map(i => [`${ITEMS[i].i} ${ITEMS[i].n}`, () => { if (!this.on || !S_.inv[i]) return; drop(i); this.send({ t: 'gift', k: i }); Snd.good(); closeUI(); toast(`You gave ${M.name} ${ITEMS[i].n}`, 'good'); }, 'b']), ['Never mind', () => this.menu()]])], ['💬 Chat', act(() => this.chat())], ['Goodbye', null]].filter(Boolean));
  },
  emote(p) { Player.pose(p, 2); this.send({ t: 'pose', p }); },
  chat() { if (!this.on || $('say')) return; const i = h('input', { type: 'text', id: 'say', maxlength: 120, placeholder: `Say something to ${this.mate.name}, then press Enter`, 'aria-label': 'Chat message' }), end = () => { i.onblur = null; i.remove(); }; for (const k in Keys) Keys[k] = false; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { const s = TXT(i.value, 120); if (s && this.on) { this.send({ t: 'chat', s }); this.line(S_.name, s); } end(); } else if (e.key === 'Escape') end(); }; i.onblur = end; $('chat').append(i); i.focus(); },
  line(who, s) { const e = h('div', { class: 'line' }, h('b', {}, who + ' '), s); $('chatlog').append(e); while ($('chatlog').children.length > 6) $('chatlog').firstChild.remove(); setTimeout(() => e.remove(), 14000); },
  tags(out, add) { const M = this.mate, me = Player; if (!this.on) return; const here = (me.room ? me.room.p.id : null) === M.room, d = dist2(here ? M.wx : M.x, M.z, me.x, me.z); if (me.ride || M.flags & 2) { if (M.say?.to > this.now) out.push({ t: M.say.t, x: innerWidth / 2, y: 120, c: 'say' }); return; } if (here && d < 28) { const q = project(M.wx, M.y + (M.car ? 2.3 : 2.1), M.z); if (!q.behind) { out.push({ t: M.name, x: q.x, y: q.y, c: 'mate' }); if (M.say?.to > this.now) out.push({ t: M.say.t, x: q.x, y: q.y - 30, c: 'say' }); } } else if (!me.room && add) { const p = M.room ? placeById(M.room).door : M; add(p, 3, '👤 ' + M.name, 'mate'); } },
  spot() { const M = this.mate; return M.room ? placeById(M.room).door : M; },

  // ---------- The Play together screen ----------
  panel(back) {
    this.back = back || (Game.on ? null : this.back); const b = h('div', { id: 'mp' }); show('slim', Game.on ? '' : 'side', b); this.redraw();
  },
  body() {
    const close = this.back && !Game.on ? btn('Back', this.back) : btn('Close', closeUI), out = [h('h2', {}, 'Play together')], M = this.mate;
    if (this.on) out.push(h('p', {}, `You and ${M.name} are in the same city.`), h('p', { class: 'muted' }, `${this.guest ? M.name + ' is hosting' : 'You are hosting'}. Connected ${this.via || 'now'}${this.rtt ? `, ${this.rtt} ms` : ''}.`), h('div', { class: 'btns' }, btn(`📍 Find ${M.name}`, () => { const N = this; Player.way = { get x() { return N.mate ? N.spot().x : Player.x; }, get z() { return N.mate ? N.spot().z : Player.z; }, name: M.name }; closeUI(); }, 'b'), btn(`🚕 Taxi to ${M.name} ($10)`, () => { if (heat) return toast('No taxi will stop while the police are after you', 'bad'); if (pay(10)) { closeUI(); fadeTo(() => { if (!this.on) return; Player.getOut(); Player.leaveRoom(true); const s = M.room ? placeById(M.room).gate : M; Player.x = s.x + 1.5; Player.z = s.z + .8; Player.y = .3; collide(Player, .4); pushOutOfCars(Player, .5); }); } }, 'y'), btn('💬 Chat', () => { closeUI(); this.chat(); }, 'b'), btn(this.guest ? 'Leave' : 'Stop hosting', () => { closeUI(); this.leave(); }, 'r')), h('h3', {}, 'Good to know'), h('p', { class: 'muted' }, 'You each keep your own money, job and homes. The clock is shared, so when one of you sleeps or works a shift, time moves on for both. Press F by your friend\'s car to ride along, and E next to them to trade or high five.'));
    else if (this.code) out.push(h('p', {}, 'Your city is open. Give this code to your friend:'), h('div', { class: 'code' }, this.code), h('p', { class: 'muted' }, 'They open their copy of City Life, press Play together, and type it in. Any Wi-Fi works. Keep your game open while they play. You can close this box and carry on.'), h('div', { class: 'btns' }, btn('Copy code', () => { navigator.clipboard?.writeText(this.code).then(() => toast('Copied', 'good'), () => toast('Your browser would not copy it, so please type it out', 'info')); }, 'b'), btn('Stop hosting', () => this.leave(), 'r')));
    else if (this.busy) { out.push(h('p', {}, this.busy), h('div', { class: 'btns' }, btn('Cancel', () => { this.reset(); this.say(''); }))); return out; }
    else { const i = h('input', { type: 'text', maxlength: 8, value: this.last || '', placeholder: 'For example K7M2QX', 'aria-label': 'Code from your friend', style: 'text-transform:uppercase;letter-spacing:3px' }); i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') this.join(i.value); }; out.push(h('p', {}, 'Share one city with a friend, on the same Wi-Fi or a different one. Both of you need this version of the game.'), this.err && h('p', { class: 'err', role: 'alert' }, this.err), h('h3', {}, 'Host'), h('p', { class: 'muted' }, 'Your friend visits your city. You get a code to send them.'), h('div', { class: 'btns', style: 'margin-top:8px' }, btn('Host a game', () => this.host(), 'g')), h('h3', {}, 'Join'), i, h('div', { class: 'btns', style: 'margin-top:10px' }, btn('Join with this code', () => this.join(i.value), 'b'))); }
    out.push(h('div', { class: 'btns' }, close)); return out;
  },
  redraw() { const b = $('mp'); if (b) b.replaceChildren(...this.body().filter(Boolean)); }
};
// Browsers stop drawing a covered or minimised window. While two people share a city it has to keep running for the other one.
const Ticker = {
  w: null, start() { if (this.w) return; const f = () => { const t = performance.now(); if (Net.on && t - Game.last > (document.hidden || Game.bg ? 40 : 200)) { Game.bg = true; const dt = clamp((t - Game.last) / 1000, .001, .1); Game.last = t; step(dt); } }; try { const u = URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)'], { type: 'text/javascript' })); this.w = new Worker(u); this.w.onmessage = f; URL.revokeObjectURL(u); } catch (e) { const i = setInterval(f, 50); this.w = { terminate: () => clearInterval(i) }; } },
  stop() { this.w?.terminate(); this.w = null; }
};
addEventListener('pagehide', () => { Game.leaving = true; if (Net.on) Net.send({ t: 'bye' }); });
