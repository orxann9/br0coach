/* br0coach — weekly metrics + shared widgets, used on both sides (student screens and the coach's review).
   Rules (same as the coach dashboard they are modelled on):
   - Averages count real logging days only: a day with nothing logged never gets averaged in as zero.
   - A vitamin/mineral no logged food carried reads "no data", never 0 % and never a deficiency.
   - Macro colours everywhere: protein deep green, carbs coral, fat mustard, fibre slate. */
'use strict';

const MACRO_COL = { p: '#2f6b4f', c: '#e0644f', f: '#e3b23c', fib: '#4f5753' };
const MACRO_KEYS = ['p', 'c', 'f', 'fib'];
const MACRO_NAME = { p: 'protein', c: 'carbs', f: 'fat', fib: 'fiber' };
const DAY_ST_COL = { done: '#3e8e5e', partial: '#e3b23c', missed: '#d9573f', started: '#3b6fb6', planned: '#c3cbc6', rest: '#c3cbc6', extra: '#3e8e5e' };

function weekMon(d) { return addDays(d, -weekday(d)); }
function rangeDays(start, n) { const out = []; for (let i = 0; i < n; i++) out.push(addDays(start, i)); return out; }

/* ---------- training ---------- */
/* status of one calendar day: done | partial | missed | started (today, begun) | planned (today/future) | rest | extra (no plan, trained anyway) */
function trainDay(u, d) {
  const plan = todaysPlan(u, d), td = today();
  const logs = dayLogs(u, d);
  if (!plan) return { st: logs.length ? 'extra' : 'rest', setsDone: sum(logs.map((w) => (w.sets || []).length)), setsTotal: 0, exDone: logs.length, exTotal: 0, name: '' };
  const items = plan.day.items;
  let setsTotal = 0, setsDone = 0, exDone = 0;
  items.forEach((it) => {
    const n = Number(it.sets) || 0; setsTotal += n;
    const w = logFor(u, d, plan.idx, it.exId);
    if (w) { exDone += 1; setsDone += Math.min(n || 99, (w.sets || []).length || (w.dur || w.dist ? n : 0)); }
  });
  let st;
  if (d > td) st = 'planned';
  else if (items.length && exDone >= items.length) st = 'done';
  else if (exDone > 0) st = d === td ? 'started' : 'partial';
  else st = d === td ? 'planned' : 'missed';
  return { st, setsDone, setsTotal, exDone, exTotal: items.length, name: dayTitle(plan.day, plan.idx), idx: plan.idx };
}
function trainSummary(u, days) {
  const td = today();
  const rows = days.map((d) => trainDay(u, d));
  const planned = rows.filter((r, i) => r.exTotal && days[i] <= td);
  return { planned: planned.length, done: planned.filter((r) => r.st === 'done').length, partial: planned.filter((r) => r.st === 'partial' || r.st === 'started').length, rows };
}

/* ---------- lifts ---------- */
function bestSet(w) {
  const ss = (w.sets || []).filter((s) => Number(s.reps) > 0);
  if (!ss.length) return null;
  return ss.slice().sort((a, b) => (Number(b.kg) || 0) - (Number(a.kg) || 0) || Number(b.reps) - Number(a.reps))[0];
}
/* every session of a lift, oldest first, tagged against the session before it:
   load = more weight on the top set, reps = same top weight for more reps (that is progress too) */
