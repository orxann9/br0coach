/* br0coach — user-facing screens (auth, home, workout, food, check-in, profile, bell, chat) */
'use strict';

const UI = {
  authTab: 'login', regStep: 1, reg: { method: 'phone', sex: '', activity: 1, goal: 'maintain', pace: 0.5, meas: {}, consents: { data: false, photos: false } }, showPw: false,
  workTab: 'program', progEx: null, log: null, cat: { q: '', c: 'all' },
  foodDate: null, microMode: 'day', microMeal: 'b', af: null,
  ci: null, carousel: 0,
  timer: { secs: 90, left: 0, run: false, h: null }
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
      ${BACKEND ? `<p class="small" style="text-align:center;margin:14px 0 0"><button class="link small" data-act="forgotPw">${t('forgotPw')}</button></p><p id="li-forgot" class="small muted" style="text-align:center;margin:6px 0 0"></p>` : ''}
      <p class="small muted" style="text-align:center;margin-top:16px">${t('noAccount')} <button class="link" data-act="authTab" data-v="register">${t('register')}</button></p>`;
  } else body = regStepHtml();
  return `<div class="view auth">
    <div class="logo">${logoMark(56)}${langChips()}</div>
    <h1>${tab === 'login' ? t('authTitle') : t('regTitle')}</h1>
    <p class="muted" style="margin:0 0 22px">${tab === 'login' ? t('authSub') : t('regSub')}</p>
    <div style="margin-bottom:18px">${seg('authTab', tab, [['login', t('signIn')], ['register', t('register')]])}</div>
    <div class="card solid">${body}</div>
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
    <div class="label" style="margin:2px 0 8px">${t('activity')}</div>
    ${[0, 1, 2, 3, 4].map((i) => `<div class="opt${r.activity === i ? ' on' : ''}" data-act="regAct" data-v="${i}"><div class="grow"><b>${t('act' + i)}</b><div class="small muted">${t('act' + i + 'd')}</div></div></div>`).join('')}
    <div class="label" style="margin:16px 0 8px">${t('goal')}</div>
    ${seg('regGoal', r.goal, [['lose', t('goalLose')], ['maintain', t('goalKeep')], ['gain', t('goalGain')]])}
    ${r.goal !== 'maintain' ? `<div class="label" style="margin:14px 0 8px">${t('pace')}</div>${seg('regPace', r.pace, (r.goal === 'lose' ? [0.25, 0.5, 0.75, 1] : [0.25, 0.5]).map((v) => [v, fmtS(v, 2) + ' ' + t('kgWk')]))}` : ''}
    <div class="row between" style="margin:18px 0 8px"><div class="label">${t('measOpt')}</div>${r.skipMeas ? `<button class="link small" data-act="regMeasShow">${t('add')}</button>` : `<button class="link small" data-act="regSkipMeas">${t('skip')}</button>`}</div>
    ${r.skipMeas ? `<p class="small muted" style="margin:0 0 8px">${t('measSkipped')}</p>` : `<div class="grid3">${['neck', 'waist', 'hips', 'chest', 'arm', 'thigh'].map((k) => `<label class="field"><span>${t('m_' + k)}</span><input class="input" inputmode="decimal" data-in="regMeas" data-k="${k}" value="${esc(r.meas[k] || '')}" placeholder="${t('cm')}"></label>`).join('')}</div>`}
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
IN.regMeas = (el) => { UI.reg.meas[el.dataset.k] = num(el.value); };
A.regConsent = (el) => { UI.reg.consents[el.dataset.k] = !UI.reg.consents[el.dataset.k]; render(); };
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
  if (!r.consents.data) return regErr(t('errConsent'));
  const u = newUser({ phone: r.phone, email: r.email, method: r.phone ? 'phone' : 'email', salt: r.salt, pw: r.pw,
    profile: { first: r.first.trim(), last: r.last.trim(), sex: r.sex, dob: r.dob, height: num(r.height), weight: num(r.weight), activity: r.activity, goal: r.goal, pace: r.goal === 'maintain' ? 0 : r.pace, meas: r.skipMeas ? {} : Object.assign({}, r.meas) },
    consents: Object.assign({}, r.consents) });
  u.weights.push({ date: today(), kg: num(r.weight) });
  pushNote(u, { kind: 'system', tkey: 'nfWelcome', route: '#/home' });
  if (BACKEND) {
    u.id = null; u.salt = ''; u.pw = '';
    if (!(await beRegister(u, r.pwPlain))) return;
    u.id = me() ? me().id : '';
  } else { S.users.push(u); S.session = { userId: u.id }; save(); }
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
function scrHome(u) {
  const td = today(), tg = targets(u), tot = dayTotals(u, td), student = isStudent(u);
  const bcs = feed(u).filter((i) => i.kind === 'broadcast' || i.kind === 'promo').slice(0, 6);
  UI.carousel = Math.min(UI.carousel, Math.max(0, bcs.length - 1));
  const left = tg.kcal - tot.kcal;
  const week = [];
  for (let i = 6; i >= 0; i--) { const d = addDays(td, -i); week.push({ v: dayTotals(u, d).kcal, label: tArr('wdShort')[weekday(d)], sel: i === 0 }); }
  const mac = [['p', t('protein'), tot.p, tg.p], ['f', t('fat'), tot.f, tg.f], ['c', t('carbs'), tot.c, tg.c]];
  let todayCard;
  if (student) {
    const plan = todaysPlan(u, td);
    todayCard = plan
      ? `<div class="card tap today-card" data-act="go" data-to="#/workout/day/${plan.idx}"><div class="ic">${ic('dumbbell', 'lg')}</div><div class="grow"><div class="label">${t('today')}</div><h3 style="margin-top:3px">${t('trainDay', { n: ordinal(plan.idx + 1) })}</h3><div class="small muted">${esc(plan.day.name || '')} · ${plan.day.items.length} ${plural(plan.day.items.length, 'exPl')}</div></div>${ic('chev')}</div>`
      : `<div class="card tap today-card" data-act="go" data-to="#/workout"><div class="ic">${ic('moon', 'lg')}</div><div class="grow"><div class="label">${t('today')}</div><h3 style="margin-top:3px">${t('restDay')}</h3><div class="small muted">${t('restDaySub')}</div></div>${ic('chev')}</div>`;
  } else {
    todayCard = `<div class="card tap today-card" data-act="openCatalog"><div class="ic">${ic('plus', 'lg')}</div><div class="grow"><div class="label">${t('today')}</div><h3 style="margin-top:3px">${t('addActivity')}</h3><div class="small muted">${t('addActivitySub')}</div></div>${ic('chev')}</div>`;
  }
  return `<div class="view">
    <div class="top"><div><div class="hello">${t('hello', { name: '<b>' + esc(u.profile.first) + '</b>' })}</div><div class="date muted small">${esc(fmtDate(td, { wd: true }))}${simChip()}</div></div>${bellBtn(u)}</div>
    ${bcs.length ? `<div class="carousel" id="bc-car">${bcs.map((b) => `<div class="card solid${bcs.length === 1 ? ' only' : ''}" data-act="readNote" data-id="${esc(b.id)}" data-to="">
        ${b.img ? `<img class="bc-img" src="${esc(b.img)}" alt="">` : ''}
        <div class="row between" style="margin-bottom:8px"><span class="label">${t(b.kind === 'promo' ? 'promo' : 'fromCoach')}</span>${b.unread ? '<span class="pill dark">' + t('new') + '</span>' : ''}</div>
        <div style="font-weight:600;letter-spacing:-0.01em">${esc(b.text)}</div><div class="tiny faint" style="margin-top:8px">${esc(fmtDate(b.date))}</div></div>`).join('')}</div>
      ${bcs.length > 1 ? `<div class="dots" id="bc-dots">${bcs.map((b, i) => '<i class="' + (i === UI.carousel ? 'on' : '') + '"></i>').join('')}</div>` : ''}` : ''}
    <div class="card tap" data-act="go" data-to="#/food">
      <div class="card-h"><div class="label">${t('calories')}</div><span class="pill ${left < 0 ? 'bad' : 'good'}">${left < 0 ? t('kcalOver', { n: fmtNum(-left) }) : t('kcalLeft', { n: fmtNum(left) })}</span></div>
      <div class="big num">${fmtNum(tot.kcal)} <small>/ ${fmtNum(tg.kcal)} ${t('kcal')}</small></div>
      <div class="bar amber" style="margin:14px 0 16px"><i style="width:${clamp(tot.kcal / tg.kcal * 100, 0, 100).toFixed(1)}%"></i></div>
      <div class="macros">${mac.map((m) => `<div class="macro">${ring(m[3] ? m[2] / m[3] : 0)}<div><div class="t">${m[1]}</div><div class="v num">${fmtNum(m[2])}<span class="faint">/${fmtNum(m[3])} ${t('g')}</span></div></div></div>`).join('')}</div>
      ${tg.coach ? `<div class="tiny muted" style="margin-top:12px">${ic('check', 'sm')} ${t('coachSet')}</div>` : ''}
      <div class="sep"></div>
      <div class="row between" style="margin-bottom:10px"><span class="label">${t('last7')}</span><span class="tiny muted">${t('kcal')}</span></div>
      ${barsHtml(week)}
    </div>
    ${todayCard}
    ${progressPanel(u)}
  </div>`;
}
function progressPanel(u) {
  const student = isStudent(u);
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
    const show = (v) => (v == null ? '—' : (k === 'bf' ? '≈' + fmtS(v, 0) + '% <span class="tiny faint">±3</span>' : fmtS(v, dec) + (unit ? ' <span class="tiny faint">' + unit + '</span>' : '')));
    return `<div class="metric"><div class="label">${t('pm_' + k)}</div><div class="v num">${show(vb)} ${delta}</div><div class="from num">${t('week1')}: ${va == null ? '—' : (k === 'bf' ? '≈' + fmtS(va, 0) + '%' : fmtS(va, dec))}</div></div>`;
  }).join('');
  const inner = `<div class="card-h"><div><div class="label">${t('progressTitle')}</div><h3 style="margin-top:4px">${t('week1Now')}</h3></div>${ic('chart')}</div><div class="metrics">${tiles}</div>
    ${b.bf == null ? `<p class="tiny muted" style="margin:12px 0 0">${t('bfHint')}</p>` : `<p class="tiny muted" style="margin:12px 0 0">${t('bfNote')}</p>`}`;
  if (student) return '<div class="card">' + inner + '</div>';
  return `<div class="card locked"><div class="blur">${inner}</div><div class="lock-over"><div class="lock-badge">${ic('lock')}</div><h3>${t('lockedTitle')}</h3><p class="small muted" style="margin:0;max-width:260px">${t('lockedSub')}</p><button class="btn" data-act="subscribe">${t('coachSub')}</button></div></div>`;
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
    save(); toast(t('requestSent'));
  } else if (st === 'pending') toast(t('requestAlready'));
  else if (st === 'overdue' || st === 'grace') { u.chat.push({ from: 'u', text: t('renewMsg'), at: new Date().toISOString() }); save(); toast(t('requestSent')); }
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
  u.chat.push({ from: 'u', text: v, at: new Date().toISOString() }); save(); render();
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
  const tabs = student ? [['program', t('program')], ['progress', t('progress')], ['history', t('history')]] : [['history', t('history')], ['progress', t('progress')]];
  if (!tabs.some((x) => x[0] === UI.workTab)) UI.workTab = tabs[0][0];
  let body = '';
  if (UI.workTab === 'program') body = programTab(u);
  else if (UI.workTab === 'progress') body = progressTab(u);
  else body = historyTab(u);
  return `<div class="view">
    <div class="subtop"><h2 style="font-size:26px">${t('nav_workout')}</h2><button class="icon-btn dark" data-act="openCatalog" aria-label="${esc(t('addActivity'))}">${ic('plus')}</button></div>
    <div style="margin-bottom:14px">${seg('workTab', UI.workTab, tabs)}</div>
    ${!student ? `<div class="card solid today-card" style="padding:14px"><div class="grow small">${t('freeWorkoutNote')}</div><button class="btn sm" data-act="subscribe">${t('coachSub')}</button></div>` : ''}
    ${body}
  </div>`;
}
A.workTab = (el) => { UI.workTab = el.dataset.v; render(); };
function programTab(u) {
  const p = u.program;
  if (!p || !p.days.length) return `<div class="card"><div class="empty"><div class="ic">${ic('clip')}</div><h3>${t('noProgram')}</h3><p class="small">${t('noProgramSub')}</p><button class="btn ghost" data-act="openCatalog">${ic('plus', 'sm')} ${t('addActivity')}</button></div></div>`;
  const td = today(), wd = weekday(td), plan = todaysPlan(u, td);
  const week = `<div class="card"><div class="label" style="margin-bottom:10px">${t('weekSchedule')}</div><div class="week">${tArr('wdShort').map((n, i) => { const di = p.schedule[i]; return `<div class="d${di >= 0 ? ' train' : ''}${i === wd ? ' now' : ''}">${n}<b>${di >= 0 ? di + 1 : '·'}</b></div>`; }).join('')}</div></div>`;
  const days = p.days.map((d, i) => {
    const isToday = plan && plan.idx === i;
    const doneToday = d.items.filter((it) => u.workouts.some((w) => w.date === td && w.exId === it.exId && w.dayIdx === i)).length;
    return `<div class="card tap day-card${isToday ? ' today' : ''}" data-act="go" data-to="#/workout/day/${i}"><div class="row"><div class="grow"><div class="row" style="gap:8px"><h3>${t('dayN', { n: ordinal(i + 1) })}</h3>${isToday ? '<span class="pill">' + t('today') + '</span>' : ''}</div><div class="small muted" style="margin-top:3px">${esc(d.name || '')} · ${d.items.length} ${plural(d.items.length, 'exPl')}${isToday && doneToday ? ' · ' + t('doneOf', { a: doneToday, b: d.items.length }) : ''}</div></div>${ic('chev')}</div></div>`;
  }).join('');
  return week + days;
}
function scrDay(u, idx) {
  const d = u.program && u.program.days[idx];
  if (!d) return scrWorkout(u);
  const td = today();
  return `<div class="view">
    <div class="subtop"><button class="icon-btn" data-act="back" data-to="#/workout">${ic('back')}</button><h2>${t('dayN', { n: ordinal(idx + 1) })}</h2></div>
    <p class="muted" style="margin:-6px 0 14px">${esc(d.name || '')}</p>
    <div class="card">${d.items.map((it, j) => {
      const e = ex(it.exId); const rec = recommend(u, it.exId, it);
      const done = u.workouts.some((w) => w.date === td && w.exId === it.exId && w.dayIdx === idx);
      return `<div class="list-item tap" data-act="go" data-to="#/log/${idx}/${j}">${exImg(e)}<div class="grow"><div style="font-weight:650;letter-spacing:-0.01em">${esc(exName(e))}</div><div class="small muted">${it.sets} × ${it.repMin}–${it.repMax} · ${rec.kg ? fmtS(rec.kg) + ' ' + t('kg') : t('bodyweight')}</div></div>${done ? '<span class="check on">' + ic('check', 'sm') + '</span>' : ic('chev')}</div>`;
    }).join('')}</div>
  </div>`;
}
function recoText(rec) {
  if (rec.bodyweight) return t('recoToday') + ': ' + rec.reps + ' ' + t('repsShort');
  return t('recoToday') + ': ' + (rec.kg ? fmtS(rec.kg, 2) + ' ' + t('kg') + ' × ' + rec.reps : t('recoFirst', { r: rec.reps }));
}
function lastText(w) {
  if (!w) return t('lastNone');
  const kgs = w.sets.map((s) => Number(s.kg) || 0); const same = kgs.every((k) => k === kgs[0]);
  if (!kgs[0]) return t('lastTime') + ': ' + w.sets.map((s) => s.reps).join(', ') + ' ' + t('repsShort');
  return t('lastTime') + ': ' + (same ? fmtS(kgs[0], 2) + ' ' + t('kg') + ' × ' + w.sets.map((s) => s.reps).join(',') : w.sets.map((s) => fmtS(s.kg, 2) + '×' + s.reps).join(', '));
}
function initLog(key, u, exId, cfg, dayIdx) {
  if (UI.log && UI.log.key === key && UI.log.date === today()) return UI.log;
  const e = ex(exId), td = today();
  const existing = u.workouts.find((w) => w.date === td && w.exId === exId && (dayIdx == null ? w.dayIdx == null : w.dayIdx === dayIdx));
  let sets;
  if (existing) sets = existing.sets.map((s) => Object.assign({}, s));
  else {
    const rec = cfg ? recommend(u, exId, cfg) : null;
    const prev = exHistory(u, exId, td).slice(-1)[0];
    const n = cfg ? Number(cfg.sets) : (prev ? prev.sets.length : 3);
    sets = [];
    for (let i = 0; i < n; i++) sets.push({ reps: rec ? rec.reps : (prev && prev.sets[i] ? prev.sets[i].reps : ''), kg: rec ? (rec.kg || '') : (prev && prev.sets[i] ? prev.sets[i].kg : ''), done: false });
  }
  UI.log = { key, date: td, exId, dayIdx, sets, feel: existing ? existing.feel : 'normal', comment: existing ? existing.comment || '' : '', dur: existing ? existing.dur : '', dist: existing ? existing.dist : '', existing: !!existing, cat: e ? e.cat : 'strength' };
  return UI.log;
}
function scrLog(u, dayIdx, itemIdx) {
  const day = u.program && u.program.days[dayIdx]; const it = day && day.items[itemIdx];
  if (!it) return scrWorkout(u);
  const e = ex(it.exId); const L = initLog('p' + dayIdx + '_' + itemIdx, u, it.exId, it, dayIdx);
  const rec = recommend(u, it.exId, it);
  return logScreen(u, e, L, { title: exName(e), presc: it.sets + ' × ' + it.repMin + '–' + it.repMax, rec, back: '#/workout/day/' + dayIdx });
}
function scrFreeLog(u, exId) {
  const e = ex(exId); if (!e) return scrWorkout(u);
  const L = initLog('f' + exId, u, exId, null, null);
  const last = exHistory(u, exId, today()).slice(-1)[0];
  return logScreen(u, e, L, { title: exName(e), presc: t('cat_' + e.cat), rec: null, last, back: '#/workout' });
}
function logScreen(u, e, L, o) {
  const cardio = e.cat === 'cardio', bw = e.cat === 'bodyweight', tm = e.cat === 'time';
  const last = o.rec ? o.rec.last : o.last;
  let table = '';
  if (cardio) {
    table = `<div class="grid2"><label class="field"><span>${t('durationMin')}</span><input class="input" inputmode="decimal" data-in="logField" data-k="dur" value="${esc(inNum(L.dur))}"></label><label class="field"><span>${t('distanceKm')}</span><input class="input" inputmode="decimal" data-in="logField" data-k="dist" value="${esc(inNum(L.dist))}"></label></div>`;
  } else {
    table = `<table class="sets"><thead><tr><th>#</th><th>${tm ? t('seconds') : t('reps')}</th>${bw || tm ? '' : '<th>' + t('kg') + '</th>'}<th>✓</th></tr></thead><tbody>
      ${L.sets.map((s, i) => `<tr class="${s.done ? 'done' : ''}"><td>${i + 1}</td><td><input class="input" inputmode="numeric" data-in="setField" data-i="${i}" data-k="reps" value="${esc(s.reps)}"></td>${bw || tm ? '' : `<td><input class="input" inputmode="decimal" data-in="setField" data-i="${i}" data-k="kg" value="${esc(inNum(s.kg))}"></td>`}<td><button class="check${s.done ? ' on' : ''}" data-act="setDone" data-i="${i}" aria-label="ok">${ic('check', 'sm')}</button></td></tr>`).join('')}
    </tbody></table>
    <div class="row" style="margin-top:6px"><button class="btn sm ghost" data-act="addSet">${ic('plus', 'sm')} ${t('addSet')}</button>${L.sets.length > 1 ? `<button class="btn sm line" data-act="delSet">${ic('minus', 'sm')}</button>` : ''}</div>`;
  }
  const tmr = UI.timer;
  return `<div class="view">
    <div class="subtop"><button class="icon-btn" data-act="back" data-to="${o.back}">${ic('back')}</button><h2>${esc(o.title)}</h2></div>
    ${exImg(e, 'lg')}
    <div class="row between" style="margin:14px 2px 12px"><span class="label">${esc(o.presc)}</span>${L.existing ? '<span class="pill good">' + t('savedToday') + '</span>' : ''}</div>
    ${o.rec ? `<div class="reco" style="margin-bottom:14px"><div class="l1">${esc(recoText(o.rec))}</div><div class="l2">${esc(lastText(last))}</div><div class="l2">${esc(t('why_' + o.rec.reason))}</div></div>` : (!cardio ? `<div class="card solid" style="padding:12px 14px"><div class="small">${esc(lastText(last))}</div></div>` : '')}
    <div class="card">${table}</div>
    ${!cardio ? `<div class="card"><div class="row between"><div class="label">${t('restTimer')}</div><div class="chips">${[60, 90, 120, 180].map((s) => `<button class="chip${tmr.secs === s ? ' on' : ''}" data-act="timerSet" data-v="${s}">${s < 120 ? s + t('secShort') : s / 60 + t('minShort')}</button>`).join('')}</div></div>
      <div class="timer${tmr.run ? ' run' : ''}" id="timer" style="margin-top:12px"><div class="clock" id="timer-clock">${fmtClock(tmr.run ? tmr.left : tmr.secs)}</div><button class="btn sm${tmr.run ? ' ghost' : ''}" data-act="timerToggle">${ic(tmr.run ? 'pause' : 'play', 'sm')} ${tmr.run ? t('stop') : t('start')}</button></div></div>` : ''}
    <div class="card">
      <div class="label" style="margin-bottom:10px">${t('howFelt')}</div>
      ${seg('logFeel', L.feel, [['easy', t('easy')], ['normal', t('normal')], ['hard', t('hard')]])}
      <label class="field" style="margin:14px 0 0"><span>${t('comment')}</span><textarea class="input" data-in="logField" data-k="comment" placeholder="${esc(t('commentPh'))}">${esc(L.comment)}</textarea></label>
    </div>
    <button class="btn block" data-act="saveLog">${t('save')}</button>
  </div>`;
}
const fmtClock = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
IN.setField = (el) => { const s = UI.log.sets[Number(el.dataset.i)]; s[el.dataset.k] = el.value; };
IN.logField = (el) => { UI.log[el.dataset.k] = el.value; };
A.setDone = (el) => { const s = UI.log.sets[Number(el.dataset.i)]; s.done = !s.done; if (s.done && !UI.timer.run) startTimer(); render(); };
A.addSet = () => { const l = UI.log.sets[UI.log.sets.length - 1] || {}; UI.log.sets.push({ reps: l.reps || '', kg: l.kg || '', done: false }); render(); };
A.delSet = () => { UI.log.sets.pop(); render(); };
A.logFeel = (el) => { UI.log.feel = el.dataset.v; $$('[data-act="logFeel"]').forEach((b) => b.classList.toggle('on', b === el)); };
A.timerSet = (el) => { UI.timer.secs = Number(el.dataset.v); if (UI.timer.run) stopTimer(); render(); };
A.timerToggle = () => { UI.timer.run ? stopTimer() : startTimer(); render(); };
function startTimer() {
  const T = UI.timer; clearInterval(T.h); T.left = T.secs; T.run = true;
  T.h = setInterval(() => {
    T.left -= 1;
    const c = $('#timer-clock'); if (c) c.textContent = fmtClock(Math.max(0, T.left));
    if (T.left <= 0) { stopTimer(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { /* no vibration */ } toast(t('restOver')); const tm = $('#timer'); if (tm) render(); }
  }, 1000);
}
function stopTimer() { const T = UI.timer; clearInterval(T.h); T.run = false; T.left = 0; }
A.saveLog = () => {
  const u = me(), L = UI.log; const e = ex(L.exId);
  let entry = { id: rid('w'), date: today(), exId: L.exId, dayIdx: L.dayIdx, feel: L.feel, comment: (L.comment || '').trim(), sets: [] };
  if (e.cat === 'cardio') {
    const dur = num(L.dur), dist = num(L.dist);
    if (!dur && !dist) return toast(t('errFillSets'), 'err');
    entry.dur = dur; entry.dist = dist;
  } else {
    entry.sets = L.sets.filter((s) => num(s.reps) > 0).map((s) => ({ reps: num(s.reps), kg: num(s.kg) || 0, done: !!s.done }));
    if (!entry.sets.length) return toast(t('errFillSets'), 'err');
  }
  u.workouts = u.workouts.filter((w) => !(w.date === entry.date && w.exId === entry.exId && (L.dayIdx == null ? w.dayIdx == null : w.dayIdx === L.dayIdx)));
  u.workouts.push(entry); save(); stopTimer(); UI.log = null;
  toast(t('saved'));
  go(L.dayIdx != null ? '#/workout/day/' + L.dayIdx : '#/workout');
};
function historyTab(u) {
  const ws = u.workouts.filter((w) => w.date <= today()).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!ws.length) return `<div class="card"><div class="empty"><div class="ic">${ic('dumbbell')}</div><h3>${t('noHistory')}</h3><p class="small">${t('noHistorySub')}</p><button class="btn" data-act="openCatalog">${ic('plus', 'sm')} ${t('addActivity')}</button></div></div>`;
  const by = {}; ws.forEach((w) => { (by[w.date] = by[w.date] || []).push(w); });
  return Object.keys(by).slice(0, 30).map((d) => `<div class="card"><div class="label" style="margin-bottom:4px">${esc(fmtDate(d, { wd: true }))}</div>${by[d].map((w) => { const e = ex(w.exId); return `<div class="list-item tap" data-act="go" data-to="#/flog/${w.exId}">${exImg(e)}<div class="grow"><div style="font-weight:650">${esc(exName(e))}</div><div class="small muted">${esc(workSummary(w))}</div>${w.comment ? `<div class="tiny faint">“${esc(w.comment)}”</div>` : ''}</div></div>`; }).join('')}</div>`).join('');
}
function workSummary(w) {
  const e = ex(w.exId) || {};
  if (e.cat === 'cardio') return [w.dur ? fmtS(w.dur) + ' ' + t('minShort') : '', w.dist ? fmtS(w.dist, 2) + ' ' + t('km') : ''].filter(Boolean).join(' · ');
  if (e.cat === 'time') return w.sets.length + ' × ' + w.sets.map((s) => s.reps).join('/') + ' ' + t('secShort');
  const kg = Math.max.apply(null, w.sets.map((s) => s.kg || 0));
  return w.sets.length + ' ' + plural(w.sets.length, 'setPl') + ' · ' + w.sets.map((s) => s.reps).join(',') + (kg ? ' · ' + fmtS(kg, 2) + ' ' + t('kg') : '') + (w.feel ? ' · ' + t(w.feel) : '');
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
function catalogHtml() {
  const list = searchEx(UI.cat.q, UI.cat.c);
  return list.length ? list.map((e) => `<div class="list-item tap" data-act="pickEx" data-id="${e.id}">${exImg(e)}<div class="grow"><div style="font-weight:650">${esc(exName(e))}</div><div class="small muted">${t('cat_' + e.cat)} · ${t('reg_' + e.region)}</div></div>${ic('plus')}</div>`).join('') : `<div class="empty">${t('nothingFound')}</div>`;
}
A.openCatalog = () => {
  UI.cat = { q: '', c: 'all' };
  openSheet(`<h2 style="margin-bottom:12px">${t('catalog')}</h2>
    <div class="input-wrap" style="margin-bottom:10px"><input class="input" id="cat-q" data-in="catSearch" placeholder="${esc(t('searchEx'))}" autocomplete="off"><span class="suffix-btn">${ic('search')}</span></div>
    <div class="chips scroll" id="cat-chips" style="margin:0 -18px 6px;padding:0 18px 2px">${['all', 'strength', 'bodyweight', 'time', 'cardio'].map((c) => `<button class="chip${c === 'all' ? ' on' : ''}" data-act="catFilter" data-v="${c}">${t('cat_' + c)}</button>`).join('')}</div>
    <div id="cat-list">${catalogHtml()}</div>`);
};
IN.catSearch = (el) => { UI.cat.q = el.value; $('#cat-list').innerHTML = catalogHtml(); };
A.catFilter = (el) => { UI.cat.c = el.dataset.v; $$('#cat-chips .chip').forEach((c) => c.classList.toggle('on', c === el)); $('#cat-list').innerHTML = catalogHtml(); };
A.pickEx = (el) => { closeSheet(); UI.log = null; go('#/flog/' + el.dataset.id); };

/* =================== FOOD =================== */
function scrFood(u) {
  const d = UI.foodDate || today(); UI.foodDate = d;
  const tg = targets(u), tot = dayTotals(u, d), student = isStudent(u);
  const menu = student ? menuFor(u, d) : null;
  const checks = (u.menuChecks && u.menuChecks[d]) || {};
  const log = (u.food && u.food[d]) || {};
  const isToday = d === today();
  const menuHtml = student ? `<div class="card"><div class="card-h"><div><div class="label">${t('fromCoach')}</div><h3 style="margin-top:4px">${t(isToday ? 'menuToday' : 'menuDay')}</h3></div>${ic('clip')}</div>
      ${menu && MEALS.some((m) => (menu[m] || []).length) ? MEALS.filter((m) => (menu[m] || []).length).map((m) => {
        const items = menu[m]; const all = items.every((it, i) => checks[m + ':' + i]);
        return `<div style="margin-top:8px"><div class="meal-h"><button class="check${all ? ' on' : ''}" data-act="menuMeal" data-meal="${m}">${ic('check', 'sm')}</button><b class="grow">${t('meal_' + m)}</b><span class="small muted num">${fmtNum(sum(items.map((it) => nutr(it.fid, it.g).kcal)))} ${t('kcal')}</span></div>
          ${items.map((it, i) => { const f = food(it.fid); const on = !!checks[m + ':' + i]; return `<div class="food-row${on ? '' : ' off'}" style="padding-left:36px"><button class="check${on ? ' on' : ''}" data-act="menuItem" data-key="${m}:${i}">${ic('check', 'sm')}</button><span class="grow">${esc(f ? foodName(f) : it.fid)}${f && f.recipe ? ' <span class="pill">' + t('approx') + '</span>' : ''}</span><span class="small muted num">${fmtNum(it.g)} ${t('g')}</span></div>`; }).join('')}</div>`;
      }).join('') : `<p class="small muted">${t('noMenu')}</p>`}
      <button class="btn block ghost" style="margin-top:14px" data-act="addFood" data-meal="">${ic('plus', 'sm')} ${t('ateOther')}</button></div>` : '';
  const microSrc = UI.microMode === 'meal' ? dayTotals(u, d, UI.microMeal) : tot;
  const needs = microNeeds(u);
  return `<div class="view">
    <div class="subtop"><h2 style="font-size:26px">${t('nav_food')}</h2></div>
    <div class="card solid row between" style="padding:8px"><button class="icon-btn sm" data-act="foodDate" data-v="-1">${ic('chevL', 'sm')}</button><div style="text-align:center"><div style="font-weight:700">${esc(fmtDate(d, { wd: true }))}</div>${!isToday ? `<button class="link tiny" data-act="foodDate" data-v="0">${t('backToToday')}</button>` : `<div class="tiny muted">${t('today')}</div>`}</div><button class="icon-btn sm" data-act="foodDate" data-v="1">${ic('chev', 'sm')}</button></div>
    <div class="card"><div class="donut-wrap"><div class="donut">${donut([{ v: tot.p * 4, cls: 'p' }, { v: tot.f * 9, cls: 'f' }, { v: tot.c * 4, cls: 'c' }])}<div class="c"><b class="num">${fmtNum(tot.kcal)}</b><span class="tiny muted">/ ${fmtNum(tg.kcal)} ${t('kcal')}</span></div></div>
      <div class="legend grow">${[['p', t('protein'), tot.p, tg.p], ['f', t('fat'), tot.f, tg.f], ['c', t('carbs'), tot.c, tg.c]].map((m) => `<div class="li"><span class="sw ${m[0]}"></span><span class="nm">${m[1]}</span><b class="num">${fmtNum(m[2])}<span class="faint" style="font-weight:500">/${fmtNum(m[3])} ${t('g')}</span></b></div>`).join('')}
      <div class="tiny muted" style="margin-top:6px">${t('fiber')}: ${fmtS(tot.fib)} ${t('g')}</div></div></div>
      ${tg.coach ? `<div class="tiny muted" style="margin-top:10px">${ic('check', 'sm')} ${t('coachSet')}</div>` : ''}</div>
    ${menuHtml}
    ${MEALS.map((m) => { const items = log[m] || []; const k = sum(items.map((it) => nutr(it.fid, it.g).kcal)); return `<div class="card"><div class="meal-h"><div class="grow"><h3>${t('meal_' + m)}</h3><div class="small muted num">${fmtNum(k)} ${t('kcal')}</div></div><button class="icon-btn dark sm" data-act="addFood" data-meal="${m}" aria-label="${esc(t('add'))}">${ic('plus', 'sm')}</button></div>
      ${items.length ? '<div style="margin-top:8px">' + items.map((it) => { const f = food(it.fid); const n = nutr(it.fid, it.g); return `<div class="food-row"><span class="grow">${esc(f ? foodName(f) : it.fid)}${f && f.recipe ? ' <span class="pill">' + t('approx') + '</span>' : ''}<div class="tiny muted num">${fmtNum(it.g)} ${t('g')} · ${t('pShort')} ${fmtS(n.p)} · ${t('fShort')} ${fmtS(n.f)} · ${t('cShort')} ${fmtS(n.c)}</div></span><b class="small num">${fmtNum(n.kcal)}</b><button class="icon-btn sm" data-act="delFood" data-meal="${m}" data-id="${it.id}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`; }).join('') + '</div>' : ''}</div>`; }).join('')}
    <div class="card"><div class="card-h"><div class="label">${t('micros')}</div></div>
      ${seg('microMode', UI.microMode, [['day', t('perDay')], ['meal', t('perMeal')]])}
      ${UI.microMode === 'meal' ? `<div class="chips" style="margin-top:10px">${MEALS.map((m) => `<button class="chip${UI.microMeal === m ? ' on' : ''}" data-act="microMeal" data-v="${m}">${t('meal_' + m)}</button>`).join('')}</div>` : ''}
      <div style="margin-top:12px">${MICROS.map((k) => { const pc = (microSrc.m[k] || 0) / needs[k] * 100; return `<div class="micro"><span>${t('mi_' + k)}</span><div class="bar${pc >= 100 ? '' : ' amber'}"><i style="width:${clamp(pc, 0, 100).toFixed(0)}%"></i></div><span class="pc">${fmtNum(pc)}%</span></div>`; }).join('')}</div>
      <p class="tiny muted" style="margin:10px 0 0">${t('microNote')}</p></div>
  </div>`;
}
A.foodDate = (el) => { const v = Number(el.dataset.v); UI.foodDate = v === 0 ? today() : addDays(UI.foodDate || today(), v); render(); };
A.microMode = (el) => { UI.microMode = el.dataset.v; render(); };
A.microMeal = (el) => { UI.microMeal = el.dataset.v; render(); };
A.menuItem = (el) => { const u = me(), d = UI.foodDate; u.menuChecks[d] = u.menuChecks[d] || {}; const k = el.dataset.key; u.menuChecks[d][k] = !u.menuChecks[d][k]; save(); render(); };
A.menuMeal = (el) => {
  const u = me(), d = UI.foodDate, m = el.dataset.meal; const items = (menuFor(u, d) || {})[m] || [];
  u.menuChecks[d] = u.menuChecks[d] || {}; const all = items.every((it, i) => u.menuChecks[d][m + ':' + i]);
  items.forEach((it, i) => { u.menuChecks[d][m + ':' + i] = !all; }); save(); render();
};
A.delFood = (el) => { const u = me(), d = UI.foodDate; const arr = (u.food[d] || {})[el.dataset.meal] || []; u.food[d][el.dataset.meal] = arr.filter((x) => x.id !== el.dataset.id); save(); render(); };
function defaultMeal() { const h = new Date().getHours(); return h < 11 ? 'b' : h < 16 ? 'l' : h < 21 ? 'd' : 's'; }
function afListHtml() {
  const u = me(), af = UI.af; let list;
  if (af.tab === 'recent') list = u.recent.map(food).filter(Boolean);
  else if (af.tab === 'fav') list = u.favs.map(food).filter(Boolean);
  else list = searchFoods(af.q);
  if (af.tab !== 'all' && af.q) { const ok = new Set(searchFoods(af.q).map((f) => f.id)); list = list.filter((f) => ok.has(f.id)); }
  if (!list.length) return `<div class="empty small">${t(af.tab === 'fav' ? 'noFavs' : af.tab === 'recent' ? 'noRecent' : 'nothingFound')}</div>`;
  return list.map((f) => `<div class="list-item"><div class="grow tap" data-act="afPick" data-id="${f.id}" style="cursor:pointer"><div style="font-weight:650">${esc(foodName(f))}${f.recipe ? ' <span class="pill">' + t('approx') + '</span>' : ''}</div><div class="tiny muted num">${fmtNum(f.kcal)} ${t('kcal')} · ${t('pShort')} ${fmtS(f.p)} · ${t('fShort')} ${fmtS(f.f)} · ${t('cShort')} ${fmtS(f.c)} / 100 ${t('g')}</div></div><button class="icon-btn sm" data-act="afFav" data-id="${f.id}" aria-label="${esc(t('favourites'))}" style="${u.favs.includes(f.id) ? 'background:var(--btn);color:var(--btn-text)' : ''}">${ic('star', 'sm')}</button></div>`).join('');
}
function afHtml() {
  const af = UI.af;
  if (af.sel) {
    const f = food(af.sel); const g = af.unit === 'portion' && f.portion ? (num(af.amount) || 0) * f.portion.g : (num(af.amount) || 0); const n = nutr(f.id, g);
    return `<div class="row" style="margin-bottom:12px"><button class="icon-btn sm" data-act="afBack">${ic('back', 'sm')}</button><h2 class="grow" style="font-size:19px">${esc(foodName(f))}</h2></div>
      ${f.recipe ? `<p class="tiny muted" style="margin:-4px 0 10px">${t('approxNote')}</p>` : ''}
      <div class="field"><span>${t('meal')}</span><div class="chips">${MEALS.map((m) => `<button class="chip${af.meal === m ? ' on' : ''}" data-act="afMeal" data-v="${m}">${t('meal_' + m)}</button>`).join('')}</div></div>
      ${f.portion ? `<div style="margin-bottom:12px">${seg('afUnit', af.unit, [['g', t('grams')], ['portion', t('portion') + ' (' + f.portion.n[lang()] + ' = ' + f.portion.g + ' ' + t('g') + ')']])}</div>` : ''}
      <div class="stepper" style="margin-bottom:14px"><button class="icon-btn sm" data-act="afStep" data-v="-1">${ic('minus', 'sm')}</button><input class="input grow" id="af-amt" inputmode="decimal" data-in="afAmt" value="${esc(inNum(af.amount))}" style="width:auto"><button class="icon-btn sm" data-act="afStep" data-v="1">${ic('plus', 'sm')}</button><span class="muted small" style="min-width:52px">${af.unit === 'portion' ? t('pcs') : t('g')}</span></div>
      <div class="card solid" id="af-prev" style="padding:14px">${afPrev(n, g)}</div>
      <button class="btn block" data-act="afAdd">${t('add')}</button>`;
  }
  return `<div class="row between" style="margin-bottom:12px"><h2>${t('addFood')}</h2><span class="pill">${t('meal_' + af.meal)}</span></div>
    <div class="input-wrap" style="margin-bottom:10px"><input class="input" id="af-q" data-in="afSearch" placeholder="${esc(t('searchFood'))}" value="${esc(af.q)}" autocomplete="off"><span class="suffix-btn">${ic('search')}</span></div>
    <div style="margin-bottom:6px">${seg('afTab', af.tab, [['all', t('all')], ['recent', t('recent')], ['fav', t('favourites')]])}</div>
    <div id="af-list">${afListHtml()}</div>`;
}
function afPrev(n, g) { return `<div class="row between"><div><div class="big num" style="font-size:26px">${fmtNum(n.kcal)} <small>${t('kcal')}</small></div><div class="tiny muted num">${fmtNum(g)} ${t('g')}</div></div><div class="small num" style="text-align:right">${t('protein')} ${fmtS(n.p)} ${t('g')}<br>${t('fat')} ${fmtS(n.f)} ${t('g')}<br>${t('carbs')} ${fmtS(n.c)} ${t('g')}</div></div>`; }
A.addFood = (el) => { UI.af = { meal: el.dataset.meal || defaultMeal(), q: '', tab: 'all', sel: null, unit: 'g', amount: 100 }; openSheet(afHtml()); };
IN.afSearch = (el) => { UI.af.q = el.value; $('#af-list').innerHTML = afListHtml(); };
A.afTab = (el) => { UI.af.tab = el.dataset.v; setSheet(afHtml()); };
A.afPick = (el) => { const f = food(el.dataset.id); UI.af.sel = f.id; UI.af.unit = f.portion ? 'portion' : 'g'; UI.af.amount = f.portion ? 1 : 100; setSheet(afHtml()); };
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
  u.food[d][af.meal].push({ id: rid('f'), fid: f.id, g });
  u.recent = [f.id].concat(u.recent.filter((x) => x !== f.id)).slice(0, 15);
  save(); closeSheet(); toast(t('added')); render();
};

