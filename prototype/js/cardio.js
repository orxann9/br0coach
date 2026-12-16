/* brocoach — cardio and daily activity: the "Cardio" tab of the workout section.

   ENERGY. Everything here is NET energy (what the body burns at rest is already inside the daily expenditure), so it can be
   added without counting twice, and it scales with body weight:
     with a distance   running ≈ 0.95, walking ≈ 0.5 kcal per kg per km;
     otherwise         (MET − 1) × kg × hours, MET by kind and intensity (Compendium of Physical Activities);
     steps             distance from height, 0.5 kcal per kg per km; steps made inside a logged run / walk are taken out;
     lifting           3.5 kcal per kg per hour (rests included), time from the session or ≈ 2.8 min per set.

   WEEK CORRECTION. Each activity level of the profile stands for a usual week (ACT_WEEK: steps a day, hours of training).
   actWeek() counts the energy of that usual week and of the real one with the same formulas and body weight, and compares them
   (+ 10 % for the thermic effect of the food that covers it). Only 70 % of the difference is used, because the body makes up
   for a part of extra activity by burning less elsewhere (Careau 2021: about 28 %). The weekly balance uses it by itself; the
   daily calorie target moves only when the person accepts it (profile.actAdj, −300…+500 kcal). */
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
const ACT_MIN_DAYS = 4;
const ACT_WEEK = [[4000, 0], [6000, 2], [8000, 4], [10500, 6], [13000, 8.5]]; // profile.activity → [steps a day, training hours a week]
/* the 7 days that end yesterday (current week) or a finished calendar week: { ok, n, real, plan, corr } in kcal a day */
function actWeek(u, mon) {
  const td = today(), days = mon && addDays(mon, 6) < td ? rangeDays(mon, 7) : rangeDays(addDays(td, -7), 7), as = days.map((d) => dayAct(u, d)), st = as.filter((a) => a.steps != null);
  const [ps, ph] = ACT_WEEK[u.profile.activity == null ? 1 : u.profile.activity], kg = currentWeight(u) || 70;
  const plan = (walkStats(u, ps).kcal + ph * 3.5 * kg / 7) / 0.9, stepD = st.length ? avg(st.map((a) => a.stepK)) : 0, real = (stepD + sum(as.map((a) => a.cardioK + a.liftK)) / 7) / 0.9;
  const ok = st.length >= ACT_MIN_DAYS;
  const hours = Math.round(sum(days.map((d) => liftMin(u, d) + sum(dayLogs(u, d).filter(isCardio).map((w) => Number(w.dur) || 0)))) / 30) / 2;
  return { ok, hours, n: st.length, days, as, real, plan, corr: ok ? Math.max(-300, Math.min(500, (real - plan) * 0.7)) : 0, steps: st.length ? avg(st.map((a) => a.steps)) : null };
}
const actAdj = (u) => Number(u.profile.actAdj && u.profile.actAdj.v) || 0;

