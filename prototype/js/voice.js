/* br0coach — log food by voice: speech → text (editable) → foods + amounts (editable) → added to a meal.
   Recognition: the browser's SpeechRecognition (Chrome/Android, Safari). Where it is missing, the same sheet works
   with typing or the keyboard's own dictation button. Parsing is local: numbers (digits or words in az/ru/en),
   units (g, kg, ml, piece, cup, spoon, portion…) and the food name matched with searchFoods(). */
'use strict';

const VF_LANGS = { az: 'az-AZ', ru: 'ru-RU', en: 'en-US' };
const VF_NUM = {
  // az
  'bir': 1, 'iki': 2, 'üç': 3, 'uc': 3, 'dörd': 4, 'dord': 4, 'beş': 5, 'bes': 5, 'altı': 6, 'alti': 6, 'yeddi': 7, 'səkkiz': 8, 'sekkiz': 8, 'doqquz': 9, 'on': 10,
  'iyirmi': 20, 'otuz': 30, 'qırx': 40, 'qirx': 40, 'əlli': 50, 'elli': 50, 'altmış': 60, 'altmis': 60, 'yetmiş': 70, 'yetmis': 70, 'səksən': 80, 'seksen': 80, 'doxsan': 90,
  'yarım': 0.5, 'yarim': 0.5,
  // ru
  'один': 1, 'одна': 1, 'одно': 1, 'два': 2, 'две': 2, 'три': 3, 'четыре': 4, 'пять': 5, 'шесть': 6, 'семь': 7, 'восемь': 8, 'девять': 9, 'десять': 10,
  'двадцать': 20, 'тридцать': 30, 'сорок': 40, 'пятьдесят': 50, 'шестьдесят': 60, 'семьдесят': 70, 'восемьдесят': 80, 'девяносто': 90,
  'двести': 200, 'триста': 300, 'четыреста': 400, 'пятьсот': 500, 'половина': 0.5, 'пол': 0.5, 'полтора': 1.5, 'полторы': 1.5,
  // en
  'one': 1, 'a': 1, 'an': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
  'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50, 'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90, 'half': 0.5
};
const VF_MUL = { 'yüz': 100, 'yuz': 100, 'сто': 100, 'hundred': 100, 'min': 1000, 'тысяча': 1000, 'thousand': 1000 };
/* unit → [kind, grams per unit (null = use the food's portion)] */
const VF_UNITS = [
  [/^(q|qr|qram|qramm?|gram|gramm?|grams?|g|gr|г|гр|грамм\S*)$/, 'g', 1],
  [/^(kq|kilo|kiloqram|kg|кг|кило\S*|килограмм\S*)$/, 'g', 1000],
  [/^(ml|мл|миллилитр\S*)$/, 'g', 1],
  [/^(litr|l|л|литр\S*|liters?|litres?)$/, 'g', 1000],
  [/^(ədəd|eded|dənə|dene|шт|штук\S*|штуки|piece|pieces|pcs?)$/, 'pc', null],
  [/^(stəkan|stekan|stakan|стакан\S*|cups?|glass(es)?)$/, 'cup', 240],
  [/^(qaşıq|qasiq|ложк\S*|ложек|spoons?|tbsp)$/, 'spoon', 15],
  [/^(porsiya|порци\S*|servings?|portions?|boşqab|bosqab|тарелк\S*|plates?|kasa|миск\S*|bowls?)$/, 'portion', null],
  [/^(dilim|ломтик\S*|кусоч\S*|кусок|slices?)$/, 'pc', null]
];
const VF_FILLER = /^(yedim|yemişəm|yemisem|içdim|icdim|içmişəm|təxminən|texminen|bir az|az|də|da|ilə|ile|съел\S*|съела|выпил\S*|примерно|около|немного|ещё|еще|i|ate|had|drank|about|around|some|of|the|with)$/;

