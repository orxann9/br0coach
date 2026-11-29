/* br0coach — admin (coach) panel + demo seed */
'use strict';

const AD = { tab: 'students', q: '', utab: 'profile', menuDay: 0, bc: { text: '', img: null, aud: 'all', user: '', promo: false }, payDate: null, payMethod: 'card' };

function renderAdmin(args) {
  if (args[0] === 'u' && getUser(args[1])) return admUser(getUser(args[1]));
  const tabs = [['students', t('a_students'), 'users'], ['broadcasts', t('a_broadcasts'), 'megaphone'], ['settings', t(BACKEND ? 'a_date' : 'a_demo'), 'settings']];
  let body = AD.tab === 'broadcasts' ? admBroadcasts() : AD.tab === 'settings' ? admSettings() : admStudents();
  return `<div class="view">${admTop()}
    <div class="adm-tabs">${tabs.map((x) => `<button class="chip${AD.tab === x[0] ? ' on' : ''}" data-act="admTab" data-v="${x[0]}">${ic(x[2], 'sm')} ${x[1]}</button>`).join('')}</div>
    ${body}</div>`;
}
function admTop() {
  return `<div class="adm-top">${logoMark(34)}<span class="pill dark">${t('admin')}</span><span class="grow"></span>
    <label class="row small" style="gap:6px"><span class="label">${t('simToday')}</span><input class="input" type="date" style="min-height:38px;padding:6px 10px;width:auto" value="${today()}" data-ch="simDate">${S.simToday ? `<button class="btn sm ghost" data-act="simReset">${t('reset')}</button>` : ''}</label>
    <div class="chips">${['az', 'ru', 'en'].map((l) => `<button class="chip${lang() === l ? ' on' : ''}" data-act="setLang" data-v="${l}">${l.toUpperCase()}</button>`).join('')}</div>
    <button class="icon-btn sm" data-act="admTheme" aria-label="${esc(t('theme'))}">${ic('moon', 'sm')}</button>
    <button class="btn sm ghost" data-act="logout">${ic('logout', 'sm')} ${t('logout')}</button></div>
    ${S.simToday ? `<div class="card solid" style="padding:10px 14px"><span class="small">${ic('calendar', 'sm')} ${t('simActive', { d: fmtDate(S.simToday, { wd: true, year: true }) })}</span></div>` : ''}`;
}
A.admTab = (el) => { AD.tab = el.dataset.v; go('#/admin'); render(); if (BACKEND) beRefresh(); };
A.admTheme = () => { const cur = document.documentElement.dataset.theme; S.prefs.theme = cur === 'dark' ? 'light' : 'dark'; save(); render(); };
IN.simDate = (el) => { if (!el.value) return; S.simToday = el.value === realToday() ? null : el.value; save(); toast(t('simSet', { d: fmtDate(today()) })); render(); };
A.simReset = () => { S.simToday = null; save(); render(); };
A.simShift = (el) => { S.simToday = addDays(today(), Number(el.dataset.v)); if (S.simToday === realToday()) S.simToday = null; save(); render(); };

