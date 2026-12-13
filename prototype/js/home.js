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
  const tiles = habitTiles(u);

  /* training: week strip + today */
  let trainCard;
  if (student || prog(u).days.length) {
    trainCard = homeTrain(u, student);
  } else trainCard = `<div class="card tap today-card" data-act="go" data-to="#/workout/edit"><div class="grow"><div class="label">${t('dayProg')}</div><h3 class="serif" style="margin-top:3px">${t('myProgSet')}</h3><div class="small" style="opacity:.8">${t('myProgSetSub')}</div></div>${ic('chev')}</div>`;

  /* today's meals from the coach's plan */
  const menu = student ? menuFor(u, td) : null;
  const meals = menu ? MEALS.filter((m) => (menu[m] || []).length) : [];
  const mealCards = meals.length ? `<div class="card"><div class="row between"><div class="row" style="gap:8px">${secIc('apple', 'meals')}<h3 class="serif" style="font-size:20px">${t('h_meals')}</h3></div><button class="link small" data-act="go" data-to="#/food">${t('h_seeAll')}</button></div><div class="hmeals">${meals.map((m) => {
    const sl = mealSlot(u, td, m), k = sum(menu[m].map((it) => nutr(it.fid, it.g).kcal));
    const names = menu[m].map((it) => { const f = food(it.fid); return f ? foodName(f) : it.fid; }).join(', ');
    const done = sl === 'all' || sl === 'part' || sl === 'swap';
    return `<div class="hmeal ${done ? 'on' : ''}"><div class="row between"><span class="tiny ${done ? 'good-t' : 'muted'}" style="font-weight:700">${done ? '✓ ' + t('h_logged') : sl === 'skip' ? t('msl_skip') : sl === 'other' ? t('msl_other') : t('meal_' + m)}</span>${done ? `<button class="link tiny" data-act="menuMeal" data-meal="${m}" data-d="${td}">${t('h_undo')}</button>` : ''}</div><b>${t('meal_' + m)}</b><div class="tiny muted clamp2">${esc(names)}</div><div class="row between" style="margin-top:6px"><span class="tiny num">${fmtNum(k)} ${t('kcal')}</span>${done ? '' : `<button class="btn xs" data-act="menuMeal" data-meal="${m}" data-d="${td}">${t('h_ate')}</button>`}</div></div>`;
  }).join('')}</div></div>` : '';

  /* the coach's daily checklist */
  const hs = habitsOf(u);
  const habits = hs.length ? `<div class="card"><div class="row between"><div class="row" style="gap:8px">${secIc('check', 'habit')}<h3 class="serif" style="font-size:20px">${t('h_checklist')}</h3></div><span class="tiny muted num">${t('h_doneOf', { a: hs.filter((h) => habitDone(u, td, h.id)).length, b: hs.length })}</span></div><div style="margin-top:8px">${hs.map((h) => { const on = habitDone(u, td, h.id); return `<div class="hb-row${on ? ' on' : ''}" data-act="hbTick" data-id="${h.id}"><button class="check${on ? ' on' : ''}" aria-label="ok">${ic('check', 'sm')}</button><span class="grow">${esc(h.name)}</span>${h.dose ? `<span class="tiny muted">${esc(h.dose)}</span>` : ''}</div>`; }).join('')}</div></div>` : '';


  return `<div class="view">
    <div class="top"><div><div class="hello serif">${t(greetKey())},<br><b>${esc(u.profile.first || '')}</b></div><div class="date muted small">${esc(fmtDate(td, { wd: true }))}${simChip()}</div>${student ? `<div class="byline"><span class="cdot">${logoMark(16)}</span>${t('h_planBy')}</div>` : ''}</div>${bellBtn(u)}</div>
    ${bcs.length ? `<div class="carousel" id="bc-car">${bcs.map((b) => `<div class="card solid${bcs.length === 1 ? ' only' : ''}" data-act="readNote" data-id="${esc(b.id)}" data-to="">
        ${b.img ? `<img class="bc-img" src="${esc(b.img)}" alt="">` : ''}
        <div class="row between" style="margin-bottom:8px"><span class="label">${t(b.kind === 'promo' ? 'promo' : 'fromCoach')}</span>${b.unread ? '<span class="pill dark">' + t('new') + '</span>' : ''}</div>
        <div style="font-weight:600;letter-spacing:-0.01em">${esc(b.text)}</div><div class="tiny faint" style="margin-top:8px">${esc(fmtDate(b.date))}</div></div>`).join('')}</div>
      ${bcs.length > 1 ? `<div class="dots" id="bc-dots">${bcs.map((b, i) => '<i class="' + (i === UI.carousel ? 'on' : '') + '"></i>').join('')}</div>` : ''}` : ''}
    ${ciCard}
    ${tiles}
    ${calHero(u, tot, tg, { act: '#/food', week: true })}
    ${balanceCard(u, weekMon(td), { open: true })}
    ${installCard()}
    ${trainCard}
    ${mealCards}
    ${habits}
    ${progressPanel(u, { acts: true, more: true })}
  </div>`;
}
A.hbTick = (el) => {
  const u = me(), d = today(), id = el.dataset.id; u.habitLog = u.habitLog || {}; u.habitLog[d] = u.habitLog[d] || {};
  if (u.habitLog[d][id]) delete u.habitLog[d][id]; else u.habitLog[d][id] = true;
  if (!Object.keys(u.habitLog[d]).length) delete u.habitLog[d];
  save(); render();
};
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

