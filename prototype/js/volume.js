/* br0coach — weekly set volume per muscle group, training experience, weighted-set progress, exercise swaps.

   EXPERIENCE (profile.exp, the coach can override in volCfg.exp): 0 = under 1 year, 1 = 1–3 years, 3+ = 2.

   WEEKLY SETS per muscle group. Research: more weekly sets → more growth with diminishing returns (Schoenfeld 2017;
   Pelland et al. 2025 meta-regression), 12–20 a common target for trained lifters (Baz-Valle 2022), and within ONE
   session the benefit flattens (Remmert et al. 2025, preprint: ~11 fractional sets). Frequency: twice a week beat once
   a week (Schoenfeld 2016); with equal volume the gap mostly disappears (Schoenfeld 2019, Pelland 2025) — so the weekly
   sets are split over at least 2 sessions to keep every set in the productive part of the session curve.
   Each group has its own weekly target for the 3+ year level (VOL_T): 6 for muscles that pressing / pulling already
   train hard (front delts, upper traps), 10 for the big upper-body groups and the small fast-recovering muscles with
   little indirect work (chest, back, side delts, calves), 8 for the rest. Range at 3+ y = target ± 2; the coach's
   rule — beginners cannot take a set close to failure yet, so they get more sets — scales it: 1–3 y ×1.3 ± 3,
   0–1 y ×1.5 ± 3 (chest: 12–18 / 10–16 / 8–12). Above max×1.5 = not needed.
   Sets are counted fractionally. A helper muscle works in the set but is not what fails, so it does not get a full
   set: Pelland et al. found counting indirect sets as 0.5 fits growth best; we keep 0.5 as the ceiling for helpers.
     target group of the move (highest %) and a co-target (≥ 80 % and within 5 of it, e.g. glutes in a Bulgarian)  1
     strong helper 70–84 % (glutes in a squat, biceps in a chin-up, triceps in dips)                               0.5
     helper 45–69 % (triceps / front delts in a bench press, biceps in a pulldown)                                 0.3
     under 45 % (stabilisers)                                                                                      0

   SETS PER EXERCISE when an exercise is added (recSets): by level, the move's recovery cost and the week's plan.
   Recovery classes stay internal (not shown): "slow" = heavy multi-joint lifts with axial load or big eccentric
   damage (squat/deadlift/RDL families, lunges, barbell rows, Nordics) — performance after squats can stay down
   48–72 h+ (Belcher 2019) and going to failure adds 24–48 h (Morán-Navarro 2017); "fast" = single-muscle isolation
   of small muscles or on machines/cables (low systemic fatigue, quick recovery); "mid" = the rest.
     base sets   0–1 y: 3 / 3 / 3   1–3 y: 3 / 3 / 3   3+ y: 2 / 2 / 2 (slow / mid / fast)
     a slow lift drops to 2 when the week already has 2+ slow lifts for that muscle
     then it is fitted to the plan: no more than the per-session share (weekly max / 2) minus what the day already
     has, nor more than the weekly max allows; at 3+ y a fast isolation may get a 3rd set while the week is short.
   SET WEIGHTS for progress (SET_R): the first hard set of an exercise gives most of the stimulus, later sets less
   (Krieger 2010: 1 set ≈ 70 % of the growth of 2–3 sets; diminishing returns per set and per session). How much
   less depends on how hard the first set can be taken: set k (0-based) weighs r^k with r = 0.70 / 0.45 / 0.30.
   So one set out of two is 59 % / 69 % / 77 % of the session's stimulus (beginner / 1–3 y / 3+ y): an experienced
   lifter who drops the 2nd set loses ~23 %, not 50 %. */
