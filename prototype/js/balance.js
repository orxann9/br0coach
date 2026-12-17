/* br0coach — colourful calorie widgets shared by students, free users and the coach:
   a macro-coloured calorie ring, macro cards, 7-day stacked bars, the weekly energy balance
   (deficit / surplus against maintenance) with an estimated kg change, and a week-by-week table. */
'use strict';

const KCAL_PER_KG = 7700; // ~7 700 kcal of energy balance ≈ 1 kg of body weight (rule of thumb)
const SEC_COL = { kcal: '#f07b3f', p: '#2f6b4f', steps: '#3b82c4', weight: '#8b6cc9', train: '#4257c9', meals: '#f07b3f', habit: '#1f9e8f', ch: '#e2632f', up: '#8b6cc9', bal: '#2f7350' };

/* small coloured icon badge for card titles */
function secIc(name, key) { return `<span class="sec-ic" style="--sc:${SEC_COL[key] || SEC_COL.bal}">${ic(name, 'sm')}</span>`; }

/* calorie ring: protein / carbs / fat arcs fill toward the day's target; past the target an outer coral arc shows the excess */
function calRing(n, target, size) {
  const S = size || 168, sw = 15, r = S / 2 - sw / 2 - 6, C = 2 * Math.PI * r, cx = S / 2;
  const mk = { p: (n.p || 0) * 4, c: (n.c || 0) * 4, f: (n.f || 0) * 9 }, mt = mk.p + mk.c + mk.f;
  const fill = clamp((n.kcal || 0) / (target || 1), 0, 1);
  let off = 0, arcs = '';
  if (mt > 0) ['p', 'c', 'f'].forEach((k) => {
    const len = C * fill * mk[k] / mt; if (len < 0.5) return;
    arcs += `<circle cx="${cx}" cy="${cx}" r="${r.toFixed(1)}" fill="none" stroke="${MACRO_COL[k]}" stroke-width="${sw}" stroke-dasharray="${len.toFixed(1)} ${(C - len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;
    off += len;
  });
  const over = (n.kcal || 0) > target ? clamp((n.kcal - target) / target, 0, 1) : 0, r2 = S / 2 - 3, C2 = 2 * Math.PI * r2;
  const overArc = over ? `<circle cx="${cx}" cy="${cx}" r="${r2.toFixed(1)}" fill="none" stroke="#d9573f" stroke-width="4" stroke-linecap="round" stroke-dasharray="${(C2 * over).toFixed(1)} ${C2.toFixed(1)}"/>` : '';
  return `<svg class="calring" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><circle class="trk" cx="${cx}" cy="${cx}" r="${r.toFixed(1)}" fill="none" stroke-width="${sw}"/><g transform="rotate(-90 ${cx} ${cx})">${arcs}${overArc}</g></svg>`;
}
function miniRing(p, col, size) {
  const S = size || 40, sw = 5, r = S / 2 - sw / 2, C = 2 * Math.PI * r, v = clamp(p || 0, 0, 1);
  return `<svg class="mring" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}"><circle cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="${col}" stroke-opacity=".16" stroke-width="${sw}"/><circle cx="${S / 2}" cy="${S / 2}" r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${(C * v).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 ${S / 2} ${S / 2})"/></svg>`;
}
/* the four macro cards under the ring, each in its own colour */
function macroCards(n, tg, fib) {
  const goal = { p: tg.p, c: tg.c, f: tg.f, fib };
  return `<div class="mcards">${MACRO_KEYS.map((k) => {
    const v = n[k] || 0, g = goal[k] || 1, left = g - v;
    return `<div class="mcard" style="--mc:${MACRO_COL[k]}">${miniRing(v / g, MACRO_COL[k], 38)}<div class="grow" style="min-width:0"><div class="mc-n">${t(MACRO_NAME[k])}</div><div class="num mc-v"><b>${fmtNum(v)}</b><span>/${fmtNum(g)} ${t('g')}</span></div><div class="tiny ${left < -g * 0.05 ? 'bad' : 'muted'}">${left >= 0 ? t('cb_left', { n: fmtNum(left) }) : t('cb_over', { n: fmtNum(-left) })}</div></div></div>`;
  }).join('')}</div>`;
}
/* the calorie hero card (home + food day) */
function calHero(u, n, tg, opts) {
  const o = opts || {}, left = tg.kcal - (n.kcal || 0), st = kcalSt(n.kcal, tg.kcal);
  return `<div class="card calhero${o.act ? ' tap' : ''}"${o.act ? ` data-act="go" data-to="${o.act}"` : ''}>
    <div class="row between"><div class="row" style="gap:8px">${secIc('flame', 'kcal')}<span class="label">${t('calories')}</span></div>${n.kcal ? `<span class="kspill ks-${st}">${t('ks_' + st)}</span>` : ''}</div>
    <div class="ch-main"><div class="ch-ring">${calRing(n, tg.kcal, 164)}<div class="ch-c"><b class="serif num">${fmtNum(Math.abs(left))}</b><span>${left >= 0 ? t('cb_kLeft') : t('cb_kOver')}</span></div></div>
      <div class="ch-side">
        <div class="ch-stat"><span>${t('cb_eaten')}</span><b class="num serif">${fmtNum(n.kcal || 0)}</b></div>
        <div class="ch-stat"><span>${t('cb_goal')}</span><b class="num serif">${fmtNum(tg.kcal)}</b></div>
        <div class="ch-leg">${['p', 'c', 'f'].map((k) => { const kc = k === 'f' ? (n.f || 0) * 9 : (n[k] || 0) * 4; const pc = n.kcal ? Math.round(kc / ((n.p || 0) * 4 + (n.c || 0) * 4 + (n.f || 0) * 9 || 1) * 100) : 0; return `<span><i style="background:${MACRO_COL[k]}"></i>${t(MACRO_NAME[k])} <b class="num">${pc}%</b></span>`; }).join('')}</div>
      </div></div>
    ${macroCards(n, tg, fibTarget(u))}
    ${typeof actDayNote === 'function' ? actDayNote(u, o.d || today()) : ''}
    ${tg.coach ? `<div class="tiny muted" style="margin-top:10px">${ic('check', 'sm')} ${t('coachSet')}</div>` : ''}
    ${o.week ? `<div class="sep"></div><div class="row between" style="margin-bottom:8px"><span class="label">${t('last7')}</span><span class="tiny muted">${t('kcal')}</span></div>${macroWeekBars(u, rangeDays(addDays(today(), -6), 7), tg)}` : ''}
  </div>`;
}
/* 7 stacked bars (protein / carbs / fat calories) with the target as a dashed line */
function macroWeekBars(u, days, tg) {
  const tot = days.map((d) => dayTotals(u, d)), max = Math.max(tg.kcal * 1.2, ...tot.map((n) => n.kcal || 0)) || 1, H = 96;
  const ty = (H - tg.kcal / max * H).toFixed(0);
  return `<div class="mwbars" style="--h:${H}px"><em class="mw-goal" style="top:${ty}px"><span>${fmtNum(tg.kcal)}</span></em>${days.map((d, i) => {
    const n = tot[i], k = n.kcal || 0, mt = (n.p || 0) * 4 + (n.c || 0) * 4 + (n.f || 0) * 9 || 1, h = k / max * H;
    const segs = k ? ['f', 'c', 'p'].map((m) => `<i style="height:${(h * (m === 'f' ? n.f * 9 : n[m] * 4) / mt).toFixed(1)}px;background:${MACRO_COL[m]}"></i>`).join('') : '<i class="none"></i>';
    return `<div class="mwb${d === today() ? ' now' : ''}${k > tg.kcal * 1.1 ? ' over' : ''}"><div class="stk">${segs}</div><span class="num">${k ? fmtNum(k) : '—'}</span><b>${tArr('wdShort')[weekday(d)]}</b></div>`;
  }).join('')}</div>`;
}

/* ---------- weekly energy balance ---------- */
/* 7-day weight trend at a date (mean of weigh-ins in the 7 days up to it) */
function trendAt(u, d) { const w = weightsSorted(u).filter((x) => x.date <= d && x.date > addDays(d, -7)); return w.length ? avg(w.map((x) => x.kg)) : null; }
function weekBalance(u, mon) {
  const tg = targets(u), f0 = tg.formula || tg, tdee = f0.tdee, td = today(), aw = actWeek(u, rangeDays(mon, 7)); // extra cardio / steps: added to the need of their own (finished) day
  /* a past day without food entries is not "zero": it is estimated from the person's usual intake — the mean of the
     logged, finished days in the 14 days before it (needs 3+ such days), drawn as a faded bar and marked "≈" */
  const start = studentStart(u) || String(u.createdAt || '').slice(0, 10) || '0000-00-00';
  const usual = (d) => { const v = rangeDays(addDays(d, -14), 14).filter((x) => x < td).map((x) => dayTotals(u, x).kcal || 0).filter((k) => k > 0); return v.length >= 3 ? avg(v) : null; };
  const est0 = usual(td);
  const days = rangeDays(mon, 7).map((d) => {
    const n = dayTotals(u, d), logged = (n.kcal || 0) > 0, future = d > td, open = d === td;
    const ek = !logged && !future && !open && d >= start ? usual(d) : null;
    const x = open || future ? 0 : aw.by[d] || 0;
    return { d, kcal: n.kcal || 0, logged, future, open, est: ek != null, x, bal: logged ? n.kcal - tdee - x : ek != null ? ek - tdee - x : null };
  });
  // today is still in progress: drawn, but not counted until the day is over
  const lg = days.filter((x) => x.logged && !x.open), es = days.filter((x) => x.est), total = sum(lg.map((x) => x.bal)) + sum(es.map((x) => x.bal));
  // this week: the rest of the week (today included) at the usual intake → where the week ends up
  const rest = days.filter((x) => x.open || x.future), rk = est0 != null ? est0 : lg.length ? avg(lg.map((x) => x.kcal)) : null;
  const projKg = mon === weekMon(td) && rest.length && rk != null && lg.length + es.length ? (total + sum(rest.map((x) => Math.max(rk, x.kcal) - tdee))) / KCAL_PER_KG : null;
  const end = addDays(mon, 6) < td ? addDays(mon, 6) : td;
  const a = trendAt(u, addDays(mon, -1)), b = trendAt(u, end);
  let scale = a != null && b != null ? b - a : null;
  if (scale == null) { const inWk = weightsSorted(u).filter((x) => x.date >= mon && x.date <= end); if (inWk.length > 1) scale = inWk[inWk.length - 1].kg - inWk[0].kg; }
  const tr = trainSummary(u, rangeDays(mon, 7).filter((d) => d <= td));
  return { mon, days, tdee, act: sum(lg.concat(es).map((x) => x.x)), target: tg.kcal, goalBal: tg.kcal - tdee, n: lg.length, nEst: es.length, projKg, total, estKg: total / KCAL_PER_KG, scale, avgKcal: lg.length ? avg(lg.map((x) => x.kcal)) : null, train: tr };
}
/* bars around zero: deficit (below) green, surplus (above) coral, the planned balance as a dashed line */
function balanceChart(wb) {
  const W = 340, H = 176, pl = 8, pr = 8, top = 18, bot = 28, zoneH = H - top - bot;
  // the zero line sits where the data needs it: little room above when the whole week is a deficit
  const bals = wb.days.filter((x) => x.bal != null).map((x) => x.bal).concat([wb.goalBal]);
  const up = Math.max(160, ...bals.filter((v) => v > 0)) * 1.12, dn = Math.max(160, ...bals.filter((v) => v < 0).map((v) => -v)) * 1.12;
  const sc = zoneH / (up + dn), mid = top + up * sc, bw = (W - pl - pr) / 7;
  const gy = mid - wb.goalBal * sc;
  let s = `<svg class="balchart" viewBox="0 0 ${W} ${H}"><line class="zero" x1="${pl}" x2="${W - pr}" y1="${mid}" y2="${mid}"/>`;
  if (Math.abs(wb.goalBal) > 20) s += `<line class="goal" x1="${pl}" x2="${W - pr}" y1="${gy.toFixed(1)}" y2="${gy.toFixed(1)}"/><text class="lbl" x="${W - pr}" y="${(gy + (wb.goalBal < 0 ? 11 : -4)).toFixed(1)}" text-anchor="end">${t('cb_plan')} ${wb.goalBal > 0 ? '+' : '−'}${fmtNum(Math.abs(wb.goalBal))}</text>`;
  wb.days.forEach((x, i) => {
    const cx = pl + bw * i + bw / 2, w = bw * 0.56;
    if (x.logged || x.est) {
      const h = Math.max(2, Math.abs(x.bal) * sc), y = x.bal < 0 ? mid : mid - h;
      s += `<rect class="${x.bal < 0 ? 'def' : 'sur'}${x.open ? ' open' : ''}${x.est ? ' est' : ''}" x="${(cx - w / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="5"/>`;
      s += `<text class="bv" x="${cx.toFixed(1)}" y="${(x.bal < 0 ? mid + h + 11 : mid - h - 4).toFixed(1)}" text-anchor="middle">${x.open ? t('cb_inProg') : (x.est ? '≈' : '') + (x.bal > 0 ? '+' : '−') + fmtNum(Math.abs(x.bal))}</text>`;
    } else s += `<circle class="${x.future ? 'fut' : 'miss'}" cx="${cx.toFixed(1)}" cy="${mid}" r="3"/>`;
    s += `<text class="lbl${x.d === today() ? ' now' : ''}" x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle">${tArr('wdShort')[weekday(x.d)]}</text>`;
  });
  return s + '</svg>';
}
function kgSigned(v, dg) { return (v > 0 ? '+' : v < 0 ? '−' : '') + fmtS(Math.abs(v), dg == null ? 1 : dg); }
/* the weekly report: "this week you lost ≈ 0.4 kg" from the balance, checked against the scale */
function balanceCard(u, mon, opts) {
  const o = opts || {}, wb = weekBalance(u, mon), def = wb.total < 0, cur = mon === weekMon(today());
  const any = wb.n + wb.nEst;
  const head = any ? (Math.abs(wb.estKg) < 0.05 ? t('cb_kept') : t(def ? (cur ? 'cb_lostNow' : 'cb_lost') : (cur ? 'cb_gainNow' : 'cb_gain'), { n: fmtS(Math.abs(wb.estKg), 2) })) : t('cb_noLog');
  return `<div class="card balcard${o.open ? ' tap' : ''}"${o.open ? ' data-act="balOpen"' : ''}>
    <div class="row between" style="gap:8px"><div class="row" style="gap:8px">${secIc('chart', 'bal')}<h3 class="serif" style="font-size:20px">${t('cb_title')}</h3></div>
      ${o.nav ? `<div class="row" style="gap:4px"><button class="icon-btn sm" data-act="balWk" data-v="-1">${ic('chevL', 'sm')}</button><button class="icon-btn sm" data-act="balWk" data-v="1"${cur ? ' disabled' : ''}>${ic('chev', 'sm')}</button></div>` : `<span class="tiny muted">${esc(fmtDate(mon, { short: true }))} – ${esc(fmtDate(addDays(mon, 6), { short: true }))}</span>`}</div>
    ${o.nav ? `<div class="tiny muted" style="margin-top:2px">${esc(fmtDate(mon, { short: true }))} – ${esc(fmtDate(addDays(mon, 6), { short: true }))}${cur ? ' · ' + t('cb_thisWeek') : ''}</div>` : ''}
    <div class="bal-head ${any ? (def ? 'def' : 'sur') : ''}"><div class="serif">${head}</div>
      ${any ? `<div class="bal-sub"><b class="num">${def ? '−' : '+'}${fmtNum(Math.abs(wb.total))} ${t('kcal')}</b> ${t(def ? 'cb_deficit' : 'cb_surplus')} · ${t('cb_daysN', { n: wb.n })}${wb.nEst ? ' · ' + t('cb_estN', { n: wb.nEst }) : ''}</div>` : ''}
      ${wb.projKg != null ? `<div class="bal-proj">${t('cb_proj', { v: kgSigned(wb.projKg, 2) })}</div>` : ''}</div>
    <div class="bal-grid">
      <div><span>${t('cb_scale')}</span><b class="num ${wb.scale == null ? '' : wb.scale < 0 ? 'def-t' : 'sur-t'}">${wb.scale == null ? '—' : kgSigned(wb.scale) + ' ' + t('kg')}</b></div>
      <div><span>${t('cb_avg')}</span><b class="num">${wb.avgKcal ? fmtNum(wb.avgKcal) : '—'}</b></div>
      <div><span>${t('cb_tdee')}</span><b class="num">${fmtNum(wb.tdee)}</b></div>
    </div>
    ${wb.act ? `<div class="tiny muted" style="margin:8px 0 0">${t('cb_act2', { n: fmtNum(wb.act) })}</div>` : ''}
    ${balanceChart(wb)}
    <div class="glance-leg"><span><i style="background:#3e8e5e"></i>${t('cb_deficit')}</span><span><i style="background:#e0644f"></i>${t('cb_surplus')}</span><span><em class="dash"></em>${t('cb_planL')}</span><span><i class="est-k"></i>${t('cb_estL')}</span></div>
    ${o.note ? `<p class="tiny muted" style="margin:10px 0 0">${t('cb_note', { n: fmtNum(wb.tdee) })}</p>` : ''}
  </div>`;
}
/* week-by-week table (newest first) */
function weekTable(u, n) {
  const tg = targets(u), mon0 = weekMon(today()), start = studentStart(u) || u.createdAt || today();
  const rows = [];
  for (let i = 0; i < (n || 8); i++) { const mon = addDays(mon0, -7 * i); if (addDays(mon, 6) < start && i) break; rows.push(weekBalance(u, mon)); }
  return `<div class="card"><div class="row" style="gap:8px;margin-bottom:4px">${secIc('clip', 'up')}<h3 class="serif" style="font-size:20px">${t('cb_table')}</h3></div><p class="tiny muted" style="margin:0 0 10px">${t('cb_tableSub')}</p>
    ${rows.map((w) => { const st = w.avgKcal ? kcalSt(w.avgKcal, tg.kcal) : 'none', def = w.total < 0; return `<div class="wkrow tap" data-act="balGo" data-v="${w.mon}">
      <div class="wk-a"><b>${esc(fmtDate(w.mon, { short: true }))} – ${esc(fmtDate(addDays(w.mon, 6), { short: true }))}</b><span class="tiny muted">${t('cb_daysN', { n: w.n })}</span></div>
      <div class="wk-b"><span class="kspill ks-${st}">${w.avgKcal ? fmtNum(w.avgKcal) + ' ' + t('kcal') : t('ks_none')}</span></div>
      <div class="wk-c">${w.n + w.nEst ? `<b class="num ${def ? 'def-t' : 'sur-t'}">${kgSigned(w.estKg, 2)} ${t('kg')}</b><span class="tiny muted num">${def ? '−' : '+'}${fmtNum(Math.abs(w.total))}</span>` : '<span class="tiny muted">—</span>'}${w.scale != null ? `<span class="tiny num">${t('cb_scaleS')} ${kgSigned(w.scale)}</span>` : ''}</div></div>`; }).join('')}
  </div>`;
}
/* the student's own week: the coach's 7-day grid + the balance + the table */
function myWeekHtml(u) {
  UI.balOff = UI.balOff || 0;
  const mon = addDays(weekMon(today()), -7 * UI.balOff);
  return `${balanceCard(u, mon, { nav: true, note: true })}
    ${weekTable(u, 8)}`;
}
A.balOpen = (el, ev) => { if (ev && ev.target.closest('button')) return; UI.foodView = 'week'; UI.balOff = 0; location.hash = '#/food'; };
A.balWk = (el) => { UI.balOff = Math.max(0, (UI.balOff || 0) - Number(el.dataset.v)); render(); };
A.balGo = (el) => { UI.balOff = Math.max(0, Math.round(diffDays(weekMon(today()), el.dataset.v) / 7)); render(); window.scrollTo(0, 0); };
