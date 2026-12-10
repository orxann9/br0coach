// Builds prototype/data/body3d.bin(.gz) from BodyParts3D (© DBCLS, CC BY 4.0).
// node build.js <download dir>   (dir has isa/isa_BP3D_4.0_obj_99/*.obj and scan.json from scan.js)
// Muscles BodyParts3D lacks (latissimus dorsi, rectus abdominis, upper and lower trapezius) are generated as sheets
// conforming to the skin and the muscles under them.
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { readObj } = require('./objio'), { simplify } = require('./simplify');
const D = process.argv[2], OBJ = path.join(D, 'isa', 'isa_BP3D_4.0_obj_99'), OUT = path.join(__dirname, '..', '..', 'prototype', 'data');
const scan = JSON.parse(fs.readFileSync(path.join(D, 'scan.json'), 'utf8'));
const BUDGET = { m: 185000, b: 46000 };

/* ---------- which muscles, and what they count as in the app ---------- */
const DROP = /intercostal|diaphragm|pharyn|palat|glossus|arytenoid|cricothyroid|vocalis|^(superior|inferior|medial|lateral) rectus$|^(superior|inferior) oblique$|levator palpebrae|uvular|sphincter|coccygeus|pubococcygeus|puborectalis|perineal|intertransversarius|rotator$|interspinalis|tensor veli|levator veli|longus capitis|rectus capitis|obliquus capitis|transversus thoracis|subclavius|gemellus|obturator|quadratus femoris|piriformis|tibialis posterior|hyoid$|digastric|platysma|serratus posterior|lumbrical|interosseous|abductor hallucis|flexor digitorum brevis|extensor digitorum brevis|extensor hallucis brevis|flexor accessorius|digiti minimi of .*foot|adductor hallucis|flexor hallucis brevis|abductor pollicis brevis|opponens|flexor pollicis brevis|adductor pollicis|digiti minimi of .*hand|^spinalis$|^thoracic rotator$|stylohyoid|mylohyoid|geniohyoid|aryepiglotticus|longus colli/;
const FID = [
  [/clavicular part of pectoralis major/, 'chest_up'], [/sternocostal part of pectoralis major|pectoralis minor/, 'chest'], [/abdominal part of pectoralis major/, 'chest_low'], [/serratus anterior/, 'serratus'],
  [/clavicular part of deltoid/, 'delt_front'], [/acromial part of deltoid/, 'delt_side'], [/spinal part of deltoid/, 'delt_rear'],
  [/supraspinatus|infraspinatus|teres minor|subscapularis/, 'rotator'], [/biceps brachii/, 'biceps'], [/^brachialis/, 'brachialis'], [/long head of triceps brachii/, 'triceps_long'], [/lateral head of triceps brachii/, 'triceps_lat'], [/medial head of triceps brachii|anconeus/, 'triceps_med'],
  [/brachioradialis/, 'brachiorad'], [/flexor carpi|palmaris|flexor digitorum (superficialis|profundus)|flexor pollicis longus|pronator/, 'forearm_flex'],
  [/extensor carpi|extensor digitorum$|extensor digiti minimi$|extensor indicis|extensor pollicis|abductor pollicis longus|supinator/, 'forearm_ext'],
  [/rectus abdominis/, 'abs_up'], [/external oblique/, 'obliques'], [/descending part of trapezius|levator scapulae/, 'traps_up'], [/transverse part of trapezius|rhomboid/, 'traps_mid'], [/ascending part of trapezius/, 'traps_low'],
  [/latissimus|teres major/, 'lats'], [/iliocostalis (lumborum|thoracis)|longissimus thoracis|spinalis thoracis|semispinalis thoracis/, 'lower_back'],
  [/gluteus maximus/, 'glutes'], [/gluteus (medius|minimus)|tensor fasciae latae/, 'glute_med'], [/iliacus|psoas|sartorius/, 'hip_flex'],
  [/rectus femoris|vastus/, 'quads'], [/adductor (longus|brevis|magnus|minimus)|gracilis|pectineus/, 'adductors'], [/biceps femoris|semitendinosus|semimembranosus/, 'hamstrings'],
  [/gastrocnemius|plantaris/, 'calves'], [/soleus/, 'soleus'], [/fibularis (longus|brevis)/, 'peroneals'], [/tibialis anterior|extensor digitorum longus|extensor hallucis longus|fibularis tertius/, 'tibialis']
];
const BACKF = new Set(['delt_rear', 'rotator', 'triceps_long', 'triceps_lat', 'triceps_med', 'traps_low', 'forearm_ext', 'traps_up', 'traps_mid', 'lats', 'lower_back', 'glutes', 'glute_med', 'hamstrings', 'calves', 'soleus']);
const base = (n) => n.toLowerCase().replace(/\b(right|left) /, '').replace(/ of (right|left) /, ' of ').replace(/ muscle$/, '').trim();
const sideOf = (n) => (/\bright\b/i.test(n) ? 'R' : /\bleft\b/i.test(n) ? 'L' : '');
const fidOf = (b) => { for (const [re, f] of FID) if (re.test(b)) return f; return ''; };

