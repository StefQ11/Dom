import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', 'vec3 CustomToneMapping( vec3 color ) { vec3 c = AgXToneMapping( color * 1.25 ); c = pow( c, vec3( 1.22 ) ) * 1.16; float l = dot( c, vec3( .2126, .7152, .0722 ) ); return clamp( mix( vec3( l ), c, 1.16 ), 0., 1. ); }');
/* ---------- 1. Losowość, tekstury proceduralne, materiały ---------- */
let seed = 7;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

const N = 512, NM = N - 1;
function field(freq, oct) {           // kafelkowalny szum wartości
  const out = new Float32Array(N * N); let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++, freq *= 2, amp *= .5) {
    const g = new Float32Array(freq * freq).map(() => rnd()); sum += amp;
    for (let y = 0; y < N; y++) {
      const fy = y / N * freq, iy = fy | 0, ty = fy - iy, sy = ty * ty * (3 - 2 * ty), y1 = (iy + 1) % freq;
      for (let x = 0; x < N; x++) {
        const fx = x / N * freq, ix = fx | 0, tx = fx - ix, sx = tx * tx * (3 - 2 * tx), x1 = (ix + 1) % freq;
        const a = g[iy * freq + ix], b = g[iy * freq + x1], c = g[y1 * freq + ix], d = g[y1 * freq + x1];
        out[y * N + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}
const F4 = field(4, 5), F16 = field(16, 4), F64 = field(64, 3);
const W1 = new Float32Array(N * N).map(() => rnd());
const at = (f, x, y) => f[((y & NM) << 9) + (x & NM)];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

const T = {};
let maxAniso = 4;
function mk(name, m, bump, fn, face) {   // fn(x,y) -> [r,g,b,wysokość]
  const c = document.createElement('canvas'); c.width = c.height = N;
  const n = document.createElement('canvas'); n.width = n.height = N;
  const cx = c.getContext('2d'), nx = n.getContext('2d'), id = cx.createImageData(N, N), nd = nx.createImageData(N, N);
  const h = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, p = fn(x, y); h[i] = p[3];
    id.data[i * 4] = p[0]; id.data[i * 4 + 1] = p[1]; id.data[i * 4 + 2] = p[2]; id.data[i * 4 + 3] = 255;
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x, dx = (at(h, x - 1, y) - at(h, x + 1, y)) * bump, dy = (at(h, x, y + 1) - at(h, x, y - 1)) * bump;
    const l = 1 / Math.hypot(dx, dy, 1);
    nd.data[i * 4] = (dx * l * .5 + .5) * 255; nd.data[i * 4 + 1] = (dy * l * .5 + .5) * 255; nd.data[i * 4 + 2] = (l * .5 + .5) * 255; nd.data[i * 4 + 3] = 255;
  }
  cx.putImageData(id, 0, 0); nx.putImageData(nd, 0, 0);
  const wrap = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    const r = Array.isArray(m) ? m : [m, m]; if (!face) t.repeat.set(1 / r[0], 1 / r[1]); return t;
  };
  T[name] = {map: wrap(c, true), normalMap: wrap(n, false)};
}
const g3 = (r, g, b, k) => [r * k, g * k, b * k];
const edge = (x, y, w, h, e) => Math.min(sst(0, e, x), sst(0, e, w - x), sst(0, e, y), sst(0, e, h - y));

function makeTextures() {
  mk('block', 1, 2, (x, y) => { const p = at(W1, x >> 1, y >> 1) > .82 ? .9 : 1, e = edge(x, y, N, N, 9), k = (.93 + .1 * at(F16, x, y)) * p * mix(.62, 1, e); return [...g3(226, 225, 218, k), e * 3 + p * 2]; }, true);
  mk('eps', 1, 1.2, (x, y) => { const e = edge(x, y, N, N, 5), k = (.95 + .07 * at(F64, x, y)) * mix(.78, 1, e); return [...g3(246, 247, 248, k), e * 2 + at(F64, x, y) * 2]; }, true);
  mk('render', .8, 3.2, (x, y) => { const v = at(F64, x, y) * .6 + at(W1, x, y) * .4, k = .93 + .1 * v; return [...g3(255, 255, 255, k), v * 1.6]; });
  mk('plaster', 1.6, .8, (x, y) => { const v = at(F4, x, y), k = .86 + .22 * v + .03 * at(W1, x, y); return [...g3(255, 255, 255, k), at(F16, x, y)]; });
  mk('paint', 1.2, .5, (x, y) => { const k = .965 + .035 * at(F16, x, y); return [...g3(255, 255, 255, k), at(F64, x, y)]; });
  mk('clinker', [1, .934], 4, (x, y) => {   // 4 x 12 cegieł 25 x 7,8 cm
    const bh = N / 12, r = Math.floor(y / bh), X = (x + (r % 2) * 64) % N, c = Math.floor(X / 128), u = X - c * 128, v = y - r * bh;
    const e = edge(u, v, 128, bh, 5) > .55 ? 1 : 0, q = hash(c, r), q2 = hash(c + 9, r * 3), n = at(F16, x, y) * .35 + at(W1, x, y) * .1;
    if (!e) { const k = .8 + n * .5; return [...g3(150, 146, 140, k), 0]; }
    const k = .62 + .32 * q + n * .5; return [mix(140, 108, q2) * k, mix(84, 74, q2) * k, mix(66, 66, q2) * k, 3 + n * 2];
  });
  mk('concrete', 2.4, 1.2, (x, y) => { const k = .72 + .34 * at(F4, x, y) + .1 * at(F64, x, y) - (at(W1, x >> 1, y >> 1) > .985 ? .14 : 0); return [...g3(186, 184, 178, k), k * 4]; });
  mk('sand', 2, 2, (x, y) => { const k = .78 + .3 * at(F16, x, y) + .08 * at(W1, x, y); return [...g3(208, 180, 132, k), at(F16, x, y) * 6]; });
  mk('soil', 3, 5, (x, y) => { const v = at(F16, x, y), k = .5 + .75 * v + .14 * at(W1, x, y); return [...g3(142, 112, 82, k), v * 9]; });
  mk('grass', 1.7, 3, (x, y) => { const v = at(F64, x * 2, y), w = at(F4, x, y), k = .45 + .62 * v + .16 * at(W1, x, y); return [mix(92, 118, w) * k, mix(128, 142, w) * k, 52 * k, v * 5]; });
  mk('meadow', 4, 4, (x, y) => { const v = at(F64, x, y), w = at(F4, x, y), k = .5 + .6 * v; return [mix(112, 162, w) * k, mix(132, 146, w) * k, mix(62, 90, w) * k, v * 6]; });
  mk('paver', .8, 4, (x, y) => {   // kostka 20 x 10
    const r = Math.floor(y / 64), X = (x + (r % 2) * 64) % N, c = Math.floor(X / 128), e = edge(X - c * 128, y - r * 64, 128, 64, 6), k = (.62 + .16 * hash(c, r) + .25 * at(F64, x, y)) * mix(.4, 1, e); return [...g3(132, 134, 138, k), e * 4 + at(F64, x, y)]; });
  mk('slab', 1.2, 3, (x, y) => {   // płyty 60 x 60
    const c = x >> 8, r = y >> 8, e = edge(x & 255, y & 255, 256, 256, 4), k = (.8 + .07 * hash(c, r) + .16 * at(F16, x, y)) * mix(.45, 1, e); return [...g3(192, 189, 183, k), e * 4]; });
  mk('asphalt', 2, 3, (x, y) => { const k = .7 + .22 * at(F4, x, y) + .28 * at(W1, x >> 1, y >> 1); return [...g3(92, 93, 96, k), at(W1, x >> 1, y >> 1) * 2]; });
  mk('gravel', .7, 7, (x, y) => { const v = at(F64, x >> 0, y), k = .5 + .7 * v; return [...g3(202, 198, 190, k), v * 9]; });
  mk('mulch', 1, 7, (x, y) => { const v = at(F64, x >> 1, y * 2), k = .35 + .9 * v; return [...g3(112, 74, 50, k), v * 9]; });
  const wood = (x, y, gx) => at(F64, x >> gx, y) * .28 + at(F16, x >> 2, y) * .34 + at(W1, x >> 5, y) * .2 + at(F64, x >> 4, y * 2) * .18;
  mk('oak', [1.44, 1.44], 1.4, (x, y) => {   // deski 18 cm wzdłuż x
    const r = Math.floor(y / 64), o = hash(r, 3) * N | 0, X = (x + o) & NM, e = Math.min(edge(X, y - r * 64, N, 64, 2.2), 1), k = (.76 + .15 * hash(r, 8) + .27 * wood(x + r * 77, y + r * 131, 3)) * mix(.6, 1, e); return [...g3(208, 178, 140, k), e * 2]; });
  mk('veneer', 1.2, .8, (x, y) => { const k = .74 + .4 * wood(x, y, 3); return [...g3(198, 164, 126, k), wood(x, y, 3) * 2]; });
  mk('timber', 1.5, 1, (x, y) => { const k = .78 + .34 * wood(x, y, 3); return [...g3(226, 190, 134, k), k * 2]; });
  mk('soffit', .8, 3, (x, y) => { const r = Math.floor(y / 64), e = edge(10, y - r * 64, 20, 64, 4), k = (.62 + .1 * hash(r, 2) + .42 * wood(x, y + r * 57, 3)) * mix(.4, 1, e); return [...g3(178, 122, 76, k), e * 4]; });
  mk('tile', [1.2, 1.2], 1.6, (x, y) => {   // gres 120 x 60
    const r = y >> 8, X = (x + r * 256) & NM, e = edge(X, y & 255, N, 256, 2.4), v = at(F4, x + r * 90, y), k = (.82 + .22 * v) * mix(.72, 1, e); return [...g3(224, 217, 205, k), e * 2]; });
  mk('hex', .6, 2, (x, y) => { const s = 32, r = Math.floor(y / s), X = (x + (r & 1) * 32) & NM, e = edge(X & 63, y - r * s, 64, s, 3), k = (.62 + .3 * hash(X >> 6, r)) * mix(1.5, 1, e); return [...g3(84, 104, 100, k), e * 3]; });
  mk('marble', 1.6, .3, (x, y) => { const v = Math.abs(at(F4, x, y) - .5) * 9 + at(F16, x, y) * .6, k = clamp(.72 + v * .3, .6, 1); return [...g3(240, 238, 233, k), 0]; });
  mk('weave', .25, 2.6, (x, y) => { const a = ((x >> 3) + (y >> 3)) & 1, k = .84 + .1 * a + .18 * at(F64, x, y); return [...g3(255, 255, 255, k), a * 2 + at(W1, x, y) * 2]; });
  mk('rug', .9, 5, (x, y) => { const k = .74 + .3 * at(F64, x, y) + .12 * at(W1, x, y); return [...g3(255, 255, 255, k), at(F64, x, y) * 6]; });
  mk('rooft', 1, 1.6, (x, y) => { const k = .82 + .2 * at(F16, x, y) + .12 * at(W1, x, y); return [...g3(255, 255, 255, k), at(F64, x, y) * 2]; });
  mk('pv', [1.13, 1.72], .3, (x, y) => { const e = edge(x, y, N, N, 10), c = edge(x % 85.33, y % 51.2, 85.33, 51.2, 2.2), k = mix(.55, 1, 1 - c); return e < .6 ? [30, 32, 35, 1] : [14 + 26 * k * (1 - c), 20 + 30 * (1 - c), 38 + 34 * (1 - c), 1]; }, true);
  alphaTextures();
}
const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t; };
function leafCard(n, len, wid, cols) {
  return cv(256, 256, g => { for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, r = Math.sqrt(rnd()) * 104; g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(rnd() * 6.283);
    const c = cols[rnd() * cols.length | 0], k = rr(.7, 1.15); g.fillStyle = `rgb(${c.map(v => v * k | 0)})`;
    g.beginPath(); g.ellipse(0, 0, len * rr(.7, 1.2), wid * rr(.7, 1.2), 0, 0, 7); g.fill(); g.restore(); } });
}
function alphaTextures() {
  T.leaf = {map: leafCard(480, 8.5, 4.4, [[96, 128, 52], [78, 112, 42], [118, 146, 66]])};
  T.thuja = {map: leafCard(620, 11, 2.6, [[62, 92, 48], [48, 78, 42], [78, 106, 54]])};
  T.hydr = {map: leafCard(420, 7, 6, [[236, 230, 214], [216, 220, 190], [240, 214, 214]])};
  T.lav = {map: cv(128, 256, (g) => { for (let i = 0; i < 26; i++) { const x = rr(16, 112), h = rr(120, 236); g.strokeStyle = '#6f8458'; g.lineWidth = 2; g.beginPath(); g.moveTo(64 + (x - 64) * .3, 256); g.lineTo(x, 256 - h); g.stroke(); g.fillStyle = `hsl(${rr(258, 276)} 38% ${rr(48, 64)}%)`; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(x, 256 - h + k * 7, 4.6, 3.6, 0, 0, 7); g.fill(); } } })};
  T.mesh = {map: cv(256, 256, g => { g.fillStyle = '#383d42'; for (let i = 0; i < 5; i++) g.fillRect(i * 51.2 + 23, 0, 6, 256); g.fillRect(0, 122, 256, 7); g.fillRect(0, 131, 256, 7); })};
  T.mesh.map.wrapS = T.mesh.map.wrapT = THREE.RepeatWrapping; T.mesh.map.repeat.set(4, 5);
  T.art1 = {map: cv(256, 320, (g, w, h) => { g.fillStyle = '#efe8dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#b8563a'; g.beginPath(); g.arc(150, 120, 62, 0, 7); g.fill(); g.fillStyle = '#2f3a3d'; g.beginPath(); g.moveTo(0, 230); g.quadraticCurveTo(90, 130, 256, 220); g.lineTo(256, 320); g.lineTo(0, 320); g.fill(); g.fillStyle = '#8a9a86'; g.beginPath(); g.moveTo(0, 270); g.quadraticCurveTo(150, 200, 256, 280); g.lineTo(256, 320); g.lineTo(0, 320); g.fill(); })};
  T.art2 = {map: cv(256, 320, (g, w, h) => { g.fillStyle = '#e4e0d6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#39423f'; g.lineWidth = 5; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(128, 330, 60 + i * 34, 3.5, 5.9); g.stroke(); } })};
  T.art3 = {map: cv(384, 256, (g, w, h) => { g.fillStyle = '#e9e1d3'; g.fillRect(0, 0, w, h); [['#c9b79c', 190, 40], ['#8fa08f', 212, 26], ['#4f6256', 232, 18]].forEach(([c, y, a], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); g.lineTo(0, y - 60 + i * 26); for (let x = 0; x <= w; x += 8) g.lineTo(x, y - 60 + i * 26 + Math.sin(x / 58 + i * 1.9) * a * .7); g.lineTo(w, h); g.fill(); }); g.fillStyle = '#c4663f'; g.beginPath(); g.arc(270, 72, 34, 0, 7); g.fill(); })};
  T.scr = {map: cv(512, 220, (g, w, h) => { const a = g.createLinearGradient(0, 0, 0, h); a.addColorStop(0, '#160b33'); a.addColorStop(.55, '#6a1f86'); a.addColorStop(.75, '#ff7a59'); g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd9a0'; g.beginPath(); g.arc(330, 140, 30, 0, 7); g.fill(); [['#3a1a5e', 150, 34], ['#1d0f3a', 176, 26], ['#0b0818', 200, 16]].forEach(([c, y, m], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) g.lineTo(x, y - Math.abs(Math.sin(x / (52 - i * 9) + i * 1.7)) * m); g.lineTo(w, h); g.fill(); }); })};
  T.tv = {map: cv(512, 288, (g, w, h) => { const a = g.createLinearGradient(0, 0, w, h); a.addColorStop(0, '#061a2c'); a.addColorStop(1, '#123f5c'); g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.strokeStyle = `hsla(${190 + i * 12} 90% 62% / .8)`; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 6) g.lineTo(x, 150 + Math.sin(x / 70 + i * .32) * (18 + i * 9) + i * 5 - 20); g.stroke(); } })};
  const blob = (g, c, x, y, r, k, s) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832, q = r * (1 + .22 * Math.sin(a * k + s) + .1 * Math.sin(a * (k + 2) + s * 2)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }, pile = (g, w, h, y0) => { const im = g.getImageData(0, y0, w, h - y0), d = im.data; for (let i = 0; i < d.length; i += 4) { const k = .78 + rnd() * .34; d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; } g.putImageData(im, 0, y0); };
  const rugArt = (g, w, h) => { g.fillStyle = '#efe2c8'; g.fillRect(0, 0, w, h); blob(g, '#2f7f79', w * .28, h * .34, w * .2, 3, 1); blob(g, '#c8553d', w * .7, h * .62, w * .22, 4, 2); blob(g, '#e0a93b', w * .66, h * .24, w * .11, 3, .4); blob(g, '#33506b', w * .27, h * .76, w * .12, 5, 1.2); blob(g, '#d98fa0', w * .7, h * .62, w * .1, 3, 2.4); blob(g, '#efe2c8', w * .28, h * .34, w * .08, 4, .2); };
  T.tuftR = {map: cv(512, 384, (g, w, h) => { rugArt(g, w, h); pile(g, w, h, 0); })};
  T.tuftW = {map: cv(320, 320, (g, w, h) => { g.fillStyle = '#33506b'; g.fillRect(0, 0, w, h); blob(g, '#e0a93b', 160, 160, 104, 6, 0); blob(g, '#efe2c8', 160, 160, 66, 6, 1); blob(g, '#c8553d', 160, 160, 34, 5, 0); pile(g, w, h, 0); })};
  T.tuft = {map: cv(512, 400, (g, w, h) => { rugArt(g, w, h); pile(g, w, h, 0); const im = document.createElement('canvas'); im.width = w; im.height = h; im.getContext('2d').drawImage(g.canvas, 0, 0); g.fillStyle = '#e9e5da'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d6d1c3'; g.lineWidth = 1; for (let i = 0; i < w; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } g.save(); g.beginPath(); g.moveTo(30, h - 26); g.lineTo(30, 226); for (let x = 30; x <= w - 30; x += 10) g.lineTo(x, 214 + Math.sin(x / 34) * 14); g.lineTo(w - 30, h - 26); g.clip(); g.drawImage(im, 0, 0); g.restore(); g.strokeStyle = '#2b2f33'; g.lineWidth = 3; [[.28, .34, .2, 3, 1], [.66, .24, .11, 3, .4]].forEach(([x, y, r, k, s]) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.2832, q = w * r * (1 + .22 * Math.sin(a * k + s) + .1 * Math.sin(a * (k + 2) + s * 2)); g.lineTo(x * w + Math.cos(a) * q, y * h + Math.sin(a) * q); } g.stroke(); }); g.strokeRect(30, 26, w - 60, h - 52); })};
  T.books = {map: cv(256, 128, (g, w, h) => { let x = 0; while (x < w) { const b = rr(8, 20); g.fillStyle = ['#8c4a38','#d9cfbd','#3f4d57','#b79b6a','#6f7a6a','#e8e2d6','#5a4438','#9fb0b5','#c7bfae','#2f3437'][rnd()*10|0]; g.fillRect(x, rr(0, 26), b - 1, h); x += b; } })};
}

const M = {};
const indoor = {uIn: {value: 0}, uH: {value: new THREE.Vector3()}, uLM: {value: null}, uAmb: {value: new THREE.Color(1, 1, 1)}, uLamp: {value: 0}, uTan: {value: .577}, uBk: {value: new THREE.Vector4()}, uSW: {value: new THREE.Vector3()}, uMx: {value: new THREE.Vector3(1, 1, 1)}, uDay: {value: new THREE.Color()}, uCut: {value: 99}, uLed: {value: 0}};
function patch(m) {                    // światło dzienne we wnętrzu z mapy liczonej z okien i ścian
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, indoor);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aB0,aB1,aB2;varying vec4 vB0,vB1;varying vec3 vB2;varying vec3 vWp;').replace('#include <project_vertex>', '#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;vB0=vec4(aB0.rgb*aB0.rgb,aB0.a);vB1=vec4(aB1.rgb*aB1.rgb,aB1.a);vB2=aB2.rgb*aB2.rgb;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform float uIn,uLamp,uTan;uniform vec3 uH,uAmb;uniform sampler2D uLM;varying vec4 vB0,vB1;varying vec3 vB2;uniform vec4 uBk;uniform vec3 uSW,uMx,uDay;uniform float uCut,uLed;').replace('#include <map_fragment>', 'if(vWp.y>uCut){vec3 q=vWp-uH;if(q.x>-1.&&q.x<15.8&&-q.z>-1.&&-q.z<11.4)discard;}\n#include <map_fragment>')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      if(uIn>0.){vec3 lp=vWp-uH;lp.z=-lp.z;
       if(lp.x>.3&&lp.x<14.46&&lp.z>.3&&lp.z<10.11&&lp.y>-.25&&lp.y<2.74&&!(lp.x>5.&&lp.x<8.9&&lp.z<.76)){
        vec3 wn=inverseTransformDirection(normal,viewMatrix);wn.z=-wn.z;
        vec4 l=texture2D(uLM,(vec2(lp.x,lp.z)+wn.xz*.13)/vec2(14.76,10.41));
        float v=1.-abs(wn.y),ao=l.r*(1.-v*(.3*exp(-lp.y*6.)+.22*exp(-(2.65-lp.y)*6.)));
        if(wn.y>.5)ao*=1.-l.b*.62*smoothstep(.6,.0,lp.y);
        if(wn.y<-.5)ao*=mix(.45,1.,smoothstep(.3,2.4,lp.y));
        float d=l.g*(1.+.12*wn.y);
        float bk=(1.-step(.02,vB0.a))*mix(uBk.x,uBk.y,step(.5,vB1.a));
        vec3 gi=mix(vB0.rgb,vec3(dot(vB0.rgb,vec3(.33))),.45)*uMx.x*uDay*(vB1.a>.5?1.:1.7)+mix(vB1.rgb,vB1.rrr,.42)*uMx.y*uBk.z+dot(vB2*uMx.z,uSW)*vec3(1.,.93,.82);
        vec3 a=diffuseColor.rgb*ao*(uAmb*(.05+d)+uLamp*vec3(1.,.78,.54)*(.75+.25*smoothstep(.0,2.4,lp.y)));
        a=mix(a,diffuseColor.rgb*gi,bk);if(uLed>0.&&lp.x>4.8&&lp.x<7.16&&lp.z>5.9&&lp.z<9.99){a*=.5;for(int i=0;i<4;i++){vec3 q=i==0?vec3(6.,2.52,8.1):i==1?vec3(5.,1.25,9.):i==2?vec3(5.02,1.3,7.35):vec3(6.98,1.5,6.98),c=i==0?vec3(.62,.2,1.):i==1?vec3(.08,.62,1.):i==2?vec3(.3,.25,1.):vec3(1.,.16,.6),r=q-lp;float d2=dot(r,r);a+=diffuseColor.rgb*c*uLed*(i==0?.75:.42)*(max(dot(r/sqrt(d2+.001),wn),0.)*.8+.2)/(d2+.3);}}reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,a,uIn);
        reflectedLight.indirectSpecular*=mix(1.,mix(ao*(.12+.6*l.g+uLamp*.5),min(dot(gi,vec3(.33))*1.1,1.2),bk),uIn);}
       else if(lp.y>=2.74&&lp.x>.24&&lp.x<14.52&&lp.z>.2&&lp.z<10.2&&lp.y<2.84+(5.505-abs(lp.z-5.205))*uTan-.03){reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb*(uAmb*.13+uLamp*.05),uIn);reflectedLight.indirectSpecular*=1.-.9*uIn;}}
      if(uLamp>.01){vec3 lp=vWp-uH;lp.z=-lp.z;if(!(lp.x>.3&&lp.x<14.46&&lp.z>.76&&lp.z<10.11)){vec3 wn=inverseTransformDirection(normal,viewMatrix),g=vec3(0.);for(int i=0;i<5;i++){vec3 q=i==0?vec3(4.74,2.,-10.62):i==1?vec3(7.42,2.,-10.62):i==2?vec3(9.24,2.,-10.62):i==3?vec3(5.54,2.,-.28):vec3(8.38,2.,-.28);vec3 r=uH+q-vWp;float d2=dot(r,r);g+=vec3(1.,.72,.42)*max(dot(normalize(r),wn)*.75+.25,0.)/(d2+.18);}reflectedLight.indirectDiffuse+=diffuseColor.rgb*g*uLamp*.8;}}`);
  };
  m.customProgramCacheKey = () => 'in';
  return m;
}
function mat(name, tex, color, rough, o = {}) {
  const t = tex ? T[tex] : {};
  const m = patch(new THREE.MeshStandardMaterial({map: t.map || null, normalMap: t.normalMap || null, color, roughness: rough, metalness: 0, ...o}));
  m.name = name; M[name] = m; return m;
}
function makeMaterials() {
  mat('block', 'block', '#ffffff', .95, {vertexColors: true}); mat('eps', 'eps', '#ffffff', .9);
  mat('tynk', 'render', '#e9e5dc', .95); mat('tynkA', 'render', '#43484d', .92); mat('clinker', 'clinker', '#ffffff', .85);
  mat('concrete', 'concrete', '#ffffff', .92); mat('screed', 'concrete', '#d9d6cf', .85); mat('bloczek', 'concrete', '#a9a8a4', .95); mat('chudy', 'concrete', '#c9c6bd', .95);
  mat('xps', null, '#7f9fb4', .9); mat('sand', 'sand', '#ffffff', 1); mat('soil', 'soil', '#ffffff', 1); mat('topsoil', 'soil', '#8d7f70', 1);
  mat('grass', 'grass', '#ffffff', 1); mat('blade', null, '#ffffff', 1, {vertexColors: true, side: 2}); mat('meadow', 'meadow', '#ffffff', 1);
  mat('paver', 'paver', '#ffffff', .85); mat('paverL', 'paver', '#d9d2c6', .85); mat('slab', 'slab', '#ffffff', .8); mat('asphalt', 'asphalt', '#ffffff', .95); mat('gravel', 'gravel', '#ffffff', 1); mat('mulch', 'mulch', '#ffffff', 1);
  mat('oak', 'oak', '#ffffff', .55); mat('veneer', 'veneer', '#ffffff', .6); mat('walnut', 'veneer', '#8a7663', .55); mat('timber', 'timber', '#ffffff', .8); mat('batten', 'timber', '#c9d3a8', .85); mat('soffit', 'soffit', '#ffffff', .7);
  mat('tile', 'tile', '#ffffff', .35); mat('tileD', 'tile', '#7d7f7e', .4); mat('hex', 'hex', '#ffffff', .3); mat('marble', 'marble', '#ffffff', .25);
  mat('plaster', 'plaster', '#cfccc5', .95); mat('white', 'paint', '#f1eee8', .92); mat('ceil', 'paint', '#f5f3ef', .95);
  mat('sage', 'paint', '#a9b5a0', .92); mat('blue', 'paint', '#8ea3b0', .92); mat('clay', 'paint', '#cdb0a0', .92); mat('greenW', 'paint', '#7f8f7c', .92); mat('sandp', 'paint', '#d9cdb9', .92);
  mat('roof', 'rooft', '#4b4f54', .78, {vertexColors: true}); mat('membrane', null, '#76818a', .9);
  mat('anth', null, '#33383d', .5, {metalness: .15}); mat('anthM', null, '#383d42', .55, {metalness: .3}); mat('steel', null, '#c9cccf', .3, {metalness: .9}); mat('black', null, '#16181a', .45); mat('blackG', null, '#0b0d10', .08); mat('zinc', null, '#3b4045', .45, {metalness: .5});
  mat('lacq', null, '#f1f0ec', .35); mat('cream', null, '#e7dfd0', .5); mat('kgreen', null, '#4c5b50', .5); mat('ceramic', null, '#fbfbfa', .12); mat('mirror', null, '#aeb0ae', .4, {metalness: 1}); for (let i = 1; i < 6; i++) { M['mir' + i] = new THREE.MeshBasicMaterial({color: '#e6e8e6'}); M['mir' + i].name = 'mir' + i; } mat('inox', null, '#8b9093', .34, {metalness: .55}); mat('brass', null, '#c09a55', .3, {metalness: .9});
  mat('sofa', 'weave', '#a8a196', .95); mat('cush', 'weave', '#b5583c', .95); mat('cush2', 'weave', '#e6dccb', .95); mat('greenF', 'weave', '#5c6b56', .95); mat('blueF', 'weave', '#4f6678', .95); mat('bed', 'weave', '#eee9df', .95); mat('throw', 'weave', '#9b6b52', .95); mat('grayF', 'weave', '#6c6f70', .95);
  mat('rug', 'rug', '#e4dbcb', 1); mat('rug2', 'rug', '#8c9a8c', 1); mat('curtain', 'weave', '#f3eee4', .95, {side: 2, transparent: true, opacity: .82});
  mat('leaf', 'leaf', '#ffffff', .9, {alphaTest: .45, side: 2}); mat('leafY', 'leaf', '#d8e08a', .9, {alphaTest: .45, side: 2}); mat('leafR', 'leaf', '#d28a7a', .9, {alphaTest: .45, side: 2}); mat('thuja', 'thuja', '#ffffff', .95, {alphaTest: .4, side: 2}); mat('hydr', 'hydr', '#ffffff', .9, {alphaTest: .45, side: 2}); mat('bloom', 'rug', '#f3efe2', .95); mat('lav', 'lav', '#ffffff', .95, {alphaTest: .4, side: 2});
  mat('core', null, '#2c3a22', 1); mat('bark', 'timber', '#7a6552', 1); mat('pot', null, '#494d50', .7); mat('potW', null, '#dcd6ca', .7);
  mat('meshF', 'mesh', '#ffffff', .6, {alphaTest: .08, transparent: true, side: 2}); mat('pv', 'pv', '#ffffff', .15, {metalness: .2});
  mat('art1', 'art1', '#ffffff', .8); mat('art2', 'art2', '#ffffff', .8); mat('art3', 'art3', '#ffffff', .8); mat('books', 'books', '#ffffff', .9);
  mat('red', null, '#b4442f', .6); mat('pipeB', null, '#2f6fae', .5); mat('copper', null, '#b87444', .35, {metalness: .8}); mat('yellow', null, '#e2b23a', .6); mat('cable', null, '#e8e6df', .6); mat('toi', null, '#2e6fa3', .5);
  mat('car', null, '#5b6b78', .28, {metalness: .55}); mat('carG', null, '#0d1114', .06, {metalness: .3}); mat('rubber', null, '#1b1c1d', .9); mat('nb', 'paint', '#dcd8cf', 1); mat('nbR', null, '#7d5b4e', .95); mat('nbR2', null, '#5a5d61', .95);
  mat('glass', null, '#c8d8dc', .04, {transparent: true, opacity: .1, metalness: .1, depthWrite: false, side: 2}); mat('glassF', null, '#e8f0ee', .1, {transparent: true, opacity: .3, depthWrite: false, side: 2});
  mat('cave', 'paint', '#3b474b', .94); mat('felt', 'weave', '#3d4347', 1); mat('feltP', 'weave', '#2f6468', 1); mat('leather', 'weave', '#6b4a35', .7); mat('curtD', 'weave', '#3a3f45', 1, {side: 2}); mat('rugD', 'rug', '#54595d', 1);
  mat('glassM', null, '#eef3f2', .5, {transparent: true, opacity: .88, depthWrite: false, side: 2, emissive: '#dfe9ec', emissiveIntensity: .1}); mat('butA', null, '#7a3f12', .1); mat('butZ', null, '#1f3d2a', .1); mat('ledP', null, '#c9a0ff', .6, {emissive: '#a03cff', emissiveIntensity: 2.4}); mat('ledB', null, '#a0e4ff', .6, {emissive: '#1f9dff', emissiveIntensity: 2.2}); mat('dayl', null, '#ffffff', .6, {emissive: '#eaf4ff', emissiveIntensity: 1.6});
  for (const k of ['scr', 'tv']) mat(k, null, '#050607', .25, {emissive: '#ffffff', emissiveMap: T[k].map, emissiveIntensity: .95}); for (const k of ['tuft', 'tuftR', 'tuftW']) mat(k, k, '#ffffff', 1, {side: 2});
  ['#c8553d', '#e0a93b', '#2f7f79', '#33506b', '#d98fa0', '#efe6d4', '#7c9a5e', '#5b4a7d'].forEach((c, i) => mat('y' + i, 'weave', c, 1));
  mat('lamp', null, '#fff3dd', .6, {emissive: '#ffd59a', emissiveIntensity: .15}); mat('fire', null, '#3a1c10', .8, {emissive: '#ff5a10', emissiveIntensity: 1.1}); mat('screen', null, '#08090b', .12, {emissive: '#10161c', emissiveIntensity: .1});
}

/* ---------- 2. Budowniczy geometrii: warstwy = etapy na osi czasu ---------- */
const root = new THREE.Group(), House = new THREE.Group();
const HX = 4, HY = .35, HD = 5;       // dom: 4 m od bocznych granic, 5 m od frontu, podłoga 35 cm nad terenem
House.position.set(HX, HY, -HD); root.add(House); indoor.uH.value.copy(House.position);
const PEEL = n => /^(dachowka|kominT|pv|okap)_/.test(n) ? 1 : /^(laty|membrana)_/.test(n) ? 2 : /^(wiezba|szczyt\w*|komin)_/.test(n) ? 3 : /^(sufit|strych|wlaz)/.test(n) ? 4 : 9;
const layers = []; let cur = null, tagV = 'all';
function layer(name, i, mode = 'seq', o = {}) {
  if (!o.raw && i[0] >= 9) i = i.map(v => v + 1); if (o.out) o.out = o.out.map(v => v > 9 ? v + 1 : v);   // etap 10 = ściany działowe   // i = [start, koniec] budowy; o.out = [start, koniec] demontażu
  cur = {name, i, mode, parent: o.world ? root : House, out: o.out, v: o.v || 'all', roof: !!o.roof, ceil: !!o.ceil, b: {}, g: new THREE.Group(), noCast: o.noCast, idea: +(name.match(/_id(\d)/) || [])[1] || 0, bez: [...((name.match(/_bez(\d+)/) || [])[1] || '')].map(Number)};
  layers.push(cur); return cur;
}
function pivot(L, x, y, d) { for (const k in L.b) { const p = L.b[k].p; for (let i = 0; i < p.length; i += 3) { p[i] -= x; p[i + 1] -= y; p[i + 2] += d; } } L.g.position.set(x, y, -d); return L; }   // oś obrotu ruchomej części
const ACTS = {};                      // rzeczy, które można stuknąć: brama, drzwi, okna, żaluzje, zasłony, schody
function act(key, open, closed, L, set, o = {}) { const a = ACTS[key] ||= {key, open, closed, set: [], s: o.def || 0, def: o.def || 0, on: null, man: null, rate: o.rate || 1.1, auto: o.auto}; L.act = key; a.set.push(k => set(k, L)); set(a.s, L); return a; }
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();
function add(m, geo, mtx, o = {}) {
  const b = cur.b[m] ||= {p: [], n: [], u: [], c: [], i: [], ends: []};
  const base = b.p.length / 3, pa = geo.attributes.position, na = geo.attributes.normal, ua = geo.attributes.uv;
  if (mtx) _nm.getNormalMatrix(mtx);
  const col = o.c === undefined ? 1 : o.c;
  for (let i = 0; i < pa.count; i++) {
    _v.fromBufferAttribute(pa, i); _n.fromBufferAttribute(na, i);
    if (mtx) { _v.applyMatrix4(mtx); _n.applyMatrix3(_nm).normalize(); }
    b.p.push(_v.x, _v.y, _v.z);
    if (o.uv === 'keep') b.u.push(ua.getX(i), ua.getY(i));
    else { const ax = Math.abs(_n.x), ay = Math.abs(_n.y), az = Math.abs(_n.z); let U, V;
      if (ay > .7) { U = _v.x; V = -_v.z; } else if (ax > az) { U = _v.z; V = _v.y; } else { U = _v.x; V = _v.y; }
      o.sw ? b.u.push(V, U) : b.u.push(U, V); }
    if (o.nc) _n.copy(_v).sub(o.nc).normalize();
    b.n.push(_n.x, _n.y, _n.z);
    if (Array.isArray(col)) b.c.push(...col); else b.c.push(col, col, col);
  }
  if (geo.index) for (let i = 0; i < geo.index.count; i++) b.i.push(base + geo.index.getX(i)); else for (let i = 0; i < pa.count; i++) b.i.push(base + i);
  b.ends.push(b.i.length);
}
const uBox = new THREE.BoxGeometry(1, 1, 1), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
const TR = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
// współrzędne rysunkowe: p = wzdłuż frontu (od osi 1), q = w głąb od lica frontu
function bx(m, p0, p1, y0, y1, q0, q1, o) { if (p1 - p0 < 1e-4 || y1 - y0 < 1e-4 || q1 - q0 < 1e-4) return; add(m, uBox, _m.compose(_v.set((p0 + p1) / 2, (y0 + y1) / 2, -(q0 + q1) / 2).clone(), _q.identity(), new THREE.Vector3(p1 - p0, y1 - y0, q1 - q0)), o); }
const rbc = {}, weld = g => { const u = g.attributes.position.count; g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(u * 2), 2)); return mergeVertices(g, 1e-4); };
function rb(m, p0, p1, y0, y1, q0, q1, r = .04, o) { const w = p1 - p0, h = y1 - y0, d = q1 - q0, k = [w, h, d, r].map(v => v.toFixed(3)).join(); const g = rbc[k] ||= weld(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01))); add(m, g, TR((p0 + p1) / 2, (y0 + y1) / 2, -(q0 + q1) / 2), o); }
function cyl(m, p, q, y0, y1, r0, r1 = r0, s = 20, o) { add(m, new THREE.CylinderGeometry(r1, r0, y1 - y0, s), TR(p, (y0 + y1) / 2, -q), o); }
function rod(m, a, b, r, s = 8) { const A = new THREE.Vector3(a[0], a[1], -a[2]), B = new THREE.Vector3(b[0], b[1], -b[2]), d = B.clone().sub(A); add(m, new THREE.CylinderGeometry(r, r, d.length(), s), new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), new THREE.Vector3(1, 1, 1))); }
function ball(m, p, y, q, rx, ry = rx, rz = rx, o, s = 16) { add(m, new THREE.SphereGeometry(1, s, s * .7 | 0), TR(p, y, -q, 0, 0, 0, rx, ry, rz), o); }
function quad(m, p, y, q, w, h, ry = 0, rx = 0, o = {uv: 'keep'}) { add(m, new THREE.PlaneGeometry(w, h), TR(p, y, -q, rx, ry, 0), o); }
const BAKE = {R: ['mury', 'wience', 'wiezba_m', 'chudziak', 'dzialowe'], F: ['farba', 'podlogi', 'sufit', 'listwy', 'drzwiWew', 'skrzydlo', 'przesuwne', 'sanit', 'kuchnia', 'salon', 'meble']};
const noBake = k => k === 'eps' || k === 'lamp' || /^(led|dayl|scr|tv$)/.test(k) || k.startsWith('mir') || k.startsWith('glass');
const bakeSet = n => BAKE.R.includes(n) ? 'R' : BAKE.F.some(k => n.startsWith(k)) ? 'F' : '';
function refine(b, max) {          // gęstsza siatka, żeby światło miało gdzie się zapisać
  const S = b.i, idx = [], ends = []; let from = 0; const m2 = max * max;
  const len = (a, c) => { const dx = b.p[a * 3] - b.p[c * 3], dy = b.p[a * 3 + 1] - b.p[c * 3 + 1], dz = b.p[a * 3 + 2] - b.p[c * 3 + 2]; return dx * dx + dy * dy + dz * dz; };
  for (const e of b.ends) { const mids = new Map(), mid = (a, c) => { const k = a < c ? a * 4194304 + c : c * 4194304 + a; let v = mids.get(k); if (v === undefined) { v = b.p.length / 3; for (const [A, n] of [[b.p, 3], [b.n, 3], [b.u, 2], [b.c, 3]]) for (let j = 0; j < n; j++) A.push((A[a * n + j] + A[c * n + j]) / 2); mids.set(k, v); } return v; };
    const st = []; for (let i = e - 3; i >= from; i -= 3) st.push([S[i], S[i + 1], S[i + 2]]);
    while (st.length) { const t = st.pop(), l = [len(t[0], t[1]), len(t[1], t[2]), len(t[2], t[0])], k = l[0] >= l[1] - 1e-7 && l[0] >= l[2] - 1e-7 ? 0 : l[1] >= l[2] - 1e-7 ? 1 : 2; if (l[k] <= m2 || max > .28 && max < .5 && Math.min(l[0], l[1], l[2]) < l[k] * .0036 || Math.min(l[0], l[1], l[2]) < .0004) { idx.push(...t); continue; } const a = t[k], c = t[(k + 1) % 3], d = t[(k + 2) % 3], m = mid(a, c); st.push([m, c, d], [a, m, d]); }
    from = e; ends.push(idx.length); }
  b.i = idx; b.ends = ends;
}
function finalize() {
  for (const L of layers) {
    if (!L.b) continue;
    L.meshes = [];
    L.bake = bakeSet(L.name); for (const k in L.b) { const b = L.b[k], g = new THREE.BufferGeometry(); if (L.bake && !noBake(k)) refine(b, ['farba', 'podlogi', 'sufit', 'chudziak'].includes(L.name) ? .22 : L.bake === 'R' ? .62 : .3);
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
      if (M[k].vertexColors) g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.setIndex(b.i); g.computeBoundingSphere();
      const me = new THREE.Mesh(g, M[k]); me.name = L.name + '_' + k; me.receiveShadow = true; me.castShadow = !L.noCast && !['glass', 'glassF', 'glassM', 'blade'].includes(k);
      me.userData.ends = b.ends; me.matrixAutoUpdate = false; if (k.startsWith('glass')) me.renderOrder = 5;
      L.g.add(me); L.meshes.push(me); }
    delete L.b; L.g.visible = false; L.parent.add(L.g);
  }
}
