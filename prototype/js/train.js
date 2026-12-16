/* brocoach — how progress is measured, focus / grip variants, per-date swaps and the numbers suggested for today.

   PROGRESS SCORE. kg × reps added over all sets is a poor measure: skipping the 3rd of three equal sets would read as
   −33 % although most of the stimulus is already there. Here every set is first turned into one strength number (Epley:
   load × (1 + reps / 30), so 100 × 10 and 105 × 8 can be compared), the sets are ranked best first and weighted
   70 % · 22 % · 6 % · 2 %. One set alone is worth 70 / 98 = 71 % of three sets, which is what the research shows:
   Krieger 2010 (growth): effect size 0.24 for 1 set against 0.34 for 2–3 sets = 71 %; Krieger 2009 (strength): 2–3 sets
   gave 46 % more than 1 set = 68 %; Remmert 2025 (preprint): for strength the extra benefit within one session gets hard
   to detect after about 2 direct sets. So a skipped 3rd set costs 6 %, a skipped 2nd one about 22 %.
   Bodyweight moves: load = body weight + added kg; assisted machines: body weight − assistance; timed holds: seconds.
   Heavier weight for fewer reps is the planned step of double progression, so it never counts as going back. */
'use strict';
const SET_W = [0.70, 0.22, 0.06, 0.02];
const ASSIST = new Set(['assisted_dip', 'assisted_pullup']);
const kgUp = (exId, a, b) => (ASSIST.has(exId) ? b - a : a - b); // > 0: a is the harder weight
function setVal(exId, s, bw) {
  const e = ex(exId) || {}, kg = Number(s.kg) || 0, r = Number(s.reps) || 0;
  if (e.cat === 'time') return r;
  const load = ASSIST.has(exId) ? Math.max(1, bw - kg) : e.cat === 'bodyweight' ? bw + kg : kg || 1;
  return load * (1 + r / 30);
}
function scoreOf(exId, sets, bw) { return sets.map((s) => setVal(exId, s, bw)).sort((a, b) => b - a).reduce((a, v, k) => a + v * (SET_W[k] || 0), 0); }
function progDelta(w, prev, part) {
  if (!prev || !w) return null;
  const id = prev.exId || w.exId, u = curUser() || me(), bw = (u && currentWeight(u)) || 70, a = setsOf(w); let b = setsOf(prev);
  if (!a.length || !b.length) return null;
  const setD = a.length - b.length; if (part && a.length < b.length) b = b.slice(0, a.length); // still training: only the sets done so far
  const r = (x, y) => scoreOf(id, x, bw) / (scoreOf(id, y, bw) || 1) - 1, n = Math.min(a.length, b.length);
  const raw = r(a, b) * 100, same = r(a.slice(0, n), b.slice(0, n)) * 100, ta = topSet(w), tb = topSet(prev), kgD = ta && tb ? kgUp(id, Number(ta.kg) || 0, Number(tb.kg) || 0) : 0;
  return { raw, pc: Math.round(raw), same, kgD, eff: kgD > 0 && raw > -15 ? Math.max(0, raw) : raw, setD: part ? 0 : setD };
}
function deltaPill(w, prev, part) {
  const d = progDelta(w, prev, part); if (!d) return '';
  const kg = d.kgD > 0 && d.raw > -15 ? `<span class="pill good">${ic('arrowUp', 'sm')}${esc(t('pr_kg', { kg: fmtS(d.kgD, 2) }))}</span>` : '';
  if (d.pc > 0) return `<span class="pill good">${ic('arrowUp', 'sm')}${d.pc}% ${t('pd_tot')}</span>${kg ? ' ' + kg : ''}`;
  if (kg) return `${kg} <span class="tiny muted">${t('pr_heavier')}</span>`;
  if (d.pc === 0) return `<span class="pill">${t('sameAsLast')}</span>`;
  if (d.setD < 0 && d.same > -0.5) return `<span class="pill">−${Math.abs(d.pc)}%</span> <span class="tiny muted">${t('pr_fewerSets', { n: -d.setD })}</span>`;
  return `<span class="pill bad">${ic('arrowDown', 'sm')}${Math.abs(d.pc)}%</span>${d.setD < 0 ? ` <span class="tiny muted">${t('pr_fewerSets', { n: -d.setD })}</span>` : ''}`;
}
/* a whole session: the mean change of its exercises, each against its own last time → { pc, n } or null */
function dayProg(u, logs) {
  const ds = logs.map((w) => progDelta(w, exHistory(u, w.exId, w.date, w).slice(-1)[0])).filter(Boolean);
  return ds.length ? { pc: Math.round(avg(ds.map((d) => d.eff))), n: ds.length } : null;
}
function dayProgPill(u, logs) {
  const d = dayProg(u, logs); if (!d) return '';
  return `<span class="pill ${d.pc > 0 ? 'good' : d.pc < 0 ? 'bad' : ''}">${d.pc ? ic(d.pc > 0 ? 'arrowUp' : 'arrowDown', 'sm') + Math.abs(d.pc) + '% ' + t('vsLastWorkout') : t('sameAsLast')}</span>`;
}
/* "how is this counted": the rule and worked examples */
A.progInfo = (el, ev) => {
  if (ev) ev.stopPropagation();
  const S_ = (k, r) => ({ kg: k, reps: r }), base = [S_(100, 10), S_(100, 10), S_(100, 10)], vol = (x) => sum(x.map((s) => s.kg * s.reps));
  const row = (lab, x) => { const p = (scoreOf('bench', x, 80) / scoreOf('bench', base, 80) - 1) * 100, v = (vol(x) / vol(base) - 1) * 100, f = (y) => (Math.abs(y) < 0.05 ? '0' : (y > 0 ? '+' : '−') + fmtS(Math.abs(y), 1)) + '%'; return `<tr><td>${lab}</td><td class="num ${p > 0.05 ? 'good-t' : ''}"><b>${f(p)}</b></td><td class="num faint">${f(v)}</td></tr>`; };
  const a = (u, n) => `<a href="${u}" target="_blank" rel="noopener" data-allow-default="1">${n}</a>`;
  openSheet(`<h2 class="serif">${t('pi_t')}</h2><p class="small">${t('pi_1')}</p>
    <div class="pi-w">${SET_W.map((w, i) => `<div><i style="height:${Math.max(4, w * 100).toFixed(0)}px"></i><b class="num">${Math.round(w * 100)}%</b><span>${t('pi_set', { n: i + 1 })}</span></div>`).join('')}</div>
    <p class="small">${t('pi_2')}</p>
    <table class="vo-tab pi-tab"><thead><tr><th>${t('pi_ex')}</th><th>${t('pi_new')}</th><th>${t('pi_old')}</th></tr></thead><tbody>
      ${row(t('pi_e1'), base.slice(0, 2))}${row(t('pi_e2'), base.slice(0, 1))}${row('100×11 · 100×10 · 100×10', [S_(100, 11), S_(100, 10), S_(100, 10)])}${row('100×11 · 100×11', [S_(100, 11), S_(100, 11)])}${row('105×10 · 100×10', [S_(105, 10), S_(100, 10)])}${row(t('pi_e4'), base.concat([S_(100, 10)]))}</tbody></table>
    <p class="small">${t('pi_3')}</p>
    <p class="tiny muted">${t('pi_src')}: ${a('https://pubmed.ncbi.nlm.nih.gov/20300012/', 'Krieger 2010')}, Krieger 2009, ${a('https://sportrxiv.org/index.php/server/preprint/view/537', 'Remmert 2025')}, ${a('https://link.springer.com/article/10.1007/s40279-025-02344-w', 'Pelland 2026')}</p>`, { wide: true });
};
const progI = () => `<button class="pi-btn" data-act="progInfo" aria-label="${esc(t('pi_t'))}">${ic('info', 'sm')}</button>`;

