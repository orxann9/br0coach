/* br0coach — user-facing screens (auth, home, workout, food, check-in, profile, bell, chat) */
'use strict';

const UI = {
  authTab: 'login', regStep: 1, reg: { method: 'phone', sex: '', activity: 1, goal: 'maintain', pace: 0.5, meas: {}, consents: { data: false, photos: false } }, showPw: false,
  workTab: 'program', progEx: null, log: null, cat: { q: '', c: 'all' },
  foodDate: null, microMode: 'day', microMeal: 'b', af: null,
  ci: null, carousel: 0,
  timer: null
};

/* =================== AUTH =================== */
function langChips() {
  return '<div class="chips">' + ['az', 'ru', 'en'].map((l) => '<button class="chip' + (lang() === l ? ' on' : '') + '" data-act="setLang" data-v="' + l + '">' + l.toUpperCase() + '</button>').join('') + '</div>';
}
function scrAuth() {
  const tab = UI.authTab;
  let body = '';
  if (tab === 'login') {
    const lock = !BACKEND && S.adminLock.until > Date.now();
    body = `
      <label class="field"><span>${t('loginId')}</span><input class="input" id="li-id" autocomplete="username" data-enter="login" placeholder="${esc(t('loginIdPh'))}"></label>
      <label class="field"><span>${t('password')}</span><div class="input-wrap"><input class="input" id="li-pw" type="${UI.showPw ? 'text' : 'password'}" autocomplete="current-password" data-enter="login" placeholder="••••••"><button class="suffix-btn" type="button" data-act="togglePw" aria-label="${esc(t('showPw'))}">${ic(UI.showPw ? 'eyeOff' : 'eye')}</button></div></label>
      <div id="li-err" class="err-text">${lock ? esc(t('errLocked', { m: Math.ceil((S.adminLock.until - Date.now()) / 60000) })) : ''}</div>
      <button class="btn block" data-act="login">${t('signIn')}</button>
      <p class="small" style="text-align:center;margin:14px 0 0"><button class="link small" data-act="forgotPw">${t('forgotPw')}</button></p><div id="li-forgot">${pwReqLoad() ? forgotHtml() : ''}</div>
      <p class="small muted" style="text-align:center;margin-top:16px">${t('noAccount')} <button class="link" data-act="authTab" data-v="register">${t('register')}</button></p>`;
  } else body = regStepHtml();
  return `<div class="view auth">
    <div class="logo">${logoMark(56)}${langChips()}</div>
    <h1>${tab === 'login' ? t('authTitle') : t('regTitle')}</h1>
    <p class="muted" style="margin:0 0 22px">${tab === 'login' ? t('authSub') : t('regSub')}</p>
    <div style="margin-bottom:18px">${seg('authTab', tab, [['login', t('signIn')], ['register', t('register')]])}</div>
    <div class="card solid">${body}</div>
    ${installCard()}
    <p class="foot-note">${t(BACKEND ? 'protoNoteBe' : 'protoNote')}</p>
  </div>`;
}
function regStepHtml() {
  const r = UI.reg, st = UI.regStep;
  const steps = '<div class="steps">' + [1, 2, 3].map((i) => '<i class="' + (i <= st ? 'on' : '') + '"></i>').join('') + '</div><div class="label" style="margin-bottom:14px">' + t('stepOf', { a: st, b: 3 }) + ' · ' + t(['', 'regS1', 'regS2', 'regS3'][st]) + '</div>';
  if (st === 1) return steps + `
    <div style="margin-bottom:14px">${seg('regMethod', r.method, [['phone', t('phone')], ['email', t('email')]])}</div>
    ${r.method === 'phone'
      ? `<label class="field"><span>${t('phone')}</span><div class="input-wrap"><span class="prefix">+994</span><input class="input" id="rg-phone" inputmode="tel" data-in="phoneMask" placeholder="50 123 45 67" value="${esc(r.phoneRaw || '')}"></div></label>`
      : `<label class="field"><span>${t('email')}</span><input class="input" id="rg-email" type="email" inputmode="email" placeholder="ad@mail.az" value="${esc(r.email || '')}"></label>`}
    <label class="field"><span>${t('password')}</span><div class="input-wrap"><input class="input" id="rg-pw" type="${UI.showPw ? 'text' : 'password'}" autocomplete="new-password" placeholder="${esc(t('pwMin'))}"><button class="suffix-btn" type="button" data-act="togglePw">${ic(UI.showPw ? 'eyeOff' : 'eye')}</button></div></label>
    <label class="field"><span>${t('pwConfirm')}</span><input class="input" id="rg-pw2" type="${UI.showPw ? 'text' : 'password'}" autocomplete="new-password"></label>
    <div class="field"><span>${t('motherName')}</span>${dobPick('rg-dob', r.dobIso)}</div>
    <div class="recovery-note">${ic('lock', 'sm')}<div><b>${t('motherNoteTitle')}</b> ${t('motherNote')}</div></div>
    <div id="rg-err" class="err-text"></div>
    <button class="btn block" data-act="regNext">${t('next')}</button>`;
  if (st === 2) return steps + `
    <div class="grid2"><label class="field"><span>${t('firstName')}</span><input class="input" id="rg-first" value="${esc(r.first || '')}" autocomplete="given-name"></label>
    <label class="field"><span>${t('lastName')}</span><input class="input" id="rg-last" value="${esc(r.last || '')}" autocomplete="family-name"></label></div>
    <div class="field"><span>${t('sex')}</span>${seg('regSex', r.sex, [['m', t('male')], ['f', t('female')]])}</div>
    <label class="field"><span>${t('dob')}</span><input class="input" id="rg-dob" type="date" value="${esc(r.dob || '')}" max="${today()}"></label>
    <div class="grid2"><label class="field"><span>${t('heightCm')}</span><input class="input" id="rg-h" inputmode="decimal" value="${esc(r.height || '')}" placeholder="170"></label>
    <label class="field"><span>${t('weightKg')}</span><input class="input" id="rg-w" inputmode="decimal" value="${esc(r.weight || '')}" placeholder="70"></label></div>
    <div id="rg-err" class="err-text"></div>
    <div class="row"><button class="btn ghost" data-act="regBack">${ic('back')}</button><button class="btn grow" data-act="regNext">${t('next')}</button></div>`;
  return steps + `
    <div class="label" style="margin:2px 0 4px">${t('exp_q')}</div><p class="tiny muted" style="margin:0 0 8px">${t('exp_why')}</p>${expSeg(r.exp, 'regExp')}
    <div class="label" style="margin:16px 0 8px">${t('activity')}</div>
    ${[0, 1, 2, 3, 4].map((i) => `<div class="opt${r.activity === i ? ' on' : ''}" data-act="regAct" data-v="${i}"><div class="grow"><b>${t('act' + i)}</b><div class="small muted">${t('act' + i + 'd')}</div></div></div>`).join('')}
    <div class="label" style="margin:16px 0 8px">${t('goal')}</div>
    ${seg('regGoal', r.goal, [['lose', t('goalLose')], ['maintain', t('goalKeep')], ['gain', t('goalGain')]])}
    ${r.goal !== 'maintain' ? `<div class="label" style="margin:14px 0 8px">${t('pace')} · ${t('kgWk')}</div><div class="seg-fit">${seg('regPace', r.pace, (r.goal === 'lose' ? [0.25, 0.5, 0.75, 1] : [0.25, 0.5]).map((v) => [v, fmtS(v, 2) + ' ' + t('kg')]))}</div>` : ''}
    <div class="row between" style="margin:18px 0 8px"><div class="label">${t('measOpt')} <button class="link tiny" data-act="measGuide">${t('measHow')}</button></div>${r.skipMeas ? `<button class="link small" data-act="regMeasShow">${t('add')}</button>` : `<button class="link small" data-act="regSkipMeas">${t('skip')}</button>`}</div>
    ${r.skipMeas ? `<p class="small muted" style="margin:0 0 8px">${t('measSkipped')}</p>` : `<div class="grid3">${['neck', 'waist', 'hips', 'chest', 'arm', 'thigh'].map((k) => `<label class="field"><span>${t('m_' + k)}</span><input class="input" inputmode="decimal" data-in="regMeas" data-k="${k}" value="${esc(r.meas[k] || '')}" placeholder="${t('cm')}"></label>`).join('')}</div>`}
    <label class="field" style="margin-top:14px"><span>${t('hnOpt')}</span><textarea class="input" data-in="regNote" maxlength="600" placeholder="${esc(t('hnPh'))}">${esc(r.note || '')}</textarea><small class="muted">${t('hnSub')}</small></label>
    <div class="sep"></div>
    <div class="consent" data-act="regConsent" data-k="data"><span class="check${r.consents.data ? ' on' : ''}">${ic('check', 'sm')}</span><span>${t('consentData')}</span></div>
    <div class="consent" data-act="regConsent" data-k="photos"><span class="check${r.consents.photos ? ' on' : ''}">${ic('check', 'sm')}</span><span>${t('consentPhotos')}</span></div>
    <div id="rg-err" class="err-text"></div>
    <div class="row"><button class="btn ghost" data-act="regBack">${ic('back')}</button><button class="btn grow" data-act="regFinish">${t('finishReg')}</button></div>`;
}
A.setLang = (el) => { S.prefs.lang = el.dataset.v; save(); document.documentElement.lang = el.dataset.v; render(); };
A.authTab = (el) => { UI.authTab = el.dataset.v; UI.regStep = 1; render(); };
A.togglePw = () => { const vals = {}; $$('.auth input').forEach((i) => { if (i.id) vals[i.id] = i.value; }); UI.showPw = !UI.showPw; render(); for (const k in vals) { const i = $('#' + k); if (i) i.value = vals[k]; } };
IN.phoneMask = (el) => { el.value = maskLocal(el.value); UI.reg.phoneRaw = el.value; };
A.regMethod = (el) => { UI.reg.method = el.dataset.v; render(); };
A.regSex = (el) => { regCapture(); UI.reg.sex = el.dataset.v; render(); };
A.regAct = (el) => { UI.reg.activity = Number(el.dataset.v); render(); };
A.regGoal = (el) => { UI.reg.goal = el.dataset.v; if (el.dataset.v === 'gain' && UI.reg.pace > 0.5) UI.reg.pace = 0.25; render(); };
A.regPace = (el) => { UI.reg.pace = Number(el.dataset.v); render(); };
A.regSkipMeas = () => { UI.reg.skipMeas = true; UI.reg.meas = {}; render(); };
A.regMeasShow = () => { UI.reg.skipMeas = false; render(); };
IN.regNote = (el) => { UI.reg.note = el.value; };
IN.regMeas = (el) => { UI.reg.meas[el.dataset.k] = num(el.value); };
A.regConsent = (el) => { UI.reg.consents[el.dataset.k] = !UI.reg.consents[el.dataset.k]; render(); };
A.regExp = (el) => { UI.reg.exp = Number(el.dataset.v); render(); };
A.regBack = () => { regCapture(); UI.regStep = Math.max(1, UI.regStep - 1); render(); };
function regCapture() {
  const r = UI.reg, v = (id) => { const e = $('#' + id); return e ? e.value : undefined; };
  if (UI.regStep === 2) { r.first = v('rg-first'); r.last = v('rg-last'); r.dob = v('rg-dob'); r.height = v('rg-h'); r.weight = v('rg-w'); }
}
function regErr(msg) { const e = $('#rg-err'); if (e) e.textContent = msg; }
A.regNext = async () => {
  const r = UI.reg;
  if (UI.regStep === 1) {
    const pw = $('#rg-pw').value, pw2 = $('#rg-pw2').value;
    if (r.method === 'phone') {
      const ph = normPhone($('#rg-phone').value);
      if (!ph) return regErr(t('errPhone'));
      if (S.users.some((u) => u.phone === ph)) return regErr(t('errExists'));
      r.phone = ph; r.email = null;
    } else {
      const em = $('#rg-email').value.trim().toLowerCase();
      if (!isEmail(em)) return regErr(t('errEmail'));
      if (S.users.some((u) => u.email === em)) return regErr(t('errExists'));
      r.email = em; r.phone = null;
    }
    if (pw.length < 6) return regErr(t('errPwShort'));
    if (pw !== pw2) return regErr(t('errPwMatch'));
    const dob = dobRead('rg-dob');
    if (!dob) return regErr(t('errMother'));
    r.dobIso = dob; r.motherAns = dobAnswer(dob); // only kept in memory until sign-up; stored as a hash on the server
    if (BACKEND) r.pwPlain = pw; // goes to Supabase sign-up at the last step, never stored
    else { r.salt = rid('s'); r.pw = await hashPw(r.salt, pw); }
    UI.regStep = 2; UI.showPw = false; return render();
  }
  if (UI.regStep === 2) {
    regCapture();
    const h = num(r.height), w = num(r.weight);
    if (!String(r.first || '').trim() || !String(r.last || '').trim()) return regErr(t('errName'));
    if (!r.sex) return regErr(t('errSex'));
    if (!r.dob || ageOf(r.dob) < 12 || ageOf(r.dob) > 100) return regErr(t('errDob'));
    if (!h || h < 120 || h > 230) return regErr(t('errHeight'));
    if (!w || w < 30 || w > 300) return regErr(t('errWeight'));
    UI.regStep = 3; return render();
  }
};
A.regFinish = async () => {
  const r = UI.reg;
  if (r.exp == null) return regErr(t('exp_err'));
  if (!r.consents.data) return regErr(t('errConsent'));
  const u = newUser({ phone: r.phone, email: r.email, method: r.phone ? 'phone' : 'email', salt: r.salt, pw: r.pw,
    profile: { first: r.first.trim(), last: r.last.trim(), sex: r.sex, dob: r.dob, height: num(r.height), weight: num(r.weight), activity: r.activity, goal: r.goal, pace: r.goal === 'maintain' ? 0 : r.pace, exp: r.exp, meas: r.skipMeas ? {} : Object.assign({}, r.meas), healthNote: String(r.note || '').trim().slice(0, 600) },
    consents: Object.assign({}, r.consents) });
  u.weights.push({ date: today(), kg: num(r.weight) });
  pushNote(u, { kind: 'system', tkey: 'nfWelcome', route: '#/home' });
  if (BACKEND) {
    u.id = null; u.salt = ''; u.pw = '';
    if (!(await beRegister(u, r.pwPlain))) return;
    u.id = me() ? me().id : '';
    if (r.motherAns) { const ok = await saveRecoveryAnswer(r.motherAns); if (!ok) toast(t('motherSaveLater'), 'err'); }
  } else { S.users.push(u); S.session = { userId: u.id }; await saveRecoveryAnswer(r.motherAns); save(); }
  UI.reg = { method: 'phone', sex: '', activity: 1, goal: 'maintain', pace: 0.5, meas: {}, consents: { data: false, photos: false } }; UI.regStep = 1; UI.authTab = 'login';
  toast(t('regDone', { id: u.id }));
  go('#/home');
};
A.login = async () => {
  const id = $('#li-id').value.trim(), pw = $('#li-pw').value, err = $('#li-err');
  if (!id || !pw) { err.textContent = t('errFill'); return; }
  if (BACKEND) return beLogin(id, pw, err); // Supabase checks the password; no client-side admin hash/lockout
  if (id.toLowerCase() === 'admin') {
    if (S.adminLock.until > Date.now()) { err.textContent = t('errLocked', { m: Math.ceil((S.adminLock.until - Date.now()) / 60000) }); return; }
    const h = await sha256(pw);
    if (h === ADMIN_HASH) { S.adminLock = { fails: 0, until: 0 }; S.session = { admin: true }; save(); go('#/admin'); return; }
    S.adminLock.fails = (S.adminLock.fails || 0) + 1;
    if (S.adminLock.fails >= 5) { S.adminLock = { fails: 0, until: Date.now() + 15 * 60000 }; err.textContent = t('errLocked', { m: 15 }); }
    else err.textContent = t('errPwTries', { n: 5 - S.adminLock.fails });
    save(); return;
  }
  const u = findUserByLogin(id);
  if (!u || (await hashPw(u.salt, pw)) !== u.pw) { err.textContent = t('errLogin'); return; }
  S.session = { userId: u.id }; save(); go('#/home');
};

/* =================== HOME =================== */
function simChip() { return S.simToday ? '<span class="sim-chip">' + ic('calendar', 'sm') + esc(t('simShort')) + '</span>' : ''; }
function bellBtn(u) { const n = u.notif !== false ? unreadCount(u) : 0; return '<button class="icon-btn" data-act="go" data-to="#/bell" aria-label="' + esc(t('bell')) + '">' + ic('bell') + (n ? '<span class="dot"></span>' : '') + '</button>'; }
/* scrHome: js/home.js */
function progressPanel(u, opts) {
  const o = opts || {};
  const start = studentStart(u) || u.createdAt;
  const w1 = weightAvg(u, addDays(start, 6), 7) || u.profile.weight;
  const wn = weightAvg(u, today(), 7) || currentWeight(u);
  const a = bodySnapshot(u, w1, firstMeas(u)), b = bodySnapshot(u, wn, latestMeas(u));
  const goal = u.profile.goal;
  const rows = [
    ['weight7', a.weight, b.weight, t('kg'), 1, goal === 'gain' ? 1 : goal === 'lose' ? -1 : 0],
    ['waist', a.waist, b.waist, t('cm'), 1, -1],
    ['hips', a.hips, b.hips, t('cm'), 1, goal === 'gain' ? 0 : -1],
    ['bmi', a.bmi, b.bmi, '', 1, b.bmi && b.bmi < 21.7 ? 1 : -1],
    ['bf', a.bf, b.bf, '%', 0, -1],
    ['ffm', a.ffm, b.ffm, t('kg'), 1, 1],
    ['whtr', a.whtr, b.whtr, '', 2, -1]
  ];
  const tiles = rows.map((r) => {
    const [k, va, vb, unit, dec, dir] = r;
    let delta = '';
    if (va != null && vb != null) {
      const d = vb - va; const eps = dec === 2 ? 0.005 : 0.05;
      if (Math.abs(d) < eps) delta = '<span class="delta faint">—</span>';
      else { const good = dir === 0 ? null : (d > 0) === (dir > 0); delta = '<span class="delta ' + (good == null ? 'faint' : good ? 'good' : 'bad') + '">' + ic(d > 0 ? 'arrowUp' : 'arrowDown', 'sm') + fmtS(Math.abs(d), dec === 0 ? 1 : dec) + '</span>'; }
    }
    const show = (v) => (v == null ? '—' : (k === 'bf' ? '≈' + fmtS(v, 0) + '% <span class="tiny faint">±' + (b.bfErr || 3) + '</span>' : fmtS(v, dec) + (unit ? ' <span class="tiny faint">' + unit + '</span>' : '')));
    const cat = k === 'bmi' && b.bmiCat ? `<div class="tiny ${b.bmiCat === 'bmiNormal' ? 'good-t' : 'warn-t'}" style="font-weight:650">${t(b.bmiCat)}</div>` : k === 'bf' && b.bfCat ? `<div class="tiny muted" style="font-weight:650">${t(b.bfCat)}</div>` : k === 'whtr' && b.whtrCat ? `<div class="tiny ${b.whtrCat === 'whtrOk' ? 'good-t' : 'warn-t'}" style="font-weight:650">${t(b.whtrCat)}</div>` : '';
    return `<div class="metric"><div class="label">${t('pm_' + k)}</div><div class="v num">${show(vb)} ${delta}</div>${cat}<div class="from num">${t('week1')}: ${va == null ? '—' : (k === 'bf' ? '≈' + fmtS(va, 0) + '%' : fmtS(va, dec))}</div></div>`;
  }).join('');
  const tr = weightTrend(u, 0);
  const acts = o.acts ? `<div class="bd-acts"><button class="btn sm" data-act="wLog">${ic('plus', 'sm')} ${t('bd_addW')}</button><button class="btn sm ghost" data-act="bodyAdd">${ic('plus', 'sm')} ${t('bd_addM')}</button>${o.more ? `<button class="btn sm line" data-act="go" data-to="#/body">${t('bd_all')} ${ic('chev', 'sm')}</button>` : ''}</div>` : '';
  const hint = o.acts && b.bf == null ? `<div class="recovery-note" style="margin:12px 0 0">${ic('scale', 'sm')}<div class="grow">${t('bd_measHint')}</div></div>` : '';
  return `<div class="card"><div class="card-h"><div><div class="label">${t('progressTitle')}</div><h3 style="margin-top:4px">${t('week1Now')}</h3></div>${ic('chart')}</div>${acts}<div class="metrics">${tiles}</div>${hint}`
    + (tr.pts.length > 1 ? `<div class="sep"></div><div class="label" style="margin-bottom:6px">${t('pr_wChart')}</div>${weightChart(tr)}` : '') + '</div>';
}
function bindCarousel() {
  const car = $('#bc-car'); if (!car) return;
  car.addEventListener('scroll', () => {
    const w = car.firstElementChild ? car.firstElementChild.offsetWidth + 12 : 1;
    const i = Math.round(car.scrollLeft / w); if (i === UI.carousel) return; UI.carousel = i;
    $$('#bc-dots i').forEach((d, k) => d.classList.toggle('on', k === i));
  }, { passive: true });
  if (UI.carousel) car.scrollLeft = UI.carousel * (car.firstElementChild.offsetWidth + 12);
}