/* ---------- coordinates: BodyParts3D is Z up, -Y front, -X body right → Y up, +Z front, feet at 0 ---------- */
const skinRow = scan.find((o) => o.kind === 's'), Z0 = skinRow.lo[2];
const conv = (P) => { const o = new Array(P.length); for (let i = 0; i < P.length; i += 3) { o[i] = P[i]; o[i + 1] = P[i + 2] - Z0; o[i + 2] = -P[i + 1]; } return o; };
const load = (row) => { const m = readObj(path.join(OBJ, row.f + '.obj')); return { P: conv(m.P), F: m.F }; };
const area = (m) => { let a = 0; for (let i = 0; i < m.F.length; i += 3) { const p = m.F[i] * 3, q = m.F[i + 1] * 3, r = m.F[i + 2] * 3; const u = [m.P[q] - m.P[p], m.P[q + 1] - m.P[p + 1], m.P[q + 2] - m.P[p + 2]], v = [m.P[r] - m.P[p], m.P[r + 1] - m.P[p + 1], m.P[r + 2] - m.P[p + 2]]; a += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; } return a; };
const bbox = (P) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); } return { lo, hi }; };

/* ---------- load ---------- */
const muscles = [], bones = [], rayOnly = [];
for (const row of scan) {
  if (row.kind === 'm') {
    const b = base(row.name); if (/external intercostal|serratus posterior inferior/.test(b)) rayOnly.push(load(row)); if (DROP.test(b)) continue;
    muscles.push({ row, n: row.name.toLowerCase(), b, s: sideOf(row.name), f: fidOf(b), m: load(row) });
  } else if (row.kind === 'b' || row.kind === 'c') bones.push({ row, n: row.name.toLowerCase(), m: load(row) });
}
const skin = load(skinRow);
console.log('loaded', muscles.length, 'muscles', bones.length, 'bones');

/* ---------- landmarks ---------- */
const boneBox = (re) => { const l = bones.filter((b) => (typeof re === 'function' ? re(b.n) : re.test(b.n))); if (!l.length) return null; const bb = l.map((b) => bbox(b.m.P)); return { lo: [0, 1, 2].map((k) => Math.min(...bb.map((x) => x.lo[k]))), hi: [0, 1, 2].map((k) => Math.max(...bb.map((x) => x.hi[k]))) }; };
const hip = bones.filter((b) => /hip bone/.test(b.n)); let yPub = -1e9;
hip.forEach((h) => { for (let i = 0; i < h.m.P.length; i += 3) if (Math.abs(h.m.P[i]) < 22 && h.m.P[i + 2] > 60) yPub = Math.max(yPub, h.m.P[i + 1]); });
const stern = boneBox(/stern|xiphoid/), t12 = boneBox(/^twelfth thoracic vertebra/), t7 = boneBox(/^seventh thoracic vertebra/), c7 = boneBox(/^seventh cervical vertebra/), hipB = boneBox(/hip bone/), scap = boneBox(/^right scapula/);
const L = { yPub, yX: stern ? stern.lo[1] : yPub + 300, yT12: (t12.lo[1] + t12.hi[1]) / 2, yT7: (t7.lo[1] + t7.hi[1]) / 2, yC7: (c7.lo[1] + c7.hi[1]) / 2, yIC: hipB.hi[1], scap };
console.log('landmarks', JSON.stringify(L, (k, v) => (typeof v === 'number' ? Math.round(v) : v)));