function lastWorkout(u) { const ws = u.workouts.filter((w) => w.date <= today()).map((w) => w.date).sort(); return ws[ws.length - 1] || null; }
function lastCheckin(u) { const cs = u.checkins.filter((c) => c.date <= today()).map((c) => c.date).sort(); return cs[cs.length - 1] || null; }
function admStudents() {
  const reqs = pendingRequests();
  const q = normSearch(AD.q);
  const order = { pending: 0, overdue: 1, grace: 2, active: 3, free: 4 };
  const users = S.users.filter((u) => !q || normSearch([fullName(u), u.id, u.phone || '', u.email || ''].join(' ')).includes(q))
    .sort((a, b) => order[status(a)] - order[status(b)] || fullName(a).localeCompare(fullName(b)));
  const unreadCi = (u) => u.checkins.some((c) => c.status === 'pending' && c.date <= today());
  return `${reqs.length ? `<div class="card"><div class="card-h"><h3>${t('a_requests')} <span class="pill warn">${reqs.length}</span></h3></div>${reqs.map((r) => { const u = getUser(r.userId); return `<div class="list-item" style="flex-wrap:wrap"><div class="avatar sm">${esc(initials(u))}</div><div class="grow" style="min-width:160px"><b>${esc(fullName(u))}</b> <span class="tiny faint">${u.id}</span><div class="small muted">${esc(contactOf(u))} · ${esc(fmtDate(r.at))}</div></div><button class="btn sm" data-act="reqApprove" data-id="${r.id}">${t('approve')}</button><button class="btn sm line" data-act="reqReject" data-id="${r.id}">${t('reject')}</button></div>`; }).join('')}</div>` : ''}
    <div class="card"><div class="row between wrap" style="margin-bottom:10px"><h3>${t('a_students')} · ${S.users.length}</h3><div class="input-wrap" style="max-width:320px;flex:1"><input class="input" id="adm-q" data-in="admSearch" placeholder="${esc(t('a_search'))}" value="${esc(AD.q)}"><span class="suffix-btn">${ic('search')}</span></div></div>
      ${users.length ? `<div class="adm-table"><table class="tbl"><thead><tr><th>${t('name')}</th><th>ID</th><th>${t('status')}</th><th>${t('lastCi')}</th><th>${t('lastWo')}</th><th>${t('contact')}</th></tr></thead><tbody>
        ${users.map((u) => `<tr class="tap" data-act="go" data-to="#/admin/u/${u.id}"><td><div class="row"><div class="avatar sm">${esc(initials(u))}</div><b>${esc(fullName(u))}</b>${unreadCi(u) ? ' <span class="pill warn">' + t('ciNew') + '</span>' : ''}</div></td><td class="small">${u.id}</td><td>${statusPill(status(u))}</td><td class="small">${esc(fmtDate(lastCheckin(u)))}</td><td class="small">${esc(fmtDate(lastWorkout(u)))}</td><td class="small muted">${esc(contactOf(u))}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="adm-cards">${users.map((u) => `<div class="list-item tap" data-act="go" data-to="#/admin/u/${u.id}"><div class="avatar sm">${esc(initials(u))}</div><div class="grow"><b>${esc(fullName(u))}</b> <span class="tiny faint">${u.id}</span><div class="tiny muted">${t('lastCi')}: ${esc(fmtDate(lastCheckin(u)))} · ${t('lastWo')}: ${esc(fmtDate(lastWorkout(u)))}</div></div>${statusPill(status(u))}</div>`).join('')}</div>`
      : `<div class="empty"><div class="ic">${ic('users')}</div>${S.users.length ? t('nothingFound') : t('a_noUsers')}${!S.users.length && !BACKEND ? `<div style="margin-top:12px"><button class="btn" data-act="seedDemo">${t('seedDemo')}</button></div>` : ''}</div>`}</div>`;
}
IN.admSearch = (el) => { AD.q = el.value; const pos = el.selectionStart; render(); const i = $('#adm-q'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } };
function approveUser(u) {
  u.approved = true; u.coach_id = COACH_ID; u.approvedAt = today();
  if (BACKEND) u.reqDoneAt = new Date().toISOString(); // closes the person's request (their doc is read-only here)
  else S.requests.filter((r) => r.userId === u.id && r.status === 'pending').forEach((r) => { r.status = 'approved'; });
  pushNote(u, { kind: 'approval', tkey: 'nfApproved', route: '#/profile' });
}
A.reqApprove = (el) => { const r = pendingRequests().find((x) => x.id === el.dataset.id); if (!r) return render(); approveUser(getUser(r.userId)); save(); toast(t('approved')); render(); };
A.reqReject = (el) => {
  const r = pendingRequests().find((x) => x.id === el.dataset.id); if (!r) return render();
  const u = getUser(r.userId);
  if (BACKEND) { u.rejectedAt = u.reqDoneAt = new Date().toISOString(); } else r.status = 'rejected';
  pushNote(u, { kind: 'system', tkey: 'nfRejected', route: '#/chat' }); save(); render();
};

/* ---------- student card ---------- */
function admUser(u) {
  const tabs = ['profile', 'payment', 'calories', 'program', 'menu', 'checkins', 'log', 'chat'];
  if (!tabs.includes(AD.utab)) AD.utab = 'profile';
  const pendCi = u.checkins.filter((c) => c.status === 'pending' && c.date <= today()).length;
  const body = { profile: auProfile, payment: auPayment, calories: auCalories, program: auProgram, menu: auMenu, checkins: auCheckins, log: auLog, chat: auChat }[AD.utab](u);
  return `<div class="view">${admTop()}
    <div class="subtop" style="padding-top:4px"><button class="icon-btn" data-act="go" data-to="#/admin">${ic('back')}</button><div class="avatar sm">${esc(initials(u))}</div><div class="grow"><h2>${esc(fullName(u))}</h2><div class="small muted">${u.id} · ${esc(contactOf(u))} · coach_id: ${u.coach_id || '—'}</div></div>${statusPill(status(u))}</div>
    <div class="chips scroll" style="margin:0 0 14px;padding:0">${tabs.map((k) => `<button class="chip${AD.utab === k ? ' on' : ''}" data-act="auTab" data-v="${k}">${t('au_' + k)}${k === 'checkins' && pendCi ? ' · ' + pendCi : ''}</button>`).join('')}</div>
    ${body}</div>`;
}
A.auTab = (el) => { AD.utab = el.dataset.v; render(); if (BACKEND) beRefresh(); };
const curUser = () => getUser(parseHash().args[1]);
function kv(k, v) { return `<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--line-2)"><span class="muted small">${k}</span><b class="small" style="text-align:right">${v}</b></div>`; }
function auProfile(u) {
  const p = u.profile, m = latestMeas(u), st = status(u);
  return `<div class="adm-grid two"><div>
    <div class="card"><div class="row between"><div><h3>${t('myStudent')}</h3><div class="small muted">${t('myStudentSub')}</div></div><button class="toggle${u.approved ? ' on' : ''}" data-act="toggleApprove"></button></div>
      ${u.approved && !(u.payments || []).length ? `<p class="small" style="margin:10px 0 0">${t('needPayment')}</p>` : ''}
      ${st === 'pending' && !u.approved ? `<p class="small" style="margin:10px 0 0">${t('hasRequest')}</p>` : ''}</div>
    <div class="card">${kv(t('sex'), t(p.sex === 'm' ? 'male' : 'female'))}${kv(t('age'), ageOf(p.dob) + ' (' + esc(fmtNumDate(p.dob)) + ')')}${kv(t('heightCm'), fmtS(p.height))}${kv(t('weightKg'), fmtS(currentWeight(u)) + ' · ' + t('startW') + ' ' + fmtS(p.weight))}${kv(t('activity'), t('act' + p.activity))}${kv(t('goal'), t(p.goal === 'lose' ? 'goalLose' : p.goal === 'gain' ? 'goalGain' : 'goalKeep') + (p.pace ? ' · ' + fmtS(p.pace, 2) + ' ' + t('kgWk') : ''))}${kv(t('registered'), esc(fmtDate(u.createdAt, { year: true })))}${kv(t('consents'), (u.consents.data ? t('consentDataShort') : '—') + ' · ' + (u.consents.photos ? t('consentPhotosShort') : '—'))}</div>
    <button class="btn block ghost" data-act="impersonate" data-id="${u.id}">${ic('eyeView', 'sm')} ${t('viewAsUser')}</button>
  </div><div class="card"><h3 style="margin-bottom:10px">${t('measurements')}</h3>${['neck', 'waist', 'hips', 'chest', 'arm', 'thigh'].map((k) => kv(t('m_' + k), m[k] ? fmtS(m[k]) + ' ' + t('cm') : '—')).join('')}
    <div class="sep"></div>${(() => { const b = bodySnapshot(u, currentWeight(u), m); return kv(t('pm_bmi'), fmtS(b.bmi)) + kv(t('pm_bf'), b.bf != null ? '≈' + fmtS(b.bf, 0) + '% ±3' : '—') + kv(t('pm_ffm'), b.ffm ? fmtS(b.ffm) + ' ' + t('kg') : '—') + kv(t('pm_whtr'), b.whtr ? fmtS(b.whtr, 2) : '—'); })()}</div></div>`;
}
A.toggleApprove = () => { const u = curUser(); if (u.approved) { u.approved = false; } else approveUser(u); save(); render(); };
A.impersonate = (el) => { S.session = { userId: el.dataset.id, viaAdmin: true }; save(); go('#/home'); };
function auPayment(u) {
  const end = payEnd(u), st = status(u), left = end ? diffDays(end, today()) : null;
  const ps = (u.payments || []).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  return `<div class="adm-grid two"><div class="card"><h3 style="margin-bottom:12px">${t('recordPayment')}</h3>
      ${!u.approved ? `<p class="small" style="margin:0 0 12px">${t('notApprovedYet')}</p>` : ''}
      <label class="field"><span>${t('payDate')}</span><input class="input" type="date" id="pay-date" value="${AD.payDate || today()}"></label>
      <label class="field"><span>${t('payMethod')}</span><select class="input" id="pay-method">${['card', 'cash', 'transfer'].map((m) => `<option value="${m}"${AD.payMethod === m ? ' selected' : ''}>${t('pm2_' + m)}</option>`).join('')}</select></label>
      <button class="btn block" data-act="recordPay">${t('recordPayment')}</button>
      <p class="tiny muted" style="margin:10px 0 0">${t('payRule')}</p></div>
    <div><div class="card">${kv(t('status'), statusPill(st))}${kv(t('paidUntil'), end ? esc(fmtDate(end, { year: true })) : '—')}${kv(t('daysLeft'), left == null ? '—' : left >= 0 ? left : t('overdueBy', { n: -left }))}${kv(t('graceUntil'), end ? esc(fmtDate(addDays(end, 3))) : '—')}${kv(t('studentSince'), esc(fmtDate(studentStart(u))))}</div>
      <div class="card"><h3 style="margin-bottom:6px">${t('payHistory')}</h3>${ps.length ? ps.map((p) => `<div class="list-item"><div class="grow"><b>${esc(fmtDate(p.date, { year: true }))}</b><div class="small muted">${t('pm2_' + p.method)}</div></div><button class="icon-btn sm" data-act="delPay" data-id="${p.id}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>`).join('') : `<p class="small muted">${t('noPayments')}</p>`}</div></div></div>`;
}
A.recordPay = () => {
  const u = curUser(); const d = $('#pay-date').value || today(); const m = $('#pay-method').value;
  AD.payDate = null; AD.payMethod = m;
  u.payments.push({ id: rid('p'), date: d, method: m });
  if (u.approved && !u.coach_id) u.coach_id = COACH_ID;
  const end = payEnd(u);
  pushNote(u, { kind: 'payment', tkey: 'nfPaid', vars: { date: end }, route: '#/profile', date: d <= today() ? d : today() });
  save(); toast(t('payRecorded', { d: fmtDate(end) })); render();
};
A.delPay = (el) => { const u = curUser(); if (!confirm(t('confirmDelete'))) return; u.payments = u.payments.filter((p) => p.id !== el.dataset.id); save(); render(); };
function auCalories(u) {
  const tg = targets(u); const f = tg.formula || tg; const o = u.override;
  const fld = (k, label, step, unit) => `<div class="row between" style="margin-bottom:10px"><span class="grow">${label}</span><div class="stepper"><button class="icon-btn sm" data-act="ovStep" data-k="${k}" data-v="-${step}">${ic('minus', 'sm')}</button><input class="input num" inputmode="numeric" data-ch="ovInput" data-k="${k}" value="${o ? o[k] : f[k]}"${o ? '' : ' disabled'}><button class="icon-btn sm" data-act="ovStep" data-k="${k}" data-v="${step}">${ic('plus', 'sm')}</button><span class="small muted" style="width:34px">${unit}</span></div></div>`;
  return `<div class="adm-grid two"><div class="card"><h3 style="margin-bottom:10px">${t('formula')}</h3>
      ${kv('BMR (Mifflin-St Jeor)', fmtNum(f.bmr) + ' ' + t('kcal'))}${kv('TDEE', fmtNum(f.tdee) + ' ' + t('kcal'))}${kv(t('goal'), t(u.profile.goal === 'lose' ? 'goalLose' : u.profile.goal === 'gain' ? 'goalGain' : 'goalKeep'))}${kv(t('calories'), fmtNum(f.kcal) + ' ' + t('kcal'))}${kv(t('protein'), fmtNum(f.p) + ' ' + t('g'))}${kv(t('fat'), fmtNum(f.f) + ' ' + t('g'))}${kv(t('carbs'), fmtNum(f.c) + ' ' + t('g'))}
      <p class="tiny muted" style="margin:10px 0 0">${t('formulaNote')}</p></div>
    <div class="card"><div class="row between" style="margin-bottom:14px"><div><h3>${t('override')}</h3><div class="small muted">${o ? t('coachSet') : t('overrideOff')}</div></div><button class="toggle${o ? ' on' : ''}" data-act="ovToggle"></button></div>
      ${!isStudent(u) ? `<p class="small" style="margin:0 0 12px">${t('overrideStudentsOnly')}</p>` : ''}
      ${fld('kcal', t('calories'), 50, t('kcal'))}${fld('p', t('protein'), 5, t('g'))}${fld('f', t('fat'), 5, t('g'))}${fld('c', t('carbs'), 5, t('g'))}
      ${o ? `<p class="small muted">${t('macroCheck', { n: fmtNum(o.p * 4 + o.f * 9 + o.c * 4) })}</p><button class="btn sm ghost" data-act="ovReset">${ic('refresh', 'sm')} ${t('backToFormula')}</button>` : ''}</div></div>`;
}
A.ovToggle = () => { const u = curUser(); if (u.override) u.override = null; else { const f = targets(u); u.override = { kcal: f.kcal, p: f.p, f: f.f, c: f.c }; } save(); render(); };
A.ovReset = () => { const u = curUser(); u.override = null; save(); render(); };
A.ovStep = (el) => { const u = curUser(); if (!u.override) { const f = targets(u); u.override = { kcal: f.kcal, p: f.p, f: f.f, c: f.c }; } const k = el.dataset.k; u.override[k] = Math.max(0, u.override[k] + Number(el.dataset.v)); save(); render(); };
IN.ovInput = (el) => { const u = curUser(); const v = num(el.value); if (v == null || !u.override) return; u.override[el.dataset.k] = Math.max(0, Math.round(v)); save(); render(); };

/* program builder */
function exOptions(sel) {
  const groups = ['strength', 'bodyweight', 'time', 'cardio'];
  return groups.map((g) => `<optgroup label="${esc(t('cat_' + g))}">${EXERCISES.filter((e) => e.cat === g).map((e) => `<option value="${e.id}"${e.id === sel ? ' selected' : ''}>${esc(exName(e))}</option>`).join('')}</optgroup>`).join('');
}
function auProgram(u) {
  const p = u.program;
  return `<div class="card"><h3 style="margin-bottom:10px">${t('weekSchedule')}</h3><div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">${tArr('weekdays').map((w, i) => `<label class="field" style="margin:0"><span>${esc(w)}</span><select class="input" data-ch="schedSet" data-i="${i}"><option value="-1">${t('restDay')}</option>${p.days.map((d, j) => `<option value="${j}"${p.schedule[i] === j ? ' selected' : ''}>${esc(dayTitle(d, j))}</option>`).join('')}</select></label>`).join('')}</div></div>
    ${p.days.map((d, i) => `<div class="card"><div class="row" style="margin-bottom:12px"><h3 style="white-space:nowrap">${t('dayN', { n: ordinal(i + 1) })}</h3><input class="input grow" data-ch="dayName" data-d="${i}" value="${esc(d.name || '')}" placeholder="${esc(t('dayNamePh'))}"><button class="icon-btn sm" data-act="delDay" data-d="${i}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>
      <div class="prog-ex prog-headrow"><span class="prog-head">${t('exercise')}</span><span class="prog-head">${t('sets')}</span><span class="prog-head">${t('repMin')}</span><span class="prog-head">${t('repMax')}</span><span class="prog-head">${t('region')}</span><span class="prog-head">${t('step')}</span><span></span></div>
      ${d.items.map((it, j) => `<div class="prog-ex"><select class="input exsel" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="exId">${exOptions(it.exId)}</select>
        <input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="sets" value="${it.sets}" aria-label="${esc(t('sets'))}">
        <input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="repMin" value="${it.repMin}" aria-label="${esc(t('repMin'))}">
        <input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="repMax" value="${it.repMax}" aria-label="${esc(t('repMax'))}">
        <select class="input" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="region">${['upper', 'lower', 'core'].map((r) => `<option value="${r}"${it.region === r ? ' selected' : ''}>${t('reg_' + r)}</option>`).join('')}</select>
        <input class="input" inputmode="decimal" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="step" value="${inNum(it.step)}" aria-label="${esc(t('step'))}">
        <button class="icon-btn sm" data-act="delIt" data-d="${i}" data-j="${j}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`).join('')}
      <button class="btn sm ghost" data-act="addIt" data-d="${i}">${ic('plus', 'sm')} ${t('addExercise')}</button></div>`).join('')}
    <button class="btn" data-act="addDay">${ic('plus', 'sm')} ${t('addDay')}</button>
    <p class="tiny muted" style="margin-top:12px">${t('progRule')}</p>`;
}
const progOf = () => curUser().program;
IN.schedSet = (el) => { progOf().schedule[Number(el.dataset.i)] = Number(el.value); save(); toast(t('saved')); };
IN.dayName = (el) => { progOf().days[Number(el.dataset.d)].name = el.value; save(); };
IN.itSet = (el) => {
  const it = progOf().days[Number(el.dataset.d)].items[Number(el.dataset.j)], k = el.dataset.k;
  if (k === 'exId' || k === 'region') { it[k] = el.value; if (k === 'exId') { const e = ex(el.value); it.region = e.region; it.step = e.step; } save(); render(); return; }
  it[k] = num(el.value) || 0; save();
};
A.addDay = () => { const p = progOf(); p.days.push({ name: '', items: [] }); save(); render(); };
A.delDay = (el) => { if (!confirm(t('confirmDelete'))) return; const p = progOf(), i = Number(el.dataset.d); p.days.splice(i, 1); p.schedule = p.schedule.map((s) => (s === i ? -1 : s > i ? s - 1 : s)); save(); render(); };
A.addIt = (el) => { progOf().days[Number(el.dataset.d)].items.push({ exId: 'squat', sets: 3, repMin: 8, repMax: 12, region: 'lower', step: 2.5 }); save(); render(); };
A.delIt = (el) => { progOf().days[Number(el.dataset.d)].items.splice(Number(el.dataset.j), 1); save(); render(); };

/* menu builder */
function foodOptions(sel) {
  return FOOD_CATS.map((c) => `<optgroup label="${esc(t('fc_' + c))}">${FOODS.filter((f) => f.cat === c).sort((a, b) => foodName(a).localeCompare(foodName(b))).map((f) => `<option value="${f.id}"${f.id === sel ? ' selected' : ''}>${esc(foodName(f))}${f.recipe ? ' (' + t('approx') + ')' : ''}</option>`).join('')}</optgroup>`).join('');
}
function auMenu(u) {
  const d = AD.menuDay; const m = u.menu[d] || {}; const tg = targets(u);
  let tot = ZERO_N(); MEALS.forEach((k) => (m[k] || []).forEach((it) => { tot = addN(tot, nutr(it.fid, it.g)); }));
  return `<div class="chips" style="margin-bottom:14px">${tArr('wdShort').map((w, i) => `<button class="chip${d === i ? ' on' : ''}" data-act="menuDay" data-v="${i}">${esc(w)}${(u.menu[i] && MEALS.some((k) => (u.menu[i][k] || []).length)) ? ' ·' : ''}</button>`).join('')}</div>
    <div class="card row wrap between"><div><div class="label">${esc(tArr('weekdays')[d])}</div><div class="big num" style="font-size:26px;margin-top:4px">${fmtNum(tot.kcal)} <small>/ ${fmtNum(tg.kcal)} ${t('kcal')}</small></div><div class="small muted num">${t('pShort')} ${fmtNum(tot.p)}/${fmtNum(tg.p)} · ${t('fShort')} ${fmtNum(tot.f)}/${fmtNum(tg.f)} · ${t('cShort')} ${fmtNum(tot.c)}/${fmtNum(tg.c)} ${t('g')}</div></div>
      <div class="row wrap"><span class="small muted">${t('copyDayTo')}</span><select class="input" id="copy-to" style="width:auto;min-height:38px;padding:6px 10px"><option value="all">${t('allDays')}</option>${tArr('weekdays').map((w, i) => i === d ? '' : `<option value="${i}">${esc(w)}</option>`).join('')}</select><button class="btn sm" data-act="copyDay">${ic('copy', 'sm')} ${t('copy')}</button></div></div>
    <div class="adm-grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">${MEALS.map((k) => `<div class="card" style="margin:0"><div class="row between" style="margin-bottom:10px"><h3>${t('meal_' + k)}</h3><span class="small muted num">${fmtNum(sum((m[k] || []).map((it) => nutr(it.fid, it.g).kcal)))} ${t('kcal')}</span></div>
      ${(m[k] || []).map((it, j) => `<div class="menu-it"><select class="input" data-ch="mnSet" data-m="${k}" data-j="${j}" data-k="fid">${foodOptions(it.fid)}</select><input class="input" inputmode="numeric" data-ch="mnSet" data-m="${k}" data-j="${j}" data-k="g" value="${it.g}"><span class="small muted num">${fmtNum(nutr(it.fid, it.g).kcal)}</span><button class="icon-btn sm" data-act="mnDel" data-m="${k}" data-j="${j}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`).join('')}
      <button class="btn sm ghost" data-act="mnAdd" data-m="${k}">${ic('plus', 'sm')} ${t('addFoodItem')}</button></div>`).join('')}</div>`;
}
const menuOf = () => { const u = curUser(); u.menu[AD.menuDay] = u.menu[AD.menuDay] || { b: [], l: [], d: [], s: [] }; return u.menu[AD.menuDay]; };
A.menuDay = (el) => { AD.menuDay = Number(el.dataset.v); render(); };
IN.mnSet = (el) => { const it = menuOf()[el.dataset.m][Number(el.dataset.j)]; it[el.dataset.k] = el.dataset.k === 'g' ? Math.max(0, num(el.value) || 0) : el.value; save(); render(); };
A.mnAdd = (el) => { const m = menuOf(); (m[el.dataset.m] = m[el.dataset.m] || []).push({ fid: 'chicken_breast', g: 150 }); save(); render(); };
A.mnDel = (el) => { menuOf()[el.dataset.m].splice(Number(el.dataset.j), 1); save(); render(); };
A.copyDay = () => {
  const u = curUser(), src = JSON.stringify(menuOf()), to = $('#copy-to').value;
  (to === 'all' ? [0, 1, 2, 3, 4, 5, 6].filter((i) => i !== AD.menuDay) : [Number(to)]).forEach((i) => { u.menu[i] = JSON.parse(src); });
  save(); toast(t('copied')); render();
};

/* check-ins */
function auCheckins(u) {
  const list = u.checkins.filter((c) => c.date <= today()).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!list.length) return `<div class="card"><div class="empty">${t('noCheckins')}</div></div>`;
  const chron = list.slice().reverse();
  return list.map((c) => {
    const prev = chron[chron.indexOf(c) - 1]; const first = chron[0];
    const cmp = prev || null;
    const mrow = (k) => { const a = cmp && cmp.meas ? cmp.meas[k] : null, b = c.meas ? c.meas[k] : null; if (!b && !a) return ''; const d = a && b ? b - a : null; return `<tr><td class="muted">${t('m_' + k)}</td><td>${a ? fmtS(a) : '—'}</td><td><b>${b ? fmtS(b) : '—'}</b></td><td class="${d == null || !['neck', 'waist', 'hips'].includes(k) ? '' : d < 0 ? 'good' : d > 0 ? 'bad' : ''}">${d == null ? '' : (d > 0 ? '+' : '') + fmtS(d)}</td></tr>`; };
    return `<div class="card"><div class="row between wrap"><h3>${esc(fmtDate(c.date, { wd: true, year: true }))}</h3><span class="pill ${c.status === 'pending' ? 'warn' : 'good'}">${t(c.status === 'pending' ? 'ciPending' : 'ciReviewed')}</span></div>
      <div class="adm-grid two" style="margin-top:12px"><div>
        <table class="tbl small"><thead><tr><th></th><th>${cmp ? esc(fmtDate(cmp.date, { short: true })) : t('prev')}</th><th>${esc(fmtDate(c.date, { short: true }))}</th><th>Δ</th></tr></thead><tbody>
        <tr><td class="muted">${t('weightKg')}</td><td>${cmp ? fmtS(cmp.weight) : '—'}</td><td><b>${fmtS(c.weight)}</b></td><td class="${cmp ? (c.weight < cmp.weight ? 'good' : c.weight > cmp.weight ? 'bad' : '') : ''}">${cmp ? (c.weight - cmp.weight > 0 ? '+' : '') + fmtS(c.weight - cmp.weight) : ''}</td></tr>
        ${['neck', 'waist', 'hips', 'chest', 'arm', 'thigh'].map(mrow).join('')}</tbody></table>
        <div class="small muted" style="margin-top:8px">${['sleep', 'hunger', 'energy'].map((k) => t('sc_' + k) + ': ' + (c[k] || '—')).join(' · ')}</div>
        ${c.comment ? `<div class="card solid" style="margin:10px 0 0;padding:12px"><div class="label">${t('studentComment')}</div><div class="small" style="margin-top:4px">${esc(c.comment)}</div></div>` : ''}
      </div><div>
        <div class="label" style="margin-bottom:6px">${t('photosCompare')} · ${first && first !== c ? esc(fmtDate(first.date, { short: true })) + ' → ' : ''}${esc(fmtDate(c.date, { short: true }))}</div>
        ${first && first !== c ? `<div class="cmp" style="margin-bottom:8px">${['front', 'side', 'back'].map((k) => first.photos && first.photos[k] ? photoImg(first.photos[k]) : `<div class="ph">${t('ph_' + k)}</div>`).join('')}</div>` : ''}
        <div class="cmp">${['front', 'side', 'back'].map((k) => c.photos && c.photos[k] ? photoImg(c.photos[k]) : `<div class="ph">${t('ph_' + k)}</div>`).join('')}</div>
      </div></div>
      ${c.reply ? `<div class="reco" style="margin-top:12px"><div class="l2">${t('yourReply')}</div><div style="margin-top:3px">${esc(c.reply)}</div></div>` : `<div class="row" style="margin-top:12px;align-items:flex-end"><textarea class="input grow" id="rep-${c.id}" placeholder="${esc(t('replyPh'))}" style="min-height:60px"></textarea><button class="btn" data-act="ciReply" data-id="${c.id}">${t('send')}</button></div>`}
    </div>`;
  }).join('');
}
A.ciReply = (el) => {
  const u = curUser(), c = u.checkins.find((x) => x.id === el.dataset.id); const v = $('#rep-' + c.id).value.trim();
  if (!v) return toast(t('errFill'), 'err');
  c.reply = v; c.status = 'reviewed'; c.replyAt = today();
  pushNote(u, { kind: 'checkin', tkey: 'nfCiReply', route: '#/checkin' }); save(); toast(t('replySent')); render();
};
function auLog(u) {
  const ws = u.workouts.filter((w) => w.date <= today()).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!ws.length) return `<div class="card"><div class="empty">${t('noHistory')}</div></div>`;
  const by = {}; ws.forEach((w) => { (by[w.date] = by[w.date] || []).push(w); });
  return Object.keys(by).map((d) => `<div class="card"><div class="label" style="margin-bottom:6px">${esc(fmtDate(d, { wd: true }))}${by[d][0].dayIdx != null && u.program.days[by[d][0].dayIdx] ? ' · ' + t('dayN', { n: ordinal(by[d][0].dayIdx + 1) }) : ''}</div>${by[d].map((w) => `<div class="list-item"><div class="grow"><b>${esc(exName(ex(w.exId)))}</b><div class="small muted">${esc(workSummary(w))}</div>${w.comment ? `<div class="small" style="margin-top:3px">“${esc(w.comment)}”</div>` : ''}</div>${w.feel ? `<span class="pill ${w.feel === 'hard' ? 'bad' : w.feel === 'easy' ? 'good' : ''}">${t(w.feel)}</span>` : ''}</div>`).join('')}</div>`).join('');
}
function auChat(u) {
  return `<div class="card" style="max-width:720px"><div class="chat" id="chat">${u.chat.length ? u.chat.map((m) => `<div class="msg ${m.from === 'c' ? 'me' : 'them'}">${esc(m.text)}<span class="tm">${esc(fmtDate(m.at.slice(0, 10), { short: true }))} ${fmtTime(m.at)}</span></div>`).join('') : `<div class="empty">${t('chatEmpty')}</div>`}</div>
    <div class="composer" style="position:static"><input id="achat-in" placeholder="${esc(t('typeMsg'))}" data-enter="admSend" autocomplete="off"><button class="icon-btn dark sm" data-act="admSend">${ic('send', 'sm')}</button></div></div>`;
}
A.admSend = () => { const u = curUser(), i = $('#achat-in'), v = i.value.trim(); if (!v) return; u.chat.push({ from: 'c', text: v, at: new Date().toISOString() }); pushNote(u, { kind: 'chat', tkey: 'nfChat', route: '#/chat' }); save(); render(); setTimeout(() => { const c = $('#achat-in'); c && c.focus(); }, 30); };