ICONS.info = ICONS.info || '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.4"/>';
ICONS.chevUp = '<path d="m5.5 14.5 6.5-6.5 6.5 6.5"/>';
ICONS.chevDown = '<path d="m5.5 9.5 6.5 6.5 6.5-6.5"/>';
ICONS.swap = '<path d="M4 8h13.5M14 4.5 17.5 8 14 11.5M20 16H6.5M10 12.5 6.5 16l3.5 3.5"/>';
const VOL_T = { chest: 10, back: 10, traps: 6, delt_front: 6, delt_side: 10, delt_rear: 8, biceps: 8, triceps: 8, quads: 8, hamstrings: 8, glutes: 8, calves: 10, abs: 8 };
const VOL_K = [[1.5, 3], [1.3, 3], [1, 2]]; // per level: × target, ± spread
function volDef(g, lvl) { const k = VOL_K[lvl], c = Math.round((VOL_T[g] || 8) * k[0]), min = Math.max(2, c - k[1]), max = c + k[1]; return { min, max, hi: Math.round(max * 1.5) }; }
const MIN_FREQ = 2, HIT = 1; // ≥ 2 sessions a week; a session "hits" a group with ≥ 1 fractional set
const SET_R = [0.7, 0.45, 0.3];
const SESSION_CAP = 11; // fractional sets per muscle group in one session
const EXP_K = ['exp0', 'exp1', 'exp2'];

function expRaw(u) {
  if (!u) return null;
  if (u.volCfg && u.volCfg.exp != null) return u.volCfg.exp;
  return u.profile && u.profile.exp != null ? u.profile.exp : null;
}
function expOf(u) { const e = expRaw(u); return e == null ? 1 : e; }
/* recommended weekly range of one group for this user (coach override per group in volCfg.g) */
function volRange(u, g) {
  const d = volDef(g, expOf(u)), c = u && u.volCfg && u.volCfg.g && u.volCfg.g[g];
  if (c && c.min > 0 && c.max >= c.min) { d.min = c.min; d.max = c.max; d.hi = Math.max(c.max + 3, Math.round(c.max * 1.5)); d.custom = true; }
  return d;
}
const perSess = (R) => ({ a: r1(R.min / MIN_FREQ), b: r1(R.max / MIN_FREQ) });
const sessHi = (R) => Math.min(SESSION_CAP, Math.ceil(R.max / MIN_FREQ) + 2);

/* ---------- set credit per muscle group ---------- */
const CREDIT_CACHE = {}, ACTS_CACHE = {};
/* the move's groups by their share, highest first */
function grpActs(exId) {
  if (ACTS_CACHE[exId]) return ACTS_CACHE[exId];
  const a = MUSCLE_ACT[exId] || {}, e = ex(exId);
  const ps = e && e.cat !== 'cardio' ? VOL_GROUPS.map((g) => ({ g: g.id, p: Math.max(0, ...g.m.map((k) => a[k] || 0)) })).filter((x) => x.p).sort((x, y) => y.p - x.p) : [];
  return (ACTS_CACHE[exId] = ps);
}
function grpCredit(exId) {
  if (CREDIT_CACHE[exId]) return CREDIT_CACHE[exId];
  const ps = grpActs(exId), o = {}, top = ps.length ? ps[0].p : 0;
  ps.forEach((x, i) => { const c = i === 0 || (x.p >= 80 && x.p >= top - 5) ? 1 : x.p >= 70 ? 0.5 : x.p >= 45 ? 0.3 : 0; if (c) o[x.g] = c; });
  return (CREDIT_CACHE[exId] = o);
}

/* ---------- sets for a newly added exercise ---------- */
const SLOW_EX = new Set(['squat', 'front_squat', 'smith_squat', 'hack_squat', 'pendulum_squat', 'belt_squat', 'kb_front_squat', 'deadlift', 'sumo_dl', 'trap_bar_dl', 'rack_pull',
  'rdl', 'db_rdl', 'smith_rdl', 'sl_rdl', 'good_morning', 'bb_lunge', 'db_lunge', 'bb_walking_lunge', 'bw_walking_lunge', 'bulgarian', 'step_up', 'power_clean', 'kb_swing',
  'sled_push', 'nordic', 'glute_ham_raise', 'reverse_nordic', 'sissy_squat', 'row', 'pendlay_row', 'tbar_row', 'meadows_row']);