/* ---------- the tab ---------- */
function cardioTab(u) {
  const td = today(), d = UI.cdD = isIsoDate(UI.cdD) && UI.cdD <= td ? UI.cdD : td, a = dayAct(u, d), list = dayLogs(u, d).filter(isCardio), goal = stepGoal(u), pc = Math.min(100, (a.steps || 0) / goal * 100);
  const part = (k, v, l) => `<div><i class="cd-${k}"></i><span>${l}</span><b class="num">${v ? fmtNum(v) : '—'}</b></div>`;
  return `<div class="card hero cd-day"><div class="row between"><button class="icon-btn sm" data-act="cdDay" data-v="-1" aria-label="${esc(t('back'))}">${ic('chevL', 'sm')}</button><div style="text-align:center"><b>${esc(fmtDate(d, { wd: true }))}</b>${d === td ? `<div class="tiny muted">${t('today')}</div>` : `<div><button class="link tiny" data-act="cdDay" data-v="0">${t('backToToday')}</button></div>`}</div><button class="icon-btn sm" data-act="cdDay" data-v="1"${d === td ? ' disabled' : ''} aria-label="${esc(t('next'))}">${ic('chev', 'sm')}</button></div>
      <div class="cd-tot"><b class="num serif">≈ ${fmtNum(a.total)}</b> ${t('kcal')}<div class="tiny muted">${t('cd_burn')}</div></div>
      <div class="cd-parts">${part('s', a.stepK, t('h_steps'))}${part('c', a.cardioK, t('cat_cardio'))}${part('l', a.liftK, t('cd_lift'))}</div></div>
    <div class="card hb-tile hb-steps cd-steps tap" data-act="cdSteps"><div class="row between"><div class="row" style="gap:10px"><span class="hb-emo">👟</span><div><div class="hb-lab" style="margin:0">${t('h_steps')}</div><b class="num hb-v">${a.steps != null ? fmtNum(a.steps) : '—'}<small> / ${fmtNum(goal)}</small></b></div></div><span class="btn xs">${a.steps != null ? t('edit') : t('cd_write')}</span></div><span class="hb-bar"><i style="width:${pc.toFixed(0)}%"></i></span>
      <div class="hb-sub" style="margin-top:6px">${a.steps != null ? `≈ ${fmtNum(a.stepK)} ${t('kcal')} · ${t('hb_byW', { kg: fmtS(weightOn(u, d), 1) })}${a.own < a.steps ? ' · ' + t('cd_inCardio', { n: fmtNum(a.steps - a.own) }) : ''}` : t('cd_stepsHint', { kg: fmtS(weightOn(u, d), 1), k: fmtNum(walkStats(u, 10000, d).kcal) })}</div></div>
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
  const W = actWeek(u), p = u.profile, tg = targets(u), lv = t('act' + (p.activity == null ? 1 : p.activity)), cur = actAdj(u);
  const head = `<div class="label">${t('ac_label')}</div><h3 class="serif" style="margin:3px 0 8px;font-size:20px">${t('ac_title')}</h3>`;
  if (!W.ok) return `<div class="card">${head}<p class="small muted" style="margin:0">${t('ac_need', { n: ACT_MIN_DAYS, a: W.n })}</p></div>`;
  const corr = Math.abs(W.corr) < 75 ? 0 : Math.round(W.corr / 50) * 50, step = Math.abs(W.corr - cur) < 75 ? 0 : corr - cur, dir = Math.abs(W.corr) < 75 ? 0 : Math.sign(W.corr), own = !!(p.tgOwn && p.tgOwn.kcal);
  // what happens to the weight in a week if the food stays as it is
  const wk = Math.abs((W.corr - cur) * 7 / KCAL_PER_KG), left = W.corr - cur, eff = Math.abs(left) < 75 ? '' : t(p.goal === 'gain' ? (left > 0 ? 'ac_gLess' : 'ac_gMore') : p.goal === 'lose' ? (left > 0 ? 'ac_lMore' : 'ac_lLess') : (left > 0 ? 'ac_kLess' : 'ac_kMore'), { n: fmtS(wk, 2) });
  const bar = (v, c) => `<span class="ac-bar"><i class="${c}" style="width:${Math.min(100, v / Math.max(W.real, W.plan, 1) * 100).toFixed(0)}%"></i></span>`;
  const nk = tg.kcal + step, can = Math.abs(step) >= 50 && !tg.coach && !own;
  return `<div class="card ac-card">${head}
    <div class="ac-r"><span>${t('ac_plan', { l: lv })}<small class="muted">${t('ac_planS', { s: fmtNum(ACT_WEEK[p.activity == null ? 1 : p.activity][0]), h: fmtS(ACT_WEEK[p.activity == null ? 1 : p.activity][1]) })}</small></span><b class="num">${fmtNum(W.plan)} ${t('kcal')}</b></div>${bar(W.plan, 'pl')}
    <div class="ac-r"><span>${t('ac_real')}<small class="muted">${t('ac_planS', { s: fmtNum(Math.round(W.steps / 100) * 100), h: fmtS(W.hours) })}</small></span><b class="num">${fmtNum(W.real)} ${t('kcal')}</b></div>${bar(W.real, 'dn')}
    <p class="small" style="margin:12px 0 0"><b>${t(dir > 0 ? 'ac_more' : dir < 0 ? 'ac_less' : 'ac_same')}</b> ${eff}</p>
    ${cur ? `<p class="tiny muted" style="margin:6px 0 0">${t('ac_on', { n: (cur > 0 ? '+' : '−') + Math.abs(cur) })}</p>` : ''}
    ${Math.abs(step) >= 50 ? `<div class="ac-new"><span class="num">${fmtNum(tg.kcal)}</span>${ic('arrowRight', 'sm')}<b class="num">${fmtNum(nk)} ${t('kcal')}</b><span class="tiny muted">${t('ac_perDay')}</span></div>` : ''}
    ${coachView ? '' : can ? `<button class="btn block" data-act="acApply" data-v="${corr}">${t('ac_apply', { n: fmtNum(nk) })}</button>` : Math.abs(step) >= 50 ? `<p class="tiny muted">${t(tg.coach ? 'ac_coach' : 'ac_own')}</p>` : ''}
    ${!coachView && cur && !tg.coach ? `<button class="btn block line" style="margin-top:8px" data-act="acApply" data-v="0">${t('ac_undo')}</button>` : ''}
    <p class="tiny muted" style="margin:10px 0 0">${t('ac_note')}</p></div>`;
}
A.acApply = (el) => { const u = me(), v = Number(el.dataset.v); if (v) u.profile.actAdj = { v, d: today() }; else delete u.profile.actAdj; save(); toast(t(v ? 'ac_done' : 'ac_undone', { n: fmtNum(targets(u).kcal) })); render(); };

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