/* water (home tile): ml per day in u.water; goal ≈ 33 ml per kg body weight, 1.5–4 L */
function waterOn(u, d) { const v = u.water && u.water[d]; return v ? Number(v) : 0; }
function waterGoal(u) { const w = currentWeight(u) || 70; return Math.round(Math.min(4000, Math.max(1500, w * 33)) / 100) * 100; }
/* =================== steps & water: tiles, sheets with history, step calories =================== */
/* weight on a date: the last weigh-in on or before it (else the sign-up weight) */
function weightOn(u, d) { const ws = weightsSorted(u).filter((w) => w.date <= d); return ws.length ? ws[ws.length - 1].kg : (u.profile.weight || currentWeight(u)); }
/* walking: stride ≈ 41.5 % of height (men) / 41.3 % (women); net cost of walking ≈ 0.5 kcal per kg per km
   (on top of what the body burns at rest, so it can be added to the day without double counting) */
function stepStats(u, steps, d) {
  const p = u.profile, kg = weightOn(u, d || today()), stride = (Number(p.height) || 170) * (p.sex === 'm' ? 0.415 : 0.413) / 100;
  const km = (steps || 0) * stride / 1000;
  return { km, kcal: Math.round(km * kg * 0.5), kg };
}
/* days in a row (up to yesterday, plus today when reached) that met the goal */
function goalStreak(valOn, goal) {
  let n = 0, d = today();
  if ((valOn(d) || 0) < goal) d = addDays(d, -1);
  while ((valOn(d) || 0) >= goal && n < 365) { n += 1; d = addDays(d, -1); }
  return n;
}
function habitTiles(u) {
  const td = today(), steps = stepsOn(u, td), sg = stepGoal(u), water = waterOn(u, td), wg = waterGoal(u);
  const sk = steps ? stepStats(u, steps, td) : null;
  const sS = goalStreak((d) => stepsOn(u, d), sg), wS = goalStreak((d) => waterOn(u, d), wg);
  const dots = (valOn, goal) => `<span class="hb-dots">${rangeDays(addDays(td, -6), 7).map((d) => { const v = valOn(d) || 0; return `<i class="${v >= goal ? 'full' : v ? 'part' : ''}"></i>`; }).join('')}</span>`;
  const pc = (v, g) => Math.min(100, Math.round((v || 0) / (g || 1) * 100));
  return `<div class="htiles two">
    <div class="hb-tile hb-steps tap" data-act="stepsLog"><div class="row between"><span class="hb-emo">👟</span>${sS ? `<span class="hb-streak">🔥 ${sS}</span>` : ''}</div>
      <div class="hb-lab">${t('h_steps')}</div><b class="num hb-v">${steps != null ? fmtNum(steps) : '—'}</b>
      <div class="hb-sub">${steps != null ? `${pc(steps, sg)}% · ≈ ${fmtNum(sk.kcal)} ${t('kcal')}` : t('h_tapAdd')}</div>
      <span class="hb-bar"><i style="width:${pc(steps, sg)}%"></i></span>${dots((d) => stepsOn(u, d), sg)}</div>
    <div class="hb-tile hb-water tap" data-act="waterLog"><div class="row between"><span class="hb-emo">💧</span>${wS ? `<span class="hb-streak">🔥 ${wS}</span>` : ''}</div>
      <div class="hb-lab">${t('h_water')}</div><b class="num hb-v">${water ? fmtS(water / 1000, 2) : '—'}<small> / ${fmtS(wg / 1000, 1)} L</small></b>
      <div class="hb-sub">${water ? `${pc(water, wg)}% · ${Math.round(water / 250)} ${t('hb_glasses')}` : t('h_tapAdd')}</div>
      <span class="hb-bar"><i style="width:${pc(water, wg)}%"></i></span>${dots((d) => waterOn(u, d), wg)}</div></div>`;
}
/* a 14-day history inside the sheet; tapping a day edits that day */
function hbHistory(u, kind, sel) {
  const td = today(), goal = kind === 'steps' ? stepGoal(u) : waterGoal(u), val = (d) => (kind === 'steps' ? stepsOn(u, d) : waterOn(u, d)) || 0;
  const days = rangeDays(addDays(td, -13), 14).reverse();
  return `<div class="label" style="margin:18px 0 8px">${t('hb_hist')}</div><div class="hb-hist">${days.map((d) => { const v = val(d), w = Math.min(100, v / goal * 100);
    const sub = kind === 'steps' ? (v ? `${fmtS(stepStats(u, v, d).km, 1)} ${t('km')} · ≈ ${fmtNum(stepStats(u, v, d).kcal)} ${t('kcal')}` : '') : (v ? `${Math.round(v / 250)} ${t('hb_glasses')}` : '');
    return `<div class="hb-hr tap${d === sel ? ' sel' : ''}" data-act="${kind === 'steps' ? 'stepsDay' : 'waterDay'}" data-d="${d}"><span class="hb-hd">${esc(fmtDate(d, { short: true }))}<small>${esc(tArr('wdShort')[weekday(d)])}</small></span>
      <span class="hb-hb"><i class="${v >= goal ? 'full' : ''}" style="width:${w.toFixed(0)}%"></i></span><span class="hb-hv num"><b>${v ? (kind === 'steps' ? fmtNum(v) : fmtS(v / 1000, 2) + ' L') : '—'}</b>${sub ? `<small>${sub}</small>` : ''}</span></div>`; }).join('')}</div>`;
}
function stepsHtml() {
  const u = me(), d = UI.stD || today(), v = stepsOn(u, d), st = v ? stepStats(u, v, d) : null;
  return `<div class="hb-sh hb-steps"><span class="hb-emo lg">👟</span><div class="grow"><h2 class="serif" style="margin:0">${t('h_steps')}</h2><div class="small muted">${esc(fmtDate(d, { wd: true }))}${d === today() ? ' · ' + t('today') : ''}</div></div></div>
    <p class="small muted" style="margin:10px 0 12px">${t('h_stepsSub', { n: fmtNum(stepGoal(u)) })}</p>
    <input class="input" id="steps-in" inputmode="numeric" value="${v != null ? v : ''}" placeholder="8000" style="font-size:22px;text-align:center" data-in="stepsLive">
    <div class="chips" style="margin:10px 0 10px;justify-content:center">${[1000, 2500, 5000].map((n) => `<button class="chip" data-act="stepsPlus" data-v="${n}">+${fmtNum(n)}</button>`).join('')}</div>
    <div class="hb-kcal" id="steps-k">${stepsKHtml(u, v, d)}</div>
    <button class="btn block" data-act="stepsSave">${t('save')}</button>${v != null ? `<button class="btn block line" style="margin-top:8px" data-act="stepsClear">${t('delete')}</button>` : ''}
    ${hbHistory(u, 'steps', d)}`;
}
function stepsKHtml(u, v, d) {
  if (!v) return `<span class="tiny muted">${t('hb_kcalHint')}</span>`;
  const s = stepStats(u, v, d);
  return `🔥 <b class="num">≈ ${fmtNum(s.kcal)} ${t('kcal')}</b> <span class="tiny muted">· ${fmtS(s.km, 1)} ${t('km')} · ${t('hb_byW', { kg: fmtS(s.kg, 1) })}</span>`;
}
A.stepsLog = () => { UI.stD = today(); openSheet(stepsHtml()); setTimeout(() => { const i = $('#steps-in'); if (i && !i.value) i.focus(); }, 60); };
A.stepsDay = (el) => { UI.stD = el.dataset.d; setSheet(stepsHtml()); };
IN.stepsLive = (el) => { const o = $('#steps-k'); if (o) o.innerHTML = stepsKHtml(me(), Math.round(num(el.value) || 0), UI.stD || today()); };
A.stepsPlus = (el) => { const i = $('#steps-in'); i.value = (num(i.value) || 0) + Number(el.dataset.v); IN.stepsLive(i); };
A.stepsSave = () => { const u = me(), d = UI.stD || today(), v = Math.round(num($('#steps-in').value) || 0); if (v < 0 || v > 100000) return toast(t('errFill'), 'err'); u.steps = u.steps || {}; if (v) u.steps[d] = v; else delete u.steps[d]; save(); toast(t('saved')); setSheet(stepsHtml()); render(); };
A.stepsClear = () => { const u = me(), d = UI.stD || today(); if (u.steps) delete u.steps[d]; save(); setSheet(stepsHtml()); render(); };
function waterHtml() {
  const u = me(), d = UI.waD || today(), v = waterOn(u, d), g = waterGoal(u), pc = Math.min(100, v / g * 100);
  return `<div class="hb-sh hb-water"><span class="hb-emo lg">💧</span><div class="grow"><h2 class="serif" style="margin:0">${t('h_water')}</h2><div class="small muted">${esc(fmtDate(d, { wd: true }))}${d === today() ? ' · ' + t('today') : ''}</div></div></div>
    <p class="small muted" style="margin:10px 0 12px">${t('h_waterSub', { n: fmtS(g / 1000, 1) })}</p>
    <div class="wt-glass"><i style="height:${pc.toFixed(0)}%"></i><div class="wt-now"><b class="num serif" id="wt-v">${fmtS(v / 1000, 2)}</b> <span class="muted">/ ${fmtS(g / 1000, 1)} L</span></div></div>
    <div class="chips" style="margin:12px 0 14px;justify-content:center">${[250, 330, 500].map((n) => `<button class="chip" data-act="waterPlus" data-v="${n}">${n === 250 ? '🥛' : n === 330 ? '🥤' : '🍶'} +${n} ml</button>`).join('')}<button class="chip" data-act="waterPlus" data-v="-250">−250 ml</button></div>
    <button class="btn block" data-act="closeSheet">${t('close')}</button>
    ${hbHistory(u, 'water', d)}`;
}
A.waterLog = () => { UI.waD = today(); openSheet(waterHtml()); };
A.waterDay = (el) => { UI.waD = el.dataset.d; setSheet(waterHtml()); };
A.waterPlus = (el) => {
  const u = me(), d = UI.waD || today(); u.water = u.water || {}; const v = Math.max(0, Math.min(10000, waterOn(u, d) + Number(el.dataset.v)));
  if (v) u.water[d] = v; else delete u.water[d]; save(); setSheet(waterHtml()); render();
};