const FAST_G = new Set(['delt_side', 'delt_rear', 'delt_front', 'biceps', 'triceps', 'calves', 'abs', 'traps']);
const REC_BASE = [{ slow: 3, mid: 3, fast: 3 }, { slow: 3, mid: 3, fast: 3 }, { slow: 2, mid: 2, fast: 2 }];
function recClass(exId) {
  const e = ex(exId); if (!e || e.cat === 'cardio' || e.cat === 'time') return null;
  if (SLOW_EX.has(exId)) return 'slow';
  const ps = grpActs(exId); if (!ps.length) return 'mid';
  return ps.filter((x) => x.p >= 70).length <= 1 && (FAST_G.has(ps[0].g) || e.eq === 'machine' || e.eq === 'cable') ? 'fast' : 'mid';
}
/* u: whose level (null = template, 1–3 y), p: the program, di: the day index in p (may not exist yet) */
function recSets(u, p, di, exId) {
  const cls = recClass(exId), ps = grpActs(exId); if (!cls || !ps.length) return null;
  const lvl = expOf(u), g = ps[0].g, w = progWeekVol(p || EMPTY_PROG), day = p && p.days[di];
  const k = Math.max(1, (w.days[di] && w.days[di].k) || 0), W = w.plan[g] || 0, D = (day ? dayVol(day)[g] : 0) || 0;
  let n = REC_BASE[lvl][cls];
  if (cls === 'slow') {
    let heavy = 0;
    ((p && p.days) || []).forEach((d, i) => { const kk = w.scheduled ? (w.days[i] && w.days[i].k) || 0 : 1; d.items.forEach((it) => { if (recClass(it.exId) === 'slow' && (grpActs(it.exId)[0] || {}).g === g) heavy += kk; }); });
    if (heavy >= 2) n = 2;
  }
  const R = volRange(u, g), sp = perSess(R);
  n = Math.max(1, Math.min(n, Math.floor(sp.b - D), Math.floor((R.max - W) / k)));
  if (lvl === 2 && cls === 'fast' && n === 2 && W + 2 * k < R.min && W + 3 * k <= R.max && D + 3 <= sp.b) n = 3;
  return { n, g, w: r1(W), w2: r1(W + n * k), R };
}
function recToast(e, rc) { if (rc) toast(t('rec_toast', { ex: exName(e), n: rc.n, g: vgName(rc.g), a: fmtS(rc.w), b: fmtS(rc.w2), lo: rc.R.min, hi: rc.R.max })); }
function addSets(acc, exId, n) { const c = grpCredit(exId); for (const g in c) acc[g] = (acc[g] || 0) + c[g] * n; return acc; }
function dayVol(day) { const o = {}; ((day && day.items) || []).forEach((it) => addSets(o, it.exId, Number(it.sets) || 0)); return o; }
const r1 = (x) => Math.round(x * 2) / 2;

/* ---------- one week: planned (calendar with the student's moves) and done (logged sets) ---------- */
function weekVol(u, ws) {
  const plan = {}, done = {}, days = [], td = today();
  for (let i = 0; i < 7; i++) {
    const d = addDays(ws, i), tp = todaysPlan(u, d);
    if (tp) { const v = dayVol(tp.day); for (const g in v) plan[g] = (plan[g] || 0) + v[g]; days.push({ d, name: dayTitle(tp.day, tp.idx), v }); }
  }
  (u.workouts || []).forEach((w) => { if (w.date >= ws && w.date <= addDays(ws, 6) && w.date <= td) addSets(done, w.exId, (w.sets || []).length); });
  return { plan, done, days, hits: hitsOf(days) };
}
/* a program's normal week from its schedule (editors): each day counted once per weekday it is on */
function progWeekVol(p) {
  const plan = {}, days = [];
  const times = (p.days || []).map((_, i) => (p.schedule || []).filter((x) => x === i).length);
  const anyS = times.some(Boolean);
  (p.days || []).forEach((d, i) => { const v = dayVol(d), k = anyS ? times[i] || 0 : 1; for (const g in v) plan[g] = (plan[g] || 0) + v[g] * k; days.push({ name: dayTitle(d, i), v, k }); });
  return { plan, days, scheduled: anyS, hits: hitsOf(days) };
}
function hitsOf(days) { const h = {}; days.forEach((d) => { const k = d.k == null ? 1 : d.k; for (const g in d.v) if (d.v[g] >= HIT) h[g] = (h[g] || 0) + k; }); return h; }
function volStatus(n, R) { return !n ? 'none' : n < R.min ? 'low' : n <= R.max ? 'ok' : n <= R.hi ? 'over' : 'much'; }
const vgName = (g) => { const x = VOL_GROUPS.find((y) => y.id === g); return x ? x.n[lang()] || x.n.az : g; };

