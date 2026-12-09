/* br0coach — student home: greeting, check-in due, today's numbers, the week's training strip, today's meals,
   the coach's daily checklist and what is coming up. Steps and weigh-ins are logged from here too. */
'use strict';

function greetKey() { const h = new Date().getHours(); return h < 5 ? 'gr_night' : h < 12 ? 'gr_morning' : h < 18 ? 'gr_afternoon' : 'gr_evening'; }
function scrHome(u) {
  const td = today(), tg = targets(u), tot = dayTotals(u, td), student = isStudent(u);
  const bcs = feed(u).filter((i) => i.kind === 'broadcast' || i.kind === 'promo').slice(0, 6);
  UI.carousel = Math.min(UI.carousel, Math.max(0, bcs.length - 1));
  const left = tg.kcal - tot.kcal;
  const week = [];
  for (let i = 6; i >= 0; i--) { const d = addDays(td, -i); week.push({ v: dayTotals(u, d).kcal, label: tArr('wdShort')[weekday(d)], sel: i === 0 }); }

  /* check-in due (students): from one day before */
  let ciCard = '';
  if (student) {
    const next = nextCheckin(u), dl = diffDays(next, td);
    const last = rvCheckins(u).slice(-1)[0];
    const waiting = last && last.status === 'pending' && last.date === td;
    if (dl <= 1 && !waiting) ciCard = `<div class="card ci-due tap" data-act="go" data-to="#/checkin"><div class="grow"><div class="label">${t('h_ciDue')}</div><div style="font-weight:650;margin-top:3px">${dl > 0 ? t('h_ciIn', { n: dl, d: plural(dl, 'dayPl') }) : dl === 0 ? t('ciToday') : t('h_ciLate', { n: -dl, d: plural(-dl, 'dayPl') })}</div></div><button class="btn sm coral" data-act="go" data-to="#/checkin">${t('start')}</button></div>`;
  }

  /* today's numbers */
  const steps = stepsOn(u, td), wNow = currentWeight(u), wLast = weightsSorted(u).slice(-1)[0];
  const tiles = `<div class="htiles">
    <div class="ht tap" data-act="go" data-to="#/food"><div class="label">${t('h_kcalLeft')}</div><b class="num">${fmtNum(Math.max(0, left))}</b>${left < 0 ? `<span class="tiny bad">+${fmtNum(-left)}</span>` : `<span class="tiny muted">/${fmtNum(tg.kcal)}</span>`}</div>
    <div class="ht tap" data-act="go" data-to="#/food"><div class="label">${t('protein')}</div><b class="num" style="color:${MACRO_COL.p}">${fmtNum(tot.p)}</b><span class="tiny muted">/${fmtNum(tg.p)} ${t('g')}</span></div>
    <div class="ht tap" data-act="stepsLog"><div class="label">${t('h_steps')}</div><b class="num">${steps != null ? fmtNum(steps) : '—'}</b><span class="tiny ${steps == null ? 'link' : 'muted'}">${steps == null ? t('h_tapAdd') : '/' + fmtNum(stepGoal(u))}</span></div>
    <div class="ht tap" data-act="wLog"><div class="label">${t('h_weight')}</div><b class="num">${fmtS(wNow, 1)}</b><span class="tiny ${wLast && wLast.date === td ? 'muted' : 'link'}">${wLast && wLast.date === td ? t('kg') : t('h_weighIn')}</span></div></div>`;

  /* training: week strip + today */
  let trainCard;
  if (student || prog(u).days.length) {
    const mon = weekMon(td);
    const strip = rangeDays(mon, 7).map((d) => { const r = trainDay(u, d); return `<button class="wd st-${r.st}${d === td ? ' now' : ''}" data-act="openDay" data-d="${d}"><span>${tArr('wdShort')[weekday(d)]}</span><b class="num">${Number(d.slice(8))}</b><i></i></button>`; }).join('');
    const plan = todaysPlan(u, td);
    let todayHtml;
    if (plan) {
      const r = trainDay(u, td), setsN = sum(plan.day.items.map((it) => Number(it.sets) || 0));
      const prevD = lastSessionDate(u, plan.idx, td);
      const prevVol = prevD ? sum(dayLogs(u, prevD, plan.idx).map(logVolume)) : 0;
      todayHtml = `<div class="today-card tap" data-act="openDay" data-d="${td}"><div class="grow"><div class="label">${t('h_today')} · ${t(student ? 'coachProg' : 'dayProg')}</div><h3 class="serif" style="margin-top:4px;font-size:22px">${esc(dayTitle(plan.day, plan.idx))}</h3>
        <div class="row" style="gap:6px;margin-top:8px"><span class="tp">${plan.day.items.length} ${plural(plan.day.items.length, 'exPl')}</span><span class="tp">${setsN} ${plural(setsN, 'setPl')}</span>${r.exDone ? `<span class="tp">${t('doneOf', { a: r.exDone, b: r.exTotal })}</span>` : ''}</div></div>${r.exDone ? ring(r.exDone / r.exTotal, 44) : ic('dumbbell', 'lg')}</div>
        ${prevVol ? `<div class="row between small" style="padding:10px 4px 0"><span class="muted">${t('h_lastVol')}</span><b class="num">${fmtNum(prevVol)} ${t('kg')}</b></div>` : ''}`;
    } else todayHtml = `<div class="today-card rest tap" data-act="openDay" data-d="${td}"><div class="grow"><div class="label">${t('h_today')}</div><h3 class="serif" style="margin-top:4px;font-size:22px">${t('restDay')}</h3><div class="small" style="opacity:.8">${t('restDaySub')}</div></div>${ic('moon', 'lg')}</div>`;
    trainCard = `<div class="card"><div class="row between" style="margin-bottom:10px"><h3 class="serif" style="font-size:20px">${t('h_train')}</h3><span class="tiny muted">${t('h_weekOf', { d: fmtDate(mon, { short: true }) })}</span></div><div class="wstrip">${strip}</div>
      <div class="glance-leg" style="margin:8px 0 12px">${['done', 'partial', 'missed'].map((s) => `<span><i style="background:${DAY_ST_COL[s]}"></i>${t('ds_' + s)}</span>`).join('')}</div>${todayHtml}</div>`;
  } else trainCard = `<div class="card tap today-card" data-act="go" data-to="#/workout/edit"><div class="grow"><div class="label">${t('dayProg')}</div><h3 class="serif" style="margin-top:3px">${t('myProgSet')}</h3><div class="small" style="opacity:.8">${t('myProgSetSub')}</div></div>${ic('chev')}</div>`;

  /* today's meals from the coach's plan */
  const menu = student ? menuFor(u, td) : null;
  const meals = menu ? MEALS.filter((m) => (menu[m] || []).length) : [];
  const mealCards = meals.length ? `<div class="card"><div class="row between"><h3 class="serif" style="font-size:20px">${t('h_meals')}</h3><button class="link small" data-act="go" data-to="#/food">${t('h_seeAll')}</button></div><div class="hmeals">${meals.map((m) => {
    const sl = mealSlot(u, td, m), k = sum(menu[m].map((it) => nutr(it.fid, it.g).kcal));
    const names = menu[m].map((it) => { const f = food(it.fid); return f ? foodName(f) : it.fid; }).join(', ');
    const done = sl === 'all' || sl === 'part' || sl === 'swap';
    return `<div class="hmeal ${done ? 'on' : ''}"><div class="row between"><span class="tiny ${done ? 'good-t' : 'muted'}" style="font-weight:700">${done ? '✓ ' + t('h_logged') : sl === 'skip' ? t('msl_skip') : sl === 'other' ? t('msl_other') : t('meal_' + m)}</span>${done ? `<button class="link tiny" data-act="menuMeal" data-meal="${m}" data-d="${td}">${t('h_undo')}</button>` : ''}</div><b>${t('meal_' + m)}</b><div class="tiny muted clamp2">${esc(names)}</div><div class="row between" style="margin-top:6px"><span class="tiny num">${fmtNum(k)} ${t('kcal')}</span>${done ? '' : `<button class="btn xs" data-act="menuMeal" data-meal="${m}" data-d="${td}">${t('h_ate')}</button>`}</div></div>`;
  }).join('')}</div></div>` : '';

  /* the coach's daily checklist */
  const hs = habitsOf(u);
  const habits = hs.length ? `<div class="card"><div class="row between"><h3 class="serif" style="font-size:20px">${t('h_checklist')}</h3><span class="tiny muted num">${t('h_doneOf', { a: hs.filter((h) => habitDone(u, td, h.id)).length, b: hs.length })}</span></div><div style="margin-top:8px">${hs.map((h) => { const on = habitDone(u, td, h.id); return `<div class="hb-row${on ? ' on' : ''}" data-act="hbTick" data-id="${h.id}"><button class="check${on ? ' on' : ''}" aria-label="ok">${ic('check', 'sm')}</button><span class="grow">${esc(h.name)}</span>${h.dose ? `<span class="tiny muted">${esc(h.dose)}</span>` : ''}</div>`; }).join('')}</div></div>` : '';

  /* coming up: tomorrow's meals, sessions later this week */
  const tmr = addDays(td, 1), tMenu = student ? menuFor(u, tmr) : null;
  const tMeals = tMenu ? MEALS.filter((m) => (tMenu[m] || []).length) : [];
  const later = rangeDays(tmr, 6).map((d) => ({ d, p: todaysPlan(u, d) })).filter((x) => x.p).slice(0, 3);
  const upcoming = tMeals.length || later.length ? `<div class="card"><h3 class="serif" style="font-size:20px;margin-bottom:6px">${t('h_upcoming')}</h3>
    ${tMeals.length ? `<div class="label" style="margin:10px 0 4px">${t('h_tomorrowMeals')}</div>${tMeals.map((m) => `<div class="row between small" style="padding:5px 0"><span><b>${t('meal_' + m)}</b> <span class="muted">${esc(tMenu[m].map((it) => { const f = food(it.fid); return f ? foodName(f) : it.fid; }).slice(0, 3).join(', '))}</span></span><span class="num muted">${fmtNum(sum(tMenu[m].map((it) => nutr(it.fid, it.g).kcal)))}</span></div>`).join('')}` : ''}
    ${later.length ? `<div class="label" style="margin:12px 0 4px">${t('h_sessions')}</div>${later.map((x) => `<div class="row between small tap" style="padding:5px 0" data-act="openDay" data-d="${x.d}"><span><b>${esc(fmtDate(x.d, { wd: true, short: true }))}</b> · ${esc(dayTitle(x.p.day, x.p.idx))}</span><span class="muted">${x.p.day.items.length} ${plural(x.p.day.items.length, 'exPl')}</span></div>`).join('')}` : ''}</div>` : '';

  return `<div class="view">
    <div class="top"><div><div class="hello serif">${t(greetKey())},<br><b>${esc(u.profile.first || '')}</b></div><div class="date muted small">${esc(fmtDate(td, { wd: true }))}${simChip()}</div>${student ? `<div class="byline"><span class="cdot">${logoMark(16)}</span>${t('h_planBy')}</div>` : ''}</div>${bellBtn(u)}</div>
    ${bcs.length ? `<div class="carousel" id="bc-car">${bcs.map((b) => `<div class="card solid${bcs.length === 1 ? ' only' : ''}" data-act="readNote" data-id="${esc(b.id)}" data-to="">
        ${b.img ? `<img class="bc-img" src="${esc(b.img)}" alt="">` : ''}
        <div class="row between" style="margin-bottom:8px"><span class="label">${t(b.kind === 'promo' ? 'promo' : 'fromCoach')}</span>${b.unread ? '<span class="pill dark">' + t('new') + '</span>' : ''}</div>
        <div style="font-weight:600;letter-spacing:-0.01em">${esc(b.text)}</div><div class="tiny faint" style="margin-top:8px">${esc(fmtDate(b.date))}</div></div>`).join('')}</div>
      ${bcs.length > 1 ? `<div class="dots" id="bc-dots">${bcs.map((b, i) => '<i class="' + (i === UI.carousel ? 'on' : '') + '"></i>').join('')}</div>` : ''}` : ''}
    ${ciCard}
    ${tiles}
    <div class="card tap hero" data-act="go" data-to="#/food">
      <div class="card-h"><div class="label">${t('calories')}</div><span class="pill ${left < 0 ? 'bad' : 'good'}">${left < 0 ? t('kcalOver', { n: fmtNum(-left) }) : t('kcalLeft', { n: fmtNum(left) })}</span></div>
      <div class="big num serif">${fmtNum(tot.kcal)} <small>/ ${fmtNum(tg.kcal)} ${t('kcal')}</small></div>
      <div class="tiny ks-${kcalSt(tot.kcal, tg.kcal)}" style="margin:2px 0 8px">${tot.kcal ? t('ks_' + kcalSt(tot.kcal, tg.kcal)) : ''}</div>
      ${kcalBar(tot, tg.kcal, 'lg')}
      <div style="margin-top:14px">${macroRows(tot, tg, { fib: fibTarget(u) })}</div>
      ${tg.coach ? `<div class="tiny muted" style="margin-top:12px">${ic('check', 'sm')} ${t('coachSet')}</div>` : ''}
      <div class="sep"></div>
      <div class="row between" style="margin-bottom:10px"><span class="label">${t('last7')}</span><span class="tiny muted">${t('kcal')}</span></div>
      ${barsHtml(week)}
    </div>
    ${installCard()}
    ${trainCard}
    ${mealCards}
    ${habits}
    ${upcoming}
    ${progressPanel(u)}
  </div>`;
}
A.hbTick = (el) => {
  const u = me(), d = today(), id = el.dataset.id; u.habitLog = u.habitLog || {}; u.habitLog[d] = u.habitLog[d] || {};
  if (u.habitLog[d][id]) delete u.habitLog[d][id]; else u.habitLog[d][id] = true;
  if (!Object.keys(u.habitLog[d]).length) delete u.habitLog[d];
  save(); render();
};
/* steps for a day (home tile) */
A.stepsLog = () => {
  const u = me(), v = stepsOn(u, today());
  openSheet(`<h2 class="serif" style="margin-bottom:4px">${t('h_steps')}</h2><p class="small muted" style="margin:0 0 14px">${t('h_stepsSub', { n: fmtNum(stepGoal(u)) })}</p>
    <input class="input" id="steps-in" inputmode="numeric" value="${v != null ? v : ''}" placeholder="8000" style="font-size:22px;text-align:center">
    <div class="chips" style="margin:10px 0 14px;justify-content:center">${[1000, 2500, 5000].map((n) => `<button class="chip" data-act="stepsPlus" data-v="${n}">+${fmtNum(n)}</button>`).join('')}</div>
    <button class="btn block" data-act="stepsSave">${t('save')}</button>${v != null ? `<button class="btn block line" style="margin-top:8px" data-act="stepsClear">${t('delete')}</button>` : ''}`);
  setTimeout(() => { const i = $('#steps-in'); if (i) i.focus(); }, 60);
};
A.stepsPlus = (el) => { const i = $('#steps-in'); i.value = (num(i.value) || 0) + Number(el.dataset.v); };
A.stepsSave = () => { const u = me(), v = Math.round(num($('#steps-in').value) || 0); if (v < 0 || v > 100000) return toast(t('errFill'), 'err'); u.steps = u.steps || {}; if (v) u.steps[today()] = v; else delete u.steps[today()]; save(); closeSheet(); toast(t('saved')); render(); };
A.stepsClear = () => { const u = me(); if (u.steps) delete u.steps[today()]; save(); closeSheet(); render(); };
/* morning weigh-in (home tile) — same store as check-ins and the profile */
A.wLog = () => {
  const u = me(), tr = weightTrend(u, 30);
  openSheet(`<h2 class="serif" style="margin-bottom:4px">${t('h_weighInT')}</h2><p class="small muted" style="margin:0 0 14px">${t('h_weighSub')}</p>
    <input class="input" id="w-in" inputmode="decimal" value="" placeholder="${esc(fmtS(currentWeight(u), 1))}" style="font-size:22px;text-align:center">
    <button class="btn block" style="margin-top:14px" data-act="wSave">${t('save')}</button>
    ${tr.pts.length > 1 ? `<div class="card" style="margin:16px 0 0">${weightChart(tr)}<div class="row between tiny muted" style="margin-top:6px"><span>${t('rv_changeRange')}: <b class="num">${(tr.change > 0 ? '+' : '') + fmtS(tr.change, 1)} ${t('kg')}</b></span><button class="link tiny" data-act="rvWeight">${t('h_more')}</button></div></div>` : ''}`);
  setTimeout(() => { const i = $('#w-in'); if (i) i.focus(); }, 60);
};
A.wSave = () => { const u = me(), w = num($('#w-in').value); if (!w || w < 30 || w > 300) return toast(t('errWeight'), 'err'); u.weights = (u.weights || []).filter((x) => x.date !== today()); u.weights.push({ date: today(), kg: w }); save(); closeSheet(); toast(t('saved')); render(); };
