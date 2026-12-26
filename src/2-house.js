/* ---------- 3. Dom AZORY (wersja lustrzana) – wymiary z rys. A1–A6 i nr 6 ---------- */
const LEN = 14.76, DEP = 10.41, H = 2.65;
// [kierunek, a0, a1, b0, b1, otwory[a0,a1,y0,y1,typ]]  p = ściana biegnie wzdłuż frontu, q = w głąb
const O = (a0, a1, y0, y1, t) => ({a0, a1, y0, y1, t});
const O5 = O(.66, 2.81, .9, 2.3, 'w'), O6 = O(6.03, 6.63, 1.2, 2.2, 'w'), DZ = O(6.95, 8.05, 0, 2.2, 'dz'), O3a = O(9.64, 11.44, .6, 2.3, 'w'), O3b = O(12.1, 13.9, .6, 2.3, 'w');
const O1 = O(1.53, 4.23, 0, 2.3, 'bal'), O2a = O(5.43, 6.63, .9, 2.3, 'w'), O4a = O(7.83, 8.73, .7, 2.3, 'w'), O4b = O(9.63, 10.53, .7, 2.3, 'w'), O2b = O(11.43, 13.23, 0, 2.3, 'bal');
const O7 = O(.66, 1.56, .9, 2.3, 'w'), O2s = O(4.275, 6.075, 0, 2.3, 'f');
const D = (a0, a1, hinge, side, h = 2.1) => ({a0, a1, y0: 0, y1: h, t: 'd', hinge, side});
const HOLE = (a0, a1, h) => ({a0, a1, y0: 0, y1: h, t: 'hole'});
const OSP = HOLE(1.1, 2.825, 2.65);   // otwór pod zabudowę: spiżarnia i lodówka
const WALLS = [
  ['p', .21, 4.95, .21, .45, [O5]], ['p', 4.95, 9.01, .66, .9, [O6, DZ]], ['p', 9.01, 14.55, .21, .45, [O3a, O3b]],
  ['p', .21, 14.55, 9.96, 10.2, [O1, O2a, O4b, O2b]],
  ['q', .45, 9.96, .21, .45, [O7, O2s]], ['q', .45, 9.96, 14.31, 14.55, []],
  ['q', .45, .9, 4.71, 4.95, []], ['q', .45, .9, 9.01, 9.25, []],
  // działowe 12 cm: nie niosą dachu, wiązary leżą na ścianach obwodowych
  ['q', .9, 9.96, 4.71, 4.83, [HOLE(4.215, 5.815, 2.65)]], ['q', .9, 9.96, 9.01, 9.13, [HOLE(4.595, 5.815, 2.65)]],
  ['q', .45, 2.825, 3.54, 3.66, [OSP]], ['p', 3.54, 4.71, 2.825, 2.945, []],
  ['q', .9, 4.215, 6.76, 6.88, [D(1.93, 2.83, 0, 1)]], ['p', 4.83, 6.76, 4.095, 4.215, []], ['p', 6.88, 9.01, 3.215, 3.335, [D(7.13, 8.13, 0, 1)]],
  ['p', 4.83, 9.01, 5.815, 5.935, [D(5.705, 6.605, 1, 1), D(8.01, 8.91, 1, -1)]], ['q', 5.935, 9.96, 7.14, 7.26, []], ['p', 7.26, 8.16, 8.1, 8.2, []],
  ['p', 9.13, 12.98, 4.475, 4.595, [D(10.14, 11.04, 1, -1)]],
  ['p', 9.13, 12.98, 5.815, 5.935, [D(11.58, 12.48, 0, 1)]], ['q', 4.595, 5.815, 12.86, 12.98, []], ['p', 12.98, 14.31, 5.145, 5.265, []],
  ['q', 5.935, 9.96, 10.955, 11.075, [D(6.46, 7.36, 1, 1), D(8.535, 9.435, 0, 1)]], ['q', 5.935, 10.955, 0, 0, [], 'skip'],
  ['p', 9.13, 10.955, 7.87, 7.99, []]
].filter(w => w[6] !== 'skip');
const KOM = [4.71, 5.05, 3.55, 4.05];   // mały komin 34 x 50 cm w ścianie między kuchnią a gospodarczym: spaliny, wentylacja gospodarczego, kratka kuchni
const WLAZ = [7.92, 8.62, 3.5, 4.7];   // schody strychowe 70 x 120 między wiązarami
const ROOMS = [   // nr, nazwa, m2 z projektu, prostokąty [p0,p1,q0,q1], farba, posadzka
  ['1.3', 'Salon z kuchnią', '37,5', [[.45, 3.54, .45, 3.605], [3.54, 4.71, 2.945, 3.605], [.45, 4.71, 3.605, 9.96]], 'white', 'oak'],
  ['1.4', 'Spiżarnia', '1,9', [[3.66, 4.71, .45, 2.825], [3.54, 3.66, 1.1, 2.825]], 'white', 'tileD'],
  ['1.12', 'Pom. gospodarcze', '6,2', [[4.83, 6.76, .9, 4.095]], 'white', 'tileD'],
  ['1.1', 'Wiatrołap', '4,9', [[6.88, 9.01, .9, 3.215]], 'white', 'tileD'],
  ['1.2', 'Hall', '13,4', [[4.83, 9.01, 4.215, 5.815], [6.88, 9.01, 3.335, 4.215], [9.13, 12.86, 4.595, 5.815], [4.71, 4.83, 4.215, 5.815], [9.01, 9.13, 4.595, 5.815]], 'white', 'oak'],
  ['1.8', 'Filip', '9,3', [[4.83, 7.14, 5.935, 9.96]], 'cave', 'oak'],
  ['1.9', 'Łazienka', '7,0', [[7.26, 9.01, 5.935, 9.96]], 'tile', 'hex'],
  ['1.6', 'Pati', '21,7', [[9.13, 14.31, .9, 4.475], [9.25, 14.31, .45, .9], [12.98, 14.31, 4.475, 5.145]], 'white', 'oak'],
  ['1.5', 'Sypialnia', '13,9', [[11.075, 14.31, 5.935, 9.96], [12.98, 14.31, 5.265, 5.935]], 'white', 'oak'],
  ['1.11', 'Garderoba', '3,5', [[9.13, 10.955, 5.935, 7.87]], 'white', 'oak'],
  ['1.10', 'Łazienka przy sypialni', '3,6', [[9.13, 10.955, 7.99, 9.96]], 'tile', 'hex']
];
const roomAt = (p, q) => ROOMS.find(r => r[3].some(a => p >= a[0] - .001 && p <= a[1] + .001 && q >= a[2] - .001 && q <= a[3] + .001));
const PITCH = {m: 30, p: 25};
const EAVE = 2.87, OV = .3, HALF = DEP / 2 + OV;
const tanP = v => Math.tan(PITCH[v] * Math.PI / 180);
const roofY = (q, v) => EAVE + (HALF - Math.abs(q - DEP / 2)) * tanP(v);   // wierzch dachówki
const wb = (w, m, a0, a1, y0, y1, b0, b1, o) => w[0] === 'p' ? bx(m, a0, a1, y0, y1, b0, b1, o) : bx(m, b0, b1, y0, y1, a0, a1, o);
const uniq = a => [...new Set(a.map(v => +v.toFixed(4)))].sort((x, y) => x - y);