/* rows for the volume card / editor summary */
function volRows(u, w, withDone) {
  const plan = w.plan, done = withDone ? w.done : null, lvl = expOf(u);
  const adm = !!(S.session && S.session.admin), head = adm ? `<div class="vo-rng tiny muted">${t('vo_rangeLine', { lvl: t(EXP_K[lvl]), f: MIN_FREQ })}</div>` : '';
  const rows = VOL_GROUPS.filter((g) => plan[g.id] || (done && done[g.id])).map((g) => {
    const R = volRange(u, g.id), pl = r1(plan[g.id] || 0), dn = done ? r1(done[g.id] || 0) : null, st = volStatus(pl, R), top = Math.max(R.hi + 2, pl, dn || 0);
    const W = (x) => Math.min(100, x / top * 100).toFixed(1), fq = w.hits[g.id] || 0;
    const left = dn != null ? Math.max(0, r1(pl - dn)) : null;
    const prog = dn == null ? '' : left > 0 ? `<span class="vo-left">${t('vo_left', { n: fmtS(left) })}</span>` : pl ? `<span class="vo-done">${ic('check', 'sm')} ${t('vo_doneW')}</span>` : '';
    const chip = pl ? `<span class="vo-fq ${fq >= MIN_FREQ ? 'ok' : 'lo'}" title="${esc(t('vo_fqT'))}">${fq}×</span>` : '';
    return `<div class="vo-row ${st}"><div class="row between vo-l1"><span class="row" style="gap:6px"><b>${esc(vgName(g.id))}</b>${chip}</span><span class="num">${dn != null ? `<b>${fmtS(dn)}</b> / ` : ''}${fmtS(pl)} ${t('vo_sets')}</span></div>
      <div class="vo-bar"><span class="vo-ok" style="left:${W(R.min)}%;width:${(W(R.max) - W(R.min)).toFixed(1)}%"></span><i class="pl" style="width:${W(pl)}%"></i>${dn != null ? `<i class="dn" style="width:${W(Math.min(dn, pl || dn))}%"></i>` : ''}</div>
      <div class="row between vo-l2"><span class="vo-st">${adm ? t('vo_st_' + st, { min: R.min, max: R.max }) + (R.custom ? ' · ' + t('vo_custom') : '') : t('vo_s_' + st) + ' · ' + R.min + '–' + R.max}</span>${prog}</div></div>`;
  }).join('');
  const missing = VOL_GROUPS.filter((g) => !plan[g.id] && !(done && done[g.id]));
  const miss = missing.length && rows ? `<div class="vo-missN">${ic('info', 'sm')}<div class="grow"><b>${t('vo_missT')}</b><div class="dm-chips">${missing.map((g) => `<button class="dm-c tap" data-act="voAdd" data-g="${g.id}">${esc(vgName(g.id))} ${ic('plus', 'sm')}</button>`).join('')}</div><div class="tiny" style="margin-top:6px">${t('vo_missS')}</div></div></div>` : '';
  return head + (rows || `<p class="small muted">${t('vo_empty')}</p>`) + miss;
}
/* frequency + per-session advice: every group ≥ 2 sessions a week, each session about half the weekly range */
function volWarn(u, w) {
  const out = [];
  VOL_GROUPS.forEach((g) => {
    const pl = w.plan[g.id] || 0, R = volRange(u, g.id), ps = perSess(R);
    if (pl >= HIT * 1.5 && (w.hits[g.id] || 0) < MIN_FREQ) out.push(t('vo_fqWarn', { g: vgName(g.id), n: w.hits[g.id] || 0, a: fmtS(ps.a), b: fmtS(ps.b) }));
  });
  w.days.filter((d) => d.k == null || d.k).forEach((d) => { for (const g in d.v) { const R = volRange(u, g), cap = sessHi(R); if (d.v[g] > cap) { const ps = perSess(R); out.push(t('vo_sessWarn', { day: d.name, g: vgName(g), n: fmtS(r1(d.v[g])), a: fmtS(ps.a), b: fmtS(ps.b) })); } } });
  return out.length ? `<div class="vo-warn">${ic('info', 'sm')}<div>${out.map(esc).join('<br>')}</div></div>` : '';
}
/* workout tab: this week, planned vs done */
function volCard(u, ws) {
  const w = weekVol(u, ws);
  if (!Object.keys(w.plan).length && !Object.keys(w.done).length) return '';
  const open = UI.volOpen !== false;
  return `<div class="card vo-card"><div class="row between vo-h tap" data-act="volToggle"><div><div class="label">${t('vo_label')}</div><h3 class="serif" style="margin-top:2px">${t('vo_title')}</h3></div><div class="row" style="gap:6px">${ic(open ? 'chevUp' : 'chevDown', 'sm')}</div></div>
    ${open ? volRows(u, w, true) : ''}</div>`;
}
/* missing muscle → the atlas on that muscle: its exercises, each with "add to program" */
A.voAdd = (el) => { const g = VOL_GROUPS.find((x) => x.id === el.dataset.g); if (!g) return; const m = g.m[0]; UI.at = Object.assign(UI.at || {}, { sel: m, grp: null, part: null, all: false, focusReq: m }); go('#/atlas'); };
A.volToggle = () => { UI.volOpen = UI.volOpen === false; render(); };
/* editors: the program's normal week */
function volSummary(p, u) {
  const w = progWeekVol(p);
  if (!Object.keys(w.plan).length) return '';
  return `<div class="card vo-card"><div class="row between"><div><div class="label">${t('vo_label')}</div><h3 class="serif" style="margin-top:2px">${t('vo_titleProg')}</h3></div>${S.session && S.session.admin ? `<button class="icon-btn sm" data-act="volInfo" aria-label="${esc(t('vo_how'))}">${ic('info', 'sm')}</button>` : ''}</div>
    ${w.scheduled ? '' : `<p class="tiny muted">${t('vo_noSched')}</p>`}${volRows(u, w, false)}${S.session && S.session.admin ? volWarn(u, w) : ''}</div>`;
}
A.volInfo = () => {
  const u = curUser() || me(), e = expOf(u);
  const tier = (n) => VOL_GROUPS.filter((g) => VOL_T[g.id] === n).map((g) => vgName(g.id)).join(', ');
  openSheet(`<h2 class="serif">${t('vo_how')}</h2>
    <p class="small">${t('vo_how1')}</p>
    <table class="vo-tab"><thead><tr><th>${t('vo_grp')}</th>${[0, 1, 2].map((i) => `<th class="${i === e ? 'on' : ''}">${t(EXP_K[i])}</th>`).join('')}<th>${t('vo_perSess')}</th></tr></thead><tbody>
      ${VOL_GROUPS.map((g) => { const R = volRange(u, g.id), ps = perSess(R); return `<tr><td>${esc(vgName(g.id))}</td>${[0, 1, 2].map((i) => { const d = i === e ? R : volDef(g.id, i); return `<td class="num${i === e ? ' on' : ''}">${d.min}–${d.max}</td>`; }).join('')}<td class="num">${fmtS(ps.a)}–${fmtS(ps.b)}</td></tr>`; }).join('')}
    </tbody></table>
    <p class="small">${t('vo_tiers', { a: tier(6), b: tier(8), c: tier(10) })}</p>
    <p class="small">${t('vo_how2')}</p><p class="small">${t('vo_fqHow', { f: MIN_FREQ, cap: SESSION_CAP })}</p><p class="small">${t('vo_recHow')}</p><p class="small">${t('vo_how4')}</p>
    <p class="tiny muted">${t('vo_src')}</p>`, { wide: true });
};

