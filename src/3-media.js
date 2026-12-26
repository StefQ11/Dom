/* ---------- 6b. Schematy instalacji: podłogówka, woda i kanalizacja, prąd. Powstają dopiero po włączeniu ---------- */
const RG = [6.7, 1.62], ROZ = [6.7, 3.5];               // rozdzielnica i rozdzielacz podłogówki, oba na prawej ścianie gospodarczego
// pętla: rura obchodzi drzewo rozpięte na polach 2 x rozstaw, więc zasilanie zawsze biegnie obok powrotu i nic się nie krzyżuje
function petla(rects, s, holes, A, B) {
  const x0 = Math.min(...rects.map(r => r[0])), x1 = Math.max(...rects.map(r => r[1])), y0 = Math.min(...rects.map(r => r[2])), y1 = Math.max(...rects.map(r => r[3]));
  const nx = Math.max(1, Math.round((x1 - x0) / s / 2)), ny = Math.max(1, Math.round((y1 - y0) / s / 2)), cx = (x1 - x0) / nx, cy = (y1 - y0) / ny, ok = (i, j) => { if (i < 0 || j < 0 || i >= nx || j >= ny) return false; const a = x0 + i * cx, b = y0 + j * cy; return [[.25, .25], [.75, .25], [.25, .75], [.75, .75]].every(([u, v]) => { const p = a + u * cx, q = b + v * cy; return rects.some(r => p > r[0] && p < r[1] && q > r[2] && q < r[3]) && !holes.some(r => p > r[0] && p < r[1] && q > r[2] && q < r[3]); }); };
  let st0 = null, bd = 1e9; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (ok(i, j)) { const d = Math.hypot(x0 + (i + .5) * cx - (A[0] + B[0]) / 2, y0 + (j + .5) * cy - (A[1] + B[1]) / 2); if (d < bd) { bd = d; st0 = [i, j]; } }
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], seen = new Set([st0.join()]), link = new Set(), stk = [[...st0, 0]]; { let m = -1; D.forEach(([a, b], k) => { let n = 0; while (ok(st0[0] + a * (n + 1), st0[1] + b * (n + 1))) n++; if (n > m) { m = n; stk[0][2] = k; } }); }
  while (stk.length) { const [i, j, h] = stk[stk.length - 1]; let go = false; for (const t of [3, 0, 1, 2]) { const k = (h + t) % 4, a = i + D[k][0], b = j + D[k][1]; if (!ok(a, b) || seen.has(a + ',' + b)) continue; seen.add(a + ',' + b); link.add([i, j, a, b].join()); link.add([a, b, i, j].join()); stk.push([a, b, k]); go = true; break; } if (!go) stk.pop(); }
  const L = (i, j, k) => link.has([i, j, i + D[k][0], j + D[k][1]].join()), P = (i, j) => [x0 + (i + .5) * cx / 2, y0 + (j + .5) * cy / 2], out = []; let u = st0[0] * 2, v = st0[1] * 2; const s0 = u + ',' + v;
  do { out.push([u, v]); const i = u >> 1, j = v >> 1, a = u & 1, b = v & 1; if (!a && !b) L(i, j, 3) ? v-- : u++; else if (a && !b) L(i, j, 0) ? u++ : v++; else if (a && b) L(i, j, 1) ? v++ : u--; else L(i, j, 2) ? u-- : v--; } while (u + ',' + v !== s0 && out.length < 9999);
  const c = out.map(([a, b]) => P(a, b)), n = c.length, ds = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); let bi = 0, br = 1, bb = 1e9; for (let i = 0; i < n; i++) for (const r of [1, -1]) { const d = ds(A, c[i]) + ds(B, c[(i - r + n) % n]); if (d < bb) { bb = d; bi = i; br = r; } }
  const o = []; for (let k = 0; k < n; k++) o.push(c[(bi + br * k + n * 2) % n]); return o;
}
const LOOPS = (() => {   // [nazwa, rozstaw, obszary, omijane, dojście zasilania, przesunięcie powrotu]
  const m = i => 3.1 + i * .038, W = [], add = (n, s, r, h, a, b) => { const c = petla(r, s, h, a[a.length - 1], b[b.length - 1]); W.push({n, s, a, b, c}); };
  const pl = i => 5.15 + i * .07, ql = i => 4.3 + i * .1, L = (i, ...r) => [[6.64, m(i)], [pl(i), m(i)], [pl(i), ql(i)], ...r];
  add('Kuchnia i jadalnia', .15, [[1.12, 3.42, 1.12, 2.56], [2.5, 3.42, 2.4, 3.8], [.5, 4.3, 3.62, 4.88]], [], L(0, [4.34, ql(0)]), L(1, [4.34, ql(1)]));
  add('Salon 1', .15, [[.5, 4.36, 4.95, 7.4]], [], L(2, [4.44, ql(2)], [4.44, 5.05]), L(3, [4.52, ql(3)], [4.52, 5.12], [4.44, 5.12]));
  add('Salon 2', .15, [[.5, 4.66, 7.5, 9.92]], [], L(4, [4.6, ql(4)], [4.6, 7.5]), L(5, [4.67, ql(5)], [4.67, 7.5]));
  add('Filip', .15, [[4.88, 7.09, 5.98, 9.92]], [], [[6.64, m(6)], [5.74, m(6)], [5.74, 5.98]], [[6.64, m(7)], [5.81, m(7)], [5.81, 5.98]]);
  add('Łazienka', .1, [[7.3, 8.97, 5.97, 9.18]], [[7.2, 8.18, 8.06, 8.38], [7.2, 7.6, 7.3, 7.95]], [[6.64, m(9)], [5.99, m(9)], [5.99, 5.66], [8.2, 5.66], [8.2, 5.97]], [[6.64, m(8)], [5.92, m(8)], [5.92, 5.745], [8.1, 5.745], [8.1, 5.97]]);
  const pr = j => 6.61 - .05 * j, qr = j => 4.66 + .085 * j, R = (j, ...r) => [[6.64, m(21 - j)], [pr(j), m(21 - j)], [pr(j), qr(j)], ...r];
  add('Łazienka 2', .1, [[9.17, 10.92, 8.03, 9.92]], [[9.5, 9.8, 8.3, 8.6], [10.35, 10.92, 7.9, 8.2]], R(10, [9.28, qr(10)], [9.28, 8.03]), R(11, [9.2, qr(11)], [9.2, 8.03]));
  add('Garderoba', .15, [[9.36, 10.92, 5.98, 7.83]], [], R(8, [9.62, qr(8)], [9.62, 5.98]), R(9, [9.54, qr(9)], [9.54, 5.98]));
  add('Sypialnia 1', .15, [[11.3, 14.27, 6.14, 7.95]], [], R(4, [12, qr(4)], [12, 6.14]), R(5, [11.9, qr(5)], [11.9, 6.14]));
  add('Sypialnia 2', .15, [[11.12, 14.27, 8.0, 9.92]], [], R(6, [11.8, qr(6)], [11.8, 6.08], [11.23, 6.08], [11.23, 8.0]), R(7, [11.7, qr(7)], [11.7, 6.0], [11.14, 6.0], [11.14, 8.0]));
  add('Pati: biuro', .15, [[11.8, 14.27, .5, 4.44], [13.0, 14.27, 4.4, 5.1]], [], R(2, [10.45, qr(2)], [10.45, 4.3], [11.8, 4.3]), R(3, [10.55, qr(3)], [10.55, 4.38], [11.8, 4.38]));
  add('Pati: tufting', .15, [[9.17, 11.72, .94, 4.2]], [], R(0, [10.25, qr(0)], [10.25, 4.2]), R(1, [10.35, qr(1)], [10.35, 4.2]));
  add('Wiatrołap', .15, [[6.92, 8.97, .94, 3.17]], [], [[6.64, 2.98], [6.92, 2.98]], [[6.64, 3.05], [6.92, 3.05]]);
  const ln = a => a.reduce((s, p, i) => i ? s + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0, 0);
  for (const w of W) { w.all = [...w.a, ...w.c, ...[...w.b].reverse()]; w.len = ln(w.all) + 1.2; const k = w.c.length, x = w.c.map(p => p[0]), y = w.c.map(p => p[1]); w.mid = [(Math.min(...x) + Math.max(...x)) / 2, (Math.min(...y) + Math.max(...y)) / 2]; } return W;
})();
// woda: [nazwa, p, q, z = zimna, c = ciepła, odpływ mm]
const WODA = [['Zlew', 1.5, .72, 1, 1, 50], ['Zmywarka', 2.2, .72, 1, 0, 50], ['Lodówka, kostkarka', 4.05, 3.0, 1, 0, 0], ['Ekspres, opcja', 4.25, 3.62, 1, 0, 0], ['Pralka', 4.92, 1.9, 1, 0, 50], ['Suszarka, skropliny', 4.92, 2.52, 0, 0, 50], ['Kocioł i zasobnik', 5.42, 3.9, 1, 1, 50], ['Kratka w podłodze', 6.0, 2.3, 0, 0, 50],
  ['Umywalka', 7.36, 6.57, 1, 1, 50], ['WC', 7.36, 7.62, 1, 0, 110], ['Prysznic', 7.7, 8.28, 1, 1, 50], ['Wanna', 7.5, 9.6, 1, 1, 50], ['Prysznic', 9.65, 8.45, 1, 1, 50], ['Umywalka', 9.3, 9.5, 1, 1, 50], ['WC', 10.6, 8.1, 1, 0, 110]];
