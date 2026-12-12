/* br0coach — UI primitives: icons, sheet, toast, small charts, event delegation */
'use strict';

const ICONS = {
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
  home: '<path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9v11h4.5v-6h4v6h4.5V9"/>',
  dumbbell: '<path d="M6.5 7v10M3.5 9.5v5M17.5 7v10M20.5 9.5v5M6.5 12h11"/>',
  apple: '<path d="M12 7.2c-1.6-1.3-4.2-1.6-5.9-.1-2.2 1.9-1.8 6.3.1 9.7 1.2 2.2 2.9 4.4 4.6 3.8.6-.2.8-.5 1.2-.5s.6.3 1.2.5c1.7.6 3.4-1.6 4.6-3.8 1.9-3.4 2.3-7.8.1-9.7-1.7-1.5-4.3-1.2-5.9.1Z"/><path d="M12 7.2c0-2 .9-3.6 3-4.2"/>',
  clip: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 3.5h6v3H9zM8.5 11h7M8.5 15h4.5"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.1-3.7 4-5.7 7.5-5.7s6.4 2 7.5 5.7"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.8h-15Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  chev: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  chevL: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  edit: '<path d="M4.5 19.5h4l10-10-4-4-10 10v4Z"/><path d="m13 7 4 4"/>',
  more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  star: '<path d="m12 4 2.4 5 5.4.7-4 3.7 1 5.4L12 16.2 7.2 18.8l1-5.4-4-3.7 5.4-.7Z"/>',
  trash: '<path d="M4.5 7h15M10 7V4.5h4V7M6.5 7l1 13h9l1-13"/>',
  timer: '<circle cx="12" cy="13" r="7.5"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  chart: '<path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/>',
  chat: '<path d="M4.5 18.5V7a2.5 2.5 0 0 1 2.5-2.5h10A2.5 2.5 0 0 1 19.5 7v7a2.5 2.5 0 0 1-2.5 2.5H8.5l-4 3Z"/>',
  phone: '<path d="M6.5 3.5h3l1.5 4.5-2 1.3a11 11 0 0 0 5.7 5.7l1.3-2 4.5 1.5v3a2 2 0 0 1-2 2A15.5 15.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M3 3l18 18M10.6 6A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.8 3.5M6.6 6.6C4 8.3 2.5 12 2.5 12S6 18.5 12 18.5c1.7 0 3.2-.5 4.4-1.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  camera: '<path d="M4 8.5A2 2 0 0 1 6 6.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="3.5"/>',
  logout: '<path d="M14 4.5H6.5v15H14M10 12h10M16.5 8.5 20 12l-3.5 3.5"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5Z"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/>',
  users: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.9-3.2 3.2-4.8 6-4.8s5.1 1.6 6 4.8"/><path d="M15.5 5.5a3.2 3.2 0 0 1 0 6.2M17.5 14.9c1.7.6 2.9 2 3.5 4.6"/>',
  megaphone: '<path d="M4 10v4h3l7 4.5v-13L7 10Z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9.5a4 4 0 0 1 6 0l-2 2.2"/>',
  arrowUp: '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
  arrowDown: '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
  arrowRight: '<path d="M5 12h14M13.5 6.5 19 12l-5.5 5.5"/>',
  play: '<path d="M8 5.5v13l10-6.5Z"/>',
  pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4.5v4.5H15"/>',
  card: '<rect x="3.5" y="6" width="17" height="12.5" rx="2.5"/><path d="M3.5 10h17M7 15h3"/>',
  flame: '<path d="M12 21c-3.6 0-6-2.4-6-5.6 0-3.6 3-5.4 3.6-9.4 2.4 1.4 3.4 3.4 3.4 5 1-.6 1.6-1.6 1.8-2.6 1.8 1.6 3.2 4 3.2 7 0 3.2-2.4 5.6-6 5.6Z"/>',
  bolt: '<path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12Z"/>',
  moonSleep: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 5-4.5 4 3.5 2.5-2 4.5 3.5"/>',
  send: '<path d="M4.5 12 20 4.5 15.5 20l-3-6.5Z"/><path d="m12.5 13.5 7.5-9"/>',
  stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="2.5" fill="currentColor" stroke="none"/>',
  eyeView: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>'
};
/* brand mark: the brocoach app icon (moss rounded square, bone barbell crossed with a volt fork), same in both themes */
function logoMark(size) { return '<span class="mark" style="width:' + size + 'px;height:' + size + 'px"><img src="assets/brocoach-mark.svg?v=2" alt="brocoach"></span>'; }
function ic(name, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || '') + '</svg>'; }
window.PH_EX = '<svg class="i lg" viewBox="0 0 24 24" aria-hidden="true">' + ICONS.dumbbell + '</svg>';
function exImg(e, cls) {
  if (!e) return '<div class="thumb ' + (cls || '') + '">' + window.PH_EX + '</div>';
  const big = /\blg\b/.test(cls || ''), f = big ? window.exAnim : (window.exAnimLazy || window.exAnim);
  return '<div class="thumb exa-wrap ' + (cls || '') + '">' + (f ? f(e) : window.PH_EX) + '</div>';
}