/* ---------- ray casting with slice buckets (rays are horizontal, or in an x = const plane) ---------- */
function rayIndex(mesh) {
  const ys = new Map(), xs = new Map(), S = 8, { P, F } = mesh;
  for (let t = 0; t < F.length; t += 3) {
    const a = F[t] * 3, b = F[t + 1] * 3, c = F[t + 2] * 3;
    const y0 = Math.floor(Math.min(P[a + 1], P[b + 1], P[c + 1]) / S), y1 = Math.floor(Math.max(P[a + 1], P[b + 1], P[c + 1]) / S);
    const x0 = Math.floor(Math.min(P[a], P[b], P[c]) / S), x1 = Math.floor(Math.max(P[a], P[b], P[c]) / S);
    for (let y = y0; y <= y1; y++) { if (!ys.has(y)) ys.set(y, []); ys.get(y).push(t); }
    for (let x = x0; x <= x1; x++) { if (!xs.has(x)) xs.set(x, []); xs.get(x).push(t); }
  }
  return { P, F, ys, xs, S };
}
function hits(ix, o, d) { // all t > 0 where the ray crosses the mesh
  const out = [], { P, F, S } = ix, list = Math.abs(d[1]) < 1e-9 ? ix.ys.get(Math.floor(o[1] / S)) : ix.xs.get(Math.floor(o[0] / S));
  if (!list) return out;
  for (const t of list) {
    const a = F[t] * 3, b = F[t + 1] * 3, c = F[t + 2] * 3;
    const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
    if (Math.abs(det) < 1e-12) continue;
    const inv = 1 / det, s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]], u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) * inv; if (u < 0 || u > 1) continue;
    const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) * inv; if (v < 0 || u + v > 1) continue;
    const tt = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) * inv; if (tt > 0) out.push(tt);
  }
  return out;
}
const skinIx = rayIndex(skin);
const idxCache = new Map(), ixOf = (mm) => { if (!idxCache.has(mm)) idxCache.set(mm, rayIndex(mm)); return idxCache.get(mm); };

