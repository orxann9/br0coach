/* br0coach — coach side: the weekly check-in review (everything about one week on one screen, with the reply next to it),
   the daily checklist editor (habits + supplements + step goal), lift charts and the weight-trend sheet. */
'use strict';

AD.rv = { off: 0, span: 7, rec: false, ciId: null, text: '', acts: {}, video: '', uid: null };
function rvState(u) { if (AD.rv.uid !== u.id) AD.rv = { off: 0, span: 7, rec: AD.rv.rec, ciId: null, text: '', acts: {}, video: '', uid: u.id }; return AD.rv; }
function rvCheckins(u) { return (u.checkins || []).filter((c) => c.date <= today()).slice().sort((a, b) => (a.date < b.date ? -1 : 1)); }
function rvCurrent(u) {
  const cis = rvCheckins(u), st = rvState(u);
  if (st.ciId) { const c = cis.find((x) => x.id === st.ciId); if (c) return c; }
  const pend = cis.filter((c) => c.status === 'pending');
  return pend[pend.length - 1] || cis[cis.length - 1] || null;
}
const GOAL_PILL = { lose: 'rv_cut', gain: 'rv_bulk', maintain: 'rv_maint' };

function auReview(u) {
  const st = rvState(u), c = rvCurrent(u), cis = rvCheckins(u);
  const base = c ? c.date : addDays(weekMon(today()), 6);
  const end = addDays(base, st.off * 7), start = addDays(end, -(st.span - 1));
  const days = rangeDays(start, st.span);
  const tg = targets(u), rec = st.rec;
  const num0 = c ? cis.indexOf(c) + 1 : 0;
  const prevCi = c ? cis[cis.indexOf(c) - 1] : cis[cis.length - 1];

  /* ---- summary cards ---- */
  const tr = trainSummary(u, days);
  const lw = liftWindow(u, start, end);
  const fcs = (u.formChecks || []).filter((x) => (x.at || '').slice(0, 10) >= start && (x.at || '').slice(0, 10) <= end);
  const steps = stepsAvg(u, days);
  const av = nutAvg(u, end, st.span);
  const hb = habitStats(u, days);
  const wt = weightTrend(u, 0);
  const wIn = weightsSorted(u).filter((w) => w.date >= start && w.date <= end);
  const wFrom = prevCi && prevCi.weight ? { kg: prevCi.weight, date: prevCi.date } : (weightsSorted(u)[0] || null);
  const wNow = c && c.weight ? c.weight : (wIn.length ? wIn[wIn.length - 1].kg : currentWeight(u));
  const card = (lab, body, cls, act) => `<div class="rvc ${cls || ''}${act ? ' tap' : ''}"${act ? ` data-act="${act}"` : ''}><div class="label">${lab}</div>${body}</div>`;
  const big = (a, b, unit) => `<div class="rvbig"><b class="num serif">${a}</b>${b != null ? `<span class="num">/${b}</span>` : ''} <span class="small muted">${unit || ''}</span></div>`;

  const trainCard = card(t('rv_training'), big(tr.done, tr.planned, t('rv_sessDone')) + `<div class="tiny muted">${tr.planned ? (tr.done === tr.planned ? t('rv_allDone') : t('rv_partMiss', { a: tr.partial, b: tr.planned - tr.done - tr.partial })) : t('rv_noPlan')}</div>`);
  const progCard = card(t('rv_progression'), big(lw.up, lw.compared || null, t('rv_liftsUp')) + (lw.top ? `<div class="tiny good-t">▲ ${esc(exName(ex(lw.top.id)))} ${fmtS(lw.top.ref.kg, 1)} → ${fmtS(lw.top.last.kg, 1)} ${t('kg')}</div>` : `<div class="tiny muted">${t('rv_noCompare')}</div>`) + (lw.list.some((x) => x.stalled) ? `<div class="tiny warn-t">${t('rv_stalls', { n: lw.list.filter((x) => x.stalled).length })}</div>` : ''));
  const formCard = card(t('rv_form'), big(fcs.length, null, t('rv_videos')) + `<div class="tiny muted">${fcs.length ? t('rv_waiting', { n: fcs.filter((x) => !x.reply).length }) : t('rv_noneSent')}</div>`, '', fcs.length ? 'rvToForm' : '');
  const stepCard = card(t('rv_steps'), steps.avg != null ? big(fmtNum(steps.avg), fmtNum(stepGoal(u)), '') + `<div class="tiny muted">${t('rv_stepDays', { a: steps.onTarget, b: steps.of })}</div>` : big('—', null, '') + `<div class="tiny muted">${t('rv_noSteps')}</div>`);
  const nutCard = card(t('rv_nutrition'), `<div class="row" style="gap:12px;align-items:center;margin-top:6px">${pctRing(av.kcal != null ? av.kcal / tg.kcal : 0, 56, av.kcal != null ? Math.round(av.kcal / tg.kcal * 100) + '%' : '—')}<div class="grow" style="min-width:0"><div class="row between"><span><b class="num serif" style="font-size:22px">${av.kcal != null ? fmtNum(av.kcal) : '—'}</b> <span class="small muted">/ ${fmtNum(tg.kcal)} ${t('kcal')}</span></span><span class="tiny muted">${t('rv_daysLogged', { a: av.logged, b: st.span })}</span></div>${macroRows({ p: av.p || 0, c: av.c || 0, f: av.f || 0, fib: av.fib || 0 }, tg, { fib: fibTarget(u), compact: true })}</div></div>`, 'wide2');
  const habCard = card(t('rv_checklist'), hb.items.length ? `<div class="tiny muted" style="position:absolute;right:14px;top:14px">${t('rv_overall', { n: Math.round((hb.pct || 0) * 100) })}</div>${hb.items.map((x) => `<div class="hbr"><span>${esc(x.h.name)}${x.h.dose ? ' <span class="faint">' + esc(x.h.dose) + '</span>' : ''}</span><span class="tr"><i style="width:${x.of ? (x.done / x.of * 100).toFixed(0) : 0}%"></i></span><b class="num tiny">${x.done}/${x.of}</b></div>`).join('')}` : `<div class="small muted" style="margin-top:6px">${t('hb_none')}</div><button class="btn sm ghost" style="margin-top:8px" data-act="auTab" data-v="habits">${ic('plus', 'sm')} ${t('hb_add')}</button>`, 'rel');
  const wDelta = wFrom && wNow ? wNow - wFrom.kg : null;
  const wCard = card(t('rv_weight'), big(fmtS(wNow, 1), null, t('kg')) + `<div class="tiny ${wDelta == null ? 'muted' : (u.profile.goal === 'gain' ? wDelta >= 0 : wDelta <= 0) ? 'good-t' : 'warn-t'}">${wDelta == null ? '—' : (wDelta > 0 ? '+' : '') + fmtS(wDelta, 1) + ' ' + t('kg') + ' ' + t('rv_since', { d: fmtDate(wFrom.date, { short: true }) })}</div>${spark(wt.pts.slice(-21).map((p) => p.y), 160, 36)}`, '', 'rvWeight');

  /* ---- biofeedback: latest answers + the trend over the last check-ins ---- */
  const bioKeys = CI_BIO;
  const recent = cis.filter((x) => !c || x.date <= c.date).slice(-7);
  const bio = bioKeys.filter((k) => recent.some((x) => x[k])).map((k) => `<div class="bio"><span>${t('sc_' + k)}</span>${spark(recent.map((x) => x[k] || null), 70, 20, 'sm')}<b class="num">${c && c[k] ? c[k] + '/5' : '—'}</b></div>`).join('');

  /* ---- reflections in the student's words ---- */
  const refl = c ? [['win', 'ci_win'], ['miss', 'ci_miss'], ['q', 'ci_q'], ['comment', 'comment']].filter((x) => c[x[0]]).map((x) => `<div class="refl"><div class="label">${t(x[1])}</div><div>“${esc(c[x[0]])}”</div></div>`).join('') : '';

  /* ---- photos ---- */
  const first = cis[0];
  const photos = c && c.photos && Object.keys(c.photos).length ? `<div class="cmp">${['front', 'side', 'back'].map((k) => c.photos[k] ? photoImg(c.photos[k]) : `<div class="ph">${t('ph_' + k)}</div>`).join('')}</div>${first && first !== c && first.photos && Object.keys(first.photos).length ? `<div class="tiny muted" style="margin:8px 0 6px">${t('rv_vsFirst', { d: fmtDate(first.date, { short: true }) })}</div><div class="cmp">${['front', 'side', 'back'].map((k) => first.photos[k] ? photoImg(first.photos[k]) : `<div class="ph">—</div>`).join('')}</div>` : ''}` : '';

  /* ---- meal plan adherence, slot by slot ---- */
  const hasMenu = MEALS.some((m) => days.some((d) => { const mn = menuFor(u, d); return mn && (mn[m] || []).length; }));
  const mealGrid = hasMenu ? `<div class="mgrid"><span></span>${MEALS.map((m) => `<span class="tiny muted">${t('meal_' + m)}</span>`).join('')}${days.map((d) => `<span class="tiny muted">${tArr('wdShort')[weekday(d)]} ${Number(d.slice(8))}</span>${MEALS.map((m) => { const s = mealSlot(u, d, m); return `<span class="ms ms-${s}" title="${esc(t('msl_' + s))}">${MS_ICON[s]}</span>`; }).join('')}`).join('')}</div><div class="glance-leg">${['all', 'part', 'swap', 'other', 'skip', 'none'].map((s) => `<span><span class="ms ms-${s} mini">${MS_ICON[s]}</span>${t('msl_' + s)}</span>`).join('')}</div>` : '';

  /* ---- every lift trained this window ---- */
  const lifts = lw.list.length ? `<table class="tbl small lifts"><thead><tr><th>${t('exercise')}</th><th>${t('rv_best')}</th><th>${t('rv_change')}</th><th></th></tr></thead><tbody>${lw.list.map((x) => `<tr class="tap" data-act="rvLift" data-id="${x.id}"><td><b>${esc(exName(ex(x.id)))}</b></td><td class="num">${fmtS(x.last.kg, 1)} × ${x.last.reps}</td><td class="num ${x.up ? 'good' : ''}">${x.ref ? (x.up ? '▲ ' : '') + fmtS(x.ref.kg, 1) + '×' + x.ref.reps + ' → ' + fmtS(x.last.kg, 1) + '×' + x.last.reps : '<span class="faint">' + t('rv_first') + '</span>'}</td><td>${x.stalled ? '<span class="pill warn">' + t('rv_stall') + '</span>' : ''}</td></tr>`).join('')}</tbody></table>` : `<p class="small muted">${t('rv_noLifts')}</p>`;

  /* ---- response panel ---- */
  const reviewed = c && c.status !== 'pending';
  const nextU = rvNextStudent(u);
  const actBtns = [['macros', 'refresh', 'rv_aMacros'], ['program', 'dumbbell', 'rv_aProgram'], ['photos', 'image', 'rv_aPhotos']];
  const resp = c ? (reviewed && !st.edit ? `<div class="rv-done"><span class="pill good">${ic('check', 'sm')} ${t('ciReviewed')}</span>${c.reply ? `<div class="reco" style="margin-top:10px"><div class="l2">${t('yourReply')}</div><div style="margin-top:3px;white-space:pre-wrap">${esc(c.reply)}</div></div>` : ''}${(c.actions || []).length ? `<div class="chips" style="margin-top:8px">${c.actions.map((a) => `<span class="chip on sm">${t('rv_a' + a[0].toUpperCase() + a.slice(1))}</span>`).join('')}</div>` : ''}${c.video ? `<a class="link small" href="${esc(c.video)}" target="_blank" rel="noopener">${ic('play', 'sm')} ${t('rv_video')}</a>` : ''}<button class="btn sm ghost" style="margin-top:10px" data-act="rvEdit">${ic('edit', 'sm')} ${t('edit')}</button></div>`
    : `<div class="field" style="margin:0"><span>${t('rv_yourReply')}</span><textarea class="input" id="rv-text" data-in="rvText" style="min-height:120px" placeholder="${esc(t('rv_replyPh', { name: u.profile.first || '' }))}">${esc(st.text)}</textarea></div>
      <div class="tiny muted" style="margin:10px 0 6px">${t('rv_attach')}</div>
      <div class="chips">${actBtns.map((a) => `<button class="chip${st.acts[a[0]] ? ' on' : ''}" data-act="rvAct" data-v="${a[0]}">${ic(a[1], 'sm')} ${t(a[2])}</button>`).join('')}</div>
      <div class="tiny muted" style="margin:12px 0 6px">${t('rv_videoLink')}</div>
      <input class="input" data-in="rvVideo" value="${esc(st.video)}" placeholder="https://loom.com/share/…" inputmode="url">
      <div class="tiny faint" style="margin-top:6px">${t('rv_videoHint')}</div>
      <button class="btn block" style="margin-top:14px" data-act="rvSend">${ic('send', 'sm')} ${t('rv_send')}</button>
      <div class="tiny faint" style="text-align:center;margin-top:8px">${t('rv_nothingSends')}</div>`) : `<p class="small muted">${t('rv_noCi')}</p>`;
  const msgs = (u.chat || []).slice(-6);
  const chat = `<div class="rv-chat">${msgs.length ? msgs.map((m) => `<div class="msg ${m.from === 'c' ? 'me' : 'them'}">${esc(m.text)}<span class="tm">${esc(fmtDate(m.at.slice(0, 10), { short: true }))} ${fmtTime(m.at)}</span></div>`).join('') : `<div class="small muted">${t('chatEmpty')}</div>`}</div>
    <div class="composer" style="position:static;margin-top:8px"><input id="achat-in" placeholder="${esc(t('typeMsg'))}" data-enter="admSend" autocomplete="off"><button class="icon-btn dark sm" data-act="admSend">${ic('send', 'sm')}</button></div>`;

  return `<div class="rv">
    <div class="rv-head"><div class="grow" style="min-width:0"><div class="row" style="gap:8px;flex-wrap:wrap"><h2 class="serif">${esc(fullName(u))}</h2><span class="pill">${t(GOAL_PILL[u.profile.goal] || 'rv_maint')}</span>${prog(u).days.length ? `<span class="tiny muted">${esc(prog(u).days.map((d, i) => dayTitle(d, i)).slice(0, 3).join(' · '))}</span>` : ''}</div>
      <div class="small muted">${c ? t('rv_submitted', { d: fmtDate(c.date, { short: true }), n: num0, a: fmtDate(start, { short: true }), b: fmtDate(end, { short: true }) }) : t('rv_noCiYet')}${rec ? '' : ' · ' + esc(contactOf(u))}</div></div>
      <div class="row" style="gap:6px;flex-wrap:wrap"><button class="chip${rec ? ' on' : ''}" data-act="rvRec">${ic(rec ? 'eyeOff' : 'eye', 'sm')} ${t(rec ? 'rv_recOn' : 'rv_recOff')}</button>
        ${cis.length > 1 ? `<select class="input sm-sel" data-ch="rvCi">${cis.slice().reverse().map((x) => `<option value="${x.id}"${c && x.id === c.id ? ' selected' : ''}>${t('rv_ciN', { n: cis.indexOf(x) + 1 })} · ${esc(fmtDate(x.date, { short: true }))}${x.status === 'pending' ? ' •' : ''}</option>`).join('')}</select>` : ''}
        ${c && !reviewed ? `<button class="btn sm ghost" data-act="rvMark">${ic('check', 'sm')} ${t('rv_mark')}</button>` : ''}
        ${nextU ? `<button class="btn sm" data-act="go" data-to="#/admin/u/${nextU.id}">${t('rv_next', { name: esc(nextU.profile.first || nextU.id) })} ${ic('chev', 'sm')}</button>` : ''}</div></div>
    <div class="rv-grid"><div class="rv-main">
      <div class="card"><div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:10px"><div class="row" style="gap:6px"><h3 class="serif" style="font-size:20px">${esc(fmtDate(start, { short: true }))} – ${esc(fmtDate(end, { short: true }))}</h3><button class="icon-btn sm" data-act="rvOff" data-v="-1">${ic('chevL', 'sm')}</button><button class="icon-btn sm" data-act="rvOff" data-v="1"${st.off >= 0 && !c ? '' : ''}>${ic('chev', 'sm')}</button>${st.off ? `<button class="link tiny" data-act="rvOff" data-v="0">${t('rv_thisCi')}</button>` : ''}</div>
        <div class="seg sm">${[[7, t('rv_7d')], [14, t('rv_2w')], [28, t('rv_4w')]].map((x) => `<button class="${st.span === x[0] ? 'on' : ''}" data-act="rvSpan" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>
        ${weekGlance(u, start, st.span)}</div>
      <div class="rv-cards">${trainCard}${progCard}${formCard}${stepCard}${nutCard}${habCard}${wCard}</div>
      ${bio ? `<div class="card"><div class="row between"><h3 class="serif">${t('rv_bio')}</h3><span class="tiny muted">${t('rv_bioTrend', { n: recent.length })}</span></div><div style="margin-top:8px">${bio}</div>${rec ? `<div class="tiny faint" style="margin-top:6px">${t('rv_recNote')}</div>` : ''}</div>` : ''}
      ${refl && !rec ? `<div class="card"><h3 class="serif">${t('rv_reflections', { name: esc(u.profile.first || '') })}</h3>${refl}</div>` : ''}
      ${c ? `<div class="card"><h3 class="serif">${photos ? t('rv_photos') : t('rv_noPhotos')}</h3>${photos ? '<div style="margin-top:10px">' + photos + '</div>' : ''}</div>` : ''}
      ${hasMenu ? `<div class="card"><h3 class="serif">${t('rv_mealAdh')}</h3><div style="margin-top:10px">${mealGrid}</div></div>` : ''}
      <div class="card"><div class="row between"><h3 class="serif">${t('rv_lifts')}</h3><span class="tiny muted">${t('rv_liftsHint')}</span></div><div style="margin-top:8px;overflow-x:auto">${lifts}</div></div>
    </div><div class="rv-side">
      <div class="card rv-resp"><h3 class="serif" style="font-size:22px;margin-bottom:12px">${t('rv_response')}</h3>${resp}</div>
      <div class="card"><h3 class="serif" style="margin-bottom:8px">${t('rv_msgs', { name: esc(u.profile.first || '') })}</h3>${chat}</div>
    </div></div></div>`;
}
/* the next student whose check-in is waiting (alphabetical, after this one; wraps around) */
function rvNextStudent(u) {
  const list = S.users.filter((x) => !x.hidden && x.id !== u.id && (x.checkins || []).some((c) => c.status === 'pending' && c.date <= today())).sort((a, b) => fullName(a).localeCompare(fullName(b)));
  return list.find((x) => fullName(x).localeCompare(fullName(u)) > 0) || list[0] || null;
}
A.rvOff = (el) => { const st = AD.rv, v = Number(el.dataset.v); st.off = v === 0 ? 0 : st.off + v; render(); };
A.rvSpan = (el) => { AD.rv.span = Number(el.dataset.v); render(); };
A.rvRec = () => { AD.rv.rec = !AD.rv.rec; toast(t(AD.rv.rec ? 'rv_recOnT' : 'rv_recOffT')); render(); };
IN.rvCi = (el) => { AD.rv.ciId = el.value; AD.rv.off = 0; AD.rv.edit = false; render(); };
IN.rvText = (el) => { AD.rv.text = el.value; };
IN.rvVideo = (el) => { AD.rv.video = el.value; };
A.rvAct = (el) => { const k = el.dataset.v; AD.rv.acts[k] = !AD.rv.acts[k]; el.classList.toggle('on', AD.rv.acts[k]); };
A.rvEdit = () => { const u = curUser(), c = rvCurrent(u); if (!c) return; Object.assign(AD.rv, { edit: true, text: c.reply || '', video: c.video || '', acts: (c.actions || []).reduce((o, a) => { o[a] = true; return o; }, {}) }); render(); };
A.rvToForm = () => { AD.utab = 'form'; render(); };
function rvClose(u, c, reply, acts, video) {
  c.reply = reply; c.actions = acts; c.video = video || ''; c.reviewed = true; c.status = 'reviewed'; c.replyAt = today();
  if (reply || video) u.chat.push({ from: 'c', text: (reply ? reply : '') + (video ? (reply ? '\n' : '') + video : ''), at: new Date().toISOString() });
  pushNote(u, { kind: 'checkin', tkey: 'nfCiReply', route: '#/checkin' }, reply);
}
A.rvSend = () => {
  const u = curUser(), c = rvCurrent(u), st = AD.rv; if (!c) return;
  const reply = (st.text || '').trim(), video = (st.video || '').trim();
  const acts = Object.keys(st.acts).filter((k) => st.acts[k]);
  if (!reply && !acts.length && !video) return toast(t('errFill'), 'err');
  if (video && !/^https?:\/\/\S+$/i.test(video)) return toast(t('rv_badLink'), 'err');
  rvClose(u, c, reply, acts, video);
  Object.assign(st, { text: '', acts: {}, video: '', edit: false });
  save(); toast(t('replySent'));
  if (acts.includes('macros')) AD.utab = 'calories'; else if (acts.includes('program')) AD.utab = 'program';
  render();
};
A.rvMark = () => { const u = curUser(), c = rvCurrent(u); if (!c) return; rvClose(u, c, c.reply || '', c.actions || [], c.video || ''); save(); toast(t('rv_marked')); render(); };
A.rvLift = (el) => {
  const u = curUser() || me(), id = el.dataset.id, e = ex(id); const ss = liftSessions(u, id);
  const it = prog(u).days.map((d) => d.items.find((x) => x.exId === id)).find(Boolean);
  const presc = it ? it.repMin + '–' + it.repMax + (it.rir != null && it.rir !== '' ? ' @ ' + it.rir : '') : '';
  const best = ss.slice().sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
  openSheet(`<h2 class="serif" style="margin-bottom:2px">${esc(exName(e))}</h2><div class="small muted" style="margin-bottom:12px">${t('rv_liftSub', { n: ss.length })}${liftStalled(ss) ? ' · <span class="warn-t">' + t('rv_stall') + '</span>' : ''}</div>
    <div class="card" style="margin:0 0 12px">${liftChart(ss.slice(-12), presc)}</div>
    ${best ? `<div class="row between small"><span class="muted">${t('rv_bestEver')}</span><b class="num">${fmtS(best.kg, 1)} ${t('kg')} × ${best.reps}</b></div><div class="row between small" style="margin-top:4px"><span class="muted">${t('rv_sinceFirst')}</span><b class="num">${ss.length > 1 ? (ss[ss.length - 1].kg - ss[0].kg >= 0 ? '+' : '') + fmtS(ss[ss.length - 1].kg - ss[0].kg, 1) + ' ' + t('kg') : '—'}</b></div>` : ''}
    <div class="label" style="margin:16px 0 6px">${t('rv_sessions')}</div>
    ${ss.slice().reverse().slice(0, 12).map((s) => `<div class="row between small" style="padding:7px 0;border-bottom:1px solid var(--line-2)"><span>${esc(fmtDate(s.date, { short: true }))}${s.tag ? ` <span class="tagp ${s.tag}">${t(s.tag === 'load' ? 'rv_loadUp' : 'rv_repsUp')}</span>` : ''}</span><span class="num muted">${(s.sets || []).map((x) => fmtS(x.kg, 1) + '×' + x.reps + (x.rir != null && x.rir !== '' ? '@' + x.rir : '')).join(', ')}</span></div>`).join('')}`);
};
A.rvWeight = () => { UI.wtRange = UI.wtRange || 90; openSheet(weightSheet(curUser() || me()), { wide: true }); };
A.wtRange = (el) => { UI.wtRange = Number(el.dataset.v); setSheet(weightSheet(curUser() || me())); };
function weightSheet(u) {
  const r = UI.wtRange || 90, tr = weightTrend(u, r || 0);
  return `<div class="row between" style="gap:8px;flex-wrap:wrap;margin-bottom:12px"><h2 class="serif">${t('rv_weighIns')}</h2><div class="seg sm">${[[7, '7' + t('in_d')], [30, '30' + t('in_d')], [90, '90' + t('in_d')], [0, t('all')]].map((x) => `<button class="${r === x[0] ? 'on' : ''}" data-act="wtRange" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>
    <div class="ins-grid" style="margin-bottom:12px"><div><div class="tiny muted">${t('rv_wkRate')}</div><b class="num">${tr.weekly != null ? (tr.weekly > 0 ? '+' : '') + fmtS(tr.weekly, 2) + ' ' + t('kg') : '—'}</b>${tr.weekly == null ? `<div class="tiny faint">${t('rv_wkRateNo')}</div>` : ''}</div>
      <div><div class="tiny muted">${t('rv_changeRange')}</div><b class="num">${tr.change != null ? (tr.change > 0 ? '+' : '') + fmtS(tr.change, 1) + ' ' + t('kg') : '—'}</b><div class="tiny faint">${t('rv_trendNote')}</div></div>
      <div><div class="tiny muted">${t('rv_weighInsN')}</div><b class="num">${tr.n}</b>${tr.lastDate ? `<div class="tiny faint">${t('rv_lastAt', { d: fmtDate(tr.lastDate, { short: true }) })}</div>` : ''}</div></div>
    <div class="card" style="margin:0">${weightChart(tr)}</div>`;
}

/* =================== daily checklist (habits / supplements) =================== */
const HB_PRESETS = [['hb_p_creatine', '5 q'], ['hb_p_d3', '2000 IU'], ['hb_p_mg', '200 mq'], ['hb_p_omega', '2 q'], ['hb_p_water', '2–3 L'], ['hb_p_sleep', '7–9 saat'], ['hb_p_veg', '400 q']];
const HB_MICRO = { ca: ['hb_s_ca', '500 mq'], vD: ['hb_p_d3', '2000 IU'], fe: ['hb_s_fe', ''], b12: ['hb_s_b12', '250 µq'], mg: ['hb_p_mg', '200 mq'], vC: ['hb_s_c', '250 mq'], vA: ['hb_s_veg', '1 porsiya'], k: ['hb_s_k', '1 porsiya'] };
function auHabits(u) {
  const hs = u.habits || [];
  const days = rangeDays(addDays(today(), -6), 7), stx = habitStats(u, days);
  return `<div class="card" style="max-width:760px"><div class="row between"><div><h3 class="serif" style="font-size:20px">${t('hb_title')}</h3><div class="small muted">${t('hb_sub')}</div></div>${stx.pct != null ? pctRing(stx.pct, 52) : ''}</div>
    <div style="margin-top:14px">${hs.length ? hs.map((h, i) => `<div class="hb-ed"><input class="input" data-ch="hbSet" data-i="${i}" data-k="name" value="${esc(h.name)}" placeholder="${esc(t('hb_name'))}"><input class="input" data-ch="hbSet" data-i="${i}" data-k="dose" value="${esc(h.dose || '')}" placeholder="${esc(t('hb_dose'))}"><span class="tiny muted num">${stx.items[i] ? stx.items[i].done + '/' + stx.items[i].of : ''}</span><button class="icon-btn sm" data-act="hbDel" data-i="${i}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`).join('') : `<p class="small muted">${t('hb_none')}</p>`}</div>
    <button class="btn sm" style="margin-top:6px" data-act="hbAdd">${ic('plus', 'sm')} ${t('hb_add')}</button>
    <div class="label" style="margin:18px 0 8px">${t('hb_presets')}</div>
    <div class="chips">${HB_PRESETS.map((p) => `<button class="chip" data-act="hbPreset" data-k="${p[0]}" data-d="${esc(p[1])}">${ic('plus', 'sm')} ${t(p[0])}</button>`).join('')}</div>
    <div class="sep"></div>
    <label class="field" style="max-width:260px"><span>${t('hb_stepGoal')}</span><input class="input" inputmode="numeric" data-ch="hbSteps" value="${stepGoal(u)}"></label>
    <p class="tiny muted" style="margin:0">${t('hb_note')}</p></div>`;
}
function hbPush(u, name, dose) {
  u.habits = u.habits || [];
  if (u.habits.some((h) => normSearch(h.name) === normSearch(name))) return false;
  u.habits.push({ id: rid('h'), name, dose: dose || '' }); return true;
}
A.hbAdd = () => { const u = curUser(); u.habits = u.habits || []; u.habits.push({ id: rid('h'), name: '', dose: '' }); save(); render(); setTimeout(() => { const ins = $$('.hb-ed input[data-k="name"]'); if (ins.length) ins[ins.length - 1].focus(); }, 40); };
A.hbDel = (el) => { const u = curUser(); u.habits.splice(Number(el.dataset.i), 1); save(); render(); };
A.hbPreset = (el) => { const u = curUser(); if (hbPush(u, t(el.dataset.k), el.dataset.d)) { save(); toast(t('saved')); render(); } else toast(t('hb_exists')); };
A.hbSuggest = (el) => { const u = curUser(); if (!u) return; const s = HB_MICRO[el.dataset.k]; if (!s) return; if (hbPush(u, t(s[0]), s[1])) { save(); toast(t('hb_added', { n: t(s[0]) })); render(); } else toast(t('hb_exists')); };
IN.hbSet = (el) => { const u = curUser(), h = u.habits[Number(el.dataset.i)]; if (!h) return; h[el.dataset.k] = el.value.trim(); save(); };
IN.hbSteps = (el) => { const u = curUser(), v = Math.round(num(el.value) || 0); u.stepGoal = v >= 1000 && v <= 50000 ? v : null; save(); toast(t('saved')); };

/* =================== nutrition insights for the coach =================== */
function auInsights(u) {
  UI.cIns = UI.cIns || { days: 7, key: 'kcal' };
  UI.balOff = UI.balOff || 0;
  return `<div class="ins-2col"><div>${insightsHtml(u, UI.cIns, { act: 'cInsDays', keyAct: 'cInsKey', coach: true })}</div><div>${balanceCard(u, addDays(weekMon(today()), -7 * UI.balOff), { nav: true, note: true })}${weekTable(u, 8)}</div></div>`;
}
A.cInsDays = (el) => { UI.cIns.days = Number(el.dataset.v); render(); };
A.cInsKey = (el) => { UI.cIns.key = el.dataset.v; render(); };

/* ---------- meal-plan slots: what happened with each planned meal ---------- */
const MS_ICON = { all: '✓', part: '½', swap: '⇄', other: '＋', skip: '✕', none: '·', free: '' };
function mealSlot(u, d, m) {
  const mn = menuFor(u, d), items = mn ? (mn[m] || []) : [];
  if (!items.length) return 'free';
  const out = u.mealOut && u.mealOut[d] && u.mealOut[d][m];
  if (out && out.k === 'skip') return 'skip';
  if (out && out.k === 'other') return 'other';
  if (out && out.k === 'swap') return 'swap';
  const ch = (u.menuChecks && u.menuChecks[d]) || {};
  const n = items.filter((it, i) => ch[m + ':' + i]).length;
  if (!n) return 'none';
  const exact = items.every((it, i) => ch[m + ':' + i] === true);
  return n === items.length && exact ? 'all' : 'part';
}

/* ---------- coach: two sessions side by side (e.g. last week's Upper A vs this week's Upper B) ----------
   Each exercise shows both sessions' sets, the change in top weight, reps and volume as +/- pills,
   and a small chart of that lift across recent sessions with the two compared ones marked. */
function sessionsOf(u) {
  const by = {};
  (u.workouts || []).filter((w) => w.date <= today() && (w.sets || []).length).forEach((w) => { const k = w.date + '|' + (w.dayIdx == null ? 'x' : w.dayIdx); (by[k] = by[k] || { key: k, date: w.date, dayIdx: w.dayIdx, ws: [] }).ws.push(w); });
  return Object.values(by).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
function sessName(u, s) { const d = s.dayIdx != null && prog(u).days[s.dayIdx]; return d ? dayTitle(d, s.dayIdx) : t('lc_free'); }
function sessStats(ws) { return { sets: sum(ws.map((w) => (w.sets || []).length)), reps: sum(ws.map((w) => sum((w.sets || []).map((x) => Number(x.reps) || 0)))), vol: sum(ws.map(logVolume)) }; }
function dPill(v, unit, dg) {
  if (v == null) return '<span class="dp none">—</span>';
  if (Math.abs(v) < (dg ? 0.05 : 0.5)) return '<span class="dp eq">0</span>';
  return `<span class="dp ${v > 0 ? 'up' : 'dn'}">${v > 0 ? '+' : '−'}${dg ? fmtS(Math.abs(v), dg) : fmtNum(Math.abs(v))}${unit ? ' ' + unit : ''}</span>`;
}
/* history spark for one lift: top weight (or reps for bodyweight) per session, A and B marked */
function liftSpark(u, exId, dA, dB) {
  const hist = (u.workouts || []).filter((w) => w.exId === exId && w.date <= today() && (w.sets || []).length).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(-10);
  if (hist.length < 2) return '<span class="tiny faint">—</span>';
  const kgMode = hist.some((w) => (bestSet(w) || {}).kg > 0);
  const vals = hist.map((w) => { const b = bestSet(w) || {}; return kgMode ? Number(b.kg) || 0 : sum((w.sets || []).map((x) => Number(x.reps) || 0)); });
  const W = 96, H = 30, mn = Math.min(...vals), mx = Math.max(...vals), rg = mx - mn || 1;
  const X = (i) => 3 + i / (vals.length - 1) * (W - 6), Y = (v) => H - 4 - (v - mn) / rg * (H - 8);
  const dots = hist.map((w, i) => (w.date === dA || w.date === dB ? `<circle class="${w.date === dB ? 'b' : 'a'}" cx="${X(i).toFixed(1)}" cy="${Y(vals[i]).toFixed(1)}" r="3"/>` : '')).join('');
  return `<svg class="lspark" viewBox="0 0 ${W} ${H}"><polyline points="${vals.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')}"/>${dots}</svg>`;
}
function auLogCmp(u) {
  const ss = sessionsOf(u);
  if (ss.length < 2) return `<div class="card"><div class="empty">${t('lc_need2')}</div></div>`;
  AD.lc = AD.lc || {};
  let B = ss.find((s) => s.key === AD.lc.b) || ss[0];
  let A = ss.find((s) => s.key === AD.lc.a && s.key !== B.key);
  if (!A) { const iB = ss.indexOf(B); A = (AD.lc.same !== false && ss.slice(iB + 1).find((s) => s.dayIdx != null && s.dayIdx === B.dayIdx)) || ss[iB + 1] || ss.find((s) => s !== B); }
  const opts = (sel) => ss.map((s) => `<option value="${esc(s.key)}"${s.key === sel.key ? ' selected' : ''}>${esc(fmtDate(s.date, { short: true }))} · ${esc(sessName(u, s))}</option>`).join('');
  const sa = sessStats(A.ws), sb = sessStats(B.ws);
  const ids = []; B.ws.concat(A.ws).forEach((w) => { if (!ids.includes(w.exId)) ids.push(w.exId); });
  const rows = ids.map((id) => {
    const wa = A.ws.find((w) => w.exId === id), wb = B.ws.find((w) => w.exId === id), e = ex(id) || {};
    const ba = wa && bestSet(wa), bb = wb && bestSet(wb);
    const ra = wa ? sum(wa.sets.map((x) => Number(x.reps) || 0)) : null, rb = wb ? sum(wb.sets.map((x) => Number(x.reps) || 0)) : null;
    const both = wa && wb;
    return `<div class="lc-row${both ? '' : ' solo'}"><div class="lc-ex">${exImg(e)}<div style="min-width:0"><b>${esc(exName(e))}</b>${both ? '' : `<div class="tiny muted">${t(wa ? 'lc_onlyA' : 'lc_onlyB')}</div>`}</div></div>
      <div class="lc-s a" data-l="${esc(fmtDate(A.date, { short: true }))}">${wa ? `<div class="set-chips">${setChips(wa)}</div>` : '<span class="tiny faint">—</span>'}</div>
      <div class="lc-s b" data-l="${esc(fmtDate(B.date, { short: true }))}">${wb ? `<div class="set-chips">${setChips(wb)}</div>` : '<span class="tiny faint">—</span>'}</div>
      <div class="lc-d"><span class="tiny muted">${t('lc_top')}</span>${both && ba && bb && (Number(ba.kg) || Number(bb.kg)) ? dPill((Number(bb.kg) || 0) - (Number(ba.kg) || 0), t('kg'), 2) : dPill(null)}
        <span class="tiny muted">${t('lc_reps')}</span>${both ? dPill(rb - ra) : dPill(null)}
        <span class="tiny muted">${t('lc_vol')}</span>${both && varKey(wa) === varKey(wb) ? (() => { const d = progDelta(wb, wa); return dPill(d ? d.raw : null, '%', 1); })() : dPill(null)}</div>
      <div class="lc-c">${liftSpark(u, id, A.date, B.date)}</div></div>`;
  }).join('');
  const sum3 = (lab, a, b, unit) => `<div class="lc-t"><span>${lab}</span><div class="num"><span class="faint">${fmtNum(a)}</span> → <b>${fmtNum(b)}</b></div>${dPill(b - a, unit)}</div>`;
  return `<div class="card lc">
    <div class="lc-pick"><label class="field" style="margin:0"><span><i class="lc-dot a"></i>${t('lc_a')}</span><select class="input" data-ch="lcA">${opts(A)}</select></label>
      <label class="field" style="margin:0"><span><i class="lc-dot b"></i>${t('lc_b')}</span><select class="input" data-ch="lcB">${opts(B)}</select></label></div>
    <div class="chips" style="margin:10px 0 4px"><button class="chip sm${AD.lc.same !== false && !AD.lc.a ? ' on' : ''}" data-act="lcQuick" data-v="same">${t('lc_same')}</button><button class="chip sm${AD.lc.same === false && !AD.lc.a ? ' on' : ''}" data-act="lcQuick" data-v="prev">${t('lc_prev')}</button></div>
    <div class="lc-tot">${(() => { const ds = ids.map((id) => { const x = A.ws.find((w) => w.exId === id), y = B.ws.find((w) => w.exId === id); return x && y && varKey(x) === varKey(y) ? progDelta(y, x) : null; }).filter(Boolean); return `<div class="lc-t"><span>${t('pd_tot2')}</span><div class="num"><span class="faint">${fmtNum(sa.vol)} → ${fmtNum(sb.vol)} ${t('kg')}</span></div>${dPill(ds.length ? avg(ds.map((d) => d.eff)) : null, '%', 1)}</div>`; })()}${sum3(t('statReps'), sa.reps, sb.reps)}${sum3(t('statSets'), sa.sets, sb.sets)}</div>
    <div class="lc-head"><span>${t('lc_ex')}</span><span><i class="lc-dot a"></i>${esc(fmtDate(A.date, { short: true }))} · ${esc(sessName(u, A))}</span><span><i class="lc-dot b"></i>${esc(fmtDate(B.date, { short: true }))} · ${esc(sessName(u, B))}</span><span>${t('lc_change')}</span><span>${t('lc_trend')}</span></div>
    ${rows}
    <p class="tiny muted" style="margin:10px 0 0">${t('lc_note')}</p></div>`;
}
IN.lcA = (el) => { AD.lc = AD.lc || {}; AD.lc.a = el.value; render(); };
IN.lcB = (el) => { AD.lc = AD.lc || {}; AD.lc.b = el.value; AD.lc.a = null; render(); };
A.lcQuick = (el) => { AD.lc = { b: (AD.lc || {}).b, same: el.dataset.v === 'same' }; render(); };
