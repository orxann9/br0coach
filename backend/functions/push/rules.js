// Reminders and automatic messages: which ones a person gets today. Mirrors the app's own rules (js/core.js):
// payment term, today's plan with missed sessions moved on, check-in every 7 days.
const DAY = 864e5;
const P = (d) => Date.parse(d + 'T00:00:00Z');
export const addDays = (d, n) => new Date(P(d) + n * DAY).toISOString().slice(0, 10);
const diff = (a, b) => Math.round((P(a) - P(b)) / DAY);
const wday = (d) => (new Date(P(d)).getUTCDay() + 6) % 7;
export const bakuNow = (ms) => { const d = new Date((ms == null ? Date.now() : ms) + 4 * 3600e3); return { day: d.toISOString().slice(0, 10), hour: d.getUTCHours() }; };

// kind 'sys': a reminder, on from the start. kind 'msg': a message in the coach's name, off until the coach turns it on.
export const RULES = {
  train: { kind: 'sys', hour: 9, route: '#/workout' },
  checkin: { kind: 'sys', hour: 9, route: '#/checkin' },
  pay: { kind: 'sys', hour: 10, route: '#/profile' },
  payEnd: { kind: 'sys', hour: 10, route: '#/profile' },
  payOff: { kind: 'sys', hour: 10, route: '#/profile' },
  d1: { kind: 'msg', hour: 12, route: '#/home' },
  d3: { kind: 'msg', hour: 12, route: '#/food' },
  d7: { kind: 'msg', hour: 12, route: '#/home' },
  missed: { kind: 'msg', hour: 9, route: '#/workout' },
  idle: { kind: 'msg', hour: 18, route: '#/food' }
};
export const TEXT = {
  az: { train: '{ad}, bu gün məşq günüdür: {gun}', checkin: '{ad}, check-in vaxtıdır. Çəkini və şəkilləri göndər', pay: 'Aylıq abunəliyinizin bitməsinə 3 gün qalıb ({tarix}).', payEnd: 'Aylıq abunəliyiniz bitdi. Premium imkanlar daha 3 gün açıq qalacaq.', payOff: 'Güzəşt müddəti bitdi. Ödənişlə premium imkanlar yenidən açılacaq.',
    d1: '{ad}, xoş gəldin! Bu gün yediklərini yazmağa başla, qalanını birlikdə quracağıq.', d3: '{ad}, necə gedir? Hər gün yazmaq nəticənin yarısıdır. Sualın varsa, mənə yaz.', d7: '{ad}, ilk həftən tamamdır! Çəkini yenilə, gör nə dəyişib.',
    missed: '{ad}, dünənki məşq qaldı. Narahat olma, bu gün edə bilərsən: {gun}', idle: '{ad}, 3 gündür yazmırsan. Hər şey qaydasındadır? Bu gün bir yemək yazmaqla qayıt.' },
  ru: { train: '{ad}, сегодня тренировка: {gun}', checkin: '{ad}, пора сделать check-in. Отправьте вес и фото', pay: 'До окончания вашей месячной подписки осталось 3 дня ({tarix}).', payEnd: 'Месячная подписка закончилась. Премиум открыт ещё 3 дня.', payOff: 'Льготный период закончился. После оплаты премиум откроется снова.',
    d1: '{ad}, добро пожаловать! Начните записывать еду сегодня, остальное настроим вместе.', d3: '{ad}, как дела? Записи каждый день — половина результата. Есть вопрос — пишите мне.', d7: '{ad}, первая неделя позади! Обновите вес и посмотрите, что изменилось.',
    missed: '{ad}, вчерашняя тренировка осталась. Не страшно, сделайте сегодня: {gun}', idle: '{ad}, вы не записываете уже 3 дня. Всё в порядке? Начните снова с одного приёма пищи.' },
  en: { train: '{ad}, today is a training day: {gun}', checkin: '{ad}, time for your check-in. Send your weight and photos', pay: 'Your monthly subscription ends in 3 days ({tarix}).', payEnd: 'Your monthly subscription has ended. Premium features stay open for 3 more days.', payOff: 'The grace period has ended. Premium features will reopen after payment.',
    d1: '{ad}, welcome! Start logging your food today, we will set up the rest together.', d3: '{ad}, how is it going? Logging every day is half of the result. Message me with any question.', d7: '{ad}, your first week is done! Update your weight and see what changed.',
    missed: '{ad}, yesterday\'s workout is still waiting. No worries, do it today: {gun}', idle: '{ad}, you have not logged for 3 days. Everything all right? Come back with one meal today.' }
};