/* sheet: grid of rays → outer surface under the skin (same depth as neighbouring muscles), inner = outer − thickness */
function sheet(name, side, nu, nv, ray, thick, under, gap, groove, mode) {
  const bset = new Set(boneMeshes), U = under.map((m) => ({ ix: ixOf(m), lift: bset.has(m) ? 2.6 : 0.7 })), O = [], I = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, r = ray(u, v), d = r.d, l = Math.hypot(d[0], d[1], d[2]), dd = [d[0] / l, d[1] / l, d[2] / l];
    const sk = hits(skinIx, r.o, dd); let ts = sk.length ? Math.min(...sk) : null;
    if (ts == null) ts = 40; // should not happen; keeps the grid whole
    let tm = 0, lift = 0; U.forEach((x) => hits(x.ix, r.o, dd).forEach((t) => { if (t < ts - 1 && t > tm) { tm = t; lift = x.lift; } }));
    const th = thick(u, v), gr = groove ? groove(u, v) : 0;
    let to, ti;
    if (mode === 'under' && tm) { ti = tm + lift; to = ti + th - gr; if (to > ts - 1.2) { to = ts - 1.2; ti = Math.min(ti, to - 0.4); } }
    else { to = ts - gap - gr; ti = to - th; if (tm && ti < tm + lift) { ti = tm + lift; to = Math.min(ts - 1.2, Math.max(to, ti + th * 0.7)); if (to < ti + 0.5) ti = to - 0.5; } }
    O.push(r.o.map((x, k) => x + dd[k] * to)); I.push(r.o.map((x, k) => x + dd[k] * ti));
  }
  const P = [], F = [], W = nu + 1, N = W * (nv + 1);
  O.forEach((p) => P.push(...p)); I.forEach((p) => P.push(...p));
  const q = (a, b, c, d2, flip) => { if (flip) F.push(a, c, b, a, d2, c); else F.push(a, b, c, a, c, d2); };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W + 1, d2 = a + W; q(a, b, c, d2, false); q(a + N, b + N, c + N, d2 + N, true); }
  const edge = []; for (let i = 0; i < nu; i++) edge.push([i, i + 1]); for (let j = 0; j < nv; j++) edge.push([j * W + nu, (j + 1) * W + nu]);
  for (let i = nu; i > 0; i--) edge.push([nv * W + i, nv * W + i - 1]); for (let j = nv; j > 0; j--) edge.push([j * W, (j - 1) * W]);
  edge.forEach(([a, b]) => q(a, b, b + N, a + N, true));
  if (side < 0) for (let t = 0; t < F.length; t += 3) { const x = F[t + 1]; F[t + 1] = F[t + 2]; F[t + 2] = x; }
  return { P, F };
}
function slab(side, nu, nv, O, I) {
  const P = [], F = [], W = nu + 1, N = W * (nv + 1);
  O.forEach((p) => P.push(...p)); I.forEach((p) => P.push(...p));
  const q = (a, b, c, d2, flip) => { if (flip) F.push(a, c, b, a, d2, c); else F.push(a, b, c, a, c, d2); };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W + 1, d2 = a + W; q(a, b, c, d2, false); q(a + N, b + N, c + N, d2 + N, true); }
  const edge = []; for (let i = 0; i < nu; i++) edge.push([i, i + 1]); for (let j = 0; j < nv; j++) edge.push([j * W + nu, (j + 1) * W + nu]);
  for (let i = nu; i > 0; i--) edge.push([nv * W + i, nv * W + i - 1]); for (let j = nv; j > 0; j--) edge.push([j * W, (j - 1) * W]);
  edge.forEach(([a, b]) => q(a, b, b + N, a + N, true));
  if (side < 0) for (let t = 0; t < F.length; t += 3) { const x = F[t + 1]; F[t + 1] = F[t + 2]; F[t + 2] = x; }
  return { P, F };
}
function drape(side, nu, nv, ray, thick, under) {
  const bset = new Set(boneMeshes), U = under.map((m) => ({ ix: ixOf(m), lift: bset.has(m) ? 2.4 : 0.6 })), W = nu + 1, T = [], R = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const r = ray(i / nu, j / nv), l = Math.hypot(...r.d), d = r.d.map((x) => x / l); let tb = Infinity, lift = 0;
    U.forEach((x) => hits(x.ix, r.o, d).forEach((t) => { if (t < tb) { tb = t; lift = x.lift; } }));
    R.push({ o: r.o, d }); T.push(tb < Infinity ? tb - lift : null);
  }
  for (let pass = 0; pass < 60 && T.some((t) => t == null); pass++) T.forEach((t, k) => { if (t != null) return; const i = k % W, j = Math.floor(k / W), nb = [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]].filter(([a, b]) => a >= 0 && a <= nu && b >= 0 && b <= nv).map(([a, b]) => T[b * W + a]).filter((x) => x != null); if (nb.length) T[k] = nb.reduce((a, b) => a + b, 0) / nb.length; });
  // light smoothing of the depth field so the sheet does not copy every bump under it
  for (let it = 0; it < 2; it++) { const C = T.slice(); for (let j = 1; j < nv; j++) for (let i = 1; i < nu; i++) { const k = j * W + i; T[k] = Math.min(C[k], (C[k] * 2 + C[k - 1] + C[k + 1] + C[k - W] + C[k + W]) / 6); } }
  const O = [], I = [];
  T.forEach((t, k) => { const { o, d } = R[k], th = thick((k % W) / nu, Math.floor(k / W) / nv); I.push(o.map((x, a) => x + d[a] * t)); O.push(o.map((x, a) => x + d[a] * (t - th))); });
  return slab(side, nu, nv, O, I);
}
const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const edgeT = (u, v, a) => Math.min(smooth(0, a, u), smooth(0, a, 1 - u), smooth(0, a, v), smooth(0, a, 1 - v));
const lerp = (a, b, t) => a + (b - a) * t, rad = Math.PI / 180;
const byF = (re) => muscles.filter((x) => re.test(x.b)).map((x) => x.m);
const boneMeshes = bones.map((b) => b.m), trunkBones = bones.filter((b) => !/humerus|radius|ulna/.test(b.n)).map((b) => b.m);

