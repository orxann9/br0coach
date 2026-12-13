/* br0coach — 3D muscle body (plain WebGL, no library).
   Model: data/body3d.bin, built by tools/body3d/build.js from BodyParts3D
   (© The Database Center for Life Science, CC BY 4.0) plus two generated sheets (lats, rectus abdominis).
   File: "B3D1" · uint32 header length · header JSON · Uint16 positions (quantised to header.box) · Uint16 indices per mesh.
   Units: mm, Y up, X to the body's left, Z forward, feet at y = 0.
   Body3D.create(el, opts) → viewer with select(fid) / setHeat(map) / view(name) / focus(fid) / destroy(). */
(function () {
  'use strict';
  var MODEL = null, LOADING = null;
  var VER = 'm4', BIN = 'data/body3d.bin?v=' + VER, GZ = 'data/body3d.bin.gz?v=' + VER;

  function load() {
    if (MODEL) return Promise.resolve(MODEL);
    if (LOADING) return LOADING;
    var plain = function () { return fetch(BIN).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); }); };
    // the gzip copy is ~25% smaller; unpack it here (static hosts send it as a plain file), else use the raw one
    var get = window.DecompressionStream ? fetch(GZ).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); })
      .then(function (b) { var h = new Uint8Array(b, 0, 4); if (String.fromCharCode(h[0], h[1], h[2], h[3]) !== 'B3D1') throw new Error('bad'); return b; }).catch(plain) : plain();
    LOADING = get.then(parse).then(function (m) { MODEL = m; LOADING = null; return m; })
      .catch(function (e) { LOADING = null; throw e; });
    return LOADING;
  }

  function parse(buf) {
    var dv = new DataView(buf);
    if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== 'B3D1') throw new Error('bad model');
    var hl = dv.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, hl)));
    var off = 8 + hl; off += (4 - off % 4) % 4;
    var q = new Uint16Array(buf, off, H.nv * 3); off += H.nv * 6; off += (4 - off % 4) % 4;
    var li = new Uint16Array(buf, off, H.ni);
    var mn = H.box[0], mx = H.box[1], sc = [(mx[0] - mn[0]) / 65535, (mx[1] - mn[1]) / 65535, (mx[2] - mn[2]) / 65535];
    var P = new Float32Array(H.nv * 3), N = new Float32Array(H.nv * 3), I = new Uint32Array(H.ni), i, k;
    for (i = 0; i < H.nv; i++) for (k = 0; k < 3; k++) P[i * 3 + k] = mn[k] + q[i * 3 + k] * sc[k];
    H.meshes.forEach(function (m, mi) {
      var j, a, b, c;
      for (j = 0; j < m.in; j++) I[m.i0 + j] = li[m.i0 + j] + m.v0;
      // smooth normals per mesh (area weighted)
      for (j = m.i0; j < m.i0 + m.in; j += 3) {
        a = I[j] * 3; b = I[j + 1] * 3; c = I[j + 2] * 3;
        var ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
        var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
        N[a] += nx; N[a + 1] += ny; N[a + 2] += nz; N[b] += nx; N[b + 1] += ny; N[b + 2] += nz; N[c] += nx; N[c + 1] += ny; N[c + 2] += nz;
      }
      // centre, fibre axis basis, mean radius → stripe count
      var cx = 0, cy = 0, cz = 0;
      for (j = m.v0; j < m.v0 + m.vn; j++) { cx += P[j * 3]; cy += P[j * 3 + 1]; cz += P[j * 3 + 2]; }
      cx /= m.vn; cy /= m.vn; cz /= m.vn; m.c = [cx, cy, cz];
      var ax = m.ax || [0, 1, 0], b1 = Math.abs(ax[1]) < 0.9 ? cross(ax, [0, 1, 0]) : cross(ax, [1, 0, 0]); b1 = norm(b1); var b2 = cross(ax, b1);
      var rs = 0, lo = 1e9, hi = -1e9;
      for (j = m.v0; j < m.v0 + m.vn; j++) {
        var dx = P[j * 3] - cx, dy = P[j * 3 + 1] - cy, dz = P[j * 3 + 2] - cz, al = dx * ax[0] + dy * ax[1] + dz * ax[2];
        rs += Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - al * al)); if (al < lo) lo = al; if (al > hi) hi = al;
      }
      m.r = rs / m.vn; m.len = hi - lo; m.b1 = b1; m.b2 = b2; m.idx = mi;
      m.freq = Math.max(6, Math.round(2 * Math.PI * m.r / 2.4));
    });
    for (i = 0; i < H.nv; i++) { var l = Math.hypot(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]) || 1; N[i * 3] /= l; N[i * 3 + 1] /= l; N[i * 3 + 2] /= l; }
    // mirror pairs for meshes without a functional id
    var byName = {}; H.meshes.forEach(function (m) { byName[m.n] = m; });
    H.meshes.forEach(function (m) { if (m.s) { var o = byName[m.n.replace(m.s === 'R' ? /\bright\b/ : /\bleft\b/, m.s === 'R' ? 'left' : 'right')]; if (o && o !== m) m.pair = o.idx; } });
    return { H: H, P: P, N: N, I: I, meshes: H.meshes };
  }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  /* ---------- matrices (column major) ---------- */
  function persp(fy, asp, n, f) { var t = 1 / Math.tan(fy / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]; }
  function lookAt(e, c, up) {
    var z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cross(up, z)), y = cross(z, x);
    return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]), -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]), -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]), 1];
  }
  function mul(a, b) { var o = new Array(16), i, j, k; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var s = 0; for (k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }

  var VS = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uV;varying vec3 vN;varying vec3 vP;varying vec3 vE;' +
    'void main(){vP=aP;vN=(uV*vec4(aN,0.0)).xyz;vec4 e=uV*vec4(aP,1.0);vE=e.xyz*0.001;gl_Position=uM*vec4(aP,1.0);}';
  var FS = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec3 vN;varying vec3 vP;varying vec3 vE;uniform vec3 uC;uniform vec3 uCen;uniform vec3 uAx;uniform vec3 uB1;uniform vec3 uB2;' +
    'uniform float uFq;uniform float uFib;uniform float uGlow;uniform vec3 uGlowC;uniform float uDim;' +
    'void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 v=normalize(-vE);' +
    'vec3 d=vP-uCen;float al=dot(d,uAx);float an=atan(dot(d,uB2),dot(d,uB1));' +
    'float s=sin(an*uFq+sin(al*0.05)*1.4);float s2=sin(an*uFq*0.5+al*0.013+2.0);' +
    'float fib=mix(1.0,0.86+0.1*s+0.06*s2,uFib);' +
    'vec3 L1=normalize(vec3(-0.45,0.65,0.7));vec3 L2=normalize(vec3(0.6,0.15,0.5));' +
    'float df=max(dot(n,L1),0.0)*0.78+max(dot(n,L2),0.0)*0.28;float hemi=0.5+0.5*n.y;' +
    'vec3 h=normalize(L1+v);float sp=pow(max(dot(n,h),0.0),28.0)*0.22*uFib;' +
    'float rim=pow(1.0-max(dot(n,v),0.0),2.6);' +
    'vec3 c=uC*fib;vec3 col=c*(0.30+0.16*hemi+df)+vec3(sp)+c*rim*0.25;' +
    'col=mix(col,uGlowC*(0.55+0.6*df+0.25*hemi),uGlow*(0.72+0.28*rim));col=mix(col,vec3(dot(col,vec3(0.3,0.59,0.11))),uDim);' +
    'gl_FragColor=vec4(col,1.0);}';
  var PFS = 'precision mediump float;uniform vec3 uC;void main(){gl_FragColor=vec4(uC,1.0);}';
  var PVS = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;void main(){gl_Position=uM*vec4(aP,1.0);}';

  function hex(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]; }
  var COL = { mus: hex('#b8453d'), musAlt: hex('#a63c35'), bone: hex('#e6dcc6'), skin: hex('#d9cfc5'), sel: hex('#2f7cf6'), neutral: hex('#d8c8c2'), hi: hex('#e3342f'), mid: hex('#f4c21b'), lo: hex('#35b267') };
  function heatCol(p) { return p >= 70 ? COL.hi : p >= 40 ? COL.mid : COL.lo; }

  function create(el, opts) {
    var o = opts || {}, M = null, gl = null, prog = null, pprog = null, buf = {}, cv, dead = false, raf = 0;
    var cam = { yaw: o.yaw || 0, pitch: 0.06, dist: 0, tx: 0, ty: 0, tz: 0, fov: 0.55 }, home = null, anim = null, vel = null;
    var sel = o.selected || null, heat = o.heat || null, picked = -1;
    el.classList.add('b3d');
    el.innerHTML = '<canvas></canvas><div class="b3d-load"><span class="spin"></span></div>';
    cv = el.querySelector('canvas');
    cv.style.touchAction = 'none';

    load().then(function (m) { if (dead) return; M = m; init(); }).catch(function () {
      if (dead) return; var l = el.querySelector('.b3d-load'); if (l) l.innerHTML = '<span>' + (o.errText || 'Model could not load') + '</span>';
    });

    function sh(t, s) { var x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn('b3d shader', gl.getShaderInfoLog(x)); return x; }
    function mk(vs, fs) { var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(p, 0, 'aP'); gl.bindAttribLocation(p, 1, 'aN'); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.warn('b3d link', gl.getProgramInfoLog(p)); return p; }
    function init() {
      gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true }) || cv.getContext('webgl', { antialias: true, alpha: true });
      var l = el.querySelector('.b3d-load');
      if (!gl || (!(gl instanceof (window.WebGL2RenderingContext || function () {})) && !gl.getExtension('OES_element_index_uint'))) { if (l) l.innerHTML = '<span>' + (o.errText || 'WebGL is off') + '</span>'; return; }
      if (l) l.remove();
      prog = mk(VS, FS); pprog = mk(PVS, PFS);
      buf.p = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.bufferData(gl.ARRAY_BUFFER, M.P, gl.STATIC_DRAW);
      buf.n = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf.n); gl.bufferData(gl.ARRAY_BUFFER, M.N, gl.STATIC_DRAW);
      buf.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, M.I, gl.STATIC_DRAW);
      var H = M.H; home = { ty: H.box[1][1] * 0.52, dist: H.box[1][1] * 2.05 };
      cam.ty = home.ty; cam.dist = home.dist;
      if (o.focus) focusFid(o.focus, true);
      cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
      bind(); resize(); if (window.ResizeObserver) { el._ro = new ResizeObserver(function () { resize(); }); el._ro.observe(el); }
      if (o.onReady) o.onReady(api);
    }
    function resize() {
      if (!gl) return; var r = el.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      draw();
    }
    function eye() {
      var cp = Math.cos(cam.pitch);
      return [cam.tx + Math.sin(cam.yaw) * cp * cam.dist, cam.ty + Math.sin(cam.pitch) * cam.dist, cam.tz + Math.cos(cam.yaw) * cp * cam.dist];
    }
    function mats() {
      var e = eye(), V = lookAt(e, [cam.tx, cam.ty, cam.tz], [0, 1, 0]), Pm = persp(cam.fov, cv.width / cv.height, Math.max(10, cam.dist * 0.05), cam.dist * 4 + 2000);
      return { V: V, MVP: mul(Pm, V) };
    }
    function colourOf(m) {
      if (m.k === 'b') return { c: COL.bone, fib: 0, glow: 0, dim: 0 };
      if (m.k === 's') return { c: COL.skin, fib: 0, glow: 0, dim: 0 };
      if (heat) {
        var p = m.f ? heat[m.f] || 0 : 0;
        return p > 0 ? { c: heatCol(p), fib: 0.75, glow: sel && selHas(m.f) ? 0.25 : 0, dim: 0 } : { c: COL.neutral, fib: 0.55, glow: 0, dim: 0 };
      }
      var on = isSel(m), alt = (m.idx * 2654435761 >>> 0) % 3 === 0;
      return { c: alt ? COL.musAlt : COL.mus, fib: 1, glow: on ? 0.9 : 0, dim: (sel || picked >= 0) && !on ? 0.5 : 0 };
    }
    function isSel(m) {
      if (picked >= 0 && !sel) return m.idx === picked || m.pair === picked;
      return !!sel && selHas(m.f);
    }
    function selHas(f) { return Array.isArray(sel) ? sel.indexOf(f) >= 0 : f === sel; } // one muscle id, or all regions of a muscle
    function draw() {
      if (!gl || dead) return;
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      var mt = mats(); gl.useProgram(prog);
      bindAttrs();
      var U = function (n) { return gl.getUniformLocation(prog, n); };
      gl.uniformMatrix4fv(U('uM'), false, mt.MVP); gl.uniformMatrix4fv(U('uV'), false, mt.V);
      var uC = U('uC'), uCen = U('uCen'), uAx = U('uAx'), uB1 = U('uB1'), uB2 = U('uB2'), uFq = U('uFq'), uFib = U('uFib'), uGlow = U('uGlow'), uGlowC = U('uGlowC'), uDim = U('uDim');
      gl.uniform3fv(uGlowC, COL.sel);
      var mmpx = 2 * cam.dist * Math.tan(cam.fov / 2) / cv.height, fk = clamp((0.95 - mmpx) / 0.6, 0, 1);
      M.meshes.forEach(function (m) {
        if (o.only && !o.only.test(m.n)) return;
        var s = colourOf(m);
        gl.uniform3fv(uC, s.c); gl.uniform3fv(uCen, m.c); gl.uniform3fv(uAx, m.ax || [0, 1, 0]); gl.uniform3fv(uB1, m.b1); gl.uniform3fv(uB2, m.b2);
        gl.uniform1f(uFq, m.freq); gl.uniform1f(uFib, s.fib * (0.25 + 0.75 * fk)); gl.uniform1f(uGlow, s.glow); gl.uniform1f(uDim, s.dim);
        gl.drawElements(gl.TRIANGLES, m.in, gl.UNSIGNED_INT, m.i0 * 4);
      });
    }
    function bindAttrs() {
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf.n); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf.i);
    }
    /* picking: draw mesh ids into an offscreen target, read one pixel */
    function pick(px, py) {
      var w = cv.width, h = cv.height, fb = gl.createFramebuffer(), tx = gl.createTexture(), rb = gl.createRenderbuffer();
      gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, h);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST);
      gl.useProgram(pprog); bindAttrs(); gl.uniformMatrix4fv(gl.getUniformLocation(pprog, 'uM'), false, mats().MVP);
      var uC = gl.getUniformLocation(pprog, 'uC');
      M.meshes.forEach(function (m, i) { var id = i + 1; gl.uniform3f(uC, (id & 255) / 255, ((id >> 8) & 255) / 255, 0); gl.drawElements(gl.TRIANGLES, m.in, gl.UNSIGNED_INT, m.i0 * 4); });
      var px8 = new Uint8Array(4); gl.readPixels(Math.round(px), Math.round(h - py), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px8);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tx); gl.deleteRenderbuffer(rb);
      var id = px8[0] + (px8[1] << 8); draw();
      return id ? M.meshes[id - 1] : null;
    }
    /* ---------- input: drag rotates, pinch/wheel zooms, two fingers pan, tap picks ---------- */
    var ptrs = {}, start = null, lastT = 0, lastTap = 0;
    function bind() {
      cv.addEventListener('pointerdown', function (e) {
        cv.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
        vel = null; anim = null;
        var ks = Object.keys(ptrs);
        if (ks.length === 1) start = { x: e.clientX, y: e.clientY, t: Date.now(), moved: false };
        else { start = start || {}; start.moved = true; start.pinch = pinchState(); }
      });
      cv.addEventListener('pointermove', function (e) {
        var p = ptrs[e.pointerId]; if (!p) return;
        var dx = e.clientX - p.x, dy = e.clientY - p.y, ks = Object.keys(ptrs);
        p.x = e.clientX; p.y = e.clientY;
        if (ks.length === 1) {
          if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) start.moved = true;
          if (start && start.moved) {
            if (e.shiftKey || e.buttons === 2) panBy(dx, dy);
            else { cam.yaw -= dx * 0.009; cam.pitch = clamp(cam.pitch + dy * 0.006, -1.2, 1.2); var now = Date.now(); vel = { yaw: -dx * 0.009, t: now }; lastT = now; }
            draw();
          }
        } else if (ks.length === 2 && start && start.pinch) {
          var ps = pinchState(), k = start.pinch.d / Math.max(20, ps.d);
          cam.dist = clamp(cam.dist * k, home.dist * 0.12, home.dist * 1.6);
          panBy(ps.x - start.pinch.x, ps.y - start.pinch.y); start.pinch = ps; draw();
        }
      });
      var up = function (e) {
        var had = ptrs[e.pointerId]; delete ptrs[e.pointerId];
        if (!had) return;
        if (!Object.keys(ptrs).length) {
          if (start && !start.moved && Date.now() - start.t < 400) tap(e);
          else if (vel && Date.now() - vel.t < 60 && Math.abs(vel.yaw) > 0.004) spin();
          start = null;
        } else if (start) start.pinch = pinchState();
      };
      cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
      cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
      cv.addEventListener('wheel', function (e) { e.preventDefault(); cam.dist = clamp(cam.dist * Math.exp(e.deltaY * 0.0012), home.dist * 0.12, home.dist * 1.6); draw(); }, { passive: false });
    }
    function pinchState() { var a = Object.keys(ptrs).map(function (k) { return ptrs[k]; }); if (a.length < 2) return null; return { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), x: (a[0].x + a[1].x) / 2, y: (a[0].y + a[1].y) / 2 }; }
    function panBy(dx, dy) {
      var r = el.getBoundingClientRect(), s = 2 * cam.dist * Math.tan(cam.fov / 2) / r.height;
      cam.tx -= Math.cos(cam.yaw) * dx * s; cam.tz += Math.sin(cam.yaw) * dx * s; cam.ty = clamp(cam.ty + dy * s, 0, M.H.box[1][1]);
      var lim = 450; cam.tx = clamp(cam.tx, -lim, lim); cam.tz = clamp(cam.tz, -lim, lim);
    }
    function tap(e) {
      var r = cv.getBoundingClientRect(), d = cv.width / r.width, m = pick((e.clientX - r.left) * d, (e.clientY - r.top) * d), now = Date.now();
      var dbl = now - lastTap < 320; lastTap = now;
      if (!m || m.k !== 'm') { if (o.onPick) o.onPick(null); return; }
      if (dbl) focusMesh(m);
      if (o.onPick) o.onPick(m);
    }
    function spin() {
      var v = vel.yaw; cancelAnimationFrame(raf);
      var step = function () { if (dead || !vel) return; v *= 0.93; cam.yaw += v; draw(); if (Math.abs(v) > 0.0008) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    function tween(to, ms) {
      cancelAnimationFrame(raf); vel = null;
      var from = { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz }, t0 = performance.now();
      if (to.yaw != null) { var dy = ((to.yaw - from.yaw) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI; to.yaw = from.yaw + dy; }
      anim = to;
      var step = function (now) {
        if (dead || anim !== to) return;
        var k = Math.min(1, (now - t0) / (ms || 520)), e = 1 - Math.pow(1 - k, 3);
        Object.keys(to).forEach(function (key) { cam[key] = from[key] + (to[key] - from[key]) * e; });
        draw(); if (k < 1) raf = requestAnimationFrame(step); else anim = null;
      };
      raf = requestAnimationFrame(step);
    }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function centreOf(list) {
      var c = [0, 0, 0], n = 0; list.forEach(function (m) { c[0] += m.c[0] * m.vn; c[1] += m.c[1] * m.vn; c[2] += m.c[2] * m.vn; n += m.vn; });
      return n ? [c[0] / n, c[1] / n, c[2] / n] : null;
    }
    function focusMesh(m) {
      var list = [m]; if (m.pair != null) list.push(M.meshes[m.pair]);
      var c = m.c, ext = Math.max(m.len || 200, m.r * 4, 160);
      tween({ tx: c[0] * 0.25, ty: c[1], tz: 0, dist: clamp(ext * 3.2, home.dist * 0.18, home.dist), yaw: facing(m) }, 600);
    }
    function facing(m) { return m.v === 'b' ? Math.PI : Math.abs(m.c[0]) > 120 && Math.abs(m.c[2]) < 30 ? (m.c[0] > 0 ? Math.PI / 2 : -Math.PI / 2) : 0; }
    function focusFid(fid, now) {
      var ids = [].concat(fid), list = M.meshes.filter(function (m) { return ids.indexOf(m.f) >= 0; }); if (!list.length) return;
      var c = centreOf(list), lo = 1e9, hi = -1e9;
      list.forEach(function (m) { lo = Math.min(lo, m.c[1] - m.len / 2); hi = Math.max(hi, m.c[1] + m.len / 2); });
      var back = list.filter(function (m) { return m.v === 'b'; }).length > list.length / 2;
      var to = { tx: 0, ty: c[1], tz: 0, dist: clamp((hi - lo + 260) * 2.3, home.dist * 0.28, home.dist), yaw: back ? Math.PI : 0, pitch: 0.06 };
      if (now) Object.keys(to).forEach(function (k) { cam[k] = to[k]; }); else tween(to, 650);
    }
    var api = {
      select: function (fid, mesh) { sel = fid && !(Array.isArray(fid) && !fid.length) ? fid : null; picked = mesh && !fid ? mesh.idx : -1; draw(); },
      setHeat: function (map) { heat = map || null; draw(); },
      view: function (name) {
        var y = { front: 0, back: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[name];
        if (name === 'reset' || y == null) tween({ yaw: 0, pitch: 0.06, dist: home.dist, tx: 0, ty: home.ty, tz: 0 }, 600);
        else tween({ yaw: y, pitch: 0.06, dist: Math.min(cam.dist, home.dist), tx: 0, tz: 0 }, 600);
      },
      focus: function (fid) { if (M && gl) focusFid(fid); else o.focus = fid; },
      zoom: function (k) { if (home) tween({ dist: clamp(cam.dist * k, home.dist * 0.12, home.dist * 1.6) }, 260); },
      destroy: function () {
        dead = true; cancelAnimationFrame(raf); if (el._ro) el._ro.disconnect();
        if (gl) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
        gl = null;
      },
      get ready() { return !!gl; }
    };
    return api;
  }
  window.Body3D = { load: load, create: create, heatCol: function (p) { return p >= 70 ? 'hi' : p >= 40 ? 'mid' : 'lo'; } };
})();