function buildShell() {
  /* fundamenty – A1: ławy 50x30 / 60x30, spód 1,0 m pod terenem */
  const G = -.35, foot = [[-.0 + .08, 14.68, .08, .58], [.08, 14.68, 9.83, 10.33], [.08, .58, .58, 9.83], [14.18, 14.68, .58, 9.83], [.58, 14.18, 4.53 + .0, 5.13].map((v, i) => v)];
  layer('lawy', [1, 2]);
  const F = [[.08, 5.08, .08, .58], [5.08, 8.88, .53, 1.03], [8.88, 14.68, .08, .58], [.08, 14.68, 9.83, 10.33]];
  F.forEach(f => { const n = 6, d = (f[1] - f[0]) / n; for (let i = 0; i < n; i++) bx('concrete', f[0] + i * d, f[0] + (i + 1) * d, G - 1, G - .7, f[2], f[3]); });
  [[.08, .58], [4.53, 5.13], [8.83, 9.43], [14.18, 14.68]].forEach(f => { for (let i = 0; i < 5; i++) bx('concrete', f[0], f[1], G - 1, G - .7, .58 + i * 1.85, .58 + (i + 1) * 1.85); });
  bx('concrete', 1.4, 13.35, G - 1, G - .7, 13.05, 13.35);
  layer('zbrojenie', [1, 1.5], 'seq', {out: [1.5, 2]});
  F.forEach(f => { for (const q of [f[2] + .12, f[3] - .12]) for (const y of [G - .95, G - .76]) rod('red', [f[0], y, q], [f[1], y, q], .012); for (let a = f[0] + .1; a < f[1]; a += .3) { rod('red', [a, G - .95, f[2] + .12], [a, G - .76, f[2] + .12], .008, 5); rod('red', [a, G - .95, f[3] - .12], [a, G - .76, f[3] - .12], .008, 5); rod('red', [a, G - .76, f[2] + .12], [a, G - .76, f[3] - .12], .008, 5); } });
  layer('fund', [2, 3]);
  const fw = [['p', .21, 4.95, .21, .45], ['p', 4.95, 9.01, .66, .9], ['p', 9.01, 14.55, .21, .45], ['p', .21, 14.55, 9.96, 10.2], ['q', .45, 9.96, .21, .45], ['q', .45, 9.96, 14.31, 14.55], ['q', .45, 9.96, 4.71, 4.95], ['q', .45, 9.96, 9.01, 9.25]];
  for (let r = 0; r < 3; r++) fw.forEach(w => { const y0 = G - .7 + r * .28; for (let a = w[1] - (r % 2) * .19; a < w[2]; a += .39) wb(w, 'bloczek', Math.max(a, w[1]) + .003, Math.min(a + .385, w[2]), y0, y0 + .275, w[3], w[4]); });
  layer('xps', [2.6, 3]);
  [[0.09, 5.1, .09, .21], [8.8, 14.67, .09, .21], [5.1, 8.8, .54, .66], [.09, 14.67, 10.2, 10.32]].forEach(f => bx('xps', f[0], f[1], G - .7, -.03, f[2], f[3])); bx('xps', .09, .21, G - .7, -.03, .21, 10.2); bx('xps', 14.55, 14.67, G - .7, -.03, .21, 10.2);
  layer('piasek', [3, 3.4], 'rise'); const cells = [[.45, 4.71], [4.95, 9.01], [9.25, 14.31]];
  cells.forEach(c => bx('sand', c[0], c[1], -.8, -.37, .9, 9.96)); bx('sand', .45, 4.71, -.8, -.37, .45, .9); bx('sand', 9.25, 14.31, -.8, -.37, .45, .9);
  layer('chudziak', [3.5, 4]); for (let i = 0; i < 24; i++) { const a = .21 + i * .5975, b = a + .5975; bx('chudy', a, b, -.36, -.21, (a > 4.9 && a < 9) ? .66 : .21, 10.2); }

  /* ściany: bloczki 59 x 24, cegła po cegle */
  layer('mury', [4, 5]);
  const bl = [];
  for (const w of WALLS) { const [d, a0, a1, b0, b1, op] = w, ext = b1 - b0 > .2, top = ext ? 2.49 : 2.7, n = ext ? 10 : 11, h = top / n;
    for (let r = 0; r < n; r++) for (let a = a0 - (r % 2 ? .295 : 0); a < a1 - .01; a += .59) {
      let segs = [[Math.max(a, a0), Math.min(a + .59, a1)]]; const y = r * h; let cut = [];
      for (const o of op) { if (y + h > o.y1 + .02 && ext) { segs = sub(segs, o.a0 - .25, o.a1 + .25, null); continue; }   // miejsce na nadproże
        if (y + h > o.y0 + .02 && y < o.y1 - .01) segs = sub(segs, o.a0, o.a1, y < o.y0 - .02 ? cut : null, o.y0); }
      segs.forEach(s => bl.push([w, s[0], s[1], y, y + h])); cut.forEach(s => bl.push([w, s[0], s[1], y, s[2]])); } }
  function sub(segs, x0, x1, cut, yc) { const o = []; for (const [a, b] of segs) { if (b <= x0 || a >= x1) { o.push([a, b]); continue; } if (a < x0) o.push([a, x0]); if (b > x1) o.push([x1, b]); if (cut) cut.push([Math.max(a, x0), Math.min(b, x1), yc]); } return o; }
  for (const w of WALLS) for (let a = w[1]; a < w[2] - .01; a += .59) bl.push([w, a, Math.min(a + .59, w[2]), -.21, w[4] - w[3] < .2 ? -.02 : 0]);
  bl.sort((a, b) => a[3] - b[3]); const put = t => bl.forEach(b => { if (b[2] - b[1] > .015 && (b[0][4] - b[0][3] > .2) === t) wb(b[0], 'block', b[1], b[2], b[3], b[4], b[0][3], b[0][4], {uv: 'keep', c: rr(.9, 1)}); }); put(true);
  layer('dzialowe', [9, 9.9], 'seq', {raw: 1}); put(false); WALLS.forEach(w => { if (w[4] - w[3] < .2) w[5].forEach(o => wb(w, 'concrete', o.a0 - .15, o.a1 + .15, o.y1, 2.32, w[3] + .001, w[4] - .001)); });
  layer('wience', [5, 6]);
  for (const w of WALLS) { const [d, a0, a1, b0, b1, op] = w; if (b1 - b0 < .2) continue;
    op.forEach(o => { if (o.y1 > 2.48) return; const l = window.__glb && o === DZ ? 6.88 : Math.max(a0, o.a0 - .25), r = Math.min(a1, o.a1 + .25); wb(w, 'concrete', o.a0, o.a1, o.y1, 2.49, b0, b1); const ys = Math.floor((o.y1 + .02) / .249) * .249; wb(w, 'concrete', l, o.a0, ys, 2.49, b0, b1); wb(w, 'concrete', o.a1, r, ys, 2.49, b0, b1); });
    const k = Math.ceil((a1 - a0) / 1.2), s = (a1 - a0) / k; for (let i = 0; i < k; i++) wb(w, 'concrete', a0 + i * s, a0 + (i + 1) * s, 2.49, 2.75, b0, b1); }

  layer('komin1', [5, 6]); for (let y = 0; y < 2.75; y += .25) bx('clinker', 4.832, KOM[1], y, y + .25, KOM[2], KOM[3]); bx('concrete', 4.6, 5.25, G - 1, G - .7, 3.4, 4.2);

  /* ocieplenie, tynk, okładzina – podział wg elewacji A5, A6 */
  const X0 = -.35, X1 = 2.74;
  const bands = [   // [kierunek, a0, a1, lico, w głąb(+1/-1), otwory, strefy tynku antracytowego [a0,a1,y0,y1], y1]
    ['p', 0, 5.1, 0, 1, [O5], [[.58, 2.89, .82, 2.38]]], ['p', 5.1, 8.8, .45, 1, [O6, DZ], [[5.1, 8.8, X0, X1]]], ['p', 8.8, LEN, 0, 1, [O3a, O3b], [[9.56, 13.98, .52, 2.38]]],
    ['p', 0, LEN, DEP, -1, [O1, O2a, O4b, O2b], [[1.43, 13.33, X0, 2.4]]],
    ['q', 0, DEP, 0, 1, [O7, O2s], [[.58, 1.64, .82, 2.38], [4.175, 6.175, X0, 2.4]]], ['q', 0, DEP, LEN, -1, [], []]
  ];
  BANDS.push(...bands);
  const panel = (b, off0, off1, pick, step) => { const [d, a0, a1, face, s, op, zn] = b, e0 = off0 || .0315, lim = [a0 + (d === 'q' ? e0 : off0 && !a0 ? .032 : 0), a1 - (d === 'q' ? e0 : off0 && a1 === LEN ? .032 : 0)];
    const as = uniq([...lim, ...op.flatMap(o => [o.a0, o.a1]), ...zn.flatMap(z => [z[0], z[1]]), ...(step ? Array.from({length: Math.ceil((a1 - a0) / 1)}, (_, i) => a0 + i) : [])]).filter(v => v >= lim[0] && v <= lim[1]);
    const ys = uniq([X0, X1, ...op.flatMap(o => [o.y0, o.y1]), ...zn.flatMap(z => [z[2], z[3]]), ...(step ? [.15, .65, 1.15, 1.65, 2.15] : [])]).filter(v => v >= X0 && v <= X1);
    for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < as.length - 1; i++) { const a = (as[i] + as[i + 1]) / 2, y = (ys[j] + ys[j + 1]) / 2; if (op.some(o => a > o.a0 && a < o.a1 && y > o.y0 && y < o.y1)) continue;
      const f0 = face + s * off0, f1 = face + s * off1; wb([d], pick(a, y, zn), as[i], as[i + 1], ys[j], ys[j + 1], Math.min(f0, f1), Math.max(f0, f1), step ? {uv: 'keep'} : {}); } };
  layer('styro', [11, 11.5]); bands.forEach(b => panel(b, .03, .21, () => 'eps', true)); [[4.95, 5.07], [8.83, 9.01]].forEach(r => bx('eps', r[0], r[1], X0, X1, .21, .48));
  const zone = m => (a, y, zn) => zn.some(z => a > z[0] && a < z[1] && y > z[2] && y < z[3]) ? 'tynkA' : m;
  for (const [v, m] of [['m', 'tynk'], ['p', 'clinker']]) { layer('elew_' + v, [11.5, 12], 'seq', {v}); bands.forEach(b => panel(b, 0, .031, zone(m))); [[5.069, 5.102], [8.798, 8.831]].forEach(r => bx(m, r[0], r[1], X0, X1, .031, .45)); }
  // szczyty
  for (const v of ['m', 'p']) { const t = tanP(v), und = q => roofY(q, v) - .27;
    layer('szczyt_' + v, [6, 6.6], 'seq', {v}); for (let y = 2.75; y < und(DEP / 2) - .1; y += .24) { const half = (und(DEP / 2) - (y + .24)) / t; if (half < .15) break; for (const p of [[.21, .45], [14.31, 14.55]]) for (let a = Math.max(.21, DEP / 2 - half); a < Math.min(10.2, DEP / 2 + half) - .02; a += .59) bx('block', p[0], p[1], y, y + .24, a, Math.min(a + .59, 10.2, DEP / 2 + half), {uv: 'keep', c: rr(.9, 1)}); }
    const tri = (m, x0, x1, q0, q1, y0) => { const s = new THREE.Shape(); s.moveTo(q0, y0); s.lineTo(q1, y0); s.lineTo(q1, und(q1)); s.lineTo(DEP / 2, und(DEP / 2)); s.lineTo(q0, und(q0)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, {depth: x1 - x0, bevelEnabled: false}); add(m, g, new THREE.Matrix4().set(0, 0, 1, x0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1)); };
    layer('szczytE_' + v, [11, 11.5], 'seq', {v}); tri('eps', .03, .21, .03, DEP - .03, X1); tri('eps', 14.55, 14.73, .03, DEP - .03, X1);
    layer('szczytT_' + v, [11.6, 12], 'seq', {v}); tri(v === 'm' ? 'tynk' : 'clinker', 0, .031, 0, DEP, X1); tri(v === 'm' ? 'tynk' : 'clinker', 14.729, 14.76, 0, DEP, X1); }

  /* rusztowanie i zaplecze budowy */
  layer('rusztowanie', [10.8, 11], 'seq', {out: [12, 12.1]});
  const sc = (x0, x1, q) => { for (let x = x0; x <= x1 + .01; x += (x1 - x0) / 5) { rod('steel', [x, -.35, q], [x, 3, q], .024); rod('steel', [x, -.35, q - .75], [x, 3, q - .75], .024); rod('steel', [x, 1.35, q], [x, 1.35, q - .75], .02); } for (const y of [1.35, 2.3, 2.9]) { rod('steel', [x0, y, q - .75], [x1, y, q - .75], .02); } bx('timber', x0, x1, 1.36, 1.41, q - .72, q - .03); };
  sc(.2, 14.6, -.45); sc(.2, 14.6, 11.7);
}