/* ---------- training experience: asked once ---------- */
function expAsk(u) {
  if (expRaw(u) != null) return '';
  return `<div class="card exp-ask"><div class="label">${t('exp_label')}</div><h3 class="serif" style="margin:2px 0 4px">${t('exp_q')}</h3><p class="tiny muted" style="margin:0 0 10px">${t('exp_why')}</p>
    <div class="exp-opts">${[0, 1, 2].map((i) => `<button class="btn sm ghost" data-act="expSet" data-v="${i}">${t(EXP_K[i])}</button>`).join('')}</div></div>`;
}
function expSeg(cur, act) { return `<div class="exp-opts">${[0, 1, 2].map((i) => `<button class="chip${cur === i ? ' on' : ''}" data-act="${act}" data-v="${i}">${t(EXP_K[i])}</button>`).join('')}</div>`; }
A.expSet = (el) => { const u = me(); u.profile.exp = Number(el.dataset.v); save(); toast(t('exp_saved', { r: volRange(u, 'chest').min + '–' + volRange(u, 'chest').max })); render(); };

/* ---------- progress with weighted sets ---------- */
function setsOf(w) { return (w.sets || []).filter((s) => Number(s.reps) > 0); }
function stimVol(w, lvl) {
  const r = SET_R[lvl == null ? 1 : lvl], ss = setsOf(w), byKg = ss.some((s) => Number(s.kg) > 0);
  return ss.reduce((a, s, k) => a + Math.pow(r, k) * (byKg ? (Number(s.kg) || 0) * Number(s.reps) : Number(s.reps)), 0);
}
function topSet(w) { return setsOf(w).reduce((b, s) => (!b || Number(s.kg) > Number(b.kg) || (Number(s.kg) === Number(b.kg) && Number(s.reps) > Number(b.reps)) ? s : b), null); }
function bestE1(w) { const v = setsOf(w).filter((s) => Number(s.kg) > 0 && Number(s.reps) <= 15).map((s) => epley(Number(s.kg), Number(s.reps))); return v.length ? Math.max(...v) : 0; }
/* compare with the previous session: weighted volume first, then what else went up (load, e1RM, reps) */
function progDelta(w, prev, lvl) {
  if (!prev || !setsOf(w).length || !setsOf(prev).length) return null;
  const a = stimVol(w, lvl), b = stimVol(prev, lvl); if (!b) return null;
  const ta = topSet(w), tb = topSet(prev), e1a = bestE1(w), e1b = bestE1(prev);
  return { pc: Math.round((a - b) / b * 100), kgD: ta && tb ? Number(ta.kg) - Number(tb.kg) : 0, e1Pc: e1a && e1b ? Math.round((e1a - e1b) / e1b * 100) : 0,
    repD: ta && tb && Number(ta.kg) === Number(tb.kg) ? Number(ta.reps) - Number(tb.reps) : 0, setD: setsOf(w).length - setsOf(prev).length };
}
/* session vs last session as a bar: weighted volume (each next set counts less — SET_R by experience),
   the tick = last time; the fill passes it when this session did more. Live in the log screen, done rows in the day list. */
