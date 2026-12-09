// Quadric edge-collapse mesh simplification (Garland & Heckbert), with flip and link checks.
// simplify(P: number[] xyz, F: number[] tri indices, target faces) → { P, F } compacted.
'use strict';
class Heap {
  constructor() { this.c = []; this.a = []; this.b = []; this.s = []; this.t = []; }
  get size() { return this.c.length; }
  push(c, a, b, s, t) {
    const C = this.c; let i = C.length; C.push(c); this.a.push(a); this.b.push(b); this.s.push(s); this.t.push(t);
    while (i > 0) { const p = (i - 1) >> 1; if (C[p] <= C[i]) break; this.sw(i, p); i = p; }
  }
  pop() {
    const r = [this.c[0], this.a[0], this.b[0], this.s[0], this.t[0]], n = this.c.length - 1;
    this.sw(0, n); this.c.pop(); this.a.pop(); this.b.pop(); this.s.pop(); this.t.pop();
    let i = 0; const C = this.c;
    for (;;) { const l = 2 * i + 1, rr = l + 1; let m = i; if (l < n && C[l] < C[m]) m = l; if (rr < n && C[rr] < C[m]) m = rr; if (m === i) break; this.sw(i, m); i = m; }
    return r;
  }
  sw(i, j) { for (const k of ['c', 'a', 'b', 's', 't']) { const A = this[k], x = A[i]; A[i] = A[j]; A[j] = x; } }
}
function simplify(P0, F0, target) {
  const nv = P0.length / 3, nf = F0.length / 3;
  if (nf <= target) return { P: Array.from(P0), F: Array.from(F0) };
  const P = Float64Array.from(P0), F = Int32Array.from(F0), fAlive = new Uint8Array(nf).fill(1), vAlive = new Uint8Array(nv).fill(1), ver = new Int32Array(nv);
  const Q = new Float64Array(nv * 10), vf = Array.from({ length: nv }, () => []);
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) vf[F[f * 3 + k]].push(f);
  const addQ = (v, a, b, c, d, w) => { const q = v * 10; Q[q] += w * a * a; Q[q + 1] += w * a * b; Q[q + 2] += w * a * c; Q[q + 3] += w * a * d; Q[q + 4] += w * b * b; Q[q + 5] += w * b * c; Q[q + 6] += w * b * d; Q[q + 7] += w * c * c; Q[q + 8] += w * c * d; Q[q + 9] += w * d * d; };
  const fn = (f, pos) => { // normal (unnormalised) of face f, optional override position for one vertex
    const i = F[f * 3], j = F[f * 3 + 1], k = F[f * 3 + 2];
    const g = (v) => (pos && v === pos.v ? pos.p : [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]);
    const a = g(i), b = g(j), c = g(k), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    return [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0], a];
  };
  const edgeCount = new Map(), ek = (a, b) => (a < b ? a * nv + b : b * nv + a);
  for (let f = 0; f < nf; f++) {
    const n = fn(f), l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-12) continue;
    const a = n[0] / l, b = n[1] / l, c = n[2] / l, d = -(a * n[3][0] + b * n[3][1] + c * n[3][2]), area = l / 2;
    for (let k = 0; k < 3; k++) addQ(F[f * 3 + k], a, b, c, d, area);
    for (let k = 0; k < 3; k++) { const key = ek(F[f * 3 + k], F[f * 3 + (k + 1) % 3]); edgeCount.set(key, (edgeCount.get(key) || 0) + 1); }
  }
  // boundary edges: perpendicular planes keep the outline
  for (let f = 0; f < nf; f++) for (let k = 0; k < 3; k++) {
    const i = F[f * 3 + k], j = F[f * 3 + (k + 1) % 3]; if (edgeCount.get(ek(i, j)) !== 1) continue;
    const n = fn(f), e = [P[j * 3] - P[i * 3], P[j * 3 + 1] - P[i * 3 + 1], P[j * 3 + 2] - P[i * 3 + 2]];
    let p = [e[1] * n[2] - e[2] * n[1], e[2] * n[0] - e[0] * n[2], e[0] * n[1] - e[1] * n[0]]; const l = Math.hypot(p[0], p[1], p[2]); if (l < 1e-12) continue;
    p = p.map((x) => x / l); const d = -(p[0] * P[i * 3] + p[1] * P[i * 3 + 1] + p[2] * P[i * 3 + 2]), w = (e[0] * e[0] + e[1] * e[1] + e[2] * e[2]) * 20;
    addQ(i, p[0], p[1], p[2], d, w); addQ(j, p[0], p[1], p[2], d, w);
  }
  const cost = (a, b) => {
    const q = new Float64Array(10); for (let k = 0; k < 10; k++) q[k] = Q[a * 10 + k] + Q[b * 10 + k];
    const ev = (x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
    const A = [q[0], q[1], q[2], q[1], q[4], q[5], q[2], q[5], q[7]], B = [-q[3], -q[6], -q[8]];
    const det = A[0] * (A[4] * A[8] - A[5] * A[7]) - A[1] * (A[3] * A[8] - A[5] * A[6]) + A[2] * (A[3] * A[7] - A[4] * A[6]);
    const cands = [[P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], [(P[a * 3] + P[b * 3]) / 2, (P[a * 3 + 1] + P[b * 3 + 1]) / 2, (P[a * 3 + 2] + P[b * 3 + 2]) / 2]];
    if (Math.abs(det) > 1e-10) {
      const x = (B[0] * (A[4] * A[8] - A[5] * A[7]) - A[1] * (B[1] * A[8] - A[5] * B[2]) + A[2] * (B[1] * A[7] - A[4] * B[2])) / det;
      const y = (A[0] * (B[1] * A[8] - A[5] * B[2]) - B[0] * (A[3] * A[8] - A[5] * A[6]) + A[2] * (A[3] * B[2] - B[1] * A[6])) / det;
      const z = (A[0] * (A[4] * B[2] - B[1] * A[7]) - A[1] * (A[3] * B[2] - B[1] * A[6]) + B[0] * (A[3] * A[7] - A[4] * A[6])) / det;
      // keep the optimum near the edge (avoid spikes)
      const m = cands[2], el = Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
      if (Math.hypot(x - m[0], y - m[1], z - m[2]) < el * 1.5) cands.push([x, y, z]);
    }
    let best = null, bc = Infinity; for (const c of cands) { const e = ev(c[0], c[1], c[2]); if (e < bc) { bc = e; best = c; } }
    return [Math.max(0, bc), best];
  };
  const heap = new Heap();
  for (const key of edgeCount.keys()) { const a = Math.floor(key / nv), b = key % nv; heap.push(cost(a, b)[0], a, b, 0, 0); }
  const nbr = (v) => { const s = new Set(); for (const f of vf[v]) if (fAlive[f]) for (let k = 0; k < 3; k++) { const x = F[f * 3 + k]; if (x !== v) s.add(x); } return s; };
  let faces = nf;
  while (faces > target && heap.size) {
    const [, a, b, sa, sb] = heap.pop();
    if (!vAlive[a] || !vAlive[b] || ver[a] !== sa || ver[b] !== sb) continue;
    const [, p] = cost(a, b);
    const na = nbr(a), nb = nbr(b); let common = 0; for (const x of na) if (nb.has(x)) common++;
    if (!na.has(b) || common > 2) continue;
    // flip check on faces that survive
    let bad = false;
    for (const v of [a, b]) for (const f of vf[v]) {
      if (!fAlive[f]) continue; const fa = F[f * 3], fb = F[f * 3 + 1], fc = F[f * 3 + 2];
      if ((fa === a || fb === a || fc === a) && (fa === b || fb === b || fc === b)) continue;
      const n0 = fn(f), n1 = fn(f, { v, p }), l0 = Math.hypot(n0[0], n0[1], n0[2]), l1 = Math.hypot(n1[0], n1[1], n1[2]);
      if (l1 < 1e-12 || (n0[0] * n1[0] + n0[1] * n1[1] + n0[2] * n1[2]) / (l0 * l1 + 1e-30) < 0.25) { bad = true; break; }
    }
    if (bad) continue;
    P[a * 3] = p[0]; P[a * 3 + 1] = p[1]; P[a * 3 + 2] = p[2];
    for (const f of vf[b]) {
      if (!fAlive[f]) continue;
      const has = F[f * 3] === a || F[f * 3 + 1] === a || F[f * 3 + 2] === a;
      if (has) { fAlive[f] = 0; faces--; } else { for (let k = 0; k < 3; k++) if (F[f * 3 + k] === b) F[f * 3 + k] = a; vf[a].push(f); }
    }
    vAlive[b] = 0; vf[b] = []; vf[a] = vf[a].filter((f) => fAlive[f]);
    for (let k = 0; k < 10; k++) Q[a * 10 + k] += Q[b * 10 + k];
    ver[a]++;
    for (const x of nbr(a)) { ver[x] = ver[x]; heap.push(cost(a, x)[0], a, x, ver[a], ver[x]); }
  }
  const remap = new Int32Array(nv).fill(-1), oP = [], oF = [];
  for (let f = 0; f < nf; f++) {
    if (!fAlive[f]) continue;
    const t = [F[f * 3], F[f * 3 + 1], F[f * 3 + 2]]; if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue;
    for (const v of t) { if (remap[v] < 0) { remap[v] = oP.length / 3; oP.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } oF.push(remap[v]); }
  }
  return { P: oP, F: oF };
}
module.exports = { simplify };
