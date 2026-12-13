/* brocoach — body & weight (#/body, for everyone), "My data" on the profile and the goal sheet.
   Weight lives in u.weights [{date, kg}], tape measurements + a note in u.bodyLog [{id, date, meas, note}].
   One entry per date; coach check-ins (u.checkins) are shown but edited only through the coach. */
'use strict';

/* every date with a weight or a measurement, newest first */
function bodyEntries(u) {
  const by = {};
  const at = (d) => (by[d] = by[d] || { date: d, kg: null, meas: {}, note: '', ci: false, log: null });
  (u.weights || []).filter((w) => w.date <= today()).forEach((w) => { at(w.date).kg = w.kg; });
  (u.bodyLog || []).filter((x) => x.date <= today()).forEach((x) => { const e = at(x.date); e.log = x; Object.assign(e.meas, x.meas || {}); if (x.note) e.note = x.note; if (e.kg == null && x.weight) e.kg = x.weight; });
  (u.checkins || []).filter((c) => c.date <= today()).forEach((c) => { const e = at(c.date); e.ci = true; for (const k in c.meas || {}) if (e.meas[k] == null) e.meas[k] = c.meas[k]; });
  return Object.keys(by).sort().reverse().map((d) => by[d]);
}
function scrBody(u) {
  const rows = bodyEntries(u);
  const list = rows.map((e, i) => {
    const prev = rows.slice(i + 1).find((x) => x.kg != null), dw = prev && e.kg != null ? e.kg - prev.kg : null;
    const ms = MEAS_KEYS.filter((k) => e.meas[k]).map((k) => `<span class="sc">${t('m_' + k)} ${fmtS(e.meas[k])}</span>`).join('');
    return `<div class="bd-row tap" data-act="bodyEdit" data-d="${e.date}"><div class="grow"><div class="row between"><b>${esc(fmtDate(e.date, { wd: true }))}</b><span class="num"><b>${e.kg != null ? fmtS(e.kg, 1) + ' ' + t('kg') : '—'}</b>${dw != null && Math.abs(dw) >= 0.05 ? ` <span class="tiny ${dw < 0 ? 'def-t' : 'sur-t'}">${kgSigned(dw)}</span>` : ''}</span></div>
      ${ms ? `<div class="set-chips">${ms}</div>` : `<div class="tiny faint" style="margin-top:2px">${t('bd_onlyW')}</div>`}${e.note ? `<div class="tiny muted" style="margin-top:4px">${esc(e.note)}</div>` : ''}${e.ci ? `<div style="margin-top:4px"><span class="pill">${ic('clip', 'sm')} ${t('nav_checkin')}</span></div>` : ''}</div>${ic('chev')}</div>`;
  }).join('');
  return `<div class="view">
    <div class="subtop"><button class="icon-btn" data-act="back" aria-label="${esc(t('back'))}">${ic('back')}</button><div class="grow" style="min-width:0"><h2>${t('bd_title')}</h2><div class="tiny muted">${t('bd_sub')}</div></div></div>
    ${progressPanel(u, { acts: true })}
    ${bodyCard(u) || ''}
    <div class="label" style="margin:22px 4px 10px">${t('bd_hist')}</div>
    ${rows.length ? `<div class="card bd-list">${list}</div>` : `<div class="card solid small muted">${t('bd_none')}</div>`}
  </div>`;
}
/* add (today, or another past date) / edit one date: weight + every measurement + a note */
A.bodyAdd = () => { UI.bd = { date: today(), isNew: true }; openSheet(bdHtml(), { wide: true }); };
A.bodyEdit = (el) => { UI.bd = { date: el.dataset.d, isNew: false }; openSheet(bdHtml(), { wide: true }); };
function bdHtml() {
  const u = me(), d = UI.bd.date, e = bodyEntries(u).find((x) => x.date === d) || { kg: null, meas: {}, note: '' };
  const w = (u.weights || []).find((x) => x.date === d), log = (u.bodyLog || []).find((x) => x.date === d), m = (log && log.meas) || {};
  const ph = latestMeas(u);
  return `<h2 style="margin-bottom:4px">${t(UI.bd.isNew ? 'bd_new' : 'bd_edit')}</h2><p class="small muted" style="margin:0 0 12px">${t('bd_measHint')}</p>
    ${UI.bd.isNew ? `<label class="field"><span>${t('bd_date')}</span><input class="input" type="date" id="bd-d" value="${d}" max="${today()}"></label>` : `<div class="label" style="margin:0 0 10px">${esc(fmtDate(d, { wd: true }))}</div>`}
    <label class="field"><span>${t('weightKg')}</span><input class="input" id="bd-w" inputmode="decimal" value="${w ? esc(inNum(w.kg)) : ''}" placeholder="${esc(fmtS(currentWeight(u), 1))}"></label>
    <div class="row between" style="margin:2px 0 6px"><span class="label">${t('measTitle')}, ${t('cm')}</span><button class="link tiny" data-act="measGuide">${t('measHow')}</button></div>
    <div class="grid3">${MEAS_KEYS.map((k) => `<label class="field"><span>${t('m_' + k)}</span><input class="input" id="bd-${k}" inputmode="decimal" value="${m[k] ? esc(inNum(m[k])) : ''}" placeholder="${ph[k] ? esc(fmtS(ph[k])) : t('cm')}"></label>`).join('')}</div>
    <label class="field"><span>${t('bd_note')} <span class="faint">(${t('optional')})</span></span><textarea class="input" id="bd-note" style="min-height:50px">${esc((log && log.note) || '')}</textarea></label>
    ${e.ci ? `<p class="tiny muted" style="margin:0 0 10px">${ic('clip', 'sm')} ${t('nav_checkin')}: ${t('measEditSub')}</p>` : ''}
    <div id="bd-err" class="err-text"></div>
    <button class="btn block" data-act="bodySave">${t('save')}</button>
    ${!UI.bd.isNew && (w || log) ? `<button class="btn block line" style="margin-top:8px" data-act="bodyDel">${ic('trash', 'sm')} ${t('delete')}</button>` : ''}`;
}
A.bodySave = () => {
  const u = me(), err = $('#bd-err'), d = UI.bd.isNew ? ($('#bd-d').value || today()) : UI.bd.date;
  if (d > today()) { err.textContent = t('futureDay'); return; }
  const kg = num($('#bd-w').value), meas = {};
  if (kg != null && (kg < 30 || kg > 300)) { err.textContent = t('errWeight'); return; }
  for (const k of MEAS_KEYS) { const v = num($('#bd-' + k).value); if (v == null) continue; if (v < 15 || v > 250) { err.textContent = t('errMeas', { m: t('m_' + k) }); return; } meas[k] = Math.round(v * 10) / 10; }
  const note = $('#bd-note').value.trim().slice(0, 500);
  if (kg == null && !Object.keys(meas).length && !note) { err.textContent = t('errFill'); return; }
  u.weights = (u.weights || []).filter((x) => x.date !== d); if (kg != null) u.weights.push({ date: d, kg });
  const old = (u.bodyLog || []).find((x) => x.date === d);
  u.bodyLog = (u.bodyLog || []).filter((x) => x.date !== d);
  if (Object.keys(meas).length || note || (old && old.photos && Object.keys(old.photos).length)) u.bodyLog.push(Object.assign({}, old || { id: rid('b') }, { date: d, weight: kg, meas, note }));
  save(); closeSheet(); toast(t('bd_saved')); render();
};
A.bodyDel = () => {
  const u = me(), d = UI.bd.date; if (!confirm(t('confirmDelete'))) return;
  u.weights = (u.weights || []).filter((x) => x.date !== d); u.bodyLog = (u.bodyLog || []).filter((x) => x.date !== d);
  save(); closeSheet(); toast(t('deleted')); render();
};

