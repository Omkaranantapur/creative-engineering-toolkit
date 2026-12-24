// Blocky toy-world story kit. Everything is a pure function of time, so any frame can be rendered alone.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CAST } from './cast.js';
export { THREE, CAST };

// ---------- maths ----------
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, p) => a + (b - a) * p;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const ease = {
  linear: p => p, inout: p => p * p * (3 - 2 * p), out: p => 1 - (1 - p) ** 3, in: p => p ** 3,
  snap: p => 1 - (1 - p) ** 5,                                  // fast crash zoom that settles
  back: p => 1 + 2.7 * (p - 1) ** 3 + 1.7 * (p - 1) ** 2,         // pop with overshoot
};
export const rng = s => { let a = s >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- materials and basic shapes ----------
const mats = new Map(), geos = new Map();
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: 0, ...o }));
  return mats.get(k);
}
const geo = (k, f) => { if (!geos.has(k)) geos.set(k, f()); return geos.get(k); };
function mesh(g, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, typeof m === 'object' ? m : mat(m)); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o;
}
export const box = (w, h, d, c, x, y, z, r = .08) => mesh(geo(`b${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01))), c, x, y, z);
export const ball = (r, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = mesh(geo('s' + r, () => new THREE.SphereGeometry(r, 24, 16)), c, x, y, z); o.scale.set(sx, sy, sz); return o; };
export const tube = (r1, r2, h, c, x, y, z, seg = 24) => mesh(geo(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), c, x, y, z);
export const cone = (r, h, c, x, y, z, seg = 16) => mesh(geo(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), c, x, y, z);
export const ring = (r, t, c, x, y, z) => mesh(geo(`t${r},${t}`, () => new THREE.TorusGeometry(r, t, 10, 32)), c, x, y, z);
export const group = (...k) => { const g = new THREE.Group(); g.add(...k.flat().filter(Boolean)); return g; };
export const at = (o, x = 0, y = 0, z = 0, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.multiplyScalar(s); return o; };

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- textures ----------
const texes = new Map();
function groundTex(kind) {
  if (texes.has(kind)) return texes.get(kind);
  const R = rng(7);
  const base = { grass: '#4fbf3a', sand: '#e3bd55', dirt: '#a4602c', snow: '#f4f8ff', paving: '#a9aba4', road: '#56595f', wood: '#b67a43', water: '#2c9fe0', night: '#34506b' }[kind] || kind;
  const t = canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = base; g.fillRect(0, 0, w, w);
    if (kind === 'paving') {
      const cols = ['#e3dfd2', '#d8dccf', '#e6d8d6', '#d5dad8', '#ded8c8'];
      for (let r = 0; r < 8; r++) for (let i = -1; i < 6; i++) { g.fillStyle = cols[R() * 5 | 0]; g.beginPath(); g.roundRect(i * 204.8 + (r % 2) * 102 + 6, r * 128 + 6, 192, 116, 8); g.fill(); }
    } else if (kind === 'wood') {
      for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${R() < .5 ? '80,40,10' : '255,220,170'},${R() * .16})`; g.fillRect(i * 128, 0, 128, w); g.fillStyle = 'rgba(60,30,10,.55)'; g.fillRect(i * 128, 0, 5, w); }
    } else {
      for (let i = 0; i < 260; i++) { // soft blotches, wrapped so the tile repeats cleanly
        const x = R() * w, y = R() * w, r = 40 + R() * 110, d = R() < .5;
        for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) { if (x + ox < -r || x + ox > w + r || y + oy < -r || y + oy > w + r) continue; const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, d ? 'rgba(0,0,0,.075)' : 'rgba(255,255,220,.095)'); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); }
      }
      for (let i = 0; i < 2600; i++) { g.fillStyle = R() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.10)'; g.fillRect(R() * w, R() * w, 2 + R() * 3, 2 + R() * 7); }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; texes.set(kind, t); return t;
}
export function ground(kind = 'grass', size = 400, tile = 14) {
  const t = groundTex(kind).clone(); t.repeat.set(size / tile, size / tile); t.needsUpdate = true;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); o.rotation.x = -Math.PI / 2; o.receiveShadow = true; return o;
}
export function patch(kind, w, d, x = 0, z = 0, y = .03) { // path, plaza, rug or field laid on the ground
  const t = groundTex(kind).clone(); t.repeat.set(w / 14, d / 14); t.needsUpdate = true;
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, roughness: .95 })); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; return o;
}

