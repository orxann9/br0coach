/* brocoach — barcode and label scanner for foods.
   Barcode: the phone's own BarcodeDetector when it has one, plus our EAN-13 / EAN-8 / UPC-A reader (iPhone has none).
   Lookup: own foods → products the coach approved → Open Food Facts → the label form. Label photos are read by the
   label Edge Function (Claude); without its key the numbers are typed. New products wait for the coach's approval. */
'use strict';

/* ---------- barcode reader: one row of grey values → digits ---------- */
const BC_L = [[3, 2, 1, 1], [2, 2, 2, 1], [2, 1, 2, 2], [1, 4, 1, 1], [1, 1, 3, 2], [1, 2, 3, 1], [1, 1, 1, 4], [1, 3, 1, 2], [1, 2, 1, 3], [3, 1, 1, 2]];
const BC_LG = BC_L.concat(BC_L.map((p) => p.slice().reverse()));
const BC_FIRST = [0x00, 0x0B, 0x0D, 0x0E, 0x13, 0x19, 0x1C, 0x15, 0x16, 0x1A];
function eanOk(c) { if (!/^(\d{8}|\d{12,14})$/.test(c)) return false; let s = 0; const d = c.split('').map(Number), k = d.pop(); d.reverse().forEach((x, i) => { s += i % 2 ? x : x * 3; }); return (10 - s % 10) % 10 === k; }
/* widths of the light / dark stripes with sub-pixel edges; the first one is light */
function bcRuns(row) {
  const n = row.length, w = Math.max(12, n >> 4), pre = new Float32Array(n + 1), runs = [];
  let lo = 255, hi = 0;
  for (let i = 0; i < n; i++) { pre[i + 1] = pre[i] + row[i]; if (row[i] < lo) lo = row[i]; if (row[i] > hi) hi = row[i]; }
  if (hi - lo < 40) return null;
  const mid = (lo + hi) / 2; let dark = false, last = 0, pd = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - w), b = Math.min(n, i + w + 1), th = ((pre[b] - pre[a]) / (b - a)) * 0.7 + mid * 0.3, d = row[i] - th, isD = d < 0;
    if (isD !== dark) { const x = i ? i - 1 + Math.abs(pd) / (Math.abs(pd) + Math.abs(d) || 1) : 0; runs.push(x - last); last = x; dark = isD; }
    pd = d;
  }
  runs.push(n - last); return runs;
}
function bcDigit(r, i, set) {
  const u = (r[i] + r[i + 1] + r[i + 2] + r[i + 3]) / 7; let best = -1, bv = 0.48, second = 9;
  for (let k = 0; k < set.length; k++) {
    let v = 0, mx = 0; for (let j = 0; j < 4; j++) { const e = Math.abs(r[i + j] / u - set[k][j]); v += e; if (e > mx) mx = e; }
    v = v / 4 + (mx > 0.85 ? 1 : 0); if (v < bv) { second = bv; bv = v; best = k; } else if (v < second) second = v;
  }
  return best >= 0 && second - bv > 0.03 ? best : -1;
}
function bcGuard(r, i, n, u) { for (let k = 0; k < n; k++) if (Math.abs(r[i + k] / u - 1) > 0.75) return false; return true; }
function bcFrom(r, dark0) {
  for (let i = dark0; i + 43 <= r.length; i += 2) {
    const u = (r[i] + r[i + 1] + r[i + 2]) / 3; if (u < 0.8 || !bcGuard(r, i, 3, u) || (i && r[i - 1] < u * 4)) continue;
    for (const half of [6, 4]) {
      const len = half * 8 + 11; if (i + len > r.length) continue;
      const after = r[i + len]; if (after !== undefined && after < u * 4) continue;
      let k = i + 3, bits = 0, out = '', ok = true;
      for (let d = 0; d < half && ok; d++, k += 4) { const x = bcDigit(r, k, half === 6 ? BC_LG : BC_L); if (x < 0) ok = false; else { out += x % 10; if (x >= 10) bits |= 1 << (5 - d); } }
      if (!ok || !bcGuard(r, k, 5, u)) continue; k += 5;
      for (let d = 0; d < half && ok; d++, k += 4) { const x = bcDigit(r, k, BC_L); if (x < 0) ok = false; else out += x; }
      if (!ok || !bcGuard(r, k, 3, u)) continue;
      if (half === 6) { const f = BC_FIRST.indexOf(bits); if (f < 0) continue; out = f + out; }
      if (eanOk(out)) return out;
    }
  }
  return null;
}
function bcRow(row) {
  const r = bcRuns(row); if (!r) return null;
  return bcFrom(r, 1) || bcFrom(r.slice().reverse(), r.length % 2 ? 1 : 0); // runs start light, so dark ones are odd
}
/* several rows of an RGBA picture; a code counts when two rows agree */
function bcImage(img, W, H, vert) {
  const N = vert ? W : H, M = vert ? H : W, hit = {}, rows = 25, row = new Float32Array(M);
  for (let j = 1; j < rows; j++) {
    const y = Math.floor(N * j / rows);
    for (let x = 0; x < M; x++) { let s = 0; for (let q = -1; q <= 1; q++) { const yy = Math.min(N - 1, Math.max(0, y + q)), p = (vert ? x * W + yy : yy * W + x) * 4; s += img[p] * 0.3 + img[p + 1] * 0.59 + img[p + 2] * 0.11; } row[x] = s / 3; }
    const c = bcRow(row); if (c) { hit[c] = (hit[c] || 0) + 1; if (hit[c] >= 2) return c; }
  }
  return null;
}
const bcNorm = (c) => (c.length === 12 ? '0' + c : c.length === 14 && c[0] === '0' ? c.slice(1) : c);
const bcShop = (c) => c.length === 13 && c[0] === '2'; // printed by the shop's scales: not one product