/* ---------- toast ---------- */
let toastTimer = null;
function toast(msg, kind) {
  const el = $('#toast'); if (!el) return;
  el.textContent = msg; el.className = 'toast show' + (kind === 'err' ? ' err' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = 'toast'; }, 2400);
}

/* ---------- bottom sheet ---------- */
let sheetOnClose = null;
/* each open sheet owns one history entry, so the phone's Back button / swipe-back closes the sheet instead of leaving the page */
const SHEET_H = { on: false, skipPop: false, after: null };
function openSheet(html, opts) {
  const o = opts || {};
  closeSheet(true, 'swap');
  const push = () => { if (SHEET_H.on || !$('.sheet')) return; try { history.pushState({ sheet: 1 }, ''); SHEET_H.on = true; } catch (e) { /* history blocked */ } };
  const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.dataset.act = 'closeSheet';
  const sh = document.createElement('div'); sh.className = 'sheet' + (o.wide ? ' wide' : ''); sh.setAttribute('role', 'dialog');
  sh.innerHTML = '<div class="grab"></div><div class="sheet-body">' + html + '</div>';
  document.body.appendChild(bg); document.body.appendChild(sh);
  sheetOnClose = o.onClose || null;
  if (SHEET_H.skipPop) { const prev = SHEET_H.after; SHEET_H.after = () => { if (prev) prev(); push(); }; } else push();
  requestAnimationFrame(() => { bg.classList.add('show'); sh.classList.add('show'); });
  return sh;
}
function setSheet(html) { const b = $('.sheet .sheet-body'); if (b) b.innerHTML = html; }
function closeSheet(instant, why) {
  const bg = $('.sheet-bg'), sh = $('.sheet');
  if (!sh) return;
  if (why !== 'swap' && SHEET_H.on) {
    SHEET_H.on = false;
    if (why !== 'pop' && history.state && history.state.sheet) { SHEET_H.skipPop = true; history.back(); }
  }
  const cb = sheetOnClose; sheetOnClose = null;
  if (instant) { bg && bg.remove(); sh.remove(); }
  else { bg && bg.classList.remove('show'); sh.classList.remove('show'); setTimeout(() => { bg && bg.remove(); sh.remove(); }, 280); }
  if (cb) cb();
}

