/* ---------- 6. Światło wnętrza: AO ścian/mebli i światło dzienne z okien, liczone raz na siatce 8 cm ---------- */
function lightMap(furnished, open) {
  const S = .08, W = Math.ceil(LEN / S), Hh = Math.ceil(DEP / S), n = W * Hh, wall = new Uint8Array(n), id = (p, q) => Math.min(Hh - 1, Math.max(0, q / S | 0)) * W + Math.min(W - 1, Math.max(0, p / S | 0));
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { const p = (i + .5) * S, q = (j + .5) * S; let w = p < .45 || p > 14.31 || q < .45 || q > 9.96 || (q < .9 && p > 4.95 && p < 9.01);
    if (!w) for (const [d, a0, a1, b0, b1, op] of WALLS) { if (open && b1 - b0 < .2) continue; const a = d === 'p' ? p : q, b = d === 'p' ? q : p; if (a >= a0 && a <= a1 && b >= b0 - .02 && b <= b1 + .02 && !op.some(o => o.y0 < .01 && a > o.a0 && a < o.a1)) { w = true; break; } }
    wall[j * W + i] = w ? 1 : 0; }
  const src = []; WALLS.slice(0, 6).forEach((w, k) => w[5].forEach(o => { if (o.t === 'dz') return; const h = o.y1 - o.y0, m = Math.ceil((o.a1 - o.a0) / .3); for (let i = 0; i < m; i++) { const a = o.a0 + (i + .5) * (o.a1 - o.a0) / m, b = w[4], s = k === 3 ? [a, 9.93, 0, -1] : w[0] === 'p' ? [a, b + .03, 0, 1] : [b + .03, a, 1, 0]; src.push([...s, h * (o.a1 - o.a0) / m]); } }));
  let L = new Float32Array(n);
  for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { if (wall[j * W + i]) continue; const p = (i + .5) * S, q = (j + .5) * S; let e = 0;
    for (const [sp, sq, np, nq, ar] of src) { const dp = p - sp, dq = q - sq, r2 = dp * dp + dq * dq, r = Math.sqrt(r2), c = (dp * np + dq * nq) / (r + .01); if (c <= 0 || r > 11) continue; let v = 1; for (let s = .16; s < r - .05; s += .11) if (wall[id(sp + dp * s / r, sq + dq * s / r)]) { v = 0; break; } if (v) e += ar * c / (r2 * .8 + 1.1); }
    L[j * W + i] = e * .2; }
  const L0 = L.slice(); for (let it = 0; it < 160; it++) { const M2 = new Float32Array(n); for (let j = 1; j < Hh - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (wall[k]) continue; let s = 0, c = 0; for (const o of [k - 1, k + 1, k - W, k + W]) if (!wall[o]) { s += L[o]; c++; } M2[k] = Math.max(L0[k], c ? s / c * .985 : 0) * .5 + (c ? s / c * .5 * .992 : 0); } L = M2; }
  const blur = (a, r) => { const t = new Float32Array(n), o = new Float32Array(n); for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { let s = 0; for (let k = -r; k <= r; k++) s += a[j * W + clamp(i + k, 0, W - 1)]; t[j * W + i] = s / (2 * r + 1); } for (let j = 0; j < Hh; j++) for (let i = 0; i < W; i++) { let s = 0; for (let k = -r; k <= r; k++) s += t[clamp(j + k, 0, Hh - 1) * W + i]; o[j * W + i] = s / (2 * r + 1); } return o; };
  const ao = blur(blur(Float32Array.from(wall), 2), 1), fu = new Float32Array(n); if (furnished) for (const [p0, p1, q0, q1] of FURN) for (let q = q0; q < q1; q += S) for (let p = p0; p < p1; p += S) fu[id(p, q)] = 1; const fb = blur(blur(fu, 1), 1);
  const G = L.slice(); for (let it = 0; it < 4; it++) { const c = G.slice(); for (let k = 0; k < n; k++) if (wall[k] && !c[k]) { let s = 0, m = 0; for (const o of [k - 1, k + 1, k - W, k + W]) if (c[o] > 0) { s += c[o]; m++; } if (m) G[k] = s / m; } }
  const gb = blur(G, 1), d = new Uint8Array(n * 4); for (let k = 0; k < n; k++) { d[k * 4] = 255 * clamp(1 - ao[k] * .5); d[k * 4 + 1] = 255 * clamp(1 - Math.exp(-gb[k] * 2.1)); d[k * 4 + 2] = 255 * fb[k]; d[k * 4 + 3] = 255; }
  const t = new THREE.DataTexture(d, W, Hh); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

/* ---------- 7. Etapy budowy ---------- */
const STAGES = [
  ['Pusta działka', '740 m² przy ul. Tulipanów. Geodeta wytyczył dom: 5 m od frontu i po 4 m od bocznych granic.'],
  ['Wykopy', 'Zdjęty humus i wykopy pod ławy, dno 1,0 m pod terenem.'],
  ['Ławy fundamentowe', 'Beton C20/25, wysokość 30 cm, zbrojenie 4 × Ø12 ze strzemionami Ø6.'],
  ['Ściany fundamentowe', 'Bloczki betonowe 24 cm, izolacja przeciwwilgociowa i XPS 12 cm.'],
  ['Podkład betonowy', 'Piasek ubity warstwami (min. 30 cm) i 15 cm betonu C15/20.'],
  ['Ściany obwodowe', 'Beton komórkowy 24 cm tylko dookoła. W środku nic nie musi dźwigać dachu.'],
  ['Wieńce i nadproża', 'Wieniec żelbetowy pod murłatę i nadproża nad oknami.'],
  ['Więźba dachowa', 'Prefabrykowane wiązary oparte wyłącznie na ścianach obwodowych.'],
  ['Pokrycie dachu', 'Membrana, kontrłaty, łaty i antracytowa dachówka, drewniana podbitka.'],
  ['Stan surowy zamknięty', 'Okna i drzwi na miejscu, a w środku jedna otwarta przestrzeń ok. 130 m².'],
  ['Stan surowy ze ściankami', 'Ścianki działowe 12 cm stawiane pod gotowym dachem. Nie dźwigają wiązarów.'],
  ['Instalacje', 'Woda, ogrzewanie i prąd, rekuperacja i rury klimatyzacji na poddaszu. Jeden mały komin 34 × 50 cm.'],
  ['Tynki, wylewki, sufity', 'Styropian i 5 cm wylewki, tynk gipsowy, sufit podwieszany na 2,65 m.'],
  ['Elewacja', {m: '18 cm styropianu i jasny tynk z antracytowymi pasami.', p: '18 cm styropianu, płytka klinkierowa i antracytowy tynk.'}],
  ['Wykończenie', 'Malowanie, podłogi, drzwi wewnętrzne i dwie łazienki.'],
  ['Taras, wiata, ogrodzenie', 'Front w antracycie, brama po prawej, śmietnik i skrzynki z lewej.'],
  ['Ogród', 'Trawnik, żywopłot, rabaty, drzewa i warzywnik.'],
  ['Wprowadzka', 'Meble na miejscu, można mieszkać.']
];
const LAST = STAGES.length - 1, RAW = 10;

/* ---------- 8. Scena ---------- */
const $ = i => document.getElementById(i);
const mobile = matchMedia('(pointer:coarse)').matches || innerWidth < 760;
const st = {ideas: new Set([5]), t: LAST, v: 'm', hour: 11, cut: 0, roof: true, mode: 'orbit', tgt: null, night: 0};
let renderer, scene, cam, orbit, sun, hemi, sky, skyMat, pmrem, envRT, lmF, lmR, lmO, dirty = 3, playing = null;
const walk = {x: 11.5, d: 2, y: 1.65, yaw: 0, pitch: 0, go: null, jx: 0, jy: 0, keys: {}};

const skyFS = `varying vec3 d;uniform vec3 s;uniform float e;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<5;i++){r+=a*n(p);p=p*2.03+7.;a*=.5;}return r;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.),day=smoothstep(-.12,.16,e),low=smoothstep(.34,.0,abs(e))*smoothstep(-.2,-.02,e),m=max(dot(v,s),0.);
vec3 z=mix(vec3(.012,.018,.045),vec3(.13,.29,.62),day),hz=mix(vec3(.03,.04,.075),vec3(.66,.78,.92),day);hz=mix(hz,vec3(1.,.55,.28),low*(.25+.75*pow(m,3.)));
vec3 c=mix(hz,z,pow(y,.48));c+=mix(vec3(1.,.93,.8),vec3(1.,.5,.2),low)*(pow(m,900.)*14.+pow(m,40.)*.32+pow(m,6.)*.1)*smoothstep(-.08,.02,e);
if(v.y>.02){vec2 p=v.xz/(v.y+.14)*1.25;float k=smoothstep(.5,.86,fb(p+3.1))*smoothstep(.02,.2,v.y);c=mix(c,mix(vec3(.05,.055,.08),mix(vec3(1.02,1.02,1.03),vec3(1.,.66,.46),low),day),k*.8);}
if(v.y<0.)c=mix(c,vec3(.17,.2,.12)*(.15+.85*day),smoothstep(0.,-.12,v.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

function sunVec(h) {   // 21 czerwca, Stanowice: 51,0°N 17,3°E; oś x działki ma azymut 21°
  const lat = 50.97 * Math.PI / 180, dec = 23.44 * Math.PI / 180, H0 = (h - 12.88) * 15 * Math.PI / 180;
  const E = -Math.cos(dec) * Math.sin(H0), Nn = Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.cos(H0) * Math.sin(lat), U = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H0);
  return new THREE.Vector3(E * .361 + Nn * .9326, U, E * .9326 - Nn * .361);
}
const GI = {day: 11, sun: 7, lampD: 1.35, lampN: 2.5};
function setLight(env = true) {
  const s = sunVec(st.hour), e = s.y, day = sst(-.12, .16, e), low = 1 - sst(0, .4, e);
  skyMat.uniforms.s.value.copy(s); skyMat.uniforms.e.value = e; st.day = day;
  const c = new THREE.Vector3(12.5, 0, -15); sun.position.copy(c).addScaledVector(e > .01 ? s : new THREE.Vector3(.5, .7, .4), 60); sun.target.position.copy(c);
  sun.color.set('#fff4e2').lerp(new THREE.Color('#ff9a52'), low * .85); sun.intensity = e > .01 ? 3.5 * sst(0, .22, e) : .12; if (e <= .01) sun.color.set('#8fa6d8');
  st.night = 1 - sst(.02, .22, e); indoor.uLamp.value = st.night * .62; indoor.uAmb.value.setRGB(1.0, 1.0, .98).lerp(new THREE.Color(1.05, .8, .6), low * .6).multiplyScalar(.03 + 1.05 * sst(-.05, .3, e));
  const w = clamp((st.hour - 10) / 4, 0, 2), si = e > .01 ? sun.intensity / 3.5 : 0; indoor.uSW.value.set(clamp(1 - w), 1 - Math.abs(1 - Math.min(w, 2)), clamp(w - 1)).multiplyScalar(si * GI.sun); indoor.uDay.value.setRGB(1, 1, 1).lerp(new THREE.Color(1.1, .8, .62), low * .6).multiplyScalar(GI.day * (.02 + sst(-.06, .3, e))); indoor.uBk.value.z = mix(GI.lampD, GI.lampN, st.night);
  M.lamp.emissiveIntensity = .15 + st.night * 3.2; 
  if (env) { const old = envRT; scene.background = null; const ss = new THREE.Scene(); ss.add(sky); envRT = pmrem.fromScene(ss, 0, .1, 900); scene.add(sky); scene.environment = envRT.texture; old && old.dispose(); }
  scene.environmentIntensity = mix(1.7, .95, day); scene.fog.color.setRGB(.66, .78, .92).lerp(new THREE.Color(.95, .62, .42), low * .5).multiplyScalar(mix(.05, .9, day)); touch(true);
}
function touch(sh) { dirty = Math.max(dirty, 2); if (sh) renderer.shadowMap.needsUpdate = true; }

function apply() {   // widoczność warstw dla chwili st.t
  const t = st.t; cutCaps();
  for (const L of layers) {
    let f = clamp((t - L.i[0]) / (L.i[1] - L.i[0])); if (L.out) f = Math.min(f, L.mode === 'pop' ? (t < L.out[1] ? 1 : 0) : 1 - clamp((t - L.out[0]) / (L.out[1] - L.out[0])));
    if (L.mode === 'pop' && t < L.i[0]) f = 0; else if (L.mode === 'pop' && f > 0) f = 1; if (L.i[0] < 0 && !L.out) f = 1; if (L.i[0] < 0 && L.out) f = t < L.out[1] ? 1 : 0;
    if ((L.v !== 'all' && L.v !== st.v) || PEEL(L.name) <= st.cut || L.idea && !st.ideas.has(L.idea) || L.bez.some(b => st.ideas.has(b)) || L.sch && L.sch !== st.sch || st.sch === 'po' && /^(meble|salon)/.test(L.name)) f = 0;
    L.g.visible = f > 0; if (!f) continue;
    if (L.mode === 'rise') L.g.scale.y = 1; if (L.mode === 'seq' || L.mode === 'rise') for (const m of L.meshes) { const e = m.userData.ends, k = Math.ceil(f * e.length); m.geometry.setDrawRange(0, f >= 1 ? Infinity : e[k - 1] || 0); }
  }
  pit.g.scale.y = Math.max(.001, sst(.2, 1, t) * (1 - .97 * sst(3, 3.5, t)));
  indoor.uIn.value = st.cut < 1 ? sst(7.6, 8, t) : baked && t > 16.9 ? .8 : 0; indoor.uLM.value = t > 16.4 ? lmF : t > 9.5 ? lmR : lmO; indoor.uTan.value = tanP(st.v); indoor.uLed.value = st.cut < 4.2 ? sst(16.3, 16.8, t) : 0; indoor.uBk.value.x = baked && t < 10.3 && st.cut < 1 ? sst(7.7, 8, t) : 0; indoor.uBk.value.y = baked ? sst(16.5, 17, t) : 0; mirrors();
  ui(); touch(true);
}

/* ---------- 9. Kamera, spacer, kolizje ---------- */
let solids = [], thin = 0;
function makeSolids() { const W = (d, a0, a1, b0, b1) => solids.push(d === 'p' ? [HX + a0, HX + a1, HD + b0, HD + b1, thin] : [HX + b0, HX + b1, HD + a0, HD + a1].concat(thin));
  for (const [d, a0, a1, b0, b1, op] of WALLS) { let a = a0; thin = b1 - b0 < .2 ? 1 : 0; const ext = b1 - b0 > .2 && (b0 < 1 || b1 > 10 && d === 'p' || b0 > 14); const c0 = b0 - (d === 'p' && b1 > 10 ? 0 : ext && b0 < 1 ? .21 : 0), c1 = b1 + (b1 > 10 && d === 'p' || b0 > 14 ? .21 : 0); for (const o of op.filter(o => o.y0 < .01 && o.t !== 'f').sort((x, y) => x.a0 - y.a0)) { W(d, a, o.a0 + .03, c0, c1); a = o.a1 - .03; } W(d, a, a1, c0, c1); } thin = 0; W('p', KOM[0], KOM[1], KOM[2], 4.1); thin = 1; W('p', 3.54, 4.255, 2.545, 3.52); W('p', 3.54, 3.768, 1.1, 1.735); }
function collide(x, d) { const r = .2; if (st.t > 4.6) for (let k = 0; k < 2; k++) for (const [x0, x1, d0, d1, th] of solids) { if (th && st.t < 9.6) continue; const cx = clamp(x, x0, x1), cd = clamp(d, d0, d1), dx = x - cx, dd = d - cd, l = Math.hypot(dx, dd); if (l < r) { if (l < 1e-5) { const m = [x - x0, x1 - x, d - d0, d1 - d], i = m.indexOf(Math.min(...m)); x += i === 0 ? -m[0] - r : i === 1 ? m[1] + r : 0; d += i === 2 ? -m[2] - r : i === 3 ? m[3] + r : 0; } else { x += dx / l * (r - l); d += dd / l * (r - l); } } }
  d = clamp(d, -3.6, 30.5); if (d > -.3 && d < .5) { const g = x > GATE[0] + .2 && x < GATE[1] - .2 || x > WICK[0] + .2 && x < WICK[1] - .2; if (!g && st.t > 14.5) d = walk.d > .1 ? .5 : -.3; } if (d > .3) x = clamp(x, .35, RX(d) - .35); return [x, d]; }
function floorAt(x, d) { const p = x - HX, q = d - HD, pre = st.t < 3.7 ? 0 : st.t < 11.7 ? .14 : .35; if (p > .0 && p < LEN && q > .0 && q < DEP && !(q < .45 && p > 5.1 && p < 8.8)) return pre; if (st.t > 14.2) { if (p > 5.1 && p < 8.8 && q > -1.62 && q <= .45) return q < -1.3 ? .17 : .33; if (p > 1.53 && p < 13.23 && q >= DEP && q < DEP + 3.02) return q > DEP + 2.7 ? .17 : .33; } return 0; }
function camWalk() { cam.position.set(walk.x, walk.y, -walk.d); cam.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ'); }
function goWalk(x, d, yaw = walk.yaw, pitch = 0) { stopPlay(); st.mode = 'walk'; orbit.enabled = false; walk.x = x; walk.d = d; walk.go = null; walk.yaw = yaw; walk.pitch = pitch; walk.y = floorAt(x, d) + 1.62; cam.fov = innerWidth < VH ? 76 : 66; cam.updateProjectionMatrix(); if (st.cut) setCut(0); camWalk(); ui(); touch(); }
function goOrbit(pos, tgt, roof = true) { stopPlay(); st.mode = 'orbit'; orbit.enabled = true; const k = Math.max(1, 1.25 / cam.aspect); cam.fov = 42; cam.updateProjectionMatrix(); orbit.target.set(tgt[0], tgt[1], -tgt[2]); cam.position.set(tgt[0] + (pos[0] - tgt[0]) * k, tgt[1] + (pos[1] - tgt[1]) * k, -(tgt[2] + (pos[2] - tgt[2]) * k)); orbit.update(); if (roof !== null && (st.cut > 0) === roof) setCut(roof ? 0 : 4); ui(); touch(); }
const Rm = (p, q) => [HX + p, HD + q];
// widoki: yaw 0 = patrzę w głąb działki, + = w lewo
const VIEWS = [
  ['Front', () => goOrbit([15.5, 4.2, -12.5], [12.9, 1.7, 6])], ['Z góry', () => goOrbit([25, 23, -11], [12.4, 0, 13])], ['Ogród', () => goOrbit([9.5, 4.2, 28.6], [11.6, 1.3, 15])], ['Rzut 3D bez dachu', () => goOrbit([11.6, 19, 1.5], [11.4, .4, 10.6], false)],
  ['Wejście', () => goWalk(11.6, 1.2, 0, .02)], ['Hall', () => goWalk(...Rm(8.6, 5.0), Math.PI / 2, -.06)], ['Wejście na strych', () => { goWalk(...Rm(6.1, 5.3), -2.05, .1); actSet('strych', 1); }], ['Gospodarcze', () => goWalk(...Rm(6.55, 1.35), .55, -.36)], ['Przejście dla kota', () => goWalk(...Rm(6.9, 5.5), 2.3, -.45)], ['Salon', () => goWalk(...Rm(4.2, 5.75), .62, -.12)], ['Kącik kawowy', () => goWalk(...Rm(3.55, 5.9), -2.93, -.12)], ['Piekarnik', () => goWalk(...Rm(2.1, 2.3), -2.45, -.1)], ['Lodówka i spiżarnia', () => goWalk(...Rm(1.45, 1.8), -1.32, -.06)], ['Wnętrze spiżarni', () => goWalk(...Rm(3.72, 2.42), -2.75, -.16)], ['Kuchnia', () => goWalk(...Rm(3.2, 6.3), 2.8, -.12)], ['Jadalnia', () => goWalk(...Rm(4.1, 9.3), 2.55, -.12)],
  ['Sypialnia', () => goWalk(...Rm(11.95, 6.2), -.78, -.16)], ['Łazienka', () => goWalk(...Rm(8.2, 6.3), .1, -.2)], ['Pati: tufting', () => goWalk(...Rm(12.95, 3.3), 2.1, -.1)], ['Pati: biuro', () => goWalk(...Rm(11.3, 3.2), -2.02, -.14)], ['Prysznic', () => goWalk(...Rm(8.66, 9.0), 2.05, -.14)], ['Filip', () => goWalk(...Rm(6.1, 6.9), .28, -.1)], ['Łazienka 2', () => goWalk(...Rm(10.75, 9.5), 1.15, -.22)],
  ['Śmietnik i skrzynki', () => goWalk(5.4, 3.7, 2.35, -.16)], ['Wiata', () => goOrbit([26, 6.5, -5], [20.2, .8, 8.5])], ['Taras', () => goWalk(18.2, 17.7, 1.2, -.06)], ['Odwiert', () => goWalk(6.75, 20.6, .86, -.42)], ['Koniec działki', () => goWalk(9, 28.6, Math.PI - .15, .02)]
];

const IDEAV = Object.fromEntries([5, 6, 7, 9].map(n => [n, () => goWalk(...Rm(2.3, 6.4), -2.6, -.06)]));

/* ---------- prezentacja: jedno ujęcie przez cały dom ---------- */
// [x, d, wys. oka (0 = z podłogi), cel x, cel d, cel wys., postój s, podpis]
const CAPS = {start: ['Dom Azory, Stanowice', 'Ok. 123 m² parteru na działce 740 m²'], front: ['Front', 'Antracytowe ogrodzenie z bramą przesuwną'], wiat: ['Wiatrołap', '4,9 m², szafa i siedzisko'], tech: ['Pomieszczenie gospodarcze', '6,2 m², pralka, suszarka, ogrzewanie i kuweta'], salon: ['Salon', 'Przeszklenie HS 2,7 m na taras'], jad: ['Jadalnia', 'Stół dla sześciu osób przy stałym przeszkleniu'], kuch: ['Kuchnia', 'Zlew, płyta i lodówka w zasięgu dwóch kroków'], spiz: ['Spiżarnia', '2,5 m², regały w U i blat na sprzęty'], hall: ['Hall', 'Przejścia na pełną wysokość'], p2: ['Filip', '9,3 m², wyciszony man cave z biurkiem'], laz: ['Łazienka', '7 m², prosto od drzwi do wanny, prysznic za ścianką'], p1: ['Pati', '21,7 m², studio tuftingu i biuro'], syp: ['Sypialnia', '13,9 m², garderoba i własna łazienka'], gard: ['Garderoba', '3,5 m² przy sypialni'], laz2: ['Łazienka przy sypialni', '3,6 m², prysznic i okno z mleczną szybą'], taras: ['Taras', 'Wyjście przez drzwi HS z salonu'], ogr: ['Ogród', 'Od domu do tylnej granicy ponad 15 m'], end: ['Dom Azory', 'Stanowice, ul. Tulipanów']};
const h = (p, q, lp, lq, ly = 1.35, w = 0, c) => [HX + p, HD + q, 0, HX + lp, HD + lq, ly + HY, w, c];
const RUNS = [
  {hour: 10.5, n: [[29, -13, 9, 12, 8, 1, 1.2, 'start'], [23, -8.5, 3.4, 12.5, 7, 1.5, 0, 'front'], [19.8, -5, 1.9, 14.5, 5, 1.6, .6], [19.4, -1.2, 1.7, 16, 5, 1.6], [18.4, 1.6, 1.68, 12.2, 5.2, 1.6], [14.6, 2.6, 1.7, 11.6, 5.6, 1.5], [11.75, 2.75, 1.75, 11.5, 6.5, 1.75], [11.5, 4.0, 0, 11.5, 8, 1.7, .8],
    h(7.5, .3, 7.6, 3.2, 1.45), h(7.55, 1.5, 7.7, 3.4, 1.35, 0, 'wiat'), h(7.6, 1.75, 8.95, 2.5, 1.2, 1.0), h(8.05, 2.35, 6.4, 2.4, 1.25, .9), h(7.3, 2.38, 5.8, 2.6, 1.2, 0, 'tech'), h(6.3, 2.35, 5.4, 3.95, 1.1, 1.0), h(6.2, 2.4, 5.9, .9, 1.1, .7), h(6.45, 2.4, 7.8, 2.4, 1.35), h(7.62, 2.35, 7.63, 3.4, 1.4, .5), h(7.63, 3.3, 7.4, 5.2, 1.4, 0, 'hall'), h(7.35, 4.75, 4.8, 5.05, 1.35, .3),
    h(5.4, 5.0, 2.6, 5.6, 1.2), h(4.4, 5.25, 1.4, 8.2, 1.0, 0, 'salon'), h(3.75, 6.35, 1.6, 9.6, 1.05, 1.3), h(3.55, 7.0, 4.7, 8.6, 1.15, .7), h(3.75, 7.9, 1.0, 7.4, .95, .8), h(3.65, 7.4, 2.3, 4.6, 1.1, .8, 'jad'), h(3.72, 5.4, 1.5, 3, 1.15, .3), h(3.3, 4.12, 1.2, 1.7, 1.05, .3, 'kuch'), h(2.95, 3.0, 1.0, 1.0, 1.05), h(2.55, 2.0, .9, .9, 1.05, .9), h(2.3, 1.95, .8, 2.8, 1.25, .5), h(1.75, 2.15, 3.0, .8, 1.15, 1.2), h(2.4, 1.75, 3.6, 2.2, 1.2, 1.1), h(2.8, 2.05, 3.7, 2.2, 1.3), h(3.3, 2.2, 4.6, 2.15, 1.25, 0, 'spiz'), h(4.02, 2.12, 4.5, 3.0, 1.0, .8), h(4.06, 2.1, 4.1, .6, 1.15, 1.0), h(3.8, 2.2, 2.6, 2.15, 1.3), h(2.95, 1.95, 2.9, 3.6, 1.3), h(3.0, 3.2, 3.5, 5.0, 1.3), h(3.2, 4.35, 4.6, 5.0, 1.4), h(4.5, 5.0, 7, 5.05, 1.4, 0, 'hall'),
    h(5.75, 4.95, 6.155, 6.2, 1.35, .9), h(6.155, 5.9, 5.8, 8.4, 1.2, 0, 'p2'), h(6.1, 6.65, 5.3, 9.2, 1.1, 1.6), h(5.95, 6.75, 7.0, 8.2, 1.2, 1.2), h(5.9, 6.7, 5.0, 7.4, 1.3, .6), h(6.15, 6.3, 6.4, 5.2, 1.35), h(6.5, 5.0, 8.3, 5.1, 1.4), h(8.05, 4.62, 8.46, 5.9, 1.3, 1.1, 'laz'), h(8.4, 5.9, 8.2, 8, 1.15), h(8.35, 6.6, 8.2, 9.0, 1.15, 1.0), h(8.55, 7.3, 8.3, 9.4, 1.0), h(8.62, 8.0, 8.2, 9.6, .8, .5), h(8.64, 8.5, 7.5, 8.8, 1.1, .6), h(8.66, 8.92, 7.55, 8.3, 1.2, 1.2), h(8.6, 7.9, 8.2, 6.6, 1.1), h(8.35, 7.15, 7.5, 6.4, 1.2, .8), h(8.4, 6.4, 8.46, 5.2, 1.35), h(8.6, 5.15, 10, 5.2, 1.4, 0, 'hall'),
    h(10.25, 5.2, 10.59, 4.2, 1.35, .9), h(10.59, 4.5, 11.6, 2, 1.2, 0, 'p1'), h(10.62, 3.45, 13.6, 1.7, 1.05, 1.0), h(11.4, 3.1, 14.0, 1.7, 1.05, .9), h(12.6, 2.95, 10.3, 1.7, 1.1, 1.7), h(12.3, 2.95, 9.2, 2.3, 1.2, .5), h(12.0, 2.9, 11.9, 4.3, 1.2, .9), h(10.8, 3.35, 10.6, 5.2, 1.3), h(10.62, 4.4, 10.8, 5.6, 1.35), h(11.2, 5.2, 12.3, 5.4, 1.35), h(12.0, 5.2, 12.03, 6.5, 1.35, .9),
    h(12.03, 5.9, 12.9, 8.2, 1.1, 0, 'syp'), h(12.2, 6.45, 13.8, 8.0, .9, 1.2), h(12.1, 6.55, 12.6, 9.9, 1.2, .7), h(12.2, 6.75, 11.0, 6.91, 1.3, 1.2), h(11.3, 6.91, 9.8, 6.9, 1.2, 0, 'gard'), h(10.45, 6.91, 9.3, 7.0, 1.15, 1.0), h(10.9, 6.91, 12.2, 6.95, 1.3), h(11.9, 6.95, 12.0, 8.6, 1.2), h(11.9, 7.8, 12.0, 9.8, 1.2), h(12.2, 9.1, 11.0, 8.985, 1.3, 1.2), h(11.3, 9.0, 9.8, 9.1, 1.1, 0, 'laz2'), h(10.68, 9.05, 9.3, 9.5, 1.15, .9), h(10.68, 9.0, 9.5, 8.3, 1.2, .8), h(11.0, 8.99, 12.2, 9.1, 1.25), h(12.1, 9.15, 12.4, 10.6, 1.25, .7)]},
  {hour: 17.5, n: [h(3.45, 6.9, 2.5, 10, 1.1, .7), h(3.45, 8.7, 2.3, 10.4, 1.1, .4), h(2.7, 9.2, 2.2, 11, 1.2, 1.0, 'taras'), h(2.26, 9.75, 2.4, 12.5, 1.2), h(2.24, 11.2, 5.5, 12.2, 1.1), [6.3, 18.6, 0, 14, 16.6, 1.3, .6], [7.2, 20.6, 1.7, 13.5, 16.2, 1.6, .3, 'ogr'], [9.6, 23.5, 1.7, 14.5, 24.6, 1, .3], [11.4, 28.2, 1.75, 13, 15.6, 1.8, .8], [6, 28.9, 4.5, 12, 15.4, 1.6]]},
  {hour: 20.85, n: [[17.5, 27.4, 1.9, 11.4, 15.6, 1.7, 1.2, 'end'], [12.4, 27.8, 2.3, 11.6, 15.6, 1.8, 0], [7.4, 28.2, 5.2, 12, 14, 1.4, 1.6]]}
];
let TL = [], TDUR = 0, CH = [];
function makeTour() {   // węzły -> krzywe Hermite'a w czasie; tempo ograniczone krokiem i obrotem głowy
  let t0 = 0; for (const r of RUNS) { const k = []; let t = 0; for (const n of r.n) { const y = n[2] || floorAt(n[0], n[1]) + 1.6, dx = n[3] - n[0], dd = n[4] - n[1], v = {x: n[0], d: n[1], y, a: Math.atan2(-dx, dd), b: Math.atan2(n[5] - y, Math.hypot(dx, dd))}, l = k[k.length - 1];
      if (l) { while (v.a - l.a > Math.PI) v.a -= 2 * Math.PI; while (v.a - l.a < -Math.PI) v.a += 2 * Math.PI; const out = n[0] > HX + LEN + .5 || n[1] < HD - 1 || n[1] > HD + DEP + 1 || y > 2.6; t += Math.max(Math.hypot(v.x - l.x, v.d - l.d, v.y - l.y) / (out ? 2.1 : 1.12), Math.abs(v.a - l.a) / .92, .55); } v.t = t; k.push(v); if (n[7]) CH.push({t: t0 + t, c: n[7]}); if (n[6]) { t += n[6]; k.push({...v, t}); } }
    k.forEach((v, i) => { const a = k[i - 1], c = k[i + 1]; v.m = {}; for (const q of 'xdyab') { if (!a || !c) { v.m[q] = 0; continue; } const s0 = (v[q] - a[q]) / (v.t - a.t), s1 = (c[q] - v[q]) / (c.t - v.t); v.m[q] = s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1); } });   // monotonicznie, bez wybiegania w ściany
    TL.push({k, t0, t1: t0 + t, hour: r.hour}); t0 += t; } TDUR = t0; }
function tourAt(T) { const r = TL.find(r => T < r.t1) || TL[TL.length - 1], t = Math.min(T, r.t1) - r.t0; let i = 0; while (i < r.k.length - 2 && r.k[i + 1].t <= t) i++; const a = r.k[i], b = r.k[i + 1], w = b.t - a.t, u = clamp((t - a.t) / w), u2 = u * u, u3 = u2 * u, o = {}; for (const q of 'xdyab') o[q] = (2 * u3 - 3 * u2 + 1) * a[q] + (u3 - 2 * u2 + u) * w * a.m[q] + (3 * u2 - 2 * u3) * b[q] + (u3 - u2) * w * b.m[q]; o.r = r; o.fade = Math.min(1, (T - r.t0) / .7, (r.t1 - T) / .7); return o; }
let tourRun = null, capK = '';
function tourPose(T) { const o = tourAt(T); if (o.r !== tourRun) { tourRun = o.r; st.hour = o.r.hour; setLight(); } cam.position.set(o.x, o.y, -o.d); cam.rotation.set(o.b, o.a, 0, 'YXZ'); $('fd').style.opacity = 1 - clamp(o.fade); const c = CH.filter(c => c.t <= T + .35).pop(), age = c ? T - c.t : 0, k = c && age < 5.5 ? c.c : ''; if (k !== capK) { capK = k; const e = $('cap'); e.classList.toggle('on', !!k); if (k) { e.children[0].textContent = CAPS[k][0]; e.children[1].textContent = CAPS[k][1]; } } $('pb').style.width = T / TDUR * 100 + '%'; }
let hourWas = 11;
function playTour(from = 0) { stopPlay(); closeAll(); st.t = LAST; setCut(0); orbit.enabled = false; hourWas = st.hour; st.mode = 'tour'; document.body.classList.add('show'); size(); cam.fov = cam.aspect < 1 ? 80 : 62; cam.updateProjectionMatrix(); tourRun = null; capK = '-'; for (const k in ACTS) { ACTS[k].man = null; ACTS[k].on = null; } playing = {k: 'tour', s: from}; ui(); }
const tourJump = d => { if (playing?.k !== 'tour') return; const T = playing.s, i = CH.findIndex(c => c.t > T + .4), n = d > 0 ? (i < 0 ? CH.length - 1 : i) : Math.max(0, (i < 0 ? CH.length : i) - (T - CH[Math.max(0, (i < 0 ? CH.length : i) - 1)].t > 2.5 ? 1 : 2)); playing.s = Math.max(0, CH[n].t); touch(); };
function playBuild() { stopPlay(); if (st.cut) setCut(0); if (st.t >= LAST - .01) st.t = 0; if (st.t < .05 || st.mode !== 'orbit') goOrbit([-3, 14, -9], [12, .5, 11.5]); playing = {k: 'build', s: st.t}; ui(); }
function stopPlay() { if (!playing) return; const k = playing.k; playing = null; if (k === 'tour') { document.body.classList.remove('show'); $('cap').classList.remove('on'); $('fd').style.opacity = 0; st.hour = hourWas; setLight(); size(); orbit.target.set(12, 1, -12); st.mode = 'orbit'; orbit.enabled = true; cam.fov = 42; cam.updateProjectionMatrix(); playing = null; VIEWS[0][1](); } ui(); }

let last = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; step(dt);
  if (dirty > 0) { dirty--; renderer.render(scene, cam); dims(); }
}
function initActs() {   // brama, wejście i drzwi wewnętrzne: same się otwierają, gdy podchodzisz, i dają się stuknąć
  act('brama', 'Brama otwarta', 'Brama zamknięta', layerBy('brama'), (k, L) => { L.g.position.x = -4.15 * k; }, {rate: .42, auto: (cx, cd) => Math.hypot(cx - 19.6, cd) < 5});
  act('wejscie', 'Drzwi wejściowe otwarte', 'Drzwi wejściowe zamknięte', layerBy('drzwiZew'), (k, L) => { L.g.rotation.y = 1.5 * k; }, {auto: (cx, cd) => Math.hypot(cx - 11.5, cd - 5.7) < 2.4});
  DOORS.forEach((D, i) => { const key = D.hs ? 'hs' : 'drzwi' + i, a = act(key, D.hs ? 'Drzwi na taras otwarte' : 'Drzwi otwarte', D.hs ? 'Drzwi na taras zamknięte' : 'Drzwi zamknięte', D.L, k => { D.s = k; if (D.fold) D.fold(k); else if (D.slide) D.L.g.position.z = k * D.slide; else if (D.slideX) D.L.g.position.x = k * D.slideX; else D.L.g.rotation.y = k * D.k * 1.54; }, {rate: 1.05, auto: (cx, cd) => { const l = Math.hypot(cx - HX - D.c[0], cd - HD - D.c[1]); return l < 1.42 && (a.on || facing(D, cx, cd)) || a.on && l < 1.75; }}); if (D.L2) D.L2.act = key; });
}
function stepDoors(dt) {
  const cx = cam.position.x, cd = -cam.position.z, near = st.mode !== 'orbit' && st.t > 9;
  for (const key in ACTS) { const a = ACTS[key], au = a.auto ? near && a.auto(cx, cd) : null; if (a.auto && a.man === 0 && !au) a.man = null;   // zamknięte ręcznie: znów automatyczne po odejściu
    a.on = a.man ?? (a.auto ? au : null); const e = a.on === null ? a.def : a.on ? 1 : 0; if (Math.abs(e - a.s) > .0015) { a.s += clamp(e - a.s, -dt * a.rate, dt * a.rate); const k = a.auto || a.key === 'strych' || a.key.startsWith('okno') ? a.s * a.s * (3 - 2 * a.s) : a.s; a.set.forEach(f => f(k)); touch(true); } }
}
function actSet(key, v) { ACTS[key].man = v; touch(); }
let toastT = 0; function toast(t, ms = 1700) { const e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), ms); }
const actRay = new THREE.Raycaster(), seen = m => m.parent.visible, cutOk = h => { const p = h.point.x - HX, q = -h.point.z - HD; return !(h.point.y > indoor.uCut.value + .002 && p > -1 && p < 15.8 && q > -1 && q < 11.4); };
function hitAct(px, py, full) { actRay.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / VH * 2), cam); actRay.far = Infinity; const A = []; for (const L of layers) if (L.act && L.g.visible) A.push(...L.meshes); const h = actRay.intersectObjects(A, false).find(cutOk); if (!h) return null; const key = layers.find(L => L.meshes.includes(h.object)).act; if (!full) return key;
  actRay.far = h.distance - .02; const O = []; for (const L of layers) if (!L.act && L.g.visible && L.name !== 'zdzbla') for (const m of L.meshes) if (!/^(glass|leaf|thuja|hydr|lav|blade|bloom|meshF)/.test(m.material.name)) O.push(m); return actRay.intersectObjects(O, false).some(cutOk) ? null : key; }
function tapAct(px, py) { let key = hitAct(px, py, true); if (!key && mobile && st.mode === 'orbit') for (const [x, y] of [[0, -9], [0, 9], [-9, 0], [9, 0]]) if (key = hitAct(px + x, py + y, true)) break; if (!key) return false; const a = ACTS[key], now = a.man ?? (a.on === null ? a.def > .5 : a.on), v = now ? 0 : 1; a.man = v; toast(v ? a.open : a.closed); touch(); return true; }
let expo = 1.0;
function step(dt) {
  if (playing?.k === 'tour') { if (!playing.p) playing.s += dt; if (playing.s >= TDUR) return stopPlay(); tourPose(playing.s); touch(); }
  if (playing?.k === 'build') { st.t = Math.min(LAST, st.t + dt * .36); if (st.mode === 'orbit') { const p = cam.position.clone().sub(orbit.target); p.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * .07); cam.position.copy(orbit.target).add(p); cam.lookAt(orbit.target); } apply(); if (st.t >= LAST) stopPlay(); }
  if (st.mode === 'orbit' && !playing) { if (orbit.update()) touch(); }
  if (st.mode === 'walk') { const k = walk.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0) - walk.jy, s = (k.d ? 1 : 0) - (k.a ? 1 : 0) + walk.jx, r = (k.arrowleft ? 1 : 0) - (k.arrowright ? 1 : 0); if (r) { walk.yaw += r * dt * 1.7; touch(); }
    let vx = 0, vd = 0; const sp = k.shift ? 4.2 : 2.1; if (f || s) { walk.go = null; vx = (-Math.sin(walk.yaw) * f + Math.cos(walk.yaw) * s) * sp; vd = (Math.cos(walk.yaw) * f + Math.sin(walk.yaw) * s) * sp; } else if (walk.go) { const dx = walk.go[0] - walk.x, dd = walk.go[1] - walk.d, l = Math.hypot(dx, dd); if (l < .08) walk.go = null; else { const v = Math.min(3, l * 3 + .4); vx = dx / l * v; vd = dd / l * v; } }
    if (vx || vd) { const [x, d] = collide(walk.x + vx * dt, walk.d + vd * dt); if (walk.go && Math.hypot(x - walk.x, d - walk.d) < dt * .15) walk.go = null; walk.x = x; walk.d = d; touch(); mapDot(); }
    const y = floorAt(walk.x, walk.d) + 1.62; if (Math.abs(y - walk.y) > .002) { walk.y += (y - walk.y) * Math.min(1, dt * 9); touch(); } camWalk(); }
  stepDoors(dt);
  expoStep(dt);
}
function expoStep(dt) { const cx = cam.position.x, cd = -cam.position.z, inn = cx > HX + .3 && cx < HX + 14.4 && cd > HD + .3 && cd < HD + 10.1 && cam.position.y < 3, ex = inn && st.roof && st.t > 7.8 ? mix(1.75, 1.35, st.night) : mix(1.0, 1.5, st.night); if (Math.abs(ex - expo) > .005) { expo += (ex - expo) * Math.min(1, dt * 3); renderer.toneMappingExposure = expo; touch(); } }
const facing = (D, x, d) => { const f = cam.getWorldDirection(_v), l = Math.hypot(x - HX - D.c[0], d - HD - D.c[1]); return l < .75 || (f.x * (HX + D.c[0] - x) - f.z * (HD + D.c[1] - d)) / (l * Math.hypot(f.x, f.z) + .001) > .72; };
let baked = false, mirT = -1;
async function loadBake() { try { const j = await (await fetch('swiatlo.json')).json(), s = atob(j[1].d), B = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) B[i] = s.charCodeAt(i); let o = 0, ok = 0; const list = j[0].m; for (const [name, n] of list) { const m = scene.getObjectByName(name), g = m?.geometry; if (g && g.attributes.position.count === n) { const a = new Uint8Array(n * 4), b = new Uint8Array(n * 4), c = new Uint8Array(n * 4), F = bakeSet(name.slice(0, name.lastIndexOf('_'))) === 'F' ? 255 : 0; for (let i = 0; i < n; i++) { const k = o + i * 9; for (let q = 0; q < 3; q++) { a[i * 4 + q] = B[k + q]; b[i * 4 + q] = B[k + 3 + q]; c[i * 4 + q] = B[k + 6 + q]; } b[i * 4 + 3] = F; } g.setAttribute('aB0', new THREE.BufferAttribute(a, 4, true)); g.setAttribute('aB1', new THREE.BufferAttribute(b, 4, true)); g.setAttribute('aB2', new THREE.BufferAttribute(c, 4, true)); ok++; } o += n * 9; } indoor.uMx.value.fromArray(j[0].max); baked = ok > 0; st.bk = ok + '/' + list.length; mirT = -1; apply(); } catch (e) { console.warn('bez mapy światła', e.message); } }
const MIR = [['mir1', 7.43, 1.55, 6.92, 1, 0], ['mir2', 9.3, 1.55, 9.5, 1, 0], ['mir3', 7.05, 1.3, 1.3, 1, 0], ['mir4', 5.6, 1.5, 4.4, 0, 1], ['mir5', 11.25, 1.35, 7.95, 1, 0]];
function mirrors() { if (st.t < 13.4 || !st.roof || mobile && !baked) return; const key = Math.round(st.hour * 2) + (baked ? 100 : 0) + (st.t > 16.5 ? 500 : 0); if (key === mirT) return; mirT = key; for (const [n, p, y, q] of MIR) { const m = M[n]; m.cube ||= new THREE.WebGLCubeRenderTarget(mobile ? 256 : 512, {type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter}); const c = new THREE.CubeCamera(.12, 60, m.cube); c.position.set(HX + p, HY + y, -(HD + q)); scene.add(c); m.visible = false; c.update(renderer, scene); m.visible = true; scene.remove(c); if (!m.envMap) { m.envMap = m.cube.texture; m.needsUpdate = true; } } }
const layerBy = n => layers.find(l => l.name === n);

/* ---------- 10. Sterowanie i interfejs ---------- */
let uiS = '';
function ui() { const i = Math.min(LAST, Math.ceil(st.t - .02)), s = STAGES[i], f = typeof s[1] === 'string' ? s[1] : s[1][st.v]; const key = [i, st.v, st.mode, st.roof, playing?.k].join(); $('tl').value = st.t; $('tl').style.setProperty('--k', st.t / LAST * 100 + '%'); if (key === uiS) return; uiS = key;
  $('sn').textContent = s[0]; $('sf').textContent = f; $('tl').setAttribute('aria-valuetext', s[0]); const on = (b, v) => b.setAttribute('aria-pressed', v); on($('raw'), st.t === RAW); on($('fur'), st.t === LAST); on($('vm'), st.v === 'm'); on($('vp'), st.v === 'p');
  $('play').textContent = playing?.k === 'build' ? 'Pauza' : 'Pokaż budowę'; on($('play'), playing?.k === 'build');  $('joy').hidden = st.mode !== 'walk'; mapDot(); }
/* zdejmowanie warstw od góry i przekrój poziomy */
const cutH = () => st.cut <= 4 ? 99 : Math.max(.1, 2.65 - (st.cut - 4) * .64);
let caps = null, capKey = '';
function setCut(c) { if (c !== 3) st.vent = false; if (c < 4) schSet(null); st.cut = c; st.roof = c < 1; $('ct').value = c; $('ct').style.setProperty('--k', c / 8 * 100 + '%'); $('cn').textContent = c < 1 ? 'Cały dom' : c < 2 ? 'Bez dachówki' : c < 3 ? 'Bez łat i membrany' : c < 4 ? 'Bez wiązarów' : c <= 4 ? 'Bez sufitu i ocieplenia' : `Przekrój ${cutH().toFixed(2).replace('.', ',')} m nad podłogą`; apply(); }
function cutCaps() {   // wypełnienie przeciętych ścian: bloczek, styropian, komin
  const H0 = cutH(), on = H0 < 90 && st.t >= 5; indoor.uCut.value = on ? HY + H0 : 99; const key = [on, H0, st.t > 9.5, st.t > 12.4].join(); if (key === capKey) return; capKey = key; if (caps) { House.remove(caps); caps.children.forEach(m => m.geometry.dispose()); caps = null; } for (let i = 1; i < 6; i++) M['mir' + i].visible = H0 > 2; if (!on) return;
  caps = new THREE.Group(); const mk = (list, col, y) => { const p = []; for (const [a, b, c, d] of list) p.push(a, y, -c, b, y, -c, b, y, -d, a, y, -c, b, y, -d, a, y, -d); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); caps.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({color: col, side: 2}))); }, seg = (a0, a1, op) => { let s = [[a0, a1]]; for (const o of op) if (H0 > o.y0 && H0 < o.y1) s = s.flatMap(([a, b]) => b <= o.a0 || a >= o.a1 ? [[a, b]] : [[a, o.a0], [o.a1, b]].filter(q => q[1] - q[0] > .005)); return s; };
  const core = [], thinW = [], eps = []; for (const [d, a0, a1, b0, b1, op] of WALLS) { const t = b1 - b0 < .2; if (t && st.t < 9.5) continue; for (const [a, b] of seg(a0, a1, op)) (t ? thinW : core).push(d === 'p' ? [a, b, b0, b1] : [b0, b1, a, b]); }
  if (st.t > 12.4) for (const [d, a0, a1, f, s, op] of BANDS) { const e = d === 'q' ? .21 : 0, lo = Math.min(f, f + s * .21), hi = Math.max(f, f + s * .21); for (const [a, b] of seg(a0 + e, a1 - e, op)) eps.push(d === 'p' ? [a, b, lo, hi] : [lo, hi, a, b]); }
  if (st.t > 12.4) eps.push([4.95, 5.1, .21, .66], [8.8, 9.01, .21, .66]); mk(core, '#343a40', H0); mk(thinW, '#5a6168', H0); mk(eps, '#e9c46a', H0 - .001); if (st.t > 5.9) mk([KOM], '#a4533c', H0 + .002); House.add(caps);
}
function setT(t) { st.t = t; if (t < 13) schSet(null); apply(); }
function schSet(k) { st.sch = k; $('sl').hidden = !k; document.body.classList.toggle('sch', !!k); size(); document.querySelectorAll('[data-sch]').forEach(b => b.setAttribute('aria-pressed', b.dataset.sch === k)); if (!k) return; const S = SCH[k], sw = S.leg.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join(''); $('slL').innerHTML = sw; $('slT').textContent = S.t; $('schI').innerHTML = `<h3 style="margin-top:18px">${S.t}</h3><p>${S.note()}</p><table>${S.rows().map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>').join('')}</table>`; }
function schShow(k) { schBuild(k); if (st.t < 17) st.t = LAST; st.sch = null; schSet(k); innerWidth < 760 ? goOrbit([9.9, 14.2, 10.2], [10.9, .3, 10.2], null) : goOrbit([11.4, 22, 7.2], [11.4, .3, 9.2], null); setCut(6.4); schSet(k); apply(); if (innerWidth < 760) closeAll(); }
function mapDot() { const m = $('dot'); if (!m) return; if (st.mode !== 'walk') { m.setAttribute('visibility', 'hidden'); return; } m.setAttribute('visibility', 'visible'); m.setAttribute('transform', `translate(${walk.x} ${31 - walk.d}) rotate(${-walk.yaw * 57.3})`); }
function drawMap() { const Y = d => 31 - d, R = (x0, x1, d0, d1, c) => `<rect x="${x0}" y="${Y(d1)}" width="${x1 - x0}" height="${d1 - d0}" class="${c}"/>`; let h = `<rect x="-2" y="-1.6" width="29.6" height="38" class="g0"/><rect x="-2" y="34.6" width="29.6" height="1.8" class="rd"/><polygon points="${PLOT.map(p => p[0] + ',' + Y(p[1])).join(' ')}" class="pl"/>`;
  HARD.forEach(a => h += R(a[1], a[2], a[3], a[4], 'hd')); h += R(5.53, 17.23, 15.41, 18.4, 'tr') + R(9.1, 12.8, 3.4, 5.4, 'tr') + R(19.05, 22.5, 5.2, 13.3, 'wt') + R(.35, 3.65, 0, .95, 'wt') + R(3.74, 5.8, 0, .36, 'hw') + R(4, 18.76, 5, 15.41, 'hw'); ROOMS.forEach(r => r[3].forEach(a => h += R(4 + a[0], 4 + a[1], 5 + a[2], 5 + a[3], 'rm')));
  const nm = {'1.3': ['Salon', 2.6, 7.6], '1.8': ['Filip', 6.1, 7.9], '1.9': ['Łaz.', 8.2, 7.6], '1.10': ['Łaz. 2', 10.1, 8.9], '1.11': ['Gard.', 10.1, 6.8], '1.6': ['Pati', 11.8, 2.5], '1.5': ['Sypialnia', 12.7, 8.2], '1.2': ['Hall', 7, 5.05], '1.12': ['Techn.', 5.85, 2.5], '1.1': ['Wejście', 7.95, 2.1]}; for (const k in nm) h += `<text class="rt" x="${4 + nm[k][1]}" y="${Y(5 + nm[k][2])}">${nm[k][0]}</text>`;
  const dim = (x0, d0, x1, d1, t, ox, oy, c = '') => `<path d="M${x0} ${Y(d0)}L${x1} ${Y(d1)}" class="dm"/><text class="dt ${c}" x="${(x0 + x1) / 2 + ox}" y="${Y((d0 + d1) / 2) + oy}">${t}</text>`;
  h += dim(0, 12.8, 4, 12.8, '4 m', 0, -.35) + dim(18.76, 12.8, 23.6, 12.8, 'ok. 4–5 m', 0, -.35) + dim(14.9, 0, 14.9, 5, '5 m', 1, .2) + dim(9, 18.5, 9, 31, '12,6 m', 1.6, .2); h += `<text class="dt" x="8.5" y="32.1">22,3 m · ul. Tulipanów</text><text class="dt" x="12.7" y="-.4">25,5 m</text><text class="dt" transform="translate(-.6 16) rotate(-90)">31,0 m</text><text class="dt" transform="translate(25.2 14) rotate(-84)">31,1 m</text><path d="M17.55 31H21.75" class="gt"/><text class="dt" x="19.7" y="33.2">brama</text><g transform="translate(24.4 28) rotate(69)"><path d="M0 -1.5L.6 .8L0 .4L-.6 .8Z" class="nn"/></g><text class="dt" x="25.9" y="27">N</text><text class="dt" x="20.8" y="${Y(8.8)}">wiata</text><text class="dt" x="2.6" y="${Y(1.5)}">śmietnik</text><g id="mea"></g><g id="dot" visibility="hidden"><path d="M0 0L-1.5 -2.4H1.5Z" class="cone"/><circle r=".5"/></g>`; $('map').innerHTML = h; }
function controls() {
  const c = renderer.domElement; let drag = null, moved = 0;
  c.addEventListener('pointerdown', e => { if (playing?.k === 'build' && st.mode === 'orbit') stopPlay(); if (st.mode === 'tour') return tourPause(); if (st.mode !== 'walk') return; drag = [e.pointerId, e.clientX, e.clientY]; moved = 0; try { c.setPointerCapture(e.pointerId); } catch {} });
  c.addEventListener('pointermove', e => { if (!drag || drag[0] !== e.pointerId) return; const dx = e.clientX - drag[1], dy = e.clientY - drag[2]; moved += Math.abs(dx) + Math.abs(dy); drag[1] = e.clientX; drag[2] = e.clientY; const k = cam.fov / 57.3 / VH * 1.15; walk.yaw += dx * k; walk.pitch = clamp(walk.pitch + dy * k, -1.3, 1.3); mapDot(); touch(); });
  const up = e => { if (drag && e.type === 'pointerup' && moved < 9 && !MEAS.on && !tapAct(e.clientX, e.clientY)) { const r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / VH * 2), cam); const y0 = walk.y - 1.62, o = r.ray.origin, v = r.ray.direction; if (v.y < -.03) { const s = Math.min((y0 - o.y) / v.y, 7); walk.go = [o.x + v.x * s, -(o.z + v.z * s)]; } } drag = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  let od = null; c.addEventListener('pointerdown', e => { od = e.isPrimary ? [e.clientX, e.clientY, performance.now()] : null; }); c.addEventListener('pointerup', e => { if (od && st.mode === 'orbit' && !playing && !MEAS.on && Math.hypot(e.clientX - od[0], e.clientY - od[1]) < 7 && performance.now() - od[2] < 450) tapAct(e.clientX, e.clientY); od = null; });
  if (!mobile) { let hv = 0; c.addEventListener('pointermove', e => { if (e.buttons || MEAS.on || st.mode === 'tour' || performance.now() - hv < 90) return; hv = performance.now(); c.style.cursor = hitAct(e.clientX, e.clientY, false) ? 'pointer' : ''; }); }
  c.addEventListener('wheel', e => { if (st.mode === 'walk') { cam.fov = clamp(cam.fov + e.deltaY * .02, 40, 90); cam.updateProjectionMatrix(); touch(); } }, {passive: true});
  addEventListener('keydown', e => { if (e.target.matches('input')) return; const k = e.key.toLowerCase(); if ('wasd'.includes(k) || k.startsWith('arrow') || k === 'shift') { if (st.mode === 'tour') { if (k === 'arrowright') tourJump(1); if (k === 'arrowleft') tourJump(-1); return; } walk.keys[k] = 1; if (st.mode === 'walk') e.preventDefault(); } if (k === ' ' && st.mode === 'tour') { e.preventDefault(); tourPause(); } if (k === 'escape') { closeAll(); if (st.mode === 'tour') stopPlay(); } }); addEventListener('keyup', e => delete walk.keys[e.key.toLowerCase()]); addEventListener('blur', () => walk.keys = {});
  const j = $('joy'), kn = $('kn'); let jp = null; const jm = e => { const r = j.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } walk.jx = x; walk.jy = y; kn.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  j.addEventListener('pointerdown', e => { jp = e.pointerId; j.setPointerCapture(jp); jm(e); }); j.addEventListener('pointermove', e => jp === e.pointerId && jm(e)); const ju = () => { jp = null; walk.jx = walk.jy = 0; kn.style.transform = ''; }; j.addEventListener('pointerup', ju); j.addEventListener('pointercancel', ju);
  $('ct').addEventListener('input', e => { let c = +e.target.value; if (c < 4) c = Math.round(c); if (st.mode !== 'orbit') goOrbit([11.4, 21, 4.5], [11.4, .3, 10.2], null); setCut(c); }); $('ctop').onclick = () => { goOrbit([11.4, 25, 10.1], [11.4, .3, 10.2], null); if (st.cut < 4) setCut(4); }; $('cpers').onclick = () => goOrbit([19.5, 14.5, -5.5], [11.4, .3, 9.8], null); document.querySelectorAll('[data-sch]').forEach(b => b.onclick = () => schShow(b.dataset.sch)); $('slX').onclick = () => $('creset').onclick(); $('slI').onclick = () => { $('pInst').hidden ? document.querySelector('[data-o=pInst]').onclick() : closeAll(); }; $('cvent').onclick = () => { st.t = Math.max(st.t, 11); st.vent = true; setCut(3); goOrbit(innerWidth < 760 ? [11.4, 27, 6.5] : [11.4, 21, 3.5], [11.4, 2.5, 10.2], null); if (innerWidth < 760) closeAll(); }; $('creset').onclick = () => { setCut(0); VIEWS[0][1](); };
  $('tl').addEventListener('input', e => { stopPlay(); setT(+e.target.value); }); $('tl').addEventListener('change', e => { const r = Math.round(st.t); if (Math.abs(st.t - r) < .12) setT(r); });
  $('raw').onclick = () => { stopPlay(); setT(RAW); }; $('fur').onclick = () => { stopPlay(); setT(LAST); }; $('play').onclick = () => playing?.k === 'build' ? stopPlay() : playBuild(); $('tour').onclick = () => playTour(); $('tx').onclick = stopPlay; $('tp').onclick = tourPause; $('tn').onclick = () => tourJump(1); $('tb').onclick = () => tourJump(-1); $('tf').onclick = () => { const e = document.documentElement; document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen?.().catch(() => {}); }; $('tf').hidden = !document.documentElement.requestFullscreen;
  measBind(); document.querySelectorAll('[data-idea]').forEach(b => b.onclick = () => { const n = +b.dataset.idea, on = !st.ideas.has(n); on ? st.ideas.add(n) : st.ideas.delete(n); if (on) [5, 6, 7, 9].forEach(m => m !== n && st.ideas.delete(m)); ideaUI(); if (on) { stopPlay(); st.t = LAST; IDEAV[n](); closeAll(); } apply(); });
  ideaUI();
  $('dimB').onclick = () => { dimS.on = !dimS.on; $('dimB').setAttribute('aria-pressed', dimS.on); touch(); };
  $('vm').onclick = () => { st.v = 'm'; apply(); }; $('vp').onclick = () => { st.v = 'p'; apply(); };
  $('hr').addEventListener('input', e => { st.hour = +e.target.value; $('ht').textContent = `${st.hour | 0}:${String(Math.round(st.hour % 1 * 60)).padStart(2, '0')}`; setLight(!mobile); }); $('hr').addEventListener('change', () => setLight(true));
  VIEWS.forEach(([n, f]) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { f(); closeAll(); }; $('views').append(b); });
  const open = id => { const was = $(id).hidden; closeAll(); if (id === 'pCut' && was && !st.cut) { goOrbit([19.5, 14.5, -5.5], [11.4, .3, 9.8], null); } $(id).hidden = !was; document.querySelector(`[data-o=${id}]`).setAttribute('aria-pressed', was); }; document.querySelectorAll('[data-o]').forEach(b => b.onclick = () => open(b.dataset.o)); document.querySelectorAll('[data-x]').forEach(b => b.onclick = closeAll);
  $('map').addEventListener('click', e => { const s = $('map'), p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(s.getScreenCTM().inverse()), x = q.x, d = 31 - q.y; if (MEAS.on) return measMapTap(x, d); if (!inPlot(x, d)) return; const r = collide(x, d); goWalk(r[0], r[1]); if (innerWidth < 760) closeAll(); });
  addEventListener('resize', size); new ResizeObserver(() => size()).observe($('bar')); const zm = z => { $('map').setAttribute('viewBox', z ? '2.4 13.6 18 16' : '-2 -1.6 29.6 38'); $('map').classList.toggle('z', z); $('mz').setAttribute('aria-pressed', z); $('mp').setAttribute('aria-pressed', !z); measMap(); }; $('mz').onclick = () => zm(true); $('mp').onclick = () => zm(false); zm(true);
}
function ideaUI() { document.querySelectorAll('[data-idea]').forEach(b => { const on = st.ideas.has(+b.dataset.idea); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Schowaj w modelu' : 'Pokaż w modelu'; }); }
function tourPause() { if (playing?.k !== 'tour') return; playing.p = !playing.p; $('tp').textContent = playing.p ? 'Dalej' : 'Pauza'; }
function closeAll() { document.querySelectorAll('.pn').forEach(p => p.hidden = true); document.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-pressed', false)); }
let VH = innerHeight;
function size() { VH = innerWidth < 860 && st.mode !== 'tour' ? Math.max(260, innerHeight - $('bar').offsetHeight) : innerHeight; renderer.setSize(innerWidth, VH); cam.aspect = innerWidth / VH; cam.updateProjectionMatrix(); touch(); }
const tick = m => new Promise(r => { $('lm').textContent = m; requestAnimationFrame(() => setTimeout(r, 0)); });

async function boot() {
  try { renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__test}); } catch (e) { $('lm').textContent = 'Ta przeglądarka nie uruchamia grafiki 3D. Otwórz stronę w Chrome lub Safari; rendery działają bez niej.'; return; }
  maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy()); renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.6 : 2)); renderer.toneMapping = THREE.CustomToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false; $('gl').append(renderer.domElement);
  scene = new THREE.Scene(); scene.fog = new THREE.Fog('#b9cbe0', 45, 190); cam = new THREE.PerspectiveCamera(42, 1, .05, 900); sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; const q = mobile ? 2048 : 4096; sun.shadow.mapSize.set(q, q); Object.assign(sun.shadow.camera, {left: -24, right: 24, top: 24, bottom: -24, near: 10, far: 120}); sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; scene.add(sun, sun.target);
  skyMat = new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {s: {value: new THREE.Vector3()}, e: {value: 1}}, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: skyFS}); sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 20), skyMat); sky.frustumCulled = false; pmrem = new THREE.PMREMGenerator(renderer);
  orbit = new OrbitControls(cam, renderer.domElement); Object.assign(orbit, {enableDamping: true, dampingFactor: .09, maxPolarAngle: 1.54, minDistance: 3, maxDistance: 70, zoomSpeed: 1.1}); orbit.addEventListener('change', () => touch());
  await tick('Mieszam zaprawę…'); makeTextures(); makeMaterials();
  await tick('Muruję ściany…'); buildShell(); buildOpenings(); buildInterior();
  await tick('Układam dachówkę…'); buildRoof('m'); buildRoof('p');
  await tick('Wnoszę meble…'); buildFurniture();
  await tick('Sadzę ogród…'); buildSite(); buildGarden(); finalize(); scene.add(root); makeSolids();
  await tick('Wpuszczam światło…'); lmF = lightMap(true); lmR = lightMap(false); lmO = lightMap(false, true);
  initActs(); makeTour();
  drawMap(); controls(); size(); setLight(); apply(); VIEWS[0][1](); if (window.__test !== 2) await loadBake(); $('ld').remove(); setTimeout(() => st.mode !== 'tour' && toast('Stuknij bramę, drzwi, okno, żaluzję albo zasłonę', 6500), 1200); document.body.classList.add('ok');
  if (window.__test) window.dom = {THREE, st, scene, cam, renderer, layers, M, setT, setLight, setCut, stepDoors, ACTS, actSet, tapAct, goWalk, goOrbit, apply, step, VIEWS, walk, House, T, TL, CH, tourAt, tourPose, playTour, GI, IDEAV, MEAS, measPick, measAdd, measSet, get TDUR() { return TDUR; }, DOORS, LAMPS, floorAt, sunVec, collide, solids, Rm, render: () => { if (playing) { expo = 0; } else for (let i = 0; i < 40; i++) step(.1); if (playing) for (let i = 0; i < 12; i++) expoStep(.2); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam); dims(); }, dimS}; else requestAnimationFrame(frame);
}
boot();