/* ---------- broadcasts ---------- */
function admBroadcasts() {
  const b = AD.bc;
  const list = S.broadcasts.slice().sort((a, c) => (a.date < c.date ? 1 : -1));
  const audLabel = (x) => x.audience === 'user' ? (getUser(x.userId) ? fullName(getUser(x.userId)) : x.userId) : t('aud_' + x.audience);
  return `<div class="adm-grid two"><div class="card"><h3 style="margin-bottom:12px">${t('newBroadcast')}</h3>
      <label class="field"><span>${t('text')}</span><textarea class="input" data-in="bcText" placeholder="${esc(t('bcPh'))}">${esc(b.text)}</textarea></label>
      <div class="field"><span>${t('imageOpt')}</span>${b.img ? `<img class="bc-img" src="${b.img}" alt=""><button class="btn sm line" data-act="bcImgDel">${ic('trash', 'sm')} ${t('delete')}</button>` : `<label class="btn sm ghost" style="cursor:pointer">${ic('image', 'sm')} ${t('chooseImage')}<input type="file" accept="image/*" data-ch="bcImg" style="display:none"></label>`}</div>
      <label class="field"><span>${t('audience')}</span><select class="input" data-ch="bcAud">${['all', 'students', 'free', 'user'].map((a) => `<option value="${a}"${b.aud === a ? ' selected' : ''}>${t('aud_' + a)}</option>`).join('')}</select></label>
      ${b.aud === 'user' ? `<label class="field"><span>${t('user')}</span><select class="input" data-ch="bcUser"><option value="">—</option>${S.users.map((u) => `<option value="${u.id}"${b.user === u.id ? ' selected' : ''}>${esc(fullName(u))} · ${u.id}</option>`).join('')}</select></label>` : ''}
      <div class="consent" data-act="bcPromo"><span class="check${b.promo ? ' on' : ''}">${ic('check', 'sm')}</span><span>${t('markPromo')}</span></div>
      <button class="btn block" data-act="bcSend">${ic('send', 'sm')} ${t('send')}</button></div>
    <div class="card"><h3 style="margin-bottom:6px">${t('sent')}</h3>${list.length ? list.map((x) => `<div class="list-item">${x.image ? `<div class="thumb"><img src="${x.image}" alt=""></div>` : `<div class="thumb">${ic('megaphone')}</div>`}<div class="grow"><div class="small" style="font-weight:600">${esc(x.text)}</div><div class="tiny muted">${esc(fmtDate(x.date))} · ${esc(audLabel(x))}${x.promo ? ' · ' + t('promo') : ''}</div></div><button class="icon-btn sm" data-act="bcDel" data-id="${x.id}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>`).join('') : `<p class="small muted">${t('noBroadcasts')}</p>`}</div></div>`;
}
IN.bcText = (el) => { AD.bc.text = el.value; };
IN.bcAud = (el) => { AD.bc.aud = el.value; render(); };
IN.bcUser = (el) => { AD.bc.user = el.value; };
IN.bcImg = async (el) => { const f = el.files && el.files[0]; if (!f) return; try { AD.bc.img = await downscaleImage(f, 900); render(); } catch (e) { toast(t('errPhoto'), 'err'); } };
A.bcImgDel = () => { AD.bc.img = null; render(); };
A.bcPromo = () => { AD.bc.promo = !AD.bc.promo; render(); };
A.bcSend = () => {
  const b = AD.bc; if (!b.text.trim()) return toast(t('errFill'), 'err');
  if (b.aud === 'user' && !b.user) return toast(t('errPickUser'), 'err');
  S.broadcasts.push({ id: rid('b'), text: b.text.trim(), image: b.img, audience: b.aud, userId: b.aud === 'user' ? b.user : null, promo: b.promo, date: today() });
  AD.bc = { text: '', img: null, aud: 'all', user: '', promo: false }; save(); toast(t('bcSent')); render();
};
A.bcDel = (el) => { if (!confirm(t('confirmDelete'))) return; S.broadcasts = S.broadcasts.filter((x) => x.id !== el.dataset.id); save(); render(); };

