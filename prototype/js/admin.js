/* br0coach — admin (coach) panel + demo seed */
'use strict';

const AD = { tab: 'students', q: '', sort: 'status', utab: 'review', menuDay: 0, bc: { text: '', img: null, aud: 'all', user: '', promo: false, days: 7 }, payDate: null, payMethod: 'card' };

function renderAdmin(args) {
  if (args[0] === 'u' && getUser(args[1])) return admUser(getUser(args[1]));
  const tabs = [['students', t('a_students'), 'users'], ['templates', t('a_templates'), 'clip'], ['products', t('a_products') + (prWait().length ? ` (${prWait().length})` : ''), 'apple'], ['atlas', t('nav_atlas'), 'body'], ['broadcasts', t('a_broadcasts'), 'megaphone'], ['settings', t(BACKEND ? 'a_date' : 'a_demo'), 'settings']];
  let body = AD.tab === 'atlas' ? `<div class="atlas adm-atlas">${atlasBody()}</div>` : AD.tab === 'products' ? admProducts() : AD.tab === 'broadcasts' ? admBroadcasts() : AD.tab === 'settings' ? admSettings() : AD.tab === 'templates' ? admTemplates() : admStudents();
  return `<div class="view">${admTop()}
    <div class="adm-tabs">${tabs.map((x) => `<button class="chip${AD.tab === x[0] ? ' on' : ''}" data-act="admTab" data-v="${x[0]}">${ic(x[2], 'sm')} ${x[1]}</button>`).join('')}</div>
    ${body}</div>`;
}
function admTop() {
  return `<div class="adm-top">${logoMark(34)}<span class="pill dark">${t('admin')}</span><span class="grow"></span>
    <label class="row small" style="gap:6px"><span class="label">${t('simToday')}</span><input class="input" type="date" style="min-height:38px;padding:6px 10px;width:auto" value="${today()}" data-ch="simDate">${S.simToday ? `<button class="btn sm ghost" data-act="simReset">${t('reset')}</button>` : ''}</label>
    <div class="chips">${['az', 'ru', 'en'].map((l) => `<button class="chip${lang() === l ? ' on' : ''}" data-act="setLang" data-v="${l}">${l.toUpperCase()}</button>`).join('')}</div>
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
/* the link students sign up with, pinned on the coach's home: copy the link, copy a ready invite text, or share */
const APP_URL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:' ? 'https://br0coach.vercel.app' : location.origin + '/';
function inviteCard() {
  const msg = t('inv_msg', { url: APP_URL });
  return `<div class="card inv-card"><div class="row" style="gap:12px;margin-bottom:10px"><div class="ic-sq">${ic('users', 'sm')}</div><div class="grow"><h3>${t('inv_title')}</h3><div class="small muted">${t('inv_sub')}</div></div></div>
    <div class="inv-url tap" data-act="pwCopy" data-v="${esc(APP_URL)}"><span class="grow num">${esc(APP_URL.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</span>${ic('copy', 'sm')}</div>
    <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn sm" data-act="pwCopy" data-v="${esc(APP_URL)}">${ic('copy', 'sm')} ${t('inv_copyLink')}</button><button class="btn sm ghost" data-act="pwCopy" data-v="${esc(msg)}">${ic('copy', 'sm')} ${t('inv_copyMsg')}</button>${navigator.share ? `<button class="btn sm ghost" data-act="invShare">${t('inv_share')}</button>` : ''}</div></div>`;
}
A.invShare = () => { navigator.share({ title: 'brocoach', text: t('inv_msg', { url: APP_URL }) }).catch(() => {}); };
function admStudents() {
  const reqs = pendingRequests();
  const q = normSearch(AD.q);
  const order = { pending: 0, overdue: 1, grace: 2, active: 3, free: 4 };
  const hiddenN = S.users.filter((u) => u.hidden).length;
  const users = S.users.filter((u) => (AD.showHidden ? u.hidden : !u.hidden)).filter((u) => !q ||normSearch([fullName(u), u.id, u.phone || '', u.email || ''].join(' ')).includes(q))
    .sort((a, b) => order[status(a)] - order[status(b)] || fullName(a).localeCompare(fullName(b)));
  const comp = {}; users.forEach((u) => { comp[u.id] = isStudent(u) ? compliance(u) : null; });
  if (AD.sort === 'comp') users.sort((a, b) => (comp[a.id] == null ? 2 : comp[a.id]) - (comp[b.id] == null ? 2 : comp[b.id]));
  const compPill = (u) => { const v = comp[u.id]; if (v == null) return '<span class="faint">—</span>'; const p2 = Math.round(v * 100); return '<span class="cpill ' + (p2 >= 80 ? 'hi' : p2 >= 55 ? 'mid' : 'lo') + '">' + p2 + '%</span>'; };
  const unreadCi = (u) => u.checkins.some((c) => c.status === 'pending' && c.date <= today());
  const newFc = (u) => (u.formChecks || []).some((x) => !x.reply);
  const tpls = S.templates || [];
  const tplCard = `<div class="card row between" style="flex-wrap:wrap;gap:10px"><div class="row" style="gap:12px"><div class="ic-sq">${ic('clip', 'sm')}</div><div><h3>${t('a_templates')} · ${tpls.length}</h3><div class="small muted">${t('tplSub')}</div></div></div>
    <div class="row" style="gap:8px"><button class="btn sm ghost" data-act="admTab" data-v="templates">${t('tplOpenLib')}</button><button class="btn sm" data-act="tplNewHome">${ic('plus', 'sm')} ${t('tplNew')}</button></div></div>`;
  return `${pushCard()}${inviteCard()}${pwRequestsCard()}${tplCard}${reqs.length ? `<div class="card"><div class="card-h"><h3>${t('a_requests')} <span class="pill warn">${reqs.length}</span></h3></div>${reqs.map((r) => { const u = getUser(r.userId); return `<div class="list-item" style="flex-wrap:wrap"><div class="avatar sm">${esc(initials(u))}</div><div class="grow" style="min-width:160px"><b>${esc(fullName(u))}</b> <span class="tiny faint">${u.id}</span><div class="small muted">${esc(contactOf(u))} · ${esc(fmtDate(r.at))}</div></div><button class="btn sm" data-act="reqApprove" data-id="${r.id}">${t('approve')}</button><button class="btn sm line" data-act="reqReject" data-id="${r.id}">${t('reject')}</button></div>`; }).join('')}</div>` : ''}
    <div class="card"><div class="row between wrap" style="margin-bottom:10px"><div class="row" style="gap:8px;flex-wrap:wrap"><h3>${t(AD.showHidden ? 'hiddenStudents' : 'a_students')} · ${users.length}</h3><div class="seg sm"><button class="${AD.sort !== 'comp' ? 'on' : ''}" data-act="admSort" data-v="status">${t('status')}</button><button class="${AD.sort === 'comp' ? 'on' : ''}" data-act="admSort" data-v="comp">${t('rv_compliance')}</button></div>${AD.showHidden ? `<button class="btn sm ghost" data-act="hiddenClose">${ic('back', 'sm')} ${t('a_students')}</button>` : hiddenN ? `<button class="btn sm line" data-act="hiddenOpen">${ic('lock', 'sm')} ${t('hiddenStudents')} · ${hiddenN}</button>` : ''}</div><div class="input-wrap" style="max-width:320px;flex:1"><input class="input" id="adm-q" data-in="admSearch" placeholder="${esc(t('a_search'))}" value="${esc(AD.q)}"><span class="suffix-btn">${ic('search')}</span></div></div>
      ${users.length ? `<div class="adm-table"><table class="tbl"><thead><tr><th>${t('name')}</th><th>ID</th><th>${t('status')}</th><th>${t('rv_compliance')}</th><th>${t('lastCi')}</th><th>${t('lastWo')}</th><th>${t('contact')}</th></tr></thead><tbody>
        ${users.map((u) => `<tr class="tap" data-act="go" data-to="#/admin/u/${u.id}"><td><div class="row"><div class="avatar sm">${esc(initials(u))}</div><b>${esc(fullName(u))}</b>${unreadCi(u) ? ' <span class="pill warn">' + t('ciNew') + '</span>' : ''}${newFc(u) ? ' <span class="pill warn">' + t('fcNewPill') + '</span>' : ''}</div></td><td class="small">${u.id}</td><td>${statusPill(status(u))}</td><td>${compPill(u)}</td><td class="small">${esc(fmtDate(lastCheckin(u)))}</td><td class="small">${esc(fmtDate(lastWorkout(u)))}</td><td class="small muted">${esc(contactOf(u))}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="adm-cards">${users.map((u) => `<div class="list-item tap" data-act="go" data-to="#/admin/u/${u.id}"><div class="avatar sm">${esc(initials(u))}</div><div class="grow"><b>${esc(fullName(u))}</b> <span class="tiny faint">${u.id}</span><div class="tiny muted">${t('lastCi')}: ${esc(fmtDate(lastCheckin(u)))} · ${t('lastWo')}: ${esc(fmtDate(lastWorkout(u)))}</div></div>${compPill(u)}${statusPill(status(u))}</div>`).join('')}</div>`
      : `<div class="empty"><div class="ic">${ic('users')}</div>${S.users.length ? t('nothingFound') : t('a_noUsers')}${!S.users.length && !BACKEND ? `<div style="margin-top:12px"><button class="btn" data-act="seedDemo">${t('seedDemo')}</button></div>` : ''}</div>`}</div>`;
}
A.admSort = (el) => { AD.sort = el.dataset.v; render(); };
IN.admSearch = (el) => { AD.q = el.value; const pos = el.selectionStart; render(); const i = $('#adm-q'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } };
function approveUser(u) {
  u.approved = true; u.coach_id = COACH_ID; u.approvedAt = today();
  if (BACKEND) u.reqDoneAt = new Date().toISOString(); // closes the person's request (their doc is read-only here)
  else S.requests.filter((r) => r.userId === u.id && r.status === 'pending').forEach((r) => { r.status = 'approved'; });
  pushNote(u, { kind: 'approval', tkey: 'nfApproved', route: '#/profile' });
  // drafts marked "add to new students" go into an empty program automatically
  if (!u.program.days.length) (S.templates || []).filter((x) => x.autoNew).forEach((x) => copyTplInto(u, x, 'add'));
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
  const tabs = ['review', 'profile', 'payment', 'calories', 'insights', 'program', 'menu', 'habits', 'diary', 'checkins', 'form', 'log', 'chat'];
  if (!tabs.includes(AD.utab)) AD.utab = 'review';
  const pendCi = u.checkins.filter((c) => c.status === 'pending' && c.date <= today()).length;
  const pendFc = (u.formChecks || []).filter((x) => !x.reply).length;
  const body = { review: auReview, insights: auInsights, habits: auHabits, profile: auProfile, payment: auPayment, calories: auCalories, program: auProgram, menu: auMenu, diary: auDiary, checkins: auCheckins, form: auForm, log: auLog, chat: auChat }[AD.utab](u);
  return `<div class="view">${admTop()}
    <div class="subtop" style="padding-top:4px"><button class="icon-btn" data-act="go" data-to="#/admin">${ic('back')}</button><div class="avatar sm">${esc(initials(u))}</div><div class="grow"><h2>${esc(fullName(u))}</h2><div class="small muted">${u.id} · ${esc(contactOf(u))} · coach_id: ${u.coach_id || '—'}</div></div>${statusPill(status(u))}</div>
    <div class="chips au-tabs">${tabs.map((k) => `<button class="chip${AD.utab === k ? ' on' : ''}" data-act="auTab" data-v="${k}">${t('au_' + k)}${k === 'checkins' && pendCi ? ' · ' + pendCi : ''}${k === 'form' && pendFc ? ' · ' + pendFc : ''}</button>`).join('')}</div>
    ${body}</div>`;
}
A.auTab = (el) => { AD.utab = el.dataset.v; AD.diaryN = 7; render(); if (BACKEND) beRefresh(); };
const curUser = () => getUser(parseHash().args[1]);
function kv(k, v) { return `<div class="row between" style="padding:7px 0;border-bottom:1px solid var(--line-2)"><span class="muted small">${k}</span><b class="small" style="text-align:right">${v}</b></div>`; }
function auProfile(u) {
  const p = u.profile, m = latestMeas(u), st = status(u);
  return `<div class="adm-grid two"><div>
    ${prefsView(u)}
    <div class="card"><div class="row between"><div><h3>${t('myStudent')}</h3><div class="small muted">${t('myStudentSub')}</div></div><button class="toggle${u.approved ? ' on' : ''}" data-act="toggleApprove"></button></div>
      ${u.approved && !(u.payments || []).length ? `<p class="small" style="margin:10px 0 0">${t('needPayment')}</p>` : ''}
      ${st === 'pending' && !u.approved ? `<p class="small" style="margin:10px 0 0">${t('hasRequest')}</p>` : ''}</div>
    ${u.approved && payEnd(u) ? smsCard(u) : ''}
    <div class="card">${kv(t('sex'), t(p.sex === 'm' ? 'male' : 'female'))}${kv(t('age'), ageOf(p.dob) + ' (' + esc(fmtNumDate(p.dob)) + ')')}${kv(t('heightCm'), fmtS(p.height))}${kv(t('weightKg'), fmtS(currentWeight(u)) + ' · ' + t('startW') + ' ' + fmtS(p.weight))}${kv(t('activity'), t('act' + p.activity))}${kv(t('goal'), t(p.goal === 'lose' ? 'goalLose' : p.goal === 'gain' ? 'goalGain' : 'goalKeep') + (p.pace ? ' · ' + fmtS(p.pace, 2) + ' ' + t('kgWk') : ''))}${kv(t('registered'), esc(fmtDate(u.createdAt, { year: true })))}${kv(t('consents'), (u.consents.data ? t('consentDataShort') : '—') + ' · ' + (u.consents.photos ? t('consentPhotosShort') : '—'))}</div>
    <button class="btn block ghost" data-act="impersonate" data-id="${u.id}">${ic('eyeView', 'sm')} ${t('viewAsUser')}</button>
    <button class="btn block line" style="margin-top:10px" data-act="toggleHide">${ic(u.hidden ? 'eye' : 'eyeOff', 'sm')} ${t(u.hidden ? 'unhideStudent' : 'hideStudent')}</button>
    ${pwResetCard(u)}
  </div><div>${p.healthNote ? `<div class="card hn-card"><h3 style="margin-bottom:6px">${ic('clip', 'sm')} ${t('hnStudent')}</h3><p class="health-note">${esc(p.healthNote)}</p></div>` : ''}<div class="card"><h3 style="margin-bottom:10px">${t('measurements')}</h3>${MEAS_KEYS.map((k) => kv(t('m_' + k), m[k] ? fmtS(m[k]) + ' ' + t('cm') : '—')).join('')}
    <div class="sep"></div>${(() => { const b = bodySnapshot(u, currentWeight(u), m); return kv(t('pm_bmi'), fmtS(b.bmi)) + kv(t('pm_bf'), b.bf != null ? '≈' + fmtS(b.bf, 0) + '% ±' + b.bfErr : '—') + kv(t('pm_ffm'), b.ffm ? fmtS(b.ffm) + ' ' + t('kg') : '—') + kv(t('pm_whtr'), b.whtr ? fmtS(b.whtr, 2) : '—'); })()}</div>${bodyCard(u, { admin: true })}</div></div>`;
}
/* password help: original passwords are stored only as hashes and can't be shown — the coach sets a temporary one,
   tells it to the student, and the app asks the student for a new password at the next sign-in */
function pwResetCard(u) {
  const last = u.pwReset && u.pwReset.at;
  return `<div class="card"><h3 style="margin-bottom:4px">${t('pwHelp')}</h3><p class="tiny muted" style="margin:0 0 10px">${t('pwHelpSub')}</p>
    ${kv(t('loginName'), esc(contactOf(u) || u.login || '—'))}${last ? kv(t('lastReset'), esc(fmtDate(last.slice(0, 10), { year: true }))) : ''}
    <button class="btn block ghost" style="margin-top:10px" data-act="pwReset">${ic('lock', 'sm')} ${t('pwResetBtn')}</button></div>`;
}
A.pwReset = async () => {
  const u = curUser(); if (!u || !confirm(t('pwResetConfirm', { n: fullName(u) }))) return;
  let pw;
  try {
    if (BACKEND) { if (!u.uid) throw new Error('no uid'); pw = (await beResetPw(u.uid)).password; }
    else {
      const abc = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint32Array(8); crypto.getRandomValues(b);
      pw = Array.from(b, (x) => abc[x % abc.length]).join('');
      u.salt = rid('s'); u.pw = await hashPw(u.salt, pw); u.mustChangePw = true;
    }
  } catch (e) { console.warn('pw reset', e); return toast(t('errNet'), 'err'); }
  u.pwReset = { at: new Date().toISOString() }; save(); render();
  const login = contactOf(u) || u.login || '';
  const msg = t('pwResetMsg', { login, pw });
  const wa = u.phone ? 'https://wa.me/' + u.phone.replace(/\D/g, '') + '?text=' + encodeURIComponent(msg) : null;
  openSheet(`<h2 style="margin-bottom:6px">${t('pwTempTitle')}</h2><p class="small muted" style="margin:0 0 14px">${t('pwTempSub')}</p>
    <div class="card solid" style="text-align:center"><div class="label">${esc(login)}</div><div class="big num" style="letter-spacing:.08em;margin-top:8px;user-select:all">${esc(pw)}</div></div>
    <button class="btn block" data-act="pwCopy" data-v="${esc(msg)}">${ic('copy', 'sm')} ${t('copy')}</button>
    ${wa ? `<a class="btn block ghost" style="margin-top:10px" href="${esc(wa)}" target="_blank" rel="noopener" data-allow-default="1">${ic('phone', 'sm')} WhatsApp</a>` : ''}`);
};
A.pwCopy = async (el) => { try { await navigator.clipboard.writeText(el.dataset.v); toast(t('copied')); } catch (e) { toast(t('copyFail'), 'err'); } };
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
    <div>${end ? `<div class="card"><h3 style="margin-bottom:4px">${t('editDays')}</h3><p class="tiny muted" style="margin:0 0 12px">${t('editDaysSub')}</p>
        <div class="row" style="gap:8px;flex-wrap:wrap">${[-10, -5, -1, 1, 5, 10].map((v) => `<button class="btn sm ${v < 0 ? 'line' : 'ghost'}" data-act="adjDays" data-v="${v}">${v > 0 ? '+' : '−'}${Math.abs(v)}</button>`).join('')}</div>
        <div class="row" style="gap:8px;margin-top:12px;align-items:flex-end"><label class="field grow" style="margin:0"><span>${t('daysLeftSet')}</span><input class="input" id="days-left" inputmode="numeric" value="${left == null ? '' : left}"></label><button class="btn sm" data-act="setDaysLeft">${t('apply')}</button></div>
        ${u.daysAdj ? `<div class="row between" style="margin-top:10px"><span class="small muted">${t('daysAdjNow', { n: (u.daysAdj > 0 ? '+' : '−') + Math.abs(u.daysAdj) })}</span><button class="link small" data-act="resetDays">${t('reset')}</button></div>` : ''}</div>` : ''}
      <div class="card">${kv(t('status'), statusPill(st))}${kv(t('paidUntil'), end ? esc(fmtDate(end, { year: true })) : '—')}${kv(t('daysLeft'), left == null ? '—' : left >= 0 ? left : t('overdueBy', { n: -left }))}${kv(t('graceUntil'), end ? esc(fmtDate(addDays(end, 3))) : '—')}${kv(t('studentSince'), esc(fmtDate(studentStart(u))))}</div>
      ${smsCard(u)}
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
A.adjDays = (el) => { const u = curUser(); u.daysAdj = (Number(u.daysAdj) || 0) + Number(el.dataset.v); if (!u.daysAdj) delete u.daysAdj; save(); toast(t('paidUntilNow', { d: fmtDate(payEnd(u)) })); render(); };
A.setDaysLeft = () => {
  const u = curUser(), want = num($('#days-left').value), base = payEndBase(u); if (want == null || !base) return toast(t('errAmount'), 'err');
  u.daysAdj = Math.round(want) - diffDays(base, today()); if (!u.daysAdj) delete u.daysAdj; save(); toast(t('paidUntilNow', { d: fmtDate(payEnd(u)) })); render();
};
A.resetDays = () => { const u = curUser(); delete u.daysAdj; save(); render(); };
A.delPay = (el) => { const u = curUser(); if (!confirm(t('confirmDelete'))) return; u.payments = u.payments.filter((p) => p.id !== el.dataset.id); save(); render(); };
function auCalories(u) {
  const tg = targets(u); const f = tg.formula || tg; const o = u.override;
  const fld = (k, label, step, unit) => `<div class="row between" style="margin-bottom:10px"><span class="grow">${label}</span><div class="stepper"><button class="icon-btn sm" data-act="ovStep" data-k="${k}" data-v="-${step}">${ic('minus', 'sm')}</button><input class="input num" inputmode="numeric" data-ch="ovInput" data-k="${k}" value="${o ? o[k] : f[k]}"${o ? '' : ' disabled'}><button class="icon-btn sm" data-act="ovStep" data-k="${k}" data-v="${step}">${ic('plus', 'sm')}</button><span class="small muted" style="width:34px">${unit}</span></div></div>`;
  return `<div class="adm-grid two"><div class="card"><h3 style="margin-bottom:10px">${t('formula')}</h3>
      ${kv('BMR (Mifflin-St Jeor)', fmtNum(f.bmr) + ' ' + t('kcal'))}${kv('TDEE', fmtNum(f.tdee) + ' ' + t('kcal'))}${kv(t('goal'), t(u.profile.goal === 'lose' ? 'goalLose' : u.profile.goal === 'gain' ? 'goalGain' : 'goalKeep'))}${kv(t('calories'), fmtNum(f.kcal) + ' ' + t('kcal'))}${kv(t('protein'), fmtNum(f.p) + ' ' + t('g'))}${kv(t('fat'), fmtNum(f.f) + ' ' + t('g'))}${kv(t('carbs'), fmtNum(f.c) + ' ' + t('g'))}
      <p class="tiny muted" style="margin:10px 0 0">${t('formulaNote')}</p></div>
    ${actCard(u, true)}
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
  // grouped by equipment; cardio gets its own group
  const groups = EQ_ORDER.map((q) => [t('eq_' + q), EXERCISES.filter((e) => e.cat !== 'cardio' && (e.eq || 'none') === q)]).concat([[t('cat_cardio'), EXERCISES.filter((e) => e.cat === 'cardio')]]);
  return groups.filter((g) => g[1].length).map((g) => `<optgroup label="${esc(g[0])}">${g[1].slice().sort((a, b) => exName(a).localeCompare(exName(b))).map((e) => `<option value="${e.id}"${e.id === sel ? ' selected' : ''}>${esc(exName(e))}</option>`).join('')}</optgroup>`).join('');
}
function auProgram(u) {
  AD.progCtx = 'user';
  const p = u.program, vc = u.volCfg || {}, own = u.profile.exp;
  const volCard = `<div class="card"><h3>${t('vo_admT')}</h3><p class="tiny muted" style="margin:2px 0 10px">${t('vo_admSub')}</p>
    <div class="label" style="margin-bottom:6px">${t('exp_label')}${own != null ? ' · ' + t('vo_admOwn', { v: t(EXP_K[own]) }) : ' · ' + t('vo_admNone')}</div>${expSeg(expRaw(u), 'admExp')}
    ${admVolTable(u)}</div>
    ${volSummary(prog(u), u)}`;
  return volCard + `<div class="card row between" style="flex-wrap:wrap;gap:10px"><div><h3>${t('fromTemplate')}</h3><div class="small muted">${t('fromTemplateSub')}</div></div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sm" data-act="tplPickFor">${ic('copy', 'sm')} ${t('useTemplate')}</button>${p.days.length ? `<button class="btn sm ghost" data-act="progToTpl">${ic('plus', 'sm')} ${t('progToTpl')}</button>` : ''}</div></div>
    <div class="card"><h3 style="margin-bottom:10px">${t('weekSchedule')}</h3><div class="grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px">${tArr('weekdays').map((w, i) => `<label class="field" style="margin:0"><span>${esc(w)}</span><select class="input" data-ch="schedSet" data-i="${i}"><option value="-1">${t('restDay')}</option>${p.days.map((d, j) => `<option value="${j}"${p.schedule[i] === j ? ' selected' : ''}>${esc(dayTitle(d, j))}</option>`).join('')}</select></label>`).join('')}</div></div>
${daysEditor(p)}
    <p class="tiny muted" style="margin-top:12px">${t('progRule')}</p>`;
}
A.admExp = (el) => { const u = curUser(); u.volCfg = Object.assign({}, u.volCfg, { exp: Number(el.dataset.v) }); save(); render(); };
/* per-group weekly range for this student: empty = the level's recommendation */
function admVolTable(u) {
  const c = (u.volCfg && u.volCfg.g) || {};
  return `<table class="vo-tab vo-adm" style="margin-top:12px"><thead><tr><th>${t('vo_grp')}</th><th>${t('vo_admRec')}</th><th>${t('vo_admMin')}</th><th>${t('vo_admMax')}</th></tr></thead><tbody>${VOL_GROUPS.map((g) => { const d = volDef(g.id, expOf(u)), o = c[g.id] || {}; return `<tr${o.min || o.max ? ' class="on"' : ''}><td>${esc(vgName(g.id))}</td><td class="num muted">${d.min}–${d.max}</td><td><input class="input sm" inputmode="numeric" data-ch="admVol" data-g="${g.id}" data-k="min" value="${o.min || ''}" placeholder="${d.min}"></td><td><input class="input sm" inputmode="numeric" data-ch="admVol" data-g="${g.id}" data-k="max" value="${o.max || ''}" placeholder="${d.max}"></td></tr>`; }).join('')}</tbody></table><p class="tiny muted" style="margin:6px 0 0">${t('vo_admEmpty')}</p>`;
}
IN.admVol = (el) => {
  const u = curUser(), g = el.dataset.g, v = Math.round(num(el.value) || 0), cfg = Object.assign({}, u.volCfg), gg = Object.assign({}, cfg.g), o = Object.assign({}, gg[g]);
  if (v > 0) o[el.dataset.k] = v; else delete o[el.dataset.k];
  if (o.min || o.max) { const d = volDef(g, expOf(u)); o.min = o.min || d.min; o.max = Math.max(o.max || d.max, o.min); gg[g] = o; } else delete gg[g];
  delete cfg.min; delete cfg.max; cfg.g = gg; if (!Object.keys(gg).length) delete cfg.g; u.volCfg = cfg; save(); render();
};
/* days + exercises editor, shared by a student's program and the coach's templates */
function daysEditor(p) {
  return `    ${p.days.map((d, i) => `<div class="card"><div class="row" style="margin-bottom:12px"><h3 style="white-space:nowrap">${t('dayN', { n: ordinal(i + 1) })}</h3><input class="input grow" data-ch="dayName" data-d="${i}" value="${esc(d.name || '')}" placeholder="${esc(t('dayNamePh'))}"><button class="icon-btn sm" data-act="dupDay" data-d="${i}" aria-label="${esc(t('duplicate'))}">${ic('copy', 'sm')}</button><button class="icon-btn sm" data-act="delDay" data-d="${i}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>
      <div class="prog-ex prog-headrow"><span class="prog-head">${t('exercise')}</span><span class="prog-head">${t('sets')}</span><span class="prog-head">${t('repMin')}</span><span class="prog-head">${t('repMax')}</span><span class="prog-head">${t('region')}</span><span class="prog-head">${t('step')}</span><span></span></div>
      <div data-sort="prog" data-d="${i}">${d.items.map((it, j) => `<div class="srt-it adm-it" data-k="${j}">${srtH()}<div class="grow" style="min-width:0"><div class="prog-ex"><button class="input exsel food-pick" data-act="exPick" data-d="${i}" data-j="${j}" title="${esc(t('searchEx'))}"><span>${esc(exName(ex(it.exId)))}</span>${ic('search', 'sm')}</button>
        <input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="sets" value="${it.sets}" aria-label="${esc(t('sets'))}">
        <input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="repMin" value="${it.repMin}" aria-label="${esc(t('repMin'))}">
        <input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="repMax" value="${it.repMax}" aria-label="${esc(t('repMax'))}">
        <select class="input" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="region">${['upper', 'lower', 'core'].map((r) => `<option value="${r}"${it.region === r ? ' selected' : ''}>${t('reg_' + r)}</option>`).join('')}</select>
        <input class="input" inputmode="decimal" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="step" value="${inNum(it.step)}" aria-label="${esc(t('step'))}">
        <button class="icon-btn sm" data-act="delIt" data-d="${i}" data-j="${j}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>
        <div class="prog-ex2"><label>${t('pl_rir')}<select class="input" data-ch="itSet2" data-d="${i}" data-j="${j}" data-k="rir"><option value="">—</option>${[0, 1, 2, 3, 4].map((r) => `<option value="${r}"${it.rir === r ? ' selected' : ''}>${r}</option>`).join('')}</select></label><label>${t('pl_load')}<input class="input" inputmode="decimal" data-ch="itSet2" data-d="${i}" data-j="${j}" data-k="load" value="${inNum(it.load)}" placeholder="${esc(t('kg'))}"></label>${d.items.length > 1 ? ssSelect(i, j, it) : ''}</div></div></div>`).join('')}</div>
      <button class="btn sm ghost" data-act="exPick" data-d="${i}" data-j="-1">${ic('search', 'sm')} ${t('addExercise')}</button></div>`).join('')}
    <button class="btn" data-act="addDay">${ic('plus', 'sm')} ${t('addDay')}</button>`;
}
/* progOf(): the program being edited — the open student's, or the open template */
const curTpl = () => (S.templates || []).find((x) => x.id === AD.tplId) || null;
const progOf = () => (AD.progCtx === 'tpl' ? curTpl() : AD.progCtx === 'self' ? ownProg(me()) : curUser().program);
IN.schedSet = (el) => { progOf().schedule[Number(el.dataset.i)] = Number(el.value); save(); toast(t('saved')); };
IN.dayName = (el) => { progOf().days[Number(el.dataset.d)].name = el.value; save(); };
IN.itSet = (el) => {
  const it = progOf().days[Number(el.dataset.d)].items[Number(el.dataset.j)], k = el.dataset.k;
  if (k === 'exId' || k === 'region') {
    it[k] = el.value;
    if (k === 'exId') { const e = ex(el.value); it.region = e.region; it.step = e.step; if (e.cat === 'strength') { const r = defaultRange(e.id); it.repMin = r[0]; it.repMax = r[1]; } }
    save(); render(); return;
  }
  it[k] = num(el.value) || 0; save();
};
IN.itSet2 = (el) => { const it = progOf().days[Number(el.dataset.d)].items[Number(el.dataset.j)], k = el.dataset.k, v = num(el.value); if (v == null || (k === 'load' && v <= 0)) delete it[k]; else it[k] = v; save(); toast(t('saved')); };
A.addDay = () => { const p = progOf(); p.days.push({ name: '', items: [] }); save(); render(); };
A.delDay = (el) => { if (!confirm(t('confirmDelete'))) return; const p = progOf(), i = Number(el.dataset.d); p.days.splice(i, 1); if (p.schedule) p.schedule = p.schedule.map((x) => (x === i ? -1 : x > i ? x - 1 : x)); save(); render(); };
/* exercise picker (shared header from atlas.js: by type or by muscle) — add a new item or replace one */
A.exPick = (el) => {
  const P = AD.xp = { d: Number(el.dataset.d), j: Number(el.dataset.j) };
  const cur = P.j >= 0 && progOf() && progOf().days[P.d] && progOf().days[P.d].items[P.j];
  const head = pkInit('xp', (e, p) => `<div class="list-item tap" data-act="exPicked" data-id="${e.id}">${exImg(e)}<div class="grow"><div style="font-weight:650">${esc(exName(e))}</div><div class="tiny muted">${t('eq_' + (e.eq || 'none'))} · ${t('cat_' + e.cat)}</div></div>${pkPct(p)}${ic(P.j < 0 ? 'plus' : 'check', 'sm')}</div>`, cur ? () => swapRecoHtml(cur.exId, 'exPicked') : null);
  openSheet(`<h2 style="margin-bottom:12px">${t(P.j < 0 ? 'addExercise' : 'changeExercise')}</h2>${head}`, { wide: true });
};
A.exPicked = (el) => {
  const P = AD.xp, e = ex(el.dataset.id), day = progOf() && progOf().days[P.d]; if (!e || !day) return;
  const r = e.cat === 'strength' ? defaultRange(e.id) : null;
  let rc = null;
  if (P.j < 0) {
    const u = AD.progCtx === 'tpl' ? null : AD.progCtx === 'self' ? me() : curUser(), self = AD.progCtx === 'self';
    const cl = self && isStudent(u) ? (u.program || EMPTY_PROG).days.length : 0;
    rc = recSets(u, self ? prog(u) : progOf(), cl + P.d, e.id);
  }
  if (P.j < 0) day.items.push({ exId: e.id, sets: e.cat === 'cardio' ? 1 : rc ? rc.n : 3, repMin: r ? r[0] : (e.cat === 'cardio' ? 20 : e.cat === 'time' ? 30 : 8), repMax: r ? r[1] : (e.cat === 'cardio' ? 30 : e.cat === 'time' ? 60 : 12), region: e.region, step: e.step });
  else { const it = day.items[P.j]; it.exId = e.id; it.region = e.region; it.step = e.step; if (r) { it.repMin = r[0]; it.repMax = r[1]; } }
  save(); closeSheet(); recToast(e, rc); render();
};
/* reorder one day's exercises; a student's swaps of the coach's items are kept on the same exercise */
SORT.prog = (list, order) => {
  const d = Number(list.dataset.d), day = progOf() && progOf().days[d]; if (!day) return;
  day.items = order.map((k) => day.items[k]).filter(Boolean);
  const u = AD.progCtx === 'tpl' || AD.progCtx === 'self' ? null : curUser(), sw = u && u.daySwaps && u.daySwaps[d];
  if (sw) { const n = {}; Object.keys(sw).forEach((k) => { const to = order.indexOf(Number(k)); if (to >= 0) n[to] = sw[k]; }); u.daySwaps[d] = n; }
  save(); render();
};
A.addIt = (el) => { progOf().days[Number(el.dataset.d)].items.push({ exId: 'squat', sets: 3, repMin: 8, repMax: 10, region: 'lower', step: 2.5 }); save(); render(); };
A.delIt = (el) => { progOf().days[Number(el.dataset.d)].items.splice(Number(el.dataset.j), 1); save(); render(); };
A.dupDay = (el) => { const p = progOf(), i = Number(el.dataset.d); p.days.splice(i + 1, 0, JSON.parse(JSON.stringify(p.days[i]))); save(); render(); };

/* ---------- workout templates (coach library) ---------- */
function admTemplates() {
  AD.progCtx = 'tpl';
  const list = S.templates || [];
  const tp = curTpl();
  if (tp) {
    return `<div class="row" style="gap:10px;margin-bottom:12px;flex-wrap:wrap"><button class="icon-btn" data-act="tplClose" aria-label="${esc(t('back'))}">${ic('back')}</button><input class="input grow" data-ch="tplName" value="${esc(tp.name)}" placeholder="${esc(t('tplNamePh'))}" style="font-weight:700;font-size:17px;flex:1 1 200px;min-width:0"><button class="btn sm ghost" data-act="tplDup">${ic('copy', 'sm')} ${t('duplicate')}</button><button class="icon-btn sm" data-act="tplDel" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>
      <p class="small muted" style="margin:-2px 0 12px">${t('tplEditNote')}</p>
      <div class="card row between" style="flex-wrap:wrap;gap:12px"><div class="consent" data-act="tplAuto" style="margin:0"><span class="check${tp.autoNew ? ' on' : ''}">${ic('check', 'sm')}</span><span><b>${t('tplAutoNew')}</b><br><span class="tiny muted">${t('tplAutoNewSub')}</span></span></div><button class="btn sm" data-act="tplToStudents">${ic('users', 'sm')} ${t('tplToStudents')}</button></div>
      ${daysEditor(tp)}${volSummary(tp, null)}`;
  }
  return `<div class="card"><div class="row between wrap" style="gap:10px;margin-bottom:6px"><div><h3>${t('a_templates')} · ${list.length}</h3><div class="small muted">${t('tplSub')}</div></div><button class="btn sm" data-act="tplNew">${ic('plus', 'sm')} ${t('tplNew')}</button></div>
    ${list.length ? list.map((x) => `<div class="list-item tap" data-act="tplOpen" data-id="${x.id}"><div class="ic-sq">${ic('clip', 'sm')}</div><div class="grow"><b>${esc(x.name || t('tplUntitled'))}</b>${x.autoNew ? ' <span class="pill good">' + t('tplAutoPill') + '</span>' : ''}<div class="tiny muted">${x.days.length} ${plural(x.days.length, 'dayPl')} · ${x.days.map((d, i) => esc(dayTitle(d, i))).join(', ')}</div></div>${ic('chev')}</div>`).join('')
      : `<div class="empty"><div class="ic">${ic('clip')}</div>${t('tplEmpty')}</div>`}
    ${missingDefaults().length ? `<div class="sep"></div><div class="row between" style="flex-wrap:wrap;gap:10px"><div class="small muted" style="max-width:520px">${t('tplDefaultsSub', { n: missingDefaults().length })}</div><button class="btn sm ghost" data-act="tplSeed">${ic('plus', 'sm')} ${t('tplDefaults')}</button></div>` : ''}</div>`;
}
/* starter drafts from data/templates.js (only those not in the library yet, matched by name) */
function missingDefaults() { const have = new Set((S.templates || []).map((x) => (x.name || '').trim().toLowerCase())); return (window.DEFAULT_TEMPLATES || []).filter((d) => !have.has(d.name.toLowerCase())); }
function fillItem(it) { const e = ex(it.exId) || {}; return Object.assign({ region: e.region || 'upper', step: e.step != null ? e.step : 2.5 }, it); }
A.tplSeed = () => {
  const add = missingDefaults(); S.templates = S.templates || [];
  add.forEach((d) => S.templates.push({ id: BACKEND ? uuid4() : rid('t'), name: d.name, days: JSON.parse(JSON.stringify(d.days)).map((dd) => ({ name: dd.name, items: dd.items.map(fillItem) })) }));
  save(); toast(t('tplSeeded', { n: add.length })); render();
};
A.tplAuto = () => { const tp = curTpl(); if (!tp) return; tp.autoNew = !tp.autoNew; save(); render(); };
/* copy the open draft to several students at once */
A.tplToStudents = () => {
  const tp = curTpl(); if (!tp) return;
  const list = S.users.filter((u) => !u.hidden || AD.showHidden).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  AD.tplSel = {};
  openSheet(`<h2 style="margin-bottom:4px">${t('tplToStudents')}</h2><p class="small muted" style="margin:0 0 12px">${esc(tp.name || t('tplUntitled'))} · ${t('tplCopyNote')}</p>
    ${list.length ? list.map((u) => `<div class="consent" data-act="tplSelStu" data-id="${u.id}"><span class="check">${ic('check', 'sm')}</span><span><b>${esc(fullName(u))}</b> <span class="tiny faint">${u.id}</span> ${statusPill(status(u))}<br><span class="tiny muted">${u.program.days.length} ${plural(u.program.days.length, 'dayPl')}</span></span></div>`).join('') : `<div class="empty small">${t('a_noUsers')}</div>`}
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn grow ghost" data-act="tplApplyMany" data-mode="add">${t('tplAdd')}</button><button class="btn grow" data-act="tplApplyMany" data-mode="replace">${t('tplReplace')}</button></div>`, { wide: true });
};
A.tplSelStu = (el) => { const id = el.dataset.id; AD.tplSel[id] = !AD.tplSel[id]; el.querySelector('.check').classList.toggle('on', AD.tplSel[id]); };
function copyTplInto(u, tp, mode) {
  const days = JSON.parse(JSON.stringify(tp.days || [])).map((d) => ({ name: d.name, items: (d.items || []).map(fillItem) }));
  const p = u.program;
  if (mode === 'replace') { p.days = days; p.schedule = p.schedule.map((x) => (x >= 0 && x < days.length ? x : -1)); } else p.days = p.days.concat(days);
}
A.tplApplyMany = (el) => {
  const tp = curTpl(), ids = Object.keys(AD.tplSel || {}).filter((k) => AD.tplSel[k]); if (!tp) return;
  if (!ids.length) return toast(t('errPickUser'), 'err');
  if (el.dataset.mode === 'replace' && !confirm(t('tplReplaceConfirm'))) return;
  ids.forEach((id) => { const u = getUser(id); if (u) copyTplInto(u, tp, el.dataset.mode); });
  save(); closeSheet(); toast(t('tplAppliedMany', { n: ids.length })); render();
};
A.tplNew = () => { S.templates = S.templates || []; const tp = { id: BACKEND ? uuid4() : rid('t'), name: '', days: [{ name: '', items: [] }] }; S.templates.push(tp); AD.tplId = tp.id; save(); render(); setTimeout(() => { const i = $('[data-ch="tplName"]'); if (i) i.focus(); }, 30); };
A.tplNewHome = () => { AD.tab = 'templates'; go('#/admin'); A.tplNew(); };
A.tplOpen = (el) => { AD.tplId = el.dataset.id; render(); window.scrollTo(0, 0); };
A.tplClose = () => { AD.tplId = null; render(); };
IN.tplName = (el) => { const tp = curTpl(); if (tp) { tp.name = el.value; save(); } };
A.tplDup = () => { const tp = curTpl(); if (!tp) return; const c = JSON.parse(JSON.stringify(tp)); c.id = BACKEND ? uuid4() : rid('t'); c.name = (tp.name || t('tplUntitled')) + ' (2)'; S.templates.push(c); AD.tplId = c.id; save(); toast(t('saved')); render(); };
A.tplDel = () => { if (!confirm(t('confirmDelete'))) return; S.templates = (S.templates || []).filter((x) => x.id !== AD.tplId); AD.tplId = null; save(); render(); };
/* student → program: copy a template's days (independent copy: editing it later never touches the template) */
A.tplPickFor = () => {
  const list = S.templates || [];
  openSheet(`<h2 style="margin-bottom:4px">${t('useTemplate')}</h2><p class="small muted" style="margin:0 0 12px">${t('tplCopyNote')}</p>
    ${list.length ? list.map((x) => `<div class="list-item"><div class="grow"><b>${esc(x.name || t('tplUntitled'))}</b><div class="tiny muted">${x.days.length} ${plural(x.days.length, 'dayPl')} · ${x.days.map((d, i) => esc(dayTitle(d, i))).join(', ')}</div></div><button class="btn sm ghost" data-act="tplApply" data-id="${x.id}" data-mode="add">${t('tplAdd')}</button><button class="btn sm" data-act="tplApply" data-id="${x.id}" data-mode="replace">${t('tplReplace')}</button></div>`).join('')
      : `<div class="empty small">${t('tplEmpty')}</div><button class="btn block ghost" data-act="tplGoLib">${t('tplGoLib')}</button>`}`);
};
A.tplApply = (el) => {
  const u = curUser(), tp = (S.templates || []).find((x) => x.id === el.dataset.id); if (!u || !tp) return;
  const days = JSON.parse(JSON.stringify(tp.days || []));
  const p = u.program;
  if (el.dataset.mode === 'replace') {
    if (p.days.length && !confirm(t('tplReplaceConfirm'))) return;
    p.days = days; p.schedule = p.schedule.map((x) => (x >= 0 && x < days.length ? x : -1));
  } else p.days = p.days.concat(days);
  save(); closeSheet(); toast(t('tplApplied', { n: tp.name || t('tplUntitled') })); render();
};
A.tplGoLib = () => { closeSheet(); AD.tab = 'templates'; AD.tplId = null; go('#/admin'); render(); };

/* menu builder */
function foodOptions(sel) {
  return FOOD_CATS.map((c) => `<optgroup label="${esc(t('fc_' + c))}">${FOODS.filter((f) => f.cat === c && !f.hidden).sort((a, b) => foodName(a).localeCompare(foodName(b))).map((f) => `<option value="${f.id}"${f.id === sel ? ' selected' : ''}>${esc(foodName(f))}${f.recipe ? ' (' + t('approx') + ')' : ''}</option>`).join('')}</optgroup>`).join('');
}
function auMenu(u) {
  const d = AD.menuDay; const m = u.menu[d] || {}; const tg = targets(u);
  let tot = ZERO_N(); MEALS.forEach((k) => (m[k] || []).forEach((it) => { tot = addN(tot, nutr(it.fid, it.g)); }));
  return `${prefsView(u)}<div class="chips" style="margin-bottom:14px">${tArr('wdShort').map((w, i) => `<button class="chip${d === i ? ' on' : ''}" data-act="menuDay" data-v="${i}">${esc(w)}${(u.menu[i] && MEALS.some((k) => (u.menu[i][k] || []).length)) ? ' ·' : ''}</button>`).join('')}</div>
    <div class="card row wrap between"><div><div class="label">${esc(tArr('weekdays')[d])}</div><div class="big num" style="font-size:26px;margin-top:4px">${fmtNum(tot.kcal)} <small>/ ${fmtNum(tg.kcal)} ${t('kcal')}</small></div><div class="small muted num">${t('pShort')} ${fmtNum(tot.p)}/${fmtNum(tg.p)} · ${t('fShort')} ${fmtNum(tot.f)}/${fmtNum(tg.f)} · ${t('cShort')} ${fmtNum(tot.c)}/${fmtNum(tg.c)} ${t('g')}</div></div>
      <div class="row wrap"><span class="small muted">${t('copyDayTo')}</span><select class="input" id="copy-to" style="width:auto;min-height:38px;padding:6px 10px"><option value="all">${t('allDays')}</option>${tArr('weekdays').map((w, i) => i === d ? '' : `<option value="${i}">${esc(w)}</option>`).join('')}</select><button class="btn sm" data-act="copyDay">${ic('copy', 'sm')} ${t('copy')}</button></div></div>
    <div class="adm-grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">${MEALS.map((k) => `<div class="card" style="margin:0"><div class="row between" style="margin-bottom:10px"><h3>${t('meal_' + k)}</h3><span class="small muted num">${fmtNum(sum((m[k] || []).map((it) => nutr(it.fid, it.g).kcal)))} ${t('kcal')}</span></div>
      ${(m[k] || []).map((it, j) => `<div class="menu-it"><button class="input food-pick" data-act="mnPick" data-m="${k}" data-j="${j}" title="${esc(t('searchFood'))}"><span>${esc(food(it.fid) ? foodName(food(it.fid)) : it.fid)}</span>${ic('search', 'sm')}</button>${menuAmtCtl(k, j, it)}<span class="small muted num">${fmtNum(nutr(it.fid, it.g).kcal)}</span><button class="icon-btn sm" data-act="mnDel" data-m="${k}" data-j="${j}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`).join('')}
      <div class="fp-inline"><div class="input-wrap"><input class="input" id="mns-${k}" data-in="mnSearch" data-m="${k}" placeholder="${esc(t('searchAddFood'))}" autocomplete="off"><span class="suffix-btn">${ic('search')}</span></div><div class="fp-drop" id="drop-${k}"></div></div>
      <button class="btn sm ghost" data-act="mnAdd" data-m="${k}">${ic('search', 'sm')} ${t('browseFoods')}</button></div>`).join('')}</div>`;
}
const menuOf = () => { const u = curUser(); u.menu[AD.menuDay] = u.menu[AD.menuDay] || { b: [], l: [], d: [], s: [] }; return u.menu[AD.menuDay]; };
A.menuDay = (el) => { AD.menuDay = Number(el.dataset.v); render(); };
/* amount in grams or in the food's portion (1 egg, 1 slice…); it.g always holds grams, it.unit/it.n remember the choice */
function menuAmtCtl(k, j, it) {
  const f = food(it.fid), por = f && f.portion, isP = por && it.unit === 'portion';
  const val = isP ? (it.n != null ? it.n : Math.round(it.g / por.g * 2) / 2) : it.g;
  return `<div class="amt-ctl"><input class="input" inputmode="decimal" data-ch="mnSet" data-m="${k}" data-j="${j}" data-k="amt" value="${esc(inNum(val))}" aria-label="${esc(t('amount'))}">${por ? `<select class="input" data-ch="mnSet" data-m="${k}" data-j="${j}" data-k="unit"><option value="g"${isP ? '' : ' selected'}>${t('g')}</option><option value="portion"${isP ? ' selected' : ''}>${esc(por.n[lang()])} (${por.g} ${t('g')})</option></select>` : `<span class="small muted">${t('g')}</span>`}</div>`;
}
IN.mnSet = (el) => {
  const it = menuOf()[el.dataset.m][Number(el.dataset.j)], f = food(it.fid), por = f && f.portion, k = el.dataset.k;
  if (k === 'unit') {
    if (el.value === 'portion' && por) { it.unit = 'portion'; it.n = Math.max(0.5, Math.round(it.g / por.g * 2) / 2); it.g = Math.round(it.n * por.g); }
    else { delete it.unit; delete it.n; }
  } else if (k === 'amt') {
    const v = Math.max(0, num(el.value) || 0);
    if (it.unit === 'portion' && por) { it.n = v; it.g = Math.round(v * por.g); } else it.g = Math.round(v);
  } else it[k] = el.value;
  save(); render();
};
A.mnAdd = (el) => openFoodPicker(el.dataset.m, -1);
/* inline search under each meal: type → matching foods drop down → tap adds with a typical portion */
IN.mnSearch = (el) => {
  const k = el.dataset.m, drop = $('#drop-' + k), q = el.value.trim(); if (!drop) return;
  if (!q) { drop.innerHTML = ''; return; }
  const list = searchFoods(q).slice(0, 8);
  drop.innerHTML = list.length ? list.map((f) => `<button type="button" class="fp-opt" data-act="mnQuick" data-m="${k}" data-id="${f.id}"><span class="grow">${esc(foodName(f))}${f.brand ? ' <span class="pill">' + t('brandPill') + '</span>' : ''}</span><span class="tiny muted num">${fmtNum(f.kcal)} ${t('kcal')} · ${t('pShort')} ${fmtS(f.p)}</span></button>`).join('') : `<div class="tiny muted" style="padding:8px 10px">${t('nothingFound')}</div>`;
};
A.mnQuick = (el) => { const f = food(el.dataset.id), m = menuOf(); if (!f) return; (m[el.dataset.m] = m[el.dataset.m] || []).push({ fid: f.id, g: f.portion ? f.portion.g : 100 }); save(); render(); setTimeout(() => { const i = $('[data-in="mnSearch"][data-m="' + el.dataset.m + '"]'); if (i) i.focus(); }, 30); };
A.mnPick = (el) => openFoodPicker(el.dataset.m, Number(el.dataset.j));
/* coach food search: type a name (az/ru/en or brand), filter by category, tap to add or replace */
function fpListHtml() {
  const P = AD.fp; let list = searchFoods(P.q); if (P.cat !== 'all') list = list.filter((f) => f.cat === P.cat);
  if (!list.length) return `<div class="empty small">${t('nothingFound')}</div>`;
  return list.slice(0, 80).map((f) => `<div class="list-item tap" data-act="fpPick" data-id="${f.id}"><div class="grow"><div style="font-weight:650">${esc(foodName(f))}${f.brand ? ' <span class="pill">' + t('brandPill') + '</span>' : ''}${f.recipe ? ' <span class="pill">' + t('approx') + '</span>' : ''}</div><div class="tiny muted num">${fmtNum(f.kcal)} ${t('kcal')} · ${t('pShort')} ${fmtS(f.p)} · ${t('fShort')} ${fmtS(f.f)} · ${t('cShort')} ${fmtS(f.c)} / 100 ${t('g')}${f.portion ? ' · ' + esc(f.portion.n[lang()]) + ' = ' + f.portion.g + ' ' + t('g') : ''}</div></div>${ic('plus', 'sm')}</div>`).join('') + (list.length > 80 ? `<p class="tiny muted">${t('refineSearch', { n: list.length })}</p>` : '');
}
function openFoodPicker(meal, j) {
  AD.fp = { meal, j, q: '', cat: 'all' };
  openSheet(`<div class="row between" style="margin-bottom:12px"><h2>${t(j < 0 ? 'addFoodItem' : 'changeFood')}</h2><span class="pill">${t('meal_' + meal)}</span></div>
    <div class="input-wrap" style="margin-bottom:10px"><input class="input" id="fp-q" data-in="fpSearch" placeholder="${esc(t('searchFood'))}" autocomplete="off"><span class="suffix-btn">${ic('search')}</span></div>
    <div class="chips scroll" id="fp-cats" style="margin:0 -18px 6px;padding:0 18px 2px">${['all'].concat(FOOD_CATS).map((c) => `<button class="chip${c === 'all' ? ' on' : ''}" data-act="fpCat" data-v="${c}">${t(c === 'all' ? 'all' : 'fc_' + c)}</button>`).join('')}</div>
    <div id="fp-list">${fpListHtml()}</div>`, { wide: true });
  setTimeout(() => { const i = $('#fp-q'); if (i) i.focus(); }, 60);
}
IN.fpSearch = (el) => { AD.fp.q = el.value; $('#fp-list').innerHTML = fpListHtml(); };
A.fpCat = (el) => { AD.fp.cat = el.dataset.v; $$('#fp-cats .chip').forEach((c) => c.classList.toggle('on', c === el)); $('#fp-list').innerHTML = fpListHtml(); };
A.fpPick = (el) => {
  const f = food(el.dataset.id), P = AD.fp, m = menuOf(); if (!f || !P) return;
  m[P.meal] = m[P.meal] || [];
  if (P.j < 0) m[P.meal].push({ fid: f.id, g: f.portion ? f.portion.g : 100 }); else m[P.meal][P.j].fid = f.id;
  save(); closeSheet(); render();
};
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
        ${MEAS_KEYS.map(mrow).join('')}</tbody></table>
        <div class="small muted" style="margin-top:8px">${CI_BIO.filter((k) => c[k]).map((k) => t('sc_' + k) + ': ' + c[k]).join(' · ') || '—'}</div>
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
/* form-check videos sent by the student */
function auForm(u) {
  const list = (u.formChecks || []).slice().sort((a, b) => (a.at < b.at ? 1 : -1));
  if (!list.length) return `<div class="card"><div class="empty">${t('fcEmpty')}</div></div>`;
  return `<div class="adm-grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr))">${list.map((x) => fcItemHtml(x, true)).join('')}</div>`;
}
A.fcReply = (el) => {
  const u = curUser(), x = (u.formChecks || []).find((y) => y.id === el.dataset.id); if (!x) return;
  const v = ($('#fcr-' + x.id).value || '').trim(); if (!v) return toast(t('errFill'), 'err');
  x.reply = v; x.replyAt = today();
  pushNote(u, { kind: 'checkin', tkey: 'nfFcReply', route: '#/checkin' }, v); save(); toast(t('replySent')); render();
};
A.ciReply = (el) => {
  const u = curUser(), c = u.checkins.find((x) => x.id === el.dataset.id); const v = $('#rep-' + c.id).value.trim();
  if (!v) return toast(t('errFill'), 'err');
  c.reply = v; c.status = 'reviewed'; c.replyAt = today();
  pushNote(u, { kind: 'checkin', tkey: 'nfCiReply', route: '#/checkin' }, v); save(); toast(t('replySent')); render();
};
/* workout log as comparison tables: one table per program day, rows = exercises, columns = the dates that day was done
   (newest first), so the same workout can be compared session by session. Exercises outside the plan get their own table. */
function wtGroups(u) {
  const p = prog(u), ws = (u.workouts || []).filter((w) => w.date <= today());
  const groups = [];
  p.days.forEach((day, i) => {
    const list = ws.filter((w) => w.dayIdx === i); if (!list.length) return;
    const ids = day.items.map((it) => it.exId); list.forEach((w) => { if (!ids.includes(w.exId)) ids.push(w.exId); });
    groups.push({ title: dayTitle(day, i), plan: day.items, ids, list });
  });
  const free = ws.filter((w) => w.dayIdx == null || !p.days[w.dayIdx]);
  if (free.length) { const ids = []; free.forEach((w) => { if (!ids.includes(w.exId)) ids.push(w.exId); }); groups.push({ title: t('wtFree'), plan: [], ids, list: free }); }
  return groups;
}
function wtDir(w, p) { const d = progDelta(w, p); return d ? (d.kgD > 0 ? 1 : Math.abs(d.eff) < 0.5 ? 0 : Math.sign(d.eff)) : Math.sign((Number(w.dur) || 0) + (Number(w.dist) || 0) - (Number(p.dur) || 0) - (Number(p.dist) || 0)); }
function wtTable(g, maxCols) {
  const dates = Array.from(new Set(g.list.map((w) => w.date))).sort().reverse();
  const shown = maxCols ? dates.slice(0, maxCols) : dates;
  const cell = (id, d) => g.list.find((w) => w.exId === id && w.date === d) || null;
  const head = '<tr><th class="dt-d">' + t('exercise') + '</th>' + (g.plan.length ? '<th>' + t('wtPlan') + '</th>' : '') +
    shown.map((d) => {
      const day = g.list.filter((w) => w.date === d), vol = sum(day.map(logVolume));
      return '<th class="wt-date"><b>' + esc(fmtDate(d, { short: true })) + '</b> <span>' + esc(tArr('wdShort')[weekday(d)]) + '</span>' + (vol ? '<div class="wt-vol num">' + fmtNum(vol) + ' ' + t('kg') + '</div>' : '') + '</th>';
    }).join('') + '</tr>';
  const rows = g.ids.map((id) => {
    const it = g.plan.find((x) => x.exId === id);
    return '<tr><th class="dt-d wt-ex">' + esc(exName(ex(id))) + '</th>' + (g.plan.length ? '<td class="wt-plan num">' + (it ? it.sets + '×' + it.repMin + '–' + it.repMax : '<span class="faint">—</span>') + '</td>' : '') +
      shown.map((d, j) => {
        const w = cell(id, d); if (!w) return '<td><span class="faint">—</span></td>';
        const older = dates.slice(dates.indexOf(d) + 1).map((x) => cell(id, x)).find((x) => x && varKey(x) === varKey(w));
        let tr = ''; if (older) { const a = wtDir(w, older); if (a) tr = '<i class="wt-tr ' + (a > 0 ? 'up' : 'down') + '">' + (a > 0 ? '▲' : '▼') + '</i>'; }
        return '<td class="wt-cell"><span class="num">' + esc(dtSets(w)) + '</span>' + tr + (varText(w) ? '<div class="tiny muted">' + esc(varText(w)) + '</div>' : '') + (w.feel && w.feel !== 'normal' ? ' <i class="dt-f ' + w.feel + '">' + esc(t(w.feel)) + '</i>' : '') + (w.comment ? '<div class="tiny muted wt-cm">“' + esc(w.comment) + '”</div>' : '') + '</td>';
      }).join('') + '</tr>';
  }).join('');
  return '<div class="card wt-card"><div class="row between" style="margin-bottom:8px"><h3>' + esc(g.title) + '</h3><span class="tiny muted">' + t('wtSessions', { n: dates.length }) + '</span></div>' +
    '<div class="dt-wrap"><table class="dt wt"><thead>' + head + '</thead><tbody>' + rows + '</tbody></table></div></div>';
}
A.logView = (el) => { AD.logView = el.dataset.v; render(); };
A.wtCols = (el) => { AD.wtCols = Number(el.dataset.v); render(); };
A.wtCsv = () => {
  const u = curUser(); if (!u) return;
  const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"', out = [];
  wtGroups(u).forEach((g) => {
    const dates = Array.from(new Set(g.list.map((w) => w.date))).sort().reverse();
    out.push([g.title]); out.push([t('exercise'), t('wtPlan')].concat(dates));
    g.ids.forEach((id) => { const it = g.plan.find((x) => x.exId === id); out.push([exName(ex(id)), it ? it.sets + '×' + it.repMin + '–' + it.repMax : ''].concat(dates.map((d) => { const w = g.list.find((x) => x.exId === id && x.date === d); return w ? dtSets(w) : ''; }))); });
    out.push([]);
  });
  const csv = '﻿' + out.map((l) => l.map(q).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'brocoach_' + u.id + '_workouts_' + today() + '.csv'; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};
function auLog(u) {
  const ws = u.workouts.filter((w) => w.date <= today()).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!ws.length) return `<div class="card"><div class="empty">${t('noHistory')}</div></div>`;
  const view = AD.logView || 'cmp', cols = AD.wtCols == null ? 8 : AD.wtCols;
  const bar = `<div class="row between dt-bar"><div>${seg('logView', view, [['cmp', t('lc_tab')], ['table', t('diaryTable')], ['list', t('wtList')]])}</div>` +
    (view === 'table' ? `<div class="row" style="gap:6px;flex-wrap:wrap"><div class="chips">${[[8, t('wtLast', { n: 8 })], [16, t('wtLast', { n: 16 })], [0, t('dtAll')]].map((x) => `<button class="chip${cols === x[0] ? ' on' : ''}" data-act="wtCols" data-v="${x[0]}">${esc(x[1])}</button>`).join('')}</div><button class="btn sm ghost" data-act="wtCsv">${ic('arrowDown', 'sm')} ${t('csvExport')}</button></div>` : '') + '</div>';
  if (view === 'cmp') return bar + auLogCmp(u);
  if (view === 'table') return `<p class="small muted" style="margin:0 0 10px">${t('wtSub')}</p>${bar}${wtGroups(u).map((g) => wtTable(g, cols)).join('')}`;
  const by = {}; ws.forEach((w) => { (by[w.date] = by[w.date] || []).push(w); });
  return bar + Object.keys(by).map((d) => `<div class="card"><div class="label" style="margin-bottom:6px">${esc(fmtDate(d, { wd: true }))}${by[d][0].dayIdx != null && prog(u).days[by[d][0].dayIdx] ? ' · ' + t('dayN', { n: ordinal(by[d][0].dayIdx + 1) }) : ''}</div>${by[d].map((w) => `<div class="list-item"><div class="grow"><b>${esc(exName(ex(w.exId)))}</b><div class="small muted">${esc(workSummary(w))}</div>${w.comment ? `<div class="small" style="margin-top:3px">“${esc(w.comment)}”</div>` : ''}</div>${w.feel ? `<span class="pill ${w.feel === 'hard' ? 'bad' : w.feel === 'easy' ? 'good' : ''}">${t(w.feel)}</span>` : ''}</div>`).join('')}</div>`).join('');
}
/* a program built by hand for one student → back into the coach's draft library (an independent copy) */
A.progToTpl = () => {
  const u = curUser(); if (!u || !u.program.days.length) return toast(t('progEmpty'), 'err');
  S.templates = S.templates || [];
  const name = t('progToTplName', { name: fullName(u) });
  S.templates.push({ id: BACKEND ? uuid4() : rid('t'), name, days: JSON.parse(JSON.stringify(u.program.days)).map((d) => ({ name: d.name, items: (d.items || []).map(fillItem) })) });
  save(); toast(t('progToTplDone', { name }));
};
/* student's own entries, day by day: food they logged or ticked from the coach menu, workouts, weigh-ins */
function diaryDays(u) {
  const set = new Set();
  Object.keys(u.food || {}).forEach((d) => { const l = u.food[d] || {}; if (MEALS.some((m) => (l[m] || []).length)) set.add(d); });
  Object.keys(u.menuChecks || {}).forEach((d) => { if (Object.values(u.menuChecks[d] || {}).some(Boolean)) set.add(d); });
  (u.workouts || []).forEach((w) => set.add(w.date));
  (u.weights || []).forEach((w) => set.add(w.date));
  return [...set].filter((d) => d && d <= today()).sort().reverse();
}
function diaryDay(u, d) {
  const items = eatenItems(u, d), tot = dayTotals(u, d), tg = targets(u);
  const ws = (u.workouts || []).filter((w) => w.date === d);
  const wt = (u.weights || []).filter((w) => w.date === d).slice(-1)[0];
  const over = tg.kcal && tot.kcal > tg.kcal * 1.05;
  const foods = items.length ? MEALS.map((m) => {
    const list = items.filter((x) => x.meal === m); if (!list.length) return '';
    const k = sum(list.map((x) => nutr(x.fid, x.g).kcal));
    return `<div class="diary-meal"><div class="row between small"><b>${t('meal_' + m)}</b><span class="muted num">${fmtNum(k)} ${t('kcal')}</span></div>${list.map((x) => { const f = food(x.fid), n = nutr(x.fid, x.g); return `<div class="food-row"><span class="grow">${esc(f ? foodName(f) : x.fid)}${x.src === 'menu' ? ' <span class="pill">' + t('fromMenu') + '</span>' : ''}<div class="tiny muted num">${fmtNum(x.g)} ${t('g')} · ${t('pShort')} ${fmtS(n.p)} · ${t('fShort')} ${fmtS(n.f)} · ${t('cShort')} ${fmtS(n.c)}</div></span><b class="small num">${fmtNum(n.kcal)}</b></div>`; }).join('')}</div>`;
  }).join('') : `<p class="small muted" style="margin:6px 0 0">${t('diaryNoFood')}</p>`;
  const works = ws.length ? `<div class="sep"></div><div class="label" style="margin-bottom:4px">${ic('dumbbell', 'sm')} ${t('nav_workout')}</div>${ws.map((w) => `<div class="food-row"><span class="grow"><b>${esc(exName(ex(w.exId)))}</b><div class="small muted">${esc(workSummary(w))}</div>${w.comment ? `<div class="small" style="margin-top:3px">“${esc(w.comment)}”</div>` : ''}</span>${w.feel ? `<span class="pill ${w.feel === 'hard' ? 'bad' : w.feel === 'easy' ? 'good' : ''}">${t(w.feel)}</span>` : ''}</div>`).join('')}` : '';
  return `<div class="card"><div class="row between" style="align-items:flex-start;gap:10px"><div><h3>${esc(fmtDate(d, { wd: true }))}</h3>${wt ? `<div class="small muted">${t('weightKg')}: <b>${fmtS(wt.kg)}</b></div>` : ''}</div>
    <div style="text-align:right"><b class="num${over ? ' over' : ''}">${fmtNum(tot.kcal)}</b><span class="small muted num"> / ${fmtNum(tg.kcal)} ${t('kcal')}</span><div class="tiny muted num">${t('pShort')} ${fmtNum(tot.p)}/${fmtNum(tg.p)} · ${t('fShort')} ${fmtNum(tot.f)}/${fmtNum(tg.f)} · ${t('cShort')} ${fmtNum(tot.c)}/${fmtNum(tg.c)}</div></div></div>
    ${foods}${works}</div>`;
}
/* spreadsheet view: one row per day (empty days included, so gaps show), food by meal + workouts side by side */
function dtSets(w) {
  const e = ex(w.exId) || {};
  if (e.cat === 'cardio') return [w.dur ? fmtS(w.dur) + ' ' + t('minShort') : '', w.dist ? fmtS(w.dist, 2) + ' ' + t('km') : ''].filter(Boolean).join(', ');
  if (e.cat === 'time') return (w.sets || []).map((x) => x.reps + t('secShort')).join(' · ');
  return (w.sets || []).map((x) => (Number(x.kg) ? (e.cat === 'bodyweight' ? '+' : '') + fmtS(x.kg, 2) + '×' : '') + x.reps + dropText(x)).join(' · ') + (w.warm && w.warm.length ? ' (' + t('wu_chip', { n: w.warm.length }) + ')' : '');
}
function dtRows(u) {
  const all = diaryDays(u), td = today(), rng = AD.dtRange == null ? 14 : AD.dtRange;
  const n = rng === 0 ? (all.length ? Math.round((dParse(td) - dParse(all[all.length - 1])) / 864e5) + 1 : 0) : rng;
  const tg = targets(u), rows = [];
  for (let i = 0; i < n; i++) {
    const d = addDays(td, -i), items = eatenItems(u, d), tot = dayTotals(u, d);
    const wt = (u.weights || []).filter((w) => w.date === d).slice(-1)[0];
    rows.push({ d, wt: wt ? wt.kg : null, tot, tg, meals: MEALS.map((m) => items.filter((x) => x.meal === m)), works: (u.workouts || []).filter((w) => w.date === d) });
  }
  return rows;
}
function auDiaryTable(u) {
  const rows = dtRows(u), dash = '<span class="faint">—</span>';
  const kc = (r) => { if (!r.tot.kcal) return ''; const q = r.tg.kcal ? r.tot.kcal / r.tg.kcal : 1; return q > 1.05 ? ' over' : q < 0.8 ? ' under' : ' ok'; };
  const meal = (list) => {
    if (!list.length) return dash;
    const k = sum(list.map((x) => nutr(x.fid, x.g).kcal));
    return '<div class="dt-k num">' + fmtNum(k) + ' ' + t('kcal') + '</div>' + list.map((x) => {
      const fd = food(x.fid);
      return '<div class="dt-it">' + esc(fd ? foodName(fd) : x.fid) + ' <span class="num">' + fmtNum(x.g) + t('g') + '</span>' + (x.src === 'menu' ? ' <i class="dt-m" title="' + esc(t('fromMenu')) + '">M</i>' : '') + '</div>';
    }).join('');
  };
  const body = rows.map((r) => {
    const empty = !r.tot.kcal && r.wt == null, has = !!r.tot.kcal;
    return '<tr class="' + (empty ? 'empty' : '') + (weekday(r.d) === 0 ? ' wk' : '') + '">' +
      '<th class="dt-d"><b>' + esc(fmtDate(r.d, { short: true })) + '</b><span>' + esc(tArr('wdShort')[weekday(r.d)]) + '</span></th>' +
      '<td class="num">' + (r.wt != null ? fmtS(r.wt) : dash) + '</td>' +
      '<td class="num dt-kc' + kc(r) + '">' + (has ? '<b>' + fmtNum(r.tot.kcal) + '</b><span>/' + fmtNum(r.tg.kcal) + '</span>' : dash) + '</td>' +
      '<td class="num">' + (has ? fmtNum(r.tot.p) : '') + '</td><td class="num">' + (has ? fmtNum(r.tot.f) : '') + '</td><td class="num">' + (has ? fmtNum(r.tot.c) : '') + '</td>' +
      r.meals.map((l) => '<td class="dt-meal">' + meal(l) + '</td>').join('') + '</tr>';
  }).join('');
  const head = '<tr><th class="dt-d">' + t('dtDate') + '</th><th>' + t('dtWeight') + '</th><th>' + t('kcal') + ' <span class="faint">/ ' + t('dtTarget') + '</span></th><th>' + t('pShort') + '</th><th>' + t('fShort') + '</th><th>' + t('cShort') + '</th>' +
    MEALS.map((m) => '<th>' + t('meal_' + m) + '</th>').join('') + '</tr>';
  return '<div class="dt-wrap"><table class="dt"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
}
A.diaryView = (el) => { AD.diaryView = el.dataset.v; render(); };
A.dtRange = (el) => { AD.dtRange = Number(el.dataset.v); render(); };
/* the same table as a CSV file that Excel opens directly (UTF-8 BOM, ';' separator) */
A.dtCsv = () => {
  const u = curUser(); if (!u) return;
  const q = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const head = [t('dtDate'), t('dtWeight'), t('kcal'), t('dtTarget'), t('protein'), t('fat'), t('carbs')].concat(MEALS.map((m) => t('meal_' + m)));
  const lines = dtRows(u).map((r) => [r.d, r.wt != null ? r.wt : '', r.tot.kcal ? Math.round(r.tot.kcal) : '', r.tg.kcal, r.tot.kcal ? Math.round(r.tot.p) : '', r.tot.kcal ? Math.round(r.tot.f) : '', r.tot.kcal ? Math.round(r.tot.c) : '']
    .concat(r.meals.map((l) => l.map((x) => { const fd = food(x.fid); return (fd ? foodName(fd) : x.fid) + ' ' + Math.round(x.g) + t('g'); }).join(', '))));
  const csv = '﻿' + [head].concat(lines).map((l) => l.map(q).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = 'brocoach_' + u.id + '_' + today() + '.csv'; document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
};
function auDiary(u) {
  const days = diaryDays(u), n = AD.diaryN || 7, view = AD.diaryView || 'table', rng = AD.dtRange == null ? 14 : AD.dtRange;
  if (!days.length) return `<div class="card"><div class="empty">${t('diaryEmpty')}</div></div>`;
  const ranges = [[14, t('dtDays', { n: 14 })], [30, t('dtDays', { n: 30 })], [0, t('dtAll')]];
  const bar = `<div class="row between dt-bar"><div>${seg('diaryView', view, [['table', t('diaryTable')], ['cards', t('diaryCards')]])}</div>` +
    (view === 'table' ? `<div class="row" style="gap:6px;flex-wrap:wrap"><div class="chips">${ranges.map((x) => `<button class="chip${rng === x[0] ? ' on' : ''}" data-act="dtRange" data-v="${x[0]}">${esc(x[1])}</button>`).join('')}</div><button class="btn sm ghost" data-act="dtCsv">${ic('arrowDown', 'sm')} ${t('csvExport')}</button></div>` : '') + '</div>';
  if (view === 'table') return `<p class="small muted" style="margin:0 0 10px">${t('diarySub')}</p>${bar}${auDiaryTable(u)}`;
  return `<p class="small muted" style="margin:0 0 10px">${t('diarySub')}</p>${bar}<div class="diary">${days.slice(0, n).map((d) => diaryDay(u, d)).join('')}</div>
    ${days.length > n ? `<button class="btn block ghost" data-act="diaryMore">${t('diaryMore')}</button>` : ''}`;
}
A.diaryMore = () => { AD.diaryN = (AD.diaryN || 7) + 7; render(); };
function auChat(u) {
  return `<div class="card" style="max-width:720px"><div class="chat" id="chat">${u.chat.length ? u.chat.map((m) => `<div class="msg ${m.from === 'c' ? 'me' : 'them'}">${esc(m.text)}<span class="tm">${esc(fmtDate(m.at.slice(0, 10), { short: true }))} ${fmtTime(m.at)}</span></div>`).join('') : `<div class="empty">${t('chatEmpty')}</div>`}</div>
    <div class="composer" style="position:static"><input id="achat-in" placeholder="${esc(t('typeMsg'))}" data-enter="admSend" autocomplete="off"><button class="icon-btn dark sm" data-act="admSend">${ic('send', 'sm')}</button></div></div>`;
}
A.admSend = () => { const u = curUser(), i = $('#achat-in'), v = i.value.trim(); if (!v) return; u.chat.push({ from: 'c', text: v, at: new Date().toISOString() }); pushNote(u, { kind: 'chat', tkey: 'nfChat', route: '#/chat' }, v); save(); render(); setTimeout(() => { const c = $('#achat-in'); c && c.focus(); }, 30); };

/* ---------- broadcasts ---------- */
function admBroadcasts() {
  const b = AD.bc;
  const list = S.broadcasts.slice().sort((a, c) => (a.date < c.date ? 1 : -1));
  const audLabel = (x) => x.audience === 'user' ? (getUser(x.userId) ? fullName(getUser(x.userId)) : x.userId) : t('aud_' + x.audience);
  return `<div class="adm-grid two"><div class="card"><h3 style="margin-bottom:12px">${t('newBroadcast')}</h3>
      <label class="field"><span>${t('text')}</span><textarea class="input" data-in="bcText" placeholder="${esc(t('bcPh'))}">${esc(b.text)}</textarea></label>
      <div class="field"><span>${t('imageOpt')}</span>${b.img ? `<img class="bc-img" src="${b.img}" alt=""><button class="btn sm line" data-act="bcImgDel">${ic('trash', 'sm')} ${t('delete')}</button>` : `<label class="btn sm ghost" style="cursor:pointer">${ic('image', 'sm')} ${t('chooseImage')}<input type="file" accept="image/*" data-ch="bcImg" style="display:none"></label>`}</div>
      <label class="field"><span>${t('audience')}</span><select class="input" data-ch="bcAud">${['all', 'students', 'free', 'user'].map((a) => `<option value="${a}"${b.aud === a ? ' selected' : ''}>${t('aud_' + a)}</option>`).join('')}</select></label>
      ${b.aud === 'user' ? `<label class="field"><span>${t('user')}</span><select class="input" data-ch="bcUser"><option value="">—</option>${S.users.filter((x) => !x.hidden || AD.showHidden).map((u) => `<option value="${u.id}"${b.user === u.id ? ' selected' : ''}>${esc(fullName(u))} · ${u.id}</option>`).join('')}</select></label>` : ''}
      <div class="field"><span>${t('bcDays')}</span><div class="chips">${[1, 3, 7, 14, 30, 0].map((d) => `<button class="chip${Number(b.days) === d ? ' on' : ''}" data-act="bcDaysPick" data-v="${d}">${d ? d + ' ' + plural(d, 'dayPl') : t('bcNoLimit')}</button>`).join('')}</div>
        <input class="input" id="bc-days" inputmode="numeric" data-in="bcDaysIn" placeholder="${esc(t('bcDaysCustom'))}" value="${[1, 3, 7, 14, 30, 0].includes(Number(b.days)) ? '' : esc(b.days)}" style="margin-top:8px"></div>
      <div class="consent" data-act="bcPromo"><span class="check${b.promo ? ' on' : ''}">${ic('check', 'sm')}</span><span>${t('markPromo')}</span></div>
      <button class="btn block" data-act="bcSend">${ic('send', 'sm')} ${t('send')}</button>
      <p class="tiny muted" style="margin:10px 0 0">${t('bcMultiNote')}</p></div>
    <div class="card"><h3 style="margin-bottom:6px">${t('sent')}</h3>${list.length ? list.map((x) => `<div class="list-item">${x.image ? `<div class="thumb"><img src="${x.image}" alt=""></div>` : `<div class="thumb">${ic('megaphone')}</div>`}<div class="grow"><div class="small" style="font-weight:600">${esc(x.text)}</div><div class="tiny muted">${esc(fmtDate(x.date))} · ${esc(audLabel(x))}${x.promo ? ' · ' + t('promo') : ''}</div>
        <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap">${bcActive(x) ? `<span class="pill good">${t('bcActive')}${bcDaysLeft(x) !== Infinity ? ' · ' + t('bcLeft', { n: bcDaysLeft(x) }) : ''}</span>` : x.date > today() ? `<span class="pill">${t('bcScheduled')}</span>` : `<span class="pill">${t('bcEnded')}</span>`}
          <button class="btn sm ghost" data-act="bcExtend" data-id="${x.id}">+7 ${plural(7, 'dayPl')}</button>${bcActive(x) ? `<button class="btn sm line" data-act="bcStop" data-id="${x.id}">${t('bcStop')}</button>` : ''}</div></div><button class="icon-btn sm" data-act="bcDel" data-id="${x.id}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>`).join('') : `<p class="small muted">${t('noBroadcasts')}</p>`}</div></div>${chAdmin()}${autoCard()}${BACKEND || S.users.some((u) => (u.smsLog || []).length) ? payLogCard() : ''}`;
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
  const days = Math.max(0, Math.round(Number(b.days) || 0));
  S.broadcasts.push({ id: rid('b'), text: b.text.trim(), image: b.img, audience: b.aud, userId: b.aud === 'user' ? b.user : null, promo: b.promo, date: today(), days });
  { const tu = b.aud === 'user' && getUser(b.user); if (b.aud !== 'user' || (tu && tu.uid)) pushQueue(Object.assign({ action: 'send', kind: 'broadcast', text: b.text.trim(), route: '#/home' }, tu ? { to: [tu.uid] } : { aud: b.aud })); }
  AD.bc = { text: '', img: null, aud: 'all', user: '', promo: false, days: 7 }; save(); toast(t('bcSent')); render();
};
A.bcDaysPick = (el) => { AD.bc.days = Number(el.dataset.v); render(); };
IN.bcDaysIn = (el) => { const v = num(el.value); if (v != null && v >= 0) { AD.bc.days = Math.round(v); $$('[data-act="bcDaysPick"]').forEach((c) => c.classList.remove('on')); } };
const bcById = (id) => S.broadcasts.find((x) => x.id === id);
/* +7 days: from today if it already ended, otherwise on top of what is left */
A.bcExtend = (el) => { const x = bcById(el.dataset.id); if (!x) return; const used = diffDays(today(), x.date); x.days = bcActive(x) ? (x.days ? x.days + 7 : 0) : used + 7; save(); toast(t('bcLeft', { n: bcDaysLeft(x) === Infinity ? '∞' : bcDaysLeft(x) })); render(); };
A.bcStop = (el) => { const x = bcById(el.dataset.id); if (!x) return; x.days = Math.max(1, diffDays(today(), x.date)); if (x.date === today()) x.date = addDays(today(), -1); save(); render(); };
A.bcDel = (el) => { if (!confirm(t('confirmDelete'))) return; S.broadcasts = S.broadcasts.filter((x) => x.id !== el.dataset.id); save(); render(); };

/* ---------- settings / demo ---------- */
function admSettings() {
  return `${BACKEND ? `<div class="card"><h3>${t('notifications')}</h3>${pushState()}</div>` : ''}<div class="adm-grid two"><div class="card"><h3 style="margin-bottom:6px">${t('adminPwTitle')}</h3><p class="small muted" style="margin:0 0 12px">${t(BACKEND ? 'adminPwSub' : 'adminPwLocal')}</p>
      ${BACKEND ? `<label class="field"><span>${t('pwOld')}</span><input class="input" id="ap-old" type="password" autocomplete="current-password"></label>
      <label class="field"><span>${t('newPw')}</span><input class="input" id="ap-new" type="password" autocomplete="new-password" placeholder="${esc(t('adminPwMin'))}"></label>
      <label class="field"><span>${t('pwConfirm')}</span><input class="input" id="ap-new2" type="password" autocomplete="new-password"></label>
      <div id="ap-err" class="err-text"></div><button class="btn" data-act="adminPwSave">${ic('lock', 'sm')} ${t('save')}</button>` : ''}</div><div class="card"><h3 style="margin-bottom:6px">${t('simToday')}</h3><p class="small muted" style="margin:0 0 12px">${t('simHelp')}</p>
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
        sets.push({ reps: clamp(r, it.repMin - 1, it.repMax + (rec.bodyweight ? 2 : 0)), kg: rec.bodyweight ? 0 : (rec.kg || it.startKg), done: true, rir: clamp(Math.round(2 + (rnd() - 0.6) * 2 - s * 0.5), 0, 4) });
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
      sleep: 3 + (k % 2), hunger: 3 - (k === 2 ? 1 : 0), energy: 3 + Math.min(k, 1), stress: [3, 2, 2][k], pain: [2, 1, 1][k], win: ['Bütün məşqləri etdim', 'Bench-də 2.5 kq artırdım', 'Squat rekordu və 7 gün yazdım'][k], miss: ['Axşam şirniyyatı', 'Çərşənbə az yatdım', 'İki dəfə restoranda yedim'][k], q: ['', 'Kardio nə qədər olmalıdır?', 'Bayramda menyunu necə edim?'][k], comment: ['Birinci həftə çətin keçdi, axşamlar ac qalıram.', 'Yuxu yaxşılaşıb.', 'Bu həftə iki dəfə restoranda yedim.'][k],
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
  bob.habits = [{ id: 'h1', name: 'Kreatin monohidrat', dose: '5 q' }, { id: 'h2', name: 'D3 vitamini', dose: '2000 IU' }, { id: 'h3', name: 'Maqnezium qlisinat', dose: '200 mq' }];
  bob.habitLog = {}; bob.steps = {};
  for (let i = 27; i >= 1; i--) { const d = addDays(td, -i); const hl = {}; bob.habits.forEach((h, j) => { if (rnd() < [0.95, 0.85, 0.9][j]) hl[h.id] = true; }); bob.habitLog[d] = hl; if (rnd() < 0.85) bob.steps[d] = Math.round(6500 + rnd() * 5500); }
  bob.mealOut = {}; bob.mealOut[addDays(td, -2)] = { l: { k: 'swap', wd: (weekday(td) + 3) % 7, items: bob.menu[(weekday(td) + 3) % 7].l.map((x) => ({ fid: x.fid, g: x.g })) } }; bob.mealOut[addDays(td, -4)] = { s: { k: 'skip' } };
  bob.foodPrefs = { likes: 'toyuq, qarabaşaq, qatıq, alma, plov', dislikes: 'brokoli, ətli kotlet', allergy: '', meals: 4, cook: '30', budget: 'mid', note: 'Nahar işdə olur — konteynerdə aparıram', at: addDays(start, -1) };
  bob.exNotes = { bench: 'Tutuş: çiyindən bir ovuc geniş. Kürək sıxılı.' };
  bob.program.days.forEach((dd) => dd.items.forEach((it, j) => { it.rir = j === 0 ? 1 : 2; }));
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

/* coach changes the admin password (Supabase checks the old one first) */
A.adminPwSave = async () => {
  const o = $('#ap-old').value, a = $('#ap-new').value, b = $('#ap-new2').value, err = $('#ap-err'); err.textContent = '';
  if (a.length < 8) { err.textContent = t('adminPwMin'); return; }
  if (a !== b) { err.textContent = t('errPwMatch'); return; }
  if (await beChangePw(o, a, err)) { $('#ap-old').value = $('#ap-new').value = $('#ap-new2').value = ''; toast(t('pwChanged')); }
};
/* hide a student from the lists; showing hidden ones asks for the admin password again */
A.toggleHide = () => {
  const u = curUser(); if (!u) return;
  if (u.hidden) delete u.hidden; else u.hidden = true;
  save(); toast(t(u.hidden ? 'hiddenDone' : 'unhiddenDone'));
  if (u.hidden && !AD.showHidden) go('#/admin'); else render();
};
A.hiddenClose = () => { AD.showHidden = false; render(); };
A.hiddenOpen = () => {
  openSheet(`<h2 style="margin-bottom:6px">${t('hiddenStudents')}</h2><p class="small muted" style="margin:0 0 12px">${t('hiddenPwSub')}</p>
    <label class="field"><span>${t('adminPassword')}</span><input class="input" id="hp-pw" type="password" autocomplete="current-password" data-enter="hiddenUnlock"></label>
    <div id="hp-err" class="err-text"></div><button class="btn block" data-act="hiddenUnlock">${ic('lock', 'sm')} ${t('hiddenShow')}</button>`);
  setTimeout(() => { const i = $('#hp-pw'); if (i) i.focus(); }, 60);
};
A.hiddenUnlock = async () => {
  const pw = $('#hp-pw').value, err = $('#hp-err'); if (!pw) return;
  let ok = false;
  try {
    if (BACKEND) {
      const r = await BE.sb.auth.signInWithPassword({ email: BE.email, password: pw });
      if (r.error && isNetErr(r.error)) { err.textContent = t('errNet'); return; }
      ok = !r.error;
    } else ok = (await sha256(pw)) === ADMIN_HASH;
  } catch (e) { err.textContent = t('errNet'); return; }
  if (!ok) { err.textContent = t('errPwOld'); return; }
  AD.showHidden = true; AD.tab = 'students'; closeSheet(); go('#/admin');
};