export function payEnd(c) {
  const ps = (c.payments || []).slice().sort((a, b) => (a.date < b.date ? -1 : 1));
  let end = null;
  if (!ps.length) end = c.approved && c.approvedAt ? addDays(c.approvedAt, 30) : null;
  else for (const p of ps) end = end && p.date <= end ? addDays(end, 30) : addDays(p.date, 30);
  return end && c.daysAdj ? addDays(end, Number(c.daysAdj) || 0) : end;
}
export function isStudent(c, td) { const e = c.approved && payEnd(c); return !!e && diff(td, e) <= 2; } // the end day + 2 more, day 33 closes
function program(u, c, td) {
  const E = { days: [], schedule: [-1, -1, -1, -1, -1, -1, -1] }, own = u.myProgram || E;
  if (!isStudent(c, td)) return { days: own.days || [], schedule: own.schedule || E.schedule };
  const cp = c.program || E, cd = cp.days || [], od = own.days || [], cs = cp.schedule || E.schedule, os = own.schedule || E.schedule;
  return { days: cd.concat(od), schedule: [0, 1, 2, 3, 4, 5, 6].map((w) => (cs[w] >= 0 && cd[cs[w]] ? cs[w] : os[w] >= 0 && od[os[w]] ? cd.length + os[w] : -1)) };
}
/* the plan of each weekday as seen on day td (same walk as shiftWeek in js/core.js) */
export function weekPlan(u, c, td) {
  const p = program(u, c, td), ws = u.workouts || [], mon = addDays(td, -wday(td)), out = [], q = [];
  for (let i = 0; i < 7; i++) {
    const d = addDays(mon, i), si = p.days[p.schedule[i]] ? p.schedule[i] : -1, ov = u.planOv && u.planOv[d];
    if (si >= 0) q.push(si);
    if (ov !== undefined && ov !== null) { const k = q.indexOf(ov); if (k >= 0 && d <= td) q.splice(k, 1); out.push(ov); continue; }
    const done = d <= td ? ws.filter((w) => w.date === d && w.dayIdx != null && p.days[w.dayIdx]).map((w) => w.dayIdx) : [];
    if (done.length) { const k = q.indexOf(done[0]); if (k >= 0) q.splice(k, 1); out.push(done[0]); continue; }
    if (d <= td && ws.some((w) => w.date === d)) { if (d === td && si >= 0) { const k = q.lastIndexOf(si); if (k >= 0) q.splice(k, 1); } out.push(si); continue; }
    if (d < td) { out.push(q.length ? q[0] : -1); continue; }
    out.push(q.length ? q.shift() : -1);
  }
  return { p, idx: out };
}
const hasFood = (u, d) => { const f = (u.food || {})[d]; return !!f && Object.keys(f).some((m) => (f[m] || []).length); };
/* [{ rule, text, route }] for one person at this Baku hour; cfg = { ruleId: { on, text } } from app_settings */
export function dueFor(u, c, now, cfg, lang) {
  const td = now.day, out = [], st = isStudent(c, td), first = ((u.profile || {}).first || '').trim();
  const { p, idx } = weekPlan(u, c, td), k = wday(td), ti = idx[k], ws = u.workouts || [];
  const dayName = (i) => (String((p.days[i] || {}).name || '').trim() || { az: 'proqram günü ', ru: 'день ', en: 'day ' }[lang] + (i + 1));
  const trainedToday = ws.some((w) => w.date === td), planned = ti >= 0 && p.days[ti] && (p.days[ti].items || []).length > 0;
  const start = String(u.createdAt || '').slice(0, 10), age = start ? diff(td, start) : -1, end = c.approved ? payEnd(c) : null, vars = { ad: first, gun: planned ? dayName(ti) : '', tarix: '' };
  const due = (id) => { const R = RULES[id], s = (cfg && cfg[id]) || {}, on = s.on == null ? R.kind === 'sys' : !!s.on; return on && now.hour >= R.hour && now.hour <= R.hour + 2; };
  const add = (id, v) => {
    const own = cfg && cfg[id] && String(cfg[id].text || '').trim();
    let text = own || (TEXT[lang] || TEXT.az)[id]; const V = Object.assign({}, vars, v);
    if (!V.ad) text = text.replace(/^\{ad\},\s*(.)/, (_m, x) => x.toLocaleUpperCase(lang === 'az' ? 'az' : 'en'));
    out.push({ rule: id, text: text.replace(/\{(ad|gun|tarix)\}/g, (_m, x) => V[x] || '').replace(/[:\s]+$/, '').trim(), route: RULES[id].route });
  };
  const yd = addDays(td, -1), missedY = k > 0 && idx[k - 1] >= 0 && !ws.some((w) => w.date === yd) && planned;
  if (due('missed') && missedY && !trainedToday) add('missed');
  else if (due('train') && planned && !trainedToday) add('train');
  if (st && due('checkin')) {
    const cs = (u.checkins || []).map((x) => x.date).filter((d) => d <= td).sort(), ps = (c.payments || []).map((x) => x.date).sort();
    const base = cs.length ? cs[cs.length - 1] : ps[0] || c.approvedAt;
    if (base) { const late = diff(td, addDays(base, 7)); if (late === 0 || late === 2) add('checkin'); }
  }
  if (end) { // 3 days before, the end day (grace starts), day 33 (premium closed)
    const dd = diff(end, td), tarix = end.slice(8) + '.' + end.slice(5, 7);
    if (dd === 3 && due('pay')) add('pay', { tarix }); else if (dd === 0 && due('payEnd')) add('payEnd', { tarix }); else if (dd === -3 && due('payOff')) add('payOff', { tarix });
  }
  if (age === 1 && due('d1')) add('d1'); if (age === 3 && due('d3')) add('d3'); if (age === 7 && due('d7')) add('d7');
  if (due('idle') && age > 3 && age !== 7) {
    const act = (d) => hasFood(u, d) || ws.some((w) => w.date === d);
    let last = null; for (let i = 0; i <= 4 && !last; i++) if (act(addDays(td, -i))) last = i; // today, then back
    if (last === null ? false : last === 3) add('idle');
  }
  return out;
}
