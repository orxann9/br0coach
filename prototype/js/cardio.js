/* brocoach — cardio and daily activity: the "Cardio" tab of the workout section.

   ENERGY. Everything here is NET energy (what the body burns at rest is already inside the daily expenditure), so it can be
   added without counting twice, and it scales with body weight:
     with a distance   running ≈ 0.95, walking ≈ 0.5 kcal per kg per km;
     otherwise         (MET − 1) × kg × hours, MET by kind and intensity (Compendium of Physical Activities);
     steps             distance from height, 0.5 kcal per kg per km; steps made inside a logged run / walk are taken out;
     lifting           3.5 kcal per kg per hour (rests included), time from the session or ≈ 2.8 min per set.

   WHAT COUNTS FOR THE CALORIES. The activity level of the profile already holds the usual steps (ACT_STEPS) and the
   training days, so lifting and ordinary walking add nothing. Extra cardio counts at half (ACT_SHARE). Steps count only
   when they are logged regularly, and only what is left above the level after low and high days cancel out, also at half.
   The daily target does not move: the day shows a note, the weekly balance takes it in once the day is over. */
'use strict';
const CD = {
  walk: { e: '🚶', met: [3.5, 4.3, 5], km: 0.5, spm: 110 }, treadmill_walk: { e: '🚶', met: [4.3, 5.3, 8], spm: 105 }, run: { e: '🏃', met: [8.3, 9.8, 11.5], km: 0.95, spm: 160 }, treadmill: { e: '🏃', met: [8.3, 9.8, 11.5], km: 0.95, spm: 160 },
  bike: { e: '🚴', met: [4.5, 7, 8.8] }, cycling: { e: '🚴', met: [5.8, 8, 10] }, swim: { e: '🏊', met: [5.3, 6.8, 9.8] }, elliptical: { e: '🌀', met: [4.6, 5.5, 7.5] }, stairs: { e: '🪜', met: [6.5, 9, 11] }, rower: { e: '🚣', met: [4.8, 7, 8.5] },
  rope: { e: '🪢', met: [8.8, 11, 12.3] }, hiit: { e: '🔥', met: [5.5, 7.5, 9] }, football: { e: '⚽', met: [6, 7, 10], spm: 90 }, basketball: { e: '🏀', met: [6, 6.5, 8], spm: 90 }, volleyball: { e: '🏐', met: [3, 4, 6] }, tennis: { e: '🎾', met: [5, 7.3, 8], spm: 70 },
  hike: { e: '🥾', met: [5.3, 6, 7.8], spm: 100 }, boxing: { e: '🥊', met: [5.5, 7.8, 10] }, dance: { e: '💃', met: [4.5, 6.5, 7.8] }, yoga: { e: '🧘', met: [2.5, 3, 4] }
};
const CD_ORDER = ['walk', 'run', 'bike', 'cycling', 'swim', 'football', 'elliptical', 'treadmill_walk', 'stairs', 'rower', 'rope', 'hiit', 'basketball', 'volleyball', 'tennis', 'hike', 'boxing', 'dance', 'yoga'];
const CD_FEEL = { easy: 0, normal: 1, hard: 2 };
const cdName = (e) => (e.n && (e.n[lang()] || e.n.az)) || exName(e);
const isCardio = (w) => (ex(w.exId) || {}).cat === 'cardio';
function cdKcal(exId, dur, dist, feel, kg) {
  const c = CD[exId] || { met: [4, 6, 8] }, i = CD_FEEL[feel] == null ? 1 : CD_FEEL[feel], m = Number(dur) || 0, km = Number(dist) || 0;
  if (km > 0 && c.km) return Math.round(km * kg * c.km);
  return Math.round((c.met[i] - 1) * kg * m / 60);
}
const cdOf = (u, w) => cdKcal(w.exId, w.dur, w.dist, w.feel, weightOn(u, w.date));
/* steps already inside a logged run, walk or game of the day */
function cdSteps(u, d) {
  return Math.round(sum(dayLogs(u, d).filter(isCardio).map((w) => { const c = CD[w.exId] || {}; return c.spm ? (Number(w.dur) || (Number(w.dist) || 0) * (c.spm > 150 ? 6 : 12)) * c.spm : 0; })));
}
function liftMin(u, d) {
  const n = sum(dayLogs(u, d).filter((w) => !isCardio(w)).map((w) => (w.sets || []).length)); if (!n) return 0;
  const s = u.sessLog && u.sessLog[d]; return s ? Math.min(s, Math.max(20, n * 6)) : Math.min(150, n * 2.8); // a session forgotten open does not count in full
}
/* one day: { steps, stepK, cardioK, liftK, total } */
function dayAct(u, d) {
  const steps = stepsOn(u, d), kg = weightOn(u, d), own = steps != null ? Math.max(0, steps - cdSteps(u, d)) : 0, stepK = own ? walkStats(u, own, d).kcal : 0;
  const cardioK = sum(dayLogs(u, d).filter(isCardio).map((w) => cdOf(u, w))), liftK = Math.round(liftMin(u, d) / 60 * 3.5 * kg);
  return { d, steps, own, stepK, cardioK, liftK, total: stepK + cardioK + liftK };
}
/* the steps a day each activity level already counts on (profile.activity 0…4); its training days are inside it too */
const ACT_STEPS = [4000, 5000, 6000, 8000, 10000];
const ACT_SHARE = 0.5;   // only half of the extra burn is counted (watches and formulas overestimate, the body makes up for part of it)
const stepBase = (u) => ACT_STEPS[u.profile.activity == null ? 1 : u.profile.activity];
/* extra cardio of a day, counted part */
const cdExtra = (u, d) => Math.round(sum(dayLogs(u, d).filter(isCardio).map((w) => cdOf(u, w))) * ACT_SHARE);
/* steps above the level, over finished days. Counted only when steps are logged regularly (every finished day, one may be
   missing, at least 3 days): then low and high days cancel out and only what is left above the level counts, half of it.
   { reg, n, of, avg, base, kcal, by: { date: kcal share } } */
