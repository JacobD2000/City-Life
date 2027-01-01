// Start-up, the title screen and the main loop.
const Game = { on: false, last: 0, day: 1, slow: 0, frames: 0 };
const tick = () => new Promise(r => setTimeout(r, 0));
window.startGame = async progress => {
  await Promise.race([document.fonts ? document.fonts.load('900 40px Nunito').catch(() => { }) : 0, new Promise(r => setTimeout(r, 1500))]);
  await tick(); buildCity(); progress(.5); await tick(); buildSignals(); drawMap(); R.seek(21906); initPeople(); progress(.85); await tick(); spawnParked(); buildLitter();
  const save = loadGame(); S_ = save || newState('Alex', { skin: SKINS[1], hair: 0, hairC: HAIRS[1], acc: '#4aa3e0' }); if (save) { S_.car = null; restorePeople(); } Snd.on = S_.sound; Snd.music = S_.music; placePeople(); spawnTraffic(46); Player.spawn(S_.look); buildHud(); Game.day = day(); titleScreen(save); Door.warm(); progress(1);
  const b = $('boot'); b.style.opacity = 0; setTimeout(() => b.remove(), 650); requestAnimationFrame(loop);
};
function buildLitter() { const B = new Builder(); B.cyl(0, 0, 0, .09, .12, .28, '#ffffff', { rz: 1.4, y: .1 }); B.cyl(.15, 0, 0, .125, .125, .03, '#ff5a5f', { rz: 1.4, y: .13 }); B.rbox(-.15, 0, .15, .28, .05, .2, .02, '#ffc94a', { n: 1 }); const g = B.geo(); for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(g, MAT.world); outdoors.add(m); WORLD.litter.push(m); } scatterLitter(); }
function scatterLitter() { for (const m of WORLD.litter) { const n = pick(NAV.n); m.position.set(n.x + (Math.random() - .5) * 3, .17, n.z + (Math.random() - .5) * 3); m.rotation.y = Math.random() * 6; m.visible = true; } }