function pdBar(w, prev, live) {
  const u = curUser() || me(), lvl = expOf(u), b = prev ? stimVol(prev, lvl) : 0; if (!b) return '';
  const a = stimVol(w, lvl), r = a / b, pc = Math.round((r - 1) * 100), M = 1.5, fill = Math.min(r, M) / M * 100;
  const st = !a ? '' : pc >= 0 ? 'up' : 'dn';
  return `<div class="pd ${st}"><div class="row between pd-h"><span>${t('pd_label')}</span><b class="num">${!a ? '—' : (pc > 0 ? '+' : pc < 0 ? '−' : '') + Math.abs(pc) + '%'}</b></div>
    <div class="pd-bar"><i style="width:${fill.toFixed(1)}%"></i><s style="left:${(100 / M).toFixed(1)}%"></s></div>${(() => { const va = logVolume(w), vb = logVolume(prev); return va && vb && !live ? `<div class="tiny muted pd-s num">${t('pd_vol', { a: fmtNum(vb), b: fmtNum(va), d: (va >= vb ? '+' : '−') + fmtNum(Math.abs(va - vb)) })}</div>` : ''; })()}${live ? `<div class="tiny muted pd-s">${t(a >= b ? 'pd_beat' : 'pd_need', { p: Math.max(0, Math.round((1 - r) * 100)) })}</div>` : ''}</div>`;
}
function deltaPill(w, prev) {
  const u = curUser() || me(), d = progDelta(w, prev, expOf(u)); if (!d) return '';
  const plus = d.kgD > 0 ? t('pr_kg', { kg: fmtS(d.kgD, 2) }) : d.e1Pc > 0 ? t('pr_e1', { p: d.e1Pc }) : d.repD > 0 ? t('pr_reps', { n: d.repD }) : '';
  if (d.pc === 0) return `<span class="pill">${t('sameAsLast')}</span>${plus ? ` <span class="pill good">${ic('arrowUp', 'sm')}${esc(plus)}</span>` : ''}`;
  if (d.pc > 0) return `<span class="pill good">${ic('arrowUp', 'sm')}${d.pc}% ${t('vsLast')}</span>${d.kgD > 0 ? ` <span class="pill good">${esc(plus)}</span>` : ''}`;
  return `<span class="pill bad">${ic('arrowDown', 'sm')}${Math.abs(d.pc)}% ${t('vsLast')}</span>${plus ? ` <span class="pill good pr-but">${t('pr_but')} ${esc(plus)}</span>` : ''}${d.setD < 0 && !plus ? ` <span class="tiny muted">${t('pr_fewerSets', { n: -d.setD })}</span>` : ''}`;
}