// ---------- sky and light ----------
const TIMES = {
  day: { top: '#0b5fd0', mid: '#3f98ee', low: '#bfe2ff', cloud: '#ffffff', sun: '#fff3d6', sunI: 3.1, hemi: ['#cfe6ff', '#b9a77a', 1.55], dir: [-14, 26, 18], fog: '#bfe2ff' },
  sunset: { top: '#2b55c4', mid: '#a878b4', low: '#ffb35c', cloud: '#ffd9c0', sun: '#ffbf78', sunI: 3.0, hemi: ['#d9b4d8', '#a86a3c', 1.35], dir: [-22, 13, 14], fog: '#f0a868' },
  night: { top: '#070d2c', mid: '#142a63', low: '#33549b', cloud: '#5d78b8', sun: '#c3d4ff', sunI: 2.6, hemi: ['#a9bdf5', '#6a6f9a', 1.7], dir: [8, 16, 22], fog: '#203a78' },
  gloomy: { top: '#59697c', mid: '#8a99a8', low: '#c4ccd2', cloud: '#e4e8ec', sun: '#e8eef5', sunI: 1.7, hemi: ['#d2dce6', '#84847a', 1.6], dir: [-10, 26, 14], fog: '#c4ccd2' },
  gold: { top: '#5a2c02', mid: '#a55c08', low: '#d08a14', cloud: '#f7c24a', sun: '#ffd27a', sunI: 2.6, hemi: ['#ffcf70', '#8a4a08', 1.3], dir: [-8, 20, 20], fog: '#a55c08' },
};
function skyTex(name) {
  if (texes.has('sky' + name)) return texes.get('sky' + name);
  const T = TIMES[name], R = rng(21), N = 64, n = Array.from({ length: N * N }, R);
  const nz = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), q = (a, b) => n[((a % N) + N) % N + (((b % N) + N) % N) * N]; return lerp(lerp(q(xi, yi), q(xi + 1, yi), u), lerp(q(xi, yi + 1), q(xi + 1, yi + 1), u), v); };
  const t = canvasTex(2048, 1024, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h * .52); q.addColorStop(0, T.top); q.addColorStop(.45, T.top); q.addColorStop(.78, T.mid); q.addColorStop(1, T.low); g.fillStyle = q; g.fillRect(0, 0, w, h);
    const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const k = c.getContext('2d'), im = k.createImageData(1024, 256), col = new THREE.Color(T.cloud).convertLinearToSRGB();
    for (let y = 0; y < 256; y++) for (let x = 0; x < 1024; x++) {
      const u = x / 16, vv = y / 11; let f = 0, a = .5, m = 1; const wx = nz(u / 4, vv / 4) * 5;
      for (let o = 0; o < 5; o++) { f += a * nz((u + wx) * m * .5, vv * m * .75 + wx); a *= .5; m *= 2; }
      const band = clamp(y / 60) * clamp((256 - y) / 60), al = clamp((f - .5) * 5.2) * band, i = (y * 1024 + x) * 4;
      im.data[i] = col.r * 255; im.data[i + 1] = col.g * 255; im.data[i + 2] = col.b * 255; im.data[i + 3] = al * 225;
    }
    k.putImageData(im, 0, 0); g.drawImage(c, 0, h * .06, w, h * .42);
    if (name === 'night') { const S = rng(3); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(255,255,255,${.3 + S() * .7})`; g.fillRect(S() * w, S() * h * .45, 2, 2); } }
  });
  texes.set('sky' + name, t); return t;
}
function setTime(S, name) {
  const T = TIMES[name] || TIMES.day, g = S.group;
  const dome = new THREE.Mesh(geo('dome', () => new THREE.SphereGeometry(480, 48, 24)), new THREE.MeshBasicMaterial({ map: skyTex(TIMES[name] ? name : 'day'), side: THREE.BackSide, fog: false, toneMapped: false })); dome.rotation.y = S.skyTurn ?? 1.2; g.add(dome);
  const sun = new THREE.DirectionalLight(T.sun, T.sunI); sun.position.set(...T.dir); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .04; sun.shadow.radius = 3;
  g.add(sun, sun.target, new THREE.HemisphereLight(...T.hemi)); S.sun = sun; S.sunDir = V(...T.dir);
  S.fog = new THREE.Fog(T.fog, 90, 420);
}
function aimShadow(S, x, z, r) { // keep the shadow map tight around the action so shadows stay crisp
  const c = S.sun.shadow.camera; c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 160; c.updateProjectionMatrix();
  S.sun.target.position.set(x, 0, z); S.sun.position.set(x, 0, z).addScaledVector(S.sunDir.clone().normalize(), 70); S.sun.target.updateMatrixWorld();
}

// ---------- faces ----------
const FACES = ['happy', 'neutral', 'sad', 'shock', 'smug', 'angry', 'closed', 'worried', 'love'];
function drawFace(g, look, face, mouth, blink) {
  g.clearRect(0, 0, 512, 512); g.lineCap = 'round'; g.lineJoin = 'round';
  const ink = '#2a1a14', L = 168, R = 344, Y = 214, big = face === 'shock' ? 1.22 : 1;
  const eye = (x, s) => {
    if (blink || face === 'closed') { g.strokeStyle = ink; g.lineWidth = 13; g.beginPath(); g.arc(x, Y - 6, 32, .15 * Math.PI, .85 * Math.PI); g.stroke(); return; }
    const lid = { sad: .46, smug: .4, angry: .25, neutral: .1, worried: .06 }[face] || 0, rx = 35 * big, ry = 45 * big;
    g.save(); g.beginPath(); g.ellipse(x, Y, rx, ry, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip();
    const p = face === 'shock' ? 14 : 23; g.fillStyle = look.eyes || '#4a2f20'; g.beginPath(); g.arc(x + s * 3, Y + (lid ? 9 : 2), p + 7, 0, 7); g.fill(); g.fillStyle = '#120b08'; g.beginPath(); g.arc(x + s * 3, Y + (lid ? 9 : 2), p, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 9, Y - 8, 8, 0, 7); g.fill();
    if (lid) { g.fillStyle = look.lid; g.fillRect(x - 60, Y - 70, 120, 70 - ry + 2 * ry * lid); } g.restore();
    g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.ellipse(x, Y, rx, ry, 0, 0, 7); g.stroke();
    if (lid) { g.lineWidth = 11; g.beginPath(); const ly = Y - ry + 2 * ry * lid; const hw = rx * Math.sqrt(Math.max(.05, 1 - ((ly - Y) / ry) ** 2)); g.moveTo(x - hw, ly); g.lineTo(x + hw, ly); g.stroke(); }
    if (look.lashes) { g.lineWidth = 9; for (const a of [-.5, -.15, .2]) { g.beginPath(); g.moveTo(x + s * rx * .9, Y - ry * (.55 + a * .4)); g.lineTo(x + s * (rx + 17), Y - ry * (.75 + a * .8)); g.stroke(); } }
  };
  eye(L, -1); eye(R, 1);
  const br = { happy: [-6, 0], neutral: [0, 0], sad: [2, -13], shock: [-26, -5], smug: [0, 9], angry: [12, 19], closed: [0, -4], worried: [-8, -19], love: [-10, 0] }[face] || [0, 0];
  g.strokeStyle = look.browColor; g.lineWidth = 17; for (const [x, s] of [[L, -1], [R, 1]]) { g.beginPath(); g.moveTo(x + s * 36, 146 + br[0] - br[1]); g.lineTo(x - s * 32, 146 + br[0] + br[1]); g.stroke(); }
  g.fillStyle = 'rgba(240,90,90,.22)'; for (const x of [L - 48, R + 48]) { g.beginPath(); g.ellipse(x, 296, 34, 20, 0, 0, 7); g.fill(); }
  if (look.freckles) { g.fillStyle = 'rgba(140,70,30,.5)'; for (const x of [-58, -40, -48, 42, 60, 51]) { g.beginPath(); g.arc(256 + x * 1.6, 286 + Math.abs(x % 7) * 3, 5, 0, 7); g.fill(); } }
  const my = 346, open = clamp(mouth);
  if (open > .12 || face === 'shock') { // open mouth with teeth and tongue
    const w = face === 'shock' ? 30 : 46 + 10 * open, h = face === 'shock' ? 44 : 16 + 50 * open;
    g.save(); g.beginPath(); if (face === 'shock') g.ellipse(256, my, w, h, 0, 0, 7); else { g.moveTo(256 - w, my - 12); g.quadraticCurveTo(256, my - 4, 256 + w, my - 12); g.quadraticCurveTo(256 + w * .8, my + h, 256, my + h); g.quadraticCurveTo(256 - w * .8, my + h, 256 - w, my - 12); }
    g.fillStyle = '#5d1216'; g.fill(); g.clip(); g.fillStyle = '#e5484d'; g.beginPath(); g.ellipse(256, my + h, w * .62, h * .42, 0, 0, 7); g.fill(); if (face !== 'shock') { g.fillStyle = '#fff'; g.fillRect(256 - w, my - 18, 2 * w, 20); } g.restore();
    g.strokeStyle = ink; g.lineWidth = 7; g.stroke();
  } else {
    g.strokeStyle = ink; g.lineWidth = 12; g.beginPath();
    if (face === 'happy' || face === 'love' || face === 'closed') g.arc(256, my - 42, 58, .2 * Math.PI, .8 * Math.PI); else if (face === 'sad' || face === 'worried') g.arc(256, my + 48, 50, 1.25 * Math.PI, 1.75 * Math.PI);
    else if (face === 'smug') { g.moveTo(222, my + 6); g.quadraticCurveTo(272, my + 16, 304, my - 14); } else { g.moveTo(222, my); g.lineTo(290, my); } g.stroke();
  }
  if (look.glasses) { g.strokeStyle = look.glasses === true ? '#1c1c22' : look.glasses; g.lineWidth = 13; for (const x of [L, R]) { g.beginPath(); g.arc(x, Y, 62, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(L + 62, Y); g.lineTo(R - 62, Y); g.stroke(); }
}

// ---------- hair, hats, beards ----------
function hair(kind, c, tucked) {
  const m = mat(c, { roughness: .32 }), g = new THREE.Group();
  const cap = (d = .5) => { const o = mesh(geo('cap' + d, () => new THREE.SphereGeometry(.86, 28, 16, 0, 6.2832, 0, Math.PI * d)), m, 0, .62, -.04); o.scale.set(1, .92, .98); o.rotation.x = -.5; return o; };
  const spikes = (n, r, y, len, tilt, fat = .24) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .3, k = cone(fat, len * (1 + .25 * Math.sin(i * 5)), m, Math.cos(a) * r, y, Math.sin(a) * r - .05, 8); k.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt); g.add(k); } };
  const fringe = (n, y = .82, s = .23) => { for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 1.25; const b = ball(s, m, u, y + .16 - .05 * Math.sin(i * 2.4), .63 - u * u * .22, .85, 1.25, .62); b.rotation.z = -u * .5 + .25; g.add(b); } };
  const side = (len) => { for (const s of [-1, 1]) { const b = ball(.3, m, s * .7, .62 - len / 2, -.08, .55, len / .5, 1.35); g.add(b); } };
  if (kind === 'none') return g;
  g.add(cap(), box(1.5, .6, 1.3, m, 0, 1.16, -.03, .29));
  if (tucked) { side(.3); if (kind === 'long' || kind === 'bob') g.add(box(1.4, kind === 'long' ? 2.1 : 1.1, .42, m, 0, kind === 'long' ? -.22 : .25, -.62, .2)); if (kind === 'ponytail') g.add(ball(.34, m, 0, .2, -1, .9, 1.8, .9)); g.children[1].scale.y = .7; g.children[1].position.y = 1.1; return g; }
  if (kind === 'spiky') { spikes(9, .56, 1.2, .62, .75); spikes(5, .25, 1.42, .6, .35); fringe(5); side(.3); }
  if (kind === 'short') { fringe(6, .92, .2); side(.24); }
  if (kind === 'swept') { for (let i = 0; i < 5; i++) { const b = ball(.32, m, -.5 + i * .25, 1.12 + i * .045, .42, 1, .62, 1.05); b.rotation.z = .35; g.add(b); } side(.3); }
  if (kind === 'curly') { for (let i = 0; i < 7; i++) { const u = (i / 6 - .5) * 1.3; g.add(ball(.25, m, u, 1.08 + .05 * (i % 2), .56 - u * u * .4)); } const R = rng(4); for (let i = 0; i < 46; i++) { const a = R() * 6.283, h = R(), r = .84 * Math.sqrt(1 - (h * .92) ** 2); const z = Math.sin(a) * r; if (z > .5 && h < .3) continue; g.add(ball(.24, m, Math.cos(a) * r, .68 + h * .72, z - .05)); } }
  if (kind === 'bun') { fringe(6, .93, .22); side(.28); g.add(ball(.42, m, 0, 1.55, -.12, 1, .8, 1), ring(.27, .1, m, 0, 1.38, -.12)); g.children.at(-1).rotation.x = Math.PI / 2; }
  if (kind === 'bob') { fringe(6, .88); side(.95); g.add(box(1.45, 1.15, .5, m, 0, .25, -.58, .24)); }
  if (kind === 'long') { fringe(5, .9); side(1.2); g.add(box(1.4, 2.1, .42, m, 0, -.22, -.62, .2)); }
  if (kind === 'ponytail') { fringe(5, .9); side(.28); const p = ball(.34, m, 0, .5, -1.05, .9, 1.9, .9); p.rotation.x = .3; g.add(p, ball(.2, '#e8434b', 0, 1.0, -.82)); }
  if (kind === 'pigtails') { fringe(5, .9); for (const s of [-1, 1]) g.add(ball(.33, m, s * 1.0, .42, -.1, .85, 1.5, .85), ball(.15, '#ffd23c', s * .84, .82, -.1)); }
  return g;
}
function hat(kind, c) {
  const g = new THREE.Group(), y = 1.02; if (!kind) return g;
  if (kind === 'tophat') g.add(tube(1.15, 1.15, .1, c, 0, y, 0), tube(.76, .7, 1.1, c, 0, y + .58, 0), tube(.74, .73, .2, '#e2b13c', 0, y + .16, 0));
  if (kind === 'straw') g.add(tube(1.4, 1.45, .1, c, 0, y - .04, 0), tube(.62, .8, .55, c, 0, y + .27, 0), tube(.79, .82, .16, '#c8372d', 0, y + .1, 0));
  if (kind === 'fedora') g.add(tube(1.2, 1.24, .1, c, 0, y, 0), tube(.66, .8, .58, c, 0, y + .32, 0), tube(.81, .82, .16, '#22201f', 0, y + .12, 0));
  if (kind === 'cap') { const d = mesh(geo('hc', () => new THREE.SphereGeometry(.92, 24, 12, 0, 6.2832, 0, 1.5)), c, 0, y - .06, -.03), v = box(1.36, .1, .95, c, 0, y + .02, .98, .05); d.scale.y = .72; v.rotation.x = .1; g.add(d, v, tube(.9, .92, .2, c, 0, y + .03, -.03), ball(.09, c, 0, y + .6, -.03)); }
  if (kind === 'beanie') g.add(mesh(geo('hc', () => new THREE.SphereGeometry(.92, 24, 12, 0, 6.2832, 0, 1.5)), c, 0, y - .06, -.05), tube(.93, .95, .28, c, 0, y + .06, -.05), ball(.2, '#fff', 0, y + .9, 0));
  if (kind === 'crown') { g.add(tube(.8, .74, .36, mat(c, { metalness: .5, roughness: .25 }), 0, y + .15, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; g.add(cone(.17, .42, mat(c, { metalness: .5, roughness: .25 }), Math.cos(a) * .68, y + .5, Math.sin(a) * .68, 6), ball(.08, '#e33b4e', Math.cos(a) * .79, y + .15, Math.sin(a) * .79)); } }
  if (kind === 'chef') { g.add(tube(.76, .72, .5, c, 0, y + .15, 0)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.add(ball(.42, c, Math.cos(a) * .42, y + .62, Math.sin(a) * .42)); } g.add(ball(.5, c, 0, y + .75, 0)); }
  if (kind === 'helmet') g.add(mesh(geo('hh', () => new THREE.SphereGeometry(1.0, 24, 12, 0, 6.2832, 0, 1.5)), c, 0, y - .02, 0), tube(1.12, 1.16, .1, c, 0, y + .02, .08), box(.3, .16, 1.7, c, 0, y + .92, 0));
  return g;
}

// ---------- characters ----------
function shirtTex(look) {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = look.shirt; g.fillRect(0, 0, 256, 256); const c2 = look.accent || '#ffe14a';
    const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
    if (look.print === 'stripes') { g.fillStyle = c2; for (let y = 30; y < 256; y += 64) g.fillRect(0, y, 256, 30); }
    if (look.print === 'jacket') { g.fillStyle = look.under || '#fff'; g.beginPath(); g.moveTo(80, 0); g.lineTo(176, 0); g.lineTo(158, 256); g.lineTo(98, 256); g.fill(); }
    if (look.print === 'overalls') { g.fillStyle = c2; g.fillRect(48, 96, 160, 160); g.fillRect(48, 0, 30, 100); g.fillRect(178, 0, 30, 100); g.fillStyle = '#f7d154'; for (const x of [63, 193]) { g.beginPath(); g.arc(x, 108, 11, 0, 7); g.fill(); } }
    if (look.print === 'apron') { g.fillStyle = c2; g.beginPath(); g.roundRect(46, 50, 164, 230, 20); g.fill(); g.fillRect(60, 0, 18, 60); g.fillRect(178, 0, 18, 60); }
    if (look.print === 'bolt') { g.fillStyle = c2; g.beginPath(); for (const [x, y] of [[148, 40], [78, 146], [122, 146], [104, 222], [182, 108], [136, 108]]) g.lineTo(x, y); g.fill(); }
    if (look.print === 'heart') { g.fillStyle = c2; g.beginPath(); g.moveTo(128, 190); g.bezierCurveTo(20, 110, 70, 40, 128, 90); g.bezierCurveTo(186, 40, 236, 110, 128, 190); g.fill(); }
    if (look.print === 'star') { g.fillStyle = c2; star(128, 126, 66); g.fill(); }
    if (look.print === 'suit') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(88, 0); g.lineTo(168, 0); g.lineTo(128, 150); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(117, 10); g.lineTo(139, 10); g.lineTo(144, 110); g.lineTo(128, 134); g.lineTo(112, 110); g.fill(); }
    if (typeof look.print === 'number' || /^\d+$/.test(look.print || '')) { g.fillStyle = c2; g.font = '800 150px Caption'; g.textAlign = 'center'; g.fillText(look.print, 128, 182); }
  });
}
const J0 = () => ({ y: 0, z: 0, tilt: 0, roll: 0, turn: 0, tx: 0, ty: 0, hx: 0, hy: 0, hz: 0, lx: 0, lz: .06, le: 0, rx: 0, rz: .06, re: 0, ll: 0, rl: 0, sq: 1 });
// Pose library. l/r = character's own left/right arm: x swings forward (negative) and back, z lifts sideways, e bends the elbow.
export const POSES = {
  idle: (t) => ({ y: .03 * Math.sin(t * 3), hy: .1 * Math.sin(t * 1.3), hz: .03 * Math.sin(t * 2), lx: .05 * Math.sin(t * 2), rx: -.05 * Math.sin(t * 2) }),
  talk: (t) => ({ y: .04 * Math.sin(t * 7), hx: .07 * Math.sin(t * 9), hz: .06 * Math.sin(t * 4), rx: -.75 + .22 * Math.sin(t * 6), re: -.8 + .25 * Math.sin(t * 7), rz: .3, lx: .05 }),
  walk: (t, s = 9) => ({ y: .1 * Math.abs(Math.sin(t * s)), ll: .75 * Math.sin(t * s), rl: -.75 * Math.sin(t * s), lx: -.7 * Math.sin(t * s), rx: .7 * Math.sin(t * s), roll: .04 * Math.sin(t * s) }),
  run: (t) => ({ y: .22 * Math.abs(Math.sin(t * 14)), tilt: .22, ll: 1.05 * Math.sin(t * 14), rl: -1.05 * Math.sin(t * 14), lx: -1.1 * Math.sin(t * 14), rx: 1.1 * Math.sin(t * 14), le: -1, re: -1 }),
  carry: (t) => ({ ...POSES.walk(t), lx: -1.25, rx: -1.25, lz: -.12, rz: -.12 }),
  hold: (t) => ({ y: .03 * Math.sin(t * 3), lx: -1.3, rx: -1.3, lz: -.12, rz: -.12 }),
  wave: (t) => ({ y: .04 * Math.sin(t * 6), rz: 2.55 + .3 * Math.sin(t * 13), re: -.15, hz: -.08 }),
  cheer: (t) => ({ y: .45 * Math.abs(Math.sin(t * 8)), lz: 2.75 + .2 * Math.sin(t * 16), rz: 2.75 - .2 * Math.sin(t * 16), hx: -.18 }),
  raise: (t) => ({ y: .03 * Math.sin(t * 3), rx: -2.75, rz: .12, hx: -.15 }),
  point: (t) => ({ rx: -1.5 + .03 * Math.sin(t * 9), rz: -.05, hx: .02 * Math.sin(t * 5) }),
  think: (t) => ({ rx: -1.05, re: -1.75, rz: -.3, lx: -.6, le: -1.3, lz: -.4, hx: .14, hz: .12 + .04 * Math.sin(t * 3) }),
  shrug: (t) => ({ lz: .75, rz: .75, le: -1.5, re: -1.5, lx: -.35, rx: -.35, hz: .16, y: .05 }),
  shock: (t) => ({ lz: 1.05 + .05 * Math.sin(t * 30), rz: 1.05 - .05 * Math.sin(t * 30), le: -.35, re: -.35, hx: -.16, tilt: -.1 }),
  facepalm: () => ({ rx: -2.05, re: -1.2, rz: -.35, hx: .34 }),
  sad: (t) => ({ hx: .38, tilt: .08, lx: -.08, rx: -.08, hz: .04 * Math.sin(t * 2) }),
  dig: (t) => { const s = Math.sin(t * 8); return { tilt: .32 + .16 * s, lx: -1.2 + .55 * s, rx: -1.2 + .55 * s, lz: -.12, rz: -.12, hx: .1 }; },
  hug: () => ({ lx: -1.45, rx: -1.45, lz: -.42, rz: -.42, hz: .24, tilt: .06 }),
  sit: (t) => ({ y: -1.55, ll: -1.5, rl: -1.5, lx: -.35, rx: -.35, hy: .06 * Math.sin(t * 2) }),
  fly: (t) => ({ tilt: 1.2, lx: -2.9, rx: -2.9, ll: .2 * Math.sin(t * 18), rl: -.2 * Math.sin(t * 18), hx: -.7 }),
  flail: (t) => ({ lz: 1.6 + 1.0 * Math.sin(t * 22), rz: 1.6 + 1.0 * Math.cos(t * 22), ll: .6 * Math.sin(t * 20), rl: -.6 * Math.sin(t * 20), hx: -.2 }),
  lie: () => ({ tilt: -1.5, y: .5, lz: 1.1, rz: 1.1 }),
  dance: (t) => ({ y: .2 * Math.abs(Math.sin(t * 7)), roll: .14 * Math.sin(t * 7), lz: 1.5 + .9 * Math.sin(t * 7), rz: 1.5 - .9 * Math.sin(t * 7), ty: .25 * Math.sin(t * 7) }),
  sneak: (t) => ({ ...POSES.walk(t, 5), tilt: .34, lx: -1.1, rx: -1.1, le: -1.4, re: -1.4, hx: -.28 }),
};
export function character(look = {}) {
  look = { skin: '#f0bd92', shirt: '#2f7fe6', pants: '#2b3f73', shoes: '#f5f5f5', sole: '#d8342f', hair: 'short', hairColor: '#6a3c22', size: 1, ...look };
  look.lid = look.skin; look.browColor = look.brow || look.hairColor;
  const root = new THREE.Group(), rig = new THREE.Group(), hips = new THREE.Group(); root.add(rig); rig.add(hips);
  const skin = mat(look.skin, { roughness: .55 }), sh = mat(look.shirt, { roughness: .6 }), sleeve = mat(look.sleeve || look.shirt, { roughness: .6 }), pants = mat(look.pants, { roughness: .75 });
  const torso = new THREE.Group(); torso.position.y = 2; hips.add(torso);
  torso.add(box(2, 2, 1.05, sh, 0, 1, 0, .13));
  const front = new THREE.Mesh(geo('front', () => new THREE.PlaneGeometry(1.74, 1.74)), new THREE.MeshStandardMaterial({ map: shirtTex(look), roughness: .6 })); front.position.set(0, 1, .53); front.receiveShadow = true; if (look.print) torso.add(front);
  torso.add(box(2.04, .2, 1.1, look.belt || '#24242a', 0, .1, 0, .06), box(.34, .24, .1, '#e4b32f', 0, .1, .56, .04));
  if (look.cape) { const c = box(1.8, 2.7, .1, look.cape, 0, .75, -.66, .05); c.rotation.x = .12; torso.add(c); }
  if (look.necklace) for (let i = 0; i < 9; i++) { const a = Math.PI * (i / 8); torso.add(ball(.09, look.necklace, -Math.cos(a) * .5, 1.92 - Math.sin(a) * .32, .56)); }
  if (look.coat) { for (const sx of [-1, 1]) { torso.add(box(.62, 2.0, .1, look.coat, sx * .73, 1, .57, .05)); hips.add(box(.66, 1.1, .12, look.coat, sx * .72, 1.5, .6, .05)); } hips.add(box(2.1, 1.1, .12, look.coat, 0, 1.5, -.58, .05), box(.12, 1.1, 1.2, look.coat, 1.05, 1.5, 0, .05), box(.12, 1.1, 1.2, look.coat, -1.05, 1.5, 0, .05)); torso.add(box(2.06, 1.96, .1, look.coat, 0, 1, -.55, .05)); }
  if (look.pocket) torso.add(box(.42, .4, .06, look.pocket, .55, 1.35, .66, .04), tube(.035, .035, .3, '#d8342f', .48, 1.6, .67), tube(.035, .035, .3, '#2f7fe6', .62, 1.6, .67));
  if (look.badge) { const b = cone(.2, .06, '#ffd23c', .55, 1.45, .58, 5); b.rotation.x = Math.PI / 2; torso.add(b); }
  if (look.shawl) { for (const sx of [-1, 1]) torso.add(box(1.14, .7, 1.2, look.shawl, sx * 1.5, 1.72, 0, .16)); torso.add(box(2.2, .66, 1.26, look.shawl, 0, 1.76, 0, .16), box(.55, 1.7, .1, look.shawl, .45, .95, .6, .05), box(.55, .16, .12, '#ffd27a', .45, .16, .61, .04)); }
  if (look.backpack) { torso.add(box(1.5, 1.6, .7, look.backpack, 0, 1.05, -.86, .2), box(1.1, .7, .3, look.backpack, 0, .75, -1.26, .12)); for (const sx of [-1, 1]) torso.add(box(.24, 1.9, .08, look.backpack, sx * .68, 1.05, .56, .04)); }
  if (look.tie) torso.add(box(.34, 1.3, .07, look.tie, 0, 1.2, .57, .05), box(.42, .3, .1, look.tie, 0, 1.86, .57, .06));
  if (look.sash) { const s = box(.34, 2.35, .06, look.sash, 0, 1, .56, .03); s.rotation.z = -.72; torso.add(s); }
  const arm = s => { const g = new THREE.Group(), e = new THREE.Group(); g.position.set(s * 1.5, 1.86, 0); g.add(box(1, 1.12, 1.04, sleeve, 0, -.42, 0, .14)); e.position.y = -.9; e.add(box(.92, 1.18, .94, look.gloves || (look.longSleeves ? sleeve : skin), 0, -.44, 0, .17)); if (look.longSleeves) e.add(box(.94, .4, .96, look.gloves || skin, 0, -.9, 0, .17)); const h = new THREE.Group(); h.position.y = -1.05; e.add(h); g.add(e); torso.add(g); return { g, e, h }; };
  const A = { l: arm(1), r: arm(-1) };
  const leg = s => { const g = new THREE.Group(); g.position.set(s * .5, 2, 0); if (!look.skirt) g.add(box(.98, 1.7, 1.02, pants, 0, -.85, 0, .1)); else g.add(box(.7, 1.7, .7, skin, 0, -.85, 0, .1)); g.add(box(1, .3, 1.2, look.shoes, 0, -1.7, .08, .1), box(1.02, .14, 1.24, look.sole, 0, -1.93, .08, .05)); hips.add(g); return g; };
  const LL = leg(1), RL = leg(-1); if (look.skirt) hips.add(tube(.95, 1.35, 1.35, look.skirt, 0, 1.45, 0));
  const head = new THREE.Group(); head.position.y = 2; torso.add(head);
  head.add(tube(.42, .5, .2, skin, 0, .04, 0), box(1.42, 1.28, 1.34, skin, 0, .7, 0, .4));
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const fg = geo('face', () => { const p = new THREE.PlaneGeometry(1.26, 1.26, 16, 1), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const x = Math.abs(a.getX(i)); a.setZ(i, x > .31 ? -(.4 - Math.sqrt(Math.max(0, .16 - (x - .31) ** 2))) : 0); } p.computeVertexNormals(); return p; }); // follows the head's rounded corners
  const fm = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 })); fm.position.set(0, .66, .682); head.add(fm);
  head.add(hair(look.hair, look.hairColor, look.hat && look.hat !== 'crown'), hat(look.hat, look.hatColor || '#26262c'));
  if (look.beard) { const b = mat(look.beard, { roughness: .5 }); head.add(ball(.36, b, 0, -.02, .5, 1.6, .95, .62), ball(.3, b, 0, -.45, .52, 1.1, 1.5, .5)); for (const s of [-1, 1]) head.add(ball(.22, b, s * .62, .32, .42, .6, 1.6, .9)); }
  if (look.mustache) for (const s of [-1, 1]) { const b = ball(.17, look.mustache, s * .19, .47, .72, 1.5, .55, .5); b.rotation.z = -s * .3; head.add(b); }
  if (look.shades) { for (const sx of [-1, 1]) head.add(box(.52, .36, .1, '#141418', sx * .29, .76, .72, .1)); head.add(box(.2, .08, .1, '#141418', 0, .82, .73, .03)); }
  if (look.goggles) { for (const sx of [-1, 1]) { const g = tube(.27, .27, .16, look.goggles, sx * .3, 1.17, .7), l = tube(.2, .2, .18, mat('#8fe3ff', { roughness: .1, emissive: '#2a9fd0', emissiveIntensity: .35 }), sx * .3, 1.17, .71); g.rotation.x = l.rotation.x = Math.PI / 2; head.add(g, l); } head.add(box(1.72, .16, 1.5, '#3a2a22', 0, 1.17, -.06, .06)); }
  if (look.earrings) for (const sx of [-1, 1]) head.add(ball(.09, look.earrings, sx * .74, .42, .1));
  if (look.bow) for (const sx of [-1, 1]) { const b = cone(.26, .42, look.bow, .42 + sx * .22, 1.5, .1, 8); b.rotation.z = sx * Math.PI / 2; head.add(b); }
  if (look.bindi) head.add(ball(.05, look.bindi, 0, .97, .67));
  root.scale.setScalar(look.size); let last = '';
  const c = {
    root, rig, head, torso, handL: A.l.h, handR: A.r.h, look, faceName: 'happy', mouthV: 0, blink: true, seed: Math.random(),
    at(x, y, z, ry = 0) { root.position.set(x, y, z); root.rotation.y = ry; return c; },
    face(f) { c.faceName = f; return c; }, mouth(v) { c.mouthV = v; return c; },
    // pose('wave', t) or pose([[0,'idle'],[.6,'wave',{hx:.2}]], t): keyed poses blend over .16s
    pose(p, t, extra) {
      const keys = typeof p === 'string' ? [[-9, p]] : p; let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++;
      const get = k => ({ ...J0(), ...POSES[k[1]](Math.max(0, t) + c.seed), ...(k[2] || {}) }); let q = get(keys[i]);
      if (i > 0) { const m = ease.inout(ramp(t, keys[i][0], keys[i][0] + .16)); if (m < 1) { const o = get(keys[i - 1]); for (const n in q) q[n] = lerp(o[n], q[n], m); } }
      if (extra) for (const n in extra) q[n] += extra[n];
      rig.position.set(0, q.y, q.z); rig.rotation.set(q.tilt, q.turn, q.roll); rig.scale.set(1 / Math.sqrt(q.sq), q.sq, 1 / Math.sqrt(q.sq)); torso.rotation.set(q.tx, q.ty, 0); head.rotation.set(q.hx, q.hy, q.hz);
      A.l.g.rotation.set(q.lx, 0, q.lz); A.l.e.rotation.x = q.le; A.r.g.rotation.set(q.rx, 0, -q.rz); A.r.e.rotation.x = q.re; LL.rotation.x = q.ll; RL.rotation.x = q.rl; return c;
    },
    hold(o, hand = 'r') { A[hand].h.add(o); return c; },
    wear(o) { head.add(o); return c; },
    flush(T) { const bl = c.blink && (T * .37 + c.seed) % 1 < .045 && c.faceName !== 'shock' ? 1 : 0, k = c.faceName + bl + Math.round(c.mouthV * 5); if (k !== last) { drawFace(cv.getContext('2d'), look, c.faceName, Math.round(c.mouthV * 5) / 5, bl); tex.needsUpdate = true; last = k; } },
  };
  return c;
}
export function randomLook(R) { // background townsfolk
  const p = a => a[R() * a.length | 0];
  return { skin: p(['#f0bd92', '#d99a6c', '#a86b42', '#7a4a2d', '#f6cfaa']), shirt: p(['#f2c61f', '#7d3fd0', '#ef5da0', '#22a876', '#e2413b', '#2f7fe6', '#ff8b2b']), pants: p(['#2b3f73', '#3d3d47', '#4aa6dd', '#5a3a26']), hair: p(['short', 'spiky', 'curly', 'bob', 'swept', 'ponytail', 'long']), hairColor: p(['#241a18', '#5b3420', '#e4b64c', '#a5441f', '#1c1c22']), print: p([null, 'star', 'stripes', 'jacket', 'heart']), accent: p(['#fff', '#ffe14a', '#1c2c55']) };
}
export function crowd(S, n, place, seed = 5) { const R = rng(seed); return Array.from({ length: n }, (_, i) => { const c = S.cast(randomLook(R)); c.seed = R() * 9; c.at(...place(i, R)); return c; }); }

// ---------- animals ----------
export function animal(kind = 'dog', color, extra) {
  const g = new THREE.Group(), head = new THREE.Group(), legs = []; const C = color || { dog: '#c98a4b', cat: '#ef9a3c', cow: '#ffffff', chicken: '#ffffff', pig: '#f59fb0', frog: '#46c83c', sheep: '#fbf7ee', horse: '#8a5430' }[kind] || '#c98a4b';
  const eye = (x, y, z, r = .11) => [ball(r, '#fff', x, y, z), ball(r * .62, '#17110f', x, y, z + r * .52)];
  if (kind === 'chicken') { g.add(ball(.6, C, 0, .95, 0, .9, 1, 1.1), ball(.2, C, 0, 1.25, -.7, 1, 1.4, .8)); for (const s of [-1, 1]) g.add(tube(.05, .05, .5, '#f0a020', s * .22, .25, 0), ball(.26, C, s * .52, .95, 0, .4, .9, 1.3)); head.position.set(0, 1.45, .35); head.add(ball(.36, C, 0, .15, 0), cone(.13, .3, '#f5a623', 0, .1, .42), ball(.12, '#e2352f', 0, .55, 0, .6, 1.2, 1.4), ball(.09, '#e2352f', 0, -.12, .34), ...eye(-.17, .22, .27, .08), ...eye(.17, .22, .27, .08)); head.children[1].rotation.x = Math.PI / 2; }
  else if (kind === 'frog') { g.add(ball(.6, C, 0, .45, 0, 1.05, .75, 1)); for (const s of [-1, 1]) g.add(ball(.28, C, s * .52, .25, -.1, .8, .9, 1.3), ball(.14, C, s * .4, .08, .5, 1.2, .5, 1.5)); head.position.set(0, .75, .25); head.add(ball(.48, C, 0, .05, 0, 1.15, .75, 1), box(.5, .04, .04, '#17360f', 0, -.02, .48, .015)); for (const s of [-1, 1]) head.add(ball(.2, C, s * .27, .36, .12), ...eye(s * .27, .4, .24, .14)); }
  else { const big = kind === 'cow' || kind === 'horse' ? 1.5 : kind === 'cat' ? .75 : 1; const body = new THREE.Group(); body.add(box(1.1, 1, 1.9, C, 0, 1.2, 0, .3)); for (const x of [-.34, .34]) for (const z of [-.65, .65]) { const l = group(box(.34, .85, .34, kind === 'sheep' ? '#3a3330' : C, 0, -.4, 0, .08), box(.36, .14, .38, '#3a2a22', 0, -.78, 0, .04)); l.position.set(x, .85, z); legs.push(l); body.add(l); }
    if (kind === 'sheep') { const R = rng(2); for (let i = 0; i < 26; i++) body.add(ball(.36, C, (R() - .5) * 1.2, 1.1 + R() * .6, (R() - .5) * 1.9)); }
    if (kind === 'cow') { const R = rng(9); for (let i = 0; i < 7; i++) body.add(ball(.26, '#1c1a1c', (i % 2 ? .47 : -.47), .95 + R() * .5, (R() - .5) * 1.5, .35, 1 + R() * .4, 1 + R())); }
    body.add(at(tube(.06, .08, .8, C, 0, 0, 0), 0, 1.5, -1.05)); body.children.at(-1).rotation.x = kind === 'cat' ? -.25 : -.7; if (kind === 'cat') { body.children.at(-1).scale.y = 1.6; body.children.at(-1).position.y = 1.9; }
    head.position.set(0, 1.75, .95); const face = kind === 'sheep' ? '#3a3330' : C, cat = kind === 'cat'; head.add(...[box(.85, .8, .75, face, 0, .2, .1, .24), cat ? [ball(.15, '#fbf3ea', -.11, .0, .46, 1, .8, .7), ball(.15, '#fbf3ea', .11, .0, .46, 1, .8, .7), ball(.06, '#ef7d95', 0, .1, .56), ...[-1, 1].flatMap(q => [.05, -.05].map(h => { const w = box(.42, .02, .02, '#ffffff', q * .42, h, .5, .008); w.rotation.z = q * h * 3; return w; }))] : [box(.55, .4, .36, kind === 'cow' || kind === 'pig' ? '#f28aa0' : '#fbe6cf', 0, .02, .5, .15), ball(.09, '#2a1a18', -.12, .06, .68), ball(.09, '#2a1a18', .12, .06, .68)], ...eye(-.23, .36, .44, .12), ...eye(.23, .36, .44, .12)].flat());
    for (const s of [-1, 1]) { const e = kind === 'cat' ? cone(.2, .44, C, s * .3, .74, .05, 4) : ball(.2, kind === 'dog' ? '#7a4a24' : face, s * .5, kind === 'dog' ? .32 : .5, .02, kind === 'cow' ? 1.3 : .5, kind === 'dog' ? 1.6 : .7, .8); head.add(e); if (kind === 'cow') head.add(cone(.08, .3, '#f1e3c0', s * .28, .74, 0, 8)); }
    body.add(head); body.scale.setScalar(big); g.add(body); }
  if (!head.parent) g.add(head);
  for (const [k, v] of Object.entries(extra || {})) { const f = kind === 'chicken' || kind === 'frog' ? .55 : 1; if (k === 'shades') { for (const sx of [-1, 1]) head.add(box(.3 * f, .22 * f, .08, '#141418', sx * .23 * f, .36 * (f < 1 ? .62 : 1), (f < 1 ? .4 : .56), .05)); head.add(box(.16 * f, .05, .08, '#141418', 0, .4 * (f < 1 ? .62 : 1), (f < 1 ? .4 : .56), .02)); } if (k === 'hat') { const h = hat(v[0], v[1]); h.scale.setScalar((kind === 'cat' ? .4 : .52) * (f < 1 ? .62 : 1)); h.position.y = f < 1 ? .12 : kind === 'cat' ? .2 : .08; head.add(h); } if (k === 'tie') head.add(box(.2 * f, .55 * f, .06, v, 0, -.5 * f - (f < 1 ? .05 : 0), f < 1 ? .3 : .3, .04)); if (k === 'collar') head.add(at(ring(.4, .07, v, 0, 0, 0), 0, -.22, -.05), ball(.1, '#ffd23c', 0, -.32, .36)); }
  return { root: g, head, at(x, y, z, ry = 0, s = 1) { g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); return this; }, move(t, speed = 10) { legs.forEach((l, i) => l.rotation.x = .6 * Math.sin(t * speed + (i % 3 ? 0 : Math.PI))); head.rotation.x = .1 * Math.sin(t * speed); return this; }, idle(t) { head.rotation.set(.08 * Math.sin(t * 2.3), .25 * Math.sin(t * 1.1), 0); return this; } };
}

// ---------- props and buildings ----------
export function sign(text, w = 4, h = 1.1, o = {}) {
  const lines = String(text).split('\n'), tex = canvasTex(1024, Math.max(64, Math.round(1024 * h / w)), (g, W, H) => { g.fillStyle = o.bg || '#fff8e6'; g.fillRect(0, 0, W, H); g.fillStyle = o.color || '#7a3b16'; let s = H * .72 / lines.length; g.font = `800 ${s}px Caption`; const mw = Math.max(...lines.map(l => g.measureText(l).width)); if (mw > W * .9) { s *= W * .9 / mw; g.font = `800 ${s}px Caption`; } g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * s * 1.05 + s * .04)); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 })); f.position.z = .13; f.receiveShadow = true;
  return group(box(w + .3, h + .3, .22, o.frame || '#7b4a26', 0, 0, 0, .06), f);
}
export const signpost = (text, o) => { const s = sign(text, 3.2, 1.6, o); s.position.y = 3; return group(tube(.13, .13, 3, '#7b4a26', 0, 1.5, -.1), s); };
export function tree(kind = 'round', s = 1) { const g = new THREE.Group(); g.add(tube(.35, .5, 3, '#7a4c2b', 0, 1.5, 0)); if (kind === 'pine') for (let i = 0; i < 4; i++) g.add(cone(2.3 - i * .45, 2.2, i % 2 ? '#1f8a3f' : '#24994a', 0, 3 + i * 1.25, 0, 10)); else for (const [x, y, z, r] of [[0, 4.6, 0, 1.9], [1.3, 4, .3, 1.3], [-1.3, 4.1, -.2, 1.35], [.2, 5.8, -.3, 1.3]]) g.add(mesh(geo('ico' + r, () => new THREE.IcosahedronGeometry(r, 2)), '#43b649', x, y, z)); g.scale.setScalar(s); return g; }
function prism(w, h, d, c) { const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), mat(c)); o.position.z = -d / 2; o.castShadow = o.receiveShadow = true; return group(o); }
export function house(o = {}) { const { wall = '#ffe9c9', roof = '#d9502e', door = '#7a4322', w = 7, h = 5, d = 6 } = o, r = prism(w + 1.4, 3, d + 1.2, roof); r.position.y = h; const g = group(box(w, h, d, wall, 0, h / 2, 0, .1), r, box(1.7, 3, .2, door, 0, 1.5, d / 2 + .05, .06), ball(.12, '#f0c33c', .55, 1.5, d / 2 + .2), box(w + .2, .5, d + .2, '#a8a29a', 0, .25, 0, .05)); for (const s of [-1, 1]) g.add(box(1.5, 1.5, .14, '#fff', s * w * .32, 3.2, d / 2 + .02, .05), box(1.15, 1.15, .18, '#7fd0f5', s * w * .32, 3.2, d / 2 + .03, .03), box(1.7, .3, .4, '#c9793b', s * w * .32, 2.3, d / 2 + .2, .06)); return g; }
export function barn(o = {}) { const g = house({ wall: '#c22a22', roof: '#4c5563', w: 11, h: 7, d: 10, ...o }); return g; }
export function stall(text = 'SHOP', o = {}) { const { c1 = '#f6c21e', c2 = '#ffffff', wood = '#9a6233' } = o, g = new THREE.Group(); g.add(box(6, 2.1, 1.6, wood, 0, 1.05, 0, .06), box(6.4, .24, 2, '#6d401f', 0, 2.2, 0, .06), box(6, 5.6, .2, '#7d4b26', 0, 2.8, -2.6, .05)); for (const x of [-2.9, 2.9]) for (const z of [.6, -2.5]) g.add(box(.28, 6, .28, '#6d401f', x, 3, z, .05)); for (let i = 0; i < 8; i++) { const b = box(.82, .14, 3.9, i % 2 ? c2 : c1, -2.87 + i * .82, 5.6, -.7, .03); b.rotation.x = .28; const f = box(.82, .6, .1, i % 2 ? c2 : c1, -2.87 + i * .82, 4.8, 1.2, .04); g.add(b, f); } const s = sign(text, 5.6, 1.2, o); s.position.set(0, 6.9, .8); g.add(s); return g; }
export function grandBuilding(text = 'BANK', o = {}) { const { c = '#f7f3ea', roof = '#c62c2c', trim = '#e8b93a' } = o, g = new THREE.Group(); g.add(box(16, 9, 9, c, 0, 5.5, -3, .1), box(18, 1, 13, '#d9d4c8', 0, .5, 0, .08), box(18, 1.8, 12.4, roof, 0, 11, -1, .1), box(18.4, .4, 12.8, trim, 0, 10, -1, .08)); for (const x of [-7.5, -4.6, 4.6, 7.5]) g.add(tube(.75, .85, 9, '#fff', x, 5.3, 4.4)); g.add(box(3.6, 6, .3, trim, 0, 4, 1.6, .1), box(3, 5.4, .4, '#6b4a14', 0, 3.8, 1.66, .06)); const p = prism(16, 3.2, 2, c); p.position.set(0, 11.9, 4); g.add(p); const s = sign(text, 9, 1.3, { bg: roof, color: '#ffe27a', frame: trim }); s.position.set(0, 11, 5.4); g.add(s); return g; }
export function fence(n = 8, c = '#fff') { const g = new THREE.Group(); for (let i = 0; i < n; i++) g.add(box(.3, 1.8, .16, c, i * 1.2, .9, 0, .06)); g.add(box(n * 1.2, .2, .12, c, (n - 1) * .6, 1.3, -.1, .04), box(n * 1.2, .2, .12, c, (n - 1) * .6, .6, -.1, .04)); return g; }
export function bunting(w = 16, n = 14) { const g = new THREE.Group(), cs = ['#e8413b', '#ffc928', '#3fae55', '#2f8fe6', '#ef6bb0', '#ff8b2b']; for (let i = 0; i < n; i++) { const u = i / (n - 1), y = -Math.sin(u * Math.PI) * 1.2, f = cone(.45, .9, cs[i % 6], (u - .5) * w, y - .5, 0, 3); f.scale.z = .12; f.rotation.x = Math.PI; g.add(f, box(w / n * 1.12, .05, .05, '#555', (u - .5) * w, y, 0, .02)); } return g; }
export const hill = (r = 30, c = '#52bf45', h = .35) => { const o = ball(r, c, 0, 0, 0, 1, h, 1); o.castShadow = false; return group(o); };
export function cloud(s = 1, seed = 1) { const R = rng(seed), g = new THREE.Group(), m = mat('#ffffff', { roughness: 1, emissive: '#9fb4cc', emissiveIntensity: .35 }); for (let i = 0; i < 8; i++) { const b = ball(1, m, (i - 3.5) * 1.1, R() * .9, R() * 1.4, 1 + R(), .8 + R() * .7, 1 + R()); b.castShadow = false; g.add(b); } g.scale.setScalar(s); return g; }
export const rock = (s = 1, c = '#9a948c') => { const o = mesh(geo('rock', () => new THREE.DodecahedronGeometry(1, 0)), mat(c, { flatShading: true, roughness: .9 })); o.scale.set(s, s * .7, s * .9); return group(o); };
export function car(c = '#e8413b') { const g = group(box(4, 1.1, 7.4, c, 0, 1.3, 0, .3), box(3.5, 1.2, 3.8, '#a9e0f7', 0, 2.4, -.3, .3), box(3.6, .24, 3.6, c, 0, 3.02, -.3, .1), box(4.1, .4, .4, '#d8dade', 0, .95, 3.65, .1), box(4.1, .4, .4, '#d8dade', 0, .95, -3.65, .1)); for (const x of [-1.95, 1.95]) for (const z of [-2.3, 2.3]) { const w = group(tube(.8, .8, .5, '#212126', 0, 0, 0), tube(.4, .4, .54, '#d8dade', 0, 0, 0)); w.rotation.z = Math.PI / 2; w.position.set(x, .8, z); g.add(w); } for (const x of [-1.3, 1.3]) g.add(ball(.3, mat('#fff7c2', { emissive: '#ffe680', emissiveIntensity: .6 }), x, 1.4, 3.65, 1, 1, .4)); return g; }
export function well() { const g = new THREE.Group(), R = rng(3); for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { const a = (i + (r % 2) / 2) / 12 * 6.283, b = box(.98, .62, .55, ['#a7a9ad', '#96999e', '#b6b8bb'][R() * 3 | 0], Math.cos(a) * 1.75, .33 + r * .64, Math.sin(a) * 1.75, .1); b.rotation.y = -a + Math.PI / 2; g.add(b); } const w = tube(1.5, 1.5, .1, mat('#1d5fa8', { roughness: .1, emissive: '#0c3a80', emissiveIntensity: .5 }), 0, 1.3, 0); g.add(w); for (const s of [-1, 1]) g.add(box(.3, 5, .3, '#7b4a26', s * 1.8, 2.5, 0, .05)); const r = prism(5, 1.7, 3.6, '#b9442d'); r.position.y = 4.9; g.add(r, at(tube(.12, .12, 3.8, '#5c3719', 0, 0, 0), 0, 4.2, 0)); g.children.at(-1).rotation.z = Math.PI / 2; return g; }
export function item(kind, c) { // small things to hold, drop, find, sell
  const gold = mat('#ffc414', { roughness: .22, metalness: .35, emissive: '#c07a00', emissiveIntensity: .45 });
  const I = {
    coin: () => { const g = group(tube(.45, .45, .12, gold, 0, 0, 0), ring(.4, .06, gold, 0, 0, .07)); g.children[0].rotation.x = Math.PI / 2; return g; },
    bread: () => { const g = group(ball(.5, c || '#c8813a', 0, 0, 0, 1.7, .8, .85)); for (const x of [-.4, 0, .4]) { const b = box(.1, .08, .55, '#f1d29b', x, .37, 0, .03); b.rotation.y = .5; g.add(b); } return g; },
    paper: () => group(sign(c || 'HOMEWORK\n2 + 2 = ?', 1.2, 1.5, { frame: '#ffffff', bg: '#ffffff', color: '#33415c' })),
    crate: () => { const g = group(box(1.8, 1.8, 1.8, c || '#b67a43', 0, .9, 0, .06)); for (const y of [.15, 1.65]) g.add(box(1.92, .28, 1.92, '#8a5629', 0, y, 0, .05)); return g; },
    gift: () => group(box(1.2, 1, 1.2, c || '#2f8fe6', 0, .5, 0, .06), box(1.24, 1.04, .26, '#fff', 0, .5, 0, .03), box(.26, 1.04, 1.24, '#fff', 0, .5, 0, .03), ball(.2, '#fff', -.18, 1.15, 0, 1.4, .8, .7), ball(.2, '#fff', .18, 1.15, 0, 1.4, .8, .7)),
    key: () => { const g = group(ring(.28, .08, gold, 0, .5, 0), box(.13, .8, .13, gold, 0, -.15, 0, .03), box(.3, .12, .12, gold, .16, -.45, 0, .03), box(.24, .12, .12, gold, .13, -.25, 0, .03)); return g; },
    gem: () => { const m = mat(c || '#36d5f0', { roughness: .08, flatShading: true, emissive: c || '#0d8fb8', emissiveIntensity: .5 }); return group(cone(.6, .8, m, 0, -.4, 0, 6), tube(.4, .6, .3, m, 0, .15, 0, 6)).rotateX(0); },
    trophy: () => group(tube(.5, .28, .8, gold, 0, 1.1, 0), tube(.1, .1, .4, gold, 0, .55, 0), box(.8, .3, .8, '#4a2d18', 0, .2, 0, .05), ring(.28, .06, gold, -.55, 1.15, 0), ring(.28, .06, gold, .55, 1.15, 0)),
    phone: () => group(box(.8, 1.5, .12, '#1c1c22', 0, 0, 0, .06), box(.68, 1.3, .13, mat(c || '#59c8ff', { emissive: c || '#2f9fe0', emissiveIntensity: .7 }), 0, 0, .01, .03)),
    shovel: () => group(tube(.07, .07, 2.4, '#9a6233', 0, 0, 0), box(.7, .9, .1, '#c3c8cf', 0, -1.5, 0, .05)),
    spoon: () => group(tube(.05, .06, 1, '#c3c8cf', 0, 0, 0), ball(.2, '#c3c8cf', 0, .62, 0, .9, 1.3, .4)),
    balloon: () => group(ball(.6, c || '#e8413b', 0, 2, 0, 1, 1.2, 1), tube(.015, .015, 2, '#eee', 0, .5, 0)),
    pizza: () => { const g = group(tube(.9, .9, .12, '#e0a04a', 0, 0, 0), tube(.78, .78, .14, '#ffd45a', 0, .01, 0)); for (let i = 0; i < 6; i++) g.add(tube(.16, .16, .04, '#d13c2c', Math.cos(i * 1.05) * .48, .1, Math.sin(i * 1.05) * .48)); return g; },
    egg: () => group(ball(.4, c || '#fff6e6', 0, 0, 0, 1, 1.28, 1)),
    book: () => group(box(1, 1.3, .26, c || '#7d3fd0', 0, 0, 0, .04), box(.92, 1.22, .2, '#fff', .06, 0, .0, .02)),
    bag: () => group(ball(.6, c || '#c79a5a', 0, .55, 0, 1, 1.05, .9), tube(.16, .3, .3, c || '#c79a5a', 0, 1.2, 0), sign('$', .5, .5, { bg: '#c79a5a', frame: '#c79a5a' })),
  };
  if (!I[kind]) throw Error(`item "${kind}" unknown. Known: ${Object.keys(I).join(', ')}. Build others from box/ball/tube/cone/ring.`); return I[kind]();
}
// Mountain or pile of one thing. make: a mesh-only group; shape by height h and radius r.
export function pile(make, n = 1500, r = 8, h = 8, o = {}) {
  const R = rng(o.seed || 11), src = make(), g = new THREE.Group(), d = new THREE.Object3D(), M = []; src.updateMatrixWorld(true);
  for (let i = 0; i < n; i++) { const a = R() * 6.283, u = Math.sqrt(R()), y = h * (1 - u * u) * (o.fill ? R() : 1); d.position.set(Math.cos(a) * u * r, y, Math.sin(a) * u * r); d.rotation.set(R() * 6.3, R() * 6.3, R() * 6.3); d.scale.setScalar((o.scale || 1) * (.8 + R() * .4)); d.updateMatrix(); M.push(d.matrix.clone()); }
  src.traverse(q => { if (!q.isMesh) return; const im = new THREE.InstancedMesh(q.geometry, q.material, n), X = new THREE.Matrix4(); M.forEach((m, i) => im.setMatrixAt(i, X.multiplyMatrices(m, q.matrixWorld))); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; g.add(im); });
  if (o.core !== false) { const c = ball(1, o.core || '#8a5a20', 0, 0, 0, r * .93, h * .95, r * .93); g.add(c); } return g;
}
// Grass, straw, flowers: cheap scatter near the lens gives depth and scale
export function scatter(n, area, o = {}) {
  const R = rng(o.seed || 6), g0 = o.geo || (() => { const c = new THREE.ConeGeometry(.07, o.h || .9, 4); c.translate(0, (o.h || .9) / 2, 0); return c; })(), im = new THREE.InstancedMesh(g0, new THREE.MeshStandardMaterial({ color: '#fff', roughness: .8 }), n), d = new THREE.Object3D(), cs = (o.colors || ['#4fc33c', '#3aa52f', '#79d84f']).map(c => new THREE.Color(c)), [x0, z0, x1, z1] = area;
  for (let i = 0; i < n; i++) { d.position.set(lerp(x0, x1, R()), 0, lerp(z0, z1, R())); d.rotation.set((R() - .5) * (o.lean ?? .7), R() * 6.3, (R() - .5) * (o.lean ?? .7)); d.scale.setScalar(.6 + R() * .9); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, cs[R() * cs.length | 0]); } im.castShadow = im.receiveShadow = true; im.frustumCulled = false; return im;
}

// ---------- effects: each returns {root, update(t)} ----------
const starTex = () => { if (!texes.has('star')) texes.set('star', canvasTex(256, 256, g => { const q = g.createRadialGradient(128, 128, 0, 128, 128, 60); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.25, 'rgba(255,250,220,.5)'); q.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 11 : 124; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill(); })); return texes.get('star'); };
const rayTex = () => { if (!texes.has('ray')) texes.set('ray', canvasTex(512, 512, g => { g.translate(256, 256); const R = rng(8); for (let i = 0; i < 14; i++) { const q = g.createLinearGradient(0, 0, 250, 0); q.addColorStop(0, 'rgba(255,215,90,.85)'); q.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); const L = 150 + R() * 100, w = 7 + R() * 13; g.lineTo(L, -w); g.lineTo(L, w); g.fill(); g.rotate(6.283 / 14); } const q = g.createRadialGradient(0, 0, 0, 0, 0, 130); q.addColorStop(0, 'rgba(255,245,190,.95)'); q.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = q; g.fillRect(-256, -256, 512, 512); })); return texes.get('ray'); };
const sprite = (t, s) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); o.scale.setScalar(s); return o; };
export const fx = {
  // slow floating bits in the air: keep one running in nearly every shot
  drift(o = {}) { const { n = 45, color = '#fff6c8', size = [.05, .42, .02], area = [-9, 0, -8, 9, 9, 9], fall = .5, seed = 3 } = o, R = rng(seed), im = new THREE.InstancedMesh(new THREE.BoxGeometry(...size), new THREE.MeshBasicMaterial({ color }), n), d = new THREE.Object3D(), P = Array.from({ length: n }, () => Array.from({ length: 6 }, R)); im.frustumCulled = false; const [x0, y0, z0, x1, y1, z1] = area; return { root: im, update(t) { P.forEach((p, i) => { const h = y1 - y0; d.position.set(lerp(x0, x1, p[0]) + Math.sin(t * .8 + p[3] * 9) * .7, y0 + ((p[1] * h - t * fall * (.5 + p[4])) % h + h) % h, lerp(z0, z1, p[2])); d.rotation.set(p[3] * 6 + t * p[4] * 2, p[4] * 6 + t, p[5] * 6 + t * p[3] * 2); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; } }; },
  snow: (o = {}) => fx.drift({ n: 160, color: '#ffffff', size: [.13, .13, .13], fall: 2.2, ...o }),
  burst(t0, pos, o = {}) { const { n = 40, colors = ['#ffd23c', '#fff0a0', '#f2a01f'], speed = 9, up = 7, g = 18, size = [.12, .5, .05], life = 1.6, seed = 5 } = o, R = rng(seed), im = new THREE.InstancedMesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff', emissiveIntensity: .12 }), n), d = new THREE.Object3D(), P = Array.from({ length: n }, (_, i) => { im.setColorAt(i, new THREE.Color(colors[i % colors.length])); return [(R() - .5) * 2, R(), (R() - .5) * 2, R(), R()]; }); im.frustumCulled = false; return { root: im, update(t) { const q = t - t0; im.visible = q > 0 && q < life; if (!im.visible) return; P.forEach((p, i) => { d.position.set(pos[0] + p[0] * speed * q, Math.max(.05, pos[1] + (up * (.4 + p[1])) * q - g * q * q / 2), pos[2] + p[2] * speed * q); d.rotation.set(q * 9 * p[3], q * 8 * p[4], q * 7 * p[1]); d.scale.setScalar(clamp((life - q) * 3)); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }); im.instanceMatrix.needsUpdate = true; } }; },
  confetti: (t0, pos, o = {}) => fx.burst(t0, pos, { n: 120, colors: ['#e8413b', '#ffc928', '#3fae55', '#2f8fe6', '#ef6bb0'], speed: 7, up: 11, g: 9, size: [.22, .3, .03], life: 3, ...o }),
  splash: (t0, pos, o = {}) => fx.burst(t0, pos, { n: 50, colors: ['#7fd6ff', '#ffffff', '#38a6ea'], speed: 4, up: 9, g: 20, size: [.2, .2, .2], life: 1.2, ...o }),
  puff(t0, pos, o = {}) { const { n = 9, color = '#fff4dc', size = 1, life = .7, seed = 4 } = o, R = rng(seed), g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: color, emissiveIntensity: .3 }), P = Array.from({ length: n }, () => { const b = mesh(geo('ico1', () => new THREE.IcosahedronGeometry(1, 1)), m); g.add(b); return [(R() - .5) * 2, R(), (R() - .5) * 2, .5 + R() * .6]; }); return { root: g, update(t) { const q = (t - t0) / life; g.visible = q > 0 && q < 1; P.forEach((p, i) => { const b = g.children[i], e = ease.out(clamp(q)); b.position.set(pos[0] + p[0] * e * 1.3 * size, pos[1] + p[1] * e * 1.4 * size, pos[2] + p[2] * e * 1.3 * size); b.scale.setScalar(Math.max(.001, p[3] * size * Math.sin(Math.PI * clamp(q * .85 + .12)))); }); } }; },
  explosion(t0, pos, o = {}) { const s = o.size || 4, m = new THREE.MeshBasicMaterial({ color: '#ffd21a', transparent: true }), b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), m), c = new THREE.Mesh(new THREE.IcosahedronGeometry(.75, 2), new THREE.MeshBasicMaterial({ color: '#fff6c0', transparent: true })), g = group(b, c); g.position.set(...pos); const k = fx.puff(t0 + .18, pos, { size: s * .8, n: 14, color: '#e9ddc8', life: 1.1 }), r = fx.burst(t0, pos, { n: 60, speed: 5 * s, up: 4 * s, colors: ['#ff8a1f', '#ffd23c', '#7a4c2b'] }); return { root: group(g, k.root, r.root), flash: t0, update(t) { const q = (t - t0) / .45; g.visible = q > 0 && q < 1; g.scale.setScalar(Math.max(.01, s * ease.out(clamp(q)))); m.opacity = c.material.opacity = 1 - ease.in(clamp(q)); k.update(t); r.update(t); } }; },
  glint(pos, o = {}) { const s = sprite(starTex(), 1); s.position.set(...pos); return { root: s, update(t) { const k = (o.size || 1.6) * (.75 + .35 * Math.sin(t * 7)); s.scale.setScalar(k * clamp((t - (o.at || 0)) * 6)); s.material.rotation = .12 * Math.sin(t * 2); } }; },
  rays(pos, o = {}) { const s = sprite(rayTex(), o.size || 9); s.position.set(...pos); const k = Array.from({ length: 7 }, (_, i) => { const q = sprite(starTex(), .6); return q; }); return { root: group(s, k), update(t) { s.material.rotation = t * .25; s.scale.setScalar((o.size || 9) * (1 + .05 * Math.sin(t * 6)) * ease.back(clamp(t * 4))); k.forEach((q, i) => { const a = i * 2.4, r = (o.size || 9) * (.14 + .03 * i); q.position.set(pos[0] + Math.cos(a) * r, pos[1] + Math.sin(a) * r, pos[2] + .3); q.scale.setScalar(Math.max(.001, .9 * Math.sin(t * 5 + i * 1.7))); }); } }; },
};

// ---------- engine ----------
const norm = s => s.toLowerCase().replace(/[^a-z0-9']/g, '');
function resolve(story, words, dur) { // turn each shot's cue phrase into a start time
  const W = words.map(w => norm(w.w)); let from = 0;
  const find = (cue, start) => { const c = cue.split(/\s+/).map(norm).filter(Boolean); for (let i = start; i <= W.length - c.length; i++) if (c.every((x, j) => W[i + j] === x)) return i; throw Error(`Cue "${cue}" not found in the narration after word ${start} ("${words[start]?.w}")`); };
  const sh = story.shots.map((s, i) => { let t = s.cue; if (typeof t === 'string') { const k = find(t, from); from = k + 1; t = Math.max(0, words[k].s - (s.lead ?? .06)); } return { ...s, i, start: i ? t + (s.delay || 0) : 0 }; });
  sh.forEach((s, i) => { s.end = i + 1 < sh.length ? sh[i + 1].start : dur; if (s.end <= s.start) throw Error(`Shot ${i} ("${s.cue}") has no length`); s.len = s.end - s.start; }); return sh;
}
// Picture of one character or animal on a transparent background, for character sheets.
let PR;
export async function portrait(o) {
  if (!PR) { await new FontFace('Caption', 'url(/kit/assets/caption.woff2)').load().then(f => document.fonts.add(f)); PR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); PR.shadowMap.enabled = true; PR.toneMapping = THREE.NeutralToneMapping; }
  const { w = 500, h = 700, ry = 0, pose = 'idle', t = .35, face = 'happy', mouth = 0, box: B = [0, 2.75, 6.4], cam: [cx, cy] = [0, .1] } = o; PR.setSize(w, h, false); PR.setClearColor(0, 0);
  const sc = new THREE.Scene(), k = new THREE.DirectionalLight('#fff3d6', 2.9); k.position.set(-6, 10, 12); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.bias = -.0006; k.shadow.normalBias = .04; Object.assign(k.shadow.camera, { left: -7, right: 7, top: 8, bottom: -4 }); sc.add(k, new THREE.HemisphereLight('#e6f0ff', '#c9b99a', 1.75));
  let r; if (o.look) { const c = character(o.look); c.seed = 0; c.blink = false; c.pose(pose, t).face(face).mouth(mouth); c.flush(0); r = c.root; if (o.hold) c.hold(o.hold()); } else r = animal(...o.animal).root;
  r.rotation.y = ry; sc.add(r); const H = B[2], cm = new THREE.PerspectiveCamera(18, w / h, .1, 200), d = H / 2 / Math.tan(Math.PI / 20); cm.position.set(B[0] + cx * d, B[1] + cy * d, d); cm.lookAt(B[0], B[1], 0); PR.render(sc, cm); return PR.domElement.toDataURL('image/png');
}
export async function boot(story, timing) {
  const [w, h] = story.size || [720, 1280], fps = story.fps || 30, dur = timing.duration, words = timing.words, env = timing.envelope || [];
  await new FontFace('Caption', 'url(/kit/assets/caption.woff2)').load().then(f => document.fonts.add(f));
  const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(w, h, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1;
  const out = document.createElement('canvas'); out.width = w; out.height = h; const g = out.getContext('2d'), sm = document.createElement('canvas'); sm.width = w / 4 | 0; sm.height = h / 4 | 0; const sg = sm.getContext('2d');
  const shots = resolve(story, words, dur), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, w / h, .1, 900); let cur = -1, S = null, upd = null;
  function enter(i) {
    if (S) { scene.remove(S.group); S.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isLight && o.shadow?.map) o.shadow.map.dispose(); }); }
    const s = shots[i], G = new THREE.Group(); cur = i; S = { group: G, chars: [], fx: [], shot: s, len: s.len, skyTurn: s.skyTurn, rng: rng(100 + i),
      add: (...o) => { o.flat().forEach(q => { if (q.update && q.root) { S.fx.push(q); G.add(q.root); } else G.add(q.root || q); }); return o[0]; },
      cast: look => { const c = character(typeof look === 'string' ? story.cast?.[look] || CAST[look]?.look || (() => { throw Error('No cast member ' + look); })() : look); c.seed = (S.chars.length * .37 + i * .13) % 1; S.chars.push(c); G.add(c.root); return c; },
      word: (q, n = 0) => { const c = norm(q); let k = 0; for (const x of words) if (x.s >= s.start - .1 && x.s < s.end && norm(x.w) === c && k++ === n) return x.s - s.start; throw Error(`Word "${q}" is not spoken in shot ${i} ("${s.cue}")`); } };
    setTime(S, s.time || story.time || 'day'); upd = s.stage(S) || (() => {}); scene.add(G); scene.fog = s.fog === false ? null : S.fog;
  }
  const level = T => env.length ? env[Math.min(env.length - 1, Math.floor(T * 100))] || 0 : 0;
  function frame(n) {
    const T = n / fps; let i = shots.findIndex(s => T < s.end - 1e-6); if (i < 0) i = shots.length - 1; if (i !== cur) enter(i);
    const s = shots[i], t = T - s.start, p = clamp(t / s.len), c = s.cam || {}, e = (ease[c.ease] || ease.linear)(c.time ? clamp(t / c.time) : p);
    S.chars.forEach(q => { if (!q.posed) q.pose('idle', T); }); upd(t, p, T, level(T)); S.fx.forEach(q => q.update(t)); S.chars.forEach(q => q.flush(T));
    const a = c.from || [0, 4, 12], b = c.to || a, la = c.look || [0, 3, 0], lb = c.lookTo || la, m = (u, v) => u.map((x, k) => lerp(x, v[k], e));
    cam.fov = lerp(c.fov || 70, c.fovTo || c.fov || 70, e); cam.position.set(...m(a, b)); let sk = (c.shake || 0) * .06; for (const q of S.fx) if (q.flash != null && t > q.flash) sk += .5 * Math.exp(-(t - q.flash) * 6);
    cam.position.x += sk * Math.sin(T * 47); cam.position.y += sk * Math.sin(T * 61 + 1); cam.lookAt(...m(la, lb)); cam.rotateZ((c.roll || 0) + .004 * Math.sin(T * 1.7)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    if (S.camHook) S.camHook(cam, t, p);
    const lk = m(la, lb); aimShadow(S, lk[0], lk[2], s.shadow || 22); R.render(scene, cam);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = `saturate(${story.saturate || 1.14}) contrast(1.03)`; g.drawImage(R.domElement, 0, 0); g.filter = 'none';
    sg.filter = 'brightness(.95) contrast(3.2) blur(7px)'; sg.drawImage(R.domElement, 0, 0, sm.width, sm.height); g.globalCompositeOperation = 'screen'; g.globalAlpha = .2; g.drawImage(sm, 0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (const q of S.fx) if (q.flash != null && t >= q.flash && t < q.flash + .16) { g.fillStyle = `rgba(255,248,210,${.85 * (1 - (t - q.flash) / .16)})`; g.fillRect(0, 0, w, h); }
    if (story.captions !== false) caption(T);
    return out;
  }
  // One word at a time. Scale curve is the reference's, frame for frame at 30 fps.
  const POP = [0, .08, .34, .62, .9, 1.17, 1.12, 1.07, 1.03, 1];
  // lowercase unless it is a name: names are words also seen with a capital mid-sentence, or listed in caption.names
  const bare = q => q.replace(/[.,!?;:"“”…]+/g, ''), first = words.map((x, i) => !i || /[.!?]["”]?$/.test(words[i - 1].w)), names = new Set([...(story.caption?.names || []), ...Object.values(CAST).flatMap(q => q.name.split(' ')).filter(q => !/^(Mr|Maybe|Deal|Pause)/.test(q)), ...words.filter((x, i) => !first[i] && /^[A-Z]/.test(bare(x.w))).map(x => bare(x.w))]);
  const label = words.map((x, i) => { const q = bare(x.w); return first[i] && !names.has(q) && !/^I('|$)/.test(q) ? q.toLowerCase() : q; });
  function caption(T) {
    let k = -1; for (let i = 0; i < words.length; i++) if (words[i].s <= T + 1e-4) k = i; else break; if (k < 0) return; const x = words[k]; if (T > x.e + .55) return;
    const f = (T - x.s) * 30, i = Math.floor(f), sc = i >= POP.length - 1 ? 1 : lerp(POP[i], POP[i + 1], f - i); if (sc < .04) return;
    const o = story.caption || {}, tx = o.upper ? bare(x.w).toUpperCase() : label[k], fs = w * (o.size || .083); g.save(); g.font = `800 ${fs}px Caption`; const mw = g.measureText(tx).width, fit = Math.min(1, w * .86 / mw); g.translate(w / 2, h * (o.y || .67)); g.scale(sc * fit, sc * fit); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#0b0b08'; g.lineWidth = fs * .27; g.strokeText(tx, fs * .035, fs * .06); g.strokeText(tx, 0, 0); g.fillStyle = o.color || '#E7FD11'; g.fillText(tx, 0, 0); g.restore();
  }
  return { frame, fps, dur, frames: Math.round(dur * fps), size: [w, h], shots: shots.map(s => ({ cue: s.cue, start: +s.start.toFixed(3), end: +s.end.toFixed(3), sfx: (s.sfx || []).map(q => { let t = q[1] || 0; if (typeof t === 'string') { const k = words.find(x => x.s >= s.start - .1 && norm(x.w) === norm(t)); if (!k) throw Error(`sfx word "${t}" not found in shot "${s.cue}"`); t = k.s - s.start; } return [q[0], +t.toFixed(3), q[2] ?? 1]; }), music: s.music })) };
}