/* gap = skin → muscle surface depth, measured on neighbouring muscles */
function gapOf(rays, meshes) {
  const U = meshes.map(ixOf), g = [];
  rays.forEach((r) => { const sk = hits(skinIx, r.o, r.d); if (!sk.length) return; const ts = Math.min(...sk); let tm = 0; U.forEach((ix) => hits(ix, r.o, r.d).forEach((t) => { if (t < ts && t > tm) tm = t; })); if (tm && ts - tm < 40) g.push(ts - tm); });
  g.sort((a, b) => a - b); return g.length ? g[Math.floor(g.length / 2)] : 6;
}
const zc = 62; // torso axis depth
const frontGap = gapOf([...Array(20)].map((_, k) => ({ o: [(k % 2 ? 1 : -1) * (95 + (k % 5) * 6), L.yPub + 80 + k * 9, zc], d: [0, 0, 1] })), byF(/external oblique|pectoralis major/));
const backGap = gapOf([...Array(24)].map((_, k) => ({ o: [(k % 2 ? 1 : -1) * (20 + (k % 6) * 20), L.scap.hi[1] - 40 + (k % 4) * 9, zc], d: [0, 0, -1] })), byF(/transverse part of trapezius|infraspinatus|spinal part of deltoid/));
console.log('gaps front', frontGap.toFixed(1), 'back', backGap.toFixed(1));

/* the external oblique mesh includes its aponeurosis over the rectus: cut that front-middle part so the abs show and can be tapped */
{
  const yb = L.yPub + 4, yt = L.yX + 34;
  muscles.filter((x) => x.b === 'external oblique').forEach((x) => {
    const P = x.m.P, F = [];
    for (let t = 0; t < x.m.F.length; t += 3) {
      const c = [0, 1, 2].map((k) => (P[x.m.F[t] * 3 + k] + P[x.m.F[t + 1] * 3 + k] + P[x.m.F[t + 2] * 3 + k]) / 3);
      const v = (c[1] - yb) / (yt - yb), xw = lerp(30, 82, smooth(0, 0.75, v)) + 7;
      if (v > -0.05 && v < 1.08 && Math.abs(c[0]) < xw && c[2] > 60) continue;
      F.push(x.m.F[t], x.m.F[t + 1], x.m.F[t + 2]);
    }
    x.m = { P, F };
  });
}
const gen = [];
for (const s of [1, -1]) {
  const side = s > 0 ? 'left' : 'right', S = s > 0 ? 'L' : 'R';
  // rectus abdominis: pubis → 5th–7th costal cartilages, linea alba gap, 3 tendinous intersections above the navel
  const absRay = (u, v) => {
    const yb = L.yPub + 4, yt = L.yX + 14 + 40 * u, y = lerp(yb, yt, v), xw = lerp(30, 82, smooth(0, 0.75, v)), x = s * lerp(0.9, xw, u);
    return { o: [x, y, zc], d: [0, 0, 1] };
  }, absTh = (u, v) => 3 + 8.5 * edgeT(u, v, 0.18), absGr = (u, v) => [0.42, 0.6, 0.78].reduce((a, c) => a + 2.6 * Math.exp(-Math.pow((v - c) / 0.022, 2)), 0) * smooth(0, 0.25, u);
  const ABS_CUT = 0.4; // the navel: below = lower abs, above = upper abs
  [[0, ABS_CUT, 16, 'abs_low', 'lower'], [ABS_CUT, 1, 24, 'abs_up', 'upper']].forEach(([v0, v1, nv, f, nm]) => {
    const V = (v) => v0 + (v1 - v0) * v;
    const m = sheet('abs', s, 14, nv, (u, v) => absRay(u, V(v)), (u, v) => absTh(u, V(v)), boneMeshes, 3, (u, v) => absGr(u, V(v)));
    gen.push({ n: side + ' rectus abdominis (' + nm + ')', b: 'rectus abdominis', s: S, f, m, ax: [0, 1, 0] });
  });
  // latissimus dorsi: spine T7–iliac crest → posterior axillary fold
  const latUnder = [...rayOnly, ...byF(/serratus anterior|external oblique|iliocostalis|longissimus thoracis|spinalis thoracis|teres major|infraspinatus|semispinalis thoracis/), ...trunkBones];
  const lat = drape(s, 30, 34, (u, v) => {
    const yb = L.yIC + 16 - 10 * u, yt = lerp(L.yT7 - 6, L.scap.lo[1] + 78, Math.pow(u, 0.8)), y = lerp(yb, yt, v);
    const th = lerp(3, lerp(80, 90, v), u) * rad, dir = [s * Math.sin(th), 0, -Math.cos(th)];
    return { o: [dir[0] * 280, y, zc + dir[2] * 280], d: dir.map((x) => -x) };
  }, (u, v) => (1.4 + 4.8 * smooth(0.05, 0.55, u)) * edgeT(u, v, 0.08) + 0.6, latUnder);
  gen.push({ n: side + ' latissimus dorsi', b: 'latissimus dorsi', s: S, f: 'lats', m: lat, ax: [s * 0.55, 1, 0] });
  // upper trapezius (descending part): occiput / nape → lateral clavicle and acromion
  const utUnder = [...byF(/splenius|semispinalis c|levator scapulae|supraspinatus|rhomboid minor|longissimus c|scalenus|transverse part of trapezius/), ...boneMeshes];
  const ut = drape(s, 24, 24, (u, v) => {
    const x = s * lerp(3, 150, u), w = smooth(0, 0.85, u);
    const yN = lerp(L.yC7 - 4, L.yC7 + 100, v), zN = -12, yS = lerp(L.scap.hi[1] + 4, L.scap.hi[1] + 18, v), zS = lerp(2, 62, v);
    const y = lerp(yN, yS, w), z = lerp(zN, zS, w), ps = lerp(0, lerp(40, 88, v), w) * rad, d = [0, -Math.sin(ps), Math.cos(ps)];
    return { o: [x - d[0] * 160, y - d[1] * 160, z - d[2] * 160], d };
  }, (u, v) => (1.4 + 5.6 * edgeT(u, v, 0.16)), [...utUnder.filter((m) => !boneMeshes.includes(m)), ...trunkBones]);
  gen.push({ n: 'descending part of ' + side + ' trapezius', b: 'descending part of trapezius', s: S, f: 'traps_up', m: ut, ax: [s * 0.7, -0.7, 0] });
  // lower trapezius (ascending part): T12 → medial end of the scapular spine, over the lats
  const ltUnder = [...rayOnly, ...byF(/iliocostalis|longissimus thoracis|spinalis thoracis|rhomboid|infraspinatus|teres major|semispinalis thoracis/), lat, ...boneMeshes];
  const lt = drape(s, 14, 26, (u, v) => {
    const y = lerp(L.yT12, L.scap.hi[1] - 48, v), xw = lerp(10, 88, Math.pow(v, 0.9)), x = s * lerp(2.5, xw, u);
    return { o: [x, y, -260], d: [0, 0, 1] };
  }, (u, v) => 1 + 3.4 * edgeT(u, v, 0.18), [...ltUnder.filter((m) => !boneMeshes.includes(m)), ...trunkBones]);
  gen.push({ n: 'ascending part of ' + side + ' trapezius', b: 'ascending part of trapezius', s: S, f: 'traps_low', m: lt, ax: [s * 0.5, 1, 0] });
}

