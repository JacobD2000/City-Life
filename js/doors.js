// Doors you walk through. A room keeps its own space far from the city, and an open door is a real window between the two:
// the other side is drawn through the doorway, and stepping over the line moves you across without a cut.
const SEE = { out: true, room: null }; // which spaces can be on screen right now
const Door = {
  p: null, d: null, open: 0, behind: false, cd0: 6, cap: 2, scan: 0, leafs: new Map(), view: { out: { x: 0, z: 0 }, room: { x: 0, z: 0 } }, cam2: new THREE.PerspectiveCamera(), cam1: new THREE.PerspectiveCamera(),
  // The painted door on the front of a building, found once
  of(p) { if (p.dr) return p.dr; let b = null, m = 3.6; for (const d of WORLD.doors) { const q = dist2(d.x, d.z, p.door.x, p.door.z); if (q < m && Math.cos(d.r - p.face) > .7) { m = q; b = d; } } b ||= { x: p.door.x - Math.sin(p.face) * 1.1, z: p.door.z - Math.cos(p.face) * 1.1, r: p.face, w: 2, h: 2.6, col: p.acc || '#a8684a' }; const k = .28; return p.dr = { ...b, x: b.x + Math.sin(b.r) * k, z: b.z + Math.cos(b.r) * k, y: Math.max(0, baseGround(p.door.x, p.door.z)) }; },
  can(p) { return !!S_ && (p.kind ? !(Heist.gear && Heist.isBank(p) && !Heist.of(p.id).broke) : !!(S_.homes[p.id] || Net.mate?.homes[p.id])); },
  zi: r => Door.d?.rz ?? r.D / 2 - .1,
  // Door coordinates: how far along the wall, and how far out into the street
  loc(x, z, room) { if (room) return [x - room.x, z - this.zi(room)]; const d = this.d, a = x - d.x, b = z - d.z, c = Math.cos(d.r), s = Math.sin(d.r); return [a * c - b * s, a * s + b * c]; },
  put(l, room) { if (room) return [room.x + l[0], this.zi(room) + l[1]]; const d = this.d, c = Math.cos(d.r), s = Math.sin(d.r); return [d.x + l[0] * c + l[1] * s, d.z - l[0] * s + l[1] * c]; },

  // Called after every step you take. True means you are in the doorway, where the wall does not stop you
  walk(me) {
    const d = this.d; if (!d || d.win || this.open < .3 || me.car || me.ride || me.sit || !ROOMS[this.p.id]) return false; const l = this.loc(me.x, me.z, me.room), hw = d.w / 2 - .34; if (Math.abs(l[0]) > hw + .12 || Math.abs(l[1]) > .8) return false;
    if (me.room ? l[1] > 0 : l[1] < 0) { this.cross(me, l); return true; } if (Math.abs(l[1]) < .3) { l[0] = clamp(l[0], -hw, hw); [me.x, me.z] = this.put(l, me.room); } return true;
  },
  cross(me, l) {
    const d = this.d, r = ROOMS[this.p.id], from = me.room, to = from ? null : r, t = this.loc(camT.x, camT.z, from), da = from ? d.r : -d.r, dy = from ? d.y : -d.y; [me.x, me.z] = this.put(l, to); [camT.x, camT.z] = this.put(t, to); camT.y += dy; me.y += dy; me.yaw += da; me.cy += da; me.dir = (me.dir || 0) + da; me.face = null; me.room = to; this.behind = !this.behind; this.cd0 = me.cdNow + Math.abs(t[1]); this.cap = Math.min(this.cap, me.cp); me.target = null; me.scan = 0; if (to && to.p.kind) { Snd.tone(1319, .3, 'sine', .07); Snd.tone(1047, .45, 'sine', .07, .13); } this.look(me);
  },
  broke() { return !!Heist.banks[this.p.id]?.broke; }, // kicked in: the doors hang open until the bank is repaired
  drop() { this.behind = false; this.open = 0; this.p = this.d = null; },

  tick(dt) {
    const me = Player; if (me.room) { const r = me.room, d = r.view && Tower.at(me.z) ? r.view : this.of(r.p); if (this.d !== d) { if (this.d?.win || d.win) this.open = d.win ? 1 : 0; this.p = r.p; this.d = d; this.behind = false; } } if (Gun.id && this.behind) { const l = this.loc(me.x, me.z, me.room); if (Math.abs(l[1]) > 3.2) this.behind = false; }
    if ((this.scan -= dt) < 0) {
      this.scan = .15; if (!me.room && this.open < .02 && Game.on) { let b = null, m = 24; if (!me.car && !me.ride) for (const L of [WORLD.places, WORLD.homes]) for (const k in L) { const p = L[k], q = dist2(p.door.x, p.door.z, me.x, me.z); if (q < m && this.can(p)) { m = q; b = p; } } if (b !== this.p) { this.p = b; this.d = b && this.of(b); } if (b && m < 15 && !ROOMS[b.id]) getRoom(b.id); }
    }
    const d = this.d; let want = 0; if (d && ROOMS[this.p.id]) { const l = this.loc(me.x, me.z, me.room); want = d.win || this.behind || (me.room || this.can(this.p)) && !me.car && !me.ride && !me.sit && Math.hypot(l[0], l[1]) < (this.broke() ? 14 : me.room ? 3.1 : 3.9) && !UI.fading ? 1 : 0; }
    if (want && !this.was) Snd.hiss('lowpass', 600, .2, .12); this.was = want; this.open = clamp(this.open + (want ? dt : -dt) * 2.6, 0, 1); if (!this.behind) this.cap = Math.min(2, this.cap + dt * .9); this.look(me); this.swing();
  },
  look(me) {
    const on = this.open > .01 && this.d, R0 = SEE.room; SEE.out = !me.room || !!on; SEE.room = me.room || (on ? ROOMS[this.p.id] : null); const v = this.view; v.out.x = v.room.x = me.x; v.out.z = v.room.z = me.z; if (on && me.room) [v.out.x, v.out.z] = this.put(this.loc(me.x, me.z, me.room), null); else if (me.room) { v.out.x = me.room.p.door.x; v.out.z = me.room.p.door.z; } else if (SEE.room) [v.room.x, v.room.z] = this.put(this.loc(me.x, me.z, null), SEE.room);
    if (SEE.room && SEE.room !== R0) { const r = SEE.room; for (const s of r.slots) s.who = null; if (Net.guest) Net.send({ t: 'staff', k: r.p.id }); else callStaff(r.p.id); }
  },
  // The door itself swings out into the street
  leaf(d) { let L = this.leafs.get(d); if (L) return L; L = new THREE.Group(); const two = d.w > 1.9, n = two ? 2 : 1, W = d.w / n; L.parts = []; for (let i = 0; i < n; i++) { const B = new Builder(), s = i ? -1 : 1, x = s * W / 2; B.rbox(x, .02, -.05, W - .02, d.h - .02, .09, .03, d.col, { n: 1 }); for (const f of [0, Math.PI]) { B.push(x, -.05, f); B.panel(0, d.h * .36, .05, W * .66, d.h * .5, '#8fd0ee', { top: '#d3f2fc', glow: 1.2 }); B.box(-s * (f ? -1 : 1) * W * .4 * -1, d.h * .38, .09, .05, .5, .05, '#ffd34d'); B.pop(); } const m = B.mesh(); m.position.x = -s * d.w / 2; m.s = s; L.add(m); L.parts.push(m); } L.position.set(d.x, d.y, d.z); L.rotation.y = d.r; outdoors.add(L); this.leafs.set(d, L); return L; },
  swing() { const d = this.d; if (this.last && this.last !== d) { const L = this.leafs.get(this.last); if (L) L.visible = false; } this.last = d; if (!d || d.win || this.open < .01 && !this.leafs.has(d)) return; const L = this.leaf(d), a = smooth(0, 1, this.open) * 1.72; L.visible = this.open > .01; for (const m of L.parts) { m.rotation.y = -m.s * a; m.rotation.z = this.broke() && m.s > 0 ? -.13 : 0; } },

  // The camera follows you in through the doorway, gliding up to the line by the time you are a few steps in
  cam(me, base, r) {
    const d = this.d; if (!this.behind || !d) return null; const t = this.loc(camT.x, camT.z, r), depth = r ? -t[1] : t[1], a = r ? me.cy : me.cy - d.r, h_ = r ? -Math.cos(a) : Math.cos(a), left = this.cd0 * (1 - Math.max(0, depth) / 3.2), end = () => { this.behind = false; return null; }; if (left <= .05 || h_ < .3 || depth < -1) return end();
    const flat = depth / h_, xp = t[0] - Math.sin(a) * flat; if (Math.abs(xp) > d.w / 2 - .12 && depth > .25) return end(); const top = Math.atan2(Math.min(d.h, 2.6) - .2 - 1.45, Math.max(.05, flat)), cp = clamp(Math.min(base, top), -.1, 1); this.cap = cp; return { cp, D: flat / Math.cos(cp) + left };
  },

  // ---------- Drawing both sides ----------
  move(src, dst, toRoom) { const d = this.d, r = ROOMS[this.p.id], p = this.put(this.loc(src.position.x, src.position.z, toRoom ? null : r), toRoom ? r : null); dst.position.set(p[0], src.position.y + (toRoom ? -d.y : d.y), p[1]); dst.quaternion.setFromAxisAngle(_up, toRoom ? -d.r : d.r).multiply(src.quaternion); dst.projectionMatrix.copy(camera.projectionMatrix); dst.projectionMatrixInverse.copy(camera.projectionMatrixInverse); dst.near = camera.near; dst.far = camera.far; dst.updateMatrixWorld(true); return dst; },
  space(room, cam) { outdoors.visible = !room; for (const k in ROOMS) ROOMS[k].group.visible = ROOMS[k] === room; updateSky(hour(), room ? (Player.room === room ? Player : this.view.room) : Player.room ? this.view.out : Player, !!room, cam); },
  draw() {
    const me = Player, on = this.open > .01 && this.d && ROOMS[this.p?.id], R_ = on ? ROOMS[this.p.id] : null; let prim = me.room, cam = camera;
    if (on && this.behind) { const l = this.loc(camera.position.x, camera.position.z, me.room); if (Math.abs(l[1]) > .42 && (me.room ? l[1] > 0 : l[1] < 0)) { cam = this.move(camera, this.cam1, !me.room); prim = me.room ? null : R_; } }
    this.space(prim, cam); renderer.render(scene, cam); if (!on) return; const d = this.d, l = this.loc(cam.position.x, cam.position.z, prim), f = prim ? -l[1] : l[1]; if (f < .05 || f > 60) { this.space(me.room, camera); return; }
    // cut the doorway out of the picture, then draw the other side inside the cut
    const q = this.hole, w_ = prim && !d.win ? Math.min(d.w, 1.84) : d.w, hh = prim && !d.win ? Math.min(d.h, 2.66) : d.h, c = this.put([0, 0], prim); q.position.set(c[0], (prim ? 0 : d.y) + (d.y0 || 0) + hh / 2, c[1]); q.rotation.y = prim ? Math.PI : d.r; q.scale.set(w_, hh, 1); q.updateMatrixWorld(true); const auto = renderer.autoClear, sb = renderer.state.buffers.stencil; renderer.autoClear = false; q.material = this.mark; renderer.render(this.hs, cam); q.material = this.wipe; renderer.render(this.hs, cam);
    const sec = prim ? null : R_, c2 = this.move(cam, this.cam2, !prim), e = this.put([0, 0], sec), n = sec ? [0, 1] : [Math.sin(d.r), Math.cos(d.r)], sg = sec ? -1 : 1; this.plane.normal.set(n[0] * sg, 0, n[1] * sg); this.plane.constant = -(e[0] * n[0] + e[1] * n[1]) * sg + .01; this.space(sec, c2); scene.background = null; renderer.clippingPlanes = this.planes;
    sb.setTest(true); sb.setFunc(THREE.EqualStencilFunc, 1, 255); sb.setOp(THREE.KeepStencilOp, THREE.KeepStencilOp, THREE.KeepStencilOp); sb.setMask(0); sb.setLocked(true); renderer.render(scene, c2); sb.setLocked(false); sb.setMask(255); sb.setTest(false); renderer.clippingPlanes = []; if (sec === me.room && Math.abs(this.loc(me.x, me.z, sec)[1]) < 1) { const f = o => o.layers.enable(1), sh = renderer.shadowMap; me.ch.mesh.traverse(f); scene.traverse(o => { if (o.isLight) f(o); }); c2.layers.set(1); sh.autoUpdate = false; renderer.render(scene, c2); sh.autoUpdate = true; c2.layers.set(0); } renderer.autoClear = auto; this.space(me.room, camera);
  },
  init() {
    this.hs = new THREE.Scene(); this.hole = new THREE.Mesh(new THREE.PlaneGeometry(1, 1)); this.hs.add(this.hole); this.plane = new THREE.Plane(); this.planes = [this.plane]; renderer.localClippingEnabled = true;
    this.mark = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp }); this.wipe = new THREE.ShaderMaterial({ depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, uniforms: { c: { value: INDOORS } }, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.999999; }', fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor=vec4(c,1.); }' });
  },
  // Draw once with the doorway on while the game loads, so the first door does not stutter
  warm() { renderer.setRenderTarget(rt); this.plane.normal.set(0, 1, 0); this.plane.constant = 1e5; renderer.clippingPlanes = this.planes; renderer.render(scene, camera); renderer.clippingPlanes = []; renderer.render(scene, camera); renderer.setRenderTarget(null); }
};
Door.init();