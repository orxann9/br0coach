/* br0coach — student extras: "what happened with this meal", grocery list, plate calculator, machine-setup notes,
   end-of-workout summary. */
'use strict';

/* =================== a planned meal that didn't go to plan =================== */
function mealDate() { return UI.foodDate || today(); }
A.mealWhat = (el) => {
  const m = el.dataset.meal, u = me(), d = mealDate(), menu = menuFor(u, d), items = (menu && menu[m]) || [];
  UI.mw = { m };
  openSheet(`<div class="mw"><div class="small muted">${t('meal_' + m)}</div><h2 class="serif" style="margin:2px 0 4px">${esc(items.map((it) => { const f = food(it.fid); return f ? foodName(f) : it.fid; }).join(', '))}</h2>
    <p class="small muted" style="margin:0 0 14px">${t('mw_q')}</p>
    <button class="btn block" data-act="mwAmounts">${t('mw_amounts')}</button>
    <button class="btn block" data-act="mwSwap">${t('mw_swap')}</button>
    <button class="btn block" data-act="mwOther">${t('mw_other')}</button>
    <button class="btn block coral" data-act="mwSkip">${t('mw_skip')}</button>
    <button class="btn block ghost" data-act="closeSheet">${t('cancel')}</button></div>`);
};
function mwMark(u, d, m, o) {
  u.mealOut = u.mealOut || {}; u.mealOut[d] = u.mealOut[d] || {};
  if (o) u.mealOut[d][m] = o; else delete u.mealOut[d][m];
  if (!Object.keys(u.mealOut[d]).length) delete u.mealOut[d];
  if (o && o.k !== 'amounts') { const ch = u.menuChecks[d] || {}; Object.keys(ch).forEach((k) => { if (k.split(':')[0] === m) delete ch[k]; }); }
}
A.mwSkip = () => { const u = me(); mwMark(u, mealDate(), UI.mw.m, { k: 'skip' }); save(); closeSheet(); toast(t('mw_skipped')); render(); };
A.mwOther = () => { const u = me(), m = UI.mw.m; mwMark(u, mealDate(), m, { k: 'other' }); save(); closeSheet(); render(); setTimeout(() => A.addFood({ dataset: { meal: m } }), 300); };
A.mwAmounts = () => {
  const u = me(), d = mealDate(), m = UI.mw.m, items = (menuFor(u, d) || {})[m] || [], ch = (u.menuChecks[d] || {});
  setSheet(`<h2 class="serif" style="margin-bottom:4px">${t('mw_amounts')}</h2><p class="small muted" style="margin:0 0 12px">${t('mw_amountsSub')}</p>
    ${items.map((it, i) => { const f = food(it.fid), c = ch[m + ':' + i]; const g = typeof c === 'number' ? c : it.g; return `<div class="food-row"><span class="grow">${esc(f ? foodName(f) : it.fid)}<div class="tiny muted">${t('mw_planned')}: ${fmtNum(it.g)} ${t('g')}</div></span><input class="input" style="width:92px;text-align:right" inputmode="decimal" id="mwa-${i}" value="${inNum(g)}"><span class="small muted">${t('g')}</span></div>`; }).join('')}
    <button class="btn block" style="margin-top:14px" data-act="mwAmtSave">${t('save')}</button>`);
};
A.mwAmtSave = () => {
  const u = me(), d = mealDate(), m = UI.mw.m, items = (menuFor(u, d) || {})[m] || [];
  u.menuChecks[d] = u.menuChecks[d] || {};
  items.forEach((it, i) => { const v = num($('#mwa-' + i).value); const k = m + ':' + i; if (!v) delete u.menuChecks[d][k]; else u.menuChecks[d][k] = Math.abs(v - it.g) < 0.5 ? true : v; });
  mwMark(u, d, m, null); save(); closeSheet(); toast(t('saved')); render();
};
/* swap: the same meal from another day of the coach's week */
A.mwSwap = () => {
  const u = me(), d = mealDate(), m = UI.mw.m, cur = JSON.stringify((menuFor(u, d) || {})[m] || []);
  const seen = {}, opts = [];
  for (let wd = 0; wd < 7; wd++) { const mn = u.menu && u.menu[wd]; const its = mn && mn[m]; if (!its || !its.length) continue; const sig = JSON.stringify(its); if (sig === cur || seen[sig]) continue; seen[sig] = 1; opts.push({ wd, its }); }
  setSheet(`<h2 class="serif" style="margin-bottom:4px">${t('mw_swap')}</h2><p class="small muted" style="margin:0 0 12px">${t('mw_swapSub')}</p>
    ${opts.length ? opts.map((o) => `<div class="list-item tap" data-act="mwSwapPick" data-wd="${o.wd}"><div class="grow"><b>${esc(tArr('weekdays')[o.wd])}</b><div class="small muted">${esc(o.its.map((it) => { const f = food(it.fid); return (f ? foodName(f) : it.fid) + ' ' + fmtNum(it.g) + t('g'); }).join(', '))}</div></div><span class="small num">${fmtNum(sum(o.its.map((it) => nutr(it.fid, it.g).kcal)))} ${t('kcal')}</span></div>`).join('') : `<div class="empty">${t('mw_noSwap')}</div>`}
    <button class="btn block ghost" style="margin-top:12px" data-act="closeSheet">${t('cancel')}</button>`);
};
A.mwSwapPick = (el) => { const u = me(), m = UI.mw.m, its = (u.menu[Number(el.dataset.wd)] || {})[m] || []; mwMark(u, mealDate(), m, { k: 'swap', wd: Number(el.dataset.wd), items: its.map((it) => ({ fid: it.fid, g: it.g })) }); save(); closeSheet(); toast(t('mw_swapped')); render(); };

/* =================== grocery list from the coach's meal plan =================== */
A.grocery = () => { UI.groc = UI.groc || { days: 7, got: {} }; openSheet(groceryHtml(), { wide: true }); };
A.grocDays = (el) => { UI.groc.days = Number(el.dataset.v); setSheet(groceryHtml()); };
A.grocGot = (el) => { const k = el.dataset.id; UI.groc.got[k] = !UI.groc.got[k]; el.classList.toggle('on', UI.groc.got[k]); el.closest('.gro').classList.toggle('got', UI.groc.got[k]); };
function groceryHtml() {
  const u = me(), g = UI.groc, start = today(), tot = {};
  rangeDays(start, g.days).forEach((d) => { const mn = menuFor(u, d); if (!mn) return; MEALS.forEach((m) => (mn[m] || []).forEach((it) => { tot[it.fid] = (tot[it.fid] || 0) + Number(it.g || 0); })); });
  const by = {}; Object.keys(tot).forEach((fid) => { const f = food(fid); const c = (f && f.cat) || 'other'; (by[c] = by[c] || []).push({ fid, f, g: tot[fid] }); });
  const cats = FOOD_CATS.filter((c) => by[c]).concat(by.other ? ['other'] : []);
  const qty = (x) => { const gg = x.g; const base = gg >= 1000 ? fmtS(gg / 1000, 1) + ' ' + t('kg') : fmtNum(gg) + ' ' + t('g'); return x.f && x.f.portion && x.f.portion.g ? base + ' <span class="faint">≈ ' + fmtS(gg / x.f.portion.g, 1) + ' × ' + esc(x.f.portion.n[lang()] || x.f.portion.n.az) + '</span>' : base; };
  return `<div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:6px"><h2 class="serif">${t('gr_title')}</h2>${seg('grocDays', g.days, [[3, t('gr_n', { n: 3 })], [7, t('gr_n', { n: 7 })]])}</div>
    <p class="small muted" style="margin:0 0 12px">${t('gr_sub', { a: fmtDate(start, { short: true }), b: fmtDate(addDays(start, g.days - 1), { short: true }) })}</p>
    ${cats.length ? cats.map((c) => `<div class="label" style="margin:14px 0 4px">${c === 'other' ? t('gr_other') : t('fc_' + c)}</div>${by[c].sort((a, b) => b.g - a.g).map((x) => `<div class="gro${g.got[x.fid] ? ' got' : ''}"><button class="check${g.got[x.fid] ? ' on' : ''}" data-act="grocGot" data-id="${x.fid}">${ic('check', 'sm')}</button><span class="grow">${esc(x.f ? foodName(x.f) : x.fid)}</span><span class="small num">${qty(x)}</span></div>`).join('')}`).join('') : `<div class="empty">${t('noMenu')}</div>`}
    <p class="tiny muted" style="margin:14px 0 0">${t('gr_note')}</p>`;
}

/* =================== plate calculator (kg) =================== */
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
const PLATE_COL = { 25: '#d9483b', 20: '#2f6fd6', 15: '#e7b931', 10: '#3e9b5c', 5: '#f2f1ec', 2.5: '#3a3f3c', 1.25: '#a9b0ac' };
function pcTotal(pc) { return pc.bar + sum(pc.side) * (pc.mode === '1' ? 1 : 2); }
function pcSolve(pc, total) { // greedy per side with the plates the gym has
  const per = (total - pc.bar) / (pc.mode === '1' ? 1 : 2); const out = []; let left = Math.round(per * 100) / 100;
  if (left < 0) return null;
  PLATES.filter((p) => !pc.off[p]).forEach((p) => { while (left + 1e-6 >= p) { out.push(p); left = Math.round((left - p) * 100) / 100; } });
  return { side: out, rest: left };
}
A.plates = () => {
  const L = UI.log; const i = L ? L.sets.findIndex((s) => !s.done) : -1;
  const kg = L && L.sets.length ? num(sv(L.sets[i >= 0 ? i : 0], 'kg')) : null;
  UI.pc = UI.pc || { mode: '2', bar: 20, side: [], off: {}, typed: '', rest: 0 };
  UI.pc.side = []; UI.pc.rest = 0; UI.pc.typed = '';
  if (kg) { const r = pcSolve(UI.pc, kg); if (r) { UI.pc.side = r.side; UI.pc.rest = r.rest; } }
  openSheet(platesHtml());
};
function platesHtml() {
  const pc = UI.pc, tot = pcTotal(pc), last = UI.log ? exHistory(me(), UI.log.exId, UI.log.date).slice(-1)[0] : null;
  const bar = (side) => side.map((p) => `<i class="pl" data-act="pcDel" data-v="${p}" style="background:${PLATE_COL[p]};height:${28 + p * 2.2}px"></i>`).join('');
  return `<div class="pc"><h2 class="serif" style="margin-bottom:2px">${t('pl_title')}</h2><p class="small muted" style="margin:0 0 10px">${t('pl_sub')}</p>
    <div class="pc-bar"><div class="pc-side l">${bar(pc.side.slice().reverse())}</div><div class="pc-rod"></div>${pc.mode === '2' ? `<div class="pc-side r">${bar(pc.side)}</div>` : ''}</div>
    <div class="pc-total"><b class="num serif">${fmtS(tot, 2)}</b> <span class="muted">${t('kg')}</span></div>
    <div class="tiny muted" style="text-align:center;margin-bottom:10px">${pc.side.length ? pc.side.map((p) => fmtS(p, 2)).join(' · ') + ' ' + t(pc.mode === '1' ? 'pl_oneSide' : 'pl_aSide') : t('pl_empty')}${pc.bar ? ' + ' + t('pl_barKg', { n: pc.bar }) : ''}${pc.rest ? ` · <span class="warn-t">${t('pl_rest', { n: fmtS(pc.rest * (pc.mode === '1' ? 1 : 2), 2) })}</span>` : ''}</div>
    <div class="pc-plates">${PLATES.map((p) => `<button class="pc-p${pc.off[p] ? ' off' : ''}" data-act="pcAdd" data-v="${p}" style="--pc:${PLATE_COL[p]}">${fmtS(p, 2)}</button>`).join('')}</div>
    <div class="row" style="gap:8px;margin:12px 0"><input class="input grow" id="pc-in" inputmode="decimal" placeholder="${esc(t('pl_typePh'))}" value="${esc(pc.typed)}"><button class="btn sm ghost" data-act="pcSolve">${t('pl_solve')}</button>${last && bestSet(last) ? `<button class="btn sm ghost" data-act="pcLast" data-v="${Number(bestSet(last).kg) || 0}">${t('pl_last')}</button>` : ''}</div>
    <div class="row between" style="gap:8px;flex-wrap:wrap"><span class="small muted">${t('pl_bar')}</span>${seg('pcBar', pc.bar, [[20, '20'], [15, '15'], [10, '10'], [0, t('pl_none')]])}</div>
    <div class="row between" style="gap:8px;flex-wrap:wrap;margin-top:8px"><span class="small muted">${t('pl_loading')}</span>${seg('pcMode', pc.mode, [['2', t('pl_2side')], ['1', t('pl_1side')]])}</div>
    <div class="label" style="margin:14px 0 6px">${t('pl_gymOut')}</div><div class="chips">${PLATES.map((p) => `<button class="chip${pc.off[p] ? ' on' : ''}" data-act="pcOff" data-v="${p}">${pc.off[p] ? '✕ ' : ''}${fmtS(p, 2)}</button>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:16px"><button class="btn ghost" data-act="pcClear">${t('pl_clear')}</button><button class="btn grow" data-act="pcUse">${t('pl_use', { n: fmtS(tot, 2) })}</button></div></div>`;
}
A.pcAdd = (el) => { const p = Number(el.dataset.v); if (UI.pc.off[p]) return; UI.pc.side.push(p); UI.pc.side.sort((a, b) => b - a); UI.pc.rest = 0; setSheet(platesHtml()); };
A.pcDel = (el) => { const p = Number(el.dataset.v), i = UI.pc.side.indexOf(p); if (i >= 0) UI.pc.side.splice(i, 1); setSheet(platesHtml()); };
A.pcClear = () => { UI.pc.side = []; UI.pc.rest = 0; setSheet(platesHtml()); };
A.pcBar = (el) => { UI.pc.bar = Number(el.dataset.v); setSheet(platesHtml()); };
A.pcMode = (el) => { UI.pc.mode = el.dataset.v; setSheet(platesHtml()); };
A.pcOff = (el) => { const p = Number(el.dataset.v); UI.pc.off[p] = !UI.pc.off[p]; const tot = pcTotal(UI.pc); if (UI.pc.side.includes(p)) { const r = pcSolve(UI.pc, tot); if (r) { UI.pc.side = r.side; UI.pc.rest = r.rest; } } setSheet(platesHtml()); };
A.pcSolve = () => { const v = num($('#pc-in').value); if (!v) return; UI.pc.typed = String(v); const r = pcSolve(UI.pc, v); if (!r) return toast(t('pl_tooLight'), 'err'); UI.pc.side = r.side; UI.pc.rest = r.rest; setSheet(platesHtml()); };
A.pcLast = (el) => { const r = pcSolve(UI.pc, Number(el.dataset.v)); if (r) { UI.pc.side = r.side; UI.pc.rest = r.rest; } setSheet(platesHtml()); };
A.pcUse = () => { const L = UI.log; if (!L) return closeSheet(); const tot = pcTotal(UI.pc); L.sets.forEach((s) => { if (!s.done) s.kg = tot; }); closeSheet(); render(); toast(t('pl_applied', { n: fmtS(tot, 2) })); };

/* =================== machine setup / notes on a lift (kept until changed; the coach sees them) =================== */
A.exNote = () => {
  const u = me(), id = UI.log && UI.log.exId; if (!id) return;
  const v = (u.exNotes && u.exNotes[id]) || '';
  openSheet(`<h2 class="serif" style="margin-bottom:4px">${t('pl_noteT')}</h2><p class="small muted" style="margin:0 0 12px">${t('pl_noteSub')}</p><textarea class="input" id="exn-in" style="min-height:110px" placeholder="${esc(t('pl_notePh'))}">${esc(v)}</textarea><button class="btn block" style="margin-top:12px" data-act="exNoteSave">${t('save')}</button>`);
  setTimeout(() => { const i = $('#exn-in'); if (i) i.focus(); }, 60);
};
A.exNoteSave = () => { const u = me(), id = UI.log.exId, v = $('#exn-in').value.trim(); u.exNotes = u.exNotes || {}; if (v) u.exNotes[id] = v; else delete u.exNotes[id]; save(); closeSheet(); toast(t('saved')); render(); };
A.exSwap = () => {
  const L = UI.log, m = L && /^p(\d+)_(\d+)$/.exec(L.key || '');
  if (m) return A.daySwap({ dataset: { d: m[1], j: m[2], date: L.date } }); // a program exercise
  if (L) openSwap({ free: true, from: L.exId, date: L.date });
};
A.exHist = () => { if (UI.log) A.rvLift({ dataset: { id: UI.log.exId } }); };

/* =================== end of workout: today against last time =================== */
function workoutSummary(u, date, dayIdx) {
  const logs = dayLogs(u, date, dayIdx);
  const vol = sum(logs.map(logVolume)), dp = dayProg(u, logs), sets = sum(logs.map((w) => (w.sets || []).length));
  let prs = 0;
  const rows = logs.map((w) => {
    const b = bestSet(w), pw = exHistory(u, w.exId, date, w).slice(-1)[0], pb = pw ? bestSet(pw) : null;
    const hist = exHistory(u, w.exId, date, w).filter((x) => bestSet(x));
    const allBest = hist.length ? Math.max.apply(null, hist.map((x) => Number(bestSet(x).kg) || 0)) : 0;
    const pr = b && Number(b.kg) > allBest && hist.length; if (pr) prs += 1;
    const up = b && pb && (Number(b.kg) > Number(pb.kg) || (Number(b.kg) === Number(pb.kg) && Number(b.reps) > Number(pb.reps)));
    return `<div class="row between small" style="padding:7px 0;border-bottom:1px solid var(--line-2)"><span><b>${esc(exName(ex(w.exId)))}</b>${pr ? ' <span class="tagp load">PR</span>' : ''}</span><span class="num">${b ? fmtS(b.kg, 1) + '×' + b.reps : workSummary(w)}${pb ? ` <span class="${up ? 'good-t' : 'faint'}">${up ? '▲' : ''} ${t('pl_vs')} ${fmtS(pb.kg, 1)}×${pb.reps}</span>` : ''}</span></div>`;
  }).join('');
  openSheet(`<div class="ws"><div class="label">${t('pl_wDone')}</div><h2 class="serif" style="margin:4px 0 12px">${dayIdx != null && prog(u).days[dayIdx] ? esc(dayTitle(prog(u).days[dayIdx], dayIdx)) : esc(fmtDate(date, { wd: true }))}</h2>${u.sessLog && u.sessLog[date] ? `<p class="small muted" style="margin:-6px 0 12px">${ic('timer', 'sm')} ${u.sessLog[date]} ${t('minShort')} · ≈ ${fmtNum(dayAct(u, date).liftK + sum(logs.filter(isCardio).map((w) => cdOf(u, w))))} ${t('kcal')}</p>` : ''}
    <div class="ins-grid"><div><div class="tiny muted">${t('pd_tot2')} ${progI()}</div><b class="num ${dp && dp.pc > 0 ? 'good-t' : ''}">${dp ? (dp.pc > 0 ? '+' : dp.pc < 0 ? '−' : '') + Math.abs(dp.pc) + '%' : '—'}</b><div class="tiny muted">${fmtNum(vol)} ${t('kg')}</div></div><div><div class="tiny muted">${t('sets')}</div><b class="num">${sets}</b></div><div><div class="tiny muted">PR</div><b class="num">${prs}</b></div></div>
    <div style="margin-top:12px">${rows}</div><button class="btn block" style="margin-top:16px" data-act="closeSheet">${t('pl_great')}</button></div>`);
}

/* =================== food preferences survey (the coach builds the meal plan around it) =================== */
const FP_FIELDS = [['likes', 'fp_likes', 'fp_likesPh'], ['dislikes', 'fp_dislikes', 'fp_dislikesPh'], ['allergy', 'fp_allergy', 'fp_allergyPh']];
function prefsCard(u) {
  const fp = u.foodPrefs || {}, done = !!fp.at;
  return `<div class="card"><div class="row between"><div><h3 class="serif" style="font-size:19px">${t('fp_title')}</h3><div class="small muted">${t(done ? 'fp_doneSub' : 'fp_sub')}</div></div><button class="btn sm${done ? ' ghost' : ''}" data-act="fpOpen">${t(done ? 'edit' : 'fp_start')}</button></div>
    ${done ? `<div class="small" style="margin-top:10px">${FP_FIELDS.filter((f) => fp[f[0]]).map((f) => `<div style="margin-top:4px"><span class="muted">${t(f[1])}:</span> ${esc(fp[f[0]])}</div>`).join('')}</div>` : ''}</div>`;
}
function prefsView(u) {
  const fp = u.foodPrefs; if (!fp || !fp.at) return `<div class="card solid small muted">${t('fp_none')}</div>`;
  return `<div class="card"><div class="row between"><h3 class="serif">${t('fp_title')}</h3><span class="tiny muted">${esc(fmtDate(fp.at, { short: true }))}</span></div>
    ${FP_FIELDS.map((f) => `<div class="kvrow"><span class="muted small">${t(f[1])}</span><span class="small">${esc(fp[f[0]] || '—')}</span></div>`).join('')}
    <div class="kvrow"><span class="muted small">${t('fp_meals')}</span><span class="small">${fp.meals || '—'}</span></div>
    <div class="kvrow"><span class="muted small">${t('fp_cook')}</span><span class="small">${fp.cook ? t('fp_cook_' + fp.cook) : '—'}</span></div>
    <div class="kvrow"><span class="muted small">${t('fp_budget')}</span><span class="small">${fp.budget ? t('fp_b_' + fp.budget) : '—'}</span></div>
    ${fp.note ? `<div class="kvrow"><span class="muted small">${t('comment')}</span><span class="small">${esc(fp.note)}</span></div>` : ''}</div>`;
}
A.fpOpen = () => { const u = me(); UI.fp = Object.assign({ meals: 4, cook: '30', budget: 'mid' }, u.foodPrefs || {}); openSheet(fpHtml()); };
function fpHtml() {
  const f = UI.fp;
  return `<h2 class="serif" style="margin-bottom:4px">${t('fp_title')}</h2><p class="small muted" style="margin:0 0 14px">${t('fp_intro')}</p>
    ${FP_FIELDS.map((x) => `<label class="field"><span>${t(x[1])}</span><textarea class="input" data-in="fpField" data-k="${x[0]}" style="min-height:58px" placeholder="${esc(t(x[2]))}">${esc(f[x[0]] || '')}</textarea></label>`).join('')}
    <div class="field"><span>${t('fp_meals')}</span>${seg('fpSet', f.meals, [[2, '2'], [3, '3'], [4, '4'], [5, '5'], [6, '6']]).replace(/data-act="fpSet"/g, 'data-act="fpSet" data-k="meals"')}</div>
    <div class="field"><span>${t('fp_cook')}</span>${seg('fpSet', f.cook, [['15', t('fp_cook_15')], ['30', t('fp_cook_30')], ['60', t('fp_cook_60')]]).replace(/data-act="fpSet"/g, 'data-act="fpSet" data-k="cook"')}</div>
    <div class="field"><span>${t('fp_budget')}</span>${seg('fpSet', f.budget, [['low', t('fp_b_low')], ['mid', t('fp_b_mid')], ['high', t('fp_b_high')]]).replace(/data-act="fpSet"/g, 'data-act="fpSet" data-k="budget"')}</div>
    <label class="field"><span>${t('comment')} <span class="faint">(${t('optional')})</span></span><textarea class="input" data-in="fpField" data-k="note" style="min-height:50px">${esc(f.note || '')}</textarea></label>
    <button class="btn block" data-act="fpSave">${t('save')}</button>`;
}
IN.fpField = (el) => { UI.fp[el.dataset.k] = el.value; };
A.fpSet = (el) => { const k = el.dataset.k; UI.fp[k] = k === 'meals' ? Number(el.dataset.v) : el.dataset.v; setSheet(fpHtml()); };
A.fpSave = () => { const u = me(), f = UI.fp; u.foodPrefs = { likes: (f.likes || '').trim(), dislikes: (f.dislikes || '').trim(), allergy: (f.allergy || '').trim(), meals: f.meals, cook: f.cook, budget: f.budget, note: (f.note || '').trim(), at: today() }; save(); closeSheet(); toast(t('saved')); render(); };