/* ---------- skin: head, hands and feet as a plain mannequin (BodyParts3D has no face or hand muscles worth showing) ---------- */
const HANDS = /metacarpal|phalanx of .*(finger|thumb)|capitate|hamate|lunate|pisiform|scaphoid|trapezium|trapezoid|triquetral/;
const FEET = /metatarsal|phalanx of .*toe|calcaneus|talus|navicular|cuneiform|cuboid|sesamoid/;
const SKULL = /frontal bone|parietal|temporal bone|occipital|sphenoid|ethmoid|nasal|lacrimal|maxilla|zygomatic|palatine|vomer|mandible|concha|hyoid/;
const grow = (b, m) => ({ lo: b.lo.map((x) => x - m), hi: b.hi.map((x) => x + m) });
const inB = (b, p) => p[0] >= b.lo[0] && p[0] <= b.hi[0] && p[1] >= b.lo[1] && p[1] <= b.hi[1] && p[2] >= b.lo[2] && p[2] <= b.hi[2];
const regions = [];
for (const sd of ['left', 'right']) {
  const hb = boneBox((n) => n.includes(sd) && HANDS.test(n)), fb = boneBox((n) => n.includes(sd) && FEET.test(n));
  const rad_ = boneBox(new RegExp('^' + sd + ' radius')), tib = boneBox(new RegExp('^' + sd + ' tibia'));
  regions.push({ n: sd + ' hand', box: grow(hb, 28), ycut: rad_.lo[1] + 6 }, { n: sd + ' foot', box: grow(fb, 30), ycut: tib.lo[1] + 22 });
}
const skinParts = { head: [], 'left hand': [], 'right hand': [], 'left foot': [], 'right foot': [] };
const mand = boneBox(/mandible/), occ = boneBox(/occipital/);
for (let t = 0; t < skin.F.length; t += 3) {
  const c = [0, 1, 2].map((k) => (skin.P[skin.F[t] * 3 + k] + skin.P[skin.F[t + 1] * 3 + k] + skin.P[skin.F[t + 2] * 3 + k]) / 3);
  const cut = lerp(mand.lo[1] + 4, occ.lo[1] + 6, smooth(mand.hi[2], occ.lo[2], c[2]));
  if (Math.abs(c[0]) < 125 && c[1] > cut) { skinParts.head.push(t); continue; }
  if (Math.abs(c[0]) < 30 && c[2] > 95 && c[1] > L.yX + 230 && c[1] < mand.lo[1] + 10) { skinParts.head.push(t); continue; } // throat
  for (const r of regions) if (c[1] < r.ycut && inB(r.box, c)) { skinParts[r.n].push(t); break; }
}
const sub = (mesh, tris) => { const map = new Map(), P = [], F = []; tris.forEach((t) => { for (let k = 0; k < 3; k++) { const v = mesh.F[t + k]; if (!map.has(v)) { map.set(v, P.length / 3); P.push(mesh.P[v * 3], mesh.P[v * 3 + 1], mesh.P[v * 3 + 2]); } F.push(map.get(v)); } }); return { P, F }; };

/* ---------- simplify ---------- */
/* "lower chest" in training terms = the lowest sternocostal fibres (from the lower sternum and 5th–6th costal cartilages),
   not only the thin abdominal part: split each sternocostal mesh along its fibre fan, seen from the humeral insertion
   (its most lateral point) — the steepest-running ~40 % of the area goes to chest_low */
const lowChest = [];
muscles.filter((x) => /sternocostal part of pectoralis major/.test(x.b)).forEach((x) => {
  const { P, F } = x.m; let ins = 0;
  for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) > Math.abs(P[ins])) ins = i;
  const tri = [];
  for (let t = 0; t < F.length; t += 3) {
    const a = F[t] * 3, b = F[t + 1] * 3, c = F[t + 2] * 3, cx = (P[a] + P[b] + P[c]) / 3, cy = (P[a + 1] + P[b + 1] + P[c + 1]) / 3;
    const u = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], v = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    tri.push({ t, ang: Math.atan2(P[ins + 1] - cy, Math.abs(P[ins] - cx) + 1e-6), w: Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) });
  }
  const tot = tri.reduce((s, q) => s + q.w, 0); let acc = 0; const low = [], rest = [];
  tri.slice().sort((p, q) => q.ang - p.ang).forEach((q) => { (acc < tot * 0.4 ? low : rest).push(q.t); acc += q.w; });
  const orig = x.m; x.m = sub(orig, rest.sort((p, q) => p - q));
  lowChest.push({ n: x.n.replace('sternocostal part', 'lower sternocostal part'), b: 'lower sternocostal part of pectoralis major', s: x.s, f: 'chest_low', m: sub(orig, low.sort((p, q) => p - q)) });
});
const all = muscles.concat(lowChest, gen);
const totA = all.reduce((a, x) => a + (x.area = area(x.m)), 0);
all.forEach((x) => { const tgt = Math.max(90, Math.round(BUDGET.m * x.area / totA)); x.out = simplify(x.m.P, x.m.F, tgt); });
const keepB = bones.filter((b) => !HANDS.test(b.n) && !FEET.test(b.n) && !SKULL.test(b.n) && !/hyoid/.test(b.n));
const totB = keepB.reduce((a, b) => a + (b.area = area(b.m)), 0);
keepB.forEach((b) => { b.out = simplify(b.m.P, b.m.F, Math.max(40, Math.round(BUDGET.b * b.area / totB))); });
const skinOut = Object.entries(skinParts).map(([n, tris]) => ({ n, out: simplify(sub(skin, tris).P, sub(skin, tris).F, n === 'head' ? 3600 : 1700) }));

/* ---------- pack ---------- */
const meshes = [], PA = [], IA = [];
let nvAll = 0;
const pca = (P) => {
  const n = P.length / 3, c = [0, 0, 0]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) c[k] += P[i + k] / n;
  const C = [0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let i = 0; i < P.length; i += 3) { const d = [P[i] - c[0], P[i + 1] - c[1], P[i + 2] - c[2]]; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a * 3 + b] += d[a] * d[b]; }
  let v = [0.3, 1, 0.2]; for (let it = 0; it < 40; it++) { const w = [0, 1, 2].map((a) => C[a * 3] * v[0] + C[a * 3 + 1] * v[1] + C[a * 3 + 2] * v[2]); const l = Math.hypot(...w) || 1; v = w.map((x) => x / l); }
  if (v[1] < 0) v = v.map((x) => -x); return { c, ax: v.map((x) => +x.toFixed(3)) };
};
function addMesh(o, P, F) {
  const vn = P.length / 3; if (vn > 65535) throw new Error('too many verts ' + o.n);
  const k = pca(P);
  meshes.push(Object.assign({ v0: nvAll, vn, i0: IA.length, in: F.length }, o, { ax: o.ax || k.ax, v: o.v || (k.c[2] < zc ? 'b' : 'f') }));
  P.forEach((x) => PA.push(x)); F.forEach((x) => IA.push(x)); nvAll += vn;
}
all.forEach((x) => addMesh({ n: x.n, f: x.f, s: x.s, k: 'm', ax: x.ax, v: x.f ? (BACKF.has(x.f) ? 'b' : 'f') : null }, x.out.P, x.out.F));
// bones merged into a few chunks
let cur = { P: [], F: [] }; const flush = () => { if (cur.F.length) addMesh({ n: 'skeleton', f: '', s: '', k: 'b', ax: [0, 1, 0], v: 'f' }, cur.P, cur.F); cur = { P: [], F: [] }; };
keepB.forEach((b) => { if (cur.P.length / 3 + b.out.P.length / 3 > 60000) flush(); const o = cur.P.length / 3; b.out.P.forEach((x) => cur.P.push(x)); b.out.F.forEach((x) => cur.F.push(x + o)); }); flush();
skinOut.forEach((s) => addMesh({ n: s.n, f: '', s: '', k: 's', ax: [0, 1, 0], v: 'f' }, s.out.P, s.out.F));

const bb = bbox(PA), box = [bb.lo.map((x) => +(x - 0.5).toFixed(2)), bb.hi.map((x) => +(x + 0.5).toFixed(2))];
const Hd = { v: 1, nv: nvAll, ni: IA.length, box, credit: 'BodyParts3D, © The Database Center for Life Science, CC BY 4.0 (modified: reduced, regrouped; lats, rectus abdominis, upper/lower trapezius generated)', meshes };
const hj = Buffer.from(JSON.stringify(Hd)), pad = (n) => (4 - n % 4) % 4;
const q = new Uint16Array(nvAll * 3); for (let i = 0; i < nvAll; i++) for (let k = 0; k < 3; k++) q[i * 3 + k] = Math.round((PA[i * 3 + k] - box[0][k]) / (box[1][k] - box[0][k]) * 65535);
const idx = Uint16Array.from(IA);
const head = Buffer.alloc(8); head.write('B3D1', 0); head.writeUInt32LE(hj.length, 4);
const p1 = 8 + hj.length, buf = Buffer.concat([head, hj, Buffer.alloc(pad(p1)), Buffer.from(q.buffer), Buffer.alloc(pad(q.byteLength)), Buffer.from(idx.buffer)]);
fs.writeFileSync(path.join(OUT, 'body3d.bin'), buf);
fs.writeFileSync(path.join(OUT, 'body3d.bin.gz'), zlib.gzipSync(buf, { level: 9 }));
const tri = (k) => meshes.filter((m) => m.k === k).reduce((a, m) => a + m.in / 3, 0);
console.log('meshes', meshes.length, 'verts', nvAll, 'tris m/b/s', tri('m'), tri('b'), tri('s'), 'bytes', buf.length, 'gz', fs.statSync(path.join(OUT, 'body3d.bin.gz')).size);
console.log('no fid:', [...new Set(meshes.filter((m) => m.k === 'm' && !m.f).map((m) => base(m.n)))].join(', '));
