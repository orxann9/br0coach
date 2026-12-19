/* brocoach — subscription end messages: the texts, the coach's SMS box and the list of what was sent.

   TIMELINE (end = payEnd(u), the day after the 30 paid days):
     end − 3   "pay"     your subscription ends in 3 days
     end       "payEnd"  your subscription has ended, premium stays open 3 more days (status 'grace')
     end + 3   "payOff"  the grace period has ended, premium is closed (status 'overdue')
   The same texts go out by themselves as app notifications (backend/functions/push/rules.js, switchable and editable in
   Broadcasts → Automatic messages). Real automatic SMS needs an SMS provider; until then the coach sends them by hand from
   the box below (the phone's SMS app or WhatsApp opens with the text) and every such send is kept in u.smsLog. */
'use strict';
const PAY_MSG = ['pay', 'payEnd', 'payOff'];
const ddmm = (d) => d.slice(8) + '.' + d.slice(5, 7);
/* the text of one message for one student: the coach's own text when set, otherwise the standard one */
function payMsg(u, id) {
  const own = ((S.auto || {})[id] || {}).text, end = payEnd(u) || today();
  return String(own || t('amt_' + id)).replace(/\{ad\},?\s*/g, '').replace(/\{tarix\}/g, ddmm(end)).replace(/\{gun\}/g, '').trim();
}
/* which message fits the student now */
function payMsgNow(u) { const st = status(u); return st === 'overdue' ? 'payOff' : st === 'grace' ? 'payEnd' : 'pay'; }
/* UCS-2 SMS (Azerbaijani letters): 70 characters in one, 67 in each part of a longer one */
const smsParts = (s) => { const u = /[^\x00-\x7F]/.test(s), one = u ? 70 : 160; return s.length <= one ? 1 : Math.ceil(s.length / (u ? 67 : 153)); }; // letters outside plain Latin: 70 a message
const telOf = (u) => (u.phone ? '+' + u.phone.replace(/\D/g, '').replace(/^(?!994)/, '994') : '');
function smsLinks(u, text) { const p = telOf(u), e = encodeURIComponent(text); return p ? { sms: 'sms:' + p + '?&body=' + e, wa: 'https://wa.me/' + p.slice(1) + '?text=' + e } : null; }

/* ---------- the coach's box (student → Payment and Profile tabs) ---------- */
function smsCard(u) {
  if (!AD.sms || AD.sms.u !== u.id) AD.sms = { u: u.id, id: payMsgNow(u), text: null };
  const k = AD.sms.id, text = AD.sms.text != null ? AD.sms.text : payMsg(u, k), L = smsLinks(u, text), log = (u.smsLog || []).slice(-3).reverse();
  return `<div class="card sms-card"><div class="row between"><h3>${t('sm_title')}</h3><span class="tiny muted num">${u.phone ? esc(fmtPhone(u.phone)) : t('sm_noPhone')}</span></div>
    <div class="chips" style="margin:10px 0 8px">${PAY_MSG.map((id) => `<button class="chip${k === id ? ' on' : ''}" data-act="smsPick" data-id="${id}">${t('sm_' + id)}</button>`).join('')}</div>
    <textarea class="input" id="sms-text" data-in="smsText" maxlength="320" style="min-height:76px">${esc(text)}</textarea>
    <div class="tiny muted num" id="sms-n" style="margin:4px 0 10px">${smsCount(text)}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">${L ? `<a class="btn sm" id="sms-a" href="${esc(L.sms)}" data-act="smsSent" data-via="sms" data-allow-default="1">${ic('send', 'sm')} ${t('sm_sms')}</a><a class="btn sm ghost" id="sms-w" href="${esc(L.wa)}" target="_blank" rel="noopener" data-act="smsSent" data-via="wa" data-allow-default="1">${ic('phone', 'sm')} WhatsApp</a>` : ''}<button class="btn sm line" data-act="smsCopy">${ic('copy', 'sm')} ${t('copy')}</button></div>
    <p class="tiny muted" style="margin:10px 0 0">${t('sm_auto')}</p>
    ${log.length ? `<div class="sep"></div>${log.map((x) => `<div class="tiny" style="margin-top:6px"><b>${esc(fmtDate(x.at.slice(0, 10)))}</b> · ${t('sm_via_' + x.via)} · <span class="muted">${esc(x.text)}</span></div>`).join('')}` : ''}</div>`;
}
const smsCount = (s) => t('sm_count', { n: s.length, k: smsParts(s) });
A.smsPick = (el) => { AD.sms.id = el.dataset.id; AD.sms.text = null; render(); };
IN.smsText = (el) => {
  const u = curUser(); AD.sms.text = el.value; const L = smsLinks(u, el.value), n = $('#sms-n');
  if (n) n.textContent = smsCount(el.value);
  if (L) { $('#sms-a').href = L.sms; $('#sms-w').href = L.wa; }
};
function smsLogAdd(u, via) {
  const text = ($('#sms-text') || {}).value || payMsg(u, AD.sms.id);
  u.smsLog = (u.smsLog || []).concat({ at: new Date().toISOString(), kind: AD.sms.id, via, text: text.slice(0, 320) }).slice(-40); save();
}
A.smsSent = (el) => { const u = curUser(); smsLogAdd(u, el.dataset.via); setTimeout(render, 400); };
A.smsCopy = async () => { const u = curUser(), v = ($('#sms-text') || {}).value || ''; try { await navigator.clipboard.writeText(v); smsLogAdd(u, 'copy'); toast(t('copied')); render(); } catch (e) { toast(t('copyFail'), 'err'); } };