function slopeM(side, v) {   // układ połaci: x wzdłuż okapu, y w górę połaci, z normalna
  const a = PITCH[v] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  return side ? new THREE.Matrix4().set(-1, 0, 0, LEN + OV, 0, s, c, EAVE, 0, c, -s, -(DEP + OV), 0, 0, 0, 1)
    : new THREE.Matrix4().set(1, 0, 0, -OV, 0, s, c, EAVE, 0, -c, s, OV, 0, 0, 0, 1);
}
function buildRoof(v) {
  const a = PITCH[v] * Math.PI / 180, S = HALF / Math.cos(a), W = LEN + 2 * OV, R = {v, roof: true}, t = tanP(v);
  const sb = (side, m, x0, x1, y0, y1, z0, z1, o, tilt = 0) => add(m, uBox, slopeM(side, v).multiply(TR((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, tilt, 0, 0, x1 - x0, y1 - y0, z1 - z0)), o);
  layer('wiezba_' + v, [6, 7], 'seq', R);
  for (const q of [[.33, .47], [9.94, 10.08]]) bx('timber', -.0, LEN, 2.75, 2.75 + .1, ...q);
  const n = 18;
  for (let i = 0; i < n; i++) { const x = .04 + i * (W - .14) / (n - 1), th = .06, p = x - OV;
    for (const s of [0, 1]) sb(s, 'timber', s ? W - x - th : x, s ? W - x : x + th, .02, S, -.24, -.08, {sw: 1});
    if (i === 0 || i === n - 1) continue;
    if (1) { bx('timber', p, p + th, 2.76, 2.9, .35, 10.06); const ap = roofY(DEP / 2, v) - .3;   // wiązar kratowy
      const w = [[2.6, 2.86], [3.75, roofY(3.75, v) - .25], [DEP / 2, 2.86], [DEP / 2, ap]];
      rodB(p, th, 2.35, 2.86, 2.9, roofY(2.9, v) - .27); rodB(p, th, 2.9, roofY(2.9, v) - .27, 4.1, 2.86); rodB(p, th, 4.1, 2.86, DEP / 2, ap); rodB(p, th, DEP - 4.1, 2.86, DEP / 2, ap); rodB(p, th, DEP - 2.9, roofY(2.9, v) - .27, DEP - 4.1, 2.86); rodB(p, th, DEP - 2.35, 2.86, DEP - 2.9, roofY(2.9, v) - .27);
      [2.9, DEP - 2.9].forEach(q => bx('steel', p - .003, p + th + .003, roofY(2.9, v) - .4, roofY(2.9, v) - .27, q - .1, q + .1)); }
    else { bx('timber', p - .06, p, 3.54, 3.7, 1.65, 8.76); bx('timber', p + th, p + th + .06, 3.54, 3.7, 1.65, 8.76); } }
  if (0) for (const q of [2.68, 7.73]) { bx('timber', -.3, LEN + .3, 3.7, 3.98, q - .09, q + .09, {}); for (const p of [.35, 4.83, 9.13, 14.4]) bx('timber', p - .08, p + .08, 2.75, 3.7, q - .08, q + .08); }
  function rodB(p, th, q0, y0, q1, y1) { const dq = q1 - q0, dy = y1 - y0, l = Math.hypot(dq, dy), an = Math.atan2(dy, dq); add('timber', uBox, TR(p + th / 2, (y0 + y1) / 2, -(q0 + q1) / 2, an, 0, 0, th, .1, l), {}); }
  layer('membrana_' + v, [7, 7.35], 'seq', R);
  for (const s of [0, 1]) { for (let i = 0; i < 5; i++) sb(s, 'membrane', 0, W, i * S / 5, (i + 1) * S / 5, -.08, -.074); }
  layer('laty_' + v, [7.2, 7.5], 'seq', R); for (const s of [0, 1]) { for (let i = 0; i < n; i++) { const x = .06 + i * (W - .16) / (n - 1); sb(s, 'batten', x, x + .05, .02, S, -.074, -.048); } for (let y = .05; y < S; y += .355) sb(s, 'batten', 0, W, y, y + .05, -.048, -.02); }
  layer('dachowka_' + v, [7.5, 8], 'seq', R);
  const rows = Math.ceil(S / .355), cols = 48, cw = W / cols; for (let r = 0; r < rows; r++) for (const s of [0, 1]) for (let c = -1; c < cols; c++) { let x0 = c * cw + (r % 2) * cw / 2, x1 = x0 + cw - .006; x0 = Math.max(x0, 0); x1 = Math.min(x1, W); if (x1 - x0 < .02) continue; const y0 = r * .355 - .04, y1 = Math.min(y0 + .42, S - .01); if (y1 - y0 < .05) continue; sb(s, 'roof', x0, x1, y0, y1, -.012, .01, {c: rr(.86, 1.1)}, .035); }
  for (let i = 0; i < 38; i++) { const p = -OV + i * W / 38; add('roof', new THREE.CylinderGeometry(.11, .12, W / 38 + .02, 10, 1, false, 0, Math.PI), TR(p + W / 76, roofY(DEP / 2, v) - .03, -DEP / 2, 0, 0, Math.PI / 2, 1, 1, 1).multiply(TR(0, 0, 0, 0, Math.PI, 0)), {c: .95}); }
  // mały komin z trzema kanałami, wylot 30 cm nad kalenicą
  const kt = roofY(DEP / 2, v) + .34, [k0, k1, k2, k3] = KOM; layer('komin_' + v, [6.6, 7], 'seq', R); for (let y = 2.75; y < kt - .1; y += .25) bx('clinker', k0, k1, y, Math.min(y + .25, kt - .08), k2, k3);
  layer('kominT_' + v + 'k', [7.9, 8], 'seq', R); bx('tynkA', k0 - .02, k1 + .02, roofY(k2, v) - .3, kt - .08, k2 - .02, k3 + .02); bx('zinc', k0 - .07, k1 + .07, kt - .08, kt - .02, k2 - .07, k3 + .07); bx('zinc', k0 - .05, k1 + .05, roofY(k2, v) - .1, roofY(k3, v) + .08, k2 - .05, k3 + .05); cyl('steel', 4.88, 3.68, kt - .02, kt + .26, .063); cyl('zinc', 4.88, 3.68, kt + .3, kt + .34, .1, .02); for (const q of [3.85, 3.97]) { bx('zinc', 4.79, 4.97, kt - .02, kt + .1, q - .045, q + .045); bx('black', 4.785, 4.975, kt + .01, kt + .07, q - .035, q + .035); bx('zinc', 4.77, 4.99, kt + .1, kt + .12, q - .06, q + .06); }
  // cienkie wyrzutnie ponad dachem
  layer('kominT_' + v, [7.9, 8], 'seq', R); const wy = (m, p, q, r, h = .45, cap = 1) => { const y = roofY(q, v); cyl(m, p, q, y - .12, y + h, r); cyl('zinc', p, q, y - .14, y + .06, r * 1.9, r * 1.25); if (cap) cyl('zinc', p, q, y + h + .05, y + h + .09, r * 1.7, r * .3); for (const a of cap ? [0, 2.1, 4.2] : []) rod('zinc', [p + Math.cos(a) * r * .9, y + h - .02, q + Math.sin(a) * r * .9], [p + Math.cos(a) * r * .9, y + h + .06, q + Math.sin(a) * r * .9], .006, 4); };
  wy('zinc', 1.65, 2.95, .07, .4); wy('zinc', .95, 2.35, .055, .35, 0); wy('zinc', 7.3, 6.75, .1, .4);
  // okap: podbitka drewniana, deski czołowe, rynny
  layer('okap_' + v, [8, 8.4], 'seq', R);
  for (const s of [0, 1]) { sb(s, 'soffit', 0, W, .0, .36, -.262, -.242); bx('soffit', -OV, LEN + OV, EAVE - .24, EAVE - .02, s ? DEP + OV - .012 : -OV - .012, s ? DEP + OV + .012 : -OV + .012);
    for (const x of [0, W - .3]) sb(s, 'soffit', x, x + .3, 0, S, -.262, -.242, {sw: 1}); for (const x of [-.02, W]) sb(s, 'soffit', x, x + .02, -.01, S + .02, -.262, -.02, {sw: 1});
    const q = s ? DEP + OV + .08 : -OV - .08; add('zinc', new THREE.CylinderGeometry(.075, .075, W, 14, 1, true, Math.PI / 2, Math.PI), TR(LEN / 2, EAVE - .02, -q, 0, 0, Math.PI / 2)); add('zinc', new THREE.CylinderGeometry(.068, .068, W, 14, 1, true, Math.PI / 2, Math.PI).scale(-1, 1, 1), TR(LEN / 2, EAVE - .02, -q, 0, 0, Math.PI / 2));
    for (const p of [s ? .12 : 4.98, LEN - .12]) { const w = s ? DEP + .06 : -.06; rod('zinc', [p, EAVE - .09, q], [p, EAVE - .32, w], .045, 10); rod('zinc', [p, EAVE - .32, w], [p, -.33, w], .045, 10); } }
}

/* stolarka */
function win(w, o, out, sash, kind, key, gm = 'glass') {   // kind: 'fix' = sama szyba w ramie, 'tilt' = jedno skrzydło uchylne, klamka u góry
    // out: +1 gdy na zewnątrz jest w stronę malejącego b
  const [d, , , b0, b1] = w, f0 = out > 0 ? b0 + .0 : b1 - .08, f1 = f0 + .08, mid = (f0 + f1) / 2, F = .06, B = (m, a0, a1, y0, y1, c0 = f0, c1 = f1) => wb(w, m, a0, a1, y0, y1, c0, c1);
  const {a0, a1, y0, y1} = o; B('anth', a0, a1, y1 - F, y1); B('anth', a0, a1, y0, y0 + F); B('anth', a0, a0 + F, y0 + F, y1 - F); B('anth', a1 - F, a1, y0 + F, y1 - F);
  if (kind === 'fix') { B(gm, a0 + F, a1 - F, y0 + F, y1 - F, mid - .012, mid + .012); return; }
  let x = a0 + F; const W = a1 - a0 - 2 * F, back = cur; sash.forEach((k, i) => { const x1 = x + W * k, s = .055, z0 = f0 - .012, z1 = f1 + .012, L = key ? layer('skrz_' + key + i, [8.5, 9]) : null;
    B('anth', x, x1, y1 - F - s, y1 - F, z0, z1); B('anth', x, x1, y0 + F, y0 + F + s, z0, z1); B('anth', x, x + s, y0 + F, y1 - F, z0, z1); B('anth', x1 - s, x1, y0 + F, y1 - F, z0, z1);
    B(gm, x + s, x1 - s, y0 + F + s, y1 - F - s, mid - .012, mid + .012); if (kind === 'tilt') { const c = (a0 + a1) / 2, zi = out > 0 ? z1 : z0 - .03; B('steel', c - .07, c + .07, y1 - F - .04, y1 - F - .016, zi, zi + .03); } else if (sash.length === 1 || i === 0) { const hx = (i || key && d === 'p') && i === sash.length - 1 ? x + .03 : x1 - .03, zi = out > 0 ? z1 : z0 - .03; B('steel', hx - .012, hx + .012, (y0 + y1) / 2 - .07, (y0 + y1) / 2 + .07, zi, zi + .03); } if (L && kind === 'tilt') { pivot(L, (a0 + a1) / 2, y0 + F, mid); act(key, 'Okno uchylone', 'Okno zamknięte', L, k => { L.g.rotation.x = -out * k * .17; }); cur = back; } else if (L && d === 'q') { pivot(L, out > 0 ? z1 : z0, 0, x); act(key, 'Okno otwarte', 'Okno zamknięte', L, k => { L.g.rotation.y = -out * k * 1.35; }); cur = back; } else if (L) { const left = i === 0 && sash.length > 1, hx = left ? x : x1, hz = out > 0 ? z1 : z0; pivot(L, hx, 0, hz); act(key, 'Okno otwarte', 'Okno zamknięte', L, k => { L.g.rotation.y = (left ? 1 : -1) * (out > 0 ? -1 : 1) * -1 * k * 1.35; }); cur = back; } x = x1; });
}
const DOORS = [];
function hs() {   // drzwi podnoszono-przesuwne HS 270 x 230: lewe skrzydło jeździ, prawe stałe
  const {a0, a1} = O1, Y = 2.3, B = (m, x0, x1, y0, y1, q0, q1) => bx(m, x0, x1, y0, y1, q0, q1), sash = (x0, x1, q0, q1) => { const f = .085; B('anth', x0, x1, Y - .06 - f, Y - .06, q0, q1); B('anth', x0, x1, .025, .025 + f, q0, q1); B('anth', x0, x0 + f, .025 + f, Y - .06 - f, q0, q1); B('anth', x1 - f, x1, .025 + f, Y - .06 - f, q0, q1); B('glass', x0 + f, x1 - f, .025 + f, Y - .06 - f, (q0 + q1) / 2 - .015, (q0 + q1) / 2 + .015); };
  layer('hsRama', [8, 9]).act = 'hs'; B('anth', a0, a1, Y - .06, Y, 10.05, 10.2); B('anth', a0, a0 + .055, 0, Y - .06, 10.05, 10.2); B('anth', a1 - .055, a1, 0, Y - .06, 10.05, 10.2); B('zinc', a0, a1, -.02, .012, 10.05, 10.2); B('steel', a0 + .05, a1 - .05, .012, .02, 10.082, 10.09);
  const m = (a0 + a1) / 2; sash(m - .045, a1 - .055, 10.135, 10.19);
  const L = layer('hsSkrzydlo', [8.85, 9]); sash(a0 + .055, m + .045, 10.06, 10.115); B('black', m - .02, m + .005, .85, 1.25, 10.03, 10.04); for (const y of [.88, 1.2]) B('black', m - .02, m + .005, y, y + .02, 10.03, 10.06);
  DOORS.push({L, slideX: 1.2, c: [a0 + .72, 10.08], s: 0, hs: 1}); layer('okna2', [8, 9]);
}
function buildOpenings() {
  layer('okna', [8, 9]);
  const [FL, , FR, BK, G1] = [WALLS[0], WALLS[1], WALLS[2], WALLS[3], WALLS[4]];
  win(FL, O5, 1, [1], 'fix'); win(G1, O7, 1, [1], 0, 'oknoKuchnia'); win(WALLS[1], O6, 1, [1], 'tilt', 'oknoGosp', 'glassM'); win(BK, O4b, -1, [1], 'tilt', 'oknoLaz2', 'glassM'); win(FR, O3a, 1, [.5, .5], 0, 'oknoPatiL'); win(FR, O3b, 1, [.5, .5], 0, 'oknoPatiP');
  hs(); win(BK, O2a, -1, [1], 0, 'oknoFilip'); win(BK, O2b, -1, [.5, .5], 0, 'oknoSyp'); win(G1, O2s, 1, [1], 'fix');
  const w = WALLS[1]; [[6.95, 7.02, 0, 2.2], [7.98, 8.05, 0, 2.2], [7.02, 7.98, 2.13, 2.2]].forEach(f => bx('anth', f[0], f[1], f[2], f[3], .66, .75));
  const dr = layer('drzwiZew', [8.9, 9]); dr.g.position.set(7.02, 0, -.7);   // skrzydło na zawiasie – otwiera się, gdy podchodzisz
  bx('anth', 0, .96, .015, 2.13, -.035, .035); bx('glassF', .56, .74, .3, 1.9, -.045, .045); bx('blackG', .55, .75, .29, 1.91, -.037, .037); rod('steel', [.84, .35, -.09], [.84, 1.85, -.09], .016, 12); [.5, 1.7].forEach(y => rod('steel', [.84, y, -.09], [.84, y, -.03], .01)); bx('steel', .84, .9, 1, 1.03, .035, .08);
  layer('parapety', [11.95, 12]); [[O3a, 0, -1], [O3b, 0, -1]].forEach(([o]) => bx('zinc', o.a0 - .02, o.a1 + .02, o.y0 - .015, o.y0 + .01, -.04, .25)); [O2a, O4b].forEach(o => bx('zinc', o.a0 - .02, o.a1 + .02, o.y0 - .015, o.y0 + .01, 10.16, 10.45)); bx('zinc', O5.a0 - .02, O5.a1 + .02, .885, .91, -.04, .25); bx('zinc', -.04, .25, .885, .91, O7.a0 - .02, O7.a1 + .02); bx('zinc', O6.a0 - .02, O6.a1 + .02, 1.185, 1.21, .41, .7);
  for (const [d, , , f, s, op] of BANDS) for (const o of op) { const g = f + s * .208, c0 = Math.min(f + s * .002, g), c1 = Math.max(f + s * .002, g), t = .007, y0 = Math.max(o.y0, .012); wb([d], 'tynkA', o.a0, o.a0 + t, y0, o.y1, c0, c1); wb([d], 'tynkA', o.a1 - t, o.a1, y0, o.y1, c0, c1); wb([d], 'tynkA', o.a0 + t, o.a1 - t, o.y1 - t, o.y1, c0, c1); }   // zewnętrzne ościeża
  bx('lacq', 8.32, 8.44, 1.5, 1.66, .43, .45); bx('lamp', 8.34, 8.42, 1.9, 2.1, .38, .45); bx('lamp', 5.5, 5.58, 1.9, 2.1, .38, .45); [4.7, 7.38, 9.2].forEach(p => bx('lamp', p, p + .08, 1.9, 2.1, 10.41, 10.48));
}

/* wnętrze: tynki, wylewki, sufit, farba, płytki, drzwi, łazienki */
function skins(pick, off) {
  const rp = uniq(ROOMS.flatMap(r => r[3].flatMap(a => [a[0], a[1]]))), rq = uniq(ROOMS.flatMap(r => r[3].flatMap(a => [a[2], a[3]])));
  const same = (d, v, b) => { const A = d === 'p' ? roomAt(v - .02, b) : roomAt(b, v - .02), B = d === 'p' ? roomAt(v + .02, b) : roomAt(b, v + .02); return A === B && String(A && pick(A, d, v - .02, b)) === String(B && pick(B, d, v + .02, b)); };
  const all = WALLS;
  for (const w of all) { const [d, a0, a1, b0, b1, op] = w, ed = [a0, a1, ...op.flatMap(o => [o.a0, o.a1])], as0 = uniq([...ed, ...(d === 'p' ? rp : rq)]).filter(v => v >= a0 - .001 && v <= a1 + .001);
    for (const s of [-1, 1]) for (let b = s < 0 ? b0 - .04 : b1 + .04, as = as0.filter(v => ed.some(e => Math.abs(e - v) < .001) || !same(d, v, b)), i = 0; i < as.length - 1; i++) { const a = (as[i] + as[i + 1]) / 2, R = d === 'p' ? roomAt(a, b) : roomAt(b, a); if (!R) continue;
      const m = pick(R, d, a, b), o = op.find(o => a > o.a0 && a < o.a1), c0 = s < 0 ? b0 - off : b1, c1 = s < 0 ? b0 : b1 + off, P = (y0, y1) => { if (m[1] && y0 < m[1] && y1 > m[1]) { wb(w, m[0], as[i], as[i + 1], y0, m[1], c0, c1); wb(w, m[2], as[i], as[i + 1], m[1], y1, c0, c1); } else wb(w, m[1] && y0 >= m[1] ? m[2] : m[0], as[i], as[i + 1], y0, y1, c0, c1); };
      if (!o) P(0, H); else { if (o.y0 > .01) P(0, o.y0); P(o.y1, H); } } }
  for (const w of WALLS) { const [d, a0, a1, b0, b1] = w, bs = uniq([b0, b1, ...(d === 'p' ? rq : rp)]).filter(v => v >= b0 - .001 && v <= b1 + .001); for (const [a, s] of [[a0, -1], [a1, 1]]) for (let i = 0; i < bs.length - 1; i++) { const b = (bs[i] + bs[i + 1]) / 2, x = a + s * .04, R = d === 'p' ? roomAt(x, b) : roomAt(b, x); if (R) { const m = pick(R, d, x, b); wb(w, m[0], s < 0 ? a - off : a, s < 0 ? a : a + off, 0, H, bs[i] - (i ? 0 : off), bs[i + 1] + (i === bs.length - 2 ? off : 0)); } } }
  return all;
}
function reveals(m, off) {   // ościeża
  for (const w of WALLS) { const [d, , , b0, b1, op] = w; for (const o of op) { if (o.t === 'd') continue; let c0 = b0 - off, c1 = b1 + off; if (o.t !== 'hole') { if (w === WALLS[3]) c1 = b1 - .08; else c0 = b0 + .08; }
    wb(w, m, o.a0, o.a0 + off, o.y0, o.y1, c0, c1); wb(w, m, o.a1 - off, o.a1, o.y0, o.y1, c0, c1); wb(w, m, o.a0, o.a1, o.y1 - off, o.y1, c0, c1); } }
}
const BANDS = [];
function buildInterior() {
  /* 10 instalacje */
  layer('inst', [9, 10], 'seq', {out: [10.6, 11.2]});
  const P = (m, pts, r) => { for (let i = 0; i < pts.length - 1; i++) rod(m, pts[i], pts[i + 1], r, 7); };
  const y = -.19; [[1.3, .6], [2, .6], [9.6, 8.6], [8.6, 7]].forEach(([p, q], i) => { P('pipeB', [[5.2, y, 1.5 + i * .1], [5.2, y, 4.9 + i * .06], [p, y, 4.9 + i * .06], [p, y, q], [p, .5, q]], .013); P('red', [[5.3, y, 1.5 + i * .1], [5.3, y, 5.1 + i * .06], [p + .08, y, 5.1 + i * .06], [p + .08, y, q], [p + .08, .5, q]], .013); });
  [[2.5, 9.7], [6, 9.7], [12.3, 9.7], [10.5, .65], [13, .65]].forEach(([p, q], i) => { P('red', [[5.4, y, 2], [5.4, y, 5.35 + i * .05], [p, y, 5.35 + i * .05], [p, y, q]], .011); P('pipeB', [[5.5, y, 2], [5.5, y, 5.35 + i * .05 + .025], [p + .06, y, 5.35 + i * .05 + .025], [p + .06, y, q]], .011); });
  for (const w of WALLS) { if (w[2] - w[1] < 1.5) continue; const [d, a0, a1, b0, b1, op] = w, inn = w === WALLS[3] ? b0 - .008 : b1; const s = [a0, ...op.flatMap(o => [o.a0 - .15, o.a1 + .15]), a1]; wb(w, 'cable', Math.max(a0, .5), Math.min(a1, 14.2), 2.42, 2.43, inn, inn + .008); for (let i = 0; i < s.length; i += 2) { const m = (s[i] + s[i + 1]) / 2; if (s[i + 1] - s[i] < .4) continue; wb(w, 'cable', m, m + .01, .3, 2.42, inn, inn + .008); wb(w, 'yellow', m - .035, m + .045, .27, .35, inn, inn + .012); } }
  ventil(P);
  /* 11 tynki, wylewki, sufit */
  layer('wylewka', [10.5, 11]); ROOMS.forEach(r => r[3].forEach(a => bx('screed', a[0], a[1], -.21, -.015, a[2], a[3])));
  layer('progi', [10.5, 11]); WALLS.forEach(w => w[5].forEach(o => { if (o.y0 < .01) wb(w, 'screed', o.a0, o.a1, -.21, -.016, w[3], w[4]); }));
  layer('tynk', [10, 10.7]); skins(() => ['plaster'], .008); reveals('plaster', .008);
  layer('sufit', [10.6, 11], 'seq', {ceil: true}); const holed = (a, w = WLAZ) => a[0] >= w[1] || a[1] <= w[0] || a[2] >= w[3] || a[3] <= w[2] ? [a] : [[a[0], w[0], a[2], a[3]], [w[1], a[1], a[2], a[3]], [w[0], w[1], a[2], Math.max(a[2], w[2])], [w[0], w[1], Math.min(a[3], w[3]), a[3]]].filter(r => r[1] - r[0] > .01 && r[3] - r[2] > .01);
  ROOMS.forEach(r => r[3].forEach(a => holed(a).forEach(a => bx('ceil', a[0], a[1], H, H + .02, a[2], a[3])))); holed([.45, 14.31, .9, 9.96]).forEach(a => bx('eps', a[0], a[1], 2.755, 2.758, a[2], a[3]));
  hatch();
  /* 13 wykończenie */
  const bath = r => r[4] === 'tile';
  layer('farba', [12, 12.5]);
  skins((R, d, a, b) => { if (bath(R)) return R[0] === '1.9' && d === 'q' && b > 8.9 ? ['marble'] : ['tile', 0]; if (R[0] === '1.5' && d === 'q' && b > 14) return ['clay']; if (R[0] === '1.6' && d === 'q' && b > 14) return ['clay']; if (R[0] === '1.8') return ['cave']; if (R[0] === '1.3' && d === 'q' && b > 4.6 && a > 5.9) return ['sandp']; return ['white']; }, .016);
  reveals('white', .016);
  layer('podlogi', [12.3, 12.8]); ROOMS.forEach(r => r[3].forEach(a => bx(r[5], a[0], a[1], -.015, 0, a[2], a[3], {sw: r[5] === 'oak' && r[0] !== '1.2' ? 1 : 0})));
  WALLS.forEach(w => w[5].forEach(o => { if (o.y0 < .01 && o.t !== 'hole') wb(w, o.t === 'd' || o.t === 'slide' ? 'oak' : 'slab', o.a0, o.a1, -.015, .001, w[3], w[4]); }));
  layer('listwy', [12.7, 13]);
  for (const w of WALLS) { const [d, a0, a1, b0, b1, op] = w; for (const s of [-1, 1]) { const as = uniq([a0, a1, ...op.filter(o => o.y0 < .01).flatMap(o => [o.a0 - (o.t === 'd' ? .07 : 0), o.a1 + (o.t === 'd' ? .07 : 0)]), ...(d === 'p' ? [3.54, 3.66, 4.71, 4.83, 4.95, 6.76, 6.88, 7.14, 7.26, 9.01, 9.13, 9.25, 10.955, 11.075, 11.74, 11.86, 12.86, 12.98, 14.31] : [.9, 2.825, 2.945, 3.215, 3.335, 4.095, 4.215, 4.475, 4.595, 5.145, 5.265, 5.815, 5.935, 7.87, 7.99])]).filter(v => v >= a0 && v <= a1); for (let i = 0; i < as.length - 1; i++) { const a = (as[i] + as[i + 1]) / 2, b = s < 0 ? b0 - .05 : b1 + .05; if (op.some(o => o.y0 < .01 && a > o.a0 - .07 && a < o.a1 + .07)) continue; const R = d === 'p' ? roomAt(a, b) : roomAt(b, a); if (!R || bath(R)) continue; wb(w, 'lacq', as[i], as[i + 1], 0, .08, s < 0 ? b0 - .03 : b1 + .015, s < 0 ? b0 - .015 : b1 + .03); } } }
  for (const w of WALLS) w[5].filter(o => o.t === 'w').forEach(o => { if (o === O5 || o === O7) return wb(w, 'marble', o.a0 + .016, o.a1 - .016, .872, .905, w[3] + .08, w[4] + .022); const bk = w === WALLS[3]; wb(w, 'lacq', o.a0 - .03, o.a1 + .03, o.y0 - .005, o.y0 + .025, bk ? w[3] - .06 : w[3] + .08, bk ? w[4] - .08 : w[4] + .06); });
  layer('drzwiWew', [12.7, 13]);
  for (const w of WALLS) for (const o of w[5]) { if (o.t !== 'd') continue; const [d, , , b0, b1] = w, L0 = .045, C = .07; for (const c of [b0 - .03, b1 + .016]) { const vt = window.__glb ? o.y1 - L0 : o.y1 + .02; wb(w, 'lacq', o.a0 - C + L0, o.a0 + L0, 0, vt, c, c + .014); wb(w, 'lacq', o.a1 - L0, o.a1 + C - L0, 0, vt, c, c + .014); wb(w, 'lacq', o.a0 - C + L0, o.a1 + C - L0, o.y1 - L0, o.y1 + .025, c, c + .014); }
    wb(w, 'lacq', o.a0, o.a0 + L0, 0, o.y1, b0 - .016, b1 + .016); wb(w, 'lacq', o.a1 - L0, o.a1, 0, o.y1, b0 - .016, b1 + .016); wb(w, 'lacq', o.a0, o.a1, o.y1 - L0, o.y1, b0 - .016, b1 + .016); }
  // skrzydła: każde na własnym zawiasie, otwierają się przy podejściu
  let n = 0; for (const w of WALLS) for (const o of w[5]) { if (o.t !== 'd') continue; const [d, , , b0, b1] = w, h = o.hinge ? o.a1 - .047 : o.a0 + .047, f = o.side > 0 ? b1 + .012 : b0 - .012, u = o.hinge ? -1 : 1, lw = o.a1 - o.a0 - .094, L = layer('skrzydlo' + n++, [12.7, 13]);
    const X = (m, a, b, y0, y1, c, e, t) => { const A = [Math.min(u * a, u * b), Math.max(u * a, u * b)], B = [Math.min(-o.side * c, -o.side * e), Math.max(-o.side * c, -o.side * e)]; d === 'p' ? bx(m, ...A, y0, y1, ...B, t) : bx(m, ...B, y0, y1, ...A, t); };
    X('veneer', 0, lw, .008, o.y1 - .05, 0, .04, {sw: 1}); for (const [c, e, g0, g1] of [[-.045, -.033, -.045, 0], [.073, .085, .04, .085]]) { X('black', lw - .17, lw - .05, 1.02, 1.04, c, e); X('black', lw - .065, lw - .045, 1.02, 1.04, g0, g1); X('black', lw - .08, lw - .03, 1.005, 1.055, g0 < 0 ? -.006 : .04, g0 < 0 ? 0 : .046); }
    if (o.vent !== 0 && (n === 1 || n === 4 || n >= 7)) for (let i = 0; i < 3; i++) X('black', lw / 2 - .16, lw / 2 + .16, .12 + i * .03, .13 + i * .03, -.002, .042);
    L.g.position.set(d === 'p' ? h : f, 0, d === 'p' ? -f : -h); const c = (o.a0 + o.a1) / 2, bm = (b0 + b1) / 2;
    DOORS.push({L, k: (d === 'p' ? 1 : -1) * u * o.side, c: d === 'p' ? [c, bm] : [bm, c], s: 0}); }
  // spiżarnia: drzwi łamane w licu zabudowy, wyglądają jak fronty szaf
  { const W = .3835, A = layer('skrzydloSpA', [15, 15.4]); bx('kgreen', 3.5, 3.52, .085, 2.3, 1.4915, 1.873); pivot(A, 3.52, 0, 1.874);
    const B = layer('skrzydloSpB', [15, 15.4]); bx('kgreen', 3.5, 3.52, .085, 2.3, 1.108, 1.4885); rod('brass', [3.468, .95, 1.15], [3.468, 1.45, 1.15], .008); for (const y of [1, 1.4]) rod('brass', [3.468, y, 1.15], [3.5, y, 1.15], .006); pivot(B, 3.52, 0, 1.49);
    DOORS.push({L: A, L2: B, c: [3.6, 1.48], s: 0, fold: k => { const t = k * 1.42; A.g.rotation.y = -t; B.g.rotation.y = t; B.g.position.x = 3.52 - W * Math.sin(t); B.g.position.z = -1.874 + W * Math.cos(t); }}); }
  layer('sanit', [12.6, 13]);
  const wc = (p, q, r) => { const g = TR(p, 0, -q, 0, r, 0), k = (m, geo, t) => add(m, geo, g.clone().multiply(t)); k('ceramic', new RoundedBoxGeometry(.36, .32, .5, 3, .12), TR(0, .27, .27)); k('lacq', new RoundedBoxGeometry(.37, .035, .47, 3, .017), TR(0, .445, .29)); k('tile', uBox, TR(0, .55, -.0, 0, 0, 0, .6, 1.1, .16)); k('black', uBox, TR(0, 1, .083, 0, 0, 0, .22, .14, .01)); };
  // 1.9 – wanna pod oknem, umywalka, wc, pralka
  rb('ceramic', 7.28, 9, 0, .58, 9.21, 9.94, .06); rb('ceramic', 7.34, 8.94, .3, .605, 9.27, 9.88, .1); rod('black', [7.5, .6, 9.9], [7.5, .82, 9.9], .014); rod('black', [7.5, .82, 9.9], [7.5, .82, 9.72], .014);
  wc(7.28, 7.62, Math.PI / 2); vanity(7.28, 6.02, 7.12);
  function vanity(p, q0, q1, s = 1) { const X = (a, b) => s > 0 ? [p + a, p + b] : [p - b, p - a]; rb('veneer', ...X(0, .46), .42, .8, q0, q1, .01); bx('black', ...X(.455, .465), .6, .615, q0 + .02, q1 - .02); bx('marble', ...X(0, .48), .8, .83, q0 - .01, q1 + .01); rb('ceramic', ...X(.06, .42), .83, .95, (q0 + q1) / 2 - .25, (q0 + q1) / 2 + .25, .05); bx(p < 8 ? 'mir1' : 'mir2', ...X(.0, .025), 1.1, 1.95, q0 + .05, q1 - .05); bx('lamp', ...X(.0, .06), 2, 2.04, q0 + .1, q1 - .1); lampS(...X(.1, .1).slice(0, 1), 1.98, q0 + .15, p + s * .1, 1.98, q1 - .15, .55, 4); rod('black', s > 0 ? [p + .05, .83, (q0 + q1) / 2] : [p - .05, .83, (q0 + q1) / 2], [p + s * .05, 1.1, (q0 + q1) / 2], .013); rod('black', [p + s * .05, 1.1, (q0 + q1) / 2], [p + s * .2, 1.1, (q0 + q1) / 2], .013); }
  // strefa mokra za ścianką: prysznic 90 x 98 za ścianką po lewej, prosto od drzwi 85 cm przejścia do wanny
  bx('tileD', 7.276, 8.16, 0, .006, 8.2, 9.21); bx('black', 7.32, 8.02, .006, .009, 8.26, 8.32); rod('black', [7.7, 1, 8.23], [7.7, 2.2, 8.23], .012); rod('black', [7.7, 2.2, 8.23], [7.7, 2.2, 8.58], .012); cyl('black', 7.7, 8.62, 2.17, 2.19, .14); rb('black', 7.55, 7.85, 1.02, 1.08, 8.216, 8.27, .02); rod('black', [7.45, 1.15, 8.24], [7.45, 1.75, 8.24], .009);
  bx('tileD', 7.277, 7.286, 1.1, 1.4, 8.45, 9.0); bx('lamp', 7.285, 7.292, 1.385, 1.393, 8.47, 8.98); [8.6, 8.72, 8.82].forEach((q, n) => cyl(['potW', 'pot', 'cream'][n], 7.33, q, 1.1, 1.26 - n * .02, .028, .024, 14));
  bx('lamp', 7.3, 8.98, 2.6, 2.606, 9.93, 9.945);
  rb('grayF', 7.62, 7.98, 1.18, 1.72, 8.02, 8.07, .02); [1.2, 1.35, 1.5, 1.65, 1.8].forEach(y => rod('black', [7.5, y, 8.055], [8.08, y, 8.055], .012));
  // 1.10 – prysznic, umywalka pod oknem, wc
  bx('tileD', 9.15, 10.17, 0, .02, 8, 8.9); bx('glassF', 10.16, 10.17, .02, 2.05, 8, 8.9); bx('black', 10.155, 10.175, .02, 2.05, 8.88, 8.9); rod('black', [9.18, 1, 8.45], [9.18, 2.2, 8.45], .012); rod('black', [9.18, 2.2, 8.45], [9.6, 2.2, 8.45], .012); cyl('black', 9.6, 8.45, 2.17, 2.19, .12);
  vanity(9.147, 9.1, 9.9); wc(10.6, 7.995, Math.PI);
}

/* wentylacja mechaniczna (przepływy z projektu, m3/h), wyrzuty i klimatyzacja */
const VENT = [   // [nazwa, p, q, przepływ, 1 = nawiew, 0 = wyciąg]
  ['Salon', 1.7, 9.0, 50, 1], ['Jadalnia', 3.3, 6.1, 50, 1], ['Sypialnia', 12.0, 9.2, 40, 1], ['Pati', 9.75, 3.9, 28, 1], ['Pati', 13.3, 3.3, 26, 1], ['Filip', 5.15, 9.35, 24, 1],
  ['Kuchnia', 2.2, 1.7, 70, 0], ['Łazienka', 7.7, 8.95, 50, 0], ['Łazienka 2', 9.75, 9.3, 50, 0], ['Hall', 6.5, 4.75, 21, 0], ['Wiatrołap', 8.4, 1.3, 13, 0], ['Garderoba', 9.95, 6.35, 8, 0], ['Spiżarnia', 4.0, .8, 6, 0]
];
const VENTX = [['Komin: kocioł, gospodarcze, kuchnia', 4.88, 3.8], ['Okap: osobny kanał 125', 1.65, 2.95], ['Klimatyzacja: salon', .9, 7.9], ['Klimatyzacja: sypialnia', 12.05, 6.1]];
function ventil(P) {
  const back = cur, C = [7.38, 5.25]; layer('strychW', [9.4, 10]);
  rb('lacq', C[0] - .36, C[0] + .36, 2.93, 3.45, C[1] - .32, C[1] + .32, .03); bx('black', C[0] - .1, C[0] + .1, 3.1, 3.3, C[1] - .325, C[1] - .32); bx('steel', C[0] - .3, C[0] + .3, 2.94, 3.14, C[1] + .4, C[1] + .7); bx('steel', C[0] - .3, C[0] + .3, 2.94, 3.14, C[1] - .74, C[1] - .44);
  let n = 0, w = 0; for (const [, p, q, , on] of VENT) { const k = on ? n++ : w++, y = on ? 3.12 : 3.0, m = on ? 'pipeB' : 'red', q0 = on ? C[1] + .55 + (k - 2.5) * .09 : C[1] - .59 + (k - 3) * .09, x0 = C[0] + (p < C[0] ? -.28 : .28); P(m, [[x0, y, q0], [p, y, q0], [p, y, q], [p, 2.72, q]], .045); for (const [a, b] of [[p, q0], [p, q]]) ball(m, a, y, b, .046, .046, .046, {}, 10); }
  P('steel', [[C[0], 3.3, C[1] + .3], [C[0], 3.3, 6.75], [7.3, 5.2, 6.75]], .1); P('steel', [[C[0] + .3, 3.32, C[1]], [14.6, 3.32, C[1]]], .1);   // wyrzutnia i czerpnia fi 200
  P('zinc', [[1.65, 2.66, 2.95], [1.65, 4.3, 2.95]], .063);
  layer('strychK', [9.4, 10]); P('copper', [[.5, 2.98, 7.9], [.5, 2.98, 7.6], [12.05, 2.98, 7.6], [12.05, 2.98, 6.05]], .022); P('cable', [[.5, 3.02, 7.55], [12.0, 3.02, 7.55]], .014);
  layer('czerpnia', [11.9, 12]); cyl('zinc', 0, 0, 0, .001, .001); add('zinc', new THREE.CylinderGeometry(.13, .13, .06, 24), TR(LEN + .03, 3.32, -C[1], 0, 0, Math.PI / 2)); for (let i = -3; i < 4; i++) bx('black', LEN + .058, LEN + .064, 3.32 + i * .03, 3.332 + i * .03, C[1] - .1, C[1] + .1);
  layer('sufit_zawory', [12.6, 13]); for (const [, p, q, , on] of VENT) { cyl('lacq', p, q, H - .014, H - .001, .085, .085, 28); cyl('black', p, q, H - .017, H - .013, .06, .06, 24); cyl('lacq', p, q, H - .03, H - .016, on ? .055 : .04, on ? .055 : .04, 24); } bx('lacq', 5.066, 5.074, 2.3, 2.48, 3.6, 3.78); for (let i = 0; i < 5; i++) bx('black', 5.074, 5.078, 2.325 + i * .03, 2.338 + i * .03, 3.62, 3.76);   // kratka gospodarczego
  layer('sufit_kratka', [12.6, 13]); bx('lacq', 4.686, 4.694, 2.3, 2.48, 3.86, 4.04); for (let i = 0; i < 5; i++) bx('black', 4.682, 4.686, 2.325 + i * .03, 2.338 + i * .03, 3.88, 4.02);   // zamykana kratka kuchni
  layer('farba_kom', [12, 12.5]); bx('white', 4.846, 5.066, 0, 2.65, 3.534, 4.079);
  // klimatyzacja: jednostki naścienne w salonie i sypialni, agregat przy lewej ścianie szczytowej
  layer('meble_ac', [15.4, 16]); rb('lacq', .466, .69, 2.24, 2.55, 7.46, 8.36, .05); bx('black', .56, .67, 2.236, 2.242, 7.52, 8.3); bx('ledB', .688, .692, 2.3, 2.306, 8.2, 8.24);
  rb('lacq', 11.62, 12.44, 2.26, 2.55, 5.952, 6.17, .05); bx('black', 11.68, 12.38, 2.256, 2.262, 6.05, 6.15); bx('ledB', 12.3, 12.34, 2.3, 2.306, 6.168, 6.172);
  layer('klima', [13.4, 14]); { const x0 = -.6, x1 = -.28, q0 = 8.35, q1 = 9.2, y = -.18; bx('concrete', x0 - .04, x1 + .04, -.36, -.28, q0 + .08, q0 + .2); bx('concrete', x0 - .04, x1 + .04, -.36, -.28, q1 - .2, q1 - .08); for (const q of [q0 + .14, q1 - .14]) bx('black', x0 + .02, x1 - .02, -.28, y, q - .02, q + .02); rb('lacq', x0, x1, y, y + .68, q0, q1, .02); add('black', new THREE.CylinderGeometry(.27, .27, .012, 36), TR(x0 - .002, y + .34, -(q0 + .33), 0, 0, Math.PI / 2)); for (const r of [.1, .17, .24]) add('zinc', new THREE.TorusGeometry(r, .005, 5, 30), TR(x0 - .012, y + .34, -(q0 + .33), 0, Math.PI / 2, 0)); bx('zinc', -.05, -.0, .1, 2.75, 8.0, 8.09); bx('zinc', -.28, 0, .1, .16, 8.0, 8.4); }
  cur = back;
}
function hatch() {   // schody strychowe: klapa na zawiasie i składana drabina
  const [a, b, c, d] = WLAZ, back = cur; layer('wlaz_rama', [10.6, 11]); for (const r of [[a - .03, a, c - .03, d + .03], [b, b + .03, c - .03, d + .03], [a, b, c - .03, c], [a, b, d, d + .03]]) bx('white', r[0], r[1], H - .008, 2.98, r[2], r[3]);
  let L = layer('wlaz_klapa', [12.6, 13]); bx('lacq', a + .004, b - .004, H - .004, H + .022, c + .004, d - .004); bx('steel', (a + b) / 2 - .012, (a + b) / 2 + .012, H - .012, H - .004, d - .1, d - .06); pivot(L, 0, H + .022, c); const lid = k => sst(0, .55, k) * -1.11; act('strych', 'Schody na strych rozłożone', 'Schody na strych złożone', L, k => { L.g.rotation.x = lid(k); }, {rate: .62});
  const S = layer('wlaz_schody', [12.6, 13]), y = H + .026, e = c + 2.94; for (const p of [a + .1, b - .125]) bx('timber', p, p + .025, y, y + .085, c + .04, e); for (let i = 0; i < 11; i++) { const q = c + .24 + i * .252; bx('timber', a + .125, b - .125, y + .02, y + .042, q - .05, q + .05); } rod('black', [b - .06, y + .1, c + .3], [b - .06, y + .1, c + 1.1], .012); pivot(S, 0, H + .022, c); act('strych', '', '', S, k => { S.g.rotation.x = lid(k); S.g.scale.z = mix(.38, 1, sst(.45, 1, k)); }); cur = back;
}