function titleScreen(save) {
  const me = Player, [tx, tz] = W(83.2, 78), b = W(112, 0), sp = { x: tx, z: tz }; me.x = tx; me.z = tz; me.y = .17; me.cy = Math.atan2(b[0] - tx, b[1] - tz) - .36; me.yaw = me.cy + Math.PI + .12; Game.title = true; me.cp = .02; me.cd = 3.6; updateCamera(.1, true); const L = S_.look;
  const draw = () => {
    const sw = (arr, k) => h('div', { class: 'swatches' }, arr.map(c => h('button', { class: L[k] === c ? 'on' : '', style: `background:${c}`, title: c, 'aria-label': k + ' ' + c, on: () => { L[k] = c; me.spawn(L); draw(); } }))), name = h('input', { type: 'text', maxlength: 16, value: S_.name, 'aria-label': 'Your name' }); name.oninput = () => S_.name = name.value.trim() || 'Alex';
    if (save && !Game.fresh) show('slim', 'side', h('h2', {}, 'City Life'), h('p', {}, `Welcome back, ${S_.name}. Maple Bay kept going without you, but not by much.`), h('p', { class: 'muted' }, `Day ${day()}, ${money(S_.cash + S_.bank)}`), h('div', { class: 'btns' }, btn('Continue', begin, 'g'), btn('🤝 Play together', () => Net.panel(draw), 'b'), btn('New life', () => { Game.fresh = true; S_ = newState('Alex', L); me.spawn(L); placePeople(); draw(); })));
    else { show('slim', 'side', h('h2', {}, 'City Life'), h('p', { class: 'muted' }, 'You just arrived in Maple Bay with $450 and a rented studio. Who are you?'), h('h3', {}, 'Name'), name, h('h3', {}, 'Skin'), sw(SKINS, 'skin'), h('h3', {}, 'Hair'), h('div', { class: 'tabs', style: 'margin:0 0 8px' }, ['Short', 'Bob', 'Long', 'Ponytail', 'Curly', 'Bun', 'Spiky', 'Cap'].map((t, i) => btn(t, () => { L.hair = i; me.spawn(L); draw(); }, L.hair === i ? 'b' : ''))), sw(HAIRS, 'hairC'), h('div', { class: 'btns' }, btn('Glasses', () => { L.glasses = !L.glasses; me.spawn(L); draw(); }, L.glasses ? 'b' : ''), btn('Start my life', begin, 'g'), btn('🤝 Play together', () => Net.panel(draw), 'b'))); }
  }; draw();
}
function begin() {
  Snd.init(); S_.guns ||= []; S_.gear ||= { bag: 0, drill: 0 }; S_.vault ||= {}; S_.garage ||= { belt: [], cart: 0, job: null, D: {}, have: {}, offers: null, n: 0 }; UI.onClose = null; Game.title = false; Game.on = true; $('hud').classList.remove('hidden'); const me = Player, H = WORLD.homes.studio; if (S_.map !== 2) { S_.pos = null; S_.map = 2; } if (S_.pos) { me.x = S_.pos.x; me.z = S_.pos.z; me.yaw = me.cy = 0; } else { me.x = H.gate.x; me.z = H.gate.z; me.yaw = me.cy = H.face + Math.PI / 2; } me.y = .3; me.cp = .22; me.cd = 6.2; me.spawn(S_.look); if (S_.cars.length) { const id = S_.cars[S_.cars.length - 1], k = kerbSpot(me.x + 5, me.z + 5); me.ownCar(id, k.x, k.z, k.r); }
  closeUI(); updateCamera(.1, true); Game.day = day(); lastTier = null; if (!S_.pos || S_.step === 0) toast(`Welcome to Maple Bay, ${S_.name}!`, 'info'); saveGame();
}
function step(dt) {
  FXU.uTime.value += dt; const me = Player;
  if (Game.on && !UI.fading && (!UI.open || Net.on)) { const q = dt / 45; S_.time += q; Net.exp += q; } if (Game.on && !UI.open && !UI.fading) { const q = dt / 45; need('energy', -1.7 * q); need('hunger', -3.4 * q); need('fun', -1.8 * q); if (S_.hunger <= 0) need('energy', -4 * q); if (errand?.until && S_.time > errand.until + 3) { errand = null; toast('The parcel was reassigned. You took too long.', 'bad'); } }
  if (Game.on && day() !== Game.day) { Game.day = day(); newDay(); if (!Net.guest) { scatterLitter(); Net.newDay(); } }
  if (Game.on && S_.energy <= 0 && !UI.open && !UI.fading) { const bill = Math.min(80, S_.cash + S_.bank); fadeTo(() => { me.getOut(); me.leaveRoom(true); const p = WORLD.places.hospital; me.x = p.gate.x; me.z = p.gate.z; me.y = .2; me.sit = null; passTime(5); S_.energy = 65; S_.hunger = Math.max(45, S_.hunger); if (bill) pay(bill); dialog('Maple Bay Hospital', `You collapsed from exhaustion and an ambulance brought you in. The bill was ${money(bill)}. Please sleep, eat, and drink some water.`, [['I will', null, 'b']]); }); S_.energy = 1; }
  updatePlayer(dt); Tower.tick(dt); Door.tick(dt); Heist.tick(dt); Shop.tick(dt); updateTraffic(dt, me); updateDriveFx(dt, me); updateBoats(FXU.uTime.value); if (WORLD.spin && SEE.out) for (const m of WORLD.spin) m.rotation.y += dt * .35; if (Game.frames++ % 3 === 0) updateSignals(me); updatePeople(dt, me, SEE.room); if (Game.on) updateServices(dt); updateCamera(dt); Gun.tick(dt); updateSky(hour(), me, !!me.room); Net.tick(dt); if (Game.on) { updateHud(dt); Snd.tick(FXU.uNight.value > .5); }
}
function loop(t) {
  requestAnimationFrame(loop); Game.bg = false; const raw = (t - Game.last) / 1000; Game.last = t; const dt = clamp(raw || .016, .001, .05) * (Gun.slow > 0 ? .12 : 1); Gun.slow -= raw; step(dt); renderFrame();
  // Step the picture quality down once if this machine cannot keep up
  if (Game.on && raw < .5) { Game.ms = damp(Game.ms || 16, raw * 1000, 1, dt); if (Game.ms > 42 && quality === 1) { if ((Game.slow += raw) > 6) { quality = .7; resize(); toast('Picture set to fast so the game stays smooth. Change it in Settings.', 'info'); } } else Game.slow = 0; }
}
setInterval(() => { if (Game.on && !UI.open) saveGame(); }, 20000);
addEventListener('beforeunload', () => { if (Game.on && S_) saveGame(); });