// obwody: [nr, nazwa, przewód, zabezpieczenie, punkty [p, q, wysokość, opis]]
const SILA = [
  [1, 'Płyta indukcyjna, 400 V', '5 × 2,5', '3 × B16', [[1.65, 3.18, .4, '400 V']]], [2, 'Piekarnik', '3 × 2,5', 'B16', [[3.2, .52, .5, 'piekarnik']]], [3, 'Zmywarka', '3 × 2,5', 'B16', [[1.85, .52, .5, 'zmywarka']]], [4, 'Lodówka', '3 × 2,5', 'B16, własna różnicówka', [[4.18, 3.05, 1.95, 'lodówka']]],
  [5, 'Blat przy oknie i półwysep', '3 × 2,5', 'B16', [[2.3, 3.4, .95, 'wysuwane 2×'], [.48, 2.45, 1.1, '2×'], [.48, 1.75, 1.1, '2×']]], [6, 'Blat przy słupku, mikrofala', '3 × 2,5', 'B16', [[3.2, .5, 1.6, 'mikrofala'], [2.86, .8, 1.1, '2×']]], [7, 'Kącik kawowy, spiżarnia', '3 × 2,5', 'B16', [[4.67, 1.35, 1.15, '2×'], [4.67, 3.1, 1.2, 'odkurzacz'], [4.3, 3.57, 1.15, 'ekspres 2×']]],
  [8, 'Pralka', '3 × 2,5', 'B16', [[4.87, 1.75, 1.1, 'pralka']]], [9, 'Suszarka', '3 × 2,5', 'B16', [[4.87, 2.55, 1.1, 'suszarka']]], [10, 'Kocioł, pompy, rozdzielacz', '3 × 2,5', 'B16', [[6.7, 3.3, 1.2, 'rozdzielacz'], [5.75, 4.05, 1.4, 'kocioł']]], [11, 'Rekuperator na strychu', '3 × 2,5', 'B16', [[7.38, 5.25, 2.8, 'rekuperator']]],
  [12, 'Klimatyzacja', '3 × 2,5', 'wg urządzenia', [[.3, 8.8, .5, 'agregat']]], [13, 'Salon i jadalnia', '3 × 2,5', 'B16', [[4.67, 6.1, .3, '2×'], [4.67, 7.6, .3, 'TV 4×'], [4.67, 8.6, .3, 'TV 2×'], [4.45, 9.92, .3, '2×'], [.5, 9.4, .3, '2×'], [.5, 6.6, .3, '2×'], [.5, 3.9, .3, '2×']]],
  [14, 'Filip: biurko i komputer', '3 × 2,5', 'B16', [[4.87, 8.3, .9, '3×'], [4.87, 9.3, .9, '4×']]], [15, 'Filip: TV, sofa, drukarka', '3 × 2,5', 'B16', [[4.87, 7.2, .9, 'TV 4×'], [7.1, 6.7, .3, '2×'], [7.1, 9.6, .9, 'drukarka 2×']]],
  [16, 'Pati: biurko', '3 × 2,5', 'B16', [[14.27, 2.5, .9, '3×'], [14.27, 1.2, .9, '4×'], [13.95, 4.5, .3, '2×']]], [17, 'Pati: tufting', '3 × 2,5', 'B16', [[9.4, 4.43, .3, '2×'], [11.45, 4.43, 1.1, '2×'], [12.7, 4.43, 1.1, '2×'], [10.35, .95, .4, 'rama 2×'], [11.6, .5, .4, '2×']]],
  [18, 'Sypialnia i garderoba', '3 × 2,5', 'B16', [[10.9, 6.2, .3, '2×'], [11.1, 7.9, .9, 'TV 3×'], [14.27, 9.1, .6, '2× + USB'], [14.27, 6.7, .6, '2× + USB']]], [19, 'Łazienka', '3 × 2,5', 'B16', [[7.3, 6.1, 1.1, '2×'], [7.45, 8.07, .4, 'grzejnik']]], [20, 'Łazienka 2', '3 × 2,5', 'B16', [[9.17, 9.85, 1.1, '1×']]],
  [21, 'Hall i wiatrołap', '3 × 2,5', 'B16', [[6.92, 3.9, .3, '2×'], [8.95, 3.15, .3, '1×'], [12.82, 5.2, .3, '2×']]], [22, 'Żaluzje fasadowe', '3 × 1,5', 'B10', [[6.7, 9.92, 2.3, 'żaluzja'], [11.4, 9.92, 2.3, 'żaluzja']]],
  [23, 'Taras, elewacja', 'YKY 3 × 2,5', 'B16, własna różnicówka', [[8.4, .6, .5, '1×'], [4.6, 10.3, .5, '2×'], [11.0, 10.3, .5, '2×']]], [24, 'Brama, furtka, domofon', 'YKY 3 × 2,5', 'B16', [[7.3, -4.8, 1.2, 'domofon'], [13.4, -4.7, .4, 'napęd bramy']]], [25, 'Wiata, pod ładowarkę auta', 'YKY 5 × 6', 'wg ładowarki', [[15.2, 3.4, 1.2, '400 V']]], [26, 'Pompa odwiertu', 'YKY 3 × 2,5', 'B16, własna różnicówka', [[1.35, 16.8, .4, 'pompa']]]
];
const SWIA = [
  ['A', 'Kuchnia i spiżarnia', r => r === '1.3' ? 1 : r === '1.4', (p, q) => q < 4, [[4.72, 4.14, 1.1, 'kuchnia'], [3.82, 1.65, 1.1, 'spiżarnia']]], ['B', 'Salon i jadalnia', r => r === '1.3', (p, q) => q >= 4, [[4.68, 6.0, 1.1, '3 klawisze'], [4.4, 9.92, 1.1, 'schodowy + taras']]],
  ['C', 'Hall, wiatrołap, gospodarcze', r => ['1.2', '1.1', '1.12'].includes(r), 0, [[8.35, .93, 1.1, 'przy wejściu'], [8.3, 3.35, 1.1, 'schodowy'], [9.3, 5.78, 1.1, 'schodowy'], [12.82, 4.8, 1.1, 'schodowy'], [6.9, 1.8, 1.1, 'gospodarcze']]], ['D', 'Filip i Pati', r => ['1.8', '1.6'].includes(r), 0, [[6.75, 5.96, 1.1, 'Filip, LED'], [11.15, 4.44, 1.1, 'Pati 2 strefy']]],
  ['E', 'Sypialnia i garderoba', r => ['1.5', '1.11'].includes(r), 0, [[12.6, 5.96, 1.1, 'przy drzwiach'], [14.27, 6.5, .8, 'przy łóżku'], [14.27, 9.3, .8, 'przy łóżku'], [11.1, 7.5, 1.1, 'garderoba']]], ['F', 'Łazienki', r => ['1.9', '1.10'].includes(r), 0, [[7.85, 5.79, 1.1, 'łazienka'], [11.1, 8.4, 1.1, 'łazienka 2']]], ['G', 'Elewacja, taras, ogród', () => 0, 0, [[8.6, .45, 2.2, 'wejście'], [2.9, 10.4, 2.2, 'taras'], [12.3, 10.4, 2.2, 'taras'], [15.2, 1.5, 2.2, 'wiata']]]
];
const lampy = (rf, pf) => LAMPS.filter(l => (l[4] === 1 || l[1] > 1.45 && l[1] < 1.7 && l[2] > 3 && l[2] < 5.3 && l[0] < 3) && rf(roomAt(l[0], l[2])?.[0]) && (!pf || pf(l[0], l[2]))).map(l => [l[0], l[2], l[1], '']);
const SCH = {
  po: {t: 'Ogrzewanie podłogowe', leg: [['#e2402c', 'zasilanie'], ['#2a78d0', 'powrót'], ['#f0b429', 'rozdzielacz']], note: () => `${LOOPS.length} pętli z rury 16 mm, razem ok. ${Math.round(LOOPS.reduce((s, l) => s + l.len, 0) / 10) * 10} m. Każda ma mniej niż 100 m, bo dłuższa słabo grzeje na końcu. Rozdzielacz wisi w gospodarczym nad kuwetą, w środku domu. Hall i gospodarcze grzeją przewody, które przez nie przechodzą. Pod zabudową kuchni, wanną i przy odpływach pryszniców rur nie ma.`, rows: () => LOOPS.map((l, i) => [i + 1, l.n, `co ${l.s * 100 | 0} cm`, `${Math.round(l.len)} m`])},
  wo: {t: 'Woda i kanalizacja', leg: [['#2a78d0', 'zimna'], ['#e2402c', 'ciepła'], ['#8a5a2b', 'kanalizacja'], ['#f0b429', 'wodomierz']], note: () => 'Woda wchodzi od drogi prosto do gospodarczego i rozchodzi się w podłodze. Kanalizacja: jeden kolektor 110 mm pod płytą, ze spadkiem 2%, od łazienek przez wiatrołap do studzienki przed domem. Pion z wywiewką jest przy WC w łazience 2, a pod zlewem zawór napowietrzający. Rury pod płytą trzeba ułożyć przed wylaniem chudziaka.', rows: () => WODA.map(w => [w[0], [w[3] && 'zimna', w[4] && 'ciepła'].filter(Boolean).join(' + ') || '–', w[5] ? `odpływ ${w[5]}` : '–'])},
  gn: {t: 'Gniazda i siła', leg: [['#f08c1a', '230 V'], ['#c2185b', '400 V'], ['#3f9b55', 'na zewnątrz'], ['#f0b429', 'rozdzielnica']], note: () => `${SILA.length} obwodów z rozdzielnicy w gospodarczym, przy drzwiach. Przewody idą nad sufitem i schodzą pionowo w ścianach. Wszystkie gniazda za różnicówkami 30 mA. W łazienkach gniazda są dalej niż 60 cm od wanny i prysznica.`, rows: () => SILA.map(s => [s[0], s[1], s[2], s[3]])},
  sw: {t: 'Oświetlenie', leg: [['#ffd23f', 'lampa'], ['#ffffff', 'włącznik'], ['#7a3fe0', 'przewód'], ['#f0b429', 'rozdzielnica']], note: () => `${SWIA.length} obwodów, przewód 3 × 1,5, zabezpieczenie B10. Światło jest osobno od gniazd, więc awaria jednego gniazda nie gasi domu. W hallu włączniki schodowe na obu końcach.`, rows: () => SWIA.map(s => [s[0], s[1], `${lampy(s[2], s[3]).length || s[4].length} lamp`, s[0] === 'G' ? 'czujnik ruchu' : `${s[4].length} włączn.`])}
};
function schMat() { if (M.schR) return; for (const [k, c] of Object.entries({schR: '#e2402c', schB: '#2a78d0', schK: '#8a5a2b', schY: '#f0b429', schO: '#f08c1a', schM: '#c2185b', schG: '#3f9b55', schV: '#7a3fe0', schL: '#ffd23f', schW: '#ffffff', schD: '#1c2226'})) M[k] = new THREE.MeshBasicMaterial({color: c, depthTest: false, depthWrite: false, transparent: true, toneMapped: false}); }
function schBuild(k) {
  if (SCH[k].ok) return; SCH[k].ok = 1; schMat(); const back = cur, lay = (n, o) => { layer('sch' + k + n, [-1, 0], 'seq', {raw: 1, noCast: true}); cur.sch = k; cur.ord = o; };
  const rura = (m, pts, y, r, s = 5) => { for (let i = 1; i < pts.length; i++) if (Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) > .001) rod(m, [pts[i - 1][0], y, pts[i - 1][1]], [pts[i][0], y, pts[i][1]], r, s); };
  const gladko = (pts, c) => { const a = pts.filter((p, i) => !i || i === pts.length - 1 || Math.abs((p[0] - pts[i - 1][0]) * (pts[i + 1][1] - p[1]) - (p[1] - pts[i - 1][1]) * (pts[i + 1][0] - p[0])) > 1e-6), o = [a[0]]; for (let i = 1; i < a.length - 1; i++) { const p = a[i], u = a[i - 1], v = a[i + 1], lu = Math.hypot(u[0] - p[0], u[1] - p[1]), lv = Math.hypot(v[0] - p[0], v[1] - p[1]), d = Math.min(c, lu / 2, lv / 2), A = [p[0] + (u[0] - p[0]) / lu * d, p[1] + (u[1] - p[1]) / lu * d], B = [p[0] + (v[0] - p[0]) / lv * d, p[1] + (v[1] - p[1]) / lv * d]; o.push(A, [(A[0] + B[0] + 2 * p[0]) / 4, (A[1] + B[1] + 2 * p[1]) / 4], B); } o.push(a[a.length - 1]); return o; };
  const kropka = (m, p, q, y, r) => { cyl('schD', p, q, y, y + .01, r + .02, r + .02, 20); cyl(m, p, q, y + .01, y + .02, r, r, 20); };
  if (k === 'po') {
    lay('a', 6); for (const l of LOOPS) { const g = gladko(l.all, .05); let n = 0, L = 0; for (let i = 1; i < g.length; i++) L += Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]); let h = 0; for (let i = 1; i < g.length; i++) { h += Math.hypot(g[i][0] - g[i - 1][0], g[i][1] - g[i - 1][1]); if (h > L / 2) { n = i; break; } } rura('schR', g.slice(0, n + 1), .02, .009, 4); rura('schB', g.slice(n), .02, .009, 4); }
    lay('b', 7); bx('schY', 6.64, 6.76, .4, 1.0, 2.95, 3.95);
  }
  if (k === 'wo') {
    lay('a', 6); const K = (pts, d) => rura('schK', pts, 0, d / 2000, 10);
    K([[10.85, 8.05], [10.6, 8.3], [8.15, 8.3], [7.9, 8.05], [7.9, -5]], 110); K([[7.36, 7.62], [7.6, 7.62], [7.9, 7.32]], 110); K([[1.5, .72], [1.5, 1.1], [1.65, 1.25], [7.65, 1.25], [7.9, 1.0]], 110); K([[2.2, .72], [2.2, 1.1], [2.35, 1.25]], 50);
    K([[4.92, 2.52], [4.92, 1.45], [5.12, 1.25]], 50); K([[5.42, 3.9], [6.0, 3.3], [6.0, 1.45], [6.2, 1.25]], 50); K([[7.36, 6.57], [7.7, 6.57], [7.9, 6.37]], 50); K([[7.7, 8.28], [7.9, 8.05]], 50); K([[7.5, 9.6], [8.0, 9.6], [8.2, 9.4], [8.2, 8.3]], 50); K([[9.65, 8.45], [9.5, 8.3]], 50); K([[9.3, 9.5], [9.3, 8.5], [9.1, 8.3]], 50);
    lay('b', 7); const Z = (pts, m = 'schB') => rura(m, pts, .02, .014, 6), C = pts => Z(pts, 'schR');
    Z([[5.3, -5], [5.3, 3.75], [5.42, 3.9]]); Z([[5.3, 1.42], [1.45, 1.42], [1.45, .72]]); Z([[2.2, 1.42], [2.2, .72]]); Z([[5.3, 1.9], [4.92, 1.9]]); Z([[5.3, 3.0], [4.05, 3.0]]); Z([[4.25, 3.0], [4.25, 3.62]]); Z([[5.3, 3.75], [5.3, 4.95], [7.3, 4.95], [7.3, 9.6], [7.5, 9.6]]); Z([[7.3, 4.95], [9.22, 4.95], [9.22, 9.45]]); Z([[7.3, 8.22], [7.65, 8.22]]); Z([[9.22, 8.12], [10.6, 8.12]]); Z([[9.22, 8.4], [9.6, 8.4]]);
    C([[5.42, 3.9], [5.42, 1.52], [1.55, 1.52], [1.55, .72]]); C([[5.42, 3.9], [5.42, 5.05], [7.4, 5.05], [7.4, 9.52], [7.55, 9.52]]); C([[7.4, 5.05], [9.32, 5.05], [9.32, 9.4]]); C([[7.4, 8.32], [7.7, 8.32]]); C([[9.32, 8.5], [9.6, 8.5]]);
    lay('c', 8); for (const w of WODA) kropka(w[5] ? 'schK' : 'schB', w[1], w[2], .04, w[5] === 110 ? .1 : .07); cyl('schY', 5.3, 1.05, .05, .2, .1, .1, 20); kropka('schK', 10.85, 8.05, .06, .09); kropka('schK', 7.9, -2.4, .06, .22);
  }
  if (k === 'gn' || k === 'sw') {
    lay('a', 6); lay('b', 7); const La = layers[layers.length - 2], Lb = cur, list = k === 'gn' ? SILA.map((s, i) => [s[4], s[1].includes('400') || s[2].includes('5 ×') ? 'schM' : i > 21 ? 'schG' : 'schO']) : SWIA.map(s => [[...lampy(s[2], s[3]), ...s[4]], 'schV', s[0]]), y = 1.1;
    let nk = 0, nh = 0; for (const [P0, m, id] of list) { let rest = [...P0], c = RG, first = 1; const pts = []; cur = La;
      while (rest.length) { rest.sort((a, b) => Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) - Math.abs(b[0] - c[0]) - Math.abs(b[1] - c[1])); const t = rest.shift(); if (first) { const kuch = t[0] < 6.75 && t[1] < 4.1, tq = kuch ? 1.7 + nk++ * .06 : 4.45 + nh * .055, tp = RG[0] - .04 - (kuch ? 0 : nh++ * .04); pts.push([RG[0], RG[1]], [tp, RG[1]], [tp, tq], [t[0], tq], [t[0], t[1]]); first = 0; } else pts.push([t[0], c[1]], [t[0], t[1]]); c = t; }
      rura(m, pts, y, .013, 5); cur = Lb; for (const t of P0) k === 'sw' ? t[3] && id !== 'G' ? (bx('schD', t[0] - .08, t[0] + .08, y, y + .01, t[1] - .08, t[1] + .08), bx('schW', t[0] - .06, t[0] + .06, y + .01, y + .02, t[1] - .06, t[1] + .06)) : kropka('schL', t[0], t[1], y, .075) : kropka(m, t[0], t[1], y, .075); }
    bx('schD', RG[0] - .11, 6.78, 1.1, 1.13, RG[1] - .29, RG[1] + .29); bx('schY', RG[0] - .09, 6.76, 1.1, 1.14, RG[1] - .27, RG[1] + .27);
  }
  finalize(); for (const L of layers) if (L.sch === k) for (const m of L.meshes) { m.renderOrder = 20 + L.ord - (m.name.endsWith('schD') ? .5 : 0); m.receiveShadow = m.castShadow = false; } cur = back;
}
function schTags(k) {   // podpisy: [p, wysokość, q, wiersze]
  if (k === 'po') return [...LOOPS.map(l => [l.mid[0], .02, l.mid[1], [l.n, `${Math.round(l.len)} m`]]), [6.7, 1, 3.45, ['Rozdzielacz']]];
  if (k === 'wo') return [[5.3, .2, 1.05, ['Wodomierz']], [7.9, 0, -2.4, ['Studzienka']], ...WODA.map(w => [w[1], .05, w[2], [w[0]]]), [10.85, .1, 8.05, ['Pion']]];
  if (k === 'gn') return [[RG[0], 1.1, RG[1], ['Rozdzielnica']], ...SILA.flatMap(s => s[4].map(t => [t[0], 1.1, t[1], [`${s[0]}: ${t[3]}`]]))];
  return [[RG[0], 1.1, RG[1], ['Rozdzielnica']], ...SWIA.flatMap(s => s[4].map(t => [t[0], 1.1, t[1], [t[3]]]))];
}