/* ---------- products approved by the coach ---------- */
const SC = { stream: null, ai: null, f: null, busy: false, aiOk: 'br0coach.aiPhotoOk' };
const PR = { src: null, list: [] };
const prName = (d) => (d.brand && !normSearch(d.name || '').includes(normSearch(d.brand)) ? `${d.name} (${d.brand})` : d.name || '—');
const prPor = (g) => ({ g, n: { az: '1 porsiya', ru: '1 порция', en: '1 serving' } });
const prMicro = () => ({ vA: 0, vC: 0, vD: 0, b12: 0, ca: 0, fe: 0, k: 0, mg: 0 });
function prFoods() {
  if (PR.src !== S.products) {
    PR.src = S.products;
    PR.list = (S.products || []).map((r) => { const d = r.data || {}, n = prName(d), v = (k) => Number(d[k]) || 0; return { id: 'pr_' + r.id, code: r.code, status: r.status, n: { az: n, ru: n, en: n }, syn: [r.code], kcal: v('kcal'), p: v('p'), f: v('f'), c: v('c'), fib: v('fib'), m: prMicro(), portion: prPor(v('portion') || 100), cat: 'packaged', product: true, recipe: false }; });
  }
  return PR.list;
}
function prodFood(id) { return prFoods().find((f) => f.id === id) || null; }
/* in the food search: approved ones, without those this person already keeps as their own */
function prodSearch(u) { const own = new Set(((u && u.customFoods) || []).filter((f) => !f.hidden && f.code).map((f) => f.code)); return prFoods().filter((f) => f.status === 'approved' && !own.has(f.code)); }
BE_MORE.push({
  load: async () => { const { data, error } = await BE.sb.from('products').select('id,code,data,status,created_by,created_at').order('created_at', { ascending: false }).limit(1000); if (error) throw error; S.products = data || []; },
  reset: () => { S.products = []; SC.ai = null; }
});

