/* br0coach — muscle atlas (5th tab) and the 3D muscle map of each exercise.
   Data: data/muscles.js (MUSCLES, MUSCLE_ACT, MUSCLE_PARTS); 3D: js/body3d.js. */
ICONS.body = '<circle cx="12" cy="4.3" r="2.1"/><path d="M6 8.2c2 .7 4 1 6 1s4-.3 6-1M12 9.2v5.3M9.6 21l1.1-6.5h2.6l1.1 6.5M8.3 13.6 9 9.4M15.7 13.6 15 9.4"/>';
const MUS_BY = {}; MUSCLES.forEach((m) => { MUS_BY[m.id] = m; });
/* split muscles (chest, triceps, abs, traps): the whole muscle is selectable too, under its parent id */
Object.keys(MUSCLE_PARENTS).forEach((p) => { const subs = MUSCLES.filter((m) => m.p === p); MUS_BY[p] = { id: p, g: subs[0].g, v: subs[0].v, n: MUSCLE_PARENTS[p], subs: subs.map((m) => m.id) }; });
const REG_K = { chest_up: 'mreg_up', chest: 'mreg_mid', chest_low: 'mreg_low', abs_up: 'mreg_up', abs_low: 'mreg_low', traps_up: 'mreg_up', traps_mid: 'mreg_mid', traps_low: 'mreg_low', triceps_long: 'mreg_long', triceps_lat: 'mreg_lat', triceps_med: 'mreg_med' };
function musIds(id) { const m = MUS_BY[id]; return m && m.subs ? m.subs : id; } // what the 3D viewer selects
function actOf(a, id) { const m = MUS_BY[id]; return m && m.subs ? Math.max(0, ...m.subs.map((k) => a[k] || 0)) : a[id] || 0; }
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
    const a = MUSCLE_ACT[e.id] || {}, p = actOf(a, id); if (!p) return null;
    const vals = exMuscles(e.id).map((x) => x.p), sum = vals.reduce((s, x) => s + x, 0), top = Math.max(...vals);
    const second = vals.filter((x) => x !== p).reduce((m, x) => Math.max(m, x), 0);
    return { e, p, iso: p / sum, isoLift: p >= 90 && p === top && second <= p * 0.66 };
  }).filter(Boolean).sort((a, b) => (b.p + b.iso * 12) - (a.p + a.iso * 12));
}
function roleOf(r) { return r.isoLift ? 'role_iso' : r.p >= 80 ? 'role_main' : r.p >= 50 ? 'role_strong' : r.p >= 25 ? 'role_help' : 'role_stab'; }
/* muscles of a lift, split muscles folded into one row (value = strongest region) with the regions' shares */
function exMuscles(exId) {
  const a = MUSCLE_ACT[exId] || {}, seen = {}, out = [];
  Object.keys(a).forEach((id) => {
    const p = MUS_BY[id] && MUS_BY[id].p;
    if (!p) { out.push({ id, p: a[id] }); return; }
    if (seen[p]) return; seen[p] = 1;
    const subs = MUS_BY[p].subs.filter((k) => a[k]).map((k) => ({ id: k, p: a[k] })), tot = subs.reduce((x, y) => x + y.p, 0);
    out.push({ id: p, p: Math.max(...subs.map((x) => x.p)), subs: subs.map((x) => Object.assign(x, { sh: Math.round(x.p / tot * 100) })) });
  });
  return out.sort((x, y) => y.p - x.p);
}
function splitTxt(m) { return m.subs && m.subs.length > 1 ? m.subs.map((x) => t(REG_K[x.id]) + ' ' + x.sh + '%').join(' · ') : ''; }