/* ---------- swap an exercise: same muscles first ---------- */
function actVec(exId) { return MUSCLE_ACT[exId] || {}; }
function exSim(a, b) {
  const A_ = actVec(a), B = actVec(b); let dot = 0, na = 0, nb = 0;
  for (const k in A_) { na += A_[k] * A_[k]; if (B[k]) dot += A_[k] * B[k]; }
  for (const k in B) nb += B[k] * B[k];
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}
function sameVolume(a, b) { const x = grpCredit(a), y = grpCredit(b), ks = new Set(Object.keys(x).concat(Object.keys(y))); return [...ks].every((k) => Math.abs((x[k] || 0) - (y[k] || 0)) <= 0.15); }
function similarEx(exId, n) {
  const e = ex(exId); if (!e) return [];
  return EXERCISES.filter((x) => x.id !== exId && x.cat !== 'cardio' && (e.cat === 'cardio') === (x.cat === 'cardio'))
    .map((x) => ({ e: x, s: exSim(exId, x.id) })).filter((x) => x.s > 0.55).sort((a, b) => b.s - a.s).slice(0, n || 10);
}
function swapRecoHtml(exId, act, extra) {
  const list = similarEx(exId, 10); if (!list.length) return '';
  return `<div class="label" style="margin:2px 0 6px">${t('sw_reco', { ex: exName(ex(exId)) })}</div><div class="sw-list">${list.map((x) => `<div class="list-item tap" data-act="${act}" data-id="${x.e.id}"${extra || ''}>${exImg(x.e)}<div class="grow" style="min-width:0"><div style="font-weight:650">${esc(exName(x.e))}</div><div class="tiny muted">${t('eq_' + (x.e.eq || 'none'))}${sameVolume(exId, x.e.id) ? ' · <span class="good-t">' + t('sw_sameVol') + '</span>' : ''}</div></div><span class="sw-m num">${Math.round(x.s * 100)}%</span></div>`).join('')}</div>
    <div class="label" style="margin:14px 0 6px">${t('sw_all')}</div>`;
}
/* swap from the day view / log screen: own days are edited, the coach's days keep the coach's program and store the
   student's swap in u.daySwaps = { dayIdx: { itemIdx: exId } } (applied in prog()) */