/* ---------- camera ---------- */
const SC_IC = '<svg class="i sm" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 9v6M11 9v6M13.5 9v6M16 9v6"/></svg>';
const scBtns = () => `<div class="sc-btns"><button class="btn sm ghost" data-act="scOpen">${SC_IC} ${t('sc_bar')}</button><button class="btn sm ghost" data-act="scLabel">${ic('camera', 'sm')} ${t('sc_label')}</button></div>`;
function scStop() { if (SC.stream) { SC.stream.getTracks().forEach((x) => x.stop()); SC.stream = null; } }
function scAf() { if (!UI.af || !$('.sheet')) UI.af = { meal: defaultMeal(), q: '', tab: 'all', cat: 'all', sel: null, unit: 'g', amount: 100 }; }
const scShow = (html) => { if ($('.sheet')) setSheet(html); else openSheet(html); const b = $('.sheet'); if (b) b.scrollTop = 0; };
const scHead = (title) => `<div class="row" style="margin-bottom:12px"><button class="icon-btn sm" data-act="scBack" aria-label="${esc(t('back'))}">${ic('back', 'sm')}</button><h2 class="grow" style="font-size:19px">${title}</h2></div>`;
A.scBack = () => { scStop(); UI.af.sel = null; setSheet(afHtml()); };
A.scOpen = async () => {
  scAf(); scStop();
  scShow(`${scHead(t('sc_bar'))}<div class="sc-cam"><video id="sc-v" playsinline muted autoplay></video><i></i><button class="icon-btn sm sc-torch hidden" data-act="scTorch" aria-label="${esc(t('sc_torch'))}">${ic('bolt', 'sm')}</button></div>
    <p class="small muted" id="sc-msg" style="text-align:center;margin:10px 0 14px">${t('sc_hint')}</p>
    <label class="btn block ghost" style="cursor:pointer;margin-bottom:14px">${ic('image', 'sm')} ${t('sc_fromPhoto')}<input type="file" accept="image/*" data-ch="scFile" style="display:none"></label>
    <div class="row" style="gap:8px"><input class="input grow" id="sc-code" inputmode="numeric" maxlength="14" autocomplete="off" placeholder="${esc(t('sc_type'))}"><button class="btn" data-act="scType" aria-label="${esc(t('sc_type'))}">${ic('search', 'sm')}</button></div><div id="sc-err" class="err-text"></div>`);
  const noCam = () => { const m = $('#sc-msg'), c = $('.sc-cam'); if (c) c.remove(); if (m) m.textContent = t('sc_noCam'); };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return noCam();
  let st; try { st = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); } catch (e) { return noCam(); }
  const v = $('#sc-v'); if (!v || SC.stream) { st.getTracks().forEach((x) => x.stop()); return; } // closed or reopened while asking
  SC.stream = st; v.srcObject = st; try { await v.play(); } catch (e) { /* the autoplay attribute does it */ }
  const tr = st.getVideoTracks()[0], cap = tr.getCapabilities ? tr.getCapabilities() : {}, tb = $('.sc-torch');
  if (cap.torch && tb) tb.classList.remove('hidden');
  if (cap.focusMode && cap.focusMode.includes('continuous')) tr.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(() => {});
  scLoop(v, st);
};
A.scTorch = (el) => { const tr = SC.stream && SC.stream.getVideoTracks()[0]; if (!tr) return; const on = !el.classList.contains('on'); tr.applyConstraints({ advanced: [{ torch: on }] }).then(() => el.classList.toggle('on', on)).catch(() => {}); };
let scDet; // native detector, when the phone has one
async function scNative(src) {
  if (scDet === undefined) { scDet = null; try { if ('BarcodeDetector' in window) { const f = await BarcodeDetector.getSupportedFormats(), w = ['ean_13', 'ean_8', 'upc_a'].filter((x) => f.includes(x)); if (w.length) scDet = new BarcodeDetector({ formats: w }); } } catch (e) { scDet = null; } }
  if (!scDet) return null;
  try { const r = await scDet.detect(src), x = r.find((y) => eanOk(y.rawValue)); return x ? x.rawValue : null; } catch (e) { return null; }
}
async function scLoop(v, st) {
  const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); let prev = null;
  while (SC.stream === st) {
    if (!v.isConnected) { scStop(); return; } // the sheet was closed
    if (v.videoWidth && !document.hidden) {
      let code = await scNative(v);
      if (!code) { const W = Math.min(1100, v.videoWidth), k = W / v.videoWidth, sh = v.videoHeight * 0.5; c.width = W; c.height = Math.round(sh * k); g.drawImage(v, 0, v.videoHeight * 0.25, v.videoWidth, sh, 0, 0, c.width, c.height); code = bcImage(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height); }
      if (code && code === prev && SC.stream === st && v.isConnected) { scStop(); if (window.haptic) window.haptic(30); scLookup(bcNorm(code)); return; }
      if (code) prev = code;
    }
    await new Promise((r) => setTimeout(r, 110));
  }
}
IN.scFile = async (el) => {
  const f = el.files && el.files[0]; if (!f) return; $('#sc-msg').textContent = t('sc_reading');
  let code = null;
  try {
    const im = new Image(); im.src = await downscaleImage(f, 1600); await im.decode(); code = await scNative(im);
    for (const max of [1600, 1000, 640]) {
      if (code) break;
      const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
      g.drawImage(im, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height).data; code = bcImage(d, c.width, c.height) || bcImage(d, c.width, c.height, true);
    }
  } catch (e) { code = null; }
  if (!$('#sc-msg')) return;
  if (code) { scStop(); scLookup(bcNorm(code)); } else $('#sc-msg').textContent = t('sc_noCode');
};
A.scType = () => { const c = $('#sc-code').value.replace(/\D/g, ''); if (!eanOk(c)) { $('#sc-err').textContent = t('sc_badCode'); return; } scStop(); scLookup(bcNorm(c)); };

