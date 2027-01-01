// Shared maths, the cel-shaded material, the geometry builder and the ink-outline pass.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const dist2 = (x, z, a, b) => Math.hypot(x - a, z - b);
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
const money = n => (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function rng(seed) { const s0 = seed, f = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.seek = n => { seed = s0 + Math.imul(n, 0x6D2B79F5) | 0; }; return f; }

// ---------- Cel shading ----------
const FXU = { uNight: { value: 0 }, uTime: { value: 0 } };
const rampTex = (() => {
  const d = new Uint8Array(128 * 4);
  for (let i = 0; i < 128; i++) {
    const x = i / 127 * 2 - 1; // N.L
    const v = smooth(0.0, 0.07, x) * 0.74 + smooth(0.52, 0.58, x) * 0.26; // shade, mid, light
    d.fill(Math.round(v * 255), i * 4, i * 4 + 3); d[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, 128, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
})();
function makeToon(o = {}) {
  const { rim = 0, ...rest } = o;
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: rampTex, ...rest });
  m.onBeforeCompile = s => {
    s.uniforms.uNight = FXU.uNight; s.uniforms.uTime = FXU.uTime;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fx; varying float vGlow; uniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGlow = fx.x;
        float sw = fx.y; transformed.x += sin(uTime*1.3 + position.x*.35 + position.z*.2)*sw; transformed.z += cos(uTime*1.1 + position.z*.3)*sw*.7;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; uniform float uNight;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        if (vGlow > 1.01) totalEmissiveRadiance += vec3(1.,.62,.22)*(vGlow-1.)*uNight; else totalEmissiveRadiance += diffuseColor.rgb*vGlow*(.25+uNight*1.1);`);
    if (rim) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
        float rimv = 1. - saturate(dot(normalize(vViewPosition), normal));
        outgoingLight += (diffuseColor.rgb*.7+.12)*smoothstep(.66,.72,rimv)*saturate(normal.y*.6+.55)*${rim.toFixed(2)}*(1.-uNight*.6);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toon' + rim;
  return m;
}
const MAT = { world: makeToon(), char: makeToon({ rim: 0.5 }), cloud: makeToon({ fog: false, emissive: 0x6688aa, emissiveIntensity: .35 }) };

// ---------- Geometry builder: everything with one material becomes one mesh ----------
const _c = new THREE.Color(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const colCache = new Map();
function lin(hex) { let c = colCache.get(hex); if (!c) { _c.set(hex); c = [_c.r, _c.g, _c.b]; colCache.set(hex, c); } return c; }
function shade(hex, k) { _c.set(hex); _c.offsetHSL(0, 0, k); return '#' + _c.getHexString(); }
const geoCache = {};
const G = {
  ball: (d = 2) => geoCache['b' + d] ||= new THREE.SphereGeometry(1, 8 + d * 4, 5 + d * 3),
  cyl: (a, b, h, s) => geoCache[`c${a},${b},${h},${s}`] ||= new THREE.CylinderGeometry(b, a, h, s),
  cap: (r, l) => geoCache[`p${r},${l}`] ||= new THREE.CapsuleGeometry(r, l, 4, 10),
  rbox(w, h, d, r, n = 2) {
    const key = `r${w},${h},${d},${r},${n}`; if (geoCache[key]) return geoCache[key];
    r = Math.min(r, w / 2, h / 2, d / 2); const s = 2 * n + 1, g = new THREE.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, nn = g.attributes.normal, H = [w / 2 - r, h / 2 - r, d / 2 - r];
    for (let i = 0; i < p.count; i++) {
      const a = [p.getX(i), p.getY(i), p.getZ(i)], v = [], sg = [];
      for (let k = 0; k < 3; k++) { const t = Math.round((a[k] + .5) * s); if (t <= n) { v[k] = -(1 - t / n); sg[k] = -1; } else { v[k] = (t - n - 1) / n; sg[k] = 1; } }
      const L = Math.hypot(...v) || 1; for (let k = 0; k < 3; k++) v[k] /= L;
      p.setXYZ(i, sg[0] * H[0] + v[0] * r, sg[1] * H[1] + v[1] * r, sg[2] * H[2] + v[2] * r); nn.setXYZ(i, ...v);
    }
    return geoCache[key] = g;
  }
};
const BOXF = [
  [1, 0, 0, [1, 0, 1], [1, 0, -1], [1, 1, -1], [1, 1, 1]], [-1, 0, 0, [-1, 0, -1], [-1, 0, 1], [-1, 1, 1], [-1, 1, -1]],
  [0, 1, 0, [-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]], [0, -1, 0, [-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]],
  [0, 0, 1, [-1, 0, 1], [1, 0, 1], [1, 1, 1], [-1, 1, 1]], [0, 0, -1, [1, 0, -1], [-1, 0, -1], [-1, 1, -1], [1, 1, -1]]];
class Builder {
  constructor(lod) { if (lod) this.D = new Builder(); this.p = []; this.n = []; this.c = []; this.f = []; this.i = []; this.s = []; this.v = 0; this.bone = -1; this.st = []; this.t = { c: 1, s: 0, x: 0, y: 0, z: 0, r: 0 }; }
  push(x, z, r = 0, y = 0) { this.D && this.D.push(x, z, r, y); const t = this.t; this.st.push(t); const w = this.at(x, z), a = t.r + r; this.t = { c: Math.cos(a), s: Math.sin(a), x: w[0], z: w[1], y: t.y + y, r: a }; return this; }
  pop() { this.D && this.D.pop(); this.t = this.st.pop(); return this; }
  // Stand something upright at a point on the city plan, turned to follow the street there
  plant(u, v, r = 0, y = 0) { this.D && this.D.plant(u, v, r, y); const p = W(u, v), a = turnAt(u, v) + r; this.st.push(this.t); this.t = { c: Math.cos(a), s: Math.sin(a), x: p[0], z: p[1], y, r: a }; return this; }
  at(x, z) { const t = this.t; return [t.x + x * t.c + z * t.s, t.z - x * t.s + z * t.c]; }
  vert(x, y, z, nx, ny, nz, c, k = 1, glow = 0, sway = 0) {
    const t = this.t; let X = t.x + x * t.c + z * t.s, Z = t.z - x * t.s + z * t.c, Y = t.y + y; if (this.warp) { Y += deckH(X, Z); [X, Z] = W(X, Z); } this.p.push(X, Y, Z);
    this.n.push(nx * t.c + nz * t.s, ny, -nx * t.s + nz * t.c); this.c.push(c[0] * k, c[1] * k, c[2] * k); this.f.push(glow, sway);
    if (this.bone >= 0) this.s.push(this.bone, 0, 0, 0); return this.v++;
  }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  // x,z centre, y bottom
  box(x, y, z, w, h, d, col, o = {}) {
    const c = lin(col), g = o.glow || 0, skip = o.skip || '';
    BOXF.forEach((F, fi) => {
      if (skip.includes(fi)) return; const k0 = o.grad && F[1] === 0 ? o.grad : 1, v = [];
      for (let j = 3; j < 7; j++) { const q = F[j]; v.push(this.vert(x + q[0] * w / 2, y + q[1] * h, z + q[2] * d / 2, F[0], F[1], F[2], c, q[1] ? 1 : k0, g)); }
      this.quad(...v);
    }); return this;
  }
  // Flat panel facing local +z
  panel(x, y, z, w, h, col, o = {}) {
    const c = lin(col), c2 = lin(o.top || col), g = o.glow || 0, sk = o.skew || 0;
    this.quad(this.vert(x - w / 2, y, z, 0, 0, 1, c, 1, g), this.vert(x + w / 2, y, z, 0, 0, 1, c, 1, g), this.vert(x + w / 2 + sk, y + h, z, 0, 0, 1, c2, 1, g), this.vert(x - w / 2 + sk, y + h, z, 0, 0, 1, c2, 1, g)); return this;
  }
  // Flat ground patch facing up
  slab(x, y, z, w, d, col) {
    const c = lin(col); this.quad(this.vert(x - w / 2, y, z + d / 2, 0, 1, 0, c), this.vert(x + w / 2, y, z + d / 2, 0, 1, 0, c), this.vert(x + w / 2, y, z - d / 2, 0, 1, 0, c), this.vert(x - w / 2, y, z - d / 2, 0, 1, 0, c)); return this;
  }
  // Vertical prism with rounded corners
  prism(x, y, z, w, d, h, r, col, o = {}) {
    const c = lin(col), ct = lin(o.top || col), pts = [], S = o.seg || 4, k0 = o.grad || 1; r = Math.min(r, w / 2, d / 2);
    [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]].forEach(([sx, sz, q]) => { for (let i = 0; i <= S; i++) { const a = (q + i / S) * Math.PI / 2, nx = Math.sin(a), nz = Math.cos(a); pts.push([sx * (w / 2 - r) + nx * r, sz * (d / 2 - r) + nz * r, nx, nz]); } });
    const N = pts.length, a0 = this.v;
    for (const q of pts) { this.vert(x + q[0], y, z + q[1], q[2], 0, q[3], c, k0); this.vert(x + q[0], y + h, z + q[1], q[2], 0, q[3], c); }
    for (let i = 0; i < N; i++) { const a = a0 + i * 2, b = a0 + (i + 1) % N * 2; this.quad(a, b, b + 1, a + 1); }
    if (!o.noTop) { const m = this.vert(x, y + h, z, 0, 1, 0, ct), t0 = this.v; for (const q of pts) this.vert(x + q[0], y + h, z + q[1], 0, 1, 0, ct); for (let i = 0; i < N; i++) this.i.push(m, t0 + i, t0 + (i + 1) % N); }
    return this;
  }
  add(geo, col, o = {}) {
    const p = geo.attributes.position, n = geo.attributes.normal, c = lin(col), base = this.v, sc = o.s || [1, 1, 1];
    _m4.makeRotationFromEuler(_e.set(o.rx || 0, o.ry || 0, o.rz || 0)); const e = _m4.elements;
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i) * sc[0], Y = p.getY(i) * sc[1], Z = p.getZ(i) * sc[2]; let A = n.getX(i) / sc[0], B = n.getY(i) / sc[1], C = n.getZ(i) / sc[2]; const L = Math.hypot(A, B, C) || 1; A /= L; B /= L; C /= L;
      const ny = e[1] * A + e[5] * B + e[9] * C;
      this.vert(e[0] * X + e[4] * Y + e[8] * Z + (o.x || 0), e[1] * X + e[5] * Y + e[9] * Z + (o.y || 0), e[2] * X + e[6] * Y + e[10] * Z + (o.z || 0), e[0] * A + e[4] * B + e[8] * C, ny, e[2] * A + e[6] * B + e[10] * C, c, o.leaf ? .86 + .2 * ny : 1, o.glow || 0, o.sway || 0);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) this.i.push(base + geo.index.getX(i)); else for (let i = 0; i < p.count; i++) this.i.push(base + i); return this;
  }
  ball(x, y, z, rx, ry, rz, col, o = {}) { return this.add(G.ball(o.d ?? 2), col, { x, y, z, s: [rx, ry, rz], ...o }); }
  cyl(x, y, z, r0, r1, h, col, o = {}) { return this.add(G.cyl(r0, r1, h, o.seg || 12), col, { x, y: y + h / 2, z, ...o }); }
  rbox(x, y, z, w, h, d, r, col, o = {}) { return this.add(G.rbox(w, h, d, r, o.n || 2), col, { x, y: y + h / 2, z, ...o }); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('fx', new THREE.Float32BufferAttribute(this.f, 2));
    if (this.s.length) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.s, 4)); const w = new Float32Array(this.s.length); for (let i = 0; i < w.length; i += 4) w[i] = 1; g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4)); }
    g.setIndex(this.v > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g;
  }
  mesh(mat = MAT.world, cast = true) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = true; return m; }
}

// ---------- Renderer and ink-outline pass ----------
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(58, 1, .3, 1400);
const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, stencilBuffer: true });
rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.FloatType); rt.depthTexture.format = THREE.DepthStencilFormat;
const postScene = new THREE.Scene(), postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false,
  uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2(camera.near, camera.far) }, ink: { value: 1 }, pa: { value: .001 } },
  vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }',
  fragmentShader: `varying vec2 u; uniform sampler2D tC,tD; uniform vec2 px,nf; uniform float ink,pa;
  // 1/depth is linear across a flat surface, so its second derivative is zero except at creases and silhouettes.
  float iz(vec2 o){ float d=texture2D(tD,u+o*px).r; return (nf.y-d*(nf.y-nf.x))/(nf.x*nf.y); }
  void main(){
    vec3 c=texture2D(tC,u).rgb; float m=iz(vec2(0.)),z=1./m;
    float a=iz(vec2(1.,0.)),b=iz(vec2(-1.,0.)),f=iz(vec2(0.,1.)),g=iz(vec2(0.,-1.));
    vec2 k=abs(vec2(a+b-2.*m,f+g-2.*m))/m, sl=vec2(a-b,f-g)*.5/m/pa; float e=k.x+k.y;
    vec2 bend=k/pa/(1.+sl*sl); // roughly the angle between the two surfaces, in radians
    float crease=smoothstep(.55,.95,max(bend.x,bend.y))*.5*smoothstep(75.,18.,z), sil=smoothstep(.03,.09,e)*.85*smoothstep(330.,50.,z);
    c=mix(c,c*vec3(.20,.15,.30),max(crease,sil)*ink);
    float l=dot(c,vec3(.3,.59,.11)); c=max(mix(vec3(l),c,1.13),0.);
    vec2 v=u-.5; c*=1.-dot(v,v)*.28;
    c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
    gl_FragColor=vec4(c,1.);
  }`
});
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat));
// Smooth the stair steps in the finished picture. Far cheaper than multisampling the whole scene, which took most of each frame on laptop graphics
const rt2 = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), smoothScene = new THREE.Scene(), smoothMat = new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: rt2.texture }, p: { value: new THREE.Vector2() } }, vertexShader: postMat.vertexShader,
  fragmentShader: `varying vec2 u; uniform sampler2D t; uniform vec2 p; const vec3 L=vec3(.299,.587,.114);
  void main(){
    vec3 m=texture2D(t,u).rgb; float a=dot(texture2D(t,u+vec2(-1.,-1.)*p).rgb,L),b=dot(texture2D(t,u+vec2(1.,-1.)*p).rgb,L),c=dot(texture2D(t,u+vec2(-1.,1.)*p).rgb,L),e=dot(texture2D(t,u+vec2(1.,1.)*p).rgb,L),n=dot(m,L);
    float lo=min(n,min(min(a,b),min(c,e))),hi=max(n,max(max(a,b),max(c,e))); if(hi-lo<max(.04,hi*.1)){ gl_FragColor=vec4(m,1.); return; }
    vec2 d=vec2((c+e)-(a+b),(a+c)-(b+e)); float q=1./(min(abs(d.x),abs(d.y))+max((a+b+c+e)*.03125,.0078)); d=clamp(d*q,-8.,8.)*p;
    vec3 A=.5*(texture2D(t,u+d*(-1./6.)).rgb+texture2D(t,u+d*(1./6.)).rgb),B=A*.5+.25*(texture2D(t,u-d*.5).rgb+texture2D(t,u+d*.5).rgb); float l=dot(B,L); gl_FragColor=vec4(l<lo||l>hi?A:B,1.);
  }` });
smoothScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), smoothMat));
let quality = 1;
function resize() {
  const w = innerWidth || 1280, h = innerHeight || 720, r = Math.min(devicePixelRatio || 1, 1.5) * quality;
  renderer.setPixelRatio(r); renderer.setSize(w, h, false);
  const W = Math.max(2, Math.floor(w * r)), H = Math.max(2, Math.floor(h * r)); rt.setSize(W, H); rt2.setSize(W, H); smoothMat.uniforms.p.value.set(1 / W, 1 / H); const o = Math.max(1, Math.round(r)); postMat.uniforms.px.value.set(o / W, o / H); // whole pixels only, or flat surfaces read as edges
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
function renderFrame() { postMat.uniforms.pa.value = 2 * Math.tan(camera.fov * Math.PI / 360) * postMat.uniforms.px.value.y; renderer.setRenderTarget(rt); Door.draw(); renderer.setRenderTarget(rt2); renderer.render(postScene, postCam); renderer.setRenderTarget(null); renderer.render(smoothScene, postCam); }

// Text signs
function signTexture(text, bg, fg, icon) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 768, 128); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = fg;
  const t = (icon ? icon + ' ' : '') + text; let s = 84; do { x.font = `900 ${s}px Nunito, "Segoe UI", sans-serif`; s -= 4; } while (x.measureText(t).width > 720 && s > 20);
  x.fillText(t, 384, 70); const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; return T;
}
function signMesh(text, bg, fg, w, h, icon) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: signTexture(text, bg, fg, icon) })); return m; }