/* ---------- what went out (Broadcasts tab): automatic app notifications + the coach's own sends ---------- */
BE_MORE.push({
  load: async () => {
    if (BE.role === 'user') return;
    const { data, error } = await BE.sb.from('inbox').select('uid,rule,day,text').in('rule', PAY_MSG).order('day', { ascending: false }).limit(200);
    if (error) throw error; S.payLog = data || [];
  },
  reset: () => { S.payLog = []; }
});
function payLogCard() {
  const byUid = {}; S.users.forEach((u) => { if (u.uid) byUid[u.uid] = u; });
  const rows = (S.payLog || []).map((x) => ({ d: x.day, u: byUid[x.uid], kind: x.rule, via: 'app', text: x.text }))
    .concat(...S.users.map((u) => (u.smsLog || []).map((x) => ({ d: x.at.slice(0, 10), at: x.at, u, kind: x.kind, via: x.via, text: x.text }))))
    .filter((x) => x.u).sort((a, b) => (a.d === b.d ? ((a.at || '') < (b.at || '') ? 1 : -1) : a.d < b.d ? 1 : -1));
  const f = AD.plF || 'all', list = rows.filter((x) => f === 'all' || (f === 'app' ? x.via === 'app' : x.via !== 'app')), N = AD.plN || 20;
  return `<div class="card"><h3>${t('pl_title')}</h3><p class="small muted" style="margin:4px 0 10px">${t('pl_sub')}</p>
    ${seg('plF', f, [['all', t('pl_all')], ['app', t('pl_app')], ['me', t('pl_me')]])}
    ${list.slice(0, N).map((x) => `<div class="list-item tap" data-act="go" data-to="#/admin/u/${x.u.id}"><div class="grow" style="min-width:0"><div class="row between" style="gap:8px"><b>${esc(fullName(x.u))}</b><span class="tiny muted num">${esc(fmtDate(x.d))}</span></div>
      <div class="tiny" style="margin-top:2px"><span class="pill pl-${x.via === 'app' ? 'app' : 'me'}">${t('sm_via_' + x.via)}</span> ${t('sm_' + x.kind)}</div><div class="tiny muted" style="margin-top:3px">${esc(x.text)}</div></div></div>`).join('') || `<p class="small muted" style="margin:12px 0 0">${t('pl_none')}</p>`}
    ${list.length > N ? `<button class="btn block line" style="margin-top:10px" data-act="plMore">${t('pl_more')}</button>` : ''}</div>`;
}
A.plF = (el) => { AD.plF = el.dataset.v; AD.plN = 20; render(); };
A.plMore = () => { AD.plN = (AD.plN || 20) + 40; render(); };