/* =================== home training card: browse days and weeks in place =================== */
function homeTrain(u, student) {
  const td = today(); UI.hSel = UI.hSel && isIsoDate(UI.hSel) ? UI.hSel : td;
  const sel = UI.hSel, mon = weekMon(sel), wd = tArr('wdShort');
  const strip = rangeDays(mon, 7).map((d) => { const r = trainDay(u, d); return `<button class="wd st-${r.st}${d === td ? ' now' : ''}${d === sel ? ' sel' : ''}" data-act="hPick" data-d="${d}"><span>${wd[weekday(d)]}</span><b class="num">${Number(d.slice(8))}</b><i></i></button>`; }).join('');
  const plan = todaysPlan(u, sel), extra = dayLogs(u, sel).filter((w) => !plan || w.dayIdx !== plan.idx), r = trainDay(u, sel);
  const when = sel === td ? t('h_today') : esc(fmtDate(sel, { wd: true }));
  const row = (e, w, sub) => `<div class="ht-ex${w ? ' done' : ''}"><span class="ht-ck">${w ? ic('check', 'sm') : ''}</span><div class="grow" style="min-width:0"><div class="ht-n">${esc(exName(e))}</div>${w ? `<div class="set-chips">${setChips(w)}</div>${progBits(u, w)}` : `<div class="tiny muted">${esc(sub)}</div>`}</div></div>`;
  const list = (plan ? plan.day.items.map((it) => { const e = ex(it.exId), w = logFor(u, sel, plan.idx, it.exId); return row(e, w, it.sets + ' × ' + it.repMin + '–' + it.repMax); }).join('') : '')
    + extra.map((w) => row(ex(w.exId), w, '')).join('');
  const headTitle = plan ? esc(dayTitle(plan.day, plan.idx)) : extra.length ? t('wk_extra') : t('restDay');
  const head = `<div class="today-card${plan ? '' : ' rest'} tap" data-act="openDay" data-d="${sel}"><div class="grow"><div class="label">${when}${plan ? ' · ' + t(student ? 'coachProg' : 'dayProg') : ''}</div><h3 class="serif" style="margin-top:4px;font-size:21px">${headTitle}</h3>
      ${plan ? `<div class="row" style="gap:6px;margin-top:8px;flex-wrap:wrap"><span class="tp">${plan.day.items.length} ${plural(plan.day.items.length, 'exPl')}</span>${r.exDone ? `<span class="tp">${t('doneOf', { a: r.exDone, b: r.exTotal })}</span>` : ''}${plan.shifted ? `<span class="tp">${t('wk_moved')}</span>` : ''}</div>` : `<div class="small" style="opacity:.8">${extra.length ? '' : t('restDaySub')}</div>`}</div>
      <span class="ht-go">${t('h_openW')} ${ic('chev', 'sm')}</span></div>`;
  return `<div class="card"><div class="row between" style="margin-bottom:10px"><div class="row" style="gap:8px">${secIc('dumbbell', 'train')}<h3 class="serif" style="font-size:20px">${t('h_train')}</h3></div>
      <div class="row" style="gap:4px"><button class="icon-btn sm" data-act="hWeek" data-v="-7" aria-label="${esc(t('prevWeek'))}">${ic('chevL', 'sm')}</button><span class="tiny muted">${esc(fmtDate(mon, { short: true }))} – ${esc(fmtDate(addDays(mon, 6), { short: true }))}</span><button class="icon-btn sm" data-act="hWeek" data-v="7" aria-label="${esc(t('nextWeek'))}">${ic('chev', 'sm')}</button></div></div>
    <div class="wstrip">${strip}</div>
    <div class="glance-leg" style="margin:8px 0 12px">${['done', 'partial', 'missed'].map((s) => `<span><i style="background:${DAY_ST_COL[s]}"></i>${t('ds_' + s)}</span>`).join('')}${sel !== td ? `<button class="link tiny" data-act="hToday">${t('backToToday')}</button>` : ''}</div>
    ${head}
    ${list ? `<div class="ht-list">${list}</div>` : ''}
    ${sel <= td ? `<button class="btn sm ghost block" style="margin-top:10px" data-act="ownExAdd" data-d="${sel}">${ic('plus', 'sm')} ${t('ownExAdd')}</button>` : ''}</div>`;
}
A.hPick = (el) => { UI.hSel = el.dataset.d; render(); };
A.hWeek = (el) => { UI.hSel = addDays(UI.hSel || today(), Number(el.dataset.v)); render(); };
A.hToday = () => { UI.hSel = today(); render(); };