function stepExtra(u, days) {
  const td = today(), fin = days.filter((d) => d < td), base = stepBase(u), as = fin.map((d) => dayAct(u, d)).filter((a) => a.steps != null);
  const reg = as.length >= Math.max(3, fin.length - 1), r = { reg, n: as.length, of: fin.length, base, avg: as.length ? avg(as.map((a) => a.steps)) : null, kcal: 0, by: {} };
  if (!reg) return r;
  const net = sum(as.map((a) => a.own - base)), over = as.map((a) => Math.max(0, a.own - base)), tot = sum(over);
  r.kcal = net > 0 ? Math.round(walkStats(u, net).kcal * ACT_SHARE) : 0;
  if (r.kcal) as.forEach((a, i) => { if (over[i]) r.by[a.d] = Math.round(r.kcal * over[i] / tot); });
  return r;
}
/* the extra of the days (the 7 days that end yesterday, or the given ones): { cd, cdBurn, st, total, days } in kcal */
function actWeek(u, days) {
  const ds = days || rangeDays(addDays(today(), -7), 7), st = stepExtra(u, ds), cds = ds.map((d) => cdExtra(u, d));
  const burn = sum(ds.map((d) => sum(dayLogs(u, d).filter(isCardio).map((w) => cdOf(u, w)))));
  return { days: ds, st, cd: sum(cds), cdBurn: burn, total: sum(cds) + st.kcal, by: Object.fromEntries(ds.map((d, i) => [d, cds[i] + (st.by[d] || 0)])) };
}
const actAdj = (u) => Number(u.profile.actAdj && u.profile.actAdj.v) || 0;