function liftSessions(u, exId, upTo, v) {
  const ws = exHistory(u, exId, upTo ? addDays(upTo, 1) : undefined, v).filter((w) => bestSet(w)), prevs = {}; // each focus / grip against itself
  return ws.map((w) => {
    const prev = prevs[varKey(w)];
    const b = bestSet(w), kg = Number(b.kg) || 0, reps = Number(b.reps) || 0;
    let tag = null;
    if (prev) { if (kg > prev.kg + 0.01) tag = 'load'; else if (Math.abs(kg - prev.kg) < 0.01 && reps > prev.reps) tag = 'reps'; }
    const s = { date: w.date, kg, reps, tag, sets: w.sets, rir: b.rir != null ? b.rir : null };
    prevs[varKey(w)] = s; return s;
  });
}
/* no load or rep gain over the last 3 sessions (needs 3+ sessions) */
function liftStalled(ss) {
  if (ss.length < 3) return false;
  const last = ss.slice(-3);
  return !last[1].tag && !last[2].tag && last[2].kg <= last[0].kg + 0.01 && last[2].reps <= last[0].reps;
}
/* lifts trained in [start, end]: how many moved up vs the last session before the window */
function liftWindow(u, start, end) {
  const ids = Array.from(new Set((u.workouts || []).filter((w) => w.date >= start && w.date <= end && (w.sets || []).some((s) => Number(s.kg) > 0)).map((w) => w.exId + '#' + varKey(w))));
  const out = ids.map((k) => {
    const [id, vk] = k.split('#'), [fo, gr] = vk.split('|'), ss = liftSessions(u, id, end, { fo, gr });
    const inW = ss.filter((s) => s.date >= start); const before = ss.filter((s) => s.date < start);
    const ref = before[before.length - 1] || null, last = inW[inW.length - 1];
    const up = ref ? (last.kg > ref.kg + 0.01 || (Math.abs(last.kg - ref.kg) < 0.01 && last.reps > ref.reps)) : false;
    return { id, ref, last, up, first: ss[0], stalled: liftStalled(ss), n: ss.length };
  });
  const top = out.filter((x) => x.up && x.ref).sort((a, b) => (b.last.kg - b.ref.kg) - (a.last.kg - a.ref.kg))[0] || null;
  return { list: out, compared: out.filter((x) => x.ref).length, up: out.filter((x) => x.up).length, top };
}

/* ---------- nutrition ---------- */
function isLogged(u, d) { return dayTotals(u, d).kcal > 0; }
function kcalSt(kcal, target) { if (!kcal) return 'none'; const r = kcal / (target || 1); return r > 1.1 ? 'over' : r < 0.85 ? 'under' : 'on'; }
/* averages over the logged days of the `days` days ending on `end` (inclusive) */
function nutAvg(u, end, days) {
  const list = rangeDays(addDays(end, -(days - 1)), days);
  const tots = list.map((d) => ({ d, n: dayTotals(u, d) })).filter((x) => x.n.kcal > 0);
  const k = tots.length;
  const av = (f) => (k ? sum(tots.map((x) => f(x.n))) / k : null);
  const m = {}, mHas = {};
  MICROS.forEach((x) => { m[x] = av((n) => n.m[x] || 0); mHas[x] = tots.some((t2) => (t2.n.m[x] || 0) > 0); });
  return { days, logged: k, silent: days - k, kcal: av((n) => n.kcal), p: av((n) => n.p), c: av((n) => n.c), f: av((n) => n.f), fib: av((n) => n.fib), m, mHas, per: list.map((d) => ({ d, n: dayTotals(u, d) })) };
}
function logStreak(u, end) { let n = 0, d = end; if (!isLogged(u, d)) d = addDays(d, -1); while (n < 400 && isLogged(u, d)) { n += 1; d = addDays(d, -1); } return n; }
function fibTarget(u) { return u.profile.sex === 'm' ? 38 : 25; }

/* ---------- daily checklist (coach sets u.habits [{id,name,dose}], student ticks u.habitLog[date][id]) ---------- */
function habitsOf(u) { return (u.habits || []).filter((h) => h && h.name); }
function habitDone(u, d, id) { return !!(u.habitLog && u.habitLog[d] && u.habitLog[d][id]); }
function habitDay(u, d) { const hs = habitsOf(u); if (!hs.length) return null; return hs.filter((h) => habitDone(u, d, h.id)).length / hs.length; }
function habitStats(u, days) {
  const td = today(), past = days.filter((d) => d <= td);
  const items = habitsOf(u).map((h) => ({ h, done: past.filter((d) => habitDone(u, d, h.id)).length, of: past.length }));
  const all = sum(items.map((x) => x.done)), of = sum(items.map((x) => x.of));
  return { items, pct: of ? all / of : null };
}

