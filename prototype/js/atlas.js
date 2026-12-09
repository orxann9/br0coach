/* br0coach — muscle atlas (5th tab) and the 3D muscle map of each exercise.
   Data: data/muscles.js (MUSCLES, MUSCLE_ACT, MUSCLE_PARTS); 3D: js/body3d.js. */
ICONS.body = '<circle cx="12" cy="4.3" r="2.1"/><path d="M6 8.2c2 .7 4 1 6 1s4-.3 6-1M12 9.2v5.3M9.6 21l1.1-6.5h2.6l1.1 6.5M8.3 13.6 9 9.4M15.7 13.6 15 9.4"/>';
const MUS_BY = {}; MUSCLES.forEach((m) => { MUS_BY[m.id] = m; });
function musName(id) { const m = MUS_BY[id]; return m ? m.n[lang()] || m.n.az : id; }
function grpName(g) { const x = MUSCLE_GROUPS.find((a) => a[0] === g); return x ? x[1][lang()] || x[1].az : g; }
function partName(n) {
  const b = String(n || '').toLowerCase().replace(/\b(right|left) /, '').replace(/ of (right|left) /, ' of ').replace(/ muscle$/, '').trim();
  const p = MUSCLE_PARTS[b]; return p ? p[lang()] || p.az : b.charAt(0).toUpperCase() + b.slice(1);
}
function heatK(p) { return p >= 70 ? 'hi' : p >= 40 ? 'mid' : 'lo'; }
/* exercises for a muscle: highest share first; ties → the more isolated lift (less load spread over other muscles) */
function exForMuscle(id) {
  return EXERCISES.map((e) => {
    const a = MUSCLE_ACT[e.id] || {}, p = a[id] || 0; if (!p) return null;
    const vals = Object.values(a), sum = vals.reduce((s, x) => s + x, 0), top = Math.max(...vals);
    const second = vals.filter((x) => x !== p).reduce((m, x) => Math.max(m, x), 0);
    return { e, p, iso: p / sum, isoLift: p >= 90 && p === top && second <= p * 0.66 };
  }).filter(Boolean).sort((a, b) => (b.p + b.iso * 12) - (a.p + a.iso * 12));
}
function roleOf(r) { return r.isoLift ? 'role_iso' : r.p >= 80 ? 'role_main' : r.p >= 50 ? 'role_strong' : r.p >= 25 ? 'role_help' : 'role_stab'; }
function exMuscles(exId) { const a = MUSCLE_ACT[exId] || {}; return Object.keys(a).map((id) => ({ id, p: a[id] })).sort((x, y) => y.p - x.p); }