/* ---------- focus and grip ---------- */
const varKey = (v) => ((v && v.fo) || '') + '|' + ((v && v.gr) || '');
const varLab = (k, id) => (String(id)[0] === '~' ? String(id).slice(1) : ((k === 'fo' ? VAR_FO : VAR_GR)[id] || {})[lang()] || id);
function varText(v) { return v ? [v.fo && varLab('fo', v.fo), v.gr && varLab('gr', v.gr)].filter(Boolean).join(' · ') : ''; }
function varPill(w) { const x = varText(w); return x ? `<span class="sc var">${esc(x)}</span>` : ''; }
/* the choice used last time with this exercise */
function lastVar(u, exId, before) { const h = exHistory(u, exId, before), w = h[h.length - 1]; return w && (w.fo || w.gr) ? { fo: w.fo || '', gr: w.gr || '' } : { fo: '', gr: '' }; }
/* key for the muscle credit of a logged entry: the focus moves work between muscles */
const actKey = (w) => w.exId + (w.fo && FOCUS_ACT[w.fo] ? '@' + w.fo : '');
function varHtml(u, e, L) {
  if (!e || e.cat === 'cardio' || e.cat === 'time') return '';
  const V = VARIANTS[e.id] || { fo: [], gr: [] }, own = (u.exVar && u.exVar[e.id]) || [];
  const chips = (k, ids) => ids.map((id) => `<button class="chip sm${L[k] === id ? ' on' : ''}" data-act="logVar" data-k="${k}" data-v="${esc(id)}">${esc(varLab(k, id))}</button>`).join('');
  const add = `<button class="chip sm ghost" data-act="varNew">${ic('plus', 'sm')} ${t('va_add')}</button>`, gr = V.gr.concat(own.map((x) => '~' + x));
  return `<div class="var-box">${V.fo.length ? `<div class="var-r"><span class="label">${t('va_fo')}</span><div class="chips">${chips('fo', V.fo)}</div></div>` : ''}<div class="var-r"><span class="label">${t('va_gr')}</span><div class="chips">${chips('gr', gr)}${add}</div></div>${varNote(u, e, L)}</div>`;
}
/* what was done with the other choices: for information, never used as the reference */
function varNote(u, e, L) {
  const seen = {}, h = exHistory(u, e.id, L.date).slice().reverse().filter((w) => { const k = varKey(w); if (!setsOf(w).length || k === varKey(L) || seen[k]) return false; seen[k] = 1; return true; }).slice(0, 3);
  if (!h.length) return '';
  return `<div class="var-n"><div class="tiny muted">${t('va_other')}</div>${h.map((w) => `<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:5px"><b class="tiny">${esc(varText(w) || t('va_none'))}</b><span class="tiny muted">${esc(fmtDate(w.date, { short: true }))}</span><span class="set-chips" style="margin:0">${w.sets.map((s) => `<span class="sc">${Number(s.kg) ? fmtS(s.kg, 2) + '<i>×</i>' : ''}${esc(s.reps)}</span>`).join('')}</span></div>`).join('')}</div>`;
}
A.logVar = (el) => { const L = UI.log, k = el.dataset.k; L[k] = L[k] === el.dataset.v ? '' : el.dataset.v; refill(me(), L); if (SES.on && L.saved) sesAuto(L); render(); };
A.varNew = () => {
  openSheet(`<h2 class="serif" style="margin-bottom:4px">${t('va_newT')}</h2><p class="small muted" style="margin:0 0 12px">${t('va_newS')}</p><input class="input" id="va-in" maxlength="40" placeholder="${esc(t('va_ph'))}" data-enter="varSave"><button class="btn block" style="margin-top:12px" data-act="varSave">${t('save')}</button>`);
  setTimeout(() => { const i = $('#va-in'); if (i) i.focus(); }, 60);
};
A.varSave = () => {
  const v = $('#va-in').value.trim().slice(0, 40), u = me(), L = UI.log; if (!v || !L) return;
  u.exVar = u.exVar || {}; const l = u.exVar[L.exId] = u.exVar[L.exId] || []; if (!l.includes(v)) l.push(v);
  L.gr = '~' + v; refill(u, L); save(); closeSheet(); render();
};

