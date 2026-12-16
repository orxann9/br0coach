/* brocoach — supersets, warm-up sets and drop sets.
   Superset: items of one program day that carry the same letter (it.ss = 'A'…'D') are done back to back;
   the rest timer starts only after the last one. A letter used once means nothing.
   Warm-up: entry.warm = [{ reps, kg }] — kept apart from entry.sets, so volume, progress, records and the weight
   recommendation never see it.
   Drop set: set.drops = [{ reps, kg }] on the set it continues — counted in the total volume, not as another set. */
'use strict';

const SS_L = ['A', 'B', 'C', 'D'];
/* the superset of item j, in the order the day is shown: [{ j, n }] or null */
function ssGroup(u, dayIdx, j, date) {
  const day = dayAt(u, dayIdx, date), it = day && day.items[j]; if (!it || !it.ss) return null;
  const g = dayOrder(u, { idx: dayIdx, day }).filter((k) => day.items[k].ss === it.ss);
  return g.length > 1 ? g : null;
}
function ssTag(items, it, order) {
  if (!it.ss) return '';
  const g = (order || items.map((_, k) => k)).filter((k) => items[k].ss === it.ss);
  return g.length > 1 ? it.ss + (g.findIndex((k) => items[k] === it) + 1) : '';
}
/* letter picker in both program editors */
function ssSelect(i, j, it) {
  return `<label class="ss-pick">${t('ss_t')}<select class="input" data-ch="itSs" data-d="${i}" data-j="${j}"><option value="">—</option>${SS_L.map((l) => `<option value="${l}"${it.ss === l ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
}
IN.itSs = (el) => {
  const day = progOf().days[Number(el.dataset.d)], it = day.items[Number(el.dataset.j)];
  if (el.value) it.ss = el.value; else delete it.ss;
  save(); toast(t(it.ss && day.items.filter((x) => x.ss === it.ss).length < 2 ? 'ss_need' : 'saved', { l: it.ss || '' })); render();
};

/* ---------- log screen: unsaved sets survive a jump to the partner exercise ---------- */
const logKeyOf = (L) => L.key + '|' + L.date;
function logStash() { const L = UI.log; if (L) { UI.logKeep = UI.logKeep || {}; UI.logKeep[logKeyOf(L)] = L; } }
function logUnstash(key, date, exId) { const k = key + '|' + date, L = UI.logKeep && UI.logKeep[k]; if (L && L.exId === exId) return L; return null; }
function logDrop(L) { if (L && UI.logKeep) delete UI.logKeep[logKeyOf(L)]; }
function ssBanner(u, dayIdx, j, date) {
  const g = ssGroup(u, dayIdx, j, date); if (!g) return '';
  const items = dayAt(u, dayIdx, date).items;
  return `<div class="ss-ban"><div class="label">${t('ss_t')} ${esc(items[j].ss)}</div><div class="ss-row">${g.map((k, n) => {
    const L = k === j ? UI.log : logUnstash('p' + dayIdx + '_' + k, date, items[k].exId), done = L ? L.sets.filter((s) => s.done).length : (logFor(u, date, dayIdx, items[k].exId) || { sets: [] }).sets.length;
    return `<button class="ss-it${k === j ? ' on' : ''}" ${k === j ? '' : `data-act="go" data-to="#/log/${dayIdx}/${k}/${date}"`}><b>${esc(items[j].ss)}${n + 1}</b><span>${esc(exName(ex(items[k].exId)))}</span><i class="num">${done}/${L ? L.sets.length : items[k].sets}</i></button>`; }).join('')}</div>
    <div class="tiny muted">${t('ss_how')}</div></div>`;
}
/* jump to the partner and show its set table at once (the picture sits above it) */
function ssGo(h) { if (parseHash().name === 'session') { const m = h.split('/'); sesOpen('p' + m[2] + '_' + m[3]); return; } go(h); setTimeout(() => { const c = $('table.sets:not(.warm)'); if (c) c.closest('.card').scrollIntoView({ block: 'center' }); }, 90); }
/* a set was ticked: inside a superset go on with the partner without resting; returns true when it did */
function ssNext(L) {
  const m = /^p(\d+)_(\d+)$/.exec(L.key || ''); if (!m) return false;
  const u = me(), d = Number(m[1]), j = Number(m[2]), g = ssGroup(u, d, j, L.date); if (!g) return false;
  const items = dayAt(u, d, L.date).items, done = L.sets.filter((s) => s.done).length;
  const doneOf = (k) => { const X = logUnstash('p' + d + '_' + k, L.date, items[k].exId); return X ? X.sets.filter((s) => s.done).length : (logFor(u, L.date, d, items[k].exId) || { sets: [] }).sets.length; };
  const totOf = (k) => { const X = logUnstash('p' + d + '_' + k, L.date, items[k].exId); return X ? X.sets.length : Number(items[k].sets) || 0; };
  const nx = g.slice(g.indexOf(j) + 1).find((k) => doneOf(k) < Math.min(done, totOf(k)));
  if (nx != null) { toast(t('ss_now', { ex: exName(ex(items[nx].exId)) })); ssGo('#/log/' + d + '/' + nx + '/' + L.date); return true; }
  const back = g.find((k) => k !== j && doneOf(k) < totOf(k) && g.indexOf(k) < g.indexOf(j));
  if (back != null) { if (L.date === today()) restStart(items[back].exId, restSecs(L.exId, L.tRest)); const to = '#/log/' + d + '/' + back + '/' + L.date; REST.route = SES.on ? '#/session' : to; toast(t('ss_rest', { ex: exName(ex(items[back].exId)) })); ssGo(to); return true; }
  return false;
}

/* ---------- warm-up ---------- */
/* ramp from the working weight: the heavier it is, the more steps */
function warmPlan(kg) {
  const r = (p) => Math.max(2.5, Math.round(kg * p / 2.5) * 2.5);
  const st = !(kg > 0) ? [[0, 10]] : kg < 20 ? [[0.6, 8]] : kg <= 60 ? [[0.5, 8], [0.75, 4]] : [[0.4, 8], [0.6, 5], [0.8, 3]];
  return st.map(([p, n]) => ({ reps: n, kg: p ? r(p) : '', done: false }));
}
function warmHtml(L) {
  if (L.cat === 'cardio' || L.cat === 'time') return '';
  const W = L.warm || [];
  if (!W.length) return `<button class="chip warm-add" data-act="warmAdd">${ic('flame', 'sm')} ${t('wu_add')}</button>`;
  return `<div class="warm-box"><div class="row between"><span class="label">${t('wu_t')}</span><button class="link tiny" data-act="warmClear">${t('wu_clear')}</button></div>
    <table class="sets warm"><tbody>${W.map((s, i) => `<tr class="${s.done ? 'done' : ''}"><td>${t('wu_s')}${i + 1}</td><td><input class="input" inputmode="numeric" data-in="warmField" data-i="${i}" data-k="reps" value="${esc(s.reps)}" aria-label="${esc(t('reps'))}"></td><td><input class="input" inputmode="decimal" data-in="warmField" data-i="${i}" data-k="kg" value="${esc(inNum(s.kg))}" placeholder="${esc(t('kg'))}" aria-label="${esc(t('kg'))}"></td><td><button class="check${s.done ? ' on' : ''}" data-act="warmDone" data-i="${i}" aria-label="ok">${ic('check', 'sm')}</button></td></tr>`).join('')}</tbody></table>
    <div class="tiny muted">${t('wu_note')}</div></div>`;
}
A.warmAdd = () => { const L = UI.log, kg = Math.max(0, ...L.sets.map((s) => num(sv(s, 'kg')) || 0)); L.warm = warmPlan(L.cat === 'bodyweight' ? 0 : kg); render(); };
A.warmClear = () => { UI.log.warm = []; render(); };
A.warmDone = (el) => { const L = UI.log, s = L.warm[Number(el.dataset.i)]; s.done = !s.done; if (s.done && L.date === today()) restStart(L.exId, 60); render(); };
IN.warmField = (el) => { UI.log.warm[Number(el.dataset.i)][el.dataset.k] = el.value; };

/* ---------- drop sets ---------- */
A.dropAdd = () => {
  const L = UI.log; let i = L.sets.map((s) => !!s.done).lastIndexOf(true); if (i < 0) i = L.sets.length - 1;
  const s = L.sets[i], from = (s.drops && s.drops[s.drops.length - 1]) || { reps: sv(s, 'reps'), kg: sv(s, 'kg') }, kg = num(from.kg) || 0;
  s.drops = (s.drops || []).concat([{ reps: from.reps || '', kg: kg ? Math.max(0.5, Math.round(kg * 0.8 * 2) / 2) : '' }]); render();
};
A.dropDel = (el) => { const s = UI.log.sets[Number(el.dataset.i)]; s.drops.splice(Number(el.dataset.n), 1); if (!s.drops.length) delete s.drops; render(); };
IN.dropField = (el) => { UI.log.sets[Number(el.dataset.i)].drops[Number(el.dataset.n)][el.dataset.k] = el.value; };
function dropRows(s, i) {
  return (s.drops || []).map((d, n) => `<tr class="drop"><td>↳</td><td><input class="input" inputmode="numeric" data-in="dropField" data-i="${i}" data-n="${n}" data-k="reps" value="${esc(d.reps)}" aria-label="${esc(t('reps'))}"></td><td><input class="input" inputmode="decimal" data-in="dropField" data-i="${i}" data-n="${n}" data-k="kg" value="${esc(inNum(d.kg))}" aria-label="${esc(t('kg'))}"></td><td class="tiny muted">${t('ds_s')}</td><td><button class="icon-btn sm" data-act="dropDel" data-i="${i}" data-n="${n}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></td></tr>`).join('');
}
const cleanDrops = (s) => (s.drops || []).filter((d) => num(d.reps) > 0).map((d) => ({ reps: num(d.reps), kg: num(d.kg) || 0 }));
/* kg × reps of a set's drops (reps alone when the whole exercise has no weight) */
const dropVol = (s, byKg) => (s.drops || []).reduce((a, d) => a + (byKg === false ? Number(d.reps) || 0 : (Number(d.kg) || 0) * (Number(d.reps) || 0)), 0);
const dropText = (s) => (s.drops || []).map((d) => '→' + (Number(d.kg) ? fmtS(d.kg, 2) + '×' : '') + d.reps).join('');

/* ---------- saving ---------- */
function logEntry(L) {
  const e = ex(L.exId), entry = { id: rid('w'), date: L.date || today(), exId: L.exId, dayIdx: L.dayIdx, feel: L.feel, comment: (L.comment || '').trim(), sets: [] };
  if (e.cat === 'cardio') {
    entry.dur = num(L.dur); entry.dist = num(L.dist);
    return entry.dur || entry.dist ? entry : null;
  }
  if (L.fo) entry.fo = L.fo; if (L.gr) entry.gr = L.gr;
  entry.sets = setsToSave(L).map((s) => {
    const x = { reps: num(sv(s, 'reps')), kg: num(sv(s, 'kg')) || 0, done: !!s.done }, r = num(s.rir), d = cleanDrops(s);
    if (r != null && r >= 0 && r <= 10) x.rir = r; if (d.length) x.drops = d; return x;
  });
  const w = (L.warm || []).filter((s) => s.done && num(s.reps) > 0).map((s) => ({ reps: num(s.reps), kg: num(s.kg) || 0 }));
  if (w.length) entry.warm = w;
  return entry.sets.length ? entry : null;
}
function putEntry(u, entry) {
  const old = logFor(u, entry.date, entry.dayIdx, entry.exId); // replaced in place: keeps its id (and its spot in the day's order)
  if (old) { entry.id = old.id; u.workouts = u.workouts.map((w) => (w === old ? entry : w)); } else u.workouts.push(entry);
}
/* saving one exercise of a superset also saves the partners that have ticked sets */
function ssSaveMates(u, L) {
  const m = /^p(\d+)_(\d+)$/.exec(L.key || ''), g = m && ssGroup(u, Number(m[1]), Number(m[2]), L.date); if (!g) return;
  const items = dayAt(u, Number(m[1]), L.date).items;
  g.forEach((k) => { if (k === Number(m[2])) return; const X = logUnstash('p' + m[1] + '_' + k, L.date, items[k].exId); if (X && X.sets.some((s) => s.done)) { const en = logEntry(X); if (en) { putEntry(u, en); logDrop(X); } } });
}