/* ---------- steps ---------- */
function stepGoal(u) { return Number(u.stepGoal) || 10000; }
function stepsOn(u, d) { const v = u.steps && u.steps[d]; return v ? Number(v) : null; }
function stepsAvg(u, days) {
  const vals = days.map((d) => stepsOn(u, d)).filter((v) => v != null);
  return { avg: vals.length ? sum(vals) / vals.length : null, logged: vals.length, onTarget: vals.filter((v) => v >= stepGoal(u)).length, of: days.filter((d) => d <= today()).length };
}

/* ---------- body weight ---------- */
function weightTrend(u, days) {
  const all = weightsSorted(u);
  const from = days ? addDays(today(), -(days - 1)) : (all[0] ? all[0].date : today());
  const pts = all.filter((w) => w.date >= from);
  const smooth = pts.map((w) => { const win = all.filter((x) => x.date <= w.date && x.date > addDays(w.date, -7)); return { date: w.date, y: avg(win.map((x) => x.kg)), raw: w.kg }; });
  const first = smooth[0], last = smooth[smooth.length - 1];
  const span = first && last ? diffDays(last.date, first.date) : 0;
  return { pts: smooth, n: pts.length, change: first && last && pts.length > 1 ? last.y - first.y : null, weekly: span >= 14 ? (last.y - first.y) / span * 7 : null, last: last ? last.raw : null, lastDate: last ? last.date : null };
}

/* ---------- compliance (roster ranking): training, logging, on-target days, checklist — over the last 7 days ---------- */
function compliance(u, end) {
  const e = end || today(), days = rangeDays(addDays(e, -6), 7);
  const parts = [];
  const tr = trainSummary(u, days);
  if (tr.planned) parts.push((tr.done + tr.partial * 0.5) / tr.planned);
  const tg = targets(u);
  const logged = days.filter((d) => isLogged(u, d));
  parts.push(logged.length / 7);
  if (logged.length) parts.push(logged.filter((d) => kcalSt(dayTotals(u, d).kcal, tg.kcal) === 'on').length / logged.length);
  const hb = habitStats(u, days); if (hb.pct != null) parts.push(hb.pct);
  return parts.length ? avg(parts) : null;
}

