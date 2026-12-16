/* brocoach — challenges: the coach starts one (30 days by default), people join with a nickname and collect up to
   10 points a day for showing up (food diary, training, steps, water). Kilos and calories never give points.
   Points are counted on the device from the person's own diary; the database caps them at 10 × days passed. */
'use strict';

const CH = { nick: '', timer: null, form: null, open: null };
const CH_PTS = [['food', 3], ['train', 3], ['steps', 2], ['water', 2]];
const chUid = (u) => (BACKEND ? u.uid : u.id);
const chEnd = (c) => addDays(c.start_day, c.days - 1); // last day
const chRowsOf = (id) => (S.chRows || []).filter((r) => r.challenge === id);
const chMine = (u, id) => (S.chRows || []).find((r) => r.challenge === id && r.uid === chUid(u)) || null;
/* 'soon' | 'on' | 'over' (results stay for 7 days) | 'old' */
function chState(c) { const td = today(), e = chEnd(c); return td < c.start_day ? 'soon' : td <= e ? 'on' : diffDays(td, e) <= 7 ? 'over' : 'old'; }
const chOrder = { on: 0, soon: 1, over: 2, old: 3 };
function chList() { return (S.challenges || []).slice().sort((a, b) => chOrder[chState(a)] - chOrder[chState(b)] || (a.start_day < b.start_day ? 1 : -1)); }

/* one day: { food, train, steps, water, total }. A planned rest day counts as training done; without a plan the day after a session does too */
function chDay(u, d) {
  const kc = dayTotals(u, d).kcal, food = !kc ? 0 : kc >= targets(u).kcal * 0.5 ? 3 : 1;
  const logs = dayLogs(u, d).length, hasPlan = prog(u).days.length > 0;
  const train = logs || (hasPlan ? planIdx(u, d) < 0 : dayLogs(u, addDays(d, -1)).length > 0) ? 3 : 0;
  const part = (v, g) => (v >= g ? 2 : v >= g / 2 ? 1 : 0), steps = part(stepsOn(u, d) || 0, stepGoal(u)), water = part(waterOn(u, d), waterGoal(u));
  return { food, train, steps, water, rest: !logs && !!train, total: food + train + steps + water };
}
function chSum(u, c) {
  const last = today() < chEnd(c) ? today() : chEnd(c); let points = 0, full = 0; const days = [];
  for (let d = c.start_day; d <= last; d = addDays(d, 1)) { const x = chDay(u, d); points += x.total; if (x.total >= 10) full += 1; days.push(Object.assign({ d }, x)); }
  return { points, full, days };
}
/* the table; the person's own row is always the live count */
function chBoard(c, u) {
  const rows = chRowsOf(c.id).map((r) => { if (!u || r.uid !== chUid(u)) return Object.assign({}, r); const s = chSum(u, c); return Object.assign({}, r, { points: s.points, full_days: s.full, me: true }); });
  rows.sort((a, b) => b.points - a.points || b.full_days - a.full_days || a.nick.localeCompare(b.nick));
  rows.forEach((r, i) => { r.rank = i && rows[i - 1].points === r.points && rows[i - 1].full_days === r.full_days ? rows[i - 1].rank : i + 1; });
  return rows;
}

/* ---------- database ---------- */
BE_MORE.push({
  load: async () => {
    const [a, b] = await Promise.all([BE.sb.from('challenges').select('id,title,note,start_day,days').order('start_day', { ascending: false }).limit(20), BE.sb.from('challenge_members').select('challenge,uid,nick,points,full_days')]);
    if (a.error || b.error) throw a.error || b.error;
    S.challenges = a.data || []; S.chRows = b.data || []; chLater(800);
  },
  reset: () => { S.challenges = []; S.chRows = []; clearTimeout(CH.timer); }
});
function chLater(ms) { if (!BACKEND || BE.role !== 'user') return; clearTimeout(CH.timer); CH.timer = setTimeout(chSync, ms || 1500); }
async function chSync() {
  const u = BE.role === 'user' ? me() : null; if (!u) return;
  for (const c of S.challenges || []) {
    const r = chMine(u, c.id); if (!r || today() < c.start_day || today() > addDays(chEnd(c), 1)) continue;
    const s = chSum(u, c); if (s.points === r.points && s.full === r.full_days) continue;
    try { const { error } = await BE.sb.from('challenge_members').update({ points: s.points, full_days: s.full }).eq('challenge', c.id).eq('uid', BE.uid); if (error) throw error; r.points = s.points; r.full_days = s.full; } catch (e) { console.warn('challenge', e); }
  }
}
/* every change goes through here: the table in the database, or the saved state when there is no backend */
async function chWrite(run, local) {
  if (BACKEND) { const { data, error } = await run(BE.sb); if (error) throw error; local(data); } else { local(null); save(); }
}

