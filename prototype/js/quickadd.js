/* br0coach — add food by typing: "150 q toyuq döşü, 100 q düyü, 2 yumurta" → the foods and amounts are found and
   filled in as editable rows (food, grams) with the day's macro bars; nothing is saved until the person confirms.
   The analysis runs on the phone: numbers (digits or words in az/ru/en), units (g, kg, ml, piece, cup, spoon,
   portion…) and the food name matched against the food database with searchFoods(). */
'use strict';

const QA_NUM = {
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
const QA_MUL = { 'yüz': 100, 'yuz': 100, 'сто': 100, 'hundred': 100, 'min': 1000, 'тысяча': 1000, 'thousand': 1000 };
/* unit → [kind, grams per unit (null = use the food's portion)] */
const QA_UNITS = [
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
const QA_FILLER = /^(yedim|yemişəm|yemisem|içdim|icdim|içmişəm|təxminən|texminen|bir az|az|də|da|ilə|ile|съел\S*|съела|выпил\S*|примерно|около|немного|ещё|еще|i|ate|had|drank|about|around|some|of|the|with)$/;

function qaNorm(s) { return String(s || '').toLowerCase().replace(/[“”"«»!?]/g, ' ').replace(/\s+/g, ' ').trim(); }
/* "iki yüz əlli" → 250, "200" → 200, "1,5" → 1.5 */
function qaNumber(tokens) {
  let total = 0, cur = 0, any = false;
  const used = [];
  tokens.forEach((tk, i) => {
    const d = tk.replace(',', '.');
    if (/^\d+(\.\d+)?$/.test(d)) { cur += Number(d); used.push(i); any = true; return; }
    if (QA_NUM[tk] != null && !(tk === 'a' || tk === 'an')) { cur += QA_NUM[tk]; used.push(i); any = true; return; }
    if ((tk === 'a' || tk === 'an') && i === 0) { cur += 1; used.push(i); any = true; return; }
    if (QA_MUL[tk]) { cur = (cur || 1) * QA_MUL[tk]; if (QA_MUL[tk] >= 1000) { total += cur; cur = 0; } used.push(i); any = true; }
  });
  return any ? { n: total + cur, used } : null;
}
function qaMatch(query) {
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
function qaGrams(f, num, unit) {
  const n = num == null ? 1 : num;
  if (unit && unit.kind === 'g') return Math.round(n * unit.g);
  if (unit && (unit.kind === 'cup' || unit.kind === 'spoon') && !(f.portion && /stəkan|qaşıq|стакан|ложк|cup|spoon/i.test(f.portion.n.az + f.portion.n.ru + f.portion.n.en))) return Math.round(n * unit.g);
  if (f.portion && (!unit || unit.kind !== 'g') && !(num != null && !unit && num >= 20)) return Math.round(n * f.portion.g);
  if (num != null && !unit && num >= 20) return Math.round(num);
  return Math.round(n * 100);
}
const qaIsNum = (x) => /^\d+([.,]\d+)?$/.test(x) || (QA_NUM[x] != null && x !== 'a' && x !== 'an') || !!QA_MUL[x];
const qaIsUnit = (x) => QA_UNITS.some((u) => u[0].test(x));
const qaIsWord = (x) => !qaIsNum(x) && !qaIsUnit(x) && !QA_FILLER.test(x);
/* "150 q toyuq 100 q düyü" (no comma) → two foods: a new amount after a named food that already has an amount
   starts the next food. "toyuq 150 qram" stays one food; a piece with only an amount joins the food before it. */
function qaSplit(p) {
  const chunks = []; let cur = [], named = false;
  p.split(' ').filter(Boolean).forEach((x) => {
    if (qaIsNum(x) && named && cur.some(qaIsNum) && !qaIsNum(cur[cur.length - 1])) { chunks.push(cur); cur = []; named = false; }
    cur.push(x); if (qaIsWord(x)) named = true;
  });
  if (cur.length) chunks.push(cur);
  const out = [];
  chunks.forEach((c) => { if (!c.some(qaIsWord) && out.length && !out[out.length - 1].some(qaIsNum)) out[out.length - 1] = out[out.length - 1].concat(c); else out.push(c); });
  return out.map((c) => c.join(' '));
}
function qaParse(text) {
  // one food per part; \b is ASCII-only in JS, so connectives are matched between spaces. "150q" → "150 q"
  const norm = ' ' + qaNorm(String(text || '').replace(/\n+/g, ', ')).replace(/(\d)([^\d\s.,])/g, '$1 $2') + ' ';
  const parts = norm.split(/\s*[,;\n+]\s*|\.(?!\d)\s*|\s+(?:və|ve|həm də|and|plus|и|плюс|ещё|еще|а также|потом|sonra)(?=\s)/).map((x) => x.trim()).filter(Boolean).flatMap(qaSplit);
  return parts.map((p) => {
    const tokens = p.split(' ');
    const num = qaNumber(tokens);
    let unit = null, unitIdx = -1;
    tokens.forEach((tk, i) => { if (unit) return; const hit = QA_UNITS.find((u) => u[0].test(tk)); if (hit) { unit = { kind: hit[1], g: hit[2] }; unitIdx = i; } });
    const name = tokens.filter((tk, i) => !(num && num.used.includes(i)) && i !== unitIdx && !QA_FILLER.test(tk)).join(' ').trim();
    const f = qaMatch(name)[0];
    return { said: p, name, fid: f ? f.id : null, g: f ? qaGrams(f, num ? num.n : null, unit) : 0 };
  }).filter((x) => x.name || x.fid);
}

/* ---------- card on the food screen ---------- */
function qaState() { if (!UI.qa) UI.qa = { text: '', items: [], meal: null, removed: [] }; return UI.qa; }
function qaMacro(n) { return `${fmtNum(n.kcal)} ${t('kcal')} · ${t('pShort')} ${fmtS(n.p)} · ${t('fShort')} ${fmtS(n.f)} · ${t('cShort')} ${fmtS(n.c)}`; }
function qaCardHtml(u) {
  const Q = qaState();
  return `<div class="card qa-card">
    <div class="qa-head"><span class="qa-ic">${ic('edit', 'sm')}</span><div class="grow"><b>${t('qaTitle')}</b><div class="tiny muted">${t('qaHint')}</div></div><button class="icon-btn sm" data-act="scOpen" aria-label="${esc(t('sc_bar'))}">${SC_IC}</button></div>
    <textarea class="input qa-text" id="qa-text" rows="2" data-in="qaText" placeholder="${esc(t('qaPh'))}" autocomplete="off" autocapitalize="off" spellcheck="false">${esc(Q.text)}</textarea>
    <div id="qa-body">${qaBodyHtml(u)}</div></div>`;
}
function qaRowHtml(it, i) {
  if (!it.fid) {
    return `<div class="qa-row miss"><div class="grow" style="min-width:0"><b class="small">“${esc(it.name || it.said)}”</b><div class="tiny muted">${t('qaNotFound')}</div></div>
    <button class="btn sm ghost" data-act="qaPick" data-i="${i}">${ic('search', 'sm')} ${t('qaChoose')}</button><button class="icon-btn sm" data-act="qaDel" data-i="${i}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>`;
  }
  const f = food(it.fid), n = nutr(it.fid, it.g);
  return `<div class="qa-row" data-i="${i}">
    <div class="qa-top"><button class="qa-food" data-act="qaPick" data-i="${i}"><span>${esc(f ? foodName(f) : it.fid)}</span>${ic('chev', 'sm')}</button><button class="qa-x" data-act="qaDel" data-i="${i}" aria-label="${esc(t('delete'))}">${ic('x', 'sm')}</button></div>
    <div class="qa-bot"><div class="tiny muted num qa-n">${qaMacro(n)}</div>
      <div class="qa-amt"><button class="qa-step" data-act="qaStep" data-i="${i}" data-v="-1" aria-label="−">−</button><input class="qa-g num" inputmode="decimal" data-in="qaG" data-i="${i}" value="${it.g}" aria-label="${esc(t('g'))}"><span class="tiny muted">${t('g')}</span><button class="qa-step" data-act="qaStep" data-i="${i}" data-v="1" aria-label="+">+</button></div></div></div>`;
}
/* the day's bars: what is already eaten + what this entry adds, against the daily target */
function qaSumHtml(u) {
  const Q = qaState(), add = { kcal: 0, p: 0, f: 0, c: 0 };
  Q.items.filter((x) => x.fid && x.g > 0).forEach((x) => { const n = nutr(x.fid, x.g); add.kcal += n.kcal; add.p += n.p; add.f += n.f; add.c += n.c; });
  const d = UI.foodDate || today(), tg = targets(u), tot = dayTotals(u, d);
  const bar = (k, label) => {
    const T = tg[k] || 1, a = Math.min(100, (tot[k] || 0) / T * 100), b = Math.max(0, Math.min(100 - a, add[k] / T * 100));
    return `<div class="qa-bar ${k}"><span class="small">${label}</span><div class="qa-track"><i class="had" style="width:${a.toFixed(1)}%"></i><i class="add" style="width:${b.toFixed(1)}%"></i></div><b class="small num">+${k === 'kcal' ? fmtNum(add[k]) : fmtS(add[k])}</b></div>`;
  };
  return `<div class="qa-sum" id="qa-sum"><div class="tiny muted" style="margin-bottom:6px">${t('qaBars')}</div>${bar('kcal', t('kcal'))}${bar('p', t('protein'))}${bar('f', t('fat'))}${bar('c', t('carbs'))}</div>`;
}
function qaBodyHtml(u) {
  const Q = qaState();
  if (!Q.items.length) return Q.text.trim() ? `<p class="small muted" style="margin:10px 2px 0">${t('qaNothing')}</p>` : '';
  const meal = Q.meal || qaAutoMeal(), ok = Q.items.filter((x) => x.fid && x.g > 0).length;
  return `<div class="qa-list">${Q.items.map(qaRowHtml).join('')}</div>${qaSumHtml(u)}
    <div class="tiny muted" style="margin:12px 0 6px">${t('qa_mealQ')}</div><div class="chips" id="qa-meal" style="flex-wrap:wrap">${MEALS.map((m) => `<button class="chip${meal === m ? ' on' : ''}" data-act="qaMeal" data-v="${m}">${t('meal_' + m)}</button>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost" data-act="qaClear">${t('qaClear')}</button><button class="btn grow" id="qa-add" data-act="qaAdd"${ok ? '' : ' disabled'}>${ic('check', 'sm')} ${t('qaConfirm', { n: ok })}</button></div>`;
}
/* no meal chosen: today → by the clock (breakfast < 11, lunch < 16, dinner < 21, else snack); another day → lunch */
function qaAutoMeal() { return (UI.foodDate || today()) === today() ? defaultMeal() : 'l'; }
function qaRefresh() { const el = $('#qa-body'); if (el) el.innerHTML = qaBodyHtml(me()); }
let QA_T = null;
IN.qaText = (el) => {
  const Q = qaState(); Q.text = el.value; clearTimeout(QA_T);
  QA_T = setTimeout(() => {
    /* rows the person already corrected (grams, food) stay as they are while more text is typed:
       they are remembered by what was said, also through in-between states ("150 q toyuq" → "150 q toyuq d…"),
       and text typed after a corrected row becomes a new row of its own */
    Q.keep = Q.keep || {}; Q.items.forEach((x) => { if (x.touched) Q.keep[x.said] = x; });
    const out = [];
    qaParse(Q.text).filter((x) => !Q.removed.includes(x.said)).forEach((x) => {
      if (Q.keep[x.said]) { out.push(Q.keep[x.said]); return; }
      const pre = Object.keys(Q.keep).filter((s) => x.said.startsWith(s + ' ')).sort((a, b) => b.length - a.length)[0];
      if (!pre) { out.push(x); return; }
      out.push(Q.keep[pre]);
      qaParse(x.said.slice(pre.length)).filter((y) => !Q.removed.includes(y.said)).forEach((y) => out.push(Q.keep[y.said] || y));
    });
    Q.items = out.filter((x, i) => out.indexOf(x) === i);
    qaRefresh();
  }, 300);
};
IN.qaG = (el) => {
  const Q = qaState(), it = Q.items[Number(el.dataset.i)]; if (!it) return;
  it.g = Math.max(0, Math.round(num(el.value) || 0)); it.touched = true;
  const row = el.closest('.qa-row'), n = row && row.querySelector('.qa-n'); if (n && it.fid) n.textContent = qaMacro(nutr(it.fid, it.g));
  const s = $('#qa-sum'); if (s) s.outerHTML = qaSumHtml(me());
  const ok = Q.items.filter((x) => x.fid && x.g > 0).length, b = $('#qa-add'); if (b) { b.disabled = !ok; b.innerHTML = ic('check', 'sm') + ' ' + t('qaConfirm', { n: ok }); }
};
A.qaStep = (el) => {
  const it = qaState().items[Number(el.dataset.i)]; if (!it || !it.fid) return;
  const step = it.g >= 200 ? 25 : 10; it.g = Math.max(0, Math.round((it.g + step * Number(el.dataset.v)) / step) * step); it.touched = true; qaRefresh();
};
A.qaDel = (el) => { const Q = qaState(), i = Number(el.dataset.i), it = Q.items[i]; if (!it) return; Q.removed.push(it.said); Q.items.splice(i, 1); qaRefresh(); };
A.qaMeal = (el) => { qaState().meal = el.dataset.v; $$('#qa-meal .chip').forEach((b) => b.classList.toggle('on', b === el)); };
A.qaClear = () => { UI.qa = null; const ta = $('#qa-text'); if (ta) ta.value = ''; qaRefresh(); };
/* change the food of a row: the normal food search opens; picking a food puts it into the row */
A.qaPick = (el) => {
  const Q = qaState(), i = Number(el.dataset.i), it = Q.items[i]; if (!it) return;
  UI.af = { meal: Q.meal || defaultMeal(), q: it.fid ? '' : (it.name || ''), tab: 'all', cat: 'all', sel: null, unit: 'g', amount: 100, pickFor: i };
  openSheet(afHtml());
};
function qaPicked(f) {
  const Q = qaState(), it = Q.items[UI.af.pickFor]; UI.af.pickFor = null;
  if (it) { const had = !!it.fid; it.fid = f.id; it.touched = true; if (!had || !it.g) it.g = f.portion ? f.portion.g : 100; }
  closeSheet(); qaRefresh();
}
A.qaAdd = () => {
  const u = me(), Q = qaState(), d = UI.foodDate || today(), meal = Q.meal || qaAutoMeal();
  const ok = Q.items.filter((x) => x.fid && x.g > 0); if (!ok.length) return;
  u.food[d] = u.food[d] || {}; u.food[d][meal] = u.food[d][meal] || [];
  ok.forEach((x) => { u.food[d][meal].push({ id: rid('f'), fid: x.fid, g: x.g }); u.recent = [x.fid].concat(u.recent.filter((y) => y !== x.fid)).slice(0, 15); });
  UI.qa = null; save(); toast(t('qaAdded', { n: ok.length })); if (window.haptic) window.haptic(12); render();
};
