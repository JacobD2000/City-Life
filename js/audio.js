// All sound is synthesised, so there are no audio files to load.
const Snd = {
  ctx: null, on: true, music: true, next: 0, step: 0,
  init() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; } try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); this.out = this.ctx.createGain(); this.out.gain.value = .5; this.out.connect(this.ctx.destination); } catch (e) { this.on = false; } },
  tone(f, d = .12, type = 'sine', v = .2, when = 0, slide = 0) {
    if (!this.ctx || !this.on) return; const t = this.ctx.currentTime + when, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + d + .02);
  },
  noise(d = .1, v = .1, f = 1200) {
    if (!this.ctx || !this.on) return; const n = this.ctx.sampleRate * d, b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(), q = this.ctx.createBiquadFilter(), g = this.ctx.createGain(); s.buffer = b; q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.connect(q); q.connect(g); g.connect(this.out); s.start();
  },
  click() { this.tone(520, .07, 'triangle', .15); }, good() { [523, 659, 784].forEach((f, i) => this.tone(f, .16, 'triangle', .18, i * .07)); }, bad() { this.tone(220, .2, 'square', .07, 0, 140); },
  coin() { this.tone(988, .08, 'square', .06); this.tone(1319, .22, 'square', .06, .07); }, big() { [392, 523, 659, 784, 1047].forEach((f, i) => this.tone(f, .3, 'triangle', .2, i * .1)); },
  step_(run) { this.noise(.05, run ? .09 : .05, 700); }, talk() { for (let i = 0; i < 4; i++) this.tone(260 + Math.random() * 200, .06, 'triangle', .07, i * .07); }, bump() { this.noise(.18, .35, 420); },
  siren(v) { const k = Math.floor(performance.now() / 420) % 2; if (k !== this._s) { this._s = k; this.tone(k ? 760 : 570, .4, 'sine', v); } },
  // Two slightly detuned voices that climb through five gears. The filter opens with the throttle.
  engine(sp, th = 0, boost = false) { if (!this.ctx) return; const c = this.ctx, t = c.currentTime; if (!this.eng) { if (sp < 0) return; this.eng = [c.createOscillator(), c.createOscillator()]; this.engG = c.createGain(); this.engQ = c.createBiquadFilter(); this.engQ.Q.value = 2; this.eng.forEach((o, i) => { o.type = i ? 'square' : 'sawtooth'; const g = c.createGain(); g.gain.value = i ? .35 : 1; o.connect(g); g.connect(this.engQ); o.start(); }); this.engQ.connect(this.engG); this.engG.connect(this.out); this.engG.gain.value = 0; } const G = [0, 7, 13, 20, 28, 48]; let g = 1; while (g < 5 && sp > G[g]) g++; const k = clamp((sp - G[g - 1]) / (G[g] - G[g - 1]), 0, 1), f = 46 + (g > 1 ? 26 : 0) + k * (g > 1 ? 52 : 70) + g * 5 + (boost ? 22 : 0); this.engG.gain.setTargetAtTime(sp < 0 || !this.on ? 0 : .045 + th * .04, t, .08); if (sp < 0) return; this.eng[0].frequency.setTargetAtTime(f, t, .07); this.eng[1].frequency.setTargetAtTime(f * .503, t, .07); this.engQ.frequency.setTargetAtTime(220 + th * 420 + sp * 9, t, .08); },
  boost(l) { this.noise(.5, .12 * l, 1800); this.tone(180, .5, 'sawtooth', .05, 0, 520); },
  squeal(k) { if (!this.ctx) return; if (!this.sq) { if (!k) return; const n = this.ctx.sampleRate, b = this.ctx.createBuffer(1, n, n), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = Math.random() * 2 - 1; const s = this.ctx.createBufferSource(), q = this.sqF = this.ctx.createBiquadFilter(); this.sq = this.ctx.createGain(); this.sq.gain.value = 0; s.buffer = b; s.loop = true; q.type = 'bandpass'; q.Q.value = 7; s.connect(q); q.connect(this.sq); this.sq.connect(this.out); s.start(); } const t = this.ctx.currentTime; this.sq.gain.setTargetAtTime(this.on ? Math.min(1, k) * .22 : 0, t, .06); this.sqF.frequency.setTargetAtTime(900 + k * 350, t, .1); },
  // A lazy generative tune: soft chords with a wandering pentatonic melody
  tick(night) {
    if (!this.ctx || !this.on || !this.music) return; const t = this.ctx.currentTime; if (this.next < t - 1) this.next = t + .2;
    while (this.next < t + .3) {
      const s = this.step++, when = this.next - t, ch = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]][Math.floor(s / 16) % 4], base = night ? 196 : 262, N = n => base * Math.pow(2, n / 12);
      if (s % 16 === 0) ch.forEach((n, i) => this.tone(N(n - 12), 3.2, 'sine', .035, when + i * .04)); if (s % 8 === 0) this.tone(N(ch[0] - 24), .9, 'triangle', .07, when);
      if (Math.random() < (night ? .22 : .38) && s % 2 === 0) this.tone(N(pick([0, 2, 4, 7, 9, 12, 14])), .5, 'triangle', .035, when); this.next += night ? .3 : .24;
    }
  }
};