/* ---------- student ---------- */
const chDayNo = (c) => Math.min(c.days, diffDays(today(), c.start_day) + 1);
function chCard(u) {
  return chList().filter((c) => chState(c) !== 'old' && (chState(c) !== 'over' || chMine(u, c.id))).slice(0, 2).map((c) => {
    const st = chState(c), mine = chMine(u, c.id), head = `<div class="row between"><div class="row" style="gap:8px;min-width:0">${secIc('flame', 'ch')}<h3 class="serif" style="font-size:20px">${esc(c.title)}</h3></div><span class="pill">${st === 'on' ? t('ch_day', { n: chDayNo(c), d: c.days }) : st === 'soon' ? t('ch_starts', { d: fmtDate(c.start_day, { short: true }) }) : t('ch_over')}</span></div>`;
    if (!mine) return `<div class="card">${head}<p class="small muted" style="margin:8px 0 12px">${t('ch_pitch')}</p><div class="row" style="gap:8px"><button class="btn sm" data-act="chJoin" data-id="${c.id}">${t('ch_join')}</button><button class="btn sm line" data-act="go" data-to="#/challenge/${c.id}">${t('ch_more')}</button></div></div>`;
    if (st === 'soon') return `<div class="card tap" data-act="go" data-to="#/challenge/${c.id}">${head}<p class="small muted" style="margin:8px 0 0">${t('ch_joined', { n: esc(mine.nick) })}</p></div>`;
    const b = chBoard(c, u), r = b.find((x) => x.me), x = chDay(u, today());
    return `<div class="card tap" data-act="go" data-to="#/challenge/${c.id}">${head}<div class="ch-nums"><div><b class="num">${r.points}</b><span>${t('ch_points')}</span></div><div><b class="num">${r.rank}<small>/${b.length}</small></b><span>${t('ch_place')}</span></div>${st === 'on' ? `<div><b class="num">${x.total}<small>/10</small></b><span>${t('ch_today')}</span></div>` : `<div><b class="num">${r.full_days}</b><span>${t('ch_full')}</span></div>`}</div>${st === 'on' ? chTodayRow(x) : ''}</div>`;
  }).join('');
}
const CH_EMO = { food: '🍽️', train: '🏋️', steps: '👟', water: '💧' };
function chTodayRow(x) { return `<div class="ch-it">${CH_PTS.map(([k, m]) => `<span class="${x[k] >= m ? 'on' : x[k] ? 'half' : ''}">${CH_EMO[k]} ${x[k]}/${m}</span>`).join('')}</div>`; }
function scrChallenge(u, id) {
  const c = (S.challenges || []).find((x) => x.id === id) || chList()[0];
  if (!c) return `<div class="view"><div class="top"><button class="icon-btn" data-act="go" data-to="#/home">${ic('back')}</button></div><div class="empty">${t('ch_none')}</div></div>`;
  const st = chState(c), mine = chMine(u, c.id), x = chDay(u, today()), s = mine && st !== 'soon' ? chSum(u, c) : null;
  const GO = { food: ['go', '#/food'], train: ['go', '#/workout'], steps: ['goCardio', ''], water: ['waterLog', ''] };
  const rules = CH_PTS.map(([k, m]) => `<div class="list-item${mine && st === 'on' ? ' tap' : ''}"${mine && st === 'on' ? ` data-act="${GO[k][0]}" data-to="${GO[k][1]}"` : ''}><span class="cd-emo">${CH_EMO[k]}</span><div class="grow"><div style="font-weight:650">${t('ch_r_' + k)}</div><div class="tiny muted">${t(k === 'train' && mine && st === 'on' && x.rest ? 'ch_r_rest' : 'ch_s_' + k, { n: k === 'steps' ? fmtNum(stepGoal(u)) : k === 'water' ? fmtS(waterGoal(u) / 1000, 1) : '' })}</div></div><b class="num ch-p${mine && st === 'on' && x[k] >= m ? ' good-t' : ''}">${mine && st === 'on' ? `${x[k]}/${m}` : m}</b></div>`).join('');
  return `<div class="view"><div class="top row" style="gap:12px"><button class="icon-btn" data-act="go" data-to="#/home" aria-label="${esc(t('back'))}">${ic('back')}</button><div class="grow"><h1 class="serif" style="font-size:25px">${esc(c.title)}</h1><div class="small muted">${esc(fmtDate(c.start_day, { short: true }))} – ${esc(fmtDate(chEnd(c), { short: true }))} · ${st === 'on' ? t('ch_day', { n: chDayNo(c), d: c.days }) : st === 'soon' ? t('ch_starts', { d: fmtDate(c.start_day, { short: true }) }) : t('ch_over')}</div></div></div>
    ${c.note ? `<div class="card"><div class="label">${t('fromCoach')}</div><p style="margin:6px 0 0;white-space:pre-line">${esc(c.note)}</p></div>` : ''}
    ${!mine && st !== 'over' && st !== 'old' ? `<div class="card"><p class="small muted" style="margin:0 0 12px">${t('ch_pitch')}</p><button class="btn block" data-act="chJoin" data-id="${c.id}">${t('ch_join')}</button></div>` : ''}
    <div class="card"><div class="row between"><h3>${t(mine && st === 'on' ? 'ch_todayT' : 'ch_rules')}</h3>${mine && st === 'on' ? `<b class="num">${x.total}/10</b>` : ''}</div>${rules}<p class="tiny muted" style="margin:10px 0 0">${t('ch_noKg')}</p></div>
    ${s && s.days.length ? `<div class="card"><div class="row between"><h3>${t('ch_days')}</h3><span class="small muted">${t('ch_fullN', { n: s.full })}</span></div><div class="ch-cal">${Array.from({ length: c.days }, (_, i) => { const y = s.days[i]; return `<i class="${!y ? '' : y.total >= 10 ? 'p4' : y.total >= 7 ? 'p3' : y.total >= 4 ? 'p2' : y.total ? 'p1' : 'p0'}${y && y.d === today() ? ' now' : ''}">${y ? y.total : i + 1}</i>`; }).join('')}</div></div>` : ''}
    ${mine ? `<div class="card"><h3 style="margin-bottom:6px">${t('ch_table')}</h3>${chTable(chBoard(c, u))}<p class="tiny muted" style="margin:10px 0 0">${t('ch_nickNote')}</p></div>
    <div class="row" style="gap:8px;justify-content:center">${st === 'over' || st === 'old' ? '' : `<button class="btn sm ghost" data-act="chJoin" data-id="${c.id}">${t('ch_nickEdit')}</button><button class="btn sm line" data-act="chLeave" data-id="${c.id}">${t('ch_leave')}</button>`}</div>` : ''}</div>`;
}
function chTable(rows, real) {
  if (!rows.length) return `<p class="small muted">${t('ch_nobody')}</p>`;
  return rows.map((r) => `<div class="ch-r${r.me ? ' me' : ''}"><span class="ch-n num">${r.rank <= 3 && r.points ? ['🥇', '🥈', '🥉'][r.rank - 1] : r.rank}</span><div class="grow" style="min-width:0"><b>${esc(r.nick)}</b>${r.me ? ` <span class="tiny muted">${t('ch_you')}</span>` : ''}${real ? `<div class="tiny muted">${esc(real(r))}</div>` : ''}</div><span class="tiny muted">${t('ch_fullN', { n: r.full_days })}</span><b class="num">${r.points}</b></div>`).join('');
}
A.chJoin = (el) => {
  const u = me(), c = S.challenges.find((x) => x.id === el.dataset.id), mine = chMine(u, c.id);
  openSheet(`<h2 class="serif" style="margin:0 0 6px">${esc(c.title)}</h2><p class="small muted" style="margin:0 0 14px">${t('ch_nickSub')}</p>
    <label class="field"><span>${t('ch_nick')}</span><input class="input" id="ch-nick" maxlength="20" autocomplete="off" value="${esc(mine ? mine.nick : (u.profile.first || '').slice(0, 20))}"></label><div id="ch-err" class="err-text"></div>
    <button class="btn block" data-act="chJoinGo" data-id="${c.id}">${t(mine ? 'save' : 'ch_join')}</button>`);
};
A.chJoinGo = async (el) => {
  const u = me(), id = el.dataset.id, c = S.challenges.find((x) => x.id === id), nick = $('#ch-nick').value.trim().replace(/\s+/g, ' '), err = $('#ch-err'), mine = chMine(u, id);
  if (S.session.viaAdmin) return;
  if (nick.length < 2) { err.textContent = t('ch_errNick'); return; }
  if (!BACKEND && chRowsOf(id).some((r) => r.uid !== chUid(u) && r.nick.toLowerCase() === nick.toLowerCase())) { err.textContent = t('ch_errTaken'); return; }
  el.disabled = true;
  try {
    if (mine) await chWrite((sb) => sb.from('challenge_members').update({ nick }).eq('challenge', id).eq('uid', BE.uid), () => { mine.nick = nick; });
    else { const s = today() >= c.start_day ? chSum(u, c) : { points: 0, full: 0 }, row = { challenge: id, uid: chUid(u), nick, points: s.points, full_days: s.full };
      await chWrite((sb) => sb.from('challenge_members').insert(row), () => { S.chRows = (S.chRows || []).concat(row); });
      if (BACKEND) { const { data } = await BE.sb.from('challenge_members').select('challenge,uid,nick,points,full_days'); if (data) S.chRows = data; pushCoach('challenge', ''); pushFlush(); } }
    closeSheet(); toast(t(mine ? 'saved' : 'ch_welcome')); if (!mine) go('#/challenge/' + id); render();
  } catch (e) { el.disabled = false; err.textContent = t(e && e.code === '23505' ? 'ch_errTaken' : 'errNet'); }
};
A.chLeave = async (el) => {
  const u = me(), id = el.dataset.id; if (S.session.viaAdmin || !confirm(t('ch_leaveQ'))) return;
  try { await chWrite((sb) => sb.from('challenge_members').delete().eq('challenge', id).eq('uid', BE.uid), () => { S.chRows = S.chRows.filter((r) => !(r.challenge === id && r.uid === chUid(u))); }); go('#/home'); render(); } catch (e) { toast(t('errNet'), 'err'); }
};