/* ---------- numbers for today: a suggestion shown faded in every empty field ----------
   set = { reps, kg, done, sr, sk }: typed values in reps / kg, suggestions in sr / sk. An untouched field counts as its
   suggestion when the set is ticked or the exercise is saved. */
const sv = (s, k) => (s[k] !== '' && s[k] != null ? s[k] : (k === 'reps' ? s.sr : s.sk));
function freeCfg(u, exId, date, v) {
  const e = ex(exId) || {}, p = exHistory(u, exId, date, v).filter((w) => setsOf(w).length).slice(-1)[0], rs = p ? setsOf(p).map((s) => Number(s.reps)) : [], mx = rs.length ? Math.max(...rs) : 0;
  if (e.cat === 'time') return { sets: rs.length || 3, repMin: 20, repMax: 600 };
  const d = defaultRange(exId);
  return { sets: rs.length || 3, repMin: rs.length ? Math.min(d[0], ...rs) : d[0], repMax: mx <= d[1] ? d[1] : mx < 15 ? 15 : mx + 1 };
}
function suggest(u, exId, cfg, date, v) {
  const c = cfg || freeCfg(u, exId, date, v), r = recommend(u, exId, c, date, v), prev = r.last, e = ex(exId) || {}, cl = Number(c.load) > 0 ? Number(c.load) : null, n = Math.max(1, Number(c.sets) || 3);
  return Array.from({ length: n }, (_, i) => {
    const p = (r.plan && r.plan[i]) || { reps: r.reps, kg: r.kg }, bwKg = e.cat === 'bodyweight' && prev && prev.sets.length ? prev.sets[Math.min(i, prev.sets.length - 1)].kg || '' : '';
    return { reps: p.reps || c.repMin || '', kg: cl || p.kg || bwKg || '' };
  });
}
const ghostSet = (g) => ({ reps: '', kg: '', done: false, sr: g ? g.reps : '', sk: g ? g.kg : '' });
/* the focus / grip changed: new suggestions for the sets that are not done yet */
function refill(u, L) {
  const g = suggest(u, L.exId, L.cfg, L.date, L);
  L.sets.forEach((s, i) => { if (s.done) return; const x = g[Math.min(i, g.length - 1)]; s.sr = x.reps; s.sk = x.kg; });
}
/* a typed weight is also the suggestion for the sets after it */
function ghostKg(L, i) {
  const kg = L.sets[i].kg; if (kg === '' || kg == null) return;
  L.sets.forEach((s, k) => { if (k > i && !s.done && s.kg === '') { s.sk = kg; const f = document.querySelector(`[data-in="setField"][data-i="${k}"][data-k="kg"]`); if (f) f.placeholder = kg; } });
}
/* sets that will be saved: once something is ticked only the ticked and typed ones, otherwise all as suggested */
function setsToSave(L) { const has = (s) => num(sv(s, 'reps')) > 0; return L.sets.filter((s) => has(s) && (!L.sets.some((x) => x.done) || s.done || s.reps !== '')); }
const logNow = (L) => ({ exId: L.exId, fo: L.fo, gr: L.gr, sets: L.sets.filter((s) => s.done).map((s) => ({ kg: num(sv(s, 'kg')) || 0, reps: num(sv(s, 'reps')) || 0 })) });

/* ---------- swaps for one date: u.dateSwaps = { date: { dayIdx: { fromEx: toEx } } } ---------- */
const DAT_CACHE = new WeakMap();
function dayAt(u, idx, date) {
  const d = prog(u).days[idx], m = d && date && u.dateSwaps && u.dateSwaps[date] && u.dateSwaps[date][idx]; if (!m) return d;
  const key = date + idx + JSON.stringify(m) + d.items.map((i) => i.exId), c = DAT_CACHE.get(d); if (c && c.key === key) return c.val;
  const val = Object.assign({}, d, { items: d.items.map((it) => (m[it.exId] && ex(m[it.exId]) ? Object.assign({}, it, swapItem(it, ex(m[it.exId])), { swapFrom: it.swapFrom || it.exId, dFrom: it.exId }) : it)) });
  DAT_CACHE.set(d, { key, val }); return val;
}