/* =================== CHECK-IN =================== */
function scrCheckin(u) {
  if (!isStudent(u)) {
    return `<div class="view"><div class="subtop"><h2 style="font-size:26px">${t('nav_checkin')}</h2></div>
      <div class="card locked" style="min-height:420px"><div class="blur">${ciFormHtml(u, true)}</div><div class="lock-over"><div class="lock-badge">${ic('lock')}</div><h3>${t('ciLockedTitle')}</h3><p class="small muted" style="margin:0;max-width:270px">${t('ciLockedSub')}</p><button class="btn" data-act="subscribe">${t('wantSub')}</button></div></div></div>`;
  }
  const next = nextCheckin(u), dl = diffDays(next, today());
  const list = (u.checkins || []).filter((c) => c.date <= today()).slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  return `<div class="view">
    <div class="subtop"><h2 style="font-size:26px">${t('nav_checkin')}</h2></div>
    <div class="card countdown"><div class="n num">${Math.max(0, dl)}</div><div class="grow"><div class="label">${t('nextCi')}</div><div style="font-weight:650;margin-top:2px">${dl > 0 ? t('inDays', { n: dl, d: plural(dl, 'dayPl') }) : dl === 0 ? t('ciToday') : t('ciOverdue', { n: -dl, d: plural(-dl, 'dayPl') })}</div><div class="small muted">${esc(fmtDate(next, { wd: true }))}</div></div>${ic('calendar', 'lg')}</div>
    ${list[0] && list[0].status === 'pending' ? `<div class="card solid row"><span class="pill warn">${t('ciPending')}</span><span class="small grow">${t('ciPendingSub')}</span></div>` : ''}
    ${ciFormHtml(u, false)}
    ${list.length ? `<div class="label" style="margin:22px 4px 10px">${t('ciHistory')}</div>` + list.map((c) => `<div class="card"><div class="row between"><b>${esc(fmtDate(c.date, { wd: true }))}</b><span class="pill ${c.status === 'pending' ? 'warn' : 'good'}">${t(c.status === 'pending' ? 'ciPending' : 'ciReviewed')}</span></div>
      <div class="small muted" style="margin-top:6px">${c.weight ? fmtS(c.weight) + ' ' + t('kg') : ''}${c.meas && c.meas.waist ? ' · ' + t('m_waist') + ' ' + fmtS(c.meas.waist) : ''}${c.meas && c.meas.hips ? ' · ' + t('m_hips') + ' ' + fmtS(c.meas.hips) : ''}</div>
      ${c.photos && Object.keys(c.photos).length ? `<div class="cmp" style="margin-top:10px">${['front', 'side', 'back'].map((k) => c.photos[k] ? photoImg(c.photos[k]) : `<div class="ph">—</div>`).join('')}</div>` : ''}
      ${c.reply ? `<div class="reco" style="margin-top:12px"><div class="l2" style="opacity:.7">${t('coachReply')}</div><div style="margin-top:3px">${esc(c.reply)}</div></div>` : ''}</div>`).join('') : ''}
  </div>`;
}
function ciFormHtml(u, demo) {
  if (!UI.ci) UI.ci = { weight: '', meas: {}, photos: {}, sleep: 0, hunger: 0, energy: 0, comment: '' };
  const c = UI.ci;
  return `<div class="card"><h3 style="margin-bottom:14px">${t('newCi')}</h3>
    <label class="field"><span>${t('weightKg')}</span><input class="input" inputmode="decimal" data-in="ciField" data-k="weight" value="${esc(c.weight)}" placeholder="${esc(fmtS(currentWeight(u)))}"${demo ? ' tabindex="-1"' : ''}></label>
    <div class="grid3">${['neck', 'waist', 'hips', 'chest', 'arm', 'thigh'].map((k) => `<label class="field"><span>${t('m_' + k)}</span><input class="input" inputmode="decimal" data-in="ciMeas" data-k="${k}" value="${esc(c.meas[k] || '')}" placeholder="${t('cm')}"${demo ? ' tabindex="-1"' : ''}></label>`).join('')}</div>
    <div class="label" style="margin:6px 0 8px">${t('photos')}</div>
    <div class="photos">${['front', 'side', 'back'].map((k) => `<label class="photo-slot">${c.photos[k] ? `<img src="${c.photos[k]}" alt="">` : ic('camera')}<span>${t('ph_' + k)}</span>${demo ? '' : `<input type="file" accept="image/*" data-ch="ciPhoto" data-k="${k}">`}</label>`).join('')}</div>
    <p class="tiny muted" style="margin:8px 2px 14px">${t('photosNote')}</p>
    ${['sleep', 'hunger', 'energy'].map((k) => `<div class="field"><span>${t('sc_' + k)} <span class="faint">(${t('optional')})</span></span><div class="scale5">${[1, 2, 3, 4, 5].map((n) => `<button class="${c[k] === n ? 'on' : ''}" data-act="ciScale" data-k="${k}" data-v="${n}">${n}</button>`).join('')}</div></div>`).join('')}
    <label class="field"><span>${t('comment')}</span><textarea class="input" data-in="ciField" data-k="comment" placeholder="${esc(t('ciCommentPh'))}">${esc(c.comment)}</textarea></label>
    <button class="btn block" data-act="ciSend"${UI.ciSending ? ' disabled' : ''}>${UI.ciSending ? t('sending') : t('send')}</button></div>`;
}
IN.ciField = (el) => { UI.ci[el.dataset.k] = el.value; };
IN.ciMeas = (el) => { UI.ci.meas[el.dataset.k] = el.value; };
A.ciScale = (el) => { const k = el.dataset.k, v = Number(el.dataset.v); UI.ci[k] = UI.ci[k] === v ? 0 : v; render(); };
IN.ciPhoto = async (el) => {
  const f = el.files && el.files[0]; if (!f) return;
  try { UI.ci.photos[el.dataset.k] = await downscaleImage(f, 800); render(); } catch (e) { toast(t('errPhoto'), 'err'); }
};
A.ciSend = async () => {
  const u = me(), c = UI.ci; const w = num(c.weight);
  if (UI.ciSending) return;
  if (!w || w < 30 || w > 300) return toast(t('errWeight'), 'err');
  if (BACKEND && S.session.viaAdmin) return toast(t('previewNoSave'));
  const meas = {}; for (const k in c.meas) { const v = num(c.meas[k]); if (v) meas[k] = v; }
  const id = rid('c');
  let photos = Object.assign({}, c.photos);
  if (BACKEND && Object.keys(photos).length) { // upload first; the check-in stores storage paths
    UI.ciSending = true; render();
    try { photos = await beUploadPhotos(id, photos); } catch (e) { console.warn('upload', e); UI.ciSending = false; render(); return toast(t('errUpload'), 'err'); }
    UI.ciSending = false;
  }
  if (Object.keys(c.photos).length && !u.consents.photos) { u.consents.photos = true; }
  u.checkins.push({ id, date: today(), weight: w, meas, photos, sleep: c.sleep || null, hunger: c.hunger || null, energy: c.energy || null, comment: (c.comment || '').trim(), status: 'pending', reply: '' });
  u.weights = u.weights.filter((x) => x.date !== today()); u.weights.push({ date: today(), kg: w });
  UI.ci = null; save(); toast(t('ciSent')); render(); window.scrollTo({ top: 0, behavior: 'smooth' });
};