/* ---------- the tab ---------- */
function cardioTab(u) {
  const td = today(), d = UI.cdD = isIsoDate(UI.cdD) && UI.cdD <= td ? UI.cdD : td, a = dayAct(u, d), list = dayLogs(u, d).filter(isCardio), goal = stepGoal(u), pc = Math.min(100, (a.steps || 0) / goal * 100);
  const part = (k, v, l) => `<div><i class="cd-${k}"></i><span>${l}</span><b class="num">${v ? fmtNum(v) : '—'}</b></div>`;
  return `<div class="card hero cd-day"><div class="row between"><button class="icon-btn sm" data-act="cdDay" data-v="-1" aria-label="${esc(t('back'))}">${ic('chevL', 'sm')}</button><div style="text-align:center"><b>${esc(fmtDate(d, { wd: true }))}</b>${d === td ? `<div class="tiny muted">${t('today')}</div>` : `<div><button class="link tiny" data-act="cdDay" data-v="0">${t('backToToday')}</button></div>`}</div><button class="icon-btn sm" data-act="cdDay" data-v="1"${d === td ? ' disabled' : ''} aria-label="${esc(t('next'))}">${ic('chev', 'sm')}</button></div>
      <div class="cd-tot"><b class="num serif">≈ ${fmtNum(a.total)}</b> ${t('kcal')}<div class="tiny muted">${t('cd_burn')}</div></div>
      <div class="cd-parts">${part('s', a.stepK, t('h_steps'))}${part('c', a.cardioK, t('cat_cardio'))}${part('l', a.liftK, t('cd_lift'))}</div>${actDayNote(u, d)}</div>
    <div class="card hb-tile hb-steps cd-steps tap" data-act="cdSteps"><div class="row between"><div class="row" style="gap:10px"><span class="hb-emo">👟</span><div><div class="hb-lab" style="margin:0">${t('h_steps')}</div><b class="num hb-v">${a.steps != null ? fmtNum(a.steps) : '—'}<small> / ${fmtNum(goal)}</small></b></div></div><span class="btn xs">${a.steps != null ? t('edit') : t('cd_write')}</span></div><span class="hb-bar"><i style="width:${pc.toFixed(0)}%"></i></span>
      <div class="hb-sub" style="margin-top:6px">${a.steps != null && !actWeek(u).st.reg ? t('cd_stNo', { s: fmtNum(stepBase(u)) }) : a.steps != null ? `≈ ${fmtNum(a.stepK)} ${t('kcal')} · ${t('hb_byW', { kg: fmtS(weightOn(u, d), 1) })}${a.own < a.steps ? ' · ' + t('cd_inCardio', { n: fmtNum(a.steps - a.own) }) : ''}` : t('cd_stNo', { s: fmtNum(stepBase(u)) })}</div></div>
    <div class="card"><div class="row between"><h3 class="serif" style="font-size:20px">${t('cat_cardio')}</h3>${list.length ? `<span class="tiny muted num">≈ ${fmtNum(a.cardioK)} ${t('kcal')}</span>` : ''}</div>
      ${list.map((w) => `<div class="list-item tap" data-act="cdEdit" data-id="${w.id}"><span class="cd-emo">${(CD[w.exId] || {}).e || '❤️'}</span><div class="grow"><b>${esc(cdName(ex(w.exId)))}</b><div class="tiny muted">${esc(workSummary(w))}${w.feel ? ' · ' + t('cd_' + w.feel) : ''}</div></div><b class="num small">≈ ${fmtNum(cdOf(u, w))} ${t('kcal')}</b>${ic('chev', 'sm')}</div>`).join('') || `<p class="small muted" style="margin:6px 0 0">${t('cd_none')}</p>`}
      <button class="btn block" style="margin-top:12px" data-act="cdAdd">${ic('plus', 'sm')} ${t('cd_add')}</button></div>
    ${cdChart(u, d)}${actCard(u)}`;
}
A.cdDay = (el) => { const v = Number(el.dataset.v), n = v ? addDays(UI.cdD || today(), v) : today(); UI.cdD = n > today() ? today() : n; render(); };
A.cdPick = (el) => { UI.cdD = el.dataset.d; render(); };
A.cdSteps = () => { UI.stD = UI.cdD || today(); openSheet(stepsHtml()); setTimeout(() => { const i = $('#steps-in'); if (i && !i.value) i.focus(); }, 60); };
/* the Home tile: the cardio section, with the step entry open when today has none yet */
A.goCardio = () => { UI.workTab = 'cardio'; UI.cdD = today(); go('#/workout'); if (stepsOn(me(), today()) == null) setTimeout(() => A.cdSteps(), 120); };