/* ---------- settings / demo ---------- */
function admSettings() {
  return `<div class="adm-grid two"><div class="card"><h3 style="margin-bottom:6px">${t('simToday')}</h3><p class="small muted" style="margin:0 0 12px">${t('simHelp')}</p>
      <div class="row wrap"><input class="input" type="date" value="${today()}" data-ch="simDate" style="width:auto"><button class="btn sm ghost" data-act="simShift" data-v="1">+1 ${plural(1, 'dayPl')}</button><button class="btn sm ghost" data-act="simShift" data-v="7">+7 ${plural(7, 'dayPl')}</button>${S.simToday ? `<button class="btn sm" data-act="simReset">${t('reset')}</button>` : ''}</div>${BACKEND ? `<p class="tiny muted" style="margin:12px 0 0">${t('simDeviceOnly')}</p>` : ''}</div>
    ${BACKEND ? '' : `<div class="card"><h3 style="margin-bottom:6px">${t('demoData')}</h3><p class="small muted" style="margin:0 0 12px">${t('demoHelp')}</p>
      <button class="btn" data-act="seedDemo">${ic('refresh', 'sm')} ${t('seedDemo')}</button>
      ${S.demoSeeded ? `<div class="card solid small" style="margin:14px 0 0;padding:12px">${t('demoLogins')}<br><b>Bob</b>: +994 50 123 45 67 · demo1234<br><b>Aysel</b>: +994 55 111 22 33 · demo1234<br><b>Kamran</b>: kamran@example.com · demo1234</div>` : ''}
      <div class="sep"></div><button class="btn sm danger" data-act="wipeAll">${ic('trash', 'sm')} ${t('wipeAll')}</button></div>`}</div>`;
}
A.wipeAll = () => {
  if (BACKEND) return; // local mode only
  if (!confirm(t('wipeConfirm'))) return;
  const prefs = S.prefs; S = defaultState(); S.prefs = prefs; S.session = { admin: true }; save(); toast(t('wiped')); render();
};