/* =================== PROFILE =================== */
function scrProfile(u) {
  const st = status(u), end = payEnd(u);
  let sub;
  if (st === 'active' || st === 'grace') sub = `<div class="row"><div class="grow"><div class="label">${t('coachSubShort')}</div><div style="font-weight:650;margin-top:3px">${st === 'grace' ? t('subGrace', { d: fmtDate(addDays(end, 3)) }) : t('subUntil', { d: fmtDate(end) })}</div></div>${statusPill(st)}</div>`;
  else if (st === 'pending') sub = `<div class="row"><div class="grow"><div class="label">${t('coachSubShort')}</div><div class="small" style="margin-top:3px">${t('subPending')}</div></div>${statusPill(st)}</div>`;
  else sub = `<div class="label">${t('coachSubShort')}</div><p class="small muted" style="margin:6px 0 12px">${st === 'overdue' ? t('subOverdue') : t('subFree')}</p><button class="btn block" data-act="subscribe">${st === 'overdue' ? t('renew') : t('wantSub')}</button>`;
  const theme = S.prefs.theme;
  return `<div class="view">
    <div class="subtop"><h2 style="font-size:26px">${t('nav_profile')}</h2><button class="icon-btn" data-act="editProfile" aria-label="${esc(t('editProfile'))}">${ic('edit')}</button></div>
    <div class="card row" style="gap:16px"><div class="avatar">${esc(initials(u))}</div><div class="grow"><h2>${esc(fullName(u))}</h2><div class="small muted">${esc(contactOf(u))}</div><div class="tiny faint" style="margin-top:4px">ID ${u.id} · ${t('loginVia')}: ${t(u.method === 'email' ? 'email' : 'phone')}</div></div></div>
    <div class="card">${sub}</div>
    <div class="card">
      <div class="set-row tap" data-act="go" data-to="#/chat">${ic('chat')}<span class="grow">${t('contactCoach')}</span>${ic('chev')}</div>
      <a class="set-row tap" href="${WA_LINK}" target="_blank" rel="noopener" data-allow-default="1" style="text-decoration:none">${ic('phone')}<span class="grow">WhatsApp · ${WA_NUMBER}</span>${ic('chev')}</a>
    </div>
    <div class="card">
      <div class="set-row">${ic('globe')}<span class="grow">${t('language')}</span></div>${seg('setLang', lang(), [['az', 'Azərbaycan'], ['ru', 'Русский'], ['en', 'English']])}
      <div class="set-row" style="margin-top:8px">${ic('moon')}<span class="grow">${t('theme')}</span></div>${seg('setTheme', theme, [['light', t('themeLight')], ['dark', t('themeDark')], ['system', t('themeSystem')]])}
      <div class="set-row" style="margin-top:8px">${ic('bell')}<span class="grow">${t('notifications')}</span><button class="toggle${u.notif !== false ? ' on' : ''}" data-act="toggleNotif" aria-label="${esc(t('notifications'))}"></button></div>
      <div class="set-row tap" data-act="changePw">${ic('lock')}<span class="grow">${t('changePw')}</span>${ic('chev')}</div>
    </div>
    <div class="card">
      <div class="label" style="margin-bottom:8px">${t('myData')}</div>
      <div class="grid2 small">
        <div><span class="muted">${t('heightCm')}:</span> <b>${fmtS(u.profile.height)}</b></div><div><span class="muted">${t('weightKg')}:</span> <b>${fmtS(currentWeight(u))}</b></div>
        <div><span class="muted">${t('age')}:</span> <b>${ageOf(u.profile.dob)}</b></div><div><span class="muted">${t('goal')}:</span> <b>${t(u.profile.goal === 'lose' ? 'goalLose' : u.profile.goal === 'gain' ? 'goalGain' : 'goalKeep')}</b></div>
      </div>
    </div>
    ${S.session.viaAdmin ? `<button class="btn block ghost" style="margin-bottom:10px" data-act="backToAdmin">${ic('settings', 'sm')} ${t('backToAdmin')}</button>` : ''}
    <button class="btn block danger" data-act="logout">${ic('logout', 'sm')} ${t('logout')}</button>
    <p class="foot-note">${t(BACKEND ? 'protoNoteBe' : 'protoNote')}</p>
  </div>`;
}
A.setTheme = (el) => { S.prefs.theme = el.dataset.v; save(); render(); };
A.toggleNotif = () => { const u = me(); u.notif = u.notif === false; save(); render(); };
A.logout = async () => {
  UI.log = null; UI.ci = null;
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
  UI.ep = { sex: p.sex, activity: p.activity, goal: p.goal, pace: p.pace || 0.5 };
  openSheet(epHtml());
};
function epHtml() {
  const u = me(), p = u.profile, e = UI.ep;
  return `<h2 style="margin-bottom:14px">${t('editProfile')}</h2>
    <div class="grid2"><label class="field"><span>${t('firstName')}</span><input class="input" id="ep-first" value="${esc(p.first)}"></label><label class="field"><span>${t('lastName')}</span><input class="input" id="ep-last" value="${esc(p.last)}"></label></div>
    <div class="field"><span>${t('sex')}</span>${seg('epSex', e.sex, [['m', t('male')], ['f', t('female')]])}</div>
    <label class="field"><span>${t('dob')}</span><input class="input" type="date" id="ep-dob" value="${esc(p.dob)}"></label>
    <div class="grid2"><label class="field"><span>${t('heightCm')}</span><input class="input" inputmode="decimal" id="ep-h" value="${esc(p.height)}"></label><label class="field"><span>${t('weightKg')}</span><input class="input" inputmode="decimal" id="ep-w" value="${esc(inNum(currentWeight(u)))}"></label></div>
    <label class="field"><span>${t('activity')}</span><select class="input" id="ep-act">${[0, 1, 2, 3, 4].map((i) => `<option value="${i}"${e.activity === i ? ' selected' : ''}>${t('act' + i)}</option>`).join('')}</select></label>
    <div class="field"><span>${t('goal')}</span>${seg('epGoal', e.goal, [['lose', t('goalLose')], ['maintain', t('goalKeep')], ['gain', t('goalGain')]])}</div>
    ${e.goal !== 'maintain' ? `<div class="field"><span>${t('pace')}</span>${seg('epPace', e.pace, (e.goal === 'lose' ? [0.25, 0.5, 0.75, 1] : [0.25, 0.5]).map((v) => [v, fmtS(v, 2) + ' ' + t('kgWk')]))}</div>` : ''}
    <button class="btn block" data-act="saveProfile">${t('save')}</button>`;
}
function epKeep(fn) { const ids = ['ep-first', 'ep-last', 'ep-dob', 'ep-h', 'ep-w', 'ep-act']; const v = {}; ids.forEach((i) => { v[i] = $('#' + i).value; }); fn(); setSheet(epHtml()); ids.forEach((i) => { $('#' + i).value = v[i]; }); }
A.epSex = (el) => epKeep(() => { UI.ep.sex = el.dataset.v; });
A.epGoal = (el) => epKeep(() => { UI.ep.goal = el.dataset.v; if (el.dataset.v === 'gain' && UI.ep.pace > 0.5) UI.ep.pace = 0.25; });
A.epPace = (el) => epKeep(() => { UI.ep.pace = Number(el.dataset.v); });
A.saveProfile = () => {
  const u = me(), p = u.profile, e = UI.ep;
  const h = num($('#ep-h').value), w = num($('#ep-w').value);
  if (!h || h < 120 || h > 230) return toast(t('errHeight'), 'err');
  if (!w || w < 30 || w > 300) return toast(t('errWeight'), 'err');
  p.first = $('#ep-first').value.trim() || p.first; p.last = $('#ep-last').value.trim() || p.last; p.dob = $('#ep-dob').value || p.dob;
  p.sex = e.sex; p.height = h; p.activity = Number($('#ep-act').value); p.goal = e.goal; p.pace = e.goal === 'maintain' ? 0 : e.pace;
  if (Math.abs(w - currentWeight(u)) > 0.01) { u.weights = u.weights.filter((x) => x.date !== today()); u.weights.push({ date: today(), kg: w }); }
  save(); closeSheet(); toast(t('saved')); render();
};
