/* brocoach — workout session (#/session): one page for the whole training, from "start" to "finish".
   u.sess = { d: date, at: start ms, last: last activity ms, extra: [exId…] } while it runs; u.sessLog = { date: minutes } afterwards.
   The day's plan (and anything added here) is a list; one exercise is open at a time and is the same UI.log the log screen
   uses, so sets typed on either page are the same sets. Every tick is saved at once, starts the rest timer and fills the
   muscle chart at the bottom; what is only planned is drawn faded there. */
'use strict';
const SES = { open: null, h: null, get on() { const u = S.session && !S.session.admin && me(); return !!(u && u.sess && u.sess.d === today()); } };
const sesBack = (date) => (SES.on && (!date || date === today()) ? '#/session' : '#/workout');
const sesMin = (u) => Math.max(0, Math.round((Date.now() - u.sess.at) / 60000));
const sesClock = (u) => { const s = Math.max(0, Math.floor((Date.now() - u.sess.at) / 1000)), h = Math.floor(s / 3600), p = (x) => String(x).padStart(2, '0'); return (h ? h + ':' + p(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + p(s % 60); };
/* a session left open on another day: closed at its last activity */
function sesTidy(u) {
  if (!u || !u.sess || u.sess.d === today()) return;
  const m = Math.round(((u.sess.last || u.sess.at) - u.sess.at) / 60000); if (m > 0) sesKeep(u, u.sess.d, Math.min(m, 240));
  delete u.sess; save();
}
function sesKeep(u, d, m) { u.sessLog = u.sessLog || {}; u.sessLog[d] = (u.sessLog[d] || 0) + m; Object.keys(u.sessLog).forEach((k) => { if (k < addDays(today(), -400)) delete u.sessLog[k]; }); }
setInterval(() => { const c = document.querySelectorAll('.ses-clk'); if (c.length && SES.on) { const x = sesClock(me()); c.forEach((e) => { e.textContent = x; }); } }, 1000);

/* the rows: the plan in its order, then own exercises logged today or added and still ahead */
function sesRows(u) {
  const d = today(), plan = todaysPlan(u, d), rows = [];
  if (plan) dayOrder(u, plan).forEach((j) => { const it = plan.day.items[j]; rows.push({ key: 'p' + plan.idx + '_' + j, exId: it.exId, it, j, dayIdx: plan.idx, w: logFor(u, d, plan.idx, it.exId) }); });
  const ext = dayLogs(u, d).filter((w) => !plan || w.dayIdx !== plan.idx), seen = {};
  ext.filter((w) => w.dayIdx == null).forEach((w) => { seen[w.exId] = 1; });
  ((u.sess && u.sess.extra) || []).forEach((id) => { if (ex(id)) { rows.push({ key: 'f' + id, exId: id, free: true, w: logFor(u, d, null, id) }); seen[id] = 2; } });
  ext.forEach((w) => { if (w.dayIdx == null ? seen[w.exId] !== 2 : true) rows.push({ key: 'f' + w.exId, exId: w.exId, free: true, w, other: w.dayIdx != null }); });
  rows.forEach((r) => {
    r.e = ex(r.exId) || {}; const L = UI.log && UI.log.key === r.key && UI.log.exId === r.exId && UI.log.date === d ? UI.log : logUnstash(r.key, d, r.exId);
    r.done = r.w ? (r.e.cat === 'cardio' ? 1 : (r.w.sets || []).length) : 0;
    r.plan = r.e.cat === 'cardio' ? 1 : Math.max(r.done, L ? L.sets.length : r.it ? Number(r.it.sets) || 0 : r.w ? r.done : freeCfg(u, r.exId, d, lastVar(u, r.exId, d)).sets);
  });
  return { plan, rows };
}
function scrSession(u) {
  if (!SES.on) return scrWorkout(u);
  const { plan, rows } = sesRows(u), done = sum(rows.map((r) => r.done)), tot = sum(rows.map((r) => r.plan)), left = rows.filter((r) => r.done < r.plan);
  if (SES.open == null || (SES.open && !rows.some((r) => r.key === SES.open))) SES.open = left.length ? left[0].key : '';
  const ssI = plan ? plan.day.items : [], ssO = plan ? dayOrder(u, plan) : [];
  return `<div class="view ses">
    <div class="subtop"><button class="icon-btn" data-act="go" data-to="#/workout" aria-label="${esc(t('back'))}">${ic('back')}</button><div class="grow" style="min-width:0"><h2>${plan ? esc(dayTitle(plan.day, plan.idx)) : t('se_free')}</h2><div class="tiny muted">${esc(fmtDate(today(), { wd: true }))}</div></div><span class="ses-time num">${ic('timer', 'sm')}<b class="ses-clk">${sesClock(u)}</b></span></div>
    <div class="ses-prog"><span class="tr"><i style="width:${tot ? (done / tot * 100).toFixed(0) : 0}%"></i></span><span class="tiny muted num">${t('pl_setsDone', { a: done, b: tot })}</span></div>
    ${rows.map((r, n) => sesRow(u, r, n, r.it ? ssTag(ssI, r.it, ssO) : '')).join('')}
    <button class="btn ghost block" data-act="sesAdd">${ic('plus', 'sm')} ${t('addExercise')}</button>
    ${sesMuscles(u, rows)}
    <button class="btn block" style="margin-top:4px" data-act="sesEnd">${ic('check', 'sm')} ${t('se_end')}</button>
  </div>`;
}
function sesRow(u, r, n, tag) {
  const d = today(), open = SES.open === r.key && !r.other, all = r.plan > 0 && r.done >= r.plan, e = r.e;
  const dots = e.cat === 'cardio' ? '' : `<span class="ses-dots">${Array.from({ length: r.plan }, (_, i) => `<i class="${i < r.done ? 'on' : ''}"></i>`).join('')}</span>`;
  const sub = r.it ? r.it.sets + ' × ' + r.it.repMin + '–' + r.it.repMax + (e.cat === 'time' ? ' ' + t('secShort') : e.cat === 'cardio' ? ' ' + t('minShort') : '') : t('ap_mine');
  const head = `<div class="ses-h" data-act="${r.other ? 'go' : 'sesOpen'}" data-k="${r.key}" data-to="${r.other ? logLink(u, r.w) : ''}"><div class="ex-num">${all ? ic('check', 'sm') : n + 1}</div>${exImg(e)}<div class="grow" style="min-width:0"><div class="ex-name">${tag ? `<span class="ss-tag">${tag}</span> ` : ''}${esc(exName(e))}</div><div class="small muted">${esc(sub)} ${dots}</div>${!open && r.w ? `<div class="set-chips">${setChips(r.w)}</div>` : ''}</div>${ic(open ? 'chevUp' : 'chevDown', 'sm')}</div>`;
  if (!open) return `<div class="card ses-it${all ? ' done' : ''}${r.done ? '' : ' ahead'}">${head}</div>`;
  const L = initLog(r.key, u, r.exId, r.it || null, r.dayIdx == null ? null : r.dayIdx, d), rec = r.it ? recommend(u, r.exId, r.it, d, L) : null, last = rec ? rec.last : exHistory(u, r.exId, d, L).slice(-1)[0], cardio = e.cat === 'cardio';
  const full = r.it ? '#/log/' + r.dayIdx + '/' + r.j + '/' + d : '#/flog/' + r.exId + '/' + d;
  return `<div class="card ses-it open${all ? ' done' : ''}" id="ses-open">${head}
    ${cardio ? '' : `<div class="tiny muted ses-last">${esc(last ? lastText(last) + ' · ' + fmtDate(last.date, { short: true }) : t('lastNone'))}</div>`}
    ${L.cLoad ? `<div class="cload">${fmtS(L.cLoad, 2)} ${t('kg')} — ${t('pl_setByCoach')}</div>` : ''}
    ${varHtml(u, e, L)}${cardio ? '' : warmHtml(L)}${setTable(e, L, last)}${cardio ? `${seg('logFeel', L.feel, [['easy', t('cd_easy')], ['normal', t('cd_normal')], ['hard', t('cd_hard')]])}${cdLogKcal(u, L)}<button class="btn block" data-act="saveLog">${t('save')}</button>` : logDelta(L, last)}
    <div class="ses-acts"><button class="chip" data-act="exSwap">${ic('swap', 'sm')} ${t('pl_swap')}</button><button class="chip" data-act="go" data-to="${full}">${ic('chart', 'sm')} ${t('se_more')}</button>${r.free ? `<button class="chip" data-act="sesDel" data-id="${r.exId}">${ic('trash', 'sm')} ${t('delete')}</button>` : ''}</div></div>`;
}
function sesOpen(k) { SES.open = k; render(); setTimeout(() => { const c = document.getElementById('ses-open'); if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); }
A.sesOpen = (el) => { const k = el.dataset.k; if (SES.open === k) { SES.open = ''; render(); } else sesOpen(k); };
/* every set of the open exercise is ticked: on to the next one that is not finished */
function sesNext(L) {
  const { rows } = sesRows(me()), i = rows.findIndex((r) => r.key === L.key), nx = rows.slice(i + 1).concat(rows.slice(0, Math.max(0, i))).find((r) => r.done < r.plan && !r.other);
  if (nx) { sesOpen(nx.key); toast(t('se_next', { ex: exName(nx.e) })); } else { SES.open = ''; render(); toast(t('se_allDone')); }
}
/* saved on every tick: only the ticked sets */
function sesAuto(L) {
  const u = me(); if (!L || L.date !== today() || L.cat === 'cardio' || !u.sess) return;
  const done = L.sets.filter((s) => s.done), entry = done.length ? logEntry(Object.assign({}, L, { sets: done })) : null;
  if (entry) { putEntry(u, entry); L.saved = L.existing = true; }
  else if (L.saved) { u.workouts = u.workouts.filter((w) => !(w.date === L.date && w.exId === L.exId && (L.dayIdx == null ? w.dayIdx == null : w.dayIdx === L.dayIdx))); L.saved = L.existing = false; }
  u.sess.last = Date.now(); if (L.dayIdx == null) sesExtra(u, L.exId); save();
}
function sesExtra(u, id) { const x = u.sess.extra = u.sess.extra || []; if (!x.includes(id)) x.push(id); }
function sesExtraSwap(u, from, to) { const x = (u.sess && u.sess.extra) || [], i = x.indexOf(from); if (i >= 0) x[i] = to; else if (u.sess) sesExtra(u, to); }

A.sesStart = () => { const u = me(); sesTidy(u); if (!SES.on) { u.sess = { d: today(), at: Date.now(), last: Date.now(), extra: [] }; SES.open = null; UI.log = null; UI.logKeep = {}; save(); } go('#/session'); };
A.sesAdd = () => { A.openCatalog(); UI.catSes = true; };
A.sesDel = (el) => {
  const u = me(), id = el.dataset.id, w = logFor(u, today(), null, id); if (w && !confirm(t('confirmDelete'))) return;
  if (w) u.workouts = u.workouts.filter((x) => x !== w);
  u.sess.extra = (u.sess.extra || []).filter((x) => x !== id); if (UI.log) { logDrop(UI.log); UI.log = null; } SES.open = null; save(); render();
};
A.sesEnd = () => {
  const u = me(), d = today(), { plan, rows } = sesRows(u), logs = dayLogs(u, d), left = sum(rows.map((r) => Math.max(0, r.plan - r.done)));
  if (!logs.length) { if (!confirm(t('se_emptyEnd'))) return; delete u.sess; UI.log = null; save(); return go('#/workout'); }
  if (left && !confirm(t('se_leftEnd', { n: left }))) return;
  const m = Math.max(1, sesMin(u)); sesKeep(u, d, m > 300 ? Math.max(1, Math.round((u.sess.last - u.sess.at) / 60000)) : m);
  delete u.sess; UI.log = null; UI.logKeep = {}; UI.wDate = d; UI.workTab = 'program'; restStop(); save(); go('#/workout');
  setTimeout(() => workoutSummary(u, d, plan && logs.every((w) => w.dayIdx === plan.idx) ? plan.idx : undefined), 350);
};
/* start / continue button: today's day view and the Home training card */
function sesBtn(u) {
  const on = SES.on;
  return `<button class="btn block ses-go${on ? ' on' : ''}" data-act="sesStart">${ic(on ? 'timer' : 'play', 'sm')} ${on ? t('se_cont') + ' · <b class="ses-clk num">' + sesClock(u) + '</b>' : t('se_start')}</button>`;
}

/* the day's muscles: planned sets faded, done sets in full colour; under them the week so far */
function sesMuscles(u, rows) {
  const pl = {}, dn = {}, wk = weekVol(u, weekMon(today())).done;
  rows.forEach((r) => { if (r.e.cat === 'cardio') return; const L = UI.log && UI.log.key === r.key ? UI.log : r.w || lastVar(u, r.exId, today()), k = actKey({ exId: r.exId, fo: L.fo }); addSets(pl, k, Math.max(r.plan, r.done)); if (r.done) addSets(dn, r.w ? actKey(r.w) : k, r.done); });
  const gs = VOL_GROUPS.filter((g) => r1(pl[g.id] || 0) > 0).sort((a, b) => pl[b.id] - pl[a.id]); if (!gs.length) return '';
  const top = Math.max(4, ...gs.map((g) => pl[g.id]));
  return `<div class="card vo-card ses-mus"><div class="label">${t('se_mus')}</div>${gs.map((g) => { const p = r1(pl[g.id]), n = Math.min(p, r1(dn[g.id] || 0)), R = volRange(u, g.id);
    return `<div class="vo-row"><div class="row between vo-l1"><b>${esc(vgName(g.id))}</b><span class="num"><b>${fmtS(n)}</b> / ${fmtS(p)} ${t('vo_sets')}</span></div><div class="vo-bar"><i class="pl" style="width:${(p / top * 100).toFixed(1)}%"></i><i class="dn" style="width:${(n / top * 100).toFixed(1)}%"></i></div><div class="tiny muted">${t('se_week', { n: fmtS(r1(wk[g.id] || 0)), a: R.min, b: R.max })}</div></div>`; }).join('')}
    <div class="ses-leg tiny muted"><span><i class="dn"></i>${t('se_legD')}</span><span><i class="pl"></i>${t('se_legP')}</span></div></div>`;
}