/* 7 days, stacked: steps, cardio, lifting */
function cdChart(u, sel) {
  const td = today(), end = sel > addDays(td, -7) ? td : sel, ds = rangeDays(addDays(end, -6), 7).map((d) => dayAct(u, d)), top = Math.max(300, ...ds.map((a) => a.total)); if (!ds.some((a) => a.total)) return '';
  const h = (v) => (v / top * 100).toFixed(1);
  return `<div class="card"><div class="row between"><div class="label">${t('cd_week')}</div><span class="tiny muted num">${t('cd_avgD', { n: fmtNum(avg(ds.map((a) => a.total))) })}</span></div>
    <div class="cd-ch">${ds.map((a) => `<button data-act="cdPick" data-d="${a.d}" class="${a.d === sel ? 'sel' : ''}" aria-label="${esc(fmtDate(a.d, { wd: true }) + ': ' + a.total + ' ' + t('kcal'))}"><em class="num">${a.total ? fmtNum(a.total) : ''}</em><span class="cd-bar"><i class="cd-l" style="height:${h(a.liftK)}%"></i><i class="cd-c" style="height:${h(a.cardioK)}%"></i><i class="cd-s" style="height:${h(a.stepK)}%"></i></span><span>${tArr('wdShort')[weekday(a.d)]}</span></button>`).join('')}</div>
    <div class="cd-leg tiny muted"><span><i class="cd-s"></i>${t('h_steps')}</span><span><i class="cd-c"></i>${t('cat_cardio')}</span><span><i class="cd-l"></i>${t('cd_lift')}</span></div></div>`;
}