A.daySwap = (el) => {
  const u = me(), di = Number(el.dataset.d), j = Number(el.dataset.j), p = prog(u), it = p.days[di] && p.days[di].items[j]; if (!it) return;
  UI.sw = { d: di, j, from: it.exId, q: '' };
  openSheet(`<h2 style="margin-bottom:4px">${t('sw_title')}</h2><p class="small muted" style="margin:0 0 12px">${t('sw_sub', { ex: exName(ex(it.exId)) })}</p>
    <div class="input-wrap" style="margin-bottom:10px"><input class="input" data-in="swQ" placeholder="${esc(t('searchEx'))}" autocomplete="off"><span class="suffix-btn">${ic('search')}</span></div>
    <div id="sw-list">${swListHtml()}</div>`, { wide: true });
};
function swListHtml() {
  const S_ = UI.sw, q = (S_.q || '').trim();
  if (!q) return swapRecoHtml(S_.from, 'daySwapTo') + `<p class="tiny muted">${t('sw_typeHint')}</p>`;
  const list = searchEx(q).filter((e) => e.id !== S_.from);
  return list.length ? list.slice(0, 40).map((e) => `<div class="list-item tap" data-act="daySwapTo" data-id="${e.id}">${exImg(e)}<div class="grow"><div style="font-weight:650">${esc(exName(e))}</div><div class="tiny muted">${t('eq_' + (e.eq || 'none'))}</div></div>${ic('chev', 'sm')}</div>`).join('') : `<div class="empty small">${t('nothingFound')}</div>`;
}
IN.swQ = (el) => { UI.sw.q = el.value; const l = $('#sw-list'); if (l) l.innerHTML = swListHtml(); };
A.daySwapTo = (el) => {
  const u = me(), S_ = UI.sw, e = ex(el.dataset.id); if (!S_ || !e) return;
  const p = prog(u), it = p.days[S_.d] && p.days[S_.d].items[S_.j]; if (!it) return;
  const cl = isStudent(u) ? (u.program || EMPTY_PROG).days.length : 0;
  if (isStudent(u) && S_.d < cl) {
    if (it.addK != null) { const a = u.dayAdds[S_.d].items[it.addK]; Object.assign(a, swapItem(a, e)); }
    else { u.daySwaps = u.daySwaps || {}; const m = u.daySwaps[S_.d] || (u.daySwaps[S_.d] = {}); const orig = u.program.days[S_.d].items[S_.j]; if (orig && orig.exId === e.id) delete m[S_.j]; else m[S_.j] = e.id; if (!Object.keys(m).length) delete u.daySwaps[S_.d]; }
  } else { const own = ownProg(u).days[S_.d - cl]; if (own && own.items[S_.j]) Object.assign(own.items[S_.j], swapItem(own.items[S_.j], e)); }
  save(); closeSheet(); toast(t('sw_done', { a: exName(ex(S_.from)), b: exName(e) }));
  if (UI.log && UI.log.dayIdx === S_.d) { UI.log = null; setTimeout(() => go('#/log/' + S_.d + '/' + S_.j + '/' + (UI.wDate || today())), 60); } else render();
};
function swapItem(it, e) { const r = e.cat === 'strength' ? defaultRange(e.id) : null; const o = { exId: e.id, region: e.region, step: e.step }; if (r && (ex(it.exId) || {}).cat !== 'strength') { o.repMin = r[0]; o.repMax = r[1]; } return o; }