/* =================== SUBSCRIPTION / CHAT =================== */
A.subscribe = () => {
  const u = me(); if (!u) return;
  const st = status(u);
  if (st === 'free') {
    if (BACKEND) u.request = { at: today(), ts: new Date().toISOString(), status: 'pending' };
    else S.requests.push({ id: rid('r'), userId: u.id, at: today(), status: 'pending' });
    u.chat.push({ from: 'u', text: t('subscribeMsg'), at: new Date().toISOString() });
    pushCoach('request'); save(); toast(t('requestSent'));
  } else if (st === 'pending') toast(t('requestAlready'));
  else if (st === 'overdue' || st === 'grace') { u.chat.push({ from: 'u', text: t('renewMsg'), at: new Date().toISOString() }); pushCoach('request'); save(); toast(t('requestSent')); }
  go('#/chat');
};
function waCard() {
  return `<a class="card solid wa" href="${WA_LINK}" target="_blank" rel="noopener" data-allow-default="1"><div class="ic">${ic('phone')}</div><div class="grow"><div class="label">WhatsApp</div><div style="font-weight:700;letter-spacing:-0.01em">${WA_NUMBER}</div></div>${ic('chev')}</a>`;
}
function scrChat(u) {
  const msgs = u.chat || [];
  return `<div class="view">
    <div class="subtop"><button class="icon-btn" data-act="back" data-to="#/profile">${ic('back')}</button><h2>${t('coachChat')}</h2></div>
    ${waCard()}
    <div class="chat full" id="chat">${msgs.length ? msgs.map((m) => `<div class="msg ${m.from === 'u' ? 'me' : 'them'}">${esc(m.text)}<span class="tm">${esc(fmtDate(m.at.slice(0, 10), { short: true }))} ${fmtTime(m.at)}</span></div>`).join('') : `<div class="empty"><div class="ic">${ic('chat')}</div>${t('chatEmpty')}</div>`}</div>
    <div class="composer"><input id="chat-in" placeholder="${esc(t('typeMsg'))}" data-enter="sendChat" autocomplete="off"><button class="icon-btn dark sm" data-act="sendChat" aria-label="${esc(t('send'))}">${ic('send', 'sm')}</button></div>
  </div>`;
}
A.sendChat = () => {
  const u = me(), i = $('#chat-in'); const v = i.value.trim(); if (!v) return;
  u.chat.push({ from: 'u', text: v, at: new Date().toISOString() }); pushCoach('chat', v); save(); render();
  setTimeout(() => { const c = $('#chat-in'); c && c.focus(); }, 30);
};

/* =================== BELL =================== */
const NOTE_IC = { broadcast: 'megaphone', promo: 'star', checkin: 'clip', payment: 'card', chat: 'chat', system: 'bell', approval: 'check' };
function scrBell(u) {
  const items = feed(u);
  return `<div class="view">
    <div class="subtop"><button class="icon-btn" data-act="back" data-to="#/home">${ic('back')}</button><h2>${t('bell')}</h2>${items.some((i) => i.unread) ? `<button class="btn sm ghost" data-act="readAll">${t('readAll')}</button>` : ''}</div>
    <div class="card">${items.length ? items.map((n) => `<div class="note${n.unread ? ' unread' : ''}" data-act="readNote" data-id="${esc(n.id)}" data-to="${esc(n.route || '')}">
      <div class="ic">${ic(NOTE_IC[n.kind] || 'bell', 'sm')}</div><div class="grow"><div class="tiny label" style="margin-bottom:3px">${t('nk_' + n.kind)}</div><div class="txt">${esc(n.text)}</div><div class="tiny faint" style="margin-top:4px">${esc(fmtDate(n.date, { wd: true }))}</div></div></div>`).join('')
      : `<div class="empty"><div class="ic">${ic('bell')}</div>${t('bellEmpty')}</div>`}</div>
  </div>`;
}
A.readNote = (el) => { const u = me(); if (!u) return; u.read = u.read || {}; u.read[el.dataset.id] = true; save(); if (el.dataset.to) go(el.dataset.to); else render(); };
A.readAll = () => { const u = me(); feed(u).forEach((i) => { u.read[i.id] = true; }); save(); render(); };