/* =================== widgets =================== */
/* stacked kcal bar: protein / carbs / fat calories side by side, with a tick where the target sits */
function kcalBar(n, target, cls) {
  const tot = (n.p * 4 + n.c * 4 + n.f * 9) || 1, scale = Math.max(n.kcal, target) * 1.08 || 1;
  const w = (v) => (v / tot * Math.min(1, n.kcal / scale) * 100).toFixed(1);
  return `<div class="kbar ${cls || ''}"><i style="width:${w(n.p * 4)}%;background:${MACRO_COL.p}"></i><i style="width:${w(n.c * 4)}%;background:${MACRO_COL.c}"></i><i style="width:${w(n.f * 9)}%;background:${MACRO_COL.f}"></i><b style="left:${(target / scale * 100).toFixed(1)}%"></b></div>`;
}
/* Protein / Carbs / Fat / Fibre rows with coloured bars and "152/150 g" */
function macroRows(n, tg, opts) {
  const o = opts || {}, fib = o.fib != null ? o.fib : tg.fib;
  const goal = { p: tg.p, c: tg.c, f: tg.f, fib };
  return `<div class="mrows${o.compact ? ' compact' : ''}">${MACRO_KEYS.map((k) => { const v = n[k] || 0, g = goal[k] || 1; return `<div class="mrow"><span class="nm">${t(MACRO_NAME[k])}</span><span class="tr"><i style="width:${clamp(v / g * 100, 0, 100).toFixed(1)}%;background:${MACRO_COL[k]}"></i>${v > g * 1.02 ? '<em class="over"></em>' : ''}</span><span class="v num">${fmtNum(v)}<span class="faint">/${fmtNum(g)} ${t('g')}</span></span></div>`; }).join('')}</div>`;
}
function macroDots(n) {
  return `<div class="mdots num">${[['p', 'pShort'], ['c', 'cShort'], ['f', 'fShort'], ['fib', 'fibShort']].map((x) => `<span><i style="background:${MACRO_COL[x[0]]}"></i>${t(x[1])} ${fmtNum(n[x[0]] || 0)}</span>`).join('')}</div>`;
}
function pctRing(p, size, txt) {
  return `<div class="pring" style="width:${size}px;height:${size}px">${ring(p, size)}<b class="num">${txt != null ? txt : Math.round((p || 0) * 100) + '%'}</b></div>`;
}
function stChip(st) { return `<span class="stc st-${st}">${t('ds_' + st)}</span>`; }
function legendHtml() {
  return `<div class="glance-leg">${['done', 'partial', 'missed', 'started', 'planned'].map((s) => `<span><i style="background:${DAY_ST_COL[s]}"></i>${t('ds_' + s)}</span>`).join('')}<span><em class="ov"></em>${t('rv_over')}</span><span>${ring(0.66, 12)} ${t('rv_ckLeg')}</span></div>`;
}
/* the coach's week at a glance: one column per day — training tile, calories tile, checklist ring */
function weekGlance(u, start, n) {
  const tg = targets(u), td = today(), hs = habitsOf(u).length;
  const cols = rangeDays(start, n || 7).map((d) => {
    const tr = trainDay(u, d), nt = dayTotals(u, d), ks = kcalSt(nt.kcal, tg.kcal), hp = habitDay(u, d);
    const train = tr.st === 'rest' ? `<div class="gt rest">${t('restDay')}</div>`
      : `<div class="gt st-${tr.st}">${stChip(tr.st)}<b>${esc(tr.name || t('rv_extra'))}</b><span class="tiny muted num">${tr.setsTotal ? t('rv_sets', { a: tr.setsDone, b: tr.setsTotal }) : t('rv_setsN', { a: tr.setsDone })}</span><span class="gprog"><i style="width:${tr.setsTotal ? clamp(tr.setsDone / tr.setsTotal * 100, 0, 100) : (tr.setsDone ? 100 : 0)}%"></i></span></div>`;
    const food = nt.kcal ? `<div class="gk ${ks}"><div><b class="num">${fmtNum(nt.kcal)}</b> <span class="tiny muted">${t('kcal')}</span></div><div class="tiny ks-${ks}">${t('ks_' + ks)}</div>${kcalBar(nt, tg.kcal)}${macroDots(nt)}</div>`
      : `<div class="gk none"><span class="tiny faint">${d > td ? '' : t('rv_noLog')}</span></div>`;
    return `<div class="gcol${d === td ? ' now' : ''}"><div class="gh"><span>${tArr('wdShort')[weekday(d)]}</span><b class="num">${Number(d.slice(8))}</b></div>${train}${food}<div class="gc">${hs && d <= td ? ring(hp || 0, 18) : ''}</div></div>`;
  }).join('');
  return `<div class="glance-wrap"><div class="glance" style="grid-template-columns:repeat(${n || 7}, minmax(118px, 1fr))">${cols}</div></div>${legendHtml()}`;
}
/* tiny line for trends (values only) */
function spark(vals, w, h, cls) {
  const v = vals.filter((x) => x != null); if (v.length < 2) return '';
  const W = w || 120, H = h || 34, mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), rg = mx - mn || 1;
  const pts = vals.map((x, i) => (x == null ? null : [(i / (vals.length - 1)) * (W - 4) + 2, H - 3 - ((x - mn) / rg) * (H - 6)])).filter(Boolean);
  return `<svg class="spark ${cls || ''}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline points="${pts.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}"/><circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="2.6"/></svg>`;
}
/* weight chart: raw weigh-ins faint, 7-day trend bold */
function weightChart(tr) {
  const pts = tr.pts; if (pts.length < 2) return `<p class="small muted">${t('rv_fewWeights')}</p>`;
  const W = 340, H = 150, P = 26, xs = pts.map((p) => dParse(p.date)), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs) || x0 + 1;
  const ys = pts.map((p) => p.raw).concat(pts.map((p) => p.y)), mn = Math.min.apply(null, ys) - 0.3, mx = Math.max.apply(null, ys) + 0.3;
  const X = (d) => P + ((dParse(d) - x0) / ((x1 - x0) || 1)) * (W - P - 8), Y = (v) => 8 + (1 - (v - mn) / ((mx - mn) || 1)) * (H - 30);
  const line = (k) => pts.map((p) => X(p.date).toFixed(1) + ',' + Y(p[k]).toFixed(1)).join(' ');
  return `<svg class="wchart" viewBox="0 0 ${W} ${H}"><text x="2" y="${Y(mx - 0.3) + 4}" class="lbl">${fmtS(mx - 0.3, 1)}</text><text x="2" y="${Y(mn + 0.3) + 4}" class="lbl">${fmtS(mn + 0.3, 1)}</text>
    <polyline class="raw" points="${line('raw')}"/><polyline class="trend" points="${line('y')}"/><circle class="end" cx="${X(pts[pts.length - 1].date).toFixed(1)}" cy="${Y(pts[pts.length - 1].y).toFixed(1)}" r="3.5"/>
    <text x="${P}" y="${H - 4}" class="lbl">${esc(fmtDate(pts[0].date, { short: true }))}</text><text x="${W - 8}" y="${H - 4}" class="lbl" text-anchor="end">${esc(fmtDate(pts[pts.length - 1].date, { short: true }))}</text></svg>`;
}
/* one lift: step line of the top set per session against the prescribed rep band; ▲ green = load up, ▲ blue = reps up */
function liftChart(ss, presc) {
  if (!ss.length) return `<p class="small muted">${t('noProgress')}</p>`;
  const W = 340, H = 190, L = 34, R = 50, T = 34, B = 30;
  const kgs = ss.map((s) => s.kg), mn = Math.min.apply(null, kgs), mx = Math.max.apply(null, kgs), pad = Math.max(2.5, (mx - mn) * 0.15);
  const lo = mn - pad, hi = mx + pad;
  const X = (i) => L + (ss.length === 1 ? (W - L - R) / 2 : (i / (ss.length - 1)) * (W - L - R)), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  let path = '';
  ss.forEach((s, i) => { const x = X(i), y = Y(s.kg); path += i ? ` L${x.toFixed(1)},${Y(ss[i - 1].kg).toFixed(1)} L${x.toFixed(1)},${y.toFixed(1)}` : `M${x.toFixed(1)},${y.toFixed(1)}`; });
  const nodes = ss.map((s, i) => { const x = X(i), y = Y(s.kg); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" class="nd ${s.tag || ''}"/>${s.tag ? `<path d="M${x - 4},${y - 10} L${x + 4},${y - 10} L${x},${y - 16} Z" class="tri ${s.tag}"/>` : ''}<text x="${x.toFixed(1)}" y="${(y + 17).toFixed(1)}" class="lbl" text-anchor="middle">${s.reps}</text>`; }).join('');
  const last = ss[ss.length - 1];
  const ticks = [lo + pad, hi - pad].filter((v, i, a) => i === 0 || Math.abs(v - a[0]) > 0.01);
  const dates = [0, Math.floor((ss.length - 1) / 2), ss.length - 1].filter((v, i, a) => a.indexOf(v) === i);
  return `<svg class="lchart" viewBox="0 0 ${W} ${H}">
    ${presc ? `<line x1="${L}" y1="14" x2="${W - R}" y2="14" class="band"/><rect x="${(W - 96) / 2}" y="4" width="96" height="20" rx="10" class="bandp"/><text x="${W / 2}" y="18" text-anchor="middle" class="bandt">${esc(presc)}</text>` : ''}
    ${ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" class="grid"/><text x="2" y="${(Y(v) + 4).toFixed(1)}" class="lbl">${fmtS(v, 1)}</text>`).join('')}
    <path d="${path}" class="step"/>${nodes}
    <text x="${(X(ss.length - 1) + 10).toFixed(1)}" y="${(Y(last.kg) + 4).toFixed(1)}" class="lastv">${fmtS(last.kg, 1)} ${t('kg')}</text>
    ${dates.map((i) => `<text x="${X(i).toFixed(1)}" y="${H - 6}" class="lbl" text-anchor="middle">${esc(fmtDate(ss[i].date, { short: true }))}</text>`).join('')}</svg>
    <div class="lleg"><span><i class="tri load"></i>${t('rv_loadUp')}</span><span><i class="tri reps"></i>${t('rv_repsUp')}</span></div>`;
}
/* day-by-day bars against the goal line (calories, or one macro) */
function adherenceChart(per, key, goal) {
  const W = 340, H = 150, B = 24, T = 14, n = per.length, vals = per.map((x) => (key === 'kcal' ? x.n.kcal : x.n[key]) || 0);
  const mx = Math.max.apply(null, vals.concat([goal * 1.25, 1]));
  const bw = (W - 8) / n, Y = (v) => T + (1 - v / mx) * (H - T - B);
  const col = key === 'kcal' ? '#7fb693' : MACRO_COL[key];
  const lab = n <= 10 ? 1 : n <= 31 ? 7 : 15;
  const stack = (v, i) => { const m = per[i].n, mt = (m.p || 0) * 4 + (m.c || 0) * 4 + (m.f || 0) * 9 || 1, x = (4 + i * bw + bw * 0.18).toFixed(1), w = (bw * 0.64).toFixed(1); let y = H - B, out = ''; ['p', 'c', 'f'].forEach((k, j) => { const h = (H - B - Y(v)) * (k === 'f' ? m.f * 9 : m[k] * 4) / mt; y -= h; out += `<rect x="${x}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}" fill="${MACRO_COL[k]}"${j === 2 ? ` rx="${Math.min(3, bw * 0.25).toFixed(1)}"` : ''}/>`; }); return out; };
  return `<svg class="achart" viewBox="0 0 ${W} ${H}">${vals.map((v, i) => v && key === 'kcal' ? stack(v, i) : v ? `<rect x="${(4 + i * bw + bw * 0.18).toFixed(1)}" y="${Y(v).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${(H - B - Y(v)).toFixed(1)}" rx="${Math.min(4, bw * 0.3).toFixed(1)}" fill="${col}"${v > goal * 1.1 ? ' class="ov"' : ''}/>` : `<rect x="${(4 + i * bw + bw * 0.3).toFixed(1)}" y="${H - B - 2}" width="${(bw * 0.4).toFixed(1)}" height="2" fill="var(--line-2)"/>`).join('')}
    <line x1="4" x2="${W - 4}" y1="${Y(goal).toFixed(1)}" y2="${Y(goal).toFixed(1)}" class="goal"/><text x="${W - 4}" y="${(Y(goal) - 4).toFixed(1)}" text-anchor="end" class="lbl">${t('in_goal')} ${fmtNum(goal)}${key === 'kcal' ? ' ' + t('kcal') : ' ' + t('g')}</text>
    ${per.map((x, i) => (i % lab === 0 || i === n - 1) ? `<text x="${(4 + i * bw + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" class="lbl">${n <= 10 ? tArr('wdShort')[weekday(x.d)] : Number(x.d.slice(8))}</text>` : '').join('')}</svg>`;
}
/* vitamins & minerals, lowest first, as a share of the daily reference value */
function microList(u, av, opts) {
  const o = opts || {}, needs = microNeeds(u);
  const rows = MICROS.map((k) => ({ k, pc: av.mHas[k] ? (av.m[k] || 0) / needs[k] : null })).sort((a, b) => (a.pc == null ? 9 : a.pc) - (b.pc == null ? 9 : b.pc));
  const known = rows.filter((r) => r.pc != null), on = known.filter((r) => r.pc >= 0.9).length, low = known.filter((r) => r.pc < 0.5).length;
  return `<div class="label">${t('in_micros')}</div><div class="small" style="margin:4px 0 10px">${t('in_microSum', { a: on, b: MICROS.length, n: av.logged, c: low })}</div>
    ${rows.map((r) => { const col = r.pc == null ? 'var(--line-2)' : r.pc < 0.5 ? MACRO_COL.c : r.pc < 0.9 ? MACRO_COL.f : MACRO_COL.p; return `<div class="mic${r.pc != null && r.pc < 0.5 ? ' low' : ''}"><span>${t('mi_' + r.k)}</span><span class="tr"><i style="width:${r.pc == null ? 0 : clamp(r.pc * 100, 0, 100).toFixed(0)}%;background:${col}"></i></span><b class="num">${r.pc == null ? '<span class="faint">' + t('in_noData') + '</span>' : Math.round(r.pc * 100) + '%'}</b>${o.coach && r.pc != null && r.pc < 0.5 ? `<button class="link tiny" data-act="hbSuggest" data-k="${r.k}">${t('hb_addSupp')}</button>` : ''}</div>`; }).join('')}
    <p class="tiny muted" style="margin:10px 0 0">${t('in_microNote')}</p>`;
}
/* the insights block (food screen for the student, nutrition tab for the coach): 7/30/90-day averages over logged days only */
function insightsHtml(u, st, opts) {
  const o = opts || {}, days = st.days || 7, key = st.key || 'kcal', tg = targets(u);
  const av = nutAvg(u, today(), days);
  const diff = av.kcal != null ? (av.kcal - tg.kcal) / tg.kcal : null;
  const goal = key === 'kcal' ? tg.kcal : key === 'fib' ? fibTarget(u) : tg[key];
  const seg2 = (act, cur, list) => `<div class="seg sm">${list.map((x) => `<button class="${cur === x[0] ? 'on' : ''}" data-act="${act}" data-v="${x[0]}">${x[1]}</button>`).join('')}</div>`;
  return `<div class="card ins">
    <div class="row between" style="gap:8px;flex-wrap:wrap"><div class="label">${t('in_avgN', { n: days })} <span class="pill tiny-pill">${t('in_loggedOnly')}</span></div>${seg2(o.act || 'insDays', days, [[7, '7' + t('in_d')], [30, '30' + t('in_d')], [90, '90' + t('in_d')]])}</div>
    <div class="ins-big"><b class="num serif">${av.kcal != null ? fmtNum(av.kcal) : '—'}</b> <span class="muted">${t('kcal')}</span>${diff != null ? `<span class="pill ${Math.abs(diff) <= 0.1 ? 'good' : 'warn'}">${diff > 0 ? '+' : '−'}${Math.round(Math.abs(diff) * 100)}% ${t('in_vsTarget')}</span>` : ''}</div>
    <div class="ins-grid">
      <div><div class="tiny muted">${t('in_daysLogged')}</div><b class="num">${av.logged}/${days}</b></div>
      <div><div class="tiny muted">${t('in_avgProt')}</div><b class="num" style="color:${MACRO_COL.p}">${av.p != null ? fmtNum(av.p) + t('g') : '—'}</b> <span class="tiny muted">${av.p != null ? Math.round(av.p / tg.p * 100) + '% / ' + fmtNum(tg.p) + t('g') : ''}</span></div>
      <div><div class="tiny muted">${t('in_streak')}</div><b class="num">${logStreak(u, today())}</b> <span class="tiny muted">${plural(logStreak(u, today()), 'dayPl')}</span></div>
      <div><div class="tiny muted">${t('in_silent')}</div><b class="num ${av.silent ? 'warn-t' : ''}">${av.silent}</b></div>
    </div>
    <p class="tiny muted" style="margin:8px 0 0">${t('in_rule')}</p>
    <div class="sep"></div>
    <div class="row between" style="gap:8px;flex-wrap:wrap"><h3 class="serif">${t('in_adherence')}</h3></div>
    <div class="chips" style="margin:8px 0 6px">${[['kcal', t('calories')], ['p', t('protein')], ['c', t('carbs')], ['f', t('fat')], ['fib', t('fiber')]].map((x) => `<button class="chip${key === x[0] ? ' on' : ''}" data-act="${o.keyAct || 'insKey'}" data-v="${x[0]}">${x[0] !== 'kcal' ? `<i class="dot" style="background:${MACRO_COL[x[0]]}"></i>` : ''}${x[1]}</button>`).join('')}</div>
    ${adherenceChart(av.per, key, goal)}
    <div class="sep"></div>
    ${av.logged ? macroRows({ p: av.p, c: av.c, f: av.f, fib: av.fib }, tg, { fib: fibTarget(u) }) : ''}
    <div class="sep"></div>
    ${microList(u, av, { coach: o.coach })}
  </div>`;
}