/* deterministic pseudo-random for demo data */
function prng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function placeholderPhoto(label, shade) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe7e2"/><stop offset="1" stop-color="${shade}"/></linearGradient></defs><rect width="300" height="400" fill="url(#g)"/><rect x="20" y="20" width="260" height="360" rx="18" fill="none" stroke="#ffffff" stroke-opacity=".6"/><text x="150" y="200" font-family="Helvetica,Arial,sans-serif" font-size="22" font-weight="700" text-anchor="middle" fill="#0e1c18" fill-opacity=".7">${label}</text><text x="150" y="228" font-family="Helvetica,Arial,sans-serif" font-size="13" text-anchor="middle" fill="#0e1c18" fill-opacity=".5">demo photo</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
A.seedDemo = async () => {
  if (BACKEND) return; // demo seeding is local mode only
  const rnd = prng(42); const td = today(); const start = addDays(td, -27);
  const ids = S.users.filter((u) => u.demo).map((u) => u.id);
  S.users = S.users.filter((u) => !u.demo); S.requests = S.requests.filter((r) => !ids.includes(r.userId)); S.broadcasts = S.broadcasts.filter((b) => !b.demo);
  const salt1 = rid('s'), salt2 = rid('s'), salt3 = rid('s');
  // --- Bob (student)
  const bob = newUser({ demo: true, phone: '+994501234567', method: 'phone', salt: salt1, pw: await hashPw(salt1, 'demo1234'), createdAt: addDays(start, -2),
    profile: { first: 'Bob', last: 'Həsənov', sex: 'm', dob: '1994-05-12', height: 180, weight: 86, activity: 2, goal: 'lose', pace: 0.5, meas: { neck: 40, waist: 96, hips: 104, chest: 106, arm: 36, thigh: 60 } },
    consents: { data: true, photos: true }, approved: true, approvedAt: addDays(start, -1), coach_id: COACH_ID,
    payments: [{ id: rid('p'), date: start, method: 'card' }], override: { kcal: 2200, p: 170, f: 66, c: 230 } });
  bob.program = { days: [
    { name: 'Üst bədən A', items: [{ exId: 'bench', sets: 4, repMin: 6, repMax: 10, region: 'upper', step: 2.5, startKg: 60 }, { exId: 'row', sets: 4, repMin: 8, repMax: 12, region: 'upper', step: 2.5, startKg: 50 }, { exId: 'ohp', sets: 3, repMin: 6, repMax: 10, region: 'upper', step: 2.5, startKg: 35 }, { exId: 'lat_pulldown', sets: 3, repMin: 10, repMax: 12, region: 'upper', step: 2.5, startKg: 50 }, { exId: 'pushdown', sets: 3, repMin: 10, repMax: 15, region: 'upper', step: 2.5, startKg: 20 }] },
    { name: 'Alt bədən', items: [{ exId: 'squat', sets: 4, repMin: 6, repMax: 10, region: 'lower', step: 2.5, startKg: 80 }, { exId: 'rdl', sets: 3, repMin: 8, repMax: 12, region: 'lower', step: 2.5, startKg: 70 }, { exId: 'bulgarian', sets: 3, repMin: 8, repMax: 12, region: 'lower', step: 2, startKg: 14 }, { exId: 'leg_curl', sets: 3, repMin: 10, repMax: 15, region: 'lower', step: 5, startKg: 35 }, { exId: 'calf', sets: 3, repMin: 12, repMax: 15, region: 'lower', step: 5, startKg: 40 }] },
    { name: 'Tam bədən', items: [{ exId: 'deadlift', sets: 3, repMin: 5, repMax: 8, region: 'lower', step: 2.5, startKg: 100 }, { exId: 'db_bench', sets: 3, repMin: 8, repMax: 12, region: 'upper', step: 2, startKg: 24 }, { exId: 'cable_row', sets: 3, repMin: 10, repMax: 12, region: 'upper', step: 2.5, startKg: 50 }, { exId: 'goblet', sets: 3, repMin: 10, repMax: 15, region: 'lower', step: 2, startKg: 24 }, { exId: 'pullup', sets: 3, repMin: 5, repMax: 10, region: 'upper', step: 0 }] }
  ], schedule: [0, -1, 1, -1, 2, -1, -1] };
  const comments = ['Son setdə texnika bir az pozuldu', 'Çiyində yüngül narahatlıq', 'Bu gün yaxşı hiss etdim', 'Çəkini artırmaq olar'];
  for (let d = start; d < td; d = addDays(d, 1)) {
    const di = bob.program.schedule[weekday(d)]; if (di < 0) continue;
    if (d === addDays(start, 16)) continue; // one missed session
    bob.program.days[di].items.forEach((it) => {
      const rec = recommend(bob, it.exId, it, d);
      const sets = [];
      for (let s = 0; s < it.sets; s++) {
        let r = rec.reps + 1 + Math.floor(rnd() * 2) - (rnd() < 0.12 ? 2 : 0); // demo student progresses steadily
        if (rec.reason === 'first') r = it.repMin + Math.floor(rnd() * (it.repMax - it.repMin + 1));
        sets.push({ reps: clamp(r, it.repMin - 1, it.repMax + (rec.bodyweight ? 2 : 0)), kg: rec.bodyweight ? 0 : (rec.kg || it.startKg), done: true });
      }
      const feel = ['easy', 'normal', 'normal', 'hard'][Math.floor(rnd() * 4)];
      bob.workouts.push({ id: rid('w'), date: d, exId: it.exId, dayIdx: di, sets, feel, comment: rnd() < 0.12 ? comments[Math.floor(rnd() * comments.length)] : '' });
    });
  }
  for (let i = -1; i <= 27; i++) { const d = addDays(start, i); bob.weights.push({ date: d, kg: Math.round((86 - 2.6 * (i + 1) / 28 + (rnd() - 0.5) * 0.6) * 10) / 10 }); }
  const ciMeas = [{ neck: 39.8, waist: 95, hips: 103.5, chest: 105.5, arm: 36, thigh: 59.5 }, { neck: 39.5, waist: 94, hips: 103, chest: 105, arm: 36.2, thigh: 59 }, { neck: 39.5, waist: 93.2, hips: 102.4, chest: 104.6, arm: 36.3, thigh: 58.6 }];
  const replies = ['Əla başlanğıc! Zülalı 170 q-da saxla, addım sayını 8 000-ə qaldır.', 'Bel ölçüsü düşür — düz yoldayıq. Squat-da dərinliyə diqqət et.'];
  [7, 14, 21].forEach((off, k) => {
    const d = addDays(start, off); const w = bob.weights.find((x) => x.date === d);
    const shade = ['#8fa79d', '#7f998e', '#6f8b80'][k];
    bob.checkins.push({ id: rid('c'), date: d, weight: w ? w.kg : 85, meas: ciMeas[k], photos: { front: placeholderPhoto('Front · ' + fmtNumDate(d), shade), side: placeholderPhoto('Side · ' + fmtNumDate(d), shade), back: placeholderPhoto('Back · ' + fmtNumDate(d), shade) },
      sleep: 3 + (k % 2), hunger: 3 - (k === 2 ? 1 : 0), energy: 3 + Math.min(k, 1), comment: ['Birinci həftə çətin keçdi, axşamlar ac qalıram.', 'Yuxu yaxşılaşıb.', 'Bu həftə iki dəfə restoranda yedim.'][k],
      status: k < 2 ? 'reviewed' : 'pending', reply: k < 2 ? replies[k] : '', replyAt: k < 2 ? addDays(d, 1) : null });
    if (k < 2) bob.notes.push({ id: rid('n'), kind: 'checkin', tkey: 'nfCiReply', route: '#/checkin', date: addDays(d, 1) });
  });
  const dayMenu = (dinner) => ({
    b: [{ fid: 'oats', g: 60 }, { fid: 'milk_25', g: 200 }, { fid: 'banana', g: 120 }, { fid: 'egg', g: 110 }],
    l: [{ fid: 'chicken_breast', g: 180 }, { fid: 'buckwheat_cooked', g: 200 }, { fid: 'tomato', g: 120 }, { fid: 'cucumber', g: 120 }],
    s: [{ fid: 'qatiq', g: 200 }, { fid: 'walnut', g: 20 }, { fid: 'apple', g: 180 }],
    d: dinner
  });
  const dinners = [[{ fid: 'kutum', g: 200 }, { fid: 'potato_boiled', g: 200 }, { fid: 'greens', g: 30 }], [{ fid: 'beef_lean', g: 160 }, { fid: 'bulgur_cooked', g: 150 }, { fid: 'cabbage', g: 150 }], [{ fid: 'salmon', g: 150 }, { fid: 'rice_cooked', g: 150 }, { fid: 'spinach', g: 60 }], [{ fid: 'lentils', g: 250 }, { fid: 'bread_white', g: 30 }, { fid: 'tomato', g: 120 }], [{ fid: 'chicken_thigh', g: 150 }, { fid: 'buckwheat_cooked', g: 150 }, { fid: 'bell_pepper', g: 120 }], [{ fid: 'dolma', g: 250 }, { fid: 'qatiq', g: 100 }], [{ fid: 'lula_kabab', g: 120 }, { fid: 'lavash', g: 50 }, { fid: 'tomato', g: 120 }, { fid: 'greens', g: 30 }]];
  for (let i = 0; i < 7; i++) bob.menu[i] = dayMenu(dinners[i]);
  for (let i = 10; i >= 0; i--) {
    const d = addDays(td, -i); const m = bob.menu[weekday(d)]; const ch = {};
    MEALS.forEach((k) => (m[k] || []).forEach((it, j) => { if (i === 0 && (k === 'd' || k === 's')) return; if (rnd() < 0.9) ch[k + ':' + j] = true; }));
    bob.menuChecks[d] = ch;
    if (rnd() < 0.6) bob.food[d] = { s: [{ id: rid('f'), fid: 'sugar', g: 10 }] };
    if (i === 3) bob.food[d] = { d: [{ id: rid('f'), fid: 'plov', g: 300 }] };
  }
  bob.recent = ['sugar', 'plov', 'qatiq', 'apple'];
  bob.favs = ['qatiq', 'buckwheat_cooked'];
  const ts = (d, h) => d + 'T' + String(h).padStart(2, '0') + ':15:00';
  bob.chat = [{ from: 'u', text: 'Salam! Proqrama başlamağa hazıram.', at: ts(addDays(start, -1), 10) }, { from: 'c', text: 'Salam, Bob! Bazar ertəsi ilk məşqdir. Proqram və menyu artıq tətbiqdədir.', at: ts(addDays(start, -1), 12) }, { from: 'u', text: 'Bolqar split squat-da balansı saxlamaq çətindir.', at: ts(addDays(td, -5), 19) }, { from: 'c', text: 'Əvvəlcə çəkisiz 2 set et, sonra hantellərlə. Ön ayağı bir az irəli qoy.', at: ts(addDays(td, -5), 21) }];
  bob.notes.push({ id: rid('n'), kind: 'chat', tkey: 'nfChat', route: '#/chat', date: addDays(td, -5) });
  bob.read = {};
  // --- Aysel (free user)
  const aysel = newUser({ demo: true, phone: '+994551112233', method: 'phone', salt: salt2, pw: await hashPw(salt2, 'demo1234'), createdAt: addDays(td, -14),
    profile: { first: 'Aysel', last: 'Məmmədova', sex: 'f', dob: '1998-09-03', height: 165, weight: 63, activity: 1, goal: 'lose', pace: 0.25, meas: {} }, consents: { data: true, photos: false } });
  [[-12, 'run', null, 25, 4], [-10, 'goblet', [[12, 12], [12, 12], [10, 12]]], [-7, 'walk', null, 40, 3.6], [-5, 'goblet', [[12, 14], [12, 14], [12, 14]]], [-5, 'plank', [[40, 0], [35, 0], [30, 0]]], [-2, 'run', null, 30, 5]].forEach((x) => {
    const e = { id: rid('w'), date: addDays(td, x[0]), exId: x[1], dayIdx: null, feel: 'normal', comment: '', sets: [] };
    if (x[2]) e.sets = x[2].map((s) => ({ reps: s[0], kg: s[1], done: true })); else { e.dur = x[3]; e.dist = x[4]; }
    aysel.workouts.push(e);
  });
  for (let i = 14; i >= 0; i -= 7) aysel.weights.push({ date: addDays(td, -i), kg: 63 - (14 - i) * 0.03 });
  [0, 1, 2].forEach((i) => { aysel.food[addDays(td, -i)] = { b: [{ id: rid('f'), fid: 'kesmik_5', g: 150 }, { fid: 'honey', g: 21, id: rid('f') }], l: [{ id: rid('f'), fid: 'qutab_green', g: 160 }, { id: rid('f'), fid: 'ayran', g: 250 }], d: i ? [{ id: rid('f'), fid: 'chicken_breast', g: 150 }, { id: rid('f'), fid: 'rice_cooked', g: 150 }] : [] }; });
  aysel.recent = ['qutab_green', 'ayran', 'kesmik_5', 'honey'];
  // --- Kamran (pending request)
  const kamran = newUser({ demo: true, email: 'kamran@example.com', method: 'email', salt: salt3, pw: await hashPw(salt3, 'demo1234'), createdAt: addDays(td, -1),
    profile: { first: 'Kamran', last: 'Quliyev', sex: 'm', dob: '1990-02-20', height: 176, weight: 92, activity: 1, goal: 'lose', pace: 0.75, meas: { neck: 42, waist: 101 } }, consents: { data: true, photos: true } });
  kamran.chat = [{ from: 'u', text: t('subscribeMsg'), at: ts(td, 9) }];
  S.users.push(bob, aysel, kamran);
  S.requests.push({ id: rid('r'), userId: kamran.id, at: td, status: 'pending' });
  S.broadcasts.push(
    { id: rid('b'), demo: true, text: 'Xoş gəldiniz! Hər bazar ertəsi burada həftənin tövsiyəsi olacaq.', image: null, audience: 'all', promo: false, date: addDays(start, -1) },
    { id: rid('b'), demo: true, text: 'Bu həftə su balansına diqqət: gündə ən azı 2 litr, məşq günlərində daha çox.', image: null, audience: 'students', promo: false, date: addDays(td, -1) },
    { id: rid('b'), demo: true, text: 'Dekabr axını: 4 həftəlik fərdi proqram və həftəlik check-in. Ətraflı — məşqçiyə yazın.', image: null, audience: 'free', promo: true, date: addDays(td, -2) }
  );
  S.demoSeeded = true; save(); toast(t('demoLoaded')); render();
};