/* ---------- profile: My data (personal · goal · latest measurements · health note) ---------- */
const goalName = (g) => t(g === 'lose' ? 'goalLose' : g === 'gain' ? 'goalGain' : 'goalKeep');
function goalEta(w, p) { return p.goalW && p.pace && p.goal !== 'maintain' && Math.abs(w - p.goalW) >= 0.3 ? Math.ceil(Math.abs(w - p.goalW) / p.pace) : null; }
function myDataCard(u) {
  const p = u.profile, tg = targets(u), w = currentWeight(u), m = latestMeas(u), eta = goalEta(w, p);
  const kv = (k, v) => `<div><span class="muted">${k}:</span> <b>${v}</b></div>`;
  return `<div class="card md-card">
    <div class="label" style="margin-bottom:10px">${t('myData')}</div>
    <div class="md-sec"><div class="row between md-h"><b>${t('pf_personal')}</b><button class="link small" data-act="editProfile">${ic('edit', 'sm')} ${t('edit')}</button></div>
      <div class="grid2 small">${kv(t('sex'), t(p.sex === 'm' ? 'male' : 'female'))}${kv(t('age'), ageOf(p.dob))}${kv(t('heightCm'), fmtS(p.height))}${kv(t('weightKg'), fmtS(w, 1))}</div>
      <div class="small" style="margin-top:4px"><span class="muted">${t('activity')}:</span> <b>${t('act' + (p.activity == null ? 1 : p.activity))}</b></div></div>
    <div class="md-sec"><div class="row between md-h"><b>${t('pf_goal')}</b><button class="btn xs" data-act="goalEdit">${t('pf_goalEdit')}</button></div>
      <div class="grid2 small">${kv(t('goal'), goalName(p.goal))}${p.goal !== 'maintain' ? kv(t('pf_pace'), fmtS(p.pace || 0.5, 2) + ' ' + t('kgWk')) : ''}${p.goalW ? kv(t('pf_goalW'), fmtS(p.goalW, 1) + ' ' + t('kg') + (eta ? ` <span class="tiny muted">(${t('pf_eta', { n: eta })})</span>` : '')) : ''}${kv(t('pf_kcal'), fmtNum(tg.kcal) + ' ' + t('kcal'))}</div>
      <div class="small" style="margin-top:4px"><span class="muted">${t('pf_macrosT')}:</span> <b>${t('pf_macros', { p: tg.p, f: tg.f, c: tg.c })}</b>${tg.own && !tg.coach ? ` <span class="pill od">${t('ge_own')}</span>` : ''}</div>
      ${tg.coach ? `<div class="tiny muted" style="margin-top:6px">${ic('lock', 'sm')} ${t('pf_coachKcal')}</div>` : ''}</div>
    <div class="md-sec"><div class="row between md-h"><b>${t('pf_measLatest')}</b><button class="link small" data-act="bodyAdd">${ic('plus', 'sm')} ${t('pf_update')}</button></div>
      <div class="grid3 small">${MEAS_KEYS.map((k) => `<div><span class="muted">${t('m_' + k)}:</span> <b>${m[k] ? fmtS(m[k]) : '—'}</b></div>`).join('')}</div>
      <div class="set-row tap" style="margin-top:8px" data-act="go" data-to="#/body">${ic('scale')}<span class="grow">${t('bd_open')}<div class="tiny muted">${t('bd_openSub')}</div></span>${ic('chev')}</div></div>
  </div>`;
}
/* goal sheet: goal · weekly pace · goal weight · activity · own calories / protein g/kg / fat %, with the new targets before saving */
A.goalEdit = () => { const p = me().profile, o = p.tgOwn || {}; UI.ge = { goal: p.goal || 'maintain', pace: p.pace || (p.goal === 'gain' ? 0.25 : 0.5), goalW: p.goalW ? String(p.goalW) : '', act: p.activity == null ? 1 : p.activity, own: { kcal: o.kcal || null, pkg: o.pkg != null ? o.pkg : null, fpct: o.fpct != null ? o.fpct : null } }; openSheet(geHtml()); };
function geProfile(own) { const u = me(), g = UI.ge; return Object.assign({}, u, { override: null, profile: Object.assign({}, u.profile, { goal: g.goal, pace: g.goal === 'maintain' ? 0 : g.pace, activity: g.act, tgOwn: own }) }); }
function gePrevHtml() {
  const tg = targets(geProfile(UI.ge.own)), pc = (x) => Math.round(x / (tg.kcal || 1) * 100), g = UI.ge, eta = goalEta(currentWeight(me()), { goal: g.goal, pace: g.pace, goalW: num(g.goalW) });
  return `<div class="label">${t('pf_newKcal')}${tg.own ? ' · ' + t('ge_own') : ''}</div><div class="row between" style="align-items:baseline"><b class="num serif" style="font-size:28px">${fmtNum(tg.kcal)} <span class="small muted">${t('kcal')}</span></b><span class="tiny muted" id="ge-eta">${eta ? t('pf_eta', { n: eta }) : ''}</span></div>
    <div class="tiny muted">${t('pf_macros', { p: tg.p, f: tg.f, c: tg.c })}</div><div class="tiny muted num">${t('protein')} ${pc(tg.p * 4)}% · ${t('fat')} ${pc(tg.f * 9)}% · ${t('carbs')} ${pc(tg.c * 4)}%</div>`;
}
function geHtml() {
  const u = me(), g = UI.ge, paces = g.goal === 'lose' ? [0.25, 0.5, 0.75, 1] : [0.25, 0.5];
  if (g.goal !== 'maintain' && !paces.includes(g.pace)) g.pace = paces[g.goal === 'lose' ? 1 : 0];
  const tf = targets(geProfile(null)), o = g.own;
  return `<h2 style="margin-bottom:14px">${t('pf_goalEdit')}</h2>
    <div class="field"><span>${t('goal')}</span>${seg('geGoal', g.goal, [['lose', t('goalLose')], ['maintain', t('goalKeep')], ['gain', t('goalGain')]])}</div>
    ${g.goal !== 'maintain' ? `<div class="field"><span>${t('pf_pace')} · ${t('kgWk')}</span><div class="seg-fit">${seg('gePace', g.pace, paces.map((v) => [v, fmtS(v, 2) + ' ' + t('kg')]))}</div></div>
    <label class="field"><span>${t('pf_goalW')}, ${t('kg')} <span class="faint">(${t('optional')})</span></span><input class="input" id="ge-w" inputmode="decimal" data-in="geW" value="${esc(g.goalW)}" placeholder="${esc(t('pf_goalWPh'))}"></label>` : ''}
    <label class="field"><span>${t('activity')}</span><select class="input" data-ch="geAct">${[0, 1, 2, 3, 4].map((i) => `<option value="${i}"${g.act === i ? ' selected' : ''}>${t('act' + i)}</option>`).join('')}</select></label>
    <div class="ge-own"><div class="row between"><b class="small">${t('ge_macroT')}</b>${o.kcal || o.pkg != null || o.fpct != null ? `<button class="link tiny" data-act="geOwnReset">${t('ge_reset')}</button>` : ''}</div>
      <div class="tiny muted" style="margin:2px 0 8px">${t('ge_macroSub')}</div>
      <div class="grid3 ge-in">
        <label><span class="tiny muted">${t('ge_kcal')}</span><input class="input" inputmode="numeric" data-in="geOwn" data-k="kcal" value="${o.kcal || ''}" placeholder="${tf.kcal}"></label>
        <label><span class="tiny muted">${t('ge_pkg')}</span><input class="input" inputmode="decimal" data-in="geOwn" data-k="pkg" value="${o.pkg != null ? fmtS(o.pkg, 1) : ''}" placeholder="${fmtS(tf.def.pkg, 1)}"></label>
        <label><span class="tiny muted">${t('ge_fpct')}</span><input class="input" inputmode="decimal" data-in="geOwn" data-k="fpct" value="${o.fpct != null ? fmtS(o.fpct) : ''}" placeholder="${tf.def.fpct}"></label>
      </div></div>
    <div class="ge-prev" id="ge-prev">${gePrevHtml()}</div>
    ${u.override && isStudent(u) ? `<div class="recovery-note" style="margin:10px 0 0">${ic('lock', 'sm')}<div>${t('pf_coachKcal')}</div></div>` : ''}
    <div id="ge-err" class="err-text"></div>
    <button class="btn block" data-act="goalSave">${t('save')}</button>`;
}
A.geGoal = (el) => { UI.ge.goal = el.dataset.v; setSheet(geHtml()); };
A.gePace = (el) => { UI.ge.pace = Number(el.dataset.v); setSheet(geHtml()); };
IN.geW = (el) => { UI.ge.goalW = el.value; const g = UI.ge, eta = goalEta(currentWeight(me()), { goal: g.goal, pace: g.pace, goalW: num(el.value) }); const o = $('#ge-eta'); if (o) o.textContent = eta ? t('pf_eta', { n: eta }) : ''; };
IN.geAct = (el) => { UI.ge.act = Number(el.value); setSheet(geHtml()); };
IN.geOwn = (el) => { const v = num(el.value); UI.ge.own[el.dataset.k] = v == null || el.value.trim() === '' ? null : v; const o = $('#ge-prev'); if (o) o.innerHTML = gePrevHtml(); $('#ge-err').textContent = ''; };
A.geOwnReset = () => { UI.ge.own = { kcal: null, pkg: null, fpct: null }; setSheet(geHtml()); };
A.goalSave = () => {
  const u = me(), p = u.profile, g = UI.ge, gw = num(g.goalW), o = g.own, err = (k) => { $('#ge-err').textContent = t(k); };
  if (g.goal !== 'maintain' && gw != null && (gw < 30 || gw > 300)) return err('errWeight');
  if ((o.kcal && (o.kcal < 1000 || o.kcal > 6000)) || (o.pkg != null && (o.pkg < 0.8 || o.pkg > 3.5)) || (o.fpct != null && (o.fpct < 15 || o.fpct > 50))) return err('ge_errMac');
  const tg = targets(geProfile(o)); if (tg.p * 4 + tg.f * 9 > tg.kcal) return err('ge_errCarb');
  p.goal = g.goal; p.pace = g.goal === 'maintain' ? 0 : g.pace; p.activity = g.act;
  if (g.goal !== 'maintain' && gw) p.goalW = Math.round(gw * 10) / 10; else delete p.goalW;
  const own = {}; if (o.kcal) own.kcal = Math.round(o.kcal); if (o.pkg != null) own.pkg = Math.round(o.pkg * 10) / 10; if (o.fpct != null) own.fpct = Math.round(o.fpct);
  if (Object.keys(own).length) p.tgOwn = own; else delete p.tgOwn;
  save(); closeSheet(); toast(t('pf_goalSaved')); render();
};