/* ---------- atlas screen ---------- */
const AT = { el: null, v: null };
function scrAtlas() {
  UI.at = UI.at || { sel: null, part: null, grp: null, all: false };
  const s = UI.at;
  return `<div class="view atlas">
    <div class="at-top"><div><h1 class="serif">${t('at_title')}</h1><p class="small muted" style="margin:2px 0 0">${t('at_sub')}</p></div></div>
    <div class="at-stage">
      <div id="at-slot" class="at-slot"></div>
      <div class="b3d-ctl">${[['front', 'at_front'], ['back', 'at_back'], ['left', 'at_side']].map(([v, k]) => `<button class="chip" data-act="atView" data-v="${v}">${t(k)}</button>`).join('')}<button class="chip" data-act="atView" data-v="reset" aria-label="${esc(t('at_reset'))}">${ic('refresh', 'sm')}</button></div>
      <div class="b3d-zoom"><button class="icon-btn" data-act="atZoom" data-v="0.7" aria-label="+">${ic('plus', 'sm')}</button><button class="icon-btn" data-act="atZoom" data-v="1.4" aria-label="−">${ic('minus', 'sm')}</button></div>
      <div id="at-tag" class="at-tag">${atTag()}</div>
    </div>
    <p class="tiny muted at-hint">${t('at_hint')}</p>
    <div id="at-groups">${atGroups()}</div>
    <div id="at-panel">${atPanel()}</div>
    <p class="tiny muted at-credit">${t('at_credit')}</p>
  </div>`;
}
function atTag() {
  const s = UI.at; if (!s || (!s.sel && !s.part)) return `<span class="at-tag-in idle">${ic('body', 'sm')} ${t('at_pickT')}</span>`;
  const n = s.sel ? exForMuscle(s.sel).length : 0;
  return `<button class="at-tag-in" data-act="atJump"><b>${esc(s.sel ? musName(s.sel) : partName(s.part))}</b>${s.sel ? `<span>${t('at_exN', { n })} ↓</span>` : ''}</button>`;
}
function atGroups() {
  const s = UI.at, g = s.grp || (s.sel && MUS_BY[s.sel] ? MUS_BY[s.sel].g : null);
  return `<div class="chips scroll at-g">${MUSCLE_GROUPS.map(([id]) => `<button class="chip${g === id ? ' on' : ''}" data-act="atGroup" data-v="${id}">${esc(grpName(id))}</button>`).join('')}</div>
    ${g ? `<div class="chips at-m">${MUSCLES.filter((m) => m.g === g).map((m) => `<button class="chip${s.sel === m.id ? ' on' : ''}" data-act="atSel" data-v="${m.id}">${esc(musName(m.id))}</button>`).join('')}</div>` : ''}`;
}
function atPanel() {
  const s = UI.at;
  if (!s.sel && !s.part) return `<div class="card at-empty"><div class="at-empty-ic">${ic('body')}</div><div><b>${t('at_emptyT')}</b><p class="small muted" style="margin:4px 0 0">${t('at_emptyS')}</p></div></div>`;
  if (!s.sel) return `<div class="card"><div class="at-h"><div class="grow"><h2>${esc(partName(s.part))}</h2></div><button class="icon-btn" data-act="atSel" data-v="" aria-label="${esc(t('close'))}">${ic('x', 'sm')}</button></div><p class="small muted" style="margin:8px 0 0">${t('at_none')}</p></div>`;
  const list = exForMuscle(s.sel), m = MUS_BY[s.sel], shown = s.all ? list : list.slice(0, 12);
  return `<div class="card at-card">
    <div class="at-h"><div class="grow"><div class="label">${esc(grpName(m.g))}</div><h2>${esc(musName(s.sel))}</h2>${s.part ? `<div class="tiny muted">${esc(partName(s.part))}</div>` : ''}</div><button class="icon-btn" data-act="atSel" data-v="" aria-label="${esc(t('close'))}">${ic('x', 'sm')}</button></div>
    <p class="tiny muted at-note">${t('at_listNote')}</p>
    <div class="at-list">${shown.map((r, i) => exRow(r.e, r.p, t(roleOf(r)), i + 1)).join('')}</div>
    ${list.length > 12 ? `<button class="btn sm ghost block" style="margin-top:10px" data-act="atMore">${s.all ? t('at_less') : t('at_all', { n: list.length })}</button>` : ''}
  </div>`;
}
function exRow(e, p, sub, rank) {
  return `<div class="at-row tap" data-act="exInfo" data-id="${e.id}">${rank ? `<span class="at-rk">${rank}</span>` : ''}${exImg(e)}<div class="grow" style="min-width:0"><div class="at-nm">${esc(exName(e))}</div><div class="tiny muted">${esc(sub)} · ${t('eq_' + (e.eq || 'none'))}</div></div><div class="at-pct ${heatK(p)}"><b class="num">${p}%</b><span><i style="width:${p}%"></i></span></div></div>`;
}
function mountAtlas() {
  const slot = $('#at-slot'); if (!slot || !window.Body3D) return;
  if (!AT.el) {
    AT.el = document.createElement('div'); AT.el.className = 'at-3d';
    AT.v = Body3D.create(AT.el, { selected: UI.at.sel, focus: UI.at.sel, errText: t('at_err'), onPick: atPick });
  }
  slot.appendChild(AT.el);
  AT.v.select(UI.at.sel, null);
  if (UI.at.focusReq) { AT.v.focus(UI.at.focusReq); UI.at.focusReq = null; }
}
function atRefresh() {
  const tg = $('#at-tag'), gp = $('#at-groups'), pn = $('#at-panel');
  if (tg) tg.innerHTML = atTag(); if (gp) gp.innerHTML = atGroups(); if (pn) pn.innerHTML = atPanel();
}
function atPick(m) {
  const s = UI.at;
  if (!m) { s.sel = null; s.part = null; } else { s.sel = m.f || null; s.part = m.n; if (s.sel) s.grp = MUS_BY[s.sel].g; }
  s.all = false;
  if (AT.v) AT.v.select(s.sel, s.sel ? null : m);
  atRefresh();
}
A.atSel = (el) => {
  const s = UI.at, id = el.dataset.v || null; s.sel = id; s.part = null; s.all = false;
  if (id) s.grp = MUS_BY[id].g;
  if (AT.v) { AT.v.select(id, null); if (id) AT.v.focus(id); else AT.v.view('reset'); }
  atRefresh();
};
A.atGroup = (el) => { const s = UI.at; s.grp = s.grp === el.dataset.v ? null : el.dataset.v; const gp = $('#at-groups'); if (gp) gp.innerHTML = atGroups(); };
A.atView = (el) => { if (AT.v) AT.v.view(el.dataset.v); };
A.atZoom = (el) => { if (AT.v) AT.v.zoom(Number(el.dataset.v)); };
A.atMore = () => { UI.at.all = !UI.at.all; const pn = $('#at-panel'); if (pn) pn.innerHTML = atPanel(); };
A.atJump = () => { const pn = $('#at-panel'); if (pn) pn.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

/* ---------- exercise → 3D heat map sheet ---------- */
let HM = null;
A.exInfo = (el) => {
  const e = ex(el.dataset.id); if (!e) return;
  const list = exMuscles(e.id), top = list[0], back = top && MUS_BY[top.id] && MUS_BY[top.id].v === 'b', fromLog = el.dataset.from === 'log';
  const sh = openSheet(`<div class="hm">
    <div class="label">${t('cat_' + e.cat)} · ${t('eq_' + (e.eq || 'none'))}</div>
    <h2 class="serif" style="margin:2px 0 10px">${esc(exName(e))}</h2>
    <div class="hm-stage"><div id="hm-slot" class="at-slot"></div>
      <div class="b3d-ctl">${[['front', 'at_front'], ['back', 'at_back'], ['left', 'at_side']].map(([v, k]) => `<button class="chip" data-act="hmView" data-v="${v}">${t(k)}</button>`).join('')}</div>
      <div class="b3d-zoom"><button class="icon-btn" data-act="hmZoom" data-v="0.7" aria-label="+">${ic('plus', 'sm')}</button><button class="icon-btn" data-act="hmZoom" data-v="1.4" aria-label="−">${ic('minus', 'sm')}</button></div>
      <div id="hm-tag" class="at-tag"></div>
    </div>
    <div class="hm-leg"><span><i class="hi"></i>${t('hm_hi')}</span><span><i class="mid"></i>${t('hm_mid')}</span><span><i class="lo"></i>${t('hm_lo')}</span></div>
    <div class="label" style="margin:14px 0 6px">${t('hm_title')}</div>
    ${list.length ? `<div class="hm-list">${list.map((m) => `<div class="hm-row tap" data-act="hmSel" data-v="${m.id}"><span class="hm-dot ${heatK(m.p)}"></span><span class="grow">${esc(musName(m.id))}</span><span class="at-pct ${heatK(m.p)}"><b class="num">${m.p}%</b><span><i style="width:${m.p}%"></i></span></span></div>`).join('')}</div>` : `<p class="small muted">${t('hm_none')}</p>`}
    <p class="tiny muted" style="margin:8px 0 0">${t('hm_note')}</p>
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap">${fromLog ? '' : `<button class="btn sm" data-act="pickEx" data-id="${e.id}">${ic('plus', 'sm')} ${t('hm_log')}</button>`}${top ? `<button class="btn sm ghost" data-act="hmAtlas" data-v="${top.id}">${ic('body', 'sm')} ${t('hm_atlas')}</button>` : ''}</div>
    <p class="tiny muted at-credit">${t('at_credit')}</p>
  </div>`, { wide: true, onClose: () => { if (HM) { HM.destroy(); HM = null; } } });
  const slot = sh.querySelector('#hm-slot'), heat = MUSCLE_ACT[e.id] || {};
  const box = document.createElement('div'); box.className = 'at-3d'; slot.appendChild(box);
  if (HM) HM.destroy();
  HM = Body3D.create(box, { heat, yaw: back ? Math.PI : 0, errText: t('at_err'), onPick: (m) => hmPick(m, heat) });
};
function hmPick(m, heat) {
  const tg = $('#hm-tag'); if (!tg) return;
  if (!m) { tg.innerHTML = ''; if (HM) HM.select(null); return; }
  const p = m.f ? heat[m.f] || 0 : 0; if (HM) HM.select(m.f || null, m.f ? null : m);
  tg.innerHTML = `<span class="at-tag-in"><b>${esc(m.f ? musName(m.f) : partName(m.n))}</b><span>${p ? p + '%' : t('hm_notUsed')}</span></span>`;
}
A.hmSel = (el) => { const id = el.dataset.v; if (HM) { HM.select(id, null); HM.focus(id); } const tg = $('#hm-tag'); if (tg) { const row = el.querySelector('.at-pct b'); tg.innerHTML = `<span class="at-tag-in"><b>${esc(musName(id))}</b><span>${row ? row.textContent : ''}</span></span>`; } };
A.hmView = (el) => { if (HM) HM.view(el.dataset.v); };
A.hmZoom = (el) => { if (HM) HM.zoom(Number(el.dataset.v)); };
A.hmAtlas = (el) => { const id = el.dataset.v; closeSheet(); UI.at = UI.at || {}; UI.at.sel = id; UI.at.part = null; UI.at.grp = MUS_BY[id] ? MUS_BY[id].g : null; UI.at.all = false; UI.at.focusReq = id; go('#/atlas'); };

/* small "muscles worked" strip for the exercise log screen */
function musStrip(e) {
  const list = exMuscles(e.id).slice(0, 3); if (!list.length) return '';
  return `<div class="mus-strip tap" data-act="exInfo" data-id="${e.id}" data-from="log"><span class="ms-ic">${ic('body', 'sm')}</span><span class="grow ms-l">${list.map((m) => `<span class="ms-c ${heatK(m.p)}">${esc(musName(m.id))} <b class="num">${m.p}%</b></span>`).join('')}</span><span class="ms-go">3D ${ic('chev', 'sm')}</span></div>`;
}