/* =================== WORKOUT =================== */
function scrWorkout(u) {
  const student = isStudent(u);
  const tabs = [['program', t('program')], ['cardio', t('cat_cardio')], ['history', t('history')]]; sesTidy(u);
  if (!tabs.some((x) => x[0] === UI.workTab)) UI.workTab = tabs[0][0];
  let body = '';
  if (UI.workTab === 'program') body = programTab(u);
  else if (UI.workTab === 'cardio') body = cardioTab(u);
  else body = historyTab(u);
  return `<div class="view">
    <div class="subtop"><h2 style="font-size:26px">${t('nav_workout')}</h2><button class="icon-btn dark" data-act="openCatalog" aria-label="${esc(t('addActivity'))}">${ic('plus')}</button></div>
    <div style="margin-bottom:14px">${seg('workTab', UI.workTab, tabs)}</div>
    ${body}
  </div>`;
}
A.workTab = (el) => { UI.workTab = el.dataset.v; render(); };
/* ---- program tab: week calendar → the selected day's plan → exercises in order ---- */
const isIsoDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
function wDate() { if (!isIsoDate(UI.wDate)) UI.wDate = today(); return UI.wDate; }
function weekStart(d) { return addDays(d, -weekday(d)); }
function programTab(u) {
  const p = prog(u), student = isStudent(u);
  if (!p || !p.days.length) return progMaker(u);
  const td = today(), sel = wDate(), ws = weekStart(sel);
  const cells = [0, 1, 2, 3, 4, 5, 6].map((i) => {
    const d = addDays(ws, i), pi = planIdx(u, d), plan = pi >= 0 ? dayAt(u, pi, d) : null;
    const doneN = plan ? plan.items.filter((it) => logFor(u, d, pi, it.exId)).length : 0;
    const any = dayLogs(u, d).length > 0;
    const st = plan && plan.items.length && doneN === plan.items.length ? ' done' : (any ? ' part' : '');
    return `<button class="d${plan ? ' train' : ''}${plan && plan.own && student ? ' own' : ''}${d === sel ? ' sel' : ''}${d === td ? ' now' : ''}${st}" data-act="wPick" data-d="${d}" aria-label="${esc(fmtDate(d, { wd: true }))}">${esc(tArr('wdShort')[i])}<b>${Number(d.slice(8))}</b><i class="mk">${st === ' done' ? ic('check', 'sm') : ''}</i></button>`;
  }).join('');
  const cal = `<div class="card cal hero"><div class="row between" style="margin-bottom:10px">
      <button class="icon-btn sm" data-act="wWeek" data-v="-7" aria-label="${esc(t('prevWeek'))}">${ic('chevL', 'sm')}</button>
      <div style="text-align:center"><div style="font-weight:700">${esc(fmtDate(ws, { short: true }))} – ${esc(fmtDate(addDays(ws, 6), { short: true }))}</div>${sel !== td ? `<button class="link tiny" data-act="wToday">${t('backToToday')}</button>` : `<div class="tiny muted">${t('weekSchedule')}</div>`}</div>
      <button class="icon-btn sm" data-act="wWeek" data-v="7" aria-label="${esc(t('nextWeek'))}">${ic('chev', 'sm')}</button></div>
    <div class="week">${cells}</div></div>`;
  const head = `<div class="row between prog-label"><div class="label">${ic(student ? 'users' : 'clip', 'sm')} ${t(student ? 'coachProg' : 'dayProg')}</div></div>`;
  return progMaker(u) + expAsk(u) + head + cal + dayPanel(u, sel) + volCard(u, ws);
}
/* ---- own program (users without a coach): the same plan view, built by themselves ---- */
function progMaker(u) {
  const own = (u.myProgram && u.myProgram.days) || [], sch = (u.myProgram && u.myProgram.schedule) || [], cd = coachDays(u), wd = tArr('wdShort');
  const coachN = cd.filter(Boolean).length;
  const rows = own.map((d, i) => { const ds = sch.map((x, k) => (x === i ? wd[k] : '')).filter(Boolean); return `<div class="pm-d"><span class="pill dark">${i + 1}</span><b class="grow">${esc(dayTitle(d, i))}</b><span class="tiny muted">${d.items.length} ${plural(d.items.length, 'exPl')} · ${ds.length ? ds.join(', ') : t('pm_noDay')}</span></div>`; }).join('');
  return `<div class="card pm-card"><div class="row between" style="gap:10px"><div class="grow"><div class="label">${ic('plus', 'sm')} ${t('pm_title')}</div><div class="tiny muted" style="margin-top:3px">${t(own.length ? 'pm_subHave' : 'pm_sub')}</div></div><button class="btn sm${own.length ? ' ghost' : ''}" data-act="pmOpen">${t(own.length ? 'pm_edit' : 'pm_create')}</button></div>
    ${coachN ? `<div class="pm-d"><span class="pill">${ic('users', 'sm')}</span><b class="grow">${t('coachProg')}</b><span class="tiny muted">${cd.map((d, k) => (d ? wd[k] : '')).filter(Boolean).join(', ')}</span></div>` : ''}${rows}</div>`;
}
/* "Create program": a first empty draft so the builder opens with something to fill */
A.pmOpen = () => { const p = ownProg(me()); if (!p.days.length) A.myAddDay(); go('#/workout/edit'); };
function myProgSetup() {
  return `<div class="card myprog-setup"><div class="ic-badge">${ic('dumbbell')}</div><div class="label" style="margin-top:12px">${t('dayProg')}</div><h2 style="margin:6px 0 6px;font-size:22px">${t('myProgSet')}</h2><p class="small muted" style="margin:0 0 16px">${t('myProgSetSub')}</p>
    <button class="btn block" data-act="go" data-to="#/workout/edit">${ic('plus', 'sm')} ${t('myProgBuild')}</button>
    <button class="btn block ghost" style="margin-top:8px" data-act="myTplPick">${ic('copy', 'sm')} ${t('myProgTpl')}</button></div>`;
}
/* starter: 2 days Mon/Thu, 3 → Mon/Wed/Fri, 4 → Mon/Tue/Thu/Fri, 5 → Mon–Fri, 6 → Mon–Sat */
const AUTO_WEEK = { 1: [0], 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
function autoSchedule(n) { const s = [-1, -1, -1, -1, -1, -1, -1]; (AUTO_WEEK[Math.min(n, 7)] || []).forEach((wd, i) => { s[wd] = i; }); return s; }
A.myTplPick = () => {
  const list = window.DEFAULT_TEMPLATES || [];
  openSheet(`<h2 style="margin-bottom:4px">${t('myProgTpl')}</h2><p class="small muted" style="margin:0 0 12px">${t('myProgTplSub')}</p>
    ${list.map((x, i) => `<div class="list-item tap" data-act="myTplUse" data-i="${i}"><div class="ic-sq">${ic('clip', 'sm')}</div><div class="grow"><b>${esc(x.name)}</b><div class="tiny muted">${x.days.length} ${plural(x.days.length, 'dayPl')} · ${esc(x.days.map((d) => d.name).join(', '))}</div></div>${ic('chev', 'sm')}</div>`).join('')}`);
};
A.myTplUse = (el) => {
  const u = me(), x = (window.DEFAULT_TEMPLATES || [])[Number(el.dataset.i)]; if (!x) return;
  const p = ownProg(u);
  if (p.days.length && !confirm(t('myProgReplace'))) return;
  p.days = JSON.parse(JSON.stringify(x.days)).map((d) => ({ name: d.name, items: d.items.map(fillItem) }));
  p.schedule = autoSchedule(p.days.length);
  const cd = coachDays(u);
  if (cd.some(Boolean)) { // students: put the template's days on weekdays the coach left free
    const free = [0, 1, 2, 3, 4, 5, 6].filter((wd) => !cd[wd]); p.schedule = [-1, -1, -1, -1, -1, -1, -1]; p.days.forEach((d, j) => { if (free[j] !== undefined) p.schedule[free[j]] = j; });
  } else u.planOv = {}; save(); closeSheet(); toast(t('myProgSaved'));
  if (parseHash().args[0] !== 'edit') go('#/workout/edit'); else render();
};
function scrMyProg(u) {
  AD.progCtx = 'self';
  const p = ownProg(u), student = isStudent(u), cd = coachDays(u);
  const sched = `<div class="card"><h3>${t('weekSchedule')}</h3><p class="tiny muted" style="margin:2px 0 10px">${t('myProgSchedSub')}</p><div class="myprog-week">${tArr('weekdays').map((w, i) => cd[i] ? `<label class="field" style="margin:0"><span>${esc(w)}</span><div class="input coach-slot">${ic('users', 'sm')} ${esc(cd[i].name || t('coachProg'))}</div></label>` : `<label class="field" style="margin:0"><span>${esc(w)}</span><select class="input" data-ch="schedSet" data-i="${i}"><option value="-1">${t('restDay')}</option>${p.days.map((d, j) => `<option value="${j}"${p.schedule[i] === j ? ' selected' : ''}>${esc(dayTitle(d, j))}</option>`).join('')}</select></label>`).join('')}</div></div>`;
  const days = p.days.map((d, i) => `<div class="card myprog-day"><div class="row" style="gap:8px;margin-bottom:10px"><span class="pill dark">${i + 1}</span><input class="input grow" data-ch="dayName" data-d="${i}" value="${esc(d.name || '')}" placeholder="${esc(t('dayN', { n: ordinal(i + 1) }))}"><button class="icon-btn sm" data-act="dupDay" data-d="${i}" aria-label="${esc(t('duplicate'))}">${ic('copy', 'sm')}</button><button class="icon-btn sm" data-act="delDay" data-d="${i}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>
      ${d.items.length ? `<div data-sort="prog" data-d="${i}">` + d.items.map((it, j) => { const e = ex(it.exId) || {}; const unit = e.cat === 'cardio' ? t('minShort') : e.cat === 'time' ? t('secShort') : ''; return `<div class="myprog-it srt-it" data-k="${j}">${srtH()}${exImg(e)}<div class="grow" style="min-width:0"><button class="link-plain ex-name" data-act="exPick" data-d="${i}" data-j="${j}">${esc(exName(e))}</button>
        <div class="myprog-nums"><input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="sets" value="${it.sets}" aria-label="${esc(t('sets'))}"><span>×</span><input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="repMin" value="${it.repMin}" aria-label="${esc(t('repMin'))}"><span>–</span><input class="input" inputmode="numeric" data-ch="itSet" data-d="${i}" data-j="${j}" data-k="repMax" value="${it.repMax}" aria-label="${esc(t('repMax'))}">${unit ? '<span class="tiny muted">' + unit + '</span>' : ''}${d.items.length > 1 ? ssSelect(i, j, it) : ''}</div></div>
        <button class="icon-btn sm" data-act="delIt" data-d="${i}" data-j="${j}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`; }).join('') + '</div>' : `<p class="small muted" style="margin:0 0 8px">${t('myProgNoEx')}</p>`}
      <button class="btn sm ghost" data-act="exPick" data-d="${i}" data-j="-1">${ic('plus', 'sm')} ${t('addExercise')}</button></div>`).join('');
  return `<div class="view">
    <div class="subtop"><button class="icon-btn" data-act="go" data-to="#/workout" aria-label="${esc(t('back'))}">${ic('back')}</button><h2 style="font-size:22px;flex:1;margin-left:10px">${t(student ? 'od_title' : 'myProgSet')}</h2></div>
    ${student ? `<div class="card solid od-note">${ic('users', 'sm')}<div class="small">${t('od_sub', { days: cd.map((d, i) => (d ? tArr('wdShort')[i] : '')).filter(Boolean).join(', ') || '—' })}</div></div>` : ''}
    <div class="card row between" style="gap:10px"><div class="grow"><b>${t('myProgTpl')}</b><div class="tiny muted">${t('myProgTplSub')}</div></div><button class="btn sm ghost" data-act="myTplPick">${ic('copy', 'sm')}</button></div>
    ${p.days.length ? '' : `<div class="card"><p class="small muted" style="margin:0">${t('myProgNoDays')}</p></div>`}
    ${days}
    <button class="btn block ghost" data-act="myAddDay">${ic('plus', 'sm')} ${t('addDay')}</button>
    ${p.days.length ? sched : ''}
    ${volSummary(prog(u), u)}
    <button class="btn block" style="margin-top:6px" data-act="myProgDone">${ic('check', 'sm')} ${t('myProgDone')}</button>
  </div>`;
}
/* a new day gets the first free weekday so it shows up in the week at once */
A.myAddDay = () => {
  const p = ownProg(me()); p.days.push({ name: '', items: [] });
  const cd = coachDays(me()), i = p.days.length - 1, pref = (AUTO_WEEK[i + 1] || []).concat([0, 1, 2, 3, 4, 5, 6]), wd = pref.find((d) => p.schedule[d] === -1 && !cd[d]);
  if (wd !== undefined) p.schedule[wd] = i;
  save(); render();
};
A.myProgDone = () => { save(); toast(t('myProgSaved')); UI.workTab = 'program'; UI.wDate = today(); go('#/workout'); };

/* set chips under an exercise: 60×10 · 60×9 … (cardio: minutes / km) */
function setChips(w) {
  const e = ex(w.exId) || {};
  if (e.cat === 'cardio') return [w.dur ? fmtS(w.dur) + ' ' + t('minShort') : '', w.dist ? fmtS(w.dist, 2) + ' ' + t('km') : ''].filter(Boolean).map((x) => `<span class="sc">${esc(x)}</span>`).join('');
  return (w.sets || []).map((s) => `<span class="sc">${e.cat === 'time' ? esc(s.reps) + ' ' + t('secShort') : (Number(s.kg) ? (e.cat === 'bodyweight' ? '+' : '') + fmtS(s.kg, 2) + '<i>×</i>' : '') + esc(s.reps)}${dropText(s)}</span>`).join('') + varPill(w) + (w.warm && w.warm.length ? `<span class="sc wu">${t('wu_chip', { n: w.warm.length })}</span>` : '');
}
function lastSessionDate(u, dayIdx, before) {
  const ds = (u.workouts || []).filter((w) => w.dayIdx === dayIdx && w.date < before).map((w) => w.date).sort();
  return ds.length ? ds[ds.length - 1] : null;
}
function dayPanel(u, date) {
  const start = date === today() ? sesBtn(u) : '', td = today(), plan = todaysPlan(u, date), future = date > td;
  const changed = u.planOv && u.planOv[date] !== undefined;
  const extra = dayLogs(u, date).filter((w) => !plan || w.dayIdx !== plan.idx);
  const head = `<div class="row between" style="margin:6px 2px 10px;align-items:flex-end"><div><div class="label">${esc(fmtDate(date, { wd: true }))}${date === td ? ' · ' + t('today') : ''}</div><h2 style="margin-top:4px;font-size:22px">${plan ? esc(dayTitle(plan.day, plan.idx)) : t('restDay')}</h2></div><div class="row" style="gap:6px">${plan && plan.day.own && isStudent(u) ? '<span class="pill od">' + t('od_pill') + '</span>' : ''}${changed ? '<span class="pill">' + t('planChanged') + '</span>' : ''}${plan && plan.shifted ? '<span class="pill warn">' + t('wk_moved') + '</span>' : ''}</div></div>`;
  const acts = prog(u).days.length ? `<div class="day-acts"><button class="btn sm line" data-act="wPickPlan">${ic('swap', 'sm')} ${t('pp_btn')}</button></div>` : '';
  if (!plan) return (extra.length ? head.replace(t('restDay'), t('wk_extra')) : head.replace('<h2 style="margin-top:4px;font-size:22px">', '<h2 style="margin-top:4px;font-size:18px">'))
    + (extra.length ? '' : `<div class="card rest-row">${ic('moon', 'sm')}<span class="small muted grow">${t('restDaySub')}</span></div>`) + start + acts
    + (extra.length ? mixList(u, date, null, [], extra, null) : '') + extraHtml(u, [], date);
  const items = plan.day.items;
  const logs = items.map((it) => logFor(u, date, plan.idx, it.exId));
  const done = logs.filter(Boolean);
  const nSets = sum(done.map((w) => (w.sets || []).length)), planSets = sum(items.map((it) => Number(it.sets) || 0));
  const all = items.length && done.length === items.length;
  const vs = all ? dayProgPill(u, done) : '';
  const musLine = dayMuscles(u, plan, date, done);
  const summary = `<div class="card wsum${all ? ' all' : ''}">
      <div class="row" style="gap:14px"><div class="ring-big">${ring(items.length ? done.length / items.length : 0, 64)}<b class="num">${done.length}/${items.length}</b></div>
        <div class="grow"><div class="label">${all ? t('workoutDone') : (future ? t('planned') : t('progressDay'))}</div>
          <div style="font-weight:700;margin-top:4px">${all ? t('workoutDoneSub') : future ? t('futureDay') : (done.length ? t('doneOf', { a: done.length, b: items.length }) : t('tapToLog'))}</div>${vs ? '<div style="margin-top:6px">' + vs + '</div>' : ''}</div>${all ? `<div class="ic-badge">${ic('flame')}</div>` : ''}</div>
      ${musLine}
    </div>`;
  const ssOrd = dayOrder(u, plan);
  const planRow = (j, pos) => { const it = items[j];
    const e = ex(it.exId), w = logs[j], rec = recommend(u, it.exId, it, date);
    const prev = exHistory(u, it.exId, date, lastVar(u, it.exId, date)).slice(-1)[0];
    const tag = ssTag(items, it, ssOrd), target = it.sets + ' × ' + it.repMin + '–' + it.repMax + (rec.kg ? ' · ' + fmtS(rec.kg) + ' ' + t('kg') : (rec.bodyweight ? ' · ' + t('bodyweight') : ''));
    const below = w ? `<div class="set-chips">${setChips(w)}</div>${progBits(u, w)}`
      : `<div class="tiny faint" style="margin-top:3px">${esc(prev ? lastText(prev) : t('lastNone'))}</div>`;
    return `<div class="ex-row srt-it${w ? ' done' : ''}${tag ? ' in-ss' : ''}" data-k="${pos}" data-act="go" data-to="#/log/${plan.idx}/${j}/${date}">${srtH()}<div class="ex-num">${w ? ic('check', 'sm') : pos + 1}</div>${exImg(e)}<div class="grow"><div class="ex-name">${tag ? `<span class="ss-tag">${tag}</span> ` : ''}${esc(exName(e))}${it.own && it.addK != null ? ` <span class="pill od">${t('ap_mine')}</span>` : ''}</div><div class="small muted">${esc(target)}</div>${it.swapFrom ? `<div class="tiny muted">${ic('swap', 'sm')} ${esc(t('sw_from', { ex: exName(ex(it.swapFrom)) }))}</div>` : ''}${below}</div>${!w ? `<button class="icon-btn sm sw-btn" data-act="daySwap" data-d="${plan.idx}" data-j="${j}" data-date="${date}" aria-label="${esc(t('sw_title'))}">${ic('swap', 'sm')}</button>` : ''}${it.own && it.addK != null && !w ? `<button class="icon-btn sm" data-act="dayAddDel" data-d="${plan.idx}" data-k="${it.addK}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button>` : ic('chev')}</div>`;
  };
  return head + summary + start + acts + mixList(u, date, plan, dayOrder(u, plan), extra, planRow) + extraHtml(u, [], date);
}
/* one list for the day: the plan's exercises and the ones added by hand, in the order the user dragged them
   (u.dayMix = { date: ['p:exId' | 'x:workoutId', …] }; rows not in it keep their default place) */
function mixList(u, date, plan, planOrder, extra, planRow) {
  const rows = planOrder.map((j) => ({ key: 'p:' + plan.day.items[j].exId, j })).concat(extra.map((w) => ({ key: 'x:' + w.id, w })));
  const mix = (u.dayMix && u.dayMix[date]) || [];
  const at = (r, i) => { const k = mix.indexOf(r.key); return k < 0 ? 1e3 + i : k; };
  const ord = rows.map((r, i) => ({ r, s: at(r, i), i })).sort((a, b) => a.s - b.s || a.i - b.i).map((x) => x.r);
  const html = ord.map((r, pos) => (r.w ? extraRow(u, r.w, pos) : planRow(r.j, pos))).join('');
  return `<div class="card ex-list" data-sort="mix" data-date="${date}" data-pd="${plan ? plan.idx : -1}" data-keys="${esc(ord.map((r) => r.key).join('|'))}" data-js="${ord.map((r) => (r.w ? '-' : r.j)).join('|')}">${html}</div>`;
}
function extraRow(u, w, pos) {
  const e = ex(w.exId);
  return `<div class="ex-row srt-it done" data-k="${pos}" data-act="go" data-to="${logLink(u, w)}">${srtH()}<div class="ex-num">${ic('check', 'sm')}</div>${exImg(e)}<div class="grow"><div class="ex-name">${esc(exName(e))} <span class="pill od">${t('ap_mine')}</span></div><div class="set-chips">${setChips(w)}</div>${progBits(u, w)}</div>${ic('chev')}</div>`;
}
SORT.mix = (list, order) => {
  const u = me(), date = list.dataset.date, keys = list.dataset.keys.split('|'), js = list.dataset.js.split('|');
  u.dayMix = u.dayMix || {};
  u.dayMix[date] = order.map((k) => keys[k]).filter(Boolean);
  Object.keys(u.dayMix).forEach((d) => { if (d < addDays(today(), -60)) delete u.dayMix[d]; });
  const pd = Number(list.dataset.pd), pj = order.map((k) => js[k]).filter((j) => j !== '-' && j != null).map(Number);
  if (pd >= 0 && pj.length) planReorder(u, pd, pj);
  save(); render();
};
/* the order a day's exercises are shown in (item indexes). Own days (non-students, a student's own drafts):
   the items themselves move. The coach's days are the coach's: a student's order is kept in u.dayOrder = { dayIdx: [exId…] } */
function dayOrder(u, plan) {
  const items = plan.day.items, idx = items.map((_, j) => j), o = u.dayOrder && u.dayOrder[plan.idx];
  if (!o || plan.day.own || !isStudent(u)) return idx;
  const pos = (j) => { const k = o.indexOf(items[j].dFrom || items[j].exId); return k < 0 ? 1e3 + j : k; };
  return idx.sort((a, b) => pos(a) - pos(b));
}
SORT.day = (list, order) => { planReorder(me(), Number(list.dataset.d), order); save(); render(); };
function planReorder(u, i, order) {
  const p = prog(u), day = p.days[i]; if (!day) return;
  if (day.own || !isStudent(u)) {
    const own = ownProg(u), od = own.days[i - (isStudent(u) ? p.ownBase || 0 : 0)]; if (!od) return;
    od.items = order.map((k) => od.items[k]).filter(Boolean);
  } else { u.dayOrder = u.dayOrder || {}; u.dayOrder[i] = order.map((k) => day.items[k] && day.items[k].exId).filter(Boolean); }
}
/* the day's muscles: sets today (done / planned), where the week stands for it (planned vs the recommended range)
   and when it is trained next (recovery gap) */
function dayMuscles(u, plan, date, done) {
  const dv = dayVol(plan.day), dn = {}; done.forEach((w) => addSets(dn, actKey(w), (w.sets || []).length));
  const mus = VOL_GROUPS.filter((g) => (dv[g.id] || 0) >= 1).sort((a, b) => dv[b.id] - dv[a.id]); if (!mus.length) return '';
  const wv = weekVol(u, weekMon(date)), wd = tArr('wdShort');
  const rows = mus.map((g) => {
    const R = volRange(u, g.id), wk = r1(wv.plan[g.id] || 0), st = volStatus(wk, R);
    let nx = null; for (let i = 1; i <= 7 && !nx; i++) { const d = addDays(date, i), tp = todaysPlan(u, d); if (tp && (dayVol(tp.day)[g.id] || 0) >= 1) nx = { d, n: i }; }
    const today_ = r1(dv[g.id]), got = r1(dn[g.id] || 0);
    return `<div class="dm-r"><div class="row between"><b>${esc(vgName(g.id))}</b><span class="num">${done.length ? `<b>${fmtS(Math.min(got, today_))}</b>/` : ''}${fmtS(today_)} ${t('vo_sets')}</span></div>
      <div class="dm-s"><span class="vo-fq ${st === 'ok' ? 'ok' : 'lo'}">${t('dm_week', { n: fmtS(wk), a: R.min, b: R.max })}</span><span>${nx ? t('dm_next', { d: wd[weekday(nx.d)], n: nx.n }) : t('dm_noNext')}</span></div></div>`;
  }).join('');
  return `<div class="dm-line"><span class="label">${t('ds_muscles')}</span><div class="dm-rows">${rows}</div></div>`;
}
/* the student's own exercises on this day: logged next to the coach's plan, never counted in the plan's % */
function extraHtml(u, list, date) {
  const canAdd = date <= today();
  if (!list.length && !canAdd) return '';
  const btn = canAdd ? `<button class="btn ghost block" data-act="ownExAdd" data-d="${date}">${ic('plus', 'sm')} ${t('ownExAdd')}</button>` : '';
  if (!list.length) return `<div style="margin:0 0 14px">${btn}</div>`;
  return `<div class="card">${list.map((w) => { const e = ex(w.exId); return `<div class="ex-row" data-act="go" data-to="${logLink(u, w)}">${exImg(e)}<div class="grow"><div class="ex-name">${esc(exName(e))}</div><div class="set-chips">${setChips(w)}</div>${progBits(u, w)}</div>${ic('chev')}</div>`; }).join('')}${btn ? `<div style="margin-top:10px">${btn}</div>` : ''}</div>`;
}
/* under a logged exercise: the bar and % against the last time this exercise was done (any day, any plan) */
function progBits(u, w) {
  const prev = exHistory(u, w.exId, w.date, w).slice(-1)[0]; if (!prev) return '';
  const dp = deltaPill(w, prev);
  return dp ? '<div class="dp-row">' + dp + '</div>' : '';
}
/* where tapping a saved entry leads: the plan's log screen for that date, or the free log */
function logLink(u, w) {
  const d = w.dayIdx != null && dayAt(u, w.dayIdx, w.date);
  const j = d ? d.items.findIndex((it) => it.exId === w.exId) : -1;
  return j >= 0 ? '#/log/' + w.dayIdx + '/' + j + '/' + w.date : '#/flog/' + w.exId + '/' + w.date;
}
function scrDay(u) { UI.workTab = 'program'; return scrWorkout(u); } // old #/workout/day/N links
A.openDay = (el) => { UI.wDate = el.dataset.d || today(); UI.workTab = 'program'; go('#/workout'); };
A.wPick = (el) => { UI.wDate = el.dataset.d; render(); };
A.wWeek = (el) => { UI.wDate = addDays(wDate(), Number(el.dataset.v)); render(); };
A.wToday = () => { UI.wDate = today(); render(); };
A.wMove = () => {
  const u = me(), from = wDate(), idx = planIdx(u, from); if (idx < 0) return;
  const ws = weekStart(from), hasLogs = dayLogs(u, from, idx).length > 0;
  const opts = [];
  for (let i = 0; i < 14; i++) { const d = addDays(ws, i); if (d !== from) opts.push(d); }
  openSheet(`<h2 style="margin-bottom:4px">${t('moveTitle')}</h2><p class="small muted" style="margin:0 0 12px">${esc(dayTitle(prog(u).days[idx], idx))} · ${esc(fmtDate(from, { wd: true }))}</p>
    ${hasLogs ? `<p class="tiny muted" style="margin:-4px 0 10px">${t('moveHasLogs')}</p>` : ''}
    ${opts.map((d) => { const pi = planIdx(u, d); return `<div class="list-item tap" data-act="wMoveTo" data-d="${d}"><div class="grow"><div style="font-weight:650">${esc(fmtDate(d, { wd: true }))}${d === today() ? ' · ' + t('today') : ''}</div><div class="tiny muted">${pi >= 0 ? esc(dayTitle(prog(u).days[pi], pi)) + ' — ' + t('willReplace') : t('restDay')}</div></div>${ic('arrowRight', 'sm')}</div>`; }).join('')}`);
};
A.wMoveTo = (el) => {
  const u = me(), from = wDate(), to = el.dataset.d, idx = planIdx(u, from); if (idx < 0 || !isIsoDate(to)) return;
  setPlanOv(u, to, idx); setPlanOv(u, from, -1); save(); closeSheet();
  UI.wDate = to; toast(t('movedTo', { d: fmtDate(to, { wd: true }) })); render();
};
A.wPickPlan = () => {
  const u = me(), d = wDate(), cur = planIdx(u, d), p = prog(u), ov = u.planOv && u.planOv[d] !== undefined, has = dayLogs(u, d).length;
  let auto = -1; if (ov) { const keep = u.planOv[d]; delete u.planOv[d]; auto = planIdx(u, d); u.planOv[d] = keep; } else auto = cur;
  openSheet(`<h2 style="margin-bottom:4px">${t('pickPlanTitle')}</h2><p class="small muted" style="margin:0 0 12px">${esc(fmtDate(d, { wd: true }))}</p>
    <div class="list-item tap" data-act="wReset"><div class="grow"><div style="font-weight:650">${t('pp_auto')}</div><div class="tiny muted">${auto >= 0 ? esc(dayTitle(p.days[auto], auto)) : (has ? t('pp_mine') : t('restDay'))} · ${t('pp_autoSub')}</div></div>${!ov ? '<span class="check on">' + ic('check', 'sm') + '</span>' : ic('chev', 'sm')}</div>
    ${p.days.map((day, i) => `<div class="list-item tap" data-act="wSetPlan" data-i="${i}"><div class="grow"><div style="font-weight:650">${esc(dayTitle(day, i))}</div><div class="tiny muted">${day.items.length} ${plural(day.items.length, 'exPl')}${day.items.length ? ' · ' + esc(day.items.slice(0, 3).map((it) => exName(ex(it.exId))).join(', ')) + (day.items.length > 3 ? '…' : '') : ''}</div></div>${ov && i === cur ? '<span class="check on">' + ic('check', 'sm') + '</span>' : ic('chev', 'sm')}</div>`).join('')}
    <div class="list-item tap" data-act="wSetPlan" data-i="-1"><div class="grow"><div style="font-weight:650">${has ? t('pp_mine') : t('restDay')}</div><div class="tiny muted">${has ? t('pp_mineSub') : t('makeRest')}</div></div>${ov && cur < 0 ? '<span class="check on">' + ic('check', 'sm') + '</span>' : ic('moon', 'sm')}</div>`);
};
A.wSetPlan = (el) => { const u = me(); u.planOv = u.planOv || {}; u.planOv[wDate()] = Number(el.dataset.i); save(); closeSheet(); toast(t('planSet')); render(); };
A.wReset = () => { const u = me(); if (u.planOv) delete u.planOv[wDate()]; save(); closeSheet(); render(); };
/* today's target, set by set: '60 kq × 10 · 9 · 9' (or '60×10, 57,5×9' when weights differ) */
function recoText(rec) {
  const plan = rec.plan || [{ kg: rec.kg, reps: rec.reps }];
  const reps = plan.map((p) => p.reps).join(' · ');
  if (rec.bodyweight) return t('recoToday') + ': ' + reps + ' ' + t(rec.time ? 'secShort' : 'repsShort');
  if (!rec.kg) return t('recoToday') + ': ' + t('recoFirst', { r: rec.repMin || rec.reps });
  const same = plan.every((p) => Number(p.kg) === Number(plan[0].kg));
  return t('recoToday') + ': ' + (same ? fmtS(plan[0].kg, 2) + ' ' + t('kg') + ' × ' + reps : plan.map((p) => fmtS(p.kg, 2) + '×' + p.reps).join(', '));
}
function lastText(w) {
  if (!w) return t('lastNone');
  const kgs = w.sets.map((s) => Number(s.kg) || 0); const same = kgs.every((k) => k === kgs[0]);
  if (!kgs[0]) return t('lastTime') + ': ' + w.sets.map((s) => s.reps).join(', ') + ' ' + t('repsShort');
  if ((ex(w.exId) || {}).cat === 'bodyweight') return t('lastTime') + ': ' + w.sets.map((s) => (Number(s.kg) ? '+' + fmtS(s.kg, 2) + '×' : '') + s.reps).join(', ');
  return t('lastTime') + ': ' + (same ? fmtS(kgs[0], 2) + ' ' + t('kg') + ' × ' + w.sets.map((s) => s.reps).join(',') : w.sets.map((s) => fmtS(s.kg, 2) + '×' + s.reps).join(', '));
}
function initLog(key, u, exId, cfg, dayIdx, date) {
  const td = date || today();
  if (UI.log && UI.log.key === key && UI.log.date === td && UI.log.exId === exId) return UI.log;
  logStash(); const kept = logUnstash(key, td, exId); if (kept) { UI.log = kept; return kept; }
  const e = ex(exId);
  const existing = logFor(u, td, dayIdx, exId);
  const v = existing ? { fo: existing.fo || '', gr: existing.gr || '' } : lastVar(u, exId, td), g = e && e.cat === 'cardio' ? [] : suggest(u, exId, cfg, td, v);
  let sets;
  if (existing) {
    sets = (existing.sets || []).map((s, i) => Object.assign({ sr: g[i] ? g[i].reps : '', sk: g[i] ? g[i].kg : '' }, s, s.drops ? { drops: s.drops.map((d) => Object.assign({}, d)) } : null));
    if (SES.on && td === today()) for (let i = sets.length; i < g.length; i++) sets.push(ghostSet(g[i])); // the rest of the exercise is still ahead
  } else sets = g.map(ghostSet);
  UI.log = { key, date: td, exId, dayIdx, sets, cfg, fo: v.fo, gr: v.gr, saved: !!existing, warm: ((existing && existing.warm) || []).map((s) => Object.assign({ done: true }, s)), feel: existing ? existing.feel : 'normal', comment: existing ? existing.comment || '' : '', dur: existing ? existing.dur : '', dist: existing ? existing.dist : '', existing: !!existing, cat: e ? e.cat : 'strength', tRir: cfg && cfg.rir != null ? cfg.rir : null, tRest: cfg && cfg.rest ? Number(cfg.rest) : null, cLoad: cfg && Number(cfg.load) > 0 ? Number(cfg.load) : null };
  return UI.log;
}
function scrLog(u, dayIdx, itemIdx, date) {
  const d = isIsoDate(date) ? date : today(), day = dayAt(u, dayIdx, d), it = day && day.items[itemIdx];
  if (!it) return scrWorkout(u);
  const e = ex(it.exId); const L = initLog('p' + dayIdx + '_' + itemIdx, u, it.exId, it, dayIdx, d);
  const rec = recommend(u, it.exId, it, d, L);
  const nav = { i: itemIdx, n: day.items.length, prev: itemIdx > 0 ? '#/log/' + dayIdx + '/' + (itemIdx - 1) + '/' + d : null, next: itemIdx < day.items.length - 1 ? '#/log/' + dayIdx + '/' + (itemIdx + 1) + '/' + d : null };
  return logScreen(u, e, L, { title: exName(e), sub: dayTitle(day, dayIdx), presc: it.sets + ' × ' + it.repMin + '–' + it.repMax + (it.rir != null ? ' @ ' + it.rir + ' RIR' : ''), rec, back: sesBack(d), nav, ss: ssBanner(u, dayIdx, itemIdx, d) });
}
function scrFreeLog(u, exId, date) {
  const e = ex(exId); if (!e) return scrWorkout(u);
  const d = isIsoDate(date) ? date : today();
  const L = initLog('f' + exId, u, exId, null, null, d);
  const last = exHistory(u, exId, d, L).slice(-1)[0];
  return logScreen(u, e, L, { title: exName(e), presc: t('cat_' + e.cat), rec: null, last, back: sesBack(d) });
}
/* minutes / km, or the table of sets (log screen and session page) */
function setTable(e, L, last) {
  const cardio = e.cat === 'cardio', bw = e.cat === 'bodyweight', tm = e.cat === 'time';
  let table = '';
  if (cardio) {
    table = `<div class="grid2"><label class="field"><span>${t('durationMin')}</span><input class="input" inputmode="decimal" data-in="logField" data-k="dur" value="${esc(inNum(L.dur))}"></label><label class="field"><span>${t('distanceKm')}</span><input class="input" inputmode="decimal" data-in="logField" data-k="dist" value="${esc(inNum(L.dist))}"></label></div>`;
  } else {
    const lastS = last && last.sets ? last.sets : [];
    const beat = (s, i) => { const ls = lastS[Math.min(i, lastS.length - 1)]; if (!s.done || !ls) return false; const k = num(s.kg) || 0, r = num(s.reps) || 0, lk = Number(ls.kg) || 0, lr = Number(ls.reps) || 0; return k > lk + 0.01 || (Math.abs(k - lk) < 0.01 && r > lr); };
    table = `<table class="sets"><thead><tr><th>#</th><th>${tm ? t('seconds') : t('reps')}</th>${tm ? '' : '<th>' + (bw ? t('addKgShort') : t('kg')) + '</th>'}${tm ? '' : '<th>RIR</th>'}<th>✓</th></tr></thead><tbody>
      ${L.sets.map((s, i) => `<tr class="${s.done ? 'done' : ''}"><td>${i + 1}${beat(s, i) ? '<span class="beat" title="' + esc(t('pl_beat')) + '">▲</span>' : ''}</td><td><input class="input" inputmode="numeric" data-in="setField" data-i="${i}" data-k="reps" value="${esc(s.reps)}" placeholder="${esc(s.sr != null ? s.sr : '')}"></td>${tm ? '' : `<td><input class="input" inputmode="decimal" data-in="setField" data-i="${i}" data-k="kg" value="${esc(inNum(s.kg))}" placeholder="${esc(s.sk ? inNum(s.sk) : bw ? '0' : '')}"></td>`}${tm ? '' : `<td><input class="input rir" inputmode="numeric" data-in="setField" data-i="${i}" data-k="rir" value="${esc(s.rir != null ? s.rir : '')}" placeholder="${L.tRir != null ? L.tRir : '–'}"></td>`}<td><button class="check${s.done ? ' on' : ''}" data-act="setDone" data-i="${i}" aria-label="ok">${ic('check', 'sm')}</button></td></tr>${tm ? '' : dropRows(s, i)}`).join('')}
    </tbody></table>
    ${bw ? `<p class="tiny muted" style="margin:8px 2px 0">${t('addKgHint')}</p>` : ''}
    <div class="row" style="margin-top:6px"><button class="btn sm ghost" data-act="addSet">${ic('plus', 'sm')} ${t('addSet')}</button>${tm ? '' : `<button class="btn sm ghost" data-act="dropAdd">${ic('plus', 'sm')} ${t('ds_add')}</button>`}${L.sets.length > 1 ? `<button class="btn sm line" data-act="delSet">${ic('minus', 'sm')}</button>` : ''}</div>`;
  }
  return table;
}
function logDelta(L, last) {
  if (!last) return '';
  const dp = deltaPill(logNow(L), last, !L.sets.every((s) => s.done)); return dp ? `<div class="dp-row">${dp}${progI()}</div>` : '';
}
function logScreen(u, e, L, o) {
  const cardio = e.cat === 'cardio', bw = e.cat === 'bodyweight', tm = e.cat === 'time';
  const last = o.rec ? o.rec.last : o.last;
  const table = setTable(e, L, last);
  const isToday = L.date === today(), future = L.date > today();
  const lastChips = last && !cardio ? `<div class="set-chips" style="margin-top:8px">${setChips(last)}</div>` : '';
  return `<div class="view">
    <div class="subtop"><button class="icon-btn" data-act="back" data-to="${o.back}">${ic('back')}</button><div class="grow" style="min-width:0"><h2>${esc(o.title)}</h2>${o.sub ? `<div class="tiny muted">${esc(o.sub)}${o.nav ? ' · ' + (o.nav.i + 1) + '/' + o.nav.n : ''}</div>` : ''}</div></div>
    ${o.ss || ''}
    ${exImg(e, 'lg')}
    ${musStrip(e)}
    ${(() => { const nd = L.sets.filter((x) => x.done).length; return cardio ? '' : `<div class="lg-prog"><span class="tr"><i style="width:${L.sets.length ? (nd / L.sets.length * 100).toFixed(0) : 0}%"></i></span><span class="tiny muted num">${t('pl_setsDone', { a: nd, b: L.sets.length })}</span></div>`; })()}
    ${L.cLoad ? `<div class="cload">${fmtS(L.cLoad, 2)} ${t('kg')} — ${t('pl_setByCoach')}</div>` : ''}
    ${!cardio ? `<div class="lg-acts"><button class="chip" data-act="exNote">${ic('edit', 'sm')} ${t('pl_note')}</button><button class="chip" data-act="exSwap">⇄ ${t('pl_swap')}</button><button class="chip" data-act="fcNew">${ic('play', 'sm')} ${t('pl_form')}</button><button class="chip" data-act="exHist">${ic('chart', 'sm')} ${t('pl_hist')}</button>${tm || bw ? '' : `<button class="chip" data-act="plates">${ic('dumbbell', 'sm')} ${t('pl_plates')}</button>`}</div>` : ''}
    ${varHtml(u, e, L)}
    ${u.exNotes && u.exNotes[L.exId] ? `<div class="exnote tap" data-act="exNote">${ic('edit', 'sm')} ${esc(u.exNotes[L.exId])}</div>` : ''}
    <div class="row between" style="margin:14px 2px 12px;gap:8px;flex-wrap:wrap"><span class="label">${esc(o.presc)}</span><span class="row" style="gap:6px">${!isToday ? '<span class="pill">' + ic('calendar', 'sm') + esc(fmtDate(L.date, { short: true })) + '</span>' : ''}${L.existing ? '<span class="pill good">' + t(isToday ? 'savedToday' : 'saved') + '</span>' : ''}</span></div>
    ${o.rec ? `<div class="reco" style="margin-bottom:14px"><div class="l1">${esc(recoText(o.rec))}</div><div class="l2">${esc(last ? t('lastTime') + ' · ' + fmtDate(last.date, { short: true }) : t('lastNone'))}</div>${lastChips ? lastChips.replace('set-chips', 'set-chips inv') : ''}<div class="l2" style="margin-top:6px">${esc(t('why_' + o.rec.reason, { min: o.rec.repMin, max: o.rec.repMax }))}</div></div>` : (!cardio ? `<div class="card solid" style="padding:12px 14px"><div class="small">${esc(last ? t('lastTime') + ' · ' + fmtDate(last.date, { short: true }) : t('lastNone'))}</div>${lastChips}</div>` : '')}
    ${!cardio && isToday ? (() => { const sec = restSecs(L.exId, L.tRest); return `<div class="rt-row"><span class="rt-ic">${ic('timer', 'sm')}</span><div class="grow"><b class="small">${t(Number(L.tRest) > 0 ? 'rt_coach' : sec >= 180 ? 'rt_big' : 'rt_small')}${Number(L.tRest) > 0 ? ': ' + restClock(sec) : ''}</b><div class="tiny muted">${t('rt_auto')}</div></div><button class="btn xs ghost" data-act="restGo">${t('rt_start')}</button></div>`; })() : ''}
    <div class="card">${warmHtml(L)}${table}${cardio ? cdLogKcal(u, L) : logDelta(L, last)}</div>
    <div class="card">
      <div class="label" style="margin-bottom:10px">${t(cardio ? 'cd_int' : 'howFelt')}</div>
      ${seg('logFeel', L.feel, cardio ? [['easy', t('cd_easy')], ['normal', t('cd_normal')], ['hard', t('cd_hard')]] : [['easy', t('easy')], ['normal', t('normal')], ['hard', t('hard')]])}
      <label class="field" style="margin:14px 0 0"><span>${t('comment')}</span><textarea class="input" data-in="logField" data-k="comment" placeholder="${esc(t('commentPh'))}">${esc(L.comment)}</textarea></label>
    </div>
    ${future ? `<p class="small muted" style="text-align:center">${t('futureDay')}</p><button class="btn block" disabled>${t('save')}</button>`
      : `<button class="btn block" data-act="saveLog">${t('save')}${!cardio && L.sets.some((s) => s.done) && setsToSave(L).length < L.sets.length ? ' · ' + setsToSave(L).length + ' ' + plural(setsToSave(L).length, 'setPl') : ''}</button>`}
    ${exProgCard(u, e, o.presc)}
    ${L.existing && !future ? `<button class="btn block line" style="margin-top:10px" data-act="delLog">${ic('trash', 'sm')} ${t('deleteEntry')}</button>` : ''}
    ${o.nav && (o.nav.prev || o.nav.next) ? `<div class="row between" style="margin-top:14px">${o.nav.prev ? `<button class="btn sm ghost" data-act="go" data-to="${o.nav.prev}">${ic('chevL', 'sm')} ${t('prevEx')}</button>` : '<span></span>'}${o.nav.next ? `<button class="btn sm ghost" data-act="go" data-to="${o.nav.next}">${t('nextEx')} ${ic('chev', 'sm')}</button>` : ''}</div>` : ''}
  </div>`;
}
/* the exercise's own progress: top set per session (load / reps up), best set, change since the first session */
function exProgCard(u, e, presc) {
  if (!e || e.cat === 'cardio' || e.cat === 'time') return '';
  const ss = liftSessions(u, e.id, null, UI.log || null).filter((x) => x.date <= today()); if (!ss.some((x) => x.kg > 0) || ss.length < 2) return '';
  const best = ss.slice().sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0], f = ss[0], l = ss[ss.length - 1], d = l.kg - f.kg;
  return `<div class="card ex-prog" style="margin-top:14px"><div class="row between" style="margin-bottom:8px"><span class="label">${t('progress')}</span><span class="tiny muted">${t('rv_liftSub', { n: ss.length })}</span></div>
    ${liftChart(ss.slice(-12), '')}
    <div class="row between small" style="margin-top:8px"><span class="muted">${t('rv_bestEver')}</span><b class="num">${fmtS(best.kg, 1)} ${t('kg')} × ${best.reps}</b></div>
    <div class="row between small" style="margin-top:4px"><span class="muted">${t('rv_sinceFirst')}</span><b class="num ${d > 0 ? 'good-t' : d < 0 ? 'bad' : ''}">${d > 0 ? '+' : d < 0 ? '−' : ''}${fmtS(Math.abs(d), 1)} ${t('kg')}</b></div></div>`;
}
const fmtClock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
IN.setField = (el) => { const i = Number(el.dataset.i), s = UI.log.sets[i]; s[el.dataset.k] = el.value; if (el.dataset.k !== 'rir') s['a' + el.dataset.k] = false; if (el.dataset.k === 'kg') ghostKg(UI.log, i); };
IN.logField = (el) => { UI.log[el.dataset.k] = el.value; cdLogPaint(); };
A.setDone = (el) => {
  const L = UI.log, i = Number(el.dataset.i), s = L.sets[i]; s.done = !s.done;
  // ticked: the faded suggestion becomes the real number; unticked: a number nobody typed fades again
  ['reps', 'kg'].forEach((k) => { if (s.done) { const v = sv(s, k); if ((s[k] === '' || s[k] == null) && v !== '' && v != null) { s[k] = v; s['a' + k] = true; } } else if (s['a' + k]) { s[k] = ''; s['a' + k] = false; } });
  if (s.done && !(num(s.reps) > 0)) { s.done = false; return toast(t('errFillSets'), 'err'); }
  if (SES.on) sesAuto(L);
  if (s.done && ssNext(L)) return;
  if (s.done) {
    if (L.cat !== 'cardio' && L.date === today()) restStart(L.exId, restSecs(L.exId, L.tRest));
    const j = L.sets.findIndex((x, k) => k > i && !x.done);
    if (j >= 0) { const n2 = L.sets[j]; toast(t('pl_next', { n: j + 1, w: num(sv(n2, 'kg')) ? fmtS(num(sv(n2, 'kg')), 2) + ' ' + t('kg') + ' × ' : '', r: sv(n2, 'reps') || '' })); }
    else if (L.sets.every((x) => x.done)) { if (parseHash().name === 'session') return sesNext(L); toast(t('pl_allSets')); }
  }
  render();
};
A.addSet = () => { const l = UI.log.sets[UI.log.sets.length - 1]; UI.log.sets.push(ghostSet(l && { reps: sv(l, 'reps'), kg: sv(l, 'kg') })); render(); };
A.delSet = () => { UI.log.sets.pop(); if (SES.on) sesAuto(UI.log); render(); };
A.logFeel = (el) => { UI.log.feel = el.dataset.v; $$('[data-act="logFeel"]').forEach((b) => b.classList.toggle('on', b === el)); cdLogPaint(); };
A.delLog = () => {
  const u = me(), L = UI.log; if (!L || !confirm(t('confirmDelete'))) return;
  u.workouts = u.workouts.filter((w) => !(w.date === L.date && w.exId === L.exId && (L.dayIdx == null ? w.dayIdx == null : w.dayIdx === L.dayIdx)));
  save(); restStop(); logDrop(L); UI.log = null; UI.wDate = L.date; toast(t('deleted')); go(sesBack(L.date));
};
A.saveLog = () => {
  const u = me(), L = UI.log;
  if (L.date > today()) return toast(t('futureDay'), 'err');
  const entry = logEntry(L); if (!entry) return toast(t('errFillSets'), 'err');
  putEntry(u, entry); ssSaveMates(u, L); logDrop(L); save(); UI.log = null;
  let msg = t('saved');
  if (L.dayIdx != null) {
    UI.wDate = entry.date; UI.workTab = 'program';
    const day = dayAt(u, L.dayIdx, entry.date);
    if (!SES.on && day && day.items.length && day.items.every((it) => logFor(u, entry.date, L.dayIdx, it.exId))) { msg = t('workoutDone'); const dd = entry.date, di = L.dayIdx; setTimeout(() => workoutSummary(u, dd, di), 350); }
  } else UI.wDate = entry.date; // own exercise: back to the day it was added to
  if (L.dayIdx == null && prog(u).days.length) UI.workTab = 'program';
  if (SES.on && L.date === today()) { u.sess.last = Date.now(); SES.open = null; if (L.dayIdx == null) sesExtra(u, L.exId); save(); }
  toast(msg);
  go(sesBack(L.date));
};
function historyTab(u) {
  const ws = u.workouts.filter((w) => w.date <= today()).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!ws.length) return `<div class="card"><div class="empty"><div class="ic">${ic('dumbbell')}</div><h3>${t('noHistory')}</h3><p class="small">${t('noHistorySub')}</p><button class="btn" data-act="openCatalog">${ic('plus', 'sm')} ${t('addActivity')}</button></div></div>`;
  const by = {}; ws.forEach((w) => { (by[w.date] = by[w.date] || []).push(w); });
  return Object.keys(by).slice(0, 30).map((d) => { const pi = by[d].find((w) => w.dayIdx != null && prog(u).days[w.dayIdx]); return `<div class="card"><div class="row between" style="margin-bottom:4px"><div class="label">${esc(fmtDate(d, { wd: true }))}</div>${pi ? `<span class="tiny muted">${esc(dayTitle(prog(u).days[pi.dayIdx], pi.dayIdx))}</span>` : ''}</div>${by[d].map((w) => { const e = ex(w.exId); return `<div class="ex-row" data-act="go" data-to="${logLink(u, w)}">${exImg(e)}<div class="grow"><div class="ex-name">${esc(exName(e))}</div><div class="set-chips">${setChips(w)}</div>${progBits(u, w)}${w.comment ? `<div class="tiny faint" style="margin-top:4px">“${esc(w.comment)}”</div>` : ''}</div>${ic('chev')}</div>`; }).join('')}</div>`; }).join('');
}
function workSummary(w) {
  const e = ex(w.exId) || {};
  if (e.cat === 'cardio') return [w.dur ? fmtS(w.dur) + ' ' + t('minShort') : '', w.dist ? fmtS(w.dist, 2) + ' ' + t('km') : ''].filter(Boolean).join(' · ');
  if (e.cat === 'time') return w.sets.length + ' × ' + w.sets.map((s) => s.reps).join('/') + ' ' + t('secShort');
  const kg = Math.max.apply(null, w.sets.map((s) => s.kg || 0));
  return w.sets.length + ' ' + plural(w.sets.length, 'setPl') + ' · ' + w.sets.map((s) => s.reps).join(',') + (kg ? ' · ' + (e.cat === 'bodyweight' ? '+' : '') + fmtS(kg, 2) + ' ' + t('kg') : '') + (w.feel ? ' · ' + t(w.feel) : '');
}
function progressTab(u) {
  const ids = Array.from(new Set(u.workouts.filter((w) => w.date <= today() && (w.sets || []).some((s) => s.kg > 0)).map((w) => w.exId)));
  if (!ids.length) return `<div class="card"><div class="empty"><div class="ic">${ic('chart')}</div><h3>${t('noProgress')}</h3><p class="small">${t('noProgressSub')}</p></div></div>`;
  if (!ids.includes(UI.progEx)) UI.progEx = ids[0];
  const ser = e1rmSeries(u, UI.progEx);
  const pts = ser.filter((p) => p.e1rm).map((p) => ({ date: p.date, y: p.e1rm }));
  const first = pts[0], last = pts[pts.length - 1];
  return `<div class="chips scroll" style="margin-bottom:14px">${ids.map((id) => `<button class="chip${id === UI.progEx ? ' on' : ''}" data-act="progEx" data-v="${id}">${esc(exName(ex(id)))}</button>`).join('')}</div>
    <div class="card"><div class="card-h"><div><div class="label">${t('e1rm')}</div><div class="big num" style="margin-top:6px">${last ? fmtS(last.y, 1) : '—'} <small>${t('kg')}</small></div></div>${first && last && pts.length > 1 ? `<span class="pill ${last.y >= first.y ? 'good' : 'bad'}">${last.y >= first.y ? '+' : '−'}${fmtS(Math.abs(last.y - first.y), 1)} ${t('kg')}</span>` : ''}</div>
      ${pts.length ? lineChart(pts) : '<p class="small muted">' + t('noE1rm') + '</p>'}
      <p class="tiny muted" style="margin:8px 0 0">${t('e1rmNote')}</p></div>
    <div class="card"><div class="card-h"><div class="label">${t('volume')}</div><span class="tiny muted">${t('kg')} × ${t('reps').toLowerCase()}</span></div>${volChart(ser)}</div>`;
}
A.progEx = (el) => { UI.progEx = el.dataset.v; render(); };

/* exercise catalog sheet */
A.openCatalog = () => {
  UI.cat = { q: '', c: 'all', e: 'all' }; UI.catDate = null; UI.catSes = false;
  const head = pkInit('cat', (e, p) => `<div class="list-item tap" data-act="pickEx" data-id="${e.id}">${exImg(e)}<div class="grow"><div style="font-weight:650">${esc(exName(e))}</div><div class="small muted">${t('eq_' + (e.eq || 'none'))} · ${t('cat_' + e.cat)}</div></div>${pkPct(p)}<button class="icon-btn cat-3d" data-act="exInfo" data-id="${e.id}" aria-label="${esc(t('at_3d'))}">${ic('body', 'sm')}</button>${ic('plus')}</div>`);
  openSheet(`<h2 style="margin-bottom:12px">${t('catalog')}</h2>${head}`);
};
A.pickEx = (el) => {
  closeSheet();
  if (UI.catSes && SES.on) { UI.catSes = false; const u = me(), id = el.dataset.id, r = sesRows(u).rows.find((x) => x.exId === id && !x.other); if (!r) { sesExtra(u, id); save(); } return setTimeout(() => sesOpen(r ? r.key : 'f' + id), 60); }
  UI.log = null; const d = UI.catDate && isIsoDate(UI.catDate) ? UI.catDate : today(); UI.catDate = null; go('#/flog/' + el.dataset.id + '/' + d); };
A.ownExAdd = (el) => { A.openCatalog(); UI.catDate = el.dataset.d; };

/* =================== FOOD =================== */
function scrFood(u) {
  const d = UI.foodDate || today(); UI.foodDate = d;
  const tg = targets(u), tot = dayTotals(u, d), student = isStudent(u);
  const menu = student ? menuFor(u, d) : null;
  const checks = (u.menuChecks && u.menuChecks[d]) || {};
  const log = (u.food && u.food[d]) || {};
  const isToday = d === today();
  const adv = isToday ? eatingAdvice(u, d) : null;
  const outs = (u.mealOut && u.mealOut[d]) || {};
  const menuHtml = student ? `<div class="card"><div class="card-h"><div><div class="label">${t('fromCoach')}</div><h3 class="serif" style="margin-top:4px;font-size:20px">${t(isToday ? 'menuToday' : 'menuDay')}</h3></div>${menu ? `<button class="btn sm ghost" data-act="grocery">${ic('clip', 'sm')} ${t('gr_btn')}</button>` : ic('clip')}</div>
      ${menu && MEALS.some((m) => (menu[m] || []).length) ? MEALS.filter((m) => (menu[m] || []).length).map((m) => {
        const items = menu[m]; const all = items.every((it, i) => checks[m + ':' + i]); const o = outs[m];
        if (o) return `<div style="margin-top:8px"><div class="meal-h"><span class="ms ms-${o.k === 'amounts' ? 'part' : o.k}">${MS_ICON[o.k === 'amounts' ? 'part' : o.k]}</span><b class="grow">${t('meal_' + m)} <span class="tiny muted" style="font-weight:600">· ${t('msl_' + o.k)}</span></b>${o.k === 'swap' ? `<span class="small muted num">${fmtNum(sum((o.items || []).map((it) => nutr(it.fid, it.g).kcal)))} ${t('kcal')}</span>` : ''}<button class="link tiny" data-act="menuMeal" data-meal="${m}">${t('h_undo')}</button></div>${o.k === 'swap' ? (o.items || []).map((it) => { const f = food(it.fid); return `<div class="food-row" style="padding-left:36px"><span class="grow">${esc(f ? foodName(f) : it.fid)}</span><span class="small muted num">${fmtNum(it.g)} ${t('g')}</span></div>`; }).join('') : ''}</div>`;
        return `<div style="margin-top:8px"><div class="meal-h"><button class="check${all ? ' on' : ''}" data-act="menuMeal" data-meal="${m}">${ic('check', 'sm')}</button><b class="grow">${t('meal_' + m)}</b><span class="small muted num">${fmtNum(sum(items.map((it) => nutr(it.fid, it.g).kcal)))} ${t('kcal')}</span><button class="icon-btn sm" data-act="mealWhat" data-meal="${m}" aria-label="${esc(t('mw_q'))}">${ic('more', 'sm')}</button></div>
          ${adv && adv.perMeal[m] ? adviceNote(u, adv, m) : ''}
          ${items.map((it, i) => { const f = food(it.fid); const c = checks[m + ':' + i]; const on = !!c; const ate = typeof c === 'number' ? c : null; return `<div class="food-row${on ? '' : ' off'}" style="padding-left:36px"><button class="check${on ? ' on' : ''}" data-act="menuItem" data-key="${m}:${i}">${ic('check', 'sm')}</button><span class="grow tap" data-act="menuAmt" data-key="${m}:${i}" style="cursor:pointer">${esc(f ? foodName(f) : it.fid)}${f && f.recipe ? ' <span class="pill">' + t('approx') + '</span>' : ''}</span><span class="small muted num tap" data-act="menuAmt" data-key="${m}:${i}">${ate != null ? '<b>' + fmtNum(ate) + '</b> / ' : ''}${it.unit === 'portion' && f && f.portion ? fmtS(it.n || it.g / f.portion.g) + ' × ' + esc(f.portion.n[lang()]) + ' · ' : ''}${fmtNum(it.g)} ${t('g')} ${ic('edit', 'sm')}</span></div>`; }).join('')}</div>`;
      }).join('') : `<p class="small muted">${t('noMenu')}</p>`}
      <div class="plus-row"><button class="icon-btn plus-only" data-act="addFood" data-meal="" aria-label="${esc(t('ateOther'))}">${ic('plus')}</button></div></div>` : '';
  const microSrc = UI.microMode === 'meal' ? dayTotals(u, d, UI.microMeal) : tot;
  const needs = microNeeds(u);
  const view = UI.foodView || 'day', vSeg = `<div style="margin:0 0 12px">${seg('foodView', view, [['day', t('f_day')], ['week', t('f_week')], ['ins', t('f_ins')]])}</div>`;
  if (view === 'week') return `<div class="view"><div class="subtop"><h2 class="serif" style="font-size:28px">${t('nav_food')}</h2></div>${vSeg}${myWeekHtml(u)}</div>`;
  if (view === 'ins') { UI.fIns = UI.fIns || { days: 7, key: 'kcal' }; return `<div class="view"><div class="subtop"><h2 class="serif" style="font-size:28px">${t('nav_food')}</h2></div>${vSeg}${insightsHtml(u, UI.fIns, { act: 'insDays', keyAct: 'insKey' })}</div>`; }
  return `<div class="view">
    <div class="subtop"><h2 class="serif" style="font-size:28px">${t('nav_food')}</h2></div>${vSeg}
    <div class="card solid row between" style="padding:8px"><button class="icon-btn sm" data-act="foodDate" data-v="-1">${ic('chevL', 'sm')}</button><div style="text-align:center"><div style="font-weight:700">${esc(fmtDate(d, { wd: true }))}</div>${!isToday ? `<button class="link tiny" data-act="foodDate" data-v="0">${t('backToToday')}</button>` : `<div class="tiny muted">${t('today')}</div>`}</div><button class="icon-btn sm" data-act="foodDate" data-v="1">${ic('chev', 'sm')}</button></div>
    ${calHero(u, tot, tg, { week: isToday, d })}
    ${isToday ? adviceSummary(u, adv) : ''}
    ${menuHtml}
    ${qaCardHtml(u)}
    ${MEALS.map((m) => { const items = log[m] || []; const k = sum(items.map((it) => nutr(it.fid, it.g).kcal)), open = !!(UI.mealOpen || {})[m]; return `<div class="card meal-c meal-${m}${open ? ' open' : ''}"><div class="meal-h tap" data-act="mealToggle" data-meal="${m}"><div class="grow"><h3>${t('meal_' + m)}</h3><div class="small muted num">${fmtNum(k)} ${t('kcal')}${items.length ? ' · ' + items.length + ' ' + t('mc_items') : ''}</div></div><button class="icon-btn dark sm" data-act="addFood" data-meal="${m}" aria-label="${esc(t('add'))}">${ic('plus', 'sm')}</button>${ic(open ? 'chevUp' : 'chevDown', 'sm')}</div>${open && adv && adv.perMeal[m] && !(menu && (menu[m] || []).length) ? adviceNote(u, adv, m) : ''}
      ${open && items.length ? '<div style="margin-top:8px">' + items.map((it) => { const f = food(it.fid); const n = nutr(it.fid, it.g); return `<div class="food-row"><span class="grow tap" data-act="editFood" data-meal="${m}" data-id="${it.id}" style="cursor:pointer">${esc(f ? foodName(f) : it.fid)}${f && f.recipe ? ' <span class="pill">' + t('approx') + '</span>' : ''}<div class="tiny muted num">${fmtNum(it.g)} ${t('g')} · ${t('pShort')} ${fmtS(n.p)} · ${t('fShort')} ${fmtS(n.f)} · ${t('cShort')} ${fmtS(n.c)}</div></span><b class="small num tap" data-act="editFood" data-meal="${m}" data-id="${it.id}">${fmtNum(n.kcal)}</b><button class="icon-btn sm" data-act="editFood" data-meal="${m}" data-id="${it.id}" aria-label="${esc(t('edit'))}">${ic('edit', 'sm')}</button><button class="icon-btn sm" data-act="delFood" data-meal="${m}" data-id="${it.id}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`; }).join('') + '</div>' : ''}</div>`; }).join('')}
    <div class="card"><div class="card-h"><div class="label">${t('micros')}</div></div>
      ${seg('microMode', UI.microMode, [['day', t('perDay')], ['meal', t('perMeal')]])}
      ${UI.microMode === 'meal' ? `<div class="chips" style="margin-top:10px">${MEALS.map((m) => `<button class="chip${UI.microMeal === m ? ' on' : ''}" data-act="microMeal" data-v="${m}">${t('meal_' + m)}</button>`).join('')}</div>` : ''}
      <div style="margin-top:12px">${MICROS.map((k) => { const pc = (microSrc.m[k] || 0) / needs[k] * 100; return `<div class="micro"><span>${t('mi_' + k)}</span><div class="bar${pc >= 100 ? '' : ' amber'}"><i style="width:${clamp(pc, 0, 100).toFixed(0)}%"></i></div><span class="pc">${fmtNum(pc)}%</span></div>`; }).join('')}</div>
      <p class="tiny muted" style="margin:10px 0 0">${t('microNote')}</p></div>
  </div>`;
}
/* eating advice (see eatingAdvice in core.js): a short summary on top + a note under each affected meal */
function adviceNames(ids) { return ids.map((id) => { const f = food(id); return f ? foodName(f) : id; }).join(', '); }
function adviceSummary(u, adv) {
  if (!adv) return '';
  const keys = Object.keys(adv.perMeal).filter((m) => adv.perMeal[m].type !== 'near');
  if (!keys.length) return '';
  const student = isStudent(u) && adv.hasMenu;
  const line = (m) => {
    const a = adv.perMeal[m];
    if (a.type === 'trim') return `<div class="adv-row"><div class="row between"><b>${t('meal_' + m)}</b><span class="num"><s class="faint">${fmtNum(a.from)}</s> → <b>~${fmtNum(a.to)} ${t('kcal')}</b></span></div><div class="tiny muted">${t('recoverKeepP', { p: a.p })}${a.trim.length ? ' · ' + t('recoverTrim') + ': ' + esc(adviceNames(a.trim)) : ''}</div></div>`;
    if (a.type === 'protein') return `<div class="adv-row"><div class="row between"><b>${t('meal_' + m)}</b><span class="small">${t('advProteinOnly')}</span></div></div>`;
    return `<div class="adv-row"><div class="row between"><b>${t('meal_' + m)}</b><span class="small">${t('advSkip')}</span></div></div>`;
  };
  const intro = adv.limit
    ? t('advOverIntro', { over: fmtNum(-adv.remaining), p: fmtNum(adv.tot.p), goal: adv.pGoal })
    : t('advNearIntro', { left: fmtNum(adv.remaining) }) + (adv.offKcal > 0 ? ' ' + t('advOffMenu', { off: fmtNum(adv.offKcal) }) : '');
  return `<div class="card advice"><div class="row" style="gap:10px;margin-bottom:6px">${ic('bolt')}<b class="grow">${t('recoverTitle')}</b></div>
    <p class="small" style="margin:0 0 6px">${intro}</p>${keys.map(line).join('')}
    ${student ? `<p class="tiny muted" style="margin:10px 0 0">${ic('check', 'sm')} ${t('coachApproval')}</p>` : ''}</div>`;
}
function adviceNote(u, adv, meal) {
  const a = adv.perMeal[meal]; if (!a) return '';
  const student = isStudent(u) && adv.hasMenu;
  const chips = () => `<div class="chips" style="margin-top:8px">${proteinPicks(u, 4).map((id) => `<button class="chip" data-act="quickAdd" data-meal="${meal}" data-id="${id}">${ic('plus', 'sm')} ${esc(foodName(food(id)))}</button>`).join('')}</div>`;
  let body = '';
  if (a.type === 'stop') body = `<b>${t('limitTitle')}</b> ${t('advStop', { goal: a.pGoal })}`;
  else if (a.type === 'protein') body = `<b>${t('limitTitle')}</b> ${t(student ? 'advProteinStudent' : 'advProtein', { left: a.pLeft, goal: a.pGoal })}`;
  else if (a.type === 'trim') body = `<b>${t('advTrimTitle', { from: fmtNum(a.from), to: fmtNum(a.to) })}</b> ${t('advTrim', { p: a.p })}${a.trim.length ? ' ' + t('recoverTrim') + ': ' + esc(adviceNames(a.trim)) + '.' : ''}${a.keep.length ? ' ' + t('recoverKeep') + ': ' + esc(adviceNames(a.keep)) + '.' : ''}`;
  else body = `<b>${t('advNearTitle', { left: fmtNum(Math.max(0, a.left)) })}</b> ${t('advNear')}`;
  return `<div class="limit-note"><div class="small">${body}</div>${a.type === 'protein' || a.type === 'near' ? chips() : ''}${student ? `<div class="tiny muted" style="margin-top:6px">${t('coachApproval')}</div>` : ''}</div>`;
}
/* coach's menu: the student ate a different amount (e.g. 30 g instead of 40 g) */
A.menuAmt = (el) => {
  const u = me(), d = UI.foodDate || today(), key = el.dataset.key, [m, i] = key.split(':');
  const it = ((menuFor(u, d) || {})[m] || [])[Number(i)]; if (!it) return;
  const f = food(it.fid), c = ((u.menuChecks || {})[d] || {})[key];
  UI.mAmt = { key, g: typeof c === 'number' ? c : it.g, plan: it.g, fid: it.fid };
  openSheet(menuAmtHtml());
};
function menuAmtHtml() {
  const x = UI.mAmt, f = food(x.fid), n = nutr(x.fid, num(x.g) || 0);
  return `<h2 style="margin-bottom:4px">${esc(f ? foodName(f) : x.fid)}</h2><p class="small muted" style="margin:0 0 12px">${t('menuAmtSub', { g: fmtNum(x.plan) })}</p>
    <div class="stepper" style="margin-bottom:14px"><button class="icon-btn sm" data-act="mAmtStep" data-v="-10">${ic('minus', 'sm')}</button><input class="input grow" id="mamt" inputmode="decimal" data-in="mAmtIn" value="${esc(inNum(x.g))}" style="width:auto"><button class="icon-btn sm" data-act="mAmtStep" data-v="10">${ic('plus', 'sm')}</button><span class="muted small" style="min-width:30px">${t('g')}</span></div>
    <div class="card solid" id="mamt-prev" style="padding:12px 14px">${afPrev(n, num(x.g) || 0)}</div>
    <button class="btn block" data-act="mAmtSave">${t('save')}</button>
    <button class="btn block line" style="margin-top:10px" data-act="mAmtNone">${t('menuNotEaten')}</button>`;
}
A.mAmtStep = (el) => { UI.mAmt.g = Math.max(0, (num(UI.mAmt.g) || 0) + Number(el.dataset.v)); setSheet(menuAmtHtml()); };
IN.mAmtIn = (el) => { UI.mAmt.g = el.value; const g = num(el.value) || 0; $('#mamt-prev').innerHTML = afPrev(nutr(UI.mAmt.fid, g), g); };
A.mAmtSave = () => {
  const u = me(), d = UI.foodDate || today(), x = UI.mAmt, g = Math.round(num(x.g) || 0);
  u.menuChecks[d] = u.menuChecks[d] || {};
  if (g <= 0) delete u.menuChecks[d][x.key]; else u.menuChecks[d][x.key] = g === x.plan ? true : g; // true = as written by the coach
  save(); closeSheet(); toast(t('saved')); render();
};
A.mAmtNone = () => { const u = me(), d = UI.foodDate || today(); if (u.menuChecks[d]) delete u.menuChecks[d][UI.mAmt.key]; save(); closeSheet(); render(); };
A.quickAdd = (el) => {
  const f = food(el.dataset.id); if (!f) return;
  UI.af = { meal: el.dataset.meal, q: '', tab: 'all', cat: 'all', sel: f.id, unit: f.portion ? 'portion' : 'g', amount: f.portion ? 1 : 100 };
  openSheet(afHtml());
};
A.foodDate = (el) => { const v = Number(el.dataset.v); UI.foodDate = v === 0 ? today() : addDays(UI.foodDate || today(), v); render(); };
A.mealToggle = (el, ev) => { if (ev && ev.target.closest('button')) return; const m = el.dataset.meal; UI.mealOpen = UI.mealOpen || {}; UI.mealOpen[m] = !UI.mealOpen[m]; render(); };
A.foodView = (el) => { UI.foodView = el.dataset.v; render(); window.scrollTo(0, 0); };
A.insDays = (el) => { UI.fIns.days = Number(el.dataset.v); render(); };
A.insKey = (el) => { UI.fIns.key = el.dataset.v; render(); };
A.microMode = (el) => { UI.microMode = el.dataset.v; render(); };
A.microMeal = (el) => { UI.microMeal = el.dataset.v; render(); };
A.menuItem = (el) => { const u = me(), d = UI.foodDate; u.menuChecks[d] = u.menuChecks[d] || {}; const k = el.dataset.key; u.menuChecks[d][k] = !u.menuChecks[d][k]; save(); render(); };
A.menuMeal = (el) => {
  const u = me(), d = el.dataset.d || UI.foodDate, m = el.dataset.meal;
  if (u.mealOut && u.mealOut[d] && u.mealOut[d][m]) { delete u.mealOut[d][m]; save(); render(); return; } const items = (menuFor(u, d) || {})[m] || [];
  u.menuChecks[d] = u.menuChecks[d] || {}; const all = items.every((it, i) => u.menuChecks[d][m + ':' + i]);
  items.forEach((it, i) => { u.menuChecks[d][m + ':' + i] = !all; }); save(); render();
};
A.delFood = (el) => { const u = me(), d = UI.foodDate; const arr = (u.food[d] || {})[el.dataset.meal] || []; u.food[d][el.dataset.meal] = arr.filter((x) => x.id !== el.dataset.id); save(); render(); };
function defaultMeal() { const h = new Date().getHours(); return h < 11 ? 'b' : h < 16 ? 'l' : h < 21 ? 'd' : 's'; }
function afListHtml() {
  const u = me(), af = UI.af; let list;
  if (af.tab === 'recent') list = u.recent.map(food).filter(Boolean);
  else if (af.tab === 'fav') { const mine = (u.customFoods || []).filter((f) => !f.hidden); list = mine.concat(u.favs.map(food).filter((f) => f && !f.custom)); }
  else { list = searchFoods(af.q); if (af.cat && af.cat !== 'all') list = list.filter((f) => f.cat === af.cat); }
  if (af.tab !== 'all' && af.q) { const ok = new Set(searchFoods(af.q).map((f) => f.id)); list = list.filter((f) => ok.has(f.id)); }
  const addOwn = af.tab === 'fav' ? `<button class="btn block ghost" style="margin:6px 0 4px" data-act="cfNew">${ic('plus', 'sm')} ${t('cfAdd')}</button>` : '';
  if (!list.length) return addOwn + `<div class="empty small">${t(af.tab === 'fav' ? 'noFavs' : af.tab === 'recent' ? 'noRecent' : 'nothingFound')}</div>`;
  return addOwn + list.map((f) => f.custom ? `<div class="list-item"><div class="grow tap" data-act="afPick" data-id="${f.id}" style="cursor:pointer"><div style="font-weight:650">${esc(foodName(f))} <span class="pill">${t('cfMine')}</span></div><div class="tiny muted num">${fmtNum(f.portion.g)} ${t('g')}: ${fmtNum(f.kcal * f.portion.g / 100)} ${t('kcal')} · ${t('pShort')} ${fmtS(f.p * f.portion.g / 100)} · ${t('fShort')} ${fmtS(f.f * f.portion.g / 100)} · ${t('cShort')} ${fmtS(f.c * f.portion.g / 100)}</div></div><button class="icon-btn sm" data-act="cfEdit" data-id="${f.id}" aria-label="${esc(t('edit'))}">${ic('edit', 'sm')}</button></div>`
    : `<div class="list-item"><div class="grow tap" data-act="afPick" data-id="${f.id}" style="cursor:pointer"><div style="font-weight:650">${esc(foodName(f))}${f.recipe ? ' <span class="pill">' + t('approx') + '</span>' : ''}${f.brand ? ' <span class="pill">' + t('brandPill') + '</span>' : ''}</div><div class="tiny muted num">${fmtNum(f.kcal)} ${t('kcal')} · ${t('pShort')} ${fmtS(f.p)} · ${t('fShort')} ${fmtS(f.f)} · ${t('cShort')} ${fmtS(f.c)} / 100 ${t('g')}</div></div><button class="icon-btn sm" data-act="afFav" data-id="${f.id}" aria-label="${esc(t('favourites'))}" style="${u.favs.includes(f.id) ? 'background:var(--btn);color:var(--btn-text)' : ''}">${ic('star', 'sm')}</button></div>`).join('');
}
function afHtml() {
  const af = UI.af;
  if (af.sel) {
    const f = food(af.sel); const g = af.unit === 'portion' && f.portion ? (num(af.amount) || 0) * f.portion.g : (num(af.amount) || 0); const n = nutr(f.id, g);
    return `<div class="row" style="margin-bottom:12px"><button class="icon-btn sm" data-act="afBack">${ic('back', 'sm')}</button><h2 class="grow" style="font-size:19px">${esc(foodName(f))}</h2></div>
      ${f.recipe ? `<p class="tiny muted" style="margin:-4px 0 10px">${t('approxNote')}</p>` : ''}${f.brand ? `<p class="tiny muted" style="margin:-4px 0 10px">${t('brandNote')}</p>` : ''}
      <div class="field"><span>${t('meal')}</span><div class="chips">${MEALS.map((m) => `<button class="chip${af.meal === m ? ' on' : ''}" data-act="afMeal" data-v="${m}">${t('meal_' + m)}</button>`).join('')}</div></div>
      ${f.portion ? `<div style="margin-bottom:12px">${seg('afUnit', af.unit, [['g', t('grams')], ['portion', t('portion') + ' (' + f.portion.n[lang()] + ' = ' + f.portion.g + ' ' + t('g') + ')']])}</div>` : ''}
      <div class="stepper" style="margin-bottom:14px"><button class="icon-btn sm" data-act="afStep" data-v="-1">${ic('minus', 'sm')}</button><input class="input grow" id="af-amt" inputmode="decimal" data-in="afAmt" value="${esc(inNum(af.amount))}" style="width:auto"><button class="icon-btn sm" data-act="afStep" data-v="1">${ic('plus', 'sm')}</button><span class="muted small" style="min-width:52px">${af.unit === 'portion' ? t('pcs') : t('g')}</span></div>
      <div class="card solid" id="af-prev" style="padding:14px">${afPrev(n, g)}</div>
      <button class="btn block" data-act="afAdd">${t(af.edit ? 'save' : 'add')}</button>
      ${af.edit ? `<button class="btn block danger" style="margin-top:10px" data-act="afDelEdit">${ic('trash', 'sm')} ${t('delete')}</button>` : ''}`;
  }
  return `<div class="row between" style="margin-bottom:12px"><h2>${t('addFood')}</h2><span class="pill">${t('meal_' + af.meal)}</span></div>
    <div class="input-wrap" style="margin-bottom:10px"><input class="input" id="af-q" data-in="afSearch" placeholder="${esc(t('searchFood'))}" value="${esc(af.q)}" autocomplete="off"><span class="suffix-btn">${ic('search')}</span></div>
    ${scBtns()}
    <div style="margin-bottom:6px">${seg('afTab', af.tab, [['all', t('all')], ['recent', t('recent')], ['fav', t('favourites')]])}</div>
    ${af.tab === 'all' ? `<div class="chips scroll" id="af-cats" style="margin:8px -18px 4px;padding:0 18px 2px">${['all'].concat(FOOD_CATS).map((c) => `<button class="chip${(af.cat || 'all') === c ? ' on' : ''}" data-act="afCat" data-v="${c}">${t(c === 'all' ? 'all' : 'fc_' + c)}</button>`).join('')}</div>` : ''}
    <div id="af-list">${afListHtml()}</div>`;
}
/* nutrition preview for the chosen amount: macros + fibre + vitamins/minerals */
function afPrev(n, g) {
  const u = me(), needs = u ? microNeeds(u) : null;
  const UNIT = { vA: 'µg', vC: 'mg', vD: 'µg', b12: 'µg', ca: 'mg', fe: 'mg', k: 'mg', mg: 'mg' };
  const micro = MICROS.map((k) => { const v = n.m[k] || 0; const pc = needs ? v / needs[k] * 100 : null; return `<div class="mi-row"><span>${t('mi_' + k)}</span><b class="num">${fmtS(v, v < 10 ? 1 : 0)} ${UNIT[k]}</b><span class="faint num">${pc == null ? '' : fmtNum(pc) + '%'}</span></div>`; }).join('');
  return `<div class="row between"><div><div class="big num" style="font-size:26px">${fmtNum(n.kcal)} <small>${t('kcal')}</small></div><div class="tiny muted num">${fmtNum(g)} ${t('g')}</div></div><div class="small num" style="text-align:right">${t('protein')} ${fmtS(n.p)} ${t('g')}<br>${t('fat')} ${fmtS(n.f)} ${t('g')}<br>${t('carbs')} ${fmtS(n.c)} ${t('g')}<br>${t('fiber')} ${fmtS(n.fib)} ${t('g')}</div></div>
    <div class="sep"></div><div class="label" style="margin-bottom:6px">${t('micros')}</div><div class="mi-grid">${micro}</div>`;
}
A.addFood = (el) => { UI.af = { meal: el.dataset.meal || defaultMeal(), q: '', tab: 'all', cat: 'all', sel: null, unit: 'g', amount: 100 }; openSheet(afHtml()); };
/* own foods: the person types a name and the values for a weight they choose; stored per 100 g in u.customFoods */
function cfHtml(f) {
  const g = f ? f.portion.g : 100, k = (v) => (f ? inNum(Math.round(v * g) / 100) : '');
  return `<div class="row" style="margin-bottom:12px"><button class="icon-btn sm" data-act="afBack">${ic('back', 'sm')}</button><h2 class="grow" style="font-size:19px">${t(f ? 'cfEditTitle' : 'cfAdd')}</h2></div>
    <p class="tiny muted" style="margin:-4px 0 12px">${t('cfSub')}</p>
    <label class="field"><span>${t('cfName')}</span><input class="input" id="cf-name" value="${esc(f ? f.n.az : '')}" placeholder="${esc(t('cfNamePh'))}" autocomplete="off"></label>
    <label class="field"><span>${t('cfWeight')}</span><input class="input" id="cf-g" inputmode="decimal" value="${esc(inNum(g))}"></label>
    <div class="grid2"><label class="field"><span>${t('kcal')}</span><input class="input" id="cf-kcal" inputmode="decimal" value="${esc(f ? k(f.kcal) : '')}"></label>
      <label class="field"><span>${t('protein')}, ${t('g')}</span><input class="input" id="cf-p" inputmode="decimal" value="${esc(f ? k(f.p) : '')}"></label>
      <label class="field"><span>${t('fat')}, ${t('g')}</span><input class="input" id="cf-f" inputmode="decimal" value="${esc(f ? k(f.f) : '')}"></label>
      <label class="field"><span>${t('carbs')}, ${t('g')}</span><input class="input" id="cf-c" inputmode="decimal" value="${esc(f ? k(f.c) : '')}"></label></div>
    <div id="cf-err" class="err-text"></div>
    <button class="btn block" data-act="cfSave" data-id="${f ? f.id : ''}">${t('save')}</button>
    ${f ? `<button class="btn block danger" style="margin-top:10px" data-act="cfDel" data-id="${f.id}">${ic('trash', 'sm')} ${t('delete')}</button>` : ''}`;
}
A.cfNew = () => setSheet(cfHtml(null));
A.cfEdit = (el) => { const f = food(el.dataset.id); if (f) setSheet(cfHtml(f)); };
A.cfSave = (el) => {
  const u = me(), name = $('#cf-name').value.trim(), g = num($('#cf-g').value), kcal = num($('#cf-kcal').value);
  const p = num($('#cf-p').value) || 0, fat = num($('#cf-f').value) || 0, c = num($('#cf-c').value) || 0, err = $('#cf-err');
  if (!name) { err.textContent = t('cfErrName'); return; }
  if (!g || g <= 0) { err.textContent = t('cfErrWeight'); return; }
  if (kcal == null && !(p || fat || c)) { err.textContent = t('cfErrValues'); return; }
  const per = (v) => Math.round(v / g * 100 * 10) / 10;
  const kc = kcal != null ? kcal : p * 4 + c * 4 + fat * 9;
  const data = { n: { az: name, ru: name, en: name }, syn: [], kcal: per(kc), p: per(p), f: per(fat), c: per(c), fib: 0, m: { vA: 0, vC: 0, vD: 0, b12: 0, ca: 0, fe: 0, k: 0, mg: 0 }, portion: { g: Math.round(g), n: { az: '1 porsiya', ru: '1 порция', en: '1 serving' } }, cat: 'custom', custom: true, recipe: false, source: 'user' };
  u.customFoods = u.customFoods || [];
  const id = el.dataset.id;
  if (id) { const x = u.customFoods.find((y) => y.id === id); if (x) Object.assign(x, data, { fib: x.fib || 0 }); }
  else { const f = Object.assign({ id: rid('cf_') }, data); u.customFoods.unshift(f); if (!u.favs.includes(f.id)) u.favs.unshift(f.id); }
  save(); toast(t('saved')); UI.af.tab = 'fav'; UI.af.sel = null; setSheet(afHtml());
};
A.cfDel = (el) => {
  const u = me(), id = el.dataset.id; if (!confirm(t('confirmDelete'))) return;
  const x = (u.customFoods || []).find((y) => y.id === id); if (x) x.hidden = true; u.favs = u.favs.filter((y) => y !== id); // hidden, not erased: past log entries keep their values
  save(); UI.af.sel = null; setSheet(afHtml());
};
A.afCat = (el) => { UI.af.cat = el.dataset.v; $$('#af-cats .chip').forEach((c) => c.classList.toggle('on', c === el)); $('#af-list').innerHTML = afListHtml(); };
IN.afSearch = (el) => { UI.af.q = el.value; $('#af-list').innerHTML = afListHtml(); };
A.afTab = (el) => { UI.af.tab = el.dataset.v; setSheet(afHtml()); };
A.afPick = (el) => { const f = food(el.dataset.id); if (UI.af.pickFor != null) { qaPicked(f); return; } UI.af.sel = f.id; UI.af.unit = f.portion ? 'portion' : 'g'; UI.af.amount = f.portion ? 1 : 100; setSheet(afHtml()); };
A.afBack = () => { UI.af.sel = null; setSheet(afHtml()); };
A.afMeal = (el) => { UI.af.meal = el.dataset.v; setSheet(afHtml()); };
A.afUnit = (el) => { const f = food(UI.af.sel), cur = num(UI.af.amount) || 0, to = el.dataset.v; if (to === UI.af.unit) return; UI.af.amount = to === 'portion' ? (Math.round(cur / f.portion.g * 2) / 2 || 1) : Math.round((cur || 1) * f.portion.g); UI.af.unit = to; setSheet(afHtml()); };
A.afStep = (el) => { const step = UI.af.unit === 'portion' ? 0.5 : 10; UI.af.amount = Math.max(0, (num(UI.af.amount) || 0) + step * Number(el.dataset.v)); setSheet(afHtml()); };
IN.afAmt = (el) => { UI.af.amount = el.value; const f = food(UI.af.sel); const g = UI.af.unit === 'portion' && f.portion ? (num(el.value) || 0) * f.portion.g : (num(el.value) || 0); $('#af-prev').innerHTML = afPrev(nutr(f.id, g), g); };
A.afFav = (el) => { const u = me(), id = el.dataset.id; u.favs = u.favs.includes(id) ? u.favs.filter((x) => x !== id) : [id].concat(u.favs); save(); $('#af-list').innerHTML = afListHtml(); };
A.afAdd = () => {
  const u = me(), af = UI.af, f = food(af.sel);
  const g = Math.round(af.unit === 'portion' && f.portion ? (num(af.amount) || 0) * f.portion.g : (num(af.amount) || 0));
  if (!g) return toast(t('errAmount'), 'err');
  const d = UI.foodDate || today();
  u.food[d] = u.food[d] || {}; u.food[d][af.meal] = u.food[d][af.meal] || [];
  if (af.edit) { // replace the saved entry (same place if the meal did not change)
    const old = u.food[d][af.edit.meal] || [], i = old.findIndex((x) => x.id === af.edit.id);
    const entry = { id: af.edit.id, fid: f.id, g };
    if (af.edit.meal === af.meal && i >= 0) old[i] = entry;
    else { if (i >= 0) old.splice(i, 1); u.food[d][af.meal].push(entry); }
  } else u.food[d][af.meal].push({ id: rid('f'), fid: f.id, g });
  u.recent = [f.id].concat(u.recent.filter((x) => x !== f.id)).slice(0, 15);
  save(); closeSheet(); toast(t(af.edit ? 'saved' : 'added')); render();
};
/* tap a logged food → the same sheet as adding, filled in: change the amount, the meal or the food itself */
A.editFood = (el) => {
  const u = me(), d = UI.foodDate || today(), meal = el.dataset.meal;
  const it = ((u.food[d] || {})[meal] || []).find((x) => x.id === el.dataset.id); if (!it) return;
  const f = food(it.fid);
  let unit = 'g', amount = it.g;
  if (f && f.portion) { const k = it.g / f.portion.g; if (Math.abs(k * 2 - Math.round(k * 2)) < 1e-9 && k > 0) { unit = 'portion'; amount = k; } }
  UI.af = { meal, q: '', tab: 'all', cat: 'all', sel: f ? f.id : null, unit, amount, edit: { id: it.id, meal } };
  openSheet(afHtml());
};
A.afDelEdit = () => {
  const u = me(), d = UI.foodDate || today(), e = UI.af && UI.af.edit; if (!e) return;
  u.food[d][e.meal] = ((u.food[d] || {})[e.meal] || []).filter((x) => x.id !== e.id);
  save(); closeSheet(); toast(t('deleted')); render();
};

/* =================== COACH (the old check-in tab) ===================
   Locked unless the coach approved the student (active / grace). Inside: the weekly check-in to the coach
   (weight, every tape measurement, photos, how the week went), the body analysis those numbers give,
   before/now photos, technique videos, the food survey for the meal plan, chat and the coach's replies.
   Weight and measurements for oneself live on #/body (everyone). */
const CO_FEATS = [['clip', 'co_f1'], ['chat', 'co_f2'], ['play', 'co_f3'], ['camera', 'co_f4'], ['apple', 'co_f5'], ['phone', 'co_f6']];
function coachLocked(u) {
  const st = status(u);
  return `<div class="view"><div class="subtop"><h2 style="font-size:26px">${t('co_title')}</h2></div>
    <div class="card co-lock"><div class="co-lock-ic">${ic('lock')}</div><h3 class="serif" style="margin:12px 0 4px;font-size:21px">${t('co_lockT')}</h3><p class="small muted" style="margin:0 0 12px">${t('co_lockS')}</p>
      <div class="co-feats">${CO_FEATS.map((f) => `<div class="co-feat"><span class="ic-sq">${ic(f[0], 'sm')}</span><span>${t(f[1])}</span></div>`).join('')}</div>
      ${st === 'pending' ? `<div class="recovery-note" style="margin:14px 0 0">${ic('calendar', 'sm')}<div>${t('co_pending')}</div></div>` : `<button class="btn block" style="margin-top:16px" data-act="subscribe">${st === 'overdue' ? t('renew') : t('wantSub')}</button>`}</div>
  </div>`;
}
function scrCheckin(u) {
  if (!isStudent(u)) return coachLocked(u);
  const next = nextCheckin(u), dl = diffDays(next, today());
  const list = (u.checkins || []).filter((c) => c.date <= today()).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const bc = bodyCard(u);
  return `<div class="view">
    <div class="subtop"><h2 style="font-size:26px">${t('co_title')}</h2></div>
    <div class="card countdown"><div class="n num">${Math.max(0, dl)}</div><div class="grow"><div class="label">${t('nextCi')}</div><div style="font-weight:650;margin-top:2px">${dl > 0 ? t('inDays', { n: dl, d: plural(dl, 'dayPl') }) : dl === 0 ? t('ciToday') : t('ciOverdue', { n: -dl, d: plural(-dl, 'dayPl') })}</div><div class="small muted">${esc(fmtDate(next, { wd: true }))}</div></div>${ic('calendar', 'lg')}</div>
    ${list[0] && list[0].status === 'pending' ? `<div class="card solid row"><span class="pill warn">${t('ciPending')}</span><span class="small grow">${t('ciPendingSub')}</span></div>` : ''}
    <div class="card row tap co-chat" data-act="go" data-to="#/chat"><span class="ic-sq">${ic('chat', 'sm')}</span><div class="grow"><b>${t('co_chat')}</b><div class="tiny muted">${t('co_chatSub')}</div></div>${ic('chev')}</div>
    ${ciFormHtml(u)}
    ${coachPhotos(u, list)}
    ${bc ? `<div class="label" style="margin:22px 4px 10px">${t('co_analysis')} · ${t('co_analysisSub')}</div>` + bc : ''}
    ${formCheckCard(u)}
    <div class="card" style="margin-top:14px"><div class="row between" style="margin-bottom:6px"><h3 class="serif" style="font-size:19px">${t('hnTitle')}</h3><button class="link small" data-act="noteEdit">${t(u.profile.healthNote ? 'edit' : 'add')}</button></div>
      ${u.profile.healthNote ? `<p class="small health-note">${esc(u.profile.healthNote)}</p>` : `<p class="small muted" style="margin:0">${t('hnSub')}</p>`}
      <div class="recovery-note" style="margin:8px 0 0">${ic('lock', 'sm')}<div>${t('hnCoach')}</div></div></div>
    ${prefsCard(u)}
    ${list.length ? `<div class="label" style="margin:22px 4px 10px">${t('ciHistory')}</div>` + list.map((c) => `<div class="card"><div class="row between"><b>${esc(fmtDate(c.date, { wd: true }))}</b><span class="pill ${c.status === 'pending' ? 'warn' : 'good'}">${t(c.status === 'pending' ? 'ciPending' : 'ciReviewed')}</span></div>
      <div class="small muted" style="margin-top:6px">${c.weight ? '<b class="num" style="color:var(--text)">' + fmtS(c.weight) + ' ' + t('kg') + '</b>' : ''}${MEAS_KEYS.filter((k) => c.meas && c.meas[k]).map((k) => ' · ' + t('m_' + k) + ' ' + fmtS(c.meas[k])).join('')}</div>
      ${c.photos && Object.keys(c.photos).length ? `<div class="cmp" style="margin-top:10px">${['front', 'side', 'back'].map((k) => c.photos[k] ? photoImg(c.photos[k]) : `<div class="ph">—</div>`).join('')}</div>` : ''}
      ${c.reply ? `<div class="reco" style="margin-top:12px"><div class="l2" style="opacity:.7">${t('coachReply')}</div><div style="margin-top:3px;white-space:pre-wrap">${esc(c.reply)}</div></div>` : ''}${(c.actions || []).length ? `<div class="chips" style="margin-top:8px">${c.actions.map((a) => `<span class="chip on sm">${ic('check', 'sm')} ${t('rv_did_' + a)}</span>`).join('')}</div>` : ''}${c.video ? `<a class="btn sm ghost" style="margin-top:8px" href="${esc(c.video)}" target="_blank" rel="noopener">${ic('play', 'sm')} ${t('rv_video')}</a>` : ''}</div>`).join('') : ''}
  </div>`;
}
/* first vs latest check-in photo of the same angle */
function coachPhotos(u, list) {
  const wp = list.filter((c) => c.photos && Object.keys(c.photos).length).slice().reverse(); if (wp.length < 2) return '';
  const a = wp[0], b = wp[wp.length - 1], ks = ['front', 'side', 'back'].filter((k) => a.photos[k] && b.photos[k]); if (!ks.length) return '';
  if (!ks.includes(UI.coPh)) UI.coPh = ks[0];
  const fig = (c, lab) => `<figure>${photoImg(c.photos[UI.coPh])}<figcaption><b>${lab}</b> · ${esc(fmtDate(c.date, { short: true }))}${c.weight ? ' · ' + fmtS(c.weight) + ' ' + t('kg') : ''}</figcaption></figure>`;
  return `<div class="card"><div class="row between" style="margin-bottom:10px;gap:8px;flex-wrap:wrap"><h3 class="serif" style="font-size:19px">${t('co_photosT')}</h3>${ks.length > 1 ? seg('coPh', UI.coPh, ks.map((k) => [k, t('ph_' + k)])) : ''}</div>
    <div class="cmp2">${fig(a, t('co_first'))}${fig(b, t('co_last'))}</div></div>`;
}
A.coPh = (el) => { UI.coPh = el.dataset.v; render(); };
function ciFormHtml(u) {
  if (!UI.ci) UI.ci = { weight: '', meas: {}, photos: {}, win: '', miss: '', q: '', comment: '' };
  const c = UI.ci;
  const cmp = compliance(u), good = cmp != null && cmp >= 0.8, full = !good || UI.ciFull;
  const scale = (k) => `<div class="field"><span>${t('sc_' + k)} <span class="faint">(${t('optional')})</span></span><div class="scale5">${[1, 2, 3, 4, 5].map((n) => `<button class="${c[k] === n ? 'on' : ''}" data-act="ciScale" data-k="${k}" data-v="${n}">${n}</button>`).join('')}</div></div>`;
  return `<div class="card"><h3 class="serif" style="margin-bottom:6px;font-size:20px">${t('newCi')}</h3>${good ? `<div class="ci-good"><b>${t('ci_goodWeek', { n: Math.round(cmp * 100) })}</b><span class="small">${t('ci_goodSub')}</span>${UI.ciFull ? '' : `<button class="link small" data-act="ciFull">${t('ci_full')}</button>`}</div>` : '<div style="height:8px"></div>'}
    <label class="field"><span>${t('weightKg')}</span><input class="input" inputmode="decimal" data-in="ciField" data-k="weight" value="${esc(c.weight)}" placeholder="${esc(fmtS(currentWeight(u)))}"></label>
    ${full ? `<div class="row between" style="margin:2px 0 6px"><span class="tiny muted">${t('ciMeasHint')}</span><button class="link tiny" data-act="measGuide">${t('measHow')}</button></div>
    <div class="grid3">${MEAS_KEYS.map((k) => `<label class="field"><span>${t('m_' + k)}</span><input class="input" inputmode="decimal" data-in="ciMeas" data-k="${k}" value="${esc(c.meas[k] || '')}" placeholder="${t('cm')}"></label>`).join('')}</div>` : ''}
    <div class="label" style="margin:6px 0 8px">${t('photos')}</div>
    <div class="photos">${['front', 'side', 'back'].map((k) => `<label class="photo-slot">${c.photos[k] ? `<img src="${c.photos[k]}" alt="">` : ic('camera')}<span>${t('ph_' + k)}</span><input type="file" accept="image/*" data-ch="ciPhoto" data-k="${k}"></label>`).join('')}</div>
    <p class="tiny muted" style="margin:8px 2px 14px">${t('photosNote')}</p>
    ${full ? `<div class="label" style="margin:6px 0 4px">${t('ci_adh')}</div>${['adhT', 'adhF'].map(scale).join('')}
    <div class="label" style="margin:10px 0 4px">${t('ci_bio')}</div><p class="tiny muted" style="margin:0 0 8px">${t('ci_bioSub')}</p>${CI_BIO.filter((k) => k !== 'adhT' && k !== 'adhF').map(scale).join('')}` : ''}
    <div class="label" style="margin:10px 0 8px">${t('ci_refl')}</div>
    ${[['win', 'ci_win', 'ci_winPh'], ['miss', 'ci_miss', 'ci_missPh'], ['q', 'ci_q', 'ci_qPh']].map((x) => `<label class="field"><span>${t(x[1])}</span><textarea class="input" data-in="ciField" data-k="${x[0]}" placeholder="${esc(t(x[2]))}" style="min-height:58px">${esc(c[x[0]] || '')}</textarea></label>`).join('')}
    ${full ? `<label class="field"><span>${t('comment')}</span><textarea class="input" data-in="ciField" data-k="comment" placeholder="${esc(t('ciCommentPh'))}">${esc(c.comment)}</textarea></label>` : ''}
    <button class="btn block" data-act="ciSend"${UI.ciSending ? ' disabled' : ''}>${UI.ciSending ? t('sending') : t('send')}</button></div>`;
}
IN.ciField = (el) => { UI.ci[el.dataset.k] = el.value; };
IN.ciMeas = (el) => { UI.ci.meas[el.dataset.k] = el.value; };
A.ciFull = () => { UI.ciFull = true; render(); };
A.ciScale = (el) => { const k = el.dataset.k, v = Number(el.dataset.v); UI.ci[k] = UI.ci[k] === v ? 0 : v; render(); };
IN.ciPhoto = async (el) => {
  const f = el.files && el.files[0]; if (!f) return;
  try { UI.ci.photos[el.dataset.k] = await downscaleImage(f, 800); render(); } catch (e) { toast(t('errPhoto'), 'err'); }
};
A.ciSend = async () => {
  const u = me(), c = UI.ci; const w = num(c.weight);
  if (UI.ciSending || !isStudent(u)) return;
  if (!w || w < 30 || w > 300) return toast(t('errWeight'), 'err');
  if (BACKEND && S.session.viaAdmin) return toast(t('previewNoSave'));
  const meas = {};
  for (const k in c.meas) { const v = num(c.meas[k]); if (!v) continue; if (v < 15 || v > 250) return toast(t('errMeas', { m: t('m_' + k) }), 'err'); meas[k] = Math.round(v * 10) / 10; }
  const id = rid('c');
  let photos = Object.assign({}, c.photos);
  if (BACKEND && Object.keys(photos).length) { // upload first; the check-in stores storage paths
    UI.ciSending = true; render();
    try { photos = await beUploadPhotos(id, photos); } catch (e) { console.warn('upload', e); UI.ciSending = false; render(); return toast(t('errUpload'), 'err'); }
    UI.ciSending = false;
  }
  if (Object.keys(c.photos).length && !u.consents.photos) { u.consents.photos = true; }
  const ci = { id, date: today(), weight: w, meas, photos, win: (c.win || '').trim(), miss: (c.miss || '').trim(), q: (c.q || '').trim(), comment: (c.comment || '').trim(), status: 'pending', reply: '' };
  CI_BIO.forEach((k) => { ci[k] = c[k] || null; });
  u.checkins.push(ci);
  u.weights = u.weights.filter((x) => x.date !== today()); u.weights.push({ date: today(), kg: w });
  UI.ci = null; UI.ciFull = false; pushCoach('checkin'); save(); toast(t('ciSent')); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
};

/* =================== PROFILE =================== */
function scrProfile(u) {
  const st = status(u), end = payEnd(u);
  let sub;
  if (st === 'active' || st === 'grace') sub = `<div class="row"><div class="grow"><div class="label">${t('coachSubShort')}</div><div style="font-weight:650;margin-top:3px">${st === 'grace' ? t('subGrace', { d: fmtDate(addDays(end, 3)) }) : t('subUntil', { d: fmtDate(addDays(end, -1)) })}</div></div>${statusPill(st)}</div>`;
  else if (st === 'pending') sub = `<div class="row"><div class="grow"><div class="label">${t('coachSubShort')}</div><div class="small" style="margin-top:3px">${t('subPending')}</div></div>${statusPill(st)}</div>`;
  else sub = `<div class="label">${t('coachSubShort')}</div><p class="small muted" style="margin:6px 0 12px">${st === 'overdue' ? t('subOverdue') : t('subFree')}</p><button class="btn block" data-act="subscribe">${st === 'overdue' ? t('renew') : t('wantSub')}</button>`;
  const theme = S.prefs.theme;
  return `<div class="view">
    <div class="subtop"><h2 style="font-size:26px">${t('nav_profile')}</h2><button class="icon-btn" data-act="editProfile" aria-label="${esc(t('editProfile'))}">${ic('edit')}</button></div>
    <div class="card row" style="gap:16px"><div class="avatar">${esc(initials(u))}</div><div class="grow"><h2>${esc(fullName(u))}</h2><div class="small muted">${esc(contactOf(u))}</div><div class="tiny faint" style="margin-top:4px">ID ${u.id} · ${t('loginVia')}: ${t(u.method === 'email' ? 'email' : 'phone')}</div></div></div>
    <div class="card">${sub}</div>
    ${myDataCard(u)}
    ${!recoveryOk(u) && !S.session.viaAdmin ? `<div class="card advice tap" data-act="recoveryEdit"><div class="row" style="gap:10px">${ic('lock')}<div class="grow"><b>${t('recoveryAskTitle')}</b><div class="small muted" style="margin-top:2px">${t('recoveryAsk')}</div></div>${ic('chev')}</div></div>` : ''}
    <div class="card">
      <div class="set-row tap" data-act="go" data-to="#/chat">${ic('chat')}<span class="grow">${t('contactCoach')}</span>${ic('chev')}</div>
      <a class="set-row tap" href="${WA_LINK}" target="_blank" rel="noopener" data-allow-default="1" style="text-decoration:none">${ic('phone')}<span class="grow">WhatsApp · ${WA_NUMBER}</span>${ic('chev')}</a>
    </div>
    <div class="card">
      <div class="set-row">${ic('globe')}<span class="grow">${t('language')}</span></div>${seg('setLang', lang(), [['az', 'Azərbaycan'], ['ru', 'Русский'], ['en', 'English']])}
      <div class="set-row" style="margin-top:8px">${ic('bell')}<span class="grow">${t('notifications')}</span><button class="toggle${u.notif !== false ? ' on' : ''}" data-act="toggleNotif" aria-label="${esc(t('notifications'))}"></button></div>
      ${u.notif !== false && BACKEND ? pushState() : ''}
    </div>
    ${installCard({ always: true })}
    <div class="card">
      <div class="set-row tap" data-act="changePw">${ic('lock')}<span class="grow">${t('changePw')}</span>${ic('chev')}</div>
      <div class="set-row tap" data-act="recoveryEdit">${ic('user')}<span class="grow">${t('motherName')}<div class="tiny muted">${t(recoveryOk(u) ? 'recoverySet' : 'recoveryNotSet')}</div></span>${recoveryOk(u) ? ic('chev') : '<span class="pill warn">!</span>'}</div>
    </div>
    ${S.session.viaAdmin ? `<button class="btn block ghost" style="margin-bottom:10px" data-act="backToAdmin">${ic('settings', 'sm')} ${t('backToAdmin')}</button>` : ''}
    <button class="btn block danger" data-act="logout">${ic('logout', 'sm')} ${t('logout')}</button>
    <p class="foot-note">${t(BACKEND ? 'protoNoteBe' : 'protoNote')}</p>
  </div>`;
}
/* after the coach reset the password: the student must choose a new one before using the app */
function scrForcePw(u) {
  return `<div class="view auth"><div class="logo">${logoMark(56)}${langChips()}</div>
    <div class="card solid" style="margin-top:28px"><h2 style="margin-bottom:6px">${t('newPwTitle')}</h2><p class="small muted" style="margin:0 0 14px">${t('newPwSub', { name: esc(u.profile.first || '') })}</p>
      <label class="field"><span>${t('newPw')}</span><div class="input-wrap"><input class="input" id="fp-pw" type="${UI.showPw ? 'text' : 'password'}" autocomplete="new-password" placeholder="${esc(t('pwMin'))}"><button class="suffix-btn" type="button" data-act="togglePw">${ic(UI.showPw ? 'eyeOff' : 'eye')}</button></div></label>
      <label class="field"><span>${t('pwConfirm')}</span><input class="input" id="fp-pw2" type="${UI.showPw ? 'text' : 'password'}" autocomplete="new-password" data-enter="forcePwSave"></label>
      <div id="fp-err" class="err-text"></div>
      <button class="btn block" data-act="forcePwSave">${t('save')}</button>
      <button class="btn block line" style="margin-top:10px" data-act="logout">${ic('logout', 'sm')} ${t('logout')}</button></div></div>`;
}
A.forcePwSave = async () => {
  const u = me(), a = $('#fp-pw').value, b = $('#fp-pw2').value, err = $('#fp-err');
  if (a.length < 6) { err.textContent = t('errPwShort'); return; }
  if (a !== b) { err.textContent = t('errPwMatch'); return; }
  const btn = $('[data-act="forcePwSave"]'); if (btn) btn.disabled = true;
  if (BACKEND) { const ok = await beSetNewPw(a, err); if (btn) btn.disabled = false; if (!ok) return; }
  else { u.salt = rid('s'); u.pw = await hashPw(u.salt, a); delete u.mustChangePw; save(); }
  toast(t('pwChanged')); go('#/home'); render();
};
/* ---------- form check: the student picks an exercise and sends a video, the coach watches and replies ---------- */
const LOCAL_VIDEOS = {}; // local mode only: object URLs, gone after a reload
function videoHtml(path) { return `<video class="fc-video" controls playsinline preload="metadata" data-vp="${esc(path)}"></video>`; }
function hydrateVideos() {
  $$('video[data-vp]').forEach(async (v) => {
    if (v.dataset.done) return; v.dataset.done = '1';
    const p = v.dataset.vp;
    try {
      if (p.startsWith('local:')) { if (LOCAL_VIDEOS[p]) v.src = LOCAL_VIDEOS[p]; else v.replaceWith(Object.assign(document.createElement('p'), { className: 'tiny muted', textContent: t('fcLocalGone') })); }
      else if (BACKEND) v.src = await videoUrl(p);
    } catch (e) { console.warn('video', e); }
  });
}
function fcItemHtml(x, admin) {
  const e = ex(x.exId);
  return `<div class="card fc-item"><div class="row between wrap" style="gap:8px"><div><b>${esc(exName(e))}</b><div class="tiny muted">${esc(fmtDate(x.date, { wd: true }))}</div></div><span class="pill ${x.reply ? 'good' : 'warn'}">${t(x.reply ? 'fcReplied' : 'fcPending')}</span></div>
    ${videoHtml(x.path)}
    ${x.note ? `<p class="small" style="margin:8px 0 0">“${esc(x.note)}”</p>` : ''}
    ${x.reply ? `<div class="reco" style="margin-top:10px"><div class="l2" style="opacity:.7">${t('coachReply')}</div><div style="margin-top:3px">${esc(x.reply)}</div></div>` : ''}
    ${admin ? `<label class="field" style="margin:10px 0 0"><span>${t(x.reply ? 'fcEditReply' : 'fcReplyLbl')}</span><textarea class="input" id="fcr-${x.id}" placeholder="${esc(t('fcReplyPh'))}">${esc(x.reply || '')}</textarea></label><button class="btn sm" style="margin-top:8px" data-act="fcReply" data-id="${x.id}">${ic('send', 'sm')} ${t('send')}</button>`
      : (!x.reply ? `<button class="btn sm line" style="margin-top:10px" data-act="fcDel" data-id="${x.id}">${ic('trash', 'sm')} ${t('delete')}</button>` : '')}</div>`;
}
function formCheckCard(u) {
  const list = (u.formChecks || []).slice().sort((a, b) => (a.at < b.at ? 1 : -1));
  return `<div class="label" style="margin:22px 4px 10px">${t('fcTitle')}</div>
    <div class="card"><div class="row" style="gap:12px;align-items:flex-start"><div class="ic-sq">${ic('camera', 'sm')}</div><div class="grow"><b>${t('fcHead')}</b><div class="small muted" style="margin-top:2px">${t('fcSub')}</div></div></div>
      <button class="btn block" style="margin-top:12px" data-act="fcNew">${ic('plus', 'sm')} ${t('fcNew')}</button></div>
    ${list.map((x) => fcItemHtml(x, false)).join('')}`;
}
A.fcNew = () => {
  const u = me();
  const mine = []; (prog(u).days || []).forEach((d) => d.items.forEach((it) => { if (!mine.includes(it.exId)) mine.push(it.exId); }));
  const opts = (mine.length ? `<optgroup label="${esc(t('fcFromProgram'))}">${mine.map((id) => `<option value="${id}">${esc(exName(ex(id)))}</option>`).join('')}</optgroup>` : '') + exOptions(mine[0] || 'squat');
  openSheet(`<h2 style="margin-bottom:4px">${t('fcNew')}</h2><p class="small muted" style="margin:0 0 12px">${t('fcSub')}</p>
    <label class="field"><span>${t('fcExercise')}</span><select class="input" id="fc-ex">${opts}</select></label>
    <label class="field"><span>${t('fcFile')}</span><input class="input" id="fc-file" type="file" accept="video/*"><small class="muted">${t('fcFileHint')}</small></label>
    <label class="field"><span>${t('fcNote')}</span><textarea class="input" id="fc-note" placeholder="${esc(t('fcNotePh'))}"></textarea></label>
    ${BACKEND ? '' : `<p class="tiny muted">${t('fcLocalNote')}</p>`}
    <div id="fc-err" class="err-text"></div>
    <button class="btn block" data-act="fcSend">${ic('send', 'sm')} ${t('fcSend')}</button>`);
  if (mine[0]) $('#fc-ex').value = mine[0];
};
A.fcSend = async () => {
  const u = me(), file = ($('#fc-file').files || [])[0], err = $('#fc-err'), exId = $('#fc-ex').value, note = $('#fc-note').value.trim();
  if (S.session && S.session.viaAdmin) return toast(t('previewNoSave'));
  if (!file) { err.textContent = t('fcErrFile'); return; }
  if (!/^video\//.test(file.type || 'video/')) { err.textContent = t('fcErrType'); return; }
  if (file.size > 50 * 1024 * 1024) { err.textContent = t('fcErrSize', { mb: Math.round(file.size / 1048576) }); return; }
  const btn = $('[data-act="fcSend"]'); if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> ' + esc(t('fcSending')); }
  const id = rid('fc');
  try {
    let path;
    if (BACKEND) path = await beUploadVideo(id, file);
    else { path = 'local:' + id; LOCAL_VIDEOS[path] = URL.createObjectURL(file); }
    u.formChecks = u.formChecks || [];
    u.formChecks.push({ id, date: today(), at: new Date().toISOString(), exId, note, path, size: file.size });
    pushCoach('form'); save(); closeSheet(); toast(t('fcSent')); render();
  } catch (e) {
    console.warn('form check upload', e);
    if (btn) { btn.disabled = false; btn.innerHTML = esc(t('fcSend')); }
    err.textContent = /size|exceed|large/i.test(String(e && (e.message || e.error))) ? t('fcErrSize', { mb: Math.round(file.size / 1048576) }) : t('errNet');
  }
};
A.fcDel = async (el) => {
  const u = me(), x = (u.formChecks || []).find((y) => y.id === el.dataset.id); if (!x || !confirm(t('confirmDelete'))) return;
  if (BACKEND && !x.path.startsWith('local:')) await beDeleteVideo(x.path);
  u.formChecks = u.formChecks.filter((y) => y.id !== x.id); save(); render();
};
/* starting body measurements (count as week 1 in the progress comparison) — for anyone who skipped them at sign-up */
function measFieldsHtml(prefix, vals) {
  return `<div class="meas-list">${MEAS_KEYS.map((k) => `<label class="field meas-f"><span>${t('m_' + k)}, ${t('cm')}${(k === 'neck' || k === 'waist' || (k === 'hips' && me() && me().profile.sex !== 'm')) ? ' <b class="need">*</b>' : ''}</span><input class="input" id="${prefix}-${k}" inputmode="decimal" value="${esc(inNum(vals[k]))}" placeholder="${t('cm')}"><small class="muted">${t('mh_' + k)}</small></label>`).join('')}</div>`;
}
A.measEdit = () => {
  const u = me(); if (!u) return;
  openSheet(`<h2 style="margin-bottom:4px">${t('measTitle')}</h2><p class="small muted" style="margin:0 0 10px">${t('measEditSub')}</p>
    <div class="recovery-note">${ic('scale', 'sm')}<div>${t('measWhy')}</div></div>
    ${measFieldsHtml('me', u.profile.meas || {})}
    <div id="me-err" class="err-text"></div>
    <button class="btn block" data-act="measSave">${t('save')}</button>`, { wide: true });
};
A.measSave = () => {
  const u = me(), m = {}, err = $('#me-err');
  for (const k of MEAS_KEYS) {
    const v = num($('#me-' + k).value);
    if (v == null) continue;
    if (v < 15 || v > 250) { err.textContent = t('errMeas', { m: t('m_' + k) }); return; }
    m[k] = Math.round(v * 10) / 10;
  }
  u.profile.meas = m; save(); closeSheet(); toast(t('saved')); render();
};
A.noteEdit = () => {
  const u = me(); if (!u) return;
  openSheet(`<h2 style="margin-bottom:4px">${t('hnTitle')}</h2><p class="small muted" style="margin:0 0 10px">${t('hnSub')}</p>
    ${isStudent(u) ? `<div class="recovery-note">${ic('lock', 'sm')}<div>${t('hnCoach')}</div></div>` : ''}
    <textarea class="input" id="hn-text" maxlength="600" rows="5" placeholder="${esc(t('hnPh'))}">${esc(u.profile.healthNote || '')}</textarea>
    <button class="btn block" style="margin-top:12px" data-act="noteSave">${t('save')}</button>`);
};
A.noteSave = () => {
  const u = me(), el = $('#hn-text'); if (!u || !el) return;
  const v = el.value.trim().slice(0, 600);
  if (v) u.profile.healthNote = v; else delete u.profile.healthNote;
  save(); closeSheet(); toast(t('saved')); render();
};
A.measGuide = () => openSheet(`<h2 style="margin-bottom:10px">${t('measHowTitle')}</h2><div class="recovery-note">${ic('scale', 'sm')}<div>${t('measWhy')}</div></div>
  ${MEAS_KEYS.map((k) => `<div class="adv-row"><b>${t('m_' + k)}</b><div class="small muted">${t('mh_' + k)}</div></div>`).join('')}<p class="tiny muted" style="margin:10px 0 0">${t('measTips')}</p>`);
/* set / change the recovery answer (mother's name) after sign-up */
A.recoveryEdit = () => {
  openSheet(`<h2 style="margin-bottom:6px">${t('motherName')}</h2>
    <div class="recovery-note" style="margin:0 0 12px">${ic('lock', 'sm')}<div><b>${t('motherNoteTitle')}</b> ${t('motherNote')}</div></div>
    <div class="field"><span>${t('motherName')}</span>${dobPick('rc-dob', me().profile.dob)}</div>
    <div id="rc-err" class="err-text"></div>
    <button class="btn block" data-act="recoverySave">${t('save')}</button>`);
};
A.recoverySave = async () => {
  const dob = dobRead('rc-dob'), err = $('#rc-err');
  if (!dob) { err.textContent = t('errMother'); return; }
  const v = dobAnswer(dob);
  const btn = $('[data-act="recoverySave"]'); if (btn) btn.disabled = true;
  const ok = await saveRecoveryAnswer(v);
  if (!ok) { if (btn) btn.disabled = false; err.textContent = t('errNet'); return; }
  closeSheet(); toast(t('recoverySaved')); render();
};
/* body metrics: BMI with scale, healthy weight range, body fat (best method), lean mass, FFMI, waist ratios, energy */
function bodyCard(u, opts) {
  const o = opts || {};
  const w = currentWeight(u), b = bodySnapshot(u, w, latestMeas(u)), tg = targets(u);
  if (!b.bmi) return '';
  const lo = 15, hi = 40, pos = clamp((b.bmi - lo) / (hi - lo) * 100, 0, 100);
  const segs = [[15, 18.5, 'u'], [18.5, 25, 'n'], [25, 30, 'o'], [30, 40, 'b']].map((s) => `<i class="bs-${s[2]}" style="width:${((s[1] - s[0]) / (hi - lo) * 100).toFixed(1)}%"></i>`).join('');
  const toRange = w < b.healthyMin ? b.healthyMin - w : w > b.healthyMax ? w - b.healthyMax : 0;
  const row = (k, v, extra) => `<div class="bm-row"><span class="muted">${k}</span><b class="num">${v}</b>${extra ? `<span class="tiny muted">${extra}</span>` : '<span></span>'}</div>`;
  const good = b.bmiCat === 'bmiNormal';
  return `<div class="card">
    <div class="card-h"><div><div class="label">${t('bodyMetrics')}</div><h3 style="margin-top:4px">${t('bmiTitle')}</h3></div>${ic('scale')}</div>
    <div class="row between" style="align-items:flex-end"><div class="big num">${fmtS(b.bmi, 1)}</div><span class="pill ${good ? 'good' : 'warn'}">${t(b.bmiCat)}</span></div>
    <div class="bmi-scale"><div class="bs-bar">${segs}</div><span class="bs-mk" style="left:${pos.toFixed(1)}%"></span><div class="bs-lbl"><span>15</span><span style="left:${((18.5 - lo) / (hi - lo) * 100).toFixed(1)}%">18,5</span><span style="left:${((25 - lo) / (hi - lo) * 100).toFixed(1)}%">25</span><span style="left:${((30 - lo) / (hi - lo) * 100).toFixed(1)}%">30</span><span style="left:100%">40</span></div></div>
    <p class="small" style="margin:14px 0 0">${t('healthyRange', { a: fmtS(b.healthyMin, 1), b: fmtS(b.healthyMax, 1) })}${toRange ? ' · ' + t(w > b.healthyMax ? 'aboveRange' : 'belowRange', { n: fmtS(toRange, 1) }) : ' · ' + t('inRange')}</p>
    <div class="sep"></div>
    ${b.bf == null ? `<div class="recovery-note" style="margin:4px 0 8px">${ic('scale', 'sm')}<div><b>${t('bfNeedTitle')}</b> ${t('bfNeedList', { list: b.bfMissing.map((k) => t('m_' + k)).join(', ') })}${o.admin ? '' : `<div style="margin-top:8px"><button class="btn sm" data-act="bodyAdd">${ic('plus', 'sm')} ${t('addMeasures')}</button></div>`}</div></div>`
      : row(t('pm_bf'), '≈' + fmtS(b.bf, 1) + '%', '±' + b.bfErr + ' · ' + t(b.bfCat)) + row(t('fatMass'), fmtS(b.fatKg, 1) + ' ' + t('kg'), '') + row(t('pm_ffm'), fmtS(b.ffm, 1) + ' ' + t('kg'), '') + row('FFMI', fmtS(b.ffmi, 1), b.ffmiNorm ? t('ffmiNorm', { n: fmtS(b.ffmiNorm, 1) }) : '')}
    ${row(t('pm_whtr'), b.whtr == null ? '—' : fmtS(b.whtr, 2), b.whtrCat ? t(b.whtrCat) : t('needWaist'))}
    ${row(t('whr'), b.whr == null ? '—' : fmtS(b.whr, 2), b.whr == null ? t('needHips') : (b.whr >= (u.profile.sex === 'm' ? 0.9 : 0.85) ? t('whrRisk') : t('whrOk')))}
    ${row('BMI Prime', fmtS(b.bmiPrime, 2), '')}
    ${row(t('bmrShort'), fmtNum(tg.bmr) + ' ' + t('kcal'), t('tdeeShort') + ' ' + fmtNum(tg.tdee))}
    ${o.admin || b.bf == null ? '' : `<button class="btn sm ghost" style="margin-top:10px" data-act="bodyAdd">${ic('edit', 'sm')} ${t('measEditBtn')}</button>`}
  </div>`;
}
A.setTheme = (el) => { S.prefs.theme = el.dataset.v; save(); render(); };
A.toggleNotif = async () => { const u = me(); u.notif = u.notif === false; save(); render(); if (u.notif) { const ok = await askNotifyPermission(); if (ok) { toast(t('notifOn')); await pushSync(); render(); } } else pushOff(); };
A.notifAllow = async () => { const ok = await askNotifyPermission(); toast(t(ok ? 'notifOn' : 'notifDenied'), ok ? '' : 'err'); render(); };
A.logout = async () => {
  UI.log = null; UI.logKeep = {}; UI.ci = null;
  if (BACKEND) { await beLogout(); go('#/'); render(); return; }
  S.session = null; save(); go('#/');
};
A.backToAdmin = () => {
  S.session = { admin: true }; save(); go('#/admin');
  if (BACKEND) { BE.previewWarned = false; beRefresh(true); } // drops anything changed while previewing
};
A.changePw = () => {
  openSheet(`<h2 style="margin-bottom:14px">${t('changePw')}</h2>
    <label class="field"><span>${t('pwOld')}</span><input class="input" type="password" id="pw-old"></label>
    <label class="field"><span>${t('pwNew')}</span><input class="input" type="password" id="pw-new" placeholder="${esc(t('pwMin'))}"></label>
    <label class="field"><span>${t('pwConfirm')}</span><input class="input" type="password" id="pw-new2"></label>
    <div class="err-text" id="pw-err"></div><button class="btn block" data-act="savePw">${t('save')}</button>`);
};
A.savePw = async () => {
  const u = me(), e = $('#pw-err');
  if (BACKEND) {
    const n = $('#pw-new').value; if (n.length < 6) { e.textContent = t('errPwShort'); return; }
    if (n !== $('#pw-new2').value) { e.textContent = t('errPwMatch'); return; }
    if (S.session.viaAdmin) { e.textContent = t('previewNoSave'); return; }
    if (await beChangePw($('#pw-old').value, n, e)) { closeSheet(); toast(t('pwChanged')); }
    return;
  }
  if ((await hashPw(u.salt, $('#pw-old').value)) !== u.pw) { e.textContent = t('errPwOld'); return; }
  const n = $('#pw-new').value; if (n.length < 6) { e.textContent = t('errPwShort'); return; }
  if (n !== $('#pw-new2').value) { e.textContent = t('errPwMatch'); return; }
  u.salt = rid('s'); u.pw = await hashPw(u.salt, n); save(); closeSheet(); toast(t('pwChanged'));
};
A.editProfile = () => {
  const p = me().profile;
  UI.ep = { sex: p.sex, activity: p.activity, goal: p.goal, pace: p.pace || 0.5, exp: p.exp };
  openSheet(epHtml());
};
function epHtml() {
  const u = me(), p = u.profile, e = UI.ep;
  return `<h2 style="margin-bottom:14px">${t('pf_personal')}</h2>
    <div class="grid2"><label class="field"><span>${t('firstName')}</span><input class="input" id="ep-first" value="${esc(p.first)}"></label><label class="field"><span>${t('lastName')}</span><input class="input" id="ep-last" value="${esc(p.last)}"></label></div>
    <div class="field"><span>${t('sex')}</span>${seg('epSex', e.sex, [['m', t('male')], ['f', t('female')]])}</div>
    <label class="field"><span>${t('dob')}</span><input class="input" type="date" id="ep-dob" value="${esc(p.dob)}"></label>
    <div class="grid2"><label class="field"><span>${t('heightCm')}</span><input class="input" inputmode="decimal" id="ep-h" value="${esc(p.height)}"></label><label class="field"><span>${t('weightKg')}</span><input class="input" inputmode="decimal" id="ep-w" value="${esc(inNum(currentWeight(u)))}"></label></div>
    <label class="field"><span>${t('activity')}</span><select class="input" id="ep-act">${[0, 1, 2, 3, 4].map((i) => `<option value="${i}"${e.activity === i ? ' selected' : ''}>${t('act' + i)}</option>`).join('')}</select></label>
    <div class="field"><span>${t('exp_q')}</span>${expSeg(e.exp, 'epExp')}</div>
    <button class="btn block" data-act="saveProfile">${t('save')}</button>`;
}
function epKeep(fn) { const ids = ['ep-first', 'ep-last', 'ep-dob', 'ep-h', 'ep-w', 'ep-act']; const v = {}; ids.forEach((i) => { v[i] = $('#' + i).value; }); fn(); setSheet(epHtml()); ids.forEach((i) => { $('#' + i).value = v[i]; }); }
A.epSex = (el) => epKeep(() => { UI.ep.sex = el.dataset.v; });
A.epGoal = (el) => epKeep(() => { UI.ep.goal = el.dataset.v; if (el.dataset.v === 'gain' && UI.ep.pace > 0.5) UI.ep.pace = 0.25; });
A.epPace = (el) => epKeep(() => { UI.ep.pace = Number(el.dataset.v); });
A.epExp = (el) => epKeep(() => { UI.ep.exp = Number(el.dataset.v); });
A.saveProfile = () => {
  const u = me(), p = u.profile, e = UI.ep;
  const h = num($('#ep-h').value), w = num($('#ep-w').value);
  if (!h || h < 120 || h > 230) return toast(t('errHeight'), 'err');
  if (!w || w < 30 || w > 300) return toast(t('errWeight'), 'err');
  p.first = $('#ep-first').value.trim() || p.first; p.last = $('#ep-last').value.trim() || p.last; p.dob = $('#ep-dob').value || p.dob;
  p.sex = e.sex; p.height = h; p.activity = Number($('#ep-act').value); if (e.exp != null) p.exp = e.exp;
  if (Math.abs(w - currentWeight(u)) > 0.01) { u.weights = u.weights.filter((x) => x.date !== today()); u.weights.push({ date: today(), kg: w }); }
  save(); closeSheet(); toast(t('saved')); render();
};