/* ---------- atlas screen ---------- */
const AT = { el: null, v: null };
function scrAtlas() { return `<div class="view atlas">${atlasBody()}</div>`; }
function atlasBody() {
  UI.at = UI.at || { sel: null, part: null, grp: null, all: false };
  return `<div class="at-top"><div><h1 class="serif">${t('at_title')}</h1><p class="small muted" style="margin:2px 0 0">${t('at_sub')}</p></div></div>
    <div class="at-main"><div class="at-stage">
      <div id="at-slot" class="at-slot"></div>
      <div class="b3d-ctl">${[['front', 'at_front'], ['back', 'at_back'], ['left', 'at_side']].map(([v, k]) => `<button class="chip" data-act="atView" data-v="${v}">${t(k)}</button>`).join('')}<button class="chip" data-act="atView" data-v="reset" aria-label="${esc(t('at_reset'))}">${ic('refresh', 'sm')}</button></div>
      <div class="b3d-zoom"><button class="icon-btn" data-act="atZoom" data-v="0.7" aria-label="+">${ic('plus', 'sm')}</button><button class="icon-btn" data-act="atZoom" data-v="1.4" aria-label="−">${ic('minus', 'sm')}</button></div>
      <div id="at-tag" class="at-tag">${atTag()}</div>${credBtn()}
    </div>
    <p class="tiny muted at-hint">${t('at_hint')}</p></div>
    <div class="at-side"><div id="at-groups">${atGroups()}</div>
    <div id="at-panel">${atPanel()}</div></div>`;
}
function atTag() {
  const s = UI.at; if (!s || (!s.sel && !s.part)) return `<span class="at-tag-in idle">${ic('body', 'sm')} ${t('at_pickT')}</span>`;
  const n = s.sel ? exForMuscle(s.sel).length : 0;
  return `<button class="at-tag-in" data-act="atJump"><b>${esc(s.sel ? musName(s.sel) : partName(s.part))}</b>${s.sel ? `<span>${t('at_exN', { n })} ↓</span>` : ''}</button>`;
}
function atGroups() {
  const s = UI.at, g = s.grp || (s.sel && MUS_BY[s.sel] ? MUS_BY[s.sel].g : null);
  return `<div class="chips scroll at-g">${MUSCLE_GROUPS.map(([id]) => `<button class="chip${g === id ? ' on' : ''}" data-act="atGroup" data-v="${id}">${esc(grpName(id))}</button>`).join('')}</div>
    ${g ? atMusList(g) : ''}`;
}
function atPanel() {
  const s = UI.at;
  if (!s.sel && !s.part) return `<div class="card at-empty"><div class="at-empty-ic">${ic('body')}</div><div><b>${t('at_emptyT')}</b><p class="small muted" style="margin:4px 0 0">${t('at_emptyS')}</p></div></div>`;
  if (!s.sel) return `<div class="card"><div class="at-h"><div class="grow"><h2>${esc(partName(s.part))}</h2></div><button class="icon-btn" data-act="atSel" data-v="" aria-label="${esc(t('close'))}">${ic('x', 'sm')}</button></div><p class="small muted" style="margin:8px 0 0">${t('at_none')}</p></div>`;
  const list = exForMuscle(s.sel), m = MUS_BY[s.sel], shown = s.all ? list : list.slice(0, 12);
  return `<div class="card at-card">
    <div class="at-h"><div class="grow"><div class="label">${esc(grpName(m.g))}</div><h2>${esc(musName(s.sel))}</h2>${m.p ? `<div class="tiny muted">${esc(musName(m.p))}</div>` : ''}${s.part ? `<div class="tiny muted">${esc(partName(s.part))}</div>` : ''}</div><button class="icon-btn" data-act="atSel" data-v="" aria-label="${esc(t('close'))}">${ic('x', 'sm')}</button></div>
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
    AT.v = Body3D.create(AT.el, { selected: UI.at.sel && musIds(UI.at.sel), focus: UI.at.sel && musIds(UI.at.sel), errText: t('at_err'), onPick: atPick });
  }
  slot.appendChild(AT.el);
  AT.v.select(UI.at.sel && musIds(UI.at.sel), null);
  if (UI.at.focusReq) { AT.v.focus(musIds(UI.at.focusReq)); UI.at.focusReq = null; }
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
  if (AT.v) { AT.v.select(id && musIds(id), null); if (id) AT.v.focus(musIds(id)); else AT.v.view('reset'); }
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
      <div id="hm-tag" class="at-tag"></div>${credBtn()}
    </div>
    <div class="hm-leg"><span><i class="hi"></i>${t('hm_hi')}</span><span><i class="mid"></i>${t('hm_mid')}</span><span><i class="lo"></i>${t('hm_lo')}</span></div>
    <div class="label" style="margin:14px 0 6px">${t('hm_title')}</div>
    ${list.length ? `<div class="hm-list">${list.map((m) => `<div class="hm-row tap" data-act="hmSel" data-v="${m.id}"><span class="hm-dot ${heatK(m.p)}"></span><span class="grow">${esc(musName(m.id))}${m.subs && m.subs.length > 1 ? `<span class="hm-split">${esc(splitTxt(m))}</span>` : ''}</span><span class="at-pct ${heatK(m.p)}"><b class="num">${m.p}%</b><span><i style="width:${m.p}%"></i></span></span></div>`).join('')}</div>` : `<p class="small muted">${t('hm_none')}</p>`}
    <div class="row" style="gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn sm" data-act="addToProg" data-id="${e.id}">${ic('plus', 'sm')} ${t('ap_btn')}</button>${top ? `<button class="btn sm ghost" data-act="hmAtlas" data-v="${top.id}">${ic('body', 'sm')} ${t('hm_atlas')}</button>` : ''}</div>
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
A.hmSel = (el) => { const id = el.dataset.v; if (HM) { HM.select(musIds(id), null); HM.focus(musIds(id)); } const tg = $('#hm-tag'); if (tg) { const row = el.querySelector('.at-pct b'); tg.innerHTML = `<span class="at-tag-in"><b>${esc(musName(id))}</b><span>${row ? row.textContent : ''}</span></span>`; } };
A.hmView = (el) => { if (HM) HM.view(el.dataset.v); };
A.hmZoom = (el) => { if (HM) HM.zoom(Number(el.dataset.v)); };
A.hmAtlas = (el) => { const id = el.dataset.v; closeSheet(); UI.at = UI.at || {}; UI.at.sel = id; UI.at.part = null; UI.at.grp = MUS_BY[id] ? MUS_BY[id].g : null; UI.at.all = false; UI.at.focusReq = id; if (S.session && S.session.admin) { AD.tab = 'atlas'; setTimeout(() => { go('#/admin'); render(); }, 60); } else setTimeout(() => go('#/atlas'), 60); };

/* small "muscles worked" strip for the exercise log screen */
function musStrip(e) {
  const list = exMuscles(e.id).slice(0, 3); if (!list.length) return '';
  return `<div class="mus-strip tap" data-act="exInfo" data-id="${e.id}" data-from="log"><span class="ms-ic">${ic('body', 'sm')}</span><span class="grow ms-l">${list.map((m) => `<span class="ms-c ${heatK(m.p)}">${esc(musName(m.id))} <b class="num">${m.p}%</b></span>`).join('')}</span><span class="ms-go">3D ${ic('chev', 'sm')}</span></div>`;
}

/* ---------- "add to my program": any day — the coach's days (stored as the student's own additions) or own drafts ---------- */
function newProgItem(e, rc) {
  const r = e.cat === 'strength' ? defaultRange(e.id) : null;
  return { exId: e.id, sets: e.cat === 'cardio' ? 1 : rc ? rc.n : 3, repMin: r ? r[0] : (e.cat === 'cardio' ? 20 : e.cat === 'time' ? 30 : 8), repMax: r ? r[1] : (e.cat === 'cardio' ? 30 : e.cat === 'time' ? 60 : 12), region: e.region, step: e.step };
}
function wdList(sched, i) { const w = tArr('wdShort'); return (sched || []).map((x, wd) => (x === i ? w[wd] : null)).filter(Boolean).join(', '); }
function apDayRow(d, i, sched, exId, kind, act, extra) {
  const has = (d.items || []).some((it) => it.exId === exId), wds = wdList(sched, i);
  return `<div class="ap-row${has ? ' dis' : ' tap'}"${has ? '' : ` data-act="${act}" data-i="${i}" data-id="${exId}"${extra || ''}`}>
    <span class="ap-k ${kind}">${ic(kind === 'coach' ? 'star' : 'edit', 'sm')}</span>
    <div class="grow" style="min-width:0"><div class="at-nm">${esc(dayTitle(d, i))}</div><div class="tiny muted">${t(kind === 'coach' ? 'ap_coach' : 'ap_own')} · ${wds ? esc(wds) : t('ap_noDay')} · ${(d.items || []).length} ${plural((d.items || []).length, 'exPl')}</div></div>
    ${has ? `<span class="pill">${t('ap_has')}</span>` : ic('plus')}</div>`;
}
A.addToProg = (el) => {
  const e = ex(el.dataset.id); if (!e) return;
  if (S.session && S.session.admin) { UI.apA = { exId: e.id, q: '', u: null }; openSheet(apAdminHtml()); return; }
  const u = me(), p = prog(u), st = isStudent(u), cl = st ? (u.program || EMPTY_PROG).days.length : 0;
  const rows = p.days.map((d, i) => apDayRow(d, i, p.schedule, e.id, st && i < cl ? 'coach' : 'own', 'apPick')).join('');
  openSheet(`<div class="label">${t('ap_label')}</div><h2 class="serif" style="margin:2px 0 4px">${esc(exName(e))}</h2>
    <p class="small muted" style="margin:0 0 12px">${t(p.days.length ? 'ap_sub' : 'ap_empty')}</p>
    ${rows ? `<div class="ap-list">${rows}</div>` : ''}
    <button class="btn ghost block" style="margin-top:12px" data-act="apNew" data-id="${e.id}">${ic('plus', 'sm')} ${t('ap_newDay')}</button>`);
};
A.apPick = (el) => {
  const u = me(), e = ex(el.dataset.id), i = Number(el.dataset.i), p = prog(u), d = p.days[i]; if (!e || !d) return;
  const cl = isStudent(u) ? (u.program || EMPTY_PROG).days.length : 0, rc = recSets(u, p, i, e.id);
  if (isStudent(u) && i < cl) { u.dayAdds = u.dayAdds || {}; const a = u.dayAdds[i] || (u.dayAdds[i] = { n: d.name || '', items: [] }); a.items.push(newProgItem(e, rc)); }
  else ownProg(u).days[i - cl].items.push(newProgItem(e, rc));
  save(); closeSheet(); if (rc) recToast(e, rc); else toast(t('ap_done', { d: dayTitle(d, i) })); render();
};
A.apNew = (el) => {
  const u = me(), e = ex(el.dataset.id); if (!e) return;
  const all = prog(u), rc = recSets(u, all, all.days.length, e.id);
  const p = ownProg(u); p.days.push({ name: '', items: [newProgItem(e, rc)] });
  const cd = coachDays(u), i = p.days.length - 1, wd = [0, 2, 4, 1, 3, 5, 6].find((x) => p.schedule[x] === -1 && !cd[x]);
  if (wd !== undefined) p.schedule[wd] = i;
  save(); closeSheet(); toast(t('ap_newDone')); setTimeout(() => go('#/workout/edit'), 60);
};
A.dayAddDel = (el) => {
  const u = me(), a = u.dayAdds && u.dayAdds[el.dataset.d]; if (!a) return;
  a.items.splice(Number(el.dataset.k), 1); if (!a.items.length) delete u.dayAdds[el.dataset.d];
  save(); toast(t('deleted')); render();
};
/* admin: pick a student, then one of the student's program days */
function apAdminHtml() {
  const A_ = UI.apA, e = ex(A_.exId), head = `<div class="label">${t('ap_label')}</div><h2 class="serif" style="margin:2px 0 10px">${esc(exName(e))}</h2>`;
  if (A_.u) {
    const u = getUser(A_.u), p = u && u.program; if (!u) return head;
    const rows = p && p.days.length ? p.days.map((d, i) => apDayRow(d, i, p.schedule, e.id, 'coach', 'apPickA', ` data-u="${u.id}"`)).join('') : '';
    return head + `<button class="btn sm ghost" data-act="apBack">${ic('chevL', 'sm')} ${esc(fullName(u))}</button>
      <div class="ap-list" style="margin-top:10px">${rows || `<p class="small muted">${t('ap_aNoDays')}</p>`}</div>
      <button class="btn ghost block" style="margin-top:12px" data-act="apNewA" data-u="${u.id}">${ic('plus', 'sm')} ${t('ap_aNewDay')}</button>`;
  }
  return head + `<p class="small muted" style="margin:0 0 10px">${t('ap_aSub')}</p><input class="input" data-in="apQ" placeholder="${esc(t('ap_search'))}" value="${esc(A_.q)}" autocomplete="off" style="margin-bottom:8px"><div id="ap-stu">${apStuList()}</div>`;
}
function apStuList() {
  const q = normSearch(UI.apA.q || ''), list = S.users.filter((u) => isStudent(u) && !u.hidden && (!q || normSearch(fullName(u)).includes(q))).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  return list.length ? list.map((u) => `<div class="ap-row tap" data-act="apStu" data-u="${u.id}"><span class="ap-av">${esc(((u.profile.first || '?')[0] + (u.profile.last || '')[0] || '').toUpperCase())}</span><div class="grow"><div class="at-nm">${esc(fullName(u))}</div><div class="tiny muted">${((u.program && u.program.days) || []).length} ${t('ap_days')}</div></div>${ic('chev')}</div>`).join('') : `<p class="small muted">${t('nothingFound')}</p>`;
}
IN.apQ = (el) => { UI.apA.q = el.value; const l = $('#ap-stu'); if (l) l.innerHTML = apStuList(); };
const apRedraw = () => { const b = $('.sheet .sheet-body'); if (b) b.innerHTML = apAdminHtml(); };
A.apStu = (el) => { UI.apA.u = el.dataset.u; apRedraw(); };
A.apBack = () => { UI.apA.u = null; apRedraw(); };
A.apPickA = (el) => {
  const u = getUser(el.dataset.u), e = ex(el.dataset.id), i = Number(el.dataset.i), d = u && u.program && u.program.days[i]; if (!d || !e) return;
  const rc = recSets(u, u.program, i, e.id);
  d.items.push(newProgItem(e, rc)); save(); closeSheet(); toast(t('ap_aDone', { d: dayTitle(d, i), n: fullName(u) })); render();
};
A.apNewA = (el) => {
  const u = getUser(el.dataset.u), e = ex(UI.apA.exId); if (!u || !e) return;
  u.program = u.program || { days: [], schedule: [-1, -1, -1, -1, -1, -1, -1] }; u.program.days.push({ name: '', items: [newProgItem(e, recSets(u, u.program, u.program.days.length, e.id))] });
  save(); closeSheet(); toast(t('ap_aDone', { d: dayTitle(u.program.days[u.program.days.length - 1], u.program.days.length - 1), n: fullName(u) })); render();
};

/* the open group as a list: one row per muscle; a muscle with regions (chest, triceps, abs, traps) is one row whose
   regions sit on the right as small pills — "all" selects the whole muscle */
function atMusList(g) {
  const s = UI.at, rows = [];
  MUSCLES.filter((m) => m.g === g).forEach((m) => {
    if (!m.p) return rows.push({ id: m.id, subs: [] });
    let r = rows.find((x) => x.id === m.p); if (!r) rows.push((r = { id: m.p, subs: [] })); r.subs.push(m.id);
  });
  return `<div class="at-ml">${rows.map((r) => {
    const on = s.sel === r.id || r.subs.includes(s.sel);
    return `<div class="at-mr${on ? ' on' : ''}"><button class="at-mn" data-act="atSel" data-v="${r.id}">${esc(musName(r.id))}</button>${r.subs.length ? `<div class="at-rg"><button class="${s.sel === r.id ? 'on' : ''}" data-act="atSel" data-v="${r.id}">${t('all')}</button>${r.subs.map((id) => `<button class="${s.sel === id ? 'on' : ''}" data-act="atSel" data-v="${id}">${esc(t(REG_K[id]))}</button>`).join('')}</div>` : ''}</div>`;
  }).join('')}</div>`;
}
/* 3D model licence (CC BY 4.0 needs the credit): a small ⓘ on the stage, the text only when tapped */
function credBtn() { return `<button class="b3d-info" data-act="credT" aria-label="Info">${ic('info', 'sm')}</button><div class="b3d-cred">${esc(t('at_credit'))}</div>`; }
A.credT = (el) => { const p = el.parentElement; if (p) p.classList.toggle('cred-on'); };

/* exercise picker, shared by the coach's program editor, the student's own program and the catalog:
   one header, two tabs — "by type" (category and equipment chips in one row) and "by muscle" (group → muscle,
   the list ranked by how much each lift works it, with the %) */
const PK = {};
function pkInit(ns, row, top) { PK[ns] = { st: { q: '', m: 'type', c: 'all', e: 'all', g: 'chest', mu: '' }, row, top }; return pkHead(ns); }
function pkHead(ns) {
  const s = PK[ns].st;
  return `<div class="input-wrap" style="margin-bottom:10px"><input class="input" id="${ns}-q" data-in="pkQ" data-ns="${ns}" placeholder="${esc(t('searchEx'))}" autocomplete="off"><span class="suffix-btn">${ic('search')}</span></div>
    <div class="seg pk-seg">${['type', 'mus'].map((m) => `<button type="button" class="${s.m === m ? 'on' : ''}" data-act="pkMode" data-ns="${ns}" data-v="${m}">${t('pk_' + m)}</button>`).join('')}</div>
    <div id="${ns}-f" class="pk-f">${pkFilters(ns)}</div><div id="${ns}-list">${pkListHtml(ns)}</div>`;
}
const pkChip = (ns, act, v, on, label) => `<button class="chip${on ? ' on' : ''}" data-act="${act}" data-ns="${ns}" data-v="${v}">${esc(label)}</button>`;
function pkFilters(ns) {
  const s = PK[ns].st, row = (h) => `<div class="chips scroll pk-row">${h}</div>`;
  if (s.m === 'type') return row(['all', 'strength', 'bodyweight', 'time', 'cardio'].map((c) => pkChip(ns, 'pkCat', c, s.c === c, t('cat_' + c))).join('')
    + '<span class="pk-div"></span>' + EQ_ORDER.filter((q) => EXERCISES.some((e) => (e.eq || 'none') === q)).map((q) => pkChip(ns, 'pkEq', q, s.e === q, t('eq_' + q))).join(''));
  return row(MUSCLE_GROUPS.map(([g]) => pkChip(ns, 'pkGrp', g, s.g === g, grpName(g))).join(''))
    + row(pkChip(ns, 'pkMus', '', !s.mu, t('all')) + MUSCLES.filter((m) => m.g === s.g).map((m) => pkChip(ns, 'pkMus', m.id, s.mu === m.id, musName(m.id))).join(''));
}
function pkItems(ns) {
  const s = PK[ns].st;
  if (s.m === 'type') return searchEx(s.q, s.c).filter((e) => s.e === 'all' || (e.eq || 'none') === s.e).sort((a, b) => exName(a).localeCompare(exName(b))).map((e) => ({ e, p: null }));
  const ids = s.mu ? [s.mu] : MUSCLES.filter((m) => m.g === s.g).map((m) => m.id);
  return searchEx(s.q, 'all').map((e) => { const a = MUSCLE_ACT[e.id] || {}; return { e, p: Math.max(0, ...ids.map((id) => actOf(a, id))) }; })
    .filter((r) => r.p >= 30).sort((a, b) => b.p - a.p || exName(a.e).localeCompare(exName(b.e)));
}
function pkListHtml(ns) {
  const P = PK[ns], s = P.st, list = pkItems(ns);
  const top = P.top && s.m === 'type' && !s.q && s.c === 'all' && s.e === 'all' ? P.top() : '';
  return list.length ? top + list.map((r) => P.row(r.e, r.p)).join('') : `<div class="empty small">${t('nothingFound')}</div>`;
}
const pkPct = (p) => (p == null ? '' : `<span class="pk-p ${heatK(p)}">${p}%</span>`);
const pkList = (ns) => { const l = $('#' + ns + '-list'); if (l) l.innerHTML = pkListHtml(ns); };
const pkOn = (el) => el.parentElement.querySelectorAll('[data-act="' + el.dataset.act + '"]').forEach((c) => c.classList.toggle('on', c === el));
IN.pkQ = (el) => { PK[el.dataset.ns].st.q = el.value; pkList(el.dataset.ns); };
A.pkMode = (el) => { const ns = el.dataset.ns; PK[ns].st.m = el.dataset.v; pkOn(el); $('#' + ns + '-f').innerHTML = pkFilters(ns); pkList(ns); };
A.pkCat = (el) => { PK[el.dataset.ns].st.c = el.dataset.v; pkOn(el); pkList(el.dataset.ns); };
A.pkEq = (el) => { const s = PK[el.dataset.ns].st; s.e = s.e === el.dataset.v ? 'all' : el.dataset.v; el.parentElement.querySelectorAll('[data-act="pkEq"]').forEach((c) => c.classList.toggle('on', c.dataset.v === s.e)); pkList(el.dataset.ns); };
A.pkGrp = (el) => { const ns = el.dataset.ns, s = PK[ns].st; s.g = el.dataset.v; s.mu = ''; const x = el.parentElement.scrollLeft; $('#' + ns + '-f').innerHTML = pkFilters(ns); const r = $('#' + ns + '-f .pk-row'); if (r) r.scrollLeft = x; pkList(ns); };
A.pkMus = (el) => { PK[el.dataset.ns].st.mu = el.dataset.v; pkOn(el); pkList(el.dataset.ns); };