/* ---------- coach ---------- */
function chAdmin() {
  const list = chList(), f = CH.form, who = (r) => { const u = S.users.find((x) => chUid(x) === r.uid); return u ? fullName(u) : '—'; };
  return `<div class="card"><div class="row between"><h3>${t('ch_coachT')}</h3>${f ? '' : `<button class="btn sm" data-act="chNew">${ic('plus', 'sm')} ${t('ch_new')}</button>`}</div><p class="small muted" style="margin:4px 0 10px">${t('ch_coachSub')}</p>
    ${f ? `<div class="warm-box"><label class="field"><span>${t('ch_name')}</span><input class="input" data-in="chF" data-k="title" maxlength="80" value="${esc(f.title)}"></label>
      <div class="field"><span>${t('ch_len')}</span><div class="chips">${[14, 21, 30, 60].map((n) => `<button class="chip${f.days === n ? ' on' : ''}" data-act="chLen" data-v="${n}">${n} ${plural(n, 'dayPl')}</button>`).join('')}</div></div>
      <label class="field"><span>${t('ch_start')}</span><input class="input" type="date" data-ch="chF" data-k="start_day" min="${today()}" value="${f.start_day}"></label>
      <label class="field"><span>${t('ch_noteT')}</span><textarea class="input" data-in="chF" data-k="note" maxlength="400" placeholder="${esc(t('ch_notePh'))}">${esc(f.note)}</textarea></label>
      <div class="consent" data-act="chAnn"><span class="check${f.ann ? ' on' : ''}">${ic('check', 'sm')}</span><span>${t('ch_ann')}</span></div>
      <div class="row" style="gap:8px"><button class="btn sm" data-act="chCreate">${t('ch_create')}</button><button class="btn sm line" data-act="chCancel">${t('cancel')}</button></div></div>` : ''}
    ${list.map((c) => { const st = chState(c), rows = chBoard(c), open = CH.open === c.id; return `<div class="au-row"><div class="row" style="gap:10px"><button class="link-plain grow" style="text-align:left" data-act="chOpen" data-id="${c.id}"><b>${esc(c.title)}</b><div class="tiny muted">${esc(fmtDate(c.start_day, { short: true }))} – ${esc(fmtDate(chEnd(c), { short: true }))} · ${t('ch_people', { n: rows.length })}</div></button><span class="pill${st === 'on' ? ' good' : ''}">${st === 'on' ? t('ch_day', { n: chDayNo(c), d: c.days }) : st === 'soon' ? t('bcScheduled') : t('bcEnded')}</span><button class="icon-btn sm" data-act="chDel" data-id="${c.id}" aria-label="${esc(t('delete'))}">${ic('trash', 'sm')}</button></div>${open ? `<div style="margin-top:8px">${c.note ? `<p class="small muted" style="white-space:pre-line">${esc(c.note)}</p>` : ''}${chTable(rows, who)}</div>` : ''}</div>`; }).join('') || (f ? '' : `<p class="small muted">${t('ch_noneYet')}</p>`)}</div>`;
}
A.chNew = () => { CH.form = { title: t('ch_defName', { n: 30 }), days: 30, start_day: addDays(today(), 1), note: '', ann: true }; render(); };
A.chCancel = () => { CH.form = null; render(); };
A.chLen = (el) => { const n = Number(el.dataset.v), f = CH.form; if (f.title === t('ch_defName', { n: f.days })) f.title = t('ch_defName', { n }); f.days = n; render(); };
A.chAnn = () => { CH.form.ann = !CH.form.ann; render(); };
A.chOpen = (el) => { CH.open = CH.open === el.dataset.id ? null : el.dataset.id; render(); };
IN.chF = (el) => { CH.form[el.dataset.k] = el.value; };
A.chCreate = async (el) => {
  const f = CH.form, title = f.title.trim(); if (title.length < 2 || !isIsoDate(f.start_day) || f.start_day < today()) return toast(t('errFill'), 'err');
  const row = { title, note: f.note.trim(), start_day: f.start_day, days: f.days }; el.disabled = true;
  try {
    await chWrite((sb) => sb.from('challenges').insert(row).select('id,title,note,start_day,days').single(), (d) => { S.challenges = [d || Object.assign({ id: rid('ch') }, row)].concat(S.challenges || []); });
    if (f.ann) { const text = t('ch_annText', { t: title, d: fmtDate(f.start_day) }); S.broadcasts.push({ id: rid('b'), text, image: null, audience: 'all', userId: null, promo: false, date: today(), days: 7 }); pushQueue({ action: 'send', kind: 'broadcast', text, route: '#/challenge', aud: 'all' }); save(); }
    CH.form = null; toast(t('saved')); render();
  } catch (e) { console.warn(e); el.disabled = false; toast(t('errNet'), 'err'); }
};
A.chDel = async (el) => {
  const id = el.dataset.id; if (!confirm(t('ch_delQ'))) return;
  try { await chWrite((sb) => sb.from('challenges').delete().eq('id', id), () => { S.challenges = S.challenges.filter((c) => c.id !== id); S.chRows = (S.chRows || []).filter((r) => r.challenge !== id); }); render(); } catch (e) { toast(t('errNet'), 'err'); }
};
