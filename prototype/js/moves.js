/* br0coach — exercise animations: one simple stick figure, the same style for every exercise.
   Each exercise maps to a movement (MOVES). A movement is 2–6 key poses given as joint angles; poses are
   interpolated by angle (limbs keep their length), sampled, and played as a looping SVG <animate>.
   Angles are in degrees, screen coordinates: 0 = right, 90 = down, -90 = up, 180 = left. The figure faces right.
   Pose keys — t: torso (hip→shoulder), hd: head, ua/fa: upper arm / forearm, th/sh: thigh / shin, ft: foot;
   a trailing 2 is the far arm/leg (defaults to the near one, or to the mirror image in the front view);
   a trailing R means "relative to the torso" (angle = t + value), so held positions follow the torso.
   x, y shift the whole figure (jumps); lift raises the shoulders (shrugs); rope/wave drive equipment. */
(function () {
  'use strict';
  var L = { torso: 30, neck: 2.5, head: 5.6, ua: 14, fa: 13, th: 20, sh: 19, ft: 6 };
  var R = Math.PI / 180;
  function dir(a, len) { return [Math.cos(a * R) * len, Math.sin(a * R) * len]; }
  function add(p, v) { return [p[0] + v[0], p[1] + v[1]]; }
  function sub(p, v) { return [p[0] - v[0], p[1] - v[1]]; }
  function v(x, d) { return x == null ? d : x; }
  var ANG = ['ua', 'fa', 'ua2', 'fa2', 'th', 'sh', 'th2', 'sh2', 'ft', 'ft2', 'hd'];
  var DEF = {
    side: { t: -90, ua: 90, fa: 90, th: 90, sh: 90, ft: 0, x: 0, y: 0, lift: 0 },
    front: { t: -90, ua: 96, fa: 92, th: 85, sh: 90, ft: 0, x: 0, y: 0, lift: 0 }
  };

  /* ---------- kinematics ---------- */
  function resolve(p) {
    var o = {}, k;
    for (k in p) o[k] = p[k];
    ANG.forEach(function (a) { if (o[a + 'R'] != null) o[a] = o.t + o[a + 'R']; });
    return o;
  }
  function jointsSide(p) {
    var H = [0, 0], S = add(H, dir(p.t, L.torso + p.lift));
    var C = add(S, dir(v(p.hd, p.t), L.neck + L.head - p.lift));
    function arm(ua, fa) { var E = add(S, dir(ua, L.ua)); return [E, add(E, dir(fa, L.fa))]; }
    function leg(th, sh, ft) { var K = add(H, dir(th, L.th)), A = add(K, dir(sh, L.sh)); return [K, A, add(A, dir(ft, L.ft))]; }
    var a1 = arm(p.ua, p.fa), a2 = arm(v(p.ua2, p.ua), v(p.fa2, p.fa));
    var l1 = leg(p.th, p.sh, p.ft), l2 = leg(v(p.th2, p.th), v(p.sh2, p.sh), v(p.ft2, p.ft));
    return { H: H, S: S, C: C, E: a1[0], W: a1[1], E2: a2[0], W2: a2[1], K: l1[0], A: l1[1], T: l1[2], K2: l2[0], A2: l2[1], T2: l2[2] };
  }
  function jointsFront(p) {
    var t = p.t, m = function (a) { return 2 * t - a; }, n = t + 90;
    var H = [0, 0], S = add(H, dir(t, L.torso + p.lift)), C = add(S, dir(v(p.hd, t), L.neck + L.head - p.lift));
    var Sr = add(S, dir(n, 8)), Sl = add(S, dir(n, -8)), Hr = add(H, dir(n, 5)), Hl = add(H, dir(n, -5));
    var E = add(Sr, dir(p.ua, L.ua)), W = add(E, dir(p.fa, L.fa));
    var E2 = add(Sl, dir(v(p.ua2, m(p.ua)), L.ua)), W2 = add(E2, dir(v(p.fa2, m(p.fa)), L.fa));
    var K = add(Hr, dir(p.th, L.th)), A = add(K, dir(p.sh, L.sh)), T = add(A, dir(p.ft, 4));
    var K2 = add(Hl, dir(v(p.th2, m(p.th)), L.th)), A2 = add(K2, dir(v(p.sh2, m(p.sh)), L.sh)), T2 = add(A2, dir(v(p.ft2, m(p.ft)), 4));
    return { H: H, S: S, C: C, Sr: Sr, Sl: Sl, Hr: Hr, Hl: Hl, E: E, W: W, E2: E2, W2: W2, K: K, A: A, T: T, K2: K2, A2: A2, T2: T2 };
  }
  /* two-bone IK: hip H → target P, knee bends toward the facing side (bend = 1) or back (-1) */
  function ik(H, P, l1, l2, bend) {
    var dx = P[0] - H[0], dy = P[1] - H[1], d = Math.min(Math.sqrt(dx * dx + dy * dy), l1 + l2 - 0.01);
    var base = Math.atan2(dy, dx) / R, a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)) / R;
    var th = base - bend * a, K = add(H, dir(th, l1));
    return [th, Math.atan2(P[1] - K[1], P[0] - K[0]) / R];
  }

  /* ---------- drawing helpers (fixed command structure so paths can be morphed) ---------- */
  function f1(x) { return Math.round(x * 10) / 10; }
  function pt(p) { return f1(p[0]) + ' ' + f1(p[1]); }
  function circ(c, r) { return 'M' + f1(c[0] - r) + ' ' + f1(c[1]) + 'a' + r + ' ' + r + ' 0 1 0 ' + 2 * r + ' 0a' + r + ' ' + r + ' 0 1 0 ' + -2 * r + ' 0'; }
  function seg(a, b) { return 'M' + pt(a) + 'L' + pt(b); }
  function rect(x, y, w, h) { return 'M' + f1(x) + ' ' + f1(y) + 'h' + f1(w) + 'v' + f1(h) + 'h' + f1(-w) + 'z'; }

  /* equipment that moves with the body; spec items: bar, ez, db, db2, kb, hipbar, roller, pad, padK, barF, dbF, cable:x,y, cable2:x,y, rope, wave:x,y */
  function eqPath(spec, j, p) {
    if (!spec) return '';
    return spec.split(' ').map(function (s) {
      var a = s.split(':'), k = a[0], xy = a[1] ? a[1].split(',').map(Number) : null;
      if (k === 'bar') return circ(j.W, 8);
      if (k === 'ez') return circ(j.W, 6.5);
      if (k === 'bbk') return circ(j.S, 8); // bar on the upper back
      if (k === 'db') return circ(j.W, 3.6);
      if (k === 'db2') return circ(j.W, 3.6) + circ(j.W2, 3.6);
      if (k === 'kb') return circ(add(j.W, [0, 5.5]), 4.4) + seg(j.W, add(j.W, [0, 1.4]));
      if (k === 'hipbar') return circ(add(j.H, [0, -7]), 7);
      if (k === 'roller') return circ(add(j.W, [0, 1.5]), 3.5);
      if (k === 'pad') return circ(j.A, 2.6);
      if (k === 'padK') return circ(j.K, 2.6);
      if (k === 'barF') { var d = sub(j.W, j.W2), n = Math.sqrt(d[0] * d[0] + d[1] * d[1]) || 1, e = [d[0] / n * 7, d[1] / n * 7]; return seg(sub(j.W2, e), add(j.W, e)) + circ(sub(j.W2, e), 2.2) + circ(add(j.W, e), 2.2); }
      if (k === 'dbF') return circ(j.W, 3.2) + circ(j.W2, 3.2);
      if (k === 'cable') return seg(xy, j.W);
      if (k === 'cable2') return seg(xy, j.W2);
      if (k === 'cableA') return seg(xy, j.A);
      if (k === 'rope') { var mid = [(j.W[0] + j.W2[0]) / 2, (j.W[1] + j.W2[1]) / 2], c = add(mid, dir(p.rope || 90, 52)); return 'M' + pt(j.W) + 'Q' + pt(c) + ' ' + pt(j.W2); }
      if (k === 'wave') { var w = p.wave || 0, m1 = [j.W[0] + (xy[0] - j.W[0]) / 3, j.W[1] + w * 9], m2 = [j.W[0] + (xy[0] - j.W[0]) * 2 / 3, xy[1] - w * 9]; return 'M' + pt(j.W) + 'C' + pt(m1) + ' ' + pt(m2) + ' ' + pt(xy); }
      return '';
    }).join('');
  }

  /* ---------- movements ---------- */
  var BB_BACK = { ua: 150, fa: -60 }; // holding a bar on the back (absolute, torso upright)
  var SQ_DOWN = { th: 12, sh: 112 };
  function bench(x, y, w) { return rect(x, y, w, 3) + seg([x + 3, y + 3], [x + 3, y + 13]) + seg([x + w - 3, y + 3], [x + w - 3, y + 13]); }
  var MOVES = {
    squat_back: { anchor: 'A', eq: 'bbk', frames: [{ t: -88, uaR: 240, faR: 30 }, { t: -55, uaR: 240, faR: 30, th: 12, sh: 112 }] },
    squat_front: { anchor: 'A', eq: 'bar', frames: [{ t: -88, uaR: 80, faR: -60 }, { t: -66, uaR: 80, faR: -60, th: 12, sh: 112 }] },
    squat_goblet: { anchor: 'A', eq: 'db', frames: [{ t: -88, uaR: 160, faR: -10 }, { t: -66, uaR: 160, faR: -10, th: 12, sh: 112 }] },
    squat_bw: { anchor: 'A', frames: [{ t: -88, ua: 85, fa: 85 }, { t: -58, ua: 0, fa: 0, th: 12, sh: 112 }] },
    hack_squat: { anchor: 'A', eq: '', props: 'hack', frames: [{ t: -100, uaR: 230, faR: 20 }, { t: -100, uaR: 230, faR: 20, th: -5, sh: 95 }] },
    deadlift: { anchor: 'A', eq: 'bar', frames: [{ t: -36, ua: 95, fa: 95, th: 10, sh: 110 }, { t: -90, ua: 90, fa: 90 }] },
    power_clean: { anchor: 'A', eq: 'bar', dur: 2.4, frames: [{ t: -36, ua: 95, fa: 95, th: 10, sh: 110 }, { t: -95, ua: 90, fa: 90, ft: 25 }, { t: -86, uaR: 80, faR: -60, th: 40, sh: 104 }, { t: -88, uaR: 80, faR: -60 }] },
    hinge: { anchor: 'A', eq: 'bar', frames: [{ t: -90, ua: 90, fa: 90, th: 92 }, { t: -10, ua: 92, fa: 92, th: 72, sh: 96 }] },
    good_morning: { anchor: 'A', eq: 'bbk', frames: [{ t: -90, uaR: 240, faR: 30, th: 92 }, { t: -12, uaR: 240, faR: 30, th: 72, sh: 96 }] },
    kb_swing: { anchor: 'A', eq: 'kb', frames: [{ t: -25, ua: 115, fa: 115, th: 45, sh: 100 }, { t: -92, ua: -8, fa: -8 }] },
    pull_through: { anchor: 'A', eq: 'cable:-34,0', frames: [{ t: -15, ua: 105, fa: 120, th: 50, sh: 100 }, { t: -90, ua: 95, fa: 95 }] },
    back_ext: { anchor: 'H', props: 'hyper', frames: [{ t: 70, th: 135, sh: 135, ft: 45, uaR: 150, faR: -20 }, { t: -45, th: 135, sh: 135, ft: 45, uaR: 150, faR: -20 }] },
    row: { anchor: 'A', eq: 'bar', frames: [{ t: -22, ua: 90, fa: 90, th: 75, sh: 100 }, { t: -22, ua: -150, fa: 92, th: 75, sh: 100 }] },
    row_db: { anchor: 'A', eq: 'db', props: 'rowBench', frames: [{ t: -12, ua: 90, fa: 90, ua2: 70, fa2: 90, th: 85, sh: 95 }, { t: -12, ua: -150, fa: 95, ua2: 70, fa2: 90, th: 85, sh: 95 }] },
    row_seated: { anchor: 'H', eq: 'cable:58,-22', props: 'floorSeat', frames: [{ t: -72, ua: 2, fa: 2, th: 0, sh: 8, ft: -80 }, { t: -96, ua: 150, fa: 8, th: 0, sh: 8, ft: -80 }] },
    row_inverted: { anchor: 'W', props: 'pullbar', floorAt: 'A', frames: [{ t: 196, ua: -88, fa: -88, th: 16, sh: 16, ft: -70 }, { t: 192, ua: 120, fa: -70, th: 12, sh: 12, ft: -75 }] },
    pulldown: { anchor: 'H', eq: 'db cable:-2,-78', props: 'seat', frames: [{ t: -95, ua: -82, fa: -86, th: 0, sh: 90 }, { t: -100, ua: 110, fa: -82, th: 0, sh: 90 }] },
    straight_pulldown: { anchor: 'A', eq: 'cable:46,-82', frames: [{ t: -78, ua: -38, fa: -38, th: 95, sh: 88 }, { t: -78, ua: 82, fa: 82, th: 95, sh: 88 }] },
    face_pull: { anchor: 'A', eq: 'cable:56,-70', frames: [{ t: -88, ua: -12, fa: -12 }, { t: -92, ua: 182, fa: -32 }] },
    pushdown: { anchor: 'A', eq: 'cable:24,-104', frames: [{ t: -84, ua: 96, fa: -42 }, { t: -84, ua: 96, fa: 84 }] },
    oh_ext: { anchor: 'A', eq: 'cable:-34,-62', frames: [{ t: -68, ua: -52, fa: 158, th: 100, sh: 82, th2: 70, sh2: 105 }, { t: -68, ua: -52, fa: -48, th: 100, sh: 82, th2: 70, sh2: 105 }] },
    kickback: { anchor: 'A', eq: 'db', frames: [{ t: -15, ua: 180, fa: 90, th: 78, sh: 98 }, { t: -15, ua: 182, fa: 182, th: 78, sh: 98 }] },
    skull: { anchor: 'H', eq: 'ez', props: 'flatBench', frames: [{ t: 180, hd: 180, ua: -112, fa: -112, th: 15, sh: 95 }, { t: 180, hd: 180, ua: -112, fa: 160, th: 15, sh: 95 }] },
    bench: { anchor: 'H', eq: 'bar', props: 'flatBench', frames: [{ t: 180, hd: 180, ua: -90, fa: -90, th: 18, sh: 95 }, { t: 180, hd: 180, ua: 62, fa: -95, th: 18, sh: 95 }] },
    bench_incline: { anchor: 'H', eq: 'bar', props: 'inclineBench', frames: [{ t: 212, hd: 212, ua: -84, fa: -84, th: 12, sh: 96 }, { t: 212, hd: 212, ua: 82, fa: -82, th: 12, sh: 96 }] },
    bench_decline: { anchor: 'H', eq: 'bar', props: 'declineBench', frames: [{ t: 162, hd: 162, ua: -96, fa: -96, th: -18, sh: 60 }, { t: 162, hd: 162, ua: 45, fa: -100, th: -18, sh: 60 }] },
    press_seated: { anchor: 'H', eq: 'db', props: 'chair', frames: [{ t: -95, ua: 150, fa: 2, th: 0, sh: 90 }, { t: -95, ua: 2, fa: 2, th: 0, sh: 90 }] },
    press_seated_incline: { anchor: 'H', eq: 'db', props: 'chair', frames: [{ t: -110, ua: 150, fa: -20, th: 0, sh: 90 }, { t: -110, ua: -28, fa: -28, th: 0, sh: 90 }] },
    ohp: { anchor: 'A', eq: 'bar', frames: [{ t: -90, ua: 72, fa: -88 }, { t: -90, ua: -86, fa: -88 }] },
    ohp_seated: { anchor: 'H', eq: 'db', props: 'chair', frames: [{ t: -92, ua: 72, fa: -88, th: 0, sh: 90 }, { t: -92, ua: -86, fa: -88, th: 0, sh: 90 }] },
    hspu: { anchor: 'W', view: 'front', floorAt: 'W', frames: [{ t: 90, hd: 90, ua: 130, fa: 118, th: -88, sh: -90, ft: 0 }, { t: 90, hd: 90, ua: 180, fa: 95, th: -88, sh: -90, ft: 0 }] },
    curl: { anchor: 'A', eq: 'db', frames: [{ ua: 88, fa: 88 }, { ua: 86, fa: -72 }] },
    curl_cable: { anchor: 'A', eq: 'cable:14,0', frames: [{ ua: 88, fa: 88 }, { ua: 86, fa: -72 }] },
    curl_preacher: { anchor: 'H', eq: 'db', props: 'preacher', frames: [{ t: -72, ua: 48, fa: 30, th: 0, sh: 90 }, { t: -72, ua: 48, fa: -100, th: 0, sh: 90 }] },
    curl_incline: { anchor: 'H', eq: 'db', props: 'inclineBench', frames: [{ t: 225, hd: 225, ua: 100, fa: 100, th: 8, sh: 96 }, { t: 225, hd: 225, ua: 100, fa: -45, th: 8, sh: 96 }] },
    curl_conc: { anchor: 'H', eq: 'db', props: 'chair', frames: [{ t: -55, ua: 96, fa: 96, th: -5, sh: 95 }, { t: -55, ua: 96, fa: -40, th: -5, sh: 95 }] },
    dips: { anchor: 'W', view: 'front', props: 'dipbarF', frames: [{ ua: 60, fa: 82 }, { ua: -20, fa: 110 }] },
    bench_dips: { anchor: 'W', props: 'dipBench', floorAt: 'A', frames: [{ t: -88, ua: 112, fa: 96, th: 0, sh: 90 }, { t: -88, ua: 152, fa: 58, th: 5, sh: 88 }] },
    pushup: { anchor: 'W', floor: 1.5, frames: [{ t: -23, ua: 90, fa: 90, th: 157, sh: 157, ft: 112 }, { t: -5, ua: 200, fa: 45, th: 175, sh: 175, ft: 96 }] },
    pushup_incline: { anchor: 'W', props: 'handBench', floorAt: 'T', frames: [{ t: -42, ua: 90, fa: 90, th: 138, sh: 138, ft: 95 }, { t: -25, ua: 200, fa: 45, th: 155, sh: 155, ft: 95 }] },
    pushup_decline: { anchor: 'W', floor: 1.5, props: 'feetBench', frames: [{ t: 6, ua: 90, fa: 90, th: 186, sh: 186, ft: 100 }, { t: 18, ua: 200, fa: 45, th: 198, sh: 198, ft: 100 }] },
    pullup: { anchor: 'W', view: 'front', props: 'pullbarF', frames: [{ ua: -60, fa: -60 }, { ua: 15, fa: -90 }] },
    leg_raise: { anchor: 'W', props: 'pullbar', frames: [{ ua: -72, fa: -72, th: 92, sh: 92 }, { t: -96, ua: -66, fa: -66, th: -4, sh: -4 }] },
    crunch: { anchor: 'H', floor: 3.5, frames: [{ t: 180, hd: 180, ua: -140, fa: 165, th: -52, sh: 72, ft: 0 }, { t: 214, hd: 214, ua: -106, fa: 199, th: -52, sh: 72, ft: 0 }] },
    crunch_rev: { anchor: 'S', floor: 3.5, frames: [{ t: 180, hd: 180, ua: 4, fa: 2, th: -52, sh: 72, ft: 0 }, { t: 160, hd: 180, ua: 4, fa: 2, th: -125, sh: -30, ft: -60 }] },
    crunch_cable: { anchor: 'K', floor: 2, eq: 'cable:20,-76', frames: [{ t: -80, uaR: 60, faR: -80, th: 90, sh: 180, ft: 180 }, { t: 15, uaR: 60, faR: -80, th: 90, sh: 180, ft: 180 }] },
    twist: { anchor: 'H', view: 'front', floor: 4, frames: [{ t: -72, ua: 40, fa: 20, ua2: 72, fa2: 24, th: 30, sh: 100, th2: 150, sh2: 80 }, { t: -108, ua: 108, fa: 156, ua2: 140, fa2: 160, th: 30, sh: 100, th2: 150, sh2: 80 }] },
    rollout: { anchor: 'K', floor: 2, eq: 'roller', frames: [{ t: -22, ua: 90, fa: 90, th: 90, sh: 180, ft: 180 }, { t: -6, ua: 16, fa: 16, th: 150, sh: 180, ft: 180 }] },
    mountain: { anchor: 'W', floor: 1.5, dur: 1.1, frames: [{ t: -20, ua: 90, fa: 90, th: 30, sh: 115, ft: 90, th2: 160, sh2: 160, ft2: 110 }, { t: -20, ua: 90, fa: 90, th: 160, sh: 160, ft: 110, th2: 30, sh2: 115, ft2: 90 }] },
    superman: { anchor: 'H', floor: 3.5, frames: [{ t: 180, hd: 180, ua: 180, fa: 180, th: 0, sh: 0, ft: 90 }, { t: 194, hd: 200, ua: 196, fa: 196, th: -10, sh: -10, ft: 80 }] },
    plank: { anchor: 'E', floor: 1.5, dur: 2.6, frames: [{ t: -8, ua: 90, fa: 0, th: 172, sh: 172, ft: 100 }, { t: -11, ua: 90, fa: 0, th: 169, sh: 169, ft: 100 }] },
    side_plank: { anchor: 'E', floor: 1.5, dur: 2.6, frames: [{ t: -16, ua: 90, fa: 0, ua2: -90, fa2: -90, th: 164, sh: 164, ft: 100 }, { t: -11, ua: 90, fa: 0, ua2: -90, fa2: -90, th: 169, sh: 169, ft: 100 }] },
    bridge: { anchor: 'A', floor: 2.5, frames: [{ t: 180, hd: 180, ua: 4, fa: 2, th: -48, sh: 70 }, { t: 160, hd: 170, ua: 4, fa: 2, th: -8, sh: 92 }] },
    bridge_single: { anchor: 'A', floor: 2.5, frames: [{ t: 180, hd: 180, ua: 4, fa: 2, th: -48, sh: 70, th2: -48, sh2: -48 }, { t: 160, hd: 170, ua: 4, fa: 2, th: -8, sh: 92, th2: -20, sh2: -20 }] },
    hip_thrust: { anchor: 'A', floor: 2.5, eq: 'hipbar', props: 'thrustBench', frames: [{ t: 204, hd: 204, ua: 100, fa: 60, th: -42, sh: 84 }, { t: 180, hd: 180, ua: 100, fa: 60, th: -2, sh: 92 }] },
    lunge: { anchor: 'A', eq: 'db', frames: [{ t: -88, ua: 90, fa: 90, th: 72, sh: 100, th2: 110, sh2: 118, ft2: 30 }, { t: -86, ua: 90, fa: 90, th: 8, sh: 96, th2: 100, sh2: 180, ft2: 90 }] },
    lunge_bb: { anchor: 'A', eq: 'bbk', frames: [{ t: -88, uaR: 240, faR: 30, th: 72, sh: 100, th2: 110, sh2: 118, ft2: 30 }, { t: -86, uaR: 240, faR: 30, th: 8, sh: 96, th2: 100, sh2: 180, ft2: 90 }] },
    lunge_bw: { anchor: 'A', frames: [{ t: -88, ua: 120, fa: 40, th: 72, sh: 100, th2: 110, sh2: 118, ft2: 30 }, { t: -86, ua: 120, fa: 40, th: 8, sh: 96, th2: 100, sh2: 180, ft2: 90 }] },
    split_squat: { anchor: 'A', eq: 'db', props: 'rearBench', frames: [{ t: -86, ua: 90, fa: 90, th: 70, sh: 102, th2: 112, sh2: 196, ft2: 180 }, { t: -82, ua: 90, fa: 90, th: 10, sh: 100, th2: 96, sh2: 200, ft2: 180 }] },
    step_up: { anchor: 'A', eq: 'db', floor: 22, props: 'box', frames: [{ t: -76, ua: 90, fa: 90, th: 18, sh: 102, th2: 112, sh2: 104 }, { t: -90, ua: 90, fa: 90, th: 90, sh: 90, th2: 30, sh2: 120 }] },
    box_jump: { anchor: 'A', floor: 2.5, props: 'jumpBox', dur: 2.2, closed: false, frames: [
      { t: -88, ua: 90, fa: 90 }, { t: -55, ua: 140, fa: 140, th: 20, sh: 108 }, { t: -80, ua: -60, fa: -60, th: 40, sh: 110, ft: 30, x: 14, y: -30 },
      { t: -60, ua: 10, fa: 10, th: 20, sh: 108, x: 30, y: -20 }, { t: -88, ua: 90, fa: 90, x: 30, y: -20 }] },
    calf: { anchor: 'T', floor: 2.5, eq: 'db', frames: [{ ft: 0 }, { ft: 36 }] },
    calf_bb: { anchor: 'T', floor: 2.5, eq: 'bbk', frames: [{ uaR: 240, faR: 30, ft: 0 }, { uaR: 240, faR: 30, ft: 36 }] },
    calf_seated: { anchor: 'T', floor: 2.5, props: 'calfSeat', eq: 'padK', frames: [{ t: -92, th: 0, sh: 90, ft: 0, ua: 55, fa: 15 }, { t: -92, th: 0, sh: 90, ft: 34, ua: 55, fa: 15 }] },
    leg_press: { anchor: 'H', props: 'pressSeat', eq: '', frames: [{ t: -150, hd: -110, ua: 70, fa: 60, th: -92, sh: -2, ft: -92 }, { t: -150, hd: -110, ua: 70, fa: 60, th: -42, sh: -40, ft: -130 }] },
    leg_ext: { anchor: 'H', props: 'chair', eq: 'pad', frames: [{ t: -95, ua: 95, fa: 80, th: 0, sh: 90, ft: 0 }, { t: -95, ua: 95, fa: 80, th: -2, sh: -2, ft: -92 }] },
    leg_curl: { anchor: 'H', props: 'proneBench', eq: 'pad', frames: [{ t: 180, hd: 190, ua: 130, fa: 180, th: 0, sh: 0, ft: 90 }, { t: 180, hd: 190, ua: 130, fa: 180, th: 0, sh: -100, ft: -10 }] },
    leg_curl_seated: { anchor: 'H', props: 'chair', eq: 'pad', frames: [{ t: -100, ua: 95, fa: 80, th: 0, sh: 2, ft: -88 }, { t: -100, ua: 95, fa: 80, th: 0, sh: 100, ft: 10 }] },
    abduct: { anchor: 'H', view: 'front', props: 'seatFront', frames: [{ t: -90, th: 92, sh: 90, ua: 120, fa: 90 }, { t: -90, th: 62, sh: 64, ua: 120, fa: 90 }] },
    adduct: { anchor: 'H', view: 'front', props: 'seatFront', frames: [{ t: -90, th: 62, sh: 64, ua: 120, fa: 90 }, { t: -90, th: 92, sh: 90, ua: 120, fa: 90 }] },
    lateral: { anchor: 'A', view: 'front', floor: 2.5, eq: 'dbF', frames: [{ ua: 82, fa: 84 }, { ua: -4, fa: -6 }] },
    lateral_cable: { anchor: 'A', view: 'front', floor: 2.5, eq: 'cable:-12,2', frames: [{ ua: 82, fa: 84 }, { ua: -4, fa: -6 }] },
    front_raise: { anchor: 'A', eq: 'db', frames: [{ ua: 86, fa: 86 }, { ua: -6, fa: -6 }] },
    fly: { anchor: 'A', view: 'front', floor: 2.5, eq: 'dbF', frames: [{ ua: -12, fa: -6 }, { ua: 66, fa: 140 }] },
    fly_cable: { anchor: 'A', view: 'front', floor: 2.5, eq: 'cable:44,-92 cable2:-44,-92', frames: [{ ua: -28, fa: -18 }, { ua: 66, fa: 140 }] },
    fly_low: { anchor: 'A', view: 'front', floor: 2.5, eq: 'cable:44,0 cable2:-44,0', frames: [{ ua: 52, fa: 48 }, { ua: -10, fa: -150 }] },
    rear_fly: { anchor: 'A', view: 'front', floor: 2.5, eq: 'dbF', frames: [{ ua: 66, fa: 140 }, { ua: -10, fa: -4 }] },
    shrug: { anchor: 'A', view: 'front', floor: 2.5, eq: 'barF', frames: [{ lift: 0, ua: 96, fa: 94 }, { lift: 5, ua: 96, fa: 94 }] },
    shrug_db: { anchor: 'A', view: 'front', floor: 2.5, eq: 'dbF', frames: [{ lift: 0, ua: 92, fa: 90 }, { lift: 5, ua: 92, fa: 90 }] },
    upright: { anchor: 'A', view: 'front', floor: 2.5, eq: 'barF', frames: [{ ua: 102, fa: 98 }, { ua: -24, fa: 168 }] },
    upright_db: { anchor: 'A', view: 'front', floor: 2.5, eq: 'dbF', frames: [{ ua: 102, fa: 98 }, { ua: -24, fa: 168 }] },
    upright_cable: { anchor: 'A', view: 'front', floor: 2.5, eq: 'barF cable:0,2', frames: [{ ua: 102, fa: 98 }, { ua: -24, fa: 168 }] },
    chop: { anchor: 'A', view: 'front', floor: 2.5, eq: 'cable:52,-96', frames: [{ t: -96, ua: -42, fa: -42, ua2: -14, fa2: -40, th: 78, sh: 92 }, { t: -84, ua: 132, fa: 140, ua2: 120, fa2: 132, th: 78, sh: 92 }] },
    pullover: { anchor: 'H', eq: 'db', props: 'pullBench', frames: [{ t: 172, hd: 172, ua: -88, fa: -88, th: 40, sh: 92 }, { t: 172, hd: 172, ua: 192, fa: 194, th: 40, sh: 92 }] },
    high_pull: { anchor: 'A', eq: 'kb', frames: [{ t: -48, ua: 95, fa: 95, th: 32, sh: 106 }, { t: -90, ua: -168, fa: 22 }] },
    kick_cable: { anchor: 'A2', eq: 'cableA:30,0', frames: [{ t: -72, ua: 25, fa: 0, th: 96, sh: 90, th2: 90, sh2: 90 }, { t: -66, ua: 25, fa: 0, th: 142, sh: 150, th2: 90, sh2: 90 }] },
    kick_quad: { anchor: 'K2', floor: 2, frames: [{ t: 0, hd: -15, ua: 90, fa: 90, th: 90, sh: 180, ft: 180, th2: 90, sh2: 180, ft2: 180 }, { t: 0, hd: -15, ua: 90, fa: 90, th: 182, sh: -90, ft: 0, th2: 90, sh2: 180, ft2: 180 }] },
    farmers: { anchor: 'H', floorAt: 'A', eq: 'db', dur: 1.3, frames: [{ t: -90, ua: 90, fa: 90, th: 70, sh: 85, th2: 110, sh2: 115 }, { t: -90, ua: 90, fa: 90, th: 110, sh: 115, th2: 70, sh2: 85 }] },
    walk: { anchor: 'H', floorAt: 'A', dur: 1.2, frames: [{ t: -88, ua: 108, fa: 100, ua2: 72, fa2: 55, th: 70, sh: 85, th2: 112, sh2: 118, ft2: 25 }, { t: -88, ua: 72, fa: 55, ua2: 108, fa2: 100, th: 112, sh: 118, ft: 25, th2: 70, sh2: 85, ft2: 0 }] },
    run: { anchor: 'H', floorAt: 'A2', dur: 0.8, frames: [{ t: -78, y: -3, ua: 125, fa: 45, ua2: 58, fa2: -35, th: 42, sh: 100, th2: 128, sh2: 172, ft2: 60 }, { t: -78, y: 0, ua: 58, fa: -35, ua2: 125, fa2: 45, th: 128, sh: 172, ft: 60, th2: 42, sh2: 100, ft2: 0 }] },
    treadmill_walk: { anchor: 'H', floorAt: 'A', props: 'treadmill', dur: 1.2, frames: [{ t: -84, ua: 40, fa: 10, ua2: 40, fa2: 10, th: 70, sh: 85, th2: 112, sh2: 118, ft2: 25 }, { t: -84, ua: 40, fa: 10, ua2: 40, fa2: 10, th: 112, sh: 118, ft: 25, th2: 70, sh2: 85, ft2: 0 }] },
    treadmill: { anchor: 'H', floorAt: 'A2', props: 'treadmill', dur: 0.8, frames: [{ t: -78, y: -3, ua: 125, fa: 45, ua2: 58, fa2: -35, th: 42, sh: 100, th2: 128, sh2: 172, ft2: 60 }, { t: -78, y: 0, ua: 58, fa: -35, ua2: 125, fa2: 45, th: 128, sh: 172, ft: 60, th2: 42, sh2: 100, ft2: 0 }] },
    stairs: { anchor: 'H', props: 'stairs', dur: 1.2, frames: [{ t: -80, ua: 40, fa: 0, th: 20, sh: 100, th2: 95, sh2: 95 }, { t: -80, ua: 40, fa: 0, th: 95, sh: 95, th2: 20, sh2: 100 }] },
    rope: { anchor: 'A', floor: 2.5, eq: 'rope', dur: 0.9, closed: false, frames: [
      { ua: 100, fa: 30, ft: 10, y: 0, rope: 90 }, { ua: 100, fa: 30, ft: 30, y: -6, rope: 0 }, { ua: 100, fa: 30, ft: 30, y: -8, rope: -90 }, { ua: 100, fa: 30, ft: 20, y: -4, rope: -180 }, { ua: 100, fa: 30, ft: 10, y: 0, rope: -270 }] },
    battle: { anchor: 'A', floor: 2.5, eq: 'wave:70,-4', dur: 0.8, frames: [{ t: -70, th: 30, sh: 108, ua: 20, fa: -10, ua2: 55, fa2: 30, wave: -1 }, { t: -70, th: 30, sh: 108, ua: 55, fa: 30, ua2: 20, fa2: -10, wave: 1 }] },
    sled: { anchor: 'H', floorAt: 'A2', props: 'sled', dur: 1, frames: [{ t: -32, ua: -8, fa: -8, th: 40, sh: 110, th2: 140, sh2: 160, ft2: 60 }, { t: -32, ua: -8, fa: -8, th: 140, sh: 160, ft: 60, th2: 40, sh2: 110 }] },
    bike: { anchor: 'H', props: 'bike', dur: 1, closed: false, bike: true },
    elliptical: { anchor: 'H', props: 'ellip', dur: 1.3, closed: false, ellip: true },
    rower: { anchor: 'A', props: 'rower', eq: 'cable:18,-14', dur: 1.8, frames: [{ t: -62, ua: 8, fa: 8, th: -48, sh: 62, ft: -60 }, { t: -112, ua: 152, fa: 8, th: 2, sh: 4, ft: -85 }] },
    stand: { anchor: 'A', frames: [{ ua: 90, fa: 90 }, { ua: 80, fa: 70 }] }
  };
  /* pedalling and elliptical: key poses from IK around a crank */
  (function () {
    var bike = [], ell = [], i, a, H = [0, 0];
    for (i = 0; i <= 6; i++) {
      a = i * 60;
      var c = [12, 30], p1 = add(c, dir(a, 7.5)), p2 = add(c, dir(a + 180, 7.5));
      var l1 = ik(H, p1, L.th, L.sh, -1), l2 = ik(H, p2, L.th, L.sh, -1);
      bike.push({ t: -62, ua: 2, fa: 30, th: l1[0], sh: l1[1], ft: 10, th2: l2[0], sh2: l2[1], ft2: 10 });
      var e1 = [10 + Math.cos(a * R) * 11, 36 + Math.sin(a * R) * 3.5], e2 = [10 + Math.cos((a + 180) * R) * 11, 36 + Math.sin((a + 180) * R) * 3.5];
      var m1 = ik(H, e1, L.th, L.sh, -1), m2 = ik(H, e2, L.th, L.sh, -1);
      ell.push({ t: -86, ua: 40 + Math.cos(a * R) * 25, fa: -20, ua2: 40 - Math.cos(a * R) * 25, fa2: -20, th: m1[0], sh: m1[1], ft: 0, th2: m2[0], sh2: m2[1], ft2: 0 });
    }
    MOVES.bike.frames = bike; MOVES.elliptical.frames = ell;
  })();

  /* static equipment around the figure: built from the first frame (j = anchored joints) */
  var PROPS = {
    flatBench: function (j) { return bench(j.S[0] - 10, j.H[1] + 3, j.H[0] - j.S[0] + 18); },
    proneBench: function (j) { return bench(j.S[0] - 6, j.H[1] + 3, j.H[0] - j.S[0] + 14); },
    inclineBench: function (j) { var a = add(j.H, [2, 4]), b = add(j.S, dir(j.tt + 90, 4)); b = add(b, dir(j.tt, 4)); return seg(a, b) + seg([j.H[0] - 4, j.H[1] + 4], [j.H[0] + 8, j.H[1] + 4]) + seg([j.H[0] + 2, j.H[1] + 4], [j.H[0] + 2, j.H[1] + 18]); },
    declineBench: function (j) { var a = add(j.H, [6, 4]), b = add(j.S, [-4, 5]); return seg(a, b) + seg([a[0] - 4, a[1]], [a[0] - 4, a[1] + 14]) + seg([b[0] + 4, b[1]], [b[0] + 4, b[1] + 8]); },
    pullBench: function (j) { return bench(j.S[0] - 6, j.S[1] + 3, 22); },
    thrustBench: function (j) { return bench(j.S[0] - 16, j.S[1] + 2, 16); },
    chair: function (j) { return seg([j.H[0] - 6, j.H[1] + 4], [j.H[0] + 12, j.H[1] + 4]) + seg([j.H[0] - 6, j.H[1] + 4], [j.H[0] - 9, j.H[1] - 26]) + seg([j.H[0] + 3, j.H[1] + 4], [j.H[0] + 3, j.H[1] + 22]); },
    seat: function (j) { return seg([j.H[0] - 6, j.H[1] + 4], [j.H[0] + 12, j.H[1] + 4]) + seg([j.H[0] + 3, j.H[1] + 4], [j.H[0] + 3, j.H[1] + 22]) + circ([j.K[0], j.K[1] - 4], 2.4); },
    seatFront: function (j) { return rect(j.H[0] - 12, j.H[1] - 2, 24, 5) + seg([j.H[0], j.H[1] + 3], [j.H[0], j.H[1] + 30]); },
    calfSeat: function (j) { return seg([j.H[0] - 6, j.H[1] + 4], [j.H[0] + 10, j.H[1] + 4]) + seg([j.H[0] + 2, j.H[1] + 4], [j.H[0] + 2, j.A[1] + 2]) + rect(j.T[0] - 6, j.A[1] + 1, 10, 2.5); },
    floorSeat: function (j) { return seg([j.H[0] - 8, j.H[1] + 4], [j.H[0] + 8, j.H[1] + 4]) + seg([j.T[0] + 2, j.T[1] - 8], [j.T[0] + 2, j.T[1] + 6]) + circ([58, -22], 2.5); },
    pressSeat: function (j) { var b = add(j.H, dir(-150, 26)); return seg(add(j.H, [4, 4]), add(b, [2, 5])) + seg(add(j.H, [0, 4]), add(j.H, [0, 22])); },
    preacher: function (j) { return seg(add(j.S, [2, 6]), add(j.E, [3, 5])) + seg(add(j.E, [3, 5]), [j.E[0] + 3, j.H[1] + 22]) + seg([j.H[0] - 6, j.H[1] + 4], [j.H[0] + 8, j.H[1] + 4]); },
    hyper: function (j) { return circ(add(j.H, [3, 4]), 3) + circ(add(j.A, [3, 2]), 2.4) + seg(add(j.H, [3, 7]), add(j.A, [3, 5])) + seg(add(j.H, [3, 7]), [j.H[0] + 3, j.A[1] + 16]); },
    rowBench: function (j) { return bench(j.W2[0] - 8, j.W2[1] + 1, 26); },
    rearBench: function (j) { return bench(j.T2[0] - 12, j.T2[1] + 3, 16); },
    handBench: function (j) { return bench(j.W[0] - 8, j.W[1] + 2, 16); },
    feetBench: function (j) { return bench(j.T[0] - 8, j.T[1] + 2, 16); },
    dipBench: function (j) { return bench(j.W[0] - 14, j.W[1] + 1, 18); },
    dipbar: function (j) { return circ(j.W, 2) + seg([j.W[0], j.W[1] + 2], [j.W[0], j.W[1] + 48]); },
    dipbarF: function (j) { return seg(j.W, add(j.W, [0, 66])) + seg(j.W2, add(j.W2, [0, 66])); },
    pullbarF: function (j) { return seg([j.W2[0] - 10, j.W[1]], [j.W[0] + 10, j.W[1]]); },
    pullbar: function (j) { return circ(j.W, 2.2) + seg([j.W[0] - 16, j.W[1]], [j.W[0] - 2.2, j.W[1]]); },
    box: function (j) { return rect(j.A[0] - 8, j.A[1] + 2.5, 22, 19.5); },
    jumpBox: function (j) { return rect(j.A[0] + 20, j.A[1] - 17.5, 24, 20); },
    hack: function (j) { return seg(add(j.A, [-10, 2]), add(j.A, [-34, -62])); },
    treadmill: function (j) { return rect(j.A[0] - 34, j.A[1] + 2.5, 64, 4) + seg([j.A[0] + 30, j.A[1] + 2.5], [j.A[0] + 36, j.A[1] - 44]) + seg([j.A[0] + 36, j.A[1] - 44], [j.A[0] + 26, j.A[1] - 44]); },
    stairs: function (j) { var x = j.A2[0] - 14, y = j.A2[1] + 2.5; return 'M' + f1(x) + ' ' + f1(y) + 'h12v-9h12v-9h12v-9h12'; },
    sled: function (j) { var w = j.W; return rect(w[0] + 1, w[1] - 3, 4, 26) + seg([w[0] - 4, j.A2[1] + 2.5], [w[0] + 22, j.A2[1] + 2.5]) + rect(w[0] + 5, j.A2[1] - 8, 14, 10); },
    bike: function (j) { var c = [12, 30]; return circ(c, 7.5) + seg([-6, 4], [6, 4]) + seg([0, 4], c) + seg(c, [c[0] + 4, c[1] + 10]) + seg([c[0] - 14, c[1] + 10], [c[0] + 18, c[1] + 10]) + seg([0, 4], [30, -20]) + seg([30, -20], [36, -20]); },
    ellip: function (j) { return 'M-6 40h40' + seg([30, 40], [36, -12]) + seg([36, -12], [26, -6]); },
    rower: function (j) { return seg([j.H[0] - 40, j.H[1] + 6], [j.A[0] + 22, j.A[1] + 6]) + circ([j.A[0] + 18, j.A[1] - 14], 7) + rect(j.H[0] - 6, j.H[1] + 2, 12, 3); }
  };
  /* static props need the sampled extents of the props too, so the viewBox fits them */
  function pathBox(d) {
    var n = d.match(/-?\d+(\.\d+)?/g) || [], cmds = d.replace(/[^MLHVhvaAQCzZml]/g, ''), b = [1e9, 1e9, -1e9, -1e9];
    // cheap: absolute M/L/Q/C pairs only; relative pieces get a margin below
    var re = /[MLQC]\s*(-?[\d.]+)\s+(-?[\d.]+)/g, m;
    while ((m = re.exec(d))) { var x = +m[1], y = +m[2]; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
    if (/[hva]/.test(cmds)) { b[0] -= 2; b[2] += 66; b[3] += 22; b[1] -= 28; }
    return n.length ? b : null;
  }

  /* ---------- build ---------- */
  function poseAt(mv, k) { var o = {}, d = DEF[mv.view || 'side'], key; for (key in d) o[key] = d[key]; var f = mv.frames[k]; for (key in f) o[key] = f[key]; return o; }
  function lerp(a, b, s) {
    var o = {}, k;
    for (k in a) o[k] = (typeof a[k] === 'number' && typeof b[k] === 'number') ? a[k] + (b[k] - a[k]) * s : a[k];
    for (k in b) if (!(k in o)) o[k] = b[k];
    return o;
  }
  function frameJoints(mv, p) {
    var q = resolve(p), j = (mv.view === 'front' ? jointsFront : jointsSide)(q), k;
    var off = mv.anchorAt || [0, 0], an = j[mv.anchor || 'H'];
    var dx = off[0] - an[0] + (q.x || 0), dy = off[1] - an[1] + (q.y || 0);
    for (k in j) j[k] = [j[k][0] + dx, j[k][1] + dy];
    j.tt = q.t; j.p = q;
    return j;
  }
  /* ---------- renderer: grey mannequin with volume, worked muscles in red ----------
     Limbs are thick round strokes (outline + fill) grouped by width so each group is one morphing path.
     Muscles are short strokes laid along a limb on its front/back side (side view) or centre/inner/outer (front view). */
  var COL = { out: '#8a9197', fill: '#d3d7da', fout: '#9ca3a9', ffill: '#b8bec3', mus: '#e0473c', fmus: '#ea8c84', eq: '#2e3337', eqFill: '#454c52', prop: '#3b4146', floor: '#dde2e5' };
  var WID = { torso: 12.5, torsoF: 14.5, th: 8.6, sh: 6.2, ua: 6, fa: 5, ft: 3.8, neck: 4.4, sh2: 9, hip: 10 };
  /* muscle codes per movement */
  var MUS = {
    squat_back: 'Q G', squat_front: 'Q G', squat_goblet: 'Q G', squat_bw: 'Q G', hack_squat: 'Q G',
    deadlift: 'G H B Q', power_clean: 'G H T Q', hinge: 'H G B', good_morning: 'H B G', kb_swing: 'G H', pull_through: 'G H', back_ext: 'B G H',
    row: 'L T Bi', row_db: 'L T Bi', row_seated: 'L T Bi', row_inverted: 'L T Bi', pulldown: 'L Bi', straight_pulldown: 'L', face_pull: 'D T',
    pushdown: 'Tr', oh_ext: 'Tr', kickback: 'Tr', skull: 'Tr',
    bench: 'P Tr D', bench_incline: 'P D Tr', bench_decline: 'P Tr', press_seated: 'P Tr', press_seated_incline: 'P D', ohp: 'D Tr', ohp_seated: 'D Tr', hspu: 'D Tr',
    curl: 'Bi F', curl_cable: 'Bi F', curl_preacher: 'Bi', curl_incline: 'Bi', curl_conc: 'Bi',
    dips: 'P Tr', bench_dips: 'Tr', pushup: 'P Tr', pushup_incline: 'P Tr', pushup_decline: 'P D Tr', pullup: 'L Bi', leg_raise: 'A',
    crunch: 'A', crunch_rev: 'A', crunch_cable: 'A', twist: 'O A', rollout: 'A L', mountain: 'A Q', superman: 'B G', plank: 'A', side_plank: 'O A',
    bridge: 'G H', bridge_single: 'G H', hip_thrust: 'G H', lunge: 'Q G', lunge_bb: 'Q G', lunge_bw: 'Q G', split_squat: 'Q G', step_up: 'Q G', box_jump: 'Q G C',
    calf: 'C', calf_bb: 'C', calf_seated: 'C', leg_press: 'Q G', leg_ext: 'Q', leg_curl: 'H', leg_curl_seated: 'H', abduct: 'Ab', adduct: 'Ad',
    lateral: 'D', lateral_cable: 'D', front_raise: 'D', fly: 'P D', fly_cable: 'P', fly_low: 'P', rear_fly: 'D T', shrug: 'T', shrug_db: 'T',
    upright: 'D T', upright_db: 'D T', upright_cable: 'D T', chop: 'O A', pullover: 'L P', high_pull: 'D T G', kick_cable: 'G', kick_quad: 'G',
    farmers: 'F T', walk: 'Q C', run: 'Q H C', treadmill_walk: 'Q C', treadmill: 'Q H C', stairs: 'Q G', rope: 'C', battle: 'D', sled: 'Q G C',
    bike: 'Q', elliptical: 'Q G', rower: 'L H', stand: ''
  };
  /* [segment, side, from, to] — side: f front, b back, c centre, o outer, i inner; front-view variants after '|' */
  var MSPEC = {
    Q: [['th', 'f', 0.14, 0.86]], H: [['th', 'b', 0.16, 0.86]], G: [['th', 'b', -0.06, 0.3, 1.25]], C: [['sh', 'b', 0.08, 0.55]],
    P: [['torso', 'f', 0.6, 0.93]], A: [['torso', 'f', 0.1, 0.58]], L: [['torso', 'b', 0.42, 0.88]], B: [['torso', 'b', 0.04, 0.42]],
    T: [['torso', 'b', 0.88, 1.06]], O: [['torso', 'c', 0.14, 0.52]], D: [['ua', 'c', -0.04, 0.3, 1.4]], Bi: [['ua', 'f', 0.3, 0.86]], Tr: [['ua', 'b', 0.3, 0.86]],
    F: [['fa', 'c', 0.08, 0.6]], Ad: [['th', 'c', 0.1, 0.75]], Ab: [['th', 'c', 0.05, 0.6]]
  };
  var MSPEC_F = {
    Q: [['th', 'c', 0.14, 0.86]], H: [], G: [], C: [['sh', 'c', 0.1, 0.5]],
    P: [['torso', 'L', 0.68, 0.86], ['torso', 'R', 0.68, 0.86]], A: [['torso', 'c', 0.12, 0.56]], L: [['torso', 'LL', 0.42, 0.84], ['torso', 'RR', 0.42, 0.84]], B: [],
    T: [['trapL', 'c', 0, 0.75], ['trapR', 'c', 0, 0.75]], O: [['torso', 'LL', 0.14, 0.5], ['torso', 'RR', 0.14, 0.5]],
    D: [['ua', 'c', -0.06, 0.28, 1.2]], Bi: [['ua', 'c', 0.3, 0.86]], Tr: [['ua', 'o', 0.3, 0.86]], F: [['fa', 'c', 0.08, 0.6]],
    Ad: [['th', 'i', 0.08, 0.72]], Ab: [['th', 'o', 0.04, 0.6]]
  };
  function segEnds(j, front, seg, far) {
    if (seg === 'torso') return [j.H, j.S];
    if (seg === 'trapL') return [j.S, j.Sl]; if (seg === 'trapR') return [j.S, j.Sr];
    var S = front ? (far ? j.Sl : j.Sr) : j.S, H = front ? (far ? j.Hl : j.Hr) : j.H;
    if (seg === 'ua') return [S, far ? j.E2 : j.E];
    if (seg === 'fa') return far ? [j.E2, j.W2] : [j.E, j.W];
    if (seg === 'th') return [H, far ? j.K2 : j.K];
    if (seg === 'sh') return far ? [j.K2, j.A2] : [j.K, j.A];
    return null;
  }
  function lp(a, b, s) { return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s]; }
  /* one muscle stroke for one frame: returns [width, 'M..L..'] */
  function muscleSeg(j, front, sp, far) {
    var seg = sp[0], side = sp[1], e = segEnds(j, front, seg, far); if (!e) return null;
    var a = e[0], b = e[1], ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / R;
    var torso = seg === 'torso', w = torso ? (front ? WID.torsoF : WID.torso) : seg === 'trapL' || seg === 'trapR' ? WID.sh2 : WID[seg];
    var mw = w * (torso && front && side.length === 1 && side !== 'c' ? 0.42 : torso && front && side.length === 2 ? 0.22 : 0.5) * (sp[4] || 1), off = 0, n = 0;
    if (front) {
      var tn = j.tt + 90; // body's left→right axis
      if (side === 'L' || side === 'R') { n = tn; off = (side === 'R' ? 1 : -1) * w * 0.24; }
      else if (side === 'LL' || side === 'RR') { n = tn; off = (side === 'RR' ? 1 : -1) * w * 0.38; }
      else if (side === 'o' || side === 'i') { n = far ? ang + 90 : ang - 90; off = (side === 'o' ? 1 : -1) * w * 0.26; }
    } else if (side === 'f' || side === 'b') { n = torso ? ang + 90 : ang - 90; off = (side === 'f' ? 1 : -1) * w * 0.24; }
    var d = off ? dir(n, off) : [0, 0];
    return [Math.round(mw * 10) / 10, 'M' + pt(add(lp(a, b, sp[2]), d)) + 'L' + pt(add(lp(a, b, sp[3]), d))];
  }
  /* group strokes by width: { width: [pathPerFrame...] } */
  function addGroup(G, key, w, perFrame) { var k = key + '|' + w; if (!G[k]) G[k] = { w: w, key: key, d: perFrame.map(function () { return ''; }) }; perFrame.forEach(function (s, i) { G[k].d[i] += s; }); }
  function line(a, b) { return 'M' + pt(a) + 'L' + pt(b); }
  var CACHE = {}, STEPS = 9, HOLD = 2, CYC = /^(walk|run|treadmill|treadmill_walk|stairs|rope|battle|sled|farmers|mountain)$/;
  function easeIO(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function build(id, eqOverride, propOverride, still, wantData) {
    var mv = MOVES[id] || MOVES.stand, key = id + '|' + (eqOverride == null ? '' : eqOverride) + '|' + (propOverride || '') + (still ? '|s' : '');
    if (CACHE[key] && !wantData) return CACHE[key];
    var eq = eqOverride != null ? eqOverride : (mv.eq || ''), n = mv.frames.length, closed = mv.closed !== false, samples = [], i, s, h;
    // strength moves: ease in-out with a short hold at each end; cyclic cardio moves flow without holds
    var cyc = mv.bike || mv.ellip || CYC.test(id), segs = closed ? n : n - 1, steps = mv.bike || mv.ellip ? 6 : cyc ? 7 : STEPS, hold = cyc ? 0 : HOLD;
    for (i = 0; i < segs; i++) {
      var a = poseAt(mv, i), b = poseAt(mv, (i + 1) % n);
      for (h = 0; h < hold; h++) samples.push(a);
      for (s = 0; s < steps; s++) samples.push(lerp(a, b, mv.bike || mv.ellip ? s / steps : cyc ? (1 - Math.cos(Math.PI * s / steps)) / 2 : easeIO(s / steps)));
    }
    samples.push(poseAt(mv, closed ? 0 : n - 1));
    var J0 = samples.map(function (p) { return frameJoints(mv, p); }), front = mv.view === 'front';
    // a still picture shows the working position, framed exactly like the animation so nothing jumps when it starts
    var J = still ? [frameJoints(mv, poseAt(mv, n > 1 && !cyc ? 1 : 0))] : J0;
    var bx = [1e9, 1e9, -1e9, -1e9];
    function grow(p, r) { bx[0] = Math.min(bx[0], p[0] - r); bx[1] = Math.min(bx[1], p[1] - r); bx[2] = Math.max(bx[2], p[0] + r); bx[3] = Math.max(bx[3], p[1] + r); }
    var jall = J0;
    jall.forEach(function (j) { ['H', 'S', 'E', 'W', 'E2', 'W2', 'K', 'A', 'T', 'K2', 'A2', 'T2', 'Sr', 'Sl', 'Hr', 'Hl'].forEach(function (k) { if (j[k]) grow(j[k], k === 'H' || k === 'S' ? 7 : 5); }); grow(j.C, L.head + 1.5); if (eq) { grow(j.W, /bar|bbk|ez/.test(eq) ? 9 : 6); if (/bbk/.test(eq)) grow(j.S, 9); if (/hipbar/.test(eq)) grow(add(j.H, [0, -7]), 8); if (/kb/.test(eq)) grow(add(j.W, [0, 6]), 5); } });
    eq.split(' ').forEach(function (s2) { var m = s2.split(':'); if (m[1]) grow(m[1].split(',').map(Number), 3); });
    var j0 = J0[0], prop = propOverride || mv.props, propD = prop && PROPS[prop] ? PROPS[prop](j0) : '';
    var pb = propD ? pathBox(propD) : null; if (pb) { grow([pb[0], pb[1]], 2); grow([pb[2], pb[3]], 2); }
    var floorY = mv.floor != null ? (mv.anchor === 'A' || mv.anchor === 'T' || mv.anchor === 'A2' ? (mv.anchorAt || [0, 0])[1] + mv.floor : mv.floor) : null;
    if (floorY == null && mv.floorAt) floorY = Math.max.apply(null, jall.map(function (j) { return j[mv.floorAt][1]; })) + 2.5;
    if (floorY == null && (mv.anchor === 'A' || mv.anchor === 'T' || mv.anchor === 'A2')) floorY = 2.5;
    if (floorY != null) grow([bx[0], floorY + 2], 0);
    var w = bx[2] - bx[0], hh = bx[3] - bx[1], sc = Math.min(88 / w, 88 / hh, 1.25), tx = 50 - (bx[0] + w / 2) * sc, ty = 50 - (bx[1] + hh / 2) * sc;
    var dur = (cyc ? (mv.dur || 2) : (mv.dur || 2) * 1.25).toFixed(2) + 's';
    // raw data for the 3D renderer (tools/anim3d): every sampled frame's joints, equipment, props, floor, timing, worked muscles
    if (wantData) return { mv: mv, J: J0, eq: eq, prop: prop || '', propD: propD, floorY: floorY, dur: parseFloat(dur), cyc: !!cyc, mus: MUS[id] != null ? MUS[id] : '', L: L };
    function anim(attr, vals) { return still || vals.length < 2 ? '' : '<animate attributeName="' + attr + '" dur="' + dur + '" repeatCount="indefinite" values="' + vals.join(';') + '"/>'; }
    function pathEl(d, attrs) { return '<path ' + attrs + ' d="' + d[0] + '">' + anim('d', d) + '</path>'; }
    function strokePair(G, outC, fillC) {
      var o = '';
      Object.keys(G).forEach(function (k) { var g = G[k]; o += pathEl(g.d, 'fill="none" stroke="' + outC + '" stroke-width="' + f1(g.w + 1.5) + '"'); });
      Object.keys(G).forEach(function (k) { var g = G[k]; o += pathEl(g.d, 'fill="none" stroke="' + fillC + '" stroke-width="' + g.w + '"'); });
      return o;
    }
    // limb groups
    var far = {}, legs = {}, torso = {}, arm = {};
    var Sn = front ? 'Sr' : 'S', Hn = front ? 'Hr' : 'H', Sf = front ? 'Sl' : 'S', Hf = front ? 'Hl' : 'H';
    if (front) {
      addGroup(far, 'u', WID.ua, J.map(function (j) { return line(j[Sf], j.E2); })); addGroup(far, 'a', WID.fa, J.map(function (j) { return line(j.E2, j.W2); }));
      addGroup(far, 't', WID.th, J.map(function (j) { return line(j[Hf], j.K2); })); addGroup(far, 's', WID.sh, J.map(function (j) { return line(j.K2, j.A2); }));
    } else {
      addGroup(far, 'a', 5.4, J.map(function (j) { return line(j[Sf], j.E2) + line(j.E2, j.W2); }));
      addGroup(far, 't', 7.4, J.map(function (j) { return line(j[Hf], j.K2) + line(j.K2, j.A2); }));
    }
    addGroup(far, 'f', WID.ft, J.map(function (j) { return line(j.A2, j.T2); }));
    addGroup(legs, 't', WID.th, J.map(function (j) { return line(j[Hn], j.K); }));
    addGroup(legs, 's', WID.sh, J.map(function (j) { return line(j.K, j.A); }));
    addGroup(legs, 'f', WID.ft, J.map(function (j) { return line(j.A, j.T); }));
    addGroup(torso, 'n', WID.neck, J.map(function (j) { return line(j.S, lp(j.S, j.C, 0.55)); }));
    addGroup(torso, 'b', front ? WID.torsoF : WID.torso, J.map(function (j) { return line(j.H, lp(j.H, j.S, 0.96)); }));
    if (front) { addGroup(torso, 'x', WID.sh2, J.map(function (j) { return line(j.Sl, j.Sr); })); addGroup(torso, 'y', WID.hip, J.map(function (j) { return line(j.Hl, j.Hr); })); }
    addGroup(arm, 'u', WID.ua, J.map(function (j) { return line(j[Sn], j.E); }));
    addGroup(arm, 'f', WID.fa, J.map(function (j) { return line(j.E, j.W); }));
    // muscles: near ones by body part, far ones lighter
    var codes = (MUS[id] != null ? MUS[id] : '').split(' ').filter(Boolean), specs = front ? MSPEC_F : MSPEC;
    var mFar = {}, mLeg = {}, mTorso = {}, mArm = {};
    codes.forEach(function (c) {
      (specs[c] || []).forEach(function (sp) {
        var limb = sp[0] !== 'torso' && sp[0] !== 'trapL' && sp[0] !== 'trapR';
        [false, true].forEach(function (isFar) {
          if (isFar && !limb) return;
          var per = J.map(function (j) { return muscleSeg(j, front, sp, isFar); }); if (!per[0]) return;
          var target = isFar ? mFar : sp[0] === 'th' || sp[0] === 'sh' ? mLeg : limb ? mArm : mTorso;
          addGroup(target, c, per[0][0], per.map(function (x) { return x[1]; }));
        });
      });
    });
    function mus(G, col) { var o = ''; Object.keys(G).forEach(function (k) { o += pathEl(G[k].d, 'fill="none" stroke="' + col + '" stroke-width="' + G[k].w + '"'); }); return o; }
    var eqVals = eq ? J.map(function (j) { return eqPath(eq, j, j.p); }) : null, eqLine = /rope|wave|cable/.test(eq) && !/db|bar|kb|ez/.test(eq);
    var body = '';
    if (floorY != null) body += '<path stroke="' + COL.floor + '" stroke-width="' + f1(2 / sc) + '" d="M' + f1(bx[0] - 4) + ' ' + f1(floorY) + 'H' + f1(bx[2] + 4) + '"/>' +
      '<ellipse fill="rgba(40,50,56,.1)" cx="' + f1((bx[0] + bx[2]) / 2) + '" cy="' + f1(floorY) + '" rx="' + f1(w / 2.4) + '" ry="1.8"/>';
    if (propD) body += '<path fill="none" stroke="' + COL.prop + '" stroke-width="' + f1(3.6) + '" d="' + propD + '"/>';
    body += front ? strokePair(far, COL.out, COL.fill) + mus(mFar, COL.mus) : strokePair(far, COL.fout, COL.ffill) + mus(mFar, COL.fmus);
    if (eqVals) body += pathEl(eqVals, 'fill="' + (eqLine ? 'none' : COL.eqFill) + '" stroke="' + COL.eq + '" stroke-width="2"');
    body += strokePair(legs, COL.out, COL.fill) + mus(mLeg, COL.mus);
    body += strokePair(torso, COL.out, COL.fill) + mus(mTorso, COL.mus);
    body += '<circle r="' + f1(L.head + 0.5) + '" fill="' + COL.fill + '" stroke="' + COL.out + '" stroke-width="1.5" cx="' + f1(J[0].C[0]) + '" cy="' + f1(J[0].C[1]) + '">' + anim('cx', J.map(function (j) { return f1(j.C[0]); })) + anim('cy', J.map(function (j) { return f1(j.C[1]); })) + '</circle>';
    body += strokePair(arm, COL.out, COL.fill) + mus(mArm, COL.mus);
    var svg = '<svg class="exa" viewBox="0 0 100 100" aria-hidden="true"' + (still ? ' data-still="1"' : '') + '><g transform="translate(' + f1(tx) + ' ' + f1(ty) + ') scale(' + Math.round(sc * 1000) / 1000 + ')" stroke-linecap="round" stroke-linejoin="round">' + body + '</g></svg>';
    CACHE[key] = svg;
    return svg;
  }

  /* ---------- exercise → movement [, equipment, props] ---------- */
  var MAP = {
    squat: ['squat_back'], smith_squat: ['squat_back', null, 'hack'], front_squat: ['squat_front'], goblet: ['squat_goblet'], kb_front_squat: ['squat_goblet', 'kb'], bw_squat: ['squat_bw'], hack_squat: ['hack_squat'],
    deadlift: ['deadlift'], sumo_dl: ['deadlift'], power_clean: ['power_clean'],
    rdl: ['hinge'], db_rdl: ['hinge', 'db'], smith_rdl: ['hinge'], good_morning: ['good_morning'], kb_swing: ['kb_swing'], pull_through: ['pull_through'], back_ext: ['back_ext'],
    row: ['row'], tbar_row: ['row'], lying_tbar: ['row', 'bar'], db_row: ['row_db'], cable_row: ['row_seated'], iso_row: ['row_seated', 'db', 'chair'], inverted_row: ['row_inverted'],
    lat_pulldown: ['pulldown'], straight_pulldown: ['straight_pulldown'], face_pull: ['face_pull'],
    pushdown: ['pushdown'], rope_pushdown: ['pushdown'], overhead_ext: ['oh_ext'], kickback: ['kickback'], skullcrusher: ['skull'],
    bench: ['bench'], cg_bench: ['bench'], smith_bench: ['bench'], db_bench: ['bench', 'db'], incline_bench: ['bench_incline'], smith_incline: ['bench_incline'], incline_db: ['bench_incline', 'db'], decline_bench: ['bench_decline'], decline_db: ['bench_decline', 'db'],
    chest_press: ['press_seated'], incline_chest_press: ['press_seated_incline'],
    ohp: ['ohp'], smith_ohp: ['ohp'], db_ohp: ['ohp', 'db'], arnold: ['ohp', 'db'], kb_press: ['ohp', 'kb'], shoulder_press_m: ['ohp_seated'], handstand_pushup: ['hspu'],
    bb_curl: ['curl', 'bar'], ez_curl: ['curl', 'ez'], db_curl: ['curl'], hammer: ['curl'], cable_curl: ['curl_cable'], cable_hammer: ['curl_cable'],
    preacher: ['curl_preacher', 'ez'], machine_preacher: ['curl_preacher', ''], db_preacher: ['curl_preacher'], incline_curl: ['curl_incline'], conc_curl: ['curl_conc'],
    dips: ['dips'], bench_dips: ['bench_dips'],
    pushup: ['pushup'], cg_pushup: ['pushup'], incline_pushup: ['pushup_incline'], decline_pushup: ['pushup_decline'],
    pullup: ['pullup'], chinup: ['pullup'], leg_raise: ['leg_raise'],
    crunch: ['crunch'], reverse_crunch: ['crunch_rev'], cable_crunch: ['crunch_cable'], russian_twist: ['twist'], ab_roller: ['rollout'], mountain: ['mountain'], superman: ['superman'],
    plank: ['plank'], side_plank: ['side_plank'],
    glute_bridge: ['bridge_single'], bb_glute_bridge: ['bridge', 'hipbar'], hip_thrust: ['hip_thrust'],
    bb_lunge: ['lunge_bb'], bb_walking_lunge: ['lunge_bb'], db_lunge: ['lunge'], bw_walking_lunge: ['lunge_bw'], bulgarian: ['split_squat'], step_up: ['step_up'], box_jump: ['box_jump'],
    calf: ['calf_seated'], bb_calf: ['calf_bb'], smith_calf: ['calf_bb'], db_calf: ['calf'], standing_calf: ['calf_bb', ''],
    leg_press: ['leg_press'], leg_ext: ['leg_ext'], leg_curl: ['leg_curl'], seated_leg_curl: ['leg_curl_seated'], abductor: ['abduct'], adductor: ['adduct'],
    lateral: ['lateral'], cable_lateral: ['lateral_cable'], front_raise: ['front_raise'],
    db_fly: ['fly'], incline_fly: ['fly'], pec_deck: ['fly', ''], crossover: ['fly_cable'], low_crossover: ['fly_low'],
    rear_fly: ['rear_fly'], rev_pec: ['rear_fly', ''], cable_rear_fly: ['rear_fly', 'cable:44,-60 cable2:-44,-60'],
    bb_shrug: ['shrug'], db_shrug: ['shrug_db'], upright_row: ['upright'], db_upright: ['upright_db'], cable_upright: ['upright_cable'],
    wood_chop: ['chop'], db_pullover: ['pullover'], kb_high_pull: ['high_pull'], cable_kickback: ['kick_cable'], glute_kickback_bw: ['kick_quad'],
    farmers: ['farmers'], sled_push: ['sled'], battle_ropes: ['battle'],
    run: ['run'], walk: ['walk'], treadmill: ['treadmill'], treadmill_walk: ['treadmill_walk'], bike: ['bike'], rower: ['rower'], elliptical: ['elliptical'], rope: ['rope'], stairs: ['stairs']
  };
  /* exercises a student added themselves: guess from category / region / equipment */
  function guess(e) {
    if (e.cat === 'cardio') return ['run'];
    if (e.cat === 'time') return ['plank'];
    if (e.region === 'core') return ['crunch'];
    if (e.region === 'lower') return e.eq === 'body' || e.eq === 'none' ? ['squat_bw'] : ['squat_back'];
    if (e.eq === 'cable') return ['pushdown'];
    if (e.eq === 'machine') return ['press_seated'];
    return ['curl'];
  }
  var reduce = false;
  try { reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { /* no matchMedia */ }
  function spec(e) { var m = (e && MAP[e.id]) || (e ? guess(e) : ['stand']); return [m[0], m[1] === undefined ? null : m[1], m[2] || '']; }
  /* 3D renders (tools/anim3d → anim/*.webp): one sprite sheet per movement, stepped through with CSS. */
  function name3d(m) { return (m[0] + (m[1] != null ? '.e-' + (m[1] || 'none') : '') + (m[2] ? '.p-' + m[2] : '')).replace(/[^a-zA-Z0-9_.-]+/g, '_'); }
  function sprite(m) {
    var A3 = window.ANIM3D, k = name3d(m), d = A3 && A3[k]; if (!d) return '';
    var n = d.n, x = (-100 * (n - 1) / n).toFixed(4) + '%', still = (-100 * Math.floor(n * 0.45) / n).toFixed(4) + '%';
    var st = reduce ? 'transform:translateX(' + still + ');animation:none' : 'animation-duration:' + d.d + 's;animation-timing-function:steps(' + (n - 1) + ')';
    return '<div class="ex3d" style="--x:' + x + '"><img src="anim/' + k + '.webp?v=' + (window.ANIM3D_V || 1) + '" alt="" loading="lazy" decoding="async" draggable="false" style="width:' + n * 100 + '%;' + st + '"></div>';
  }
  window.exAnim = function (e) { var m = spec(e); return sprite(m) || build(m[0], m[1], m[2], reduce); };

  /* list thumbnails: a still picture that starts moving only while it is on screen (keeps long lists light) */
  var io = !reduce && 'IntersectionObserver' in window ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) {
      var el = en.target, on = en.isIntersecting; if (on === (el.getAttribute('data-on') === '1')) return;
      el.setAttribute('data-on', on ? '1' : ''); var q = el.getAttribute('data-q');
      el.innerHTML = build(el.getAttribute('data-m'), q === '~' ? null : q, el.getAttribute('data-p'), !on);
    });
  }, { rootMargin: '60px' }) : null, watched = [], scanQ = false;
  function scan() {
    scanQ = false;
    watched = watched.filter(function (el) { if (el.isConnected) return true; io.unobserve(el); return false; });
    document.querySelectorAll('.exa-lazy:not([data-io])').forEach(function (el) { el.setAttribute('data-io', '1'); io.observe(el); watched.push(el); });
  }
  if (io) new MutationObserver(function () { if (!scanQ) { scanQ = true; setTimeout(scan, 40); } }).observe(document.documentElement, { childList: true, subtree: true });
  window.exAnimLazy = function (e) {
    var m = spec(e), sp = sprite(m); if (sp) return sp; if (!io) return window.exAnim(e);
    return '<span class="exa-lazy" data-m="' + m[0] + '" data-q="' + (m[1] == null ? '~' : m[1]) + '" data-p="' + m[2] + '">' + build(m[0], m[1], m[2], true) + '</span>';
  };
  window.EX_MOVES = { MOVES: MOVES, MAP: MAP, build: build, spec: spec, data: function (id, eq, prop) { return build(id, eq, prop, false, true); } };
})();