/* ---------- lookup ---------- */
async function offGet(code) {
  const c = new AbortController(), tm = setTimeout(() => c.abort(), 9000);
  try {
    const r = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=product_name,product_name_az,product_name_ru,product_name_en,brands,nutriments,serving_quantity`, { signal: c.signal });
    if (r.status === 404) return null; if (!r.ok) throw new Error('off ' + r.status);
    const p = (await r.json()).product; if (!p) return null;
    const n = p.nutriments || {}, v = (k) => { const x = Number(n[k + '_100g']); return n[k + '_100g'] != null && x >= 0 && x <= 1000 ? Math.round(x * 10) / 10 : null; };
    let kcal = v('energy-kcal'); if (kcal == null && n['energy-kj_100g'] != null) kcal = Math.round(Number(n['energy-kj_100g']) / 4.184);
    const name = String(p['product_name_' + lang()] || p.product_name || p.product_name_en || '').trim(); if (!name && kcal == null) return null;
    const sq = Number(p.serving_quantity);
    return { name: name.slice(0, 80), brand: String(p.brands || '').split(',')[0].trim().slice(0, 40), g: 100, kcal, p: v('proteins'), f: v('fat'), c: v('carbohydrates'), fib: v('fiber'), portion: sq > 0 && sq < 2000 ? Math.round(sq) : null };
  } finally { clearTimeout(tm); }
}
const scBlank = (code, note) => ({ code, name: '', brand: '', g: 100, kcal: null, p: null, f: null, c: null, fib: null, portion: null, src: 'user', orig: '', note });
const scKey = (f) => [f.kcal, f.p, f.f, f.c].map((x) => Number(x) || 0).join('|');
async function scLookup(code) {
  const u = me(), own = (u.customFoods || []).find((f) => f.code === code && !f.hidden); if (own) return scUse(own.id);
  const pr = prFoods().find((f) => f.code === code && f.status === 'approved'); if (pr) return scUse(pr.id);
  const shop = bcShop(code); let off = null, net = false;
  if (!shop) {
    scShow(`${scHead(t('sc_bar'))}<div class="empty" id="sc-wait">${t('sc_search')}<div class="tiny muted num" style="margin-top:6px">${esc(code)}</div></div>`);
    try { off = await offGet(code); } catch (e) { net = true; }
    if (!$('#sc-wait')) return; // closed meanwhile
  }
  SC.f = Object.assign(scBlank(shop ? '' : code, off ? 'sc_fromOff' : net ? 'sc_net' : shop ? 'sc_shop' : 'sc_new'), off || {});
  if (off) { SC.f.src = 'off'; SC.f.orig = scKey(SC.f); }
  scShow(scForm());
}
function scUse(id) { const f = food(id); if (UI.af.pickFor != null) return qaPicked(f); Object.assign(UI.af, { sel: f.id, unit: f.portion ? 'portion' : 'g', amount: f.portion ? 1 : 100 }); scShow(afHtml()); }

/* ---------- label: photo and form ---------- */
async function scAiReady() {
  if (!BACKEND) return false;
  if (SC.ai == null) { try { const { data, error } = await BE.sb.functions.invoke('label', { body: { action: 'status' } }); if (error) throw error; SC.ai = !!(data && data.ready); } catch (e) { return false; } }
  return SC.ai;
}
A.scLabel = () => { scAf(); scStop(); SC.f = scBlank('', 'sc_labelSub'); scShow(scForm()); };
function scForm() {
  const f = SC.f, v = (x) => esc(x == null ? '' : typeof x === 'number' ? inNum(x) : x), fld = (k, lab) => `<label class="field"><span>${lab}</span><input class="input" inputmode="decimal" data-in="scF" data-k="${k}" value="${v(f[k])}"></label>`;
  scAiReady().then((ok) => { const b = $('#sc-ai'); if (b && ok) b.classList.remove('hidden'); });
  return `${scHead(t(f.src === 'off' ? 'sc_found' : 'sc_label'))}
    <p class="small ${f.note === 'sc_net' ? 'warn-t' : 'muted'}" id="sc-note" style="margin:-4px 0 12px">${t(f.note)}</p>
    <label class="btn block${SC.ai ? '' : ' hidden'}" id="sc-ai" style="cursor:pointer;margin-bottom:6px"><span id="sc-ai-t">${ic('camera', 'sm')} ${t('sc_photo')}</span><input type="file" accept="image/*" capture="environment" data-ch="scPhoto" style="display:none"></label>
    <label class="field" style="margin-top:8px"><span>${t('cfName')}</span><input class="input" data-in="scF" data-k="name" maxlength="80" autocomplete="off" value="${esc(f.name)}"></label>
    <label class="field"><span>${t('sc_brand')}</span><input class="input" data-in="scF" data-k="brand" maxlength="40" autocomplete="off" value="${esc(f.brand)}"></label>
    ${fld('g', t('sc_basis'))}
    <div class="grid2">${fld('kcal', t('kcal'))}${fld('p', t('protein') + ', ' + t('g'))}${fld('f', t('fat') + ', ' + t('g'))}${fld('c', t('carbs') + ', ' + t('g'))}${fld('fib', t('fiber') + ', ' + t('g'))}${fld('portion', t('sc_portion'))}</div>
    <p class="small warn-t" id="sc-warn" style="margin:0 0 10px">${scWarn()}</p><div id="sc-err" class="err-text"></div>
    <button class="btn block" data-act="scSave">${t('sc_save')}</button>
    ${f.code ? `<p class="tiny muted num" style="text-align:center;margin:10px 0 0">${esc(f.code)}</p>` : ''}${f.src === 'off' ? `<p class="tiny muted" style="text-align:center;margin:4px 0 0">${t('sc_offSrc')}</p>` : ''}`;
}
/* printed calories that do not match the macros usually mean a mistyped number */
function scWarn() { const f = SC.f, k = num(f.kcal), m = (num(f.p) || 0) * 4 + (num(f.c) || 0) * 4 + (num(f.f) || 0) * 9; return k != null && m && Math.abs(k - m) > Math.max(25, k * 0.25) ? t('sc_mism', { a: fmtNum(k), b: fmtNum(m) }) : ''; }
IN.scF = (el) => { SC.f[el.dataset.k] = el.value; const w = $('#sc-warn'); if (w) w.textContent = scWarn(); };
IN.scPhoto = async (el) => {
  const file = el.files && el.files[0]; if (!file || SC.busy) return;
  let ok = false; try { ok = localStorage.getItem(SC.aiOk) === '1'; } catch (e) { /* storage blocked */ }
  if (!ok) { if (!confirm(t('sc_consent'))) { el.value = ''; return; } try { localStorage.setItem(SC.aiOk, '1'); } catch (e) { /* storage blocked */ } }
  const f = SC.f, lab = $('#sc-ai-t'); SC.busy = true; if (lab) lab.textContent = t('sc_reading');
  try {
    const { data, error } = await BE.sb.functions.invoke('label', { body: { action: 'read', image: (await downscaleImage(file, 1568)).split(',')[1] } }); if (error) throw error;
    if (!data || !data.found) { f.note = data && data.error === 'limit' ? 'sc_limit' : data && data.error === 'unread' ? 'sc_unread' : 'sc_aiFail'; if (data && ['nokey', 'key'].includes(data.error)) SC.ai = false; }
    else Object.assign(f, { name: f.name || data.name, brand: f.brand || data.brand, g: data.basis_g || 100, kcal: data.kcal, p: data.protein, f: data.fat, c: data.carbs, fib: data.fiber, portion: f.portion || data.serving_g, src: 'label', note: 'sc_check' });
  } catch (e) { console.warn('label', e); f.note = 'sc_aiFail'; }
  SC.busy = false; if (SC.f === f && $('#sc-note')) scShow(scForm());
};
A.scSave = () => {
  const u = me(), f = SC.f, err = $('#sc-err'), name = String(f.name || '').trim(), g = num(f.g), kcal = num(f.kcal), [p, fat, c, fib] = [f.p, f.f, f.c, f.fib].map((x) => num(x) || 0);
  if (name.length < 2) { err.textContent = t('cfErrName'); return; }
  if (!g || g <= 0) { err.textContent = t('cfErrWeight'); return; }
  if (kcal == null && !(p || fat || c)) { err.textContent = t('cfErrValues'); return; }
  const per = (x) => Math.round(x / g * 1000) / 10, kc = per(kcal != null ? kcal : p * 4 + c * 4 + fat * 9);
  if (kc > 950 || per(p) + per(fat) + per(c) > 105) { err.textContent = t('sc_tooBig'); return; }
  const same = f.src === 'off' && f.orig === scKey({ kcal, p, f: fat, c }), por = num(f.portion);
  const d = { name, brand: String(f.brand || '').trim(), kcal: kc, p: per(p), f: per(fat), c: per(c), fib: per(fib), portion: por > 0 ? Math.round(por) : null, src: same ? 'off' : f.src === 'off' ? 'user' : f.src };
  const n = prName(d), x = { id: rid('cf_'), n: { az: n, ru: n, en: n }, syn: f.code ? [f.code] : [], kcal: d.kcal, p: d.p, f: d.f, c: d.c, fib: d.fib, m: prMicro(), portion: prPor(d.portion || 100), cat: 'custom', custom: true, recipe: false, source: d.src };
  if (f.code) x.code = f.code;
  u.customFoods = u.customFoods || []; u.customFoods.unshift(x); save();
  if (f.code && d.src !== 'off' && !S.session.viaAdmin) scShare(f.code, d);
  toast(t('saved')); scUse(x.id);
};
/* a typed or photographed product goes to the coach, who can open it to everyone */
async function scShare(code, d) {
  if ((S.products || []).some((r) => r.code === code)) return;
  const row = { code, data: d, status: 'pending', created_by: chUid(me()) };
  try {
    await chWrite((sb) => sb.from('products').insert(row).select('id,code,data,status,created_by,created_at').single(), (r) => { S.products = [r || Object.assign({ id: rid('p'), created_at: nowIso() }, row)].concat(S.products || []); });
    pushCoach('product', ''); pushFlush();
  } catch (e) { console.warn('product', e); }
}

/* ---------- coach: approve, edit, hide ---------- */
const prWait = () => { const seen = new Set(); return (S.products || []).filter((r) => r.status === 'pending' && !seen.has(r.code) && seen.add(r.code)); };
const prBy = (id) => (S.products || []).find((x) => x.id === id);
function prRow(r) {
  const d = r.data, w = S.users.find((x) => chUid(x) === r.created_by), wait = r.status === 'pending', hid = r.status === 'hidden';
  return `<div class="au-row"><b>${esc(prName(d))}</b>${hid ? ` <span class="pill">${t('pr_hidden')}</span>` : ''}<div class="tiny muted num">${fmtNum(d.kcal)} ${t('kcal')} · ${t('pShort')} ${fmtS(d.p)} · ${t('fShort')} ${fmtS(d.f)} · ${t('cShort')} ${fmtS(d.c)} / 100 ${t('g')}</div>
    <div class="tiny muted num">${esc(r.code)}${w ? ' · ' + esc(fullName(w)) : ''}${wait ? ' · ' + t(d.src === 'label' ? 'pr_byPhoto' : 'pr_byHand') : ''}</div>
    <div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap">${wait ? `<button class="btn sm" data-act="prSet" data-id="${r.id}" data-v="approved">${ic('check', 'sm')} ${t('pr_ok')}</button>` : ''}<button class="btn sm ghost" data-act="prEdit" data-id="${r.id}">${ic('edit', 'sm')} ${t('edit')}</button>${wait ? `<button class="btn sm line" data-act="prReject" data-id="${r.id}">${t('pr_no')}</button>` : `<button class="btn sm line" data-act="prSet" data-id="${r.id}" data-v="${hid ? 'approved' : 'hidden'}">${t(hid ? 'pr_show' : 'pr_hide')}</button>`}</div></div>`;
}
function prListHtml() {
  const q = normSearch(AD.prq || ''), done = (S.products || []).filter((r) => r.status !== 'pending' && (!q || normSearch(prName(r.data) + ' ' + r.code).includes(q)));
  return done.slice(0, 60).map(prRow).join('') || `<p class="small muted" style="margin:10px 0 0">${t(q ? 'nothingFound' : 'pr_baseNone')}</p>`;
}
function admProducts() {
  const wait = prWait();
  if (BACKEND && SC.ai == null) scAiReady().then(() => { if (SC.ai != null && AD.tab === 'products') render(); });
  return `<div class="card"><h3>${t('pr_wait')}</h3><p class="small muted" style="margin:4px 0 6px">${t('pr_waitSub')}</p>${wait.length ? wait.map(prRow).join('') : `<p class="small muted">${t('pr_none')}</p>`}</div>
    <div class="card"><h3 style="margin-bottom:8px">${t('pr_base')} <span class="tiny muted num">${(S.products || []).filter((r) => r.status === 'approved').length}</span></h3><input class="input" data-in="prQ" value="${esc(AD.prq || '')}" placeholder="${esc(t('searchFood'))}" autocomplete="off"><div id="pr-list">${prListHtml()}</div></div>
    ${BACKEND ? `<div class="card"><h3>${t('pr_ai')}</h3><p class="small ${SC.ai ? 'good-t' : 'muted'}" style="margin:6px 0 0">${SC.ai == null ? '…' : t(SC.ai ? 'pr_aiOn' : 'pr_aiOff')}</p></div>` : ''}`;
}
IN.prQ = (el) => { AD.prq = el.value; $('#pr-list').innerHTML = prListHtml(); };
async function prPut(r, patch) {
  // when the same code is already in the shared list, that row takes the new numbers and this one goes away
  const live = patch.status && r.status === 'pending' ? (S.products || []).find((x) => x.code === r.code && x.status !== 'pending') : null, tgt = live || r, full = Object.assign(live ? { data: r.data } : {}, patch);
  try {
    await chWrite((sb) => sb.from('products').update(Object.assign({ updated_at: nowIso() }, full)).eq('id', tgt.id), () => { S.products = S.products.map((x) => (x.id === tgt.id ? Object.assign({}, x, full) : x)); });
    const rest = patch.status ? S.products.filter((x) => x.code === r.code && x.status === 'pending' && x.id !== tgt.id).map((x) => x.id) : [];
    if (rest.length) await prDrop(rest);
    toast(t('saved')); render(); return true;
  } catch (e) { console.warn(e); toast(t('errNet'), 'err'); return false; }
}
const prDrop = (ids) => chWrite((sb) => sb.from('products').delete().in('id', ids), () => { S.products = S.products.filter((x) => !ids.includes(x.id)); });
A.prSet = (el) => prPut(prBy(el.dataset.id), { status: el.dataset.v });
A.prReject = async (el) => { const r = prBy(el.dataset.id); if (!confirm(t('pr_noQ'))) return; try { await prDrop(S.products.filter((x) => x.code === r.code && x.status === 'pending').map((x) => x.id)); render(); } catch (e) { toast(t('errNet'), 'err'); } };
A.prEdit = (el) => {
  const r = prBy(el.dataset.id), d = r.data, fld = (k, lab, txt) => `<label class="field"><span>${lab}</span><input class="input" id="pe-${k}"${txt ? '' : ' inputmode="decimal"'} value="${esc(txt ? d[k] || '' : d[k] == null ? '' : inNum(d[k]))}"></label>`;
  openSheet(`<h2 style="font-size:19px;margin-bottom:4px">${esc(prName(d))}</h2><p class="tiny muted num" style="margin:0 0 12px">${esc(r.code)} · ${t('pr_per100')}</p>${fld('name', t('cfName'), 1)}${fld('brand', t('sc_brand'), 1)}<div class="grid2">${fld('kcal', t('kcal'))}${fld('p', t('protein'))}${fld('f', t('fat'))}${fld('c', t('carbs'))}${fld('fib', t('fiber'))}${fld('portion', t('sc_portion'))}</div><div id="pe-err" class="err-text"></div>
    <button class="btn block" data-act="prSave" data-id="${r.id}">${t(r.status === 'pending' ? 'pr_saveOk' : 'save')}</button>`);
};
A.prSave = async (el) => {
  const r = prBy(el.dataset.id), n = (k) => num($('#pe-' + k).value) || 0, name = $('#pe-name').value.trim();
  if (name.length < 2) { $('#pe-err').textContent = t('cfErrName'); return; }
  if (n('kcal') > 950 || n('p') + n('f') + n('c') > 105) { $('#pe-err').textContent = t('sc_tooBig'); return; }
  const data = { name: name.slice(0, 80), brand: $('#pe-brand').value.trim().slice(0, 40), kcal: n('kcal'), p: n('p'), f: n('f'), c: n('c'), fib: n('fib'), portion: n('portion') ? Math.round(n('portion')) : null, src: r.data.src };
  if (await prPut(r, r.status === 'pending' ? { data, status: 'approved' } : { data })) closeSheet();
};