/* ---------- small visual components ---------- */
function ring(pct, size) {
  const r = 15, c = 2 * Math.PI * r, p = clamp(pct || 0, 0, 1);
  return '<svg class="ring" viewBox="0 0 38 38"' + (size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '') + '><circle class="bg" cx="19" cy="19" r="' + r + '"/><circle class="fg" cx="19" cy="19" r="' + r + '" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - p)).toFixed(1) + '" transform="rotate(-90 19 19)"/></svg>';
}
function donut(segs, size) { // segs: [{v, cls}]
  const r = 42, c = 2 * Math.PI * r, total = sum(segs.map((s) => s.v)) || 1;
  let off = 0, out = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="var(--bar-dim)" stroke-width="10"/>';
  const colors = { p: 'var(--bar-sel)', f: 'var(--amber-2)', c: 'var(--sage)' };
  if (sum(segs.map((s) => s.v)) > 0) segs.forEach((s) => {
    const len = c * s.v / total;
    if (len > 0.5) out += '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + colors[s.cls] + '" stroke-width="10" stroke-dasharray="' + Math.max(0, len - 1.5).toFixed(2) + ' ' + c.toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" stroke-linecap="round"/>';
    off += len;
  });
  return out + '</svg>';
}
function barsHtml(items) { // [{v, label, sel}]
  const max = Math.max.apply(null, items.map((i) => i.v).concat([1]));
  return '<div class="bars">' + items.map((i) => '<div class="b' + (i.sel ? ' sel' : '') + '"><i style="height:' + Math.max(4, (i.v / max) * 72).toFixed(0) + 'px"></i><span>' + esc(i.label) + '</span></div>').join('') + '</div>';
}
function lineChart(pts, opts) { // pts: [{date, y}]
  const o = opts || {};
  const W = 340, H = o.h || 170, pl = 34, pr = 10, pt = 12, pb = 24;
  if (!pts.length) return '';
  const ys = pts.map((p) => p.y);
  let lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
  if (hi - lo < 1) { hi += 1; lo -= 1; }
  const padY = (hi - lo) * 0.15; lo -= padY; hi += padY;
  const x = (i) => pl + (pts.length === 1 ? (W - pl - pr) / 2 : i * (W - pl - pr) / (pts.length - 1));
  const y = (v) => pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo));
  let g = '';
  for (let k = 0; k <= 3; k++) { const v = lo + (hi - lo) * k / 3; g += '<line class="axis" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '"/><text class="lbl" x="' + (pl - 6) + '" y="' + (y(v) + 3).toFixed(1) + '" text-anchor="end">' + fmtS(v, 0) + '</text>'; }
  const d = pts.map((p, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(p.y).toFixed(1)).join(' ');
  const area = d + ' L' + x(pts.length - 1).toFixed(1) + ' ' + (H - pb) + ' L' + x(0).toFixed(1) + ' ' + (H - pb) + ' Z';
  const lbls = [0, Math.floor((pts.length - 1) / 2), pts.length - 1].filter((v, i, a) => a.indexOf(v) === i)
    .map((i) => '<text class="lbl" x="' + x(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(fmtDate(pts[i].date, { short: true })) + '</text>').join('');
  const dots = pts.map((p, i) => '<circle class="pt" cx="' + x(i).toFixed(1) + '" cy="' + y(p.y).toFixed(1) + '" r="' + (i === pts.length - 1 ? 4.5 : 2.8) + '"/>').join('');
  return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '">' + g + '<path class="area" d="' + area + '"/><path class="line" d="' + d + '"/>' + dots + lbls + '</svg></div>';
}
function volChart(pts) {
  const W = 340, H = 110, pb = 20, n = pts.length;
  if (!n) return '';
  const max = Math.max.apply(null, pts.map((p) => p.vol).concat([1]));
  const bw = Math.min(26, (W - 10) / n - 6);
  let out = '';
  pts.forEach((p, i) => {
    const h = Math.max(3, (p.vol / max) * (H - pb - 8));
    const xx = 5 + i * ((W - 10) / n) + ((W - 10) / n - bw) / 2;
    out += '<rect class="vbar' + (i === n - 1 ? ' sel' : '') + '" x="' + xx.toFixed(1) + '" y="' + (H - pb - h).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="6"/>';
  });
  out += '<text class="lbl" x="5" y="' + (H - 4) + '">' + esc(fmtDate(pts[0].date, { short: true })) + '</text><text class="lbl" x="' + (W - 5) + '" y="' + (H - 4) + '" text-anchor="end">' + esc(fmtDate(pts[n - 1].date, { short: true })) + '</text>';
  return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '">' + out + '</svg></div>';
}
function seg(name, value, options) { // options: [[val,label]]
  return '<div class="seg">' + options.map((o) => '<button type="button" class="' + (String(o[0]) === String(value) ? 'on' : '') + '" data-act="' + name + '" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>').join('') + '</div>';
}
function statusPill(st) { return '<span class="pill st-' + st + '">' + esc(t('st_' + st)) + '</span>'; }

/* ---------- image downscale (check-in photos, broadcast images) ---------- */
function downscaleImage(file, max) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error('read'));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode'));
      img.onload = () => {
        const k = Math.min(1, (max || 800) / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.72));
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

/* ---------- event delegation ---------- */
const A = {}; // click actions
const IN = {}; // input/change handlers
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = A[el.dataset.act];
  if (!fn) { console.warn('no action', el.dataset.act); return; }
  if (el.tagName === 'A' && !el.dataset.allowDefault) e.preventDefault();
  fn(el, e);
});
function onField(e) {
  const el = e.target.closest('[data-in]');
  if (!el) return;
  const fn = IN[el.dataset.in];
  if (fn) fn(el, e);
}
document.addEventListener('input', onField);
document.addEventListener('change', (e) => { const el = e.target.closest('[data-ch]'); if (el && IN[el.dataset.ch]) IN[el.dataset.ch](el, e); });
window.addEventListener('popstate', () => {
  if (SHEET_H.skipPop) { SHEET_H.skipPop = false; const f = SHEET_H.after; SHEET_H.after = null; if (f) f(); return; }
  if ($('.sheet')) closeSheet(false, 'pop');
  else if (history.state && history.state.sheet) { SHEET_H.skipPop = true; history.back(); } // stale entry of a sheet that was left by navigating
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeSheet();
  if (e.key === 'Enter') { const el = e.target.closest('[data-enter]'); if (el && A[el.dataset.enter]) { e.preventDefault(); A[el.dataset.enter](el, e); } }
});
/* tap outside a sheet: if the keyboard is open (a field in the sheet has focus), the first tap only hides the keyboard */
A.closeSheet = () => {
  const a = document.activeElement;
  if (a && a.closest && a.closest('.sheet') && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { a.blur(); return; }
  closeSheet();
};
/* keep sheets above the on-screen keyboard: --kb = keyboard height, --vvh = visible height */
(function () {
  const vv = window.visualViewport; if (!vv) return;
  const fit = () => {
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
    const root = document.documentElement.style;
    root.setProperty('--kb', (kb > 60 ? kb : 0) + 'px');
    root.setProperty('--vvh', Math.round(vv.height) + 'px');
  };
  vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit();
})();
/* typing in a sheet: keep the field in view (it stays at the top while results update below) */
document.addEventListener('focusin', (e) => {
  const el = e.target; if (!el.closest || !el.closest('.sheet') || el.tagName !== 'INPUT') return;
  setTimeout(() => { try { el.scrollIntoView({ block: 'nearest' }); } catch (err) { /* old browsers */ } }, 250);
});
A.go = (el) => go(el.dataset.to);
A.back = (el) => { if (el.dataset.to) go(el.dataset.to); else history.length > 1 ? history.back() : go('#/home'); };

/* date of birth as three selects (day · month · year) — used for the password-recovery answer */
function dobPick(id, iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''), y0 = new Date().getFullYear();
  const opt = (v, l, sel) => `<option value="${v}"${sel ? ' selected' : ''}>${l}</option>`;
  const days = [opt('', t('dob_d'), !m)].concat(Array.from({ length: 31 }, (_, i) => opt(i + 1, i + 1, m && Number(m[3]) === i + 1)));
  const mons = [opt('', t('dob_m'), !m)].concat(tArr('months').map((n, i) => opt(i + 1, esc(n), m && Number(m[2]) === i + 1)));
  const yrs = [opt('', t('dob_y'), !m)]; for (let y = y0 - 8; y >= y0 - 100; y--) yrs.push(opt(y, y, m && Number(m[1]) === y));
  return `<div class="dob-pick" id="${id}"><select class="input" data-p="d" aria-label="${esc(t('dob_d'))}">${days.join('')}</select><select class="input" data-p="m" aria-label="${esc(t('dob_m'))}">${mons.join('')}</select><select class="input" data-p="y" aria-label="${esc(t('dob_y'))}">${yrs.join('')}</select></div>`;
}
/* → 'YYYY-MM-DD', or null when a part is missing or the date doesn't exist (31 Feb) */
function dobRead(id) {
  const box = document.getElementById(id); if (!box) return null;
  const g = (p) => Number(box.querySelector(`[data-p="${p}"]`).value);
  const d = g('d'), m = g('m'), y = g('y'); if (!d || !m || !y) return null;
  const dt = new Date(Date.UTC(y, m - 1, d)); if (dt.getUTCDate() !== d || dt.getUTCMonth() !== m - 1) return null;
  return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
function dobAnswer(iso) { return 'dob' + String(iso).replace(/-/g, ''); }

/* drag to reorder: a list [data-sort="name"] of .srt-it rows, each with a ≡ handle (.srt-h) on the left.
   The row follows the finger and swaps with its neighbours as it passes their middle; on drop
   SORT[name](list, order) gets the rows' data-k values in the new order. The handle never opens its row. */
const SORT = {};
const srtH = () => '<span class="srt-h" role="button" aria-label="↕"><svg viewBox="0 0 24 24"><path d="M5 7h14M5 12h14M5 17h14"/></svg></span>';
(function () {
  let D = null;
  const sib = (el, k) => { const x = el[k]; return x && x.classList.contains('srt-it') ? x : null; };
  window.addEventListener('pointerdown', (ev) => {
    const h = ev.target.closest('.srt-h'), it = h && h.closest('.srt-it'), list = it && it.closest('[data-sort]'); if (!list) return;
    ev.preventDefault();
    D = { it, list, y0: ev.clientY, t0: it.offsetTop, id: ev.pointerId, moved: false };
    try { h.setPointerCapture(ev.pointerId); } catch (e) {}
    it.classList.add('srt-drag'); document.body.classList.add('srt-on');
  }, { passive: false });
  window.addEventListener('pointermove', (ev) => {
    if (!D || ev.pointerId !== D.id) return; ev.preventDefault();
    const it = D.it, dy = () => ev.clientY - D.y0 - (it.offsetTop - D.t0);
    let n;
    while ((n = sib(it, 'nextElementSibling')) && dy() > n.offsetHeight / 2) { D.list.insertBefore(n, it); D.moved = true; }
    while ((n = sib(it, 'previousElementSibling')) && -dy() > n.offsetHeight / 2) { D.list.insertBefore(it, n); D.moved = true; }
    it.style.transform = 'translateY(' + dy() + 'px)';
  }, { passive: false });
  const end = (ev) => {
    if (!D || ev.pointerId !== D.id) return;
    const { it, list, moved } = D; D = null;
    it.classList.remove('srt-drag'); it.style.transform = ''; document.body.classList.remove('srt-on');
    const fn = SORT[list.dataset.sort]; if (!moved || !fn) return;
    fn(list, Array.from(list.children).filter((c) => c.classList.contains('srt-it')).map((c) => Number(c.dataset.k)));
  };
  window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
  window.addEventListener('click', (ev) => { if (ev.target.closest && ev.target.closest('.srt-h')) { ev.stopPropagation(); ev.preventDefault(); } }, true);
})();