function vfNorm(s) { return String(s || '').toLowerCase().replace(/[“”"«»!?]/g, ' ').replace(/\s+/g, ' ').trim(); }
/* "iki yüz əlli" → 250, "200" → 200, "1,5" → 1.5 */
function vfNumber(tokens) {
  let total = 0, cur = 0, used = [], any = false;
  tokens.forEach((tk, i) => {
    const d = tk.replace(',', '.');
    if (/^\d+(\.\d+)?$/.test(d)) { cur += Number(d); used.push(i); any = true; return; }
    if (VF_NUM[tk] != null && !(tk === 'a' || tk === 'an') ) { cur += VF_NUM[tk]; used.push(i); any = true; return; }
    if ((tk === 'a' || tk === 'an') && i === 0) { cur += 1; used.push(i); any = true; return; }
    if (VF_MUL[tk]) { cur = (cur || 1) * VF_MUL[tk]; if (VF_MUL[tk] >= 1000) { total += cur; cur = 0; } used.push(i); any = true; }
  });
  return any ? { n: total + cur, used } : null;
}
function vfMatch(query) {
  const q = query.trim(); if (!q) return [];
  let list = searchFoods(q);
  if (list.length) return list.slice(0, 6);
  const words = q.split(' ').filter((w) => w.length > 1).sort((a, b) => b.length - a.length);
  for (const w of words) { list = searchFoods(w); if (list.length) return list.slice(0, 6); }
  for (const w of words) { // drop case endings: yumurtanı → yumurta, курицу → куриц
    for (let k = 1; k <= 3 && w.length - k >= 3; k++) { list = searchFoods(w.slice(0, -k)); if (list.length) return list.slice(0, 6); }
  }
  return [];
}
function vfGrams(f, num, unit) {
  const n = num == null ? 1 : num;
  if (unit && unit.kind === 'g') return { g: Math.round(n * unit.g), mode: 'g' };
  if (unit && (unit.kind === 'cup' || unit.kind === 'spoon') && !(f.portion && /stəkan|qaşıq|стакан|ложк|cup|spoon/i.test(f.portion.n.az + f.portion.n.ru + f.portion.n.en))) return { g: Math.round(n * unit.g), mode: 'g' };
  if (f.portion && (!unit || unit.kind !== 'g') && !(num != null && !unit && num >= 20)) return { g: Math.round(n * f.portion.g), mode: 'portion', k: n };
  if (num != null && !unit && num >= 20) return { g: Math.round(num), mode: 'g' };
  return { g: Math.round(n * 100), mode: 'g' };
}
function vfParse(text) {
  // one food per part; \b is ASCII-only in JS, so connectives are matched between spaces. "150q" → "150 q"
  const norm = ' ' + vfNorm(text).replace(/(\d)([^\d\s.,])/g, '$1 $2') + ' ';
  const parts = norm.split(/\s*[,;\n]\s*|\.(?!\d)\s*|\s+(?:və|ve|həm də|and|plus|и|плюс|ещё|еще|а также|потом|sonra)(?=\s)/).map((x) => x.trim()).filter(Boolean);
  return parts.map((p) => {
    let tokens = p.split(' ');
    const num = vfNumber(tokens);
    let unit = null, unitIdx = -1;
    tokens.forEach((tk, i) => { if (unit) return; const hit = VF_UNITS.find((u) => u[0].test(tk)); if (hit) { unit = { kind: hit[1], g: hit[2] }; unitIdx = i; } });
    const name = tokens.filter((tk, i) => !(num && num.used.includes(i)) && i !== unitIdx && !VF_FILLER.test(tk)).join(' ').trim();
    const alts = vfMatch(name);
    const f = alts[0];
    const amt = f ? vfGrams(f, num ? num.n : null, unit) : { g: 0, mode: 'g' };
    return { said: p, name, alts: alts.map((x) => x.id), fid: f ? f.id : null, g: amt.g };
  }).filter((x) => x.name || x.fid);
}

/* ---------- sheet ---------- */
function vfSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function vfListHtml() {
  const V = UI.vf;
  if (!V.items.length) return `<p class="small muted" style="margin:6px 0 0">${t(V.text.trim() ? 'vfNothing' : 'vfEmpty')}</p>`;
  let total = 0;
  const rows = V.items.map((it, i) => {
    if (!it.fid) return `<div class="vf-row miss"><div class="grow"><div class="small"><b>“${esc(it.name || it.said)}”</b></div><div class="tiny muted">${t('vfNotFound')}</div></div><button class="btn sm ghost" data-act="vfSearch" data-i="${i}">${ic('search', 'sm')}</button><button class="icon-btn sm" data-act="vfDel" data-i="${i}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`;
    const n = nutr(it.fid, it.g); total += n.kcal;
    const opts = it.alts.map((id) => { const f = food(id); return `<option value="${id}"${id === it.fid ? ' selected' : ''}>${esc(f ? foodName(f) : id)}</option>`; }).join('');
    return `<div class="vf-row"><div class="grow" style="min-width:0"><select class="input vf-food" data-ch="vfPick" data-i="${i}">${opts}</select>
        <div class="row" style="gap:6px;margin-top:6px;align-items:center"><input class="input vf-g" inputmode="decimal" data-ch="vfG" data-i="${i}" value="${it.g}"><span class="small muted">${t('g')}</span><span class="tiny muted num grow" style="text-align:right">${fmtNum(n.kcal)} ${t('kcal')} · ${t('pShort')} ${fmtS(n.p)} · ${t('fShort')} ${fmtS(n.f)} · ${t('cShort')} ${fmtS(n.c)}</span></div>
        <div class="tiny faint" style="margin-top:3px">“${esc(it.said)}”</div></div>
      <button class="icon-btn sm" data-act="vfDel" data-i="${i}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`;
  }).join('');
  const ok = V.items.filter((x) => x.fid && x.g > 0).length;
  return rows + `<div class="row between" style="margin:12px 2px 0"><span class="small muted">${t('vfTotal')}</span><b class="num">${fmtNum(total)} ${t('kcal')}</b></div>
    <button class="btn block" style="margin-top:12px" data-act="vfAdd"${ok ? '' : ' disabled'}>${ic('plus', 'sm')} ${t('vfAddAll', { n: ok })}</button>`;
}
function vfHtml() {
  const V = UI.vf, sup = vfSupported();
  return `<h2 style="margin-bottom:4px">${t('vfTitle')}</h2><p class="small muted" style="margin:0 0 12px">${t('vfHint')}</p>
    ${sup ? vfPermHtml() : ''}
    <div class="vf-mic-wrap">
      <button class="vf-mic${V.on ? ' on' : ''}" data-act="vfMic" aria-label="${esc(t('vfTap'))}"${sup ? '' : ' disabled'}>${ic('mic', 'lg')}</button>
      <div class="small" style="font-weight:650">${sup ? t(V.on ? 'vfListening' : 'vfTap') : t('vfNoSupport')}</div>
      ${sup ? `<div class="chips" style="justify-content:center;margin-top:8px">${Object.keys(VF_LANGS).map((l) => `<button class="chip${V.lang === l ? ' on' : ''}" data-act="vfLang" data-v="${l}">${l.toUpperCase()}</button>`).join('')}</div>` : ''}
    </div>
    <label class="field" style="margin-top:12px"><span>${t('vfText')}</span><textarea class="input" id="vf-text" rows="2" data-in="vfText" placeholder="${esc(t('vfTextPh'))}">${esc(V.text)}</textarea></label>
    <div class="label" style="margin:12px 0 6px">${t('meal')}</div><div class="chips" id="vf-meal" style="flex-wrap:wrap">${MEALS.map((m) => `<button class="chip${V.meal === m ? ' on' : ''}" data-act="vfMeal" data-v="${m}">${t('meal_' + m)}</button>`).join('')}</div>
    <div id="vf-list" style="margin-top:12px">${vfListHtml()}</div>`;
}
/* microphone: the tap on the mic starts recognition directly, so the browser's own Allow prompt appears at the top
   and listening begins the moment the user allows. No separate getUserMedia step: on iPhone a recognition started
   after an await is no longer "from a tap" and is refused, which looked like a blocked microphone. */
function vfPlatform() {
  const ua = navigator.userAgent || '', ios = /iP(hone|ad|od)/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (ios) return standalone ? 'iosApp' : 'ios';
  if (/Android/.test(ua)) return 'android';
  return 'desktop';
}
const VF_ERR = {
  denied: (p) => [t('vfDeniedTitle'), t('vfDenied_' + p)],
  svc: (p) => [t('vfSvcTitle'), t('vfSvc_' + p)],
  lang: () => [t('vfLangTitle'), t('vfLangText')],
  nomic: () => [t('vfNoMicTitle'), t('vfNoMicText')],
  net: () => [t('vfNetTitle'), t('vfNetText')],
  other: () => [t('vfOtherTitle'), t('vfOtherText')]
};
function vfPermHtml() {
  const V = UI.vf;
  if (V.err) {
    const m = (VF_ERR[V.err] || VF_ERR.other)(vfPlatform());
    return `<div class="vf-perm bad"><div class="vf-perm-ic">${ic(V.err === 'denied' ? 'lock' : 'mic', 'sm')}</div><div class="grow"><b>${m[0]}</b><div class="small">${m[1]}</div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm" data-act="vfMic">${ic('refresh', 'sm')} ${t('vfRetry')}</button><button class="btn sm ghost" data-act="vfKbd">${t('vfKbd')}</button></div>
      <div class="tiny faint" style="margin-top:6px">${esc(V.errCode || '')}</div></div></div>`;
  }
  if (V.on || V.perm === 'granted') return '';
  return `<div class="vf-perm"><div class="vf-perm-ic">${ic('mic', 'sm')}</div><div class="grow"><b>${t('vfPermTitle')}</b><div class="small">${t('vfPermText')}</div>
      <button class="btn sm" style="margin-top:8px" data-act="vfMic">${ic('mic', 'sm')} ${t('vfPermBtn')}</button></div></div>`;
}
async function vfPermCheck() {
  try {
    const st = await navigator.permissions.query({ name: 'microphone' });
    const set = () => { const V = UI.vf; if (!V) return; const was = V.perm; V.perm = st.state; if (st.state === 'granted' && V.err === 'denied') V.err = null; if (was !== st.state) vfPaint(); };
    set(); st.onchange = set;
  } catch (e) { /* no permissions API (older Safari): the prompt simply appears on the first tap */ }
}
function vfPaint() { if (UI.vf && $('.sheet .vf-mic')) setSheet(vfHtml()); }
function vfRefresh() { const el = $('#vf-list'); if (el) el.innerHTML = vfListHtml(); }
function vfSetText(txt) { UI.vf.text = txt; UI.vf.items = vfParse(txt); const ta = $('#vf-text'); if (ta && ta.value !== txt) ta.value = txt; vfRefresh(); }
A.voiceFood = (el) => {
  UI.vf = { meal: (el && el.dataset.meal) || defaultMeal(), text: '', items: [], on: false, want: false, lang: lang(), perm: 'unknown', err: null };
  openSheet(vfHtml(), { onClose: vfStop });
  vfPermCheck();
};
let VF_REC = null;
function vfStop() { if (UI.vf) UI.vf.want = false; if (VF_REC) { try { VF_REC.stop(); } catch (e) { /* already stopped */ } } }
/* the error codes of SpeechRecognition → what we tell the user */
async function vfFail(code) {
  const V = UI.vf; if (!V) return;
  let kind = code === 'service-not-allowed' ? 'svc' : code === 'language-not-supported' ? 'lang' : code === 'audio-capture' ? 'nomic' : code === 'network' ? 'net' : code === 'not-allowed' ? 'denied' : 'other';
  if (kind === 'denied') { // "not-allowed" also comes when the mic is allowed but speech recognition itself is not
    try { const st = await navigator.permissions.query({ name: 'microphone' }); if (st.state === 'granted') kind = 'svc'; } catch (e) { if (vfPlatform() === 'iosApp') kind = 'svc'; }
  }
  V.err = kind; V.errCode = code; vfPaint();
}
A.vfMic = () => {
  const V = UI.vf, SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!V || !SR) return;
  if (V.on || V.want) { vfStop(); V.on = false; vfPaint(); return; } // second tap = stop
  V.err = null; V.errCode = ''; V.want = true; V.t0 = Date.now();
  vfListen(SR, true); // synchronous inside the tap → the browser's permission prompt shows right away
};
function vfListen(SR, first) {
  const V = UI.vf, android = vfPlatform() === 'android', base = V.text.trim().replace(/[,\s]+$/, '');
  const rec = new SR(); VF_REC = rec;
  rec.lang = VF_LANGS[V.lang] || 'az-AZ'; rec.interimResults = true; rec.maxAlternatives = 1;
  rec.continuous = !android; // Chrome on Android repeats text in continuous mode; there we restart after each pause instead
  let got = false, failed = false;
  rec.onstart = () => { if (V.perm !== 'granted') { V.perm = 'granted'; vfPaint(); } };
  rec.onresult = (e) => {
    got = true; let s = '';
    for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript;
    s = s.trim(); if (s) vfSetText((base ? base + ', ' : '') + s);
  };
  rec.onerror = (e) => {
    if (e.error === 'aborted') return;
    if (e.error === 'no-speech') { if (!got && first) toast(t('vfNoSpeech')); return; }
    failed = true; V.want = false; vfFail(e.error);
  };
  rec.onend = () => {
    if (VF_REC === rec) VF_REC = null;
    if (UI.vf !== V) return;
    // Android: keep listening after a pause while the user has not tapped stop (only if something was said)
    if (V.want && !failed && got && android && Date.now() - V.t0 < 90000 && $('.sheet .vf-mic')) { try { vfListen(SR, false); return; } catch (err) { /* fall through */ } }
    V.on = false; V.want = false; vfPaint();
  };
  try {
    rec.start();
    if (first) { V.on = true; if (window.haptic) window.haptic(10); vfPaint(); }
  } catch (e) { V.on = false; V.want = false; VF_REC = null; if (first) vfFail(e && e.name === 'NotAllowedError' ? 'not-allowed' : 'start-failed'); }
}
/* fallback that works everywhere: the keyboard's own dictation button */
A.vfKbd = () => { vfStop(); const ta = $('#vf-text'); if (ta) { ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) { /* ignore */ } } toast(t('vfKbdHint')); };
A.vfLang = (el) => { UI.vf.lang = el.dataset.v; UI.vf.err = null; vfStop(); UI.vf.on = false; setSheet(vfHtml()); };
A.vfMeal = (el) => { UI.vf.meal = el.dataset.v; $$('#vf-meal .chip').forEach((b) => b.classList.toggle('on', b === el)); };
let VF_T = null;
IN.vfText = (el) => { UI.vf.text = el.value; clearTimeout(VF_T); VF_T = setTimeout(() => { UI.vf.items = vfParse(UI.vf.text); vfRefresh(); }, 350); };
IN.vfPick = (el) => { const it = UI.vf.items[Number(el.dataset.i)], f = food(el.value); if (!it || !f) return; const old = food(it.fid); it.fid = f.id; if (old && old.portion && f.portion && it.g === Math.round(it.g / old.portion.g) * old.portion.g) it.g = Math.round(it.g / old.portion.g * f.portion.g); vfRefresh(); };
IN.vfG = (el) => { const it = UI.vf.items[Number(el.dataset.i)]; if (!it) return; it.g = Math.max(0, Math.round(num(el.value) || 0)); vfRefresh(); };
A.vfDel = (el) => { UI.vf.items.splice(Number(el.dataset.i), 1); vfRefresh(); };
/* not recognised: open the normal search with what was said */
A.vfSearch = (el) => {
  const it = UI.vf.items[Number(el.dataset.i)]; if (!it) return;
  const meal = UI.vf.meal; vfStop();
  UI.af = { meal, q: it.name || it.said, tab: 'all', cat: 'all', sel: null, unit: 'g', amount: 100 };
  setSheet(afHtml());
  setTimeout(() => { const i = $('.sheet input[data-in="afSearch"]'); if (i) { i.value = UI.af.q; i.dispatchEvent(new Event('input', { bubbles: true })); } }, 30);
};
A.vfAdd = () => {
  const u = me(), V = UI.vf, d = UI.foodDate || today();
  const ok = V.items.filter((x) => x.fid && x.g > 0); if (!ok.length) return;
  u.food[d] = u.food[d] || {}; u.food[d][V.meal] = u.food[d][V.meal] || [];
  ok.forEach((x) => { u.food[d][V.meal].push({ id: rid('f'), fid: x.fid, g: x.g }); u.recent = [x.fid].concat(u.recent.filter((y) => y !== x.fid)).slice(0, 15); });
  save(); closeSheet(); toast(t('vfAdded', { n: ok.length })); render();
};