/* ---------- what the week's activity does to the calories ---------- */
function actCard(u, coachView) {
  const W = actWeek(u), p = u.profile, lv = t('act' + (p.activity == null ? 1 : p.activity)), cur = actAdj(u), st = W.st;
  const row = (l, s2, v) => `<div class="ac-r"><span>${l}${s2 ? `<small class="muted">${s2}</small>` : ''}</span><b class="num">${v}</b></div>`;
  const plus = (n) => (n ? '+' + fmtNum(n) + ' ' + t('kcal') : '0');
  return `<div class="card ac-card"><div class="label">${t('ac_label')}</div><h3 class="serif" style="margin:3px 0 8px;font-size:20px">${t('ac_title')}</h3>
    <p class="small" style="margin:0 0 6px">${t('ac2_lvl', { l: lv, s: fmtNum(stepBase(u)) })}</p>
    ${row(t('ac2_cd'), W.cdBurn ? t('ac2_cdS', { n: fmtNum(W.cdBurn) }) : t('ac2_cdNone'), plus(W.cd))}
    ${row(t('h_steps'), st.reg ? t('ac2_stS', { a: fmtNum(Math.round(st.avg / 100) * 100), b: fmtNum(st.base) }) : t('ac2_stNo', { n: st.n, of: st.of }), st.reg ? plus(st.kcal) : '—')}
    <div class="ac-new" style="justify-content:space-between"><span class="small">${t('ac2_tot')}</span><b class="num">${plus(W.total)}</b></div>
    <p class="tiny muted" style="margin:8px 0 0">${t('ac2_note')}</p>
    ${!coachView && cur && !targets(u).coach ? `<p class="tiny muted" style="margin:8px 0 0">${t('ac_on', { n: (cur > 0 ? '+' : '−') + Math.abs(cur) })}</p><button class="btn block line" style="margin-top:8px" data-act="acApply" data-v="0">${t('ac_undo')}</button>` : ''}</div>`;
}
/* the small line of the day: what today's extra cardio adds to the need, the target itself stays */
A.acApply = () => { const u = me(); delete u.profile.actAdj; save(); toast(t('ac_undone', { n: fmtNum(targets(u).kcal) })); render(); };
function actDayNote(u, d) {
  const b = sum(dayLogs(u, d).filter(isCardio).map((w) => cdOf(u, w))); if (!b) return '';
  return `<div class="ac-day tiny">🔥 ${t('ac2_day', { n: fmtNum(Math.round(b * ACT_SHARE)), b: fmtNum(b) })}</div>`;
}
/* ---------- add / edit ---------- */
A.cdAdd = () => { UI.cd = { id: null, exId: 'walk', dur: '', dist: '', feel: 'normal' }; openSheet(cdSheet(), { wide: true }); };
A.cdEdit = (el) => { const w = (me().workouts || []).find((x) => x.id === el.dataset.id); if (!w) return; UI.cd = { id: w.id, exId: w.exId, dur: w.dur || '', dist: w.dist || '', feel: w.feel || 'normal' }; openSheet(cdSheet(), { wide: true }); };
function cdSheet() {
  const c = UI.cd, ids = CD_ORDER.filter((id) => ex(id)); if (!ids.includes(c.exId)) ids.unshift(c.exId);
  const dist = ['walk', 'run', 'treadmill', 'treadmill_walk', 'cycling', 'bike', 'swim', 'rower', 'hike', 'elliptical'].includes(c.exId);
  return `<h2 class="serif" style="margin-bottom:10px">${t(c.id ? 'cd_editT' : 'cd_add')}</h2>
    <div class="cd-types">${ids.map((id) => `<button class="${c.exId === id ? 'on' : ''}" data-act="cdType" data-id="${id}"><span>${(CD[id] || {}).e || '❤️'}</span>${esc(cdName(ex(id)))}</button>`).join('')}</div>
    <div class="grid2" style="margin-top:12px"><label class="field"><span>${t('durationMin')}</span><input class="input" inputmode="decimal" data-in="cdF" data-k="dur" value="${esc(inNum(c.dur))}" placeholder="30"></label>${dist ? `<label class="field"><span>${t('distanceKm')}</span><input class="input" inputmode="decimal" data-in="cdF" data-k="dist" value="${esc(inNum(c.dist))}" placeholder="${esc(t('cd_opt'))}"></label>` : ''}</div>
    <div class="chips" style="margin:0 0 12px">${[20, 30, 45, 60].map((n) => `<button class="chip" data-act="cdMin" data-v="${n}">${n} ${t('minShort')}</button>`).join('')}</div>
    <div class="label" style="margin-bottom:8px">${t('cd_int')}</div>${seg('cdFeel', c.feel, [['easy', t('cd_easy')], ['normal', t('cd_normal')], ['hard', t('cd_hard')]])}
    <div class="hb-kcal" id="cd-k" style="margin:14px 0">${cdKHtml(c)}</div>
    <button class="btn block" data-act="cdSave">${t('save')}</button>${c.id ? `<button class="btn block line" style="margin-top:8px" data-act="cdDel">${t('delete')}</button>` : ''}`;
}
function cdKHtml(c, date) {
  const u = me(), kg = weightOn(u, date || UI.cdD || today()), k = cdKcal(c.exId, num(c.dur), num(c.dist), c.feel, kg);
  return k ? `🔥 <b class="num">≈ ${fmtNum(k)} ${t('kcal')}</b> <span class="tiny muted">· ${t('hb_byW', { kg: fmtS(kg, 1) })}</span>` : `<span class="tiny muted">${t('cd_hint')}</span>`;
}
const cdPaint = () => { const o = $('#cd-k'); if (o) o.innerHTML = cdKHtml(UI.cd); };
A.cdType = (el) => { UI.cd.exId = el.dataset.id; const s = $('.cd-types'), y = s ? s.scrollTop : 0; setSheet(cdSheet()); if ($('.cd-types')) $('.cd-types').scrollTop = y; };
A.cdMin = (el) => { UI.cd.dur = el.dataset.v; setSheet(cdSheet()); };
A.cdFeel = (el) => { UI.cd.feel = el.dataset.v; $$('[data-act="cdFeel"]').forEach((b) => b.classList.toggle('on', b === el)); cdPaint(); };
IN.cdF = (el) => { UI.cd[el.dataset.k] = el.value; cdPaint(); };
A.cdSave = () => {
  const u = me(), c = UI.cd, dur = num(c.dur), dist = num(c.dist); if (!(dur > 0) && !(dist > 0)) return toast(t('cd_need'), 'err');
  if (dur > 900 || dist > 300) return toast(t('errFill'), 'err');
  const old = c.id && u.workouts.find((w) => w.id === c.id), x = { exId: c.exId, dur: dur || null, dist: dist || null, feel: c.feel };
  if (old) Object.assign(old, x); else u.workouts.push(Object.assign({ id: rid('w'), date: UI.cdD || today(), dayIdx: null, comment: '', sets: [] }, x));
  UI.log = null; save(); closeSheet(); toast(t('saved')); render();
};
A.cdDel = () => { const u = me(); if (!confirm(t('confirmDelete'))) return; u.workouts = u.workouts.filter((w) => w.id !== UI.cd.id); UI.log = null; save(); closeSheet(); toast(t('deleted')); render(); };
/* live calories on the log screen and in a session */
function cdLogKcal(u, L) { return `<div class="hb-kcal" id="cdl-k" style="margin:10px 0">${cdKHtml(L, L.date)}</div>`; }
const cdLogPaint = () => { const o = $('#cdl-k'); if (o && UI.log) o.innerHTML = cdKHtml(UI.log, UI.log.date); };
