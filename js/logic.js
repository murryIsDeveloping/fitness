// Pure functions over the state object. No DOM here, so tests can run it directly.
import { DEFAULT_GOALS, PEAKS, CATS, SLOT_CATS, ROUTES, LADDERS } from './data.js';
import { OPTIONS, GROUPS, SQUATS } from "./moves.js";

export const pad = n => String(n).padStart(2, '0');
export const key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (k, n) => { const d = toDate(k); d.setDate(d.getDate() + n); return key(d); };
export const diffDays = (a, b) => Math.round((toDate(b) - toDate(a)) / 864e5);
export const weekStart = k => addDays(k, -((toDate(k).getDay() + 6) % 7)); // Monday
export const fmtDay = (k, o = { weekday: 'short', day: 'numeric', month: 'short' }) => toDate(k).toLocaleDateString(undefined, o);
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export const KCAL_PER_KG = 7700;
export const ACTIVITY = { low: 1.2, light: 1.375, mid: 1.55, high: 1.725 };

export function plan(p, weight) {
  const age = new Date().getFullYear() - p.birthYear;
  const bmr = 10 * weight + 6.25 * p.height - 5 * age + (p.sex === 'm' ? 5 : p.sex === 'f' ? -161 : -78);
  const tdee = bmr * ACTIVITY[p.activity];
  const floor = kcalFloor(p);
  const wanted = tdee - p.pace * KCAL_PER_KG / 7;
  const kcal = Math.round(Math.max(floor, wanted) / 10) * 10;
  return { tdee: Math.round(tdee), kcal, floor, clipped: wanted < floor, protein: Math.round(1.6 * Math.min(weight, p.goalWeight * 1.1) / 5) * 5 };
}
export const kcalFloor = p => p.sex === 'm' ? 1500 : p.sex === 'f' ? 1200 : 1350;
export const minHealthyWeight = h => Math.ceil(18.5 * (h / 100) ** 2 * 10) / 10;

const num = (v, lo, hi) => { if (v === null || v === undefined || v === '') return undefined; const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : undefined; };
const str = (v, max = 200) => String(v ?? '').slice(0, max);
const DATE = /^\d{4}-\d{2}-\d{2}$/, TIME = /^\d{2}:\d{2}$/;

// Goals whose built-in name changed. Names you typed yourself are left alone.
const RENAMED = { snack: ["50 squats", "Movement break"], jog: ["Hard 20-minute jog", "Jog"] };

// Every load and import goes through here, so bad files cannot break the app.
export function normalise(raw) {
  const s = raw && typeof raw === 'object' ? raw : {};
  const out = { v: 2, profile: null, goals: [], foods: [], skip: [], reps: {}, route: ROUTES[0].id, days: {}, times: { weigh: '07:00', log: '20:30', snacks: ['10:00', '12:30', '15:00', '17:30'] }, lastBackup: null };
  const p = s.profile;
  if (p) {
    const q = { name: str(p.name, 30), sex: ['m', 'f', 'x'].includes(p.sex) ? p.sex : 'x', birthYear: num(p.birthYear, 1900, 2100), height: num(p.height, 100, 250), goalWeight: num(p.goalWeight, 30, 400),
      startWeight: num(p.startWeight, 30, 400), startDate: DATE.test(p.startDate) ? p.startDate : key(new Date()), activity: ACTIVITY[p.activity] ? p.activity : 'light', pace: num(p.pace, 0, 1) ?? 0.5,
      kcal: num(p.kcal, 800, 8000), protein: num(p.protein, 0, 500), steps: num(p.steps, 500, 100000) ?? 10000 };
    if (q.birthYear && q.height && q.goalWeight && q.startWeight) {
      const t = plan(q, q.startWeight); q.kcal ??= t.kcal; q.protein ??= t.protein; out.profile = q;
    }
  }
  out.goals = (Array.isArray(s.goals) ? s.goals : DEFAULT_GOALS).filter(g => g && g.id && g.name).map(g => ({
    id: str(g.id, 40), name: RENAMED[g.id]?.[0] === g.name ? RENAMED[g.id][1] : str(g.name, 80), type: ['weigh', 'log', 'zone', 'protein', 'steps'].includes(g.type) ? g.type : 'tick', per: g.per === 'week' ? 'week' : 'day',
    target: Math.round(num(g.target, 1, 50) ?? 1), pts: Math.round(num(g.pts, 0, 500) ?? 10), days: Array.isArray(g.days) ? g.days.map(Number).filter(d => d >= 0 && d <= 6) : [],
    how: g.how ? str(g.how, 20) : undefined, created: DATE.test(g.created) ? g.created : undefined, archived: DATE.test(g.archived) ? g.archived : undefined }));
  // Version 2 made weighing in a daily task for everyone. Stopping it after that is respected.
  if (out.profile && !(s.v >= 2)) { const g = out.goals.find(g => g.type === 'weigh'); if (g) delete g.archived; else out.goals.unshift({ ...DEFAULT_GOALS.find(g => g.type === 'weigh'), days: [], how: undefined, created: key(new Date()), archived: undefined }); }
  out.foods = (Array.isArray(s.foods) ? s.foods : []).filter(f => f && f.id && f.n).map(f => ({ id: str(f.id, 60), n: str(f.n, 80), s: str(f.s, 80), k: num(f.k, 0, 10000) ?? 0, p: num(f.p, 0, 500) ?? 0, c: CATS.includes(f.c) ? f.c : 'Meals', f: !!f.f }));
  for (const [i, n] of Object.entries(s.reps || {})) { const v = num(n, 1, 1000); if (v && OPTIONS.some(o => o.id === i && o.reps)) out.reps[i] = Math.round(v); }
  if (ROUTES.some(r => r.id === s.route)) out.route = s.route;
  out.skip = (Array.isArray(s.skip) ? s.skip : []).filter(i => OPTIONS.some(o => o.id === i));
  for (const [k, d] of Object.entries(s.days || {})) {
    if (!DATE.test(k) || !d) continue;
    const ticks = {};
    for (const [g, n] of Object.entries(d.ticks || {})) { const v = num(n, 1, 100); if (v) ticks[str(g, 40)] = Math.round(v); }
    out.days[k] = { ...weighs((Array.isArray(d.wi) ? d.wi : [{ w: d.w, t: d.wt }]).map(x => ({ w: num(x?.w, 30, 400), t: TIME.test(x?.t) ? x.t : undefined })).filter(x => x.w)), waist: num(d.waist, 30, 250), steps: num(d.steps, 0, 200000), closed: !!d.closed, sleep: num(d.sleep, 0, 24), hunger: num(d.hunger, 1, 5), note: d.note ? str(d.note, 1000) : undefined, ticks,
      moves: (Array.isArray(d.moves) ? d.moves : []).filter(m => m && m.n).map(m => ({ g: str(m.g, 40), id: str(m.id, 40), n: str(m.n, 80), sq: num(m.sq, 0, 5000) || undefined })),
      food: (Array.isArray(d.food) ? d.food : []).filter(f => f && f.n).map(f => ({ e: str(f.e, 40), id: str(f.id, 60), n: str(f.n, 80), k: num(f.k, 0, 10000) ?? 0, p: num(f.p, 0, 500) ?? 0, q: num(f.q, 0.25, 20) ?? 1, m: ['Breakfast', 'Lunch', 'Dinner', 'Snack'].includes(f.m) ? f.m : 'Snack' })),
      t: d.t ? { k: num(d.t.k, 800, 8000), p: num(d.t.p, 0, 500), s: num(d.t.s, 500, 100000) } : undefined };
  }
  const t = s.times || {};
  if (TIME.test(t.weigh)) out.times.weigh = t.weigh;
  if (TIME.test(t.log)) out.times.log = t.log;
  if (Array.isArray(t.snacks)) out.times.snacks = t.snacks.filter(x => TIME.test(x)).sort();
  if (DATE.test(s.lastBackup)) out.lastBackup = s.lastBackup;
  return out;
}

// A day can hold several weigh-ins. The first one is the day's weight (w, wt), so the trend compares like with like.
export function weighs(list) { const wi = [...list].sort((a, b) => (a.t || '').localeCompare(b.t || '')); return { wi, w: wi[0]?.w, wt: wi[0]?.t }; }
export const clock = t => { if (!t) return ''; const [h, m] = t.split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'am' : 'pm'}`; };
export const dayOf = (s, k) => s.days[k] || { food: [], ticks: {}, moves: [] };
export const kcalOf = d => Math.round(d.food.reduce((a, f) => a + f.k * f.q, 0));
export const proteinOf = d => Math.round(d.food.reduce((a, f) => a + f.p * f.q, 0));
export const targetsOf = (s, d) => ({ k: d.t?.k ?? s.profile.kcal, p: d.t?.p ?? s.profile.protein, s: d.t?.s ?? s.profile.steps });
export const zoneOf = (s, d) => { const t = targetsOf(s, d).k; return [Math.max(Math.min(kcalFloor(s.profile), t), Math.round(t * 0.8)), Math.round(t * 1.05)]; };
export const activeOn = (g, k) => (!g.created || g.created <= k) && (!g.archived || k < g.archived);

export function dayCount(s, g, k) {
  const d = dayOf(s, k), t = targetsOf(s, d);
  switch (g.type) {
    case 'weigh': return d.w ? 1 : 0;
    case 'steps': return (d.steps || 0) >= t.s ? 1 : 0;
    case 'log': return d.closed ? 1 : 0;
    case 'zone': { const c = kcalOf(d), [a, b] = zoneOf(s, d); return d.closed && c >= a && c <= b ? 1 : 0; }
    case 'protein': return proteinOf(d) >= t.p ? 1 : 0;
    default: return d.ticks[g.id] || 0;
  }
}
export const weekCount = (s, g, k) => { const m = weekStart(k); let n = 0; for (let i = 0; i < 7; i++) n += dayCount(s, g, addDays(m, i)); return n; };
export const countFor = (s, g, k) => g.per === 'week' ? weekCount(s, g, k) : dayCount(s, g, k);
export const isDone = (s, g, k) => countFor(s, g, k) >= g.target;
export const dayScore = (s, k) => {
  const gs = s.goals.filter(g => g.per === 'day' && activeOn(g, k));
  return { done: gs.filter(g => dayCount(s, g, k) >= g.target).length, total: gs.length };
};
export const dayKept = (s, k) => { const { done, total } = dayScore(s, k); return total > 0 && done >= Math.min(3, total); };

// A kept day adds one. Every 7 kept days earns a rest day (max 2) that covers a miss.
export function streak(s, today) {
  const ks = Object.keys(s.days).filter(k => k <= today && dayKept(s, k)).sort();
  let n = 0, best = 0, rest = 0;
  if (ks.length) for (let k = ks[0]; k <= today; k = addDays(k, 1)) {
    if (dayKept(s, k)) { n++; if (n % 7 === 0) rest = Math.min(2, rest + 1); }
    else if (k === today) break;
    else if (rest) rest--;
    else { n = 0; }
    best = Math.max(best, n);
  }
  return { n, best, rest };
}

export const weights = s => Object.keys(s.days).filter(k => s.days[k].w).sort().map(k => ({ k, w: s.days[k].w, at: s.days[k].wt }));
// Your starting weight is your first weigh-in, so fixing or deleting a wrong one fixes your progress too.
export const startWeight = s => weights(s)[0]?.w ?? s.profile.startWeight;
// How far weigh-ins sit from the trend at each time of day. Needs 3 or more in at least two parts of the day.
export function timeOfDay(s) {
  const tr = new Map(trend(s).map(x => [x.k, x.t])), b = [['Morning', '00:00', '11:00'], ['Middle of the day', '11:00', '17:00'], ['Evening', '17:00', '24:00']].map(([name, from, to]) => {
    const v = Object.entries(s.days).flatMap(([k, d]) => (d.wi || []).filter(x => x.t >= from && x.t < to).map(x => x.w - tr.get(k))); return { name, n: v.length, diff: mean(v) }; }).filter(x => x.n >= 3);
  return b.length > 1 ? b : [];
}
export function trend(s) {
  let t = null, prev = null;
  return weights(s).map(({ k, w, at }) => { t = t === null ? w : t + (1 - 0.9 ** diffDays(prev, k)) * (w - t); prev = k; return { k, w, t, at }; });
}
export const currentWeight = s => { const t = trend(s); return t.length ? t[t.length - 1].t : s.profile?.startWeight; };

export function altitude(s) {
  let m = 0; const weeks = new Set();
  const daily = s.goals.filter(g => g.per === 'day'), weekly = s.goals.filter(g => g.per === 'week');
  for (const k of Object.keys(s.days)) {
    weeks.add(weekStart(k));
    for (const g of daily) m += Math.min(dayCount(s, g, k), g.target) * g.pts;
  }
  let perfect = 0;
  for (const w of weeks) {
    for (const g of weekly) m += Math.min(weekCount(s, g, w), g.target) * g.pts;
    const act = weekly.filter(g => activeOn(g, addDays(w, 6)));
    if (act.length && act.every(g => isDone(s, g, w))) { m += 100; perfect++; }
  }
  const tr = trend(s), low = tr.length ? Math.min(...tr.map(x => x.t)) : 0;
  const kg = tr.length ? Math.max(0, Math.floor(tr[0].t - low + 1e-9)) : 0;
  return { m: m + kg * 100, perfect, kg };
}
export function expedition(m) {
  let i = 0, left = m, laps = 0;
  while (left >= PEAKS[i][1]) { left -= PEAKS[i][1]; i++; if (i === PEAKS.length) { i = 0; laps++; } }
  return { index: i, laps, name: PEAKS[i][0], height: PEAKS[i][1], at: left, summited: laps * PEAKS.length + i };
}

const logged = (s, k, today) => { const d = s.days[k]; return !!d && (d.closed || (k < today && kcalOf(d) >= 0.6 * targetsOf(s, d).k)); };
const range = (end, n) => Array.from({ length: n }, (_, i) => addDays(end, i - n + 1));

export function slope(pts) { // kg per day, least squares
  if (pts.length < 2) return 0;
  const x = pts.map(p => diffDays(pts[0].k, p.k)), y = pts.map(p => p.w), mx = mean(x), my = mean(y);
  const den = x.reduce((a, v) => a + (v - mx) ** 2, 0);
  return den ? x.reduce((a, v, i) => a + (v - mx) * (y[i] - my), 0) / den : 0;
}

export function analyse(s, today) {
  const p = s.profile, win = range(today, 28).filter(k => k >= Object.keys(s.days).sort()[0]);
  const ws = weights(s).filter(x => x.k >= addDays(today, -27) && x.k <= today);
  const span = ws.length ? diffDays(ws[0].k, ws[ws.length - 1].k) : 0;
  const cur = currentWeight(s), rate = slope(ws) * 7;
  const full = win.filter(k => k < today || dayOf(s, k).closed);
  const lg = full.filter(k => logged(s, k, today));
  const cover = full.length ? lg.length / full.length : 0;
  const avg = mean(lg.map(k => kcalOf(s.days[k]))), prot = mean(lg.map(k => proteinOf(s.days[k])));
  const stepDays = win.filter(k => dayOf(s, k).steps != null), steps = mean(stepDays.map(k => s.days[k].steps));
  const enough = ws.length >= 8 && span >= 13;
  const maint = enough && lg.length >= 10 && cover >= 0.7 ? Math.round((avg - rate / 7 * KCAL_PER_KG) / 10) * 10 : null;
  const r = { rate: enough ? rate : null, avg, prot, steps, cover, maint, weighIns: ws.length, span, current: cur, findings: [], suggest: null };
  const add = (title, why, act) => r.findings.push({ title, why, act });
  const pct = rate / cur * 100, atGoal = cur <= p.goalWeight + 0.2;

  if (!enough) {
    r.status = 'early'; r.title = 'Still getting to know you';
    r.text = `The coach needs 8 weigh-ins over two weeks. You have ${ws.length} so far. Keep weighing in and logging food.`;
  } else if (atGoal) { r.status = 'goal'; r.title = 'You are at your goal'; r.text = 'Now hold it. Raise your calories by about 100 a week until your trend is flat, and keep the steps and strength work.'; }
  else if (pct < -1.1) { r.status = 'fast'; r.title = 'Losing very quickly'; r.text = `${Math.abs(rate).toFixed(2)} kg a week is more than 1% of your body weight.${span < 21 ? ' Early on, some of that is water.' : ' At this pace you risk losing muscle.'}`; }
  else if (rate <= -0.15) { r.status = 'good'; r.title = 'It is working'; r.text = `You are losing ${Math.abs(rate).toFixed(2)} kg a week. Change nothing big.`; }
  else if (rate < 0.15) { r.status = 'stall'; r.title = span < 20 ? 'Flat for now' : 'You have stalled'; r.text = span < 20 ? 'Less than three weeks flat is often just water. Hold steady, and use the checks below.' : 'Your weight has been flat for about four weeks. Here is what your numbers point to.'; }
  else { r.status = 'gain'; r.title = 'Trending up'; r.text = `Your trend is up ${rate.toFixed(2)} kg a week. Here is what your numbers point to.`; }

  if (r.status === 'fast' && span >= 21 && p.kcal) { r.suggest = Math.round((p.kcal + 200) / 10) * 10; add('Eat a little more', 'Fast loss for several weeks takes muscle with it and is hard to keep up.', `Raise your target to ${r.suggest} calories.`); }
  if (full.length >= 5 && cover < 0.8) add('Gaps in your food log', `${lg.length} of the last ${full.length} days have a full log. Missed days are often the bigger ones.`, 'Log every day for two weeks, even the messy ones. Do this before changing anything else.');
  const isWe = k => [0, 6].includes(toDate(k).getDay()), we = mean(lg.filter(isWe).map(k => kcalOf(s.days[k]))), wd = mean(lg.filter(k => !isWe(k)).map(k => kcalOf(s.days[k])));
  if (we && wd && lg.filter(isWe).length >= 3 && we - wd > 300) add('Weekends', `You average ${Math.round(we)} calories on weekends and ${Math.round(wd)} on weekdays.`, 'Pick one treat meal, not a treat day. Log it before you eat it.');
  if (avg && lg.length >= 7 && avg > p.kcal * 1.07) add('Over target on average', `You average ${Math.round(avg)} calories against a target of ${p.kcal}.`, 'Look for one regular item to swap. Drinks, oils and snacks are the easiest.');
  if (steps != null && stepDays.length >= 7) {
    const a = mean(stepDays.filter(k => k > addDays(today, -14)).map(k => s.days[k].steps)), b = mean(stepDays.filter(k => k <= addDays(today, -14)).map(k => s.days[k].steps));
    if (a && b && a < b * 0.85) add('Moving less than before', `Steps went from about ${Math.round(b)} to ${Math.round(a)} a day in the last two weeks.`, 'This happens without noticing when you eat less. Add one 20-minute walk a day.');
    else if (steps < p.steps * 0.8) add('Steps are short', `You average ${Math.round(steps)} a day against ${p.steps}.`, `Aim for ${Math.round((steps + 1500) / 500) * 500} this week, then build up.`);
  }
  if (prot != null && lg.length >= 7 && prot < p.protein * 0.85) add('Protein is low', `You average ${Math.round(prot)} g against ${p.protein} g.`, 'Add yoghurt, eggs or a tin of tuna once a day. It keeps you full and protects muscle.');
  const sl = win.filter(k => dayOf(s, k).sleep).map(k => s.days[k].sleep);
  if (sl.length >= 5 && mean(sl) < 6.5) add('Short sleep', `You average ${mean(sl).toFixed(1)} hours.`, 'Bring bedtime forward by 30 minutes. Short sleep makes you hungrier.');
  const hu = win.filter(k => dayOf(s, k).hunger).map(k => s.days[k].hunger);
  if (hu.length >= 5 && mean(hu) >= 4) add('Hungry most days', `Your average hunger is ${mean(hu).toFixed(1)} out of 5.`, 'Choose more filling foods. If it continues, raise your target by 100 to 150 calories.');
  const jog = s.goals.find(g => g.id === 'jog' && !g.archived);
  if (jog && full.length >= 14) { const n = win.reduce((a, k) => a + dayCount(s, jog, k), 0) / (win.length / 7); if (n < jog.target * 0.6) add('Jogs are slipping', `About ${n.toFixed(1)} a week against ${jog.target}.`, 'Book the first one for early in the week. A 10-minute version still beats none.'); }

  if (['stall', 'gain'].includes(r.status) && span >= 20 && maint) {
    const want = Math.round((maint - p.pace * KCAL_PER_KG / 7) / 10) * 10, next = Math.max(kcalFloor(p), clamp(want, Math.round((Math.min(p.kcal, avg) - 200) / 10) * 10, p.kcal));
    if (next < p.kcal && avg <= p.kcal * 1.07) { r.suggest = next; add('Your target needs an update', `Going by your logs and your weight, you maintain at about ${maint} calories.`, `Lower your target to ${next}. If your logs miss some food, fixing that comes first.`); }
  }
  if (['stall', 'gain'].includes(r.status) && !r.findings.length) add('Hidden calories', 'Your habits look solid, so the likely gap is portion sizes.', 'Weigh oils, nuts, cheese, rice and drinks on a kitchen scale for one week.');
  if (r.status === 'stall' && diffDays(p.startDate, today) >= 84) add('Time for a break?', 'You have been at this for over 12 weeks.', 'One or two weeks at maintenance can bring back energy and make the next stretch easier.');
  if (enough && rate <= -0.1 && cur > p.goalWeight) r.eta = addDays(today, Math.round((cur - p.goalWeight) / -rate * 7));
  return r;
}

// Net calories above resting, from MET values. Rough by nature.
export function burnTable(kg) {
  const net = (met, min) => Math.round((met - 1) * 3.5 * kg / 200 * min / 5) * 5;
  return [['10,000 steps', net(3.5, 95), 'Daily, easy on the body'], ['Indoor climb, 1 hour', net(5.8, 60), 'Fun, so you will keep doing it'], ['Hard jog, 20 min', net(9.8, 20), 'Best burn per minute'],
    ['Leg or full-body workout', net(5, 25), 'Keeps muscle while you lose fat'], ['4 movement breaks', net(5, 10), 'Breaks up sitting'], ['Ab workout, 10 min', net(3.8, 10), 'Core strength, little fat loss']];
}

export const slotFor = h => h < 11 ? 'Breakfast' : h < 15 ? 'Lunch' : h >= 17 && h < 21 ? 'Dinner' : 'Snack';
export function usuals(s, slot, n = 6) {
  const score = new Map();
  for (const k of Object.keys(s.days).sort().slice(-60)) for (const f of s.days[k].food) if (f.id) score.set(f.id, (score.get(f.id) || 0) + (f.m === slot ? 3 : 1));
  const by = new Map(s.foods.map(f => [f.id, f]));
  const ids = [...score].sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(i => by.has(i));
  for (const c of [...SLOT_CATS[slot], ...CATS]) for (const f of s.foods) if (f.c === c && !ids.includes(f.id)) ids.push(f.id);
  return ids.slice(0, n).map(i => by.get(i)).filter(Boolean);
}

export function nextUp(s, today, now) {
  const hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), d = dayOf(s, today), y = addDays(today, -1), yd = dayOf(s, y), has = id => s.goals.some(g => g.id === id && !g.archived);
  if (!d.w && hm < '12:00') return { act: 'weigh', title: "What's your weight today?", text: 'After the toilet, before breakfast.', btn: 'Weigh in' };
  if (hm < '12:00' && yd.food.length && !yd.closed) return { act: 'close', arg: y, title: "Finish yesterday's log", text: `You logged ${kcalOf(yd)} calories. Was that everything?`, btn: 'Finish yesterday' };
  const sn = s.goals.find(g => g.id === 'snack' && !g.archived);
  if (sn) { const due = Math.min(sn.target, s.times.snacks.filter(t => t <= hm).length), n = d.ticks.snack || 0; if (n < due && hm < '21:30') { const o = suggest(s, "snack", today); return { act: "did", arg: o.id, swap: "snack", reps: o.reps ? o.id : "", title: `${o.title}: ${amount(s, o)}`, text: `Movement break ${n + 1} of ${sn.target}. ${o.intro}`, btn: "Done" }; } }
  if (!d.w && hm >= '12:00') return { act: 'weigh', title: 'You have not weighed in today', text: 'Later in the day usually reads a little higher. The time is saved with it.', btn: 'Weigh in' };
  if (hm >= '13:00' && !d.food.length) return { act: 'food', title: 'Nothing logged yet', text: 'What have you had so far? Tap it in.', btn: 'Log food' };
  const w = s.goals.find(g => g.per === 'week' && g.type === 'tick' && !g.archived && g.days.includes(now.getDay()) && !isDone(s, g, today) && !d.ticks[g.id]);
  if (w && GROUPS[w.how]) { const o = suggest(s, w.how, today); return { act: "did", arg: o.id, swap: w.how, title: `Today: ${o.title.toLowerCase()}`, text: `${o.time}. ${o.intro} Worth ${w.pts} m.`, btn: "Done" }; }
  if (w) return { act: "tick", arg: w.id, title: `Today: ${w.name.toLowerCase()}`, text: `Worth ${w.pts} m.`, btn: 'Done' };
  if (hm >= '18:00' && d.steps == null && has('steps')) return { act: 'steps', title: 'How many steps today?', text: 'Check your phone or watch.', btn: 'Add steps' };
  if (hm >= s.times.log && !d.closed) return { act: 'close', arg: today, title: "Finish today's log", text: 'Check nothing is missing, then lock it in.', btn: 'Finish day' };
  const nx = sn && (d.ticks.snack || 0) < sn.target && s.times.snacks.find(t => t > hm);
  return { title: 'You are up to date', text: nx ? `Next movement break is at ${nx}.` : d.closed ? 'Day locked in. See you tomorrow.' : 'Keep the steps ticking over.' };
}


// Options in a group, least recently done first, so the suggestion keeps changing.
export function ranked(s, group, today) {
  const last = new Map();
  Object.keys(s.days).filter(k => k <= today).sort().forEach((k, i) => (s.days[k].moves || []).forEach((m, j) => last.set(m.id, i * 100 + j + 1)));
  const all = OPTIONS.filter(o => o.g === group), on = all.filter(o => !s.skip.includes(o.id));
  return (on.length ? on : all).map((o, i) => [o, last.get(o.id) || 0, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
}
let turn = {};
export const swap = group => { turn[group] = (turn[group] || 0) + 1; };
export const unswap = group => { turn[group] = 0; };
export const suggest = (s, group, today) => { const r = ranked(s, group, today); return r[(turn[group] || 0) % r.length]; };
// Which goal an exercise counts towards. Indoor cardio stands in for a jog if it has no goal of its own.
export const goalFor = (s, group) => { const f = g => s.goals.find(x => !x.archived && x.type === 'tick' && x.how === g); return f(group) || (group === 'indoor' ? f('jog') : undefined); };

// Clears one kind of log from the given days. Foods, goals and targets stay.
export function clearLogs(s, what, ks = Object.keys(s.days)) {
  for (const k of ks) { const d = s.days[k]; if (!d) continue;
    if (what === 'all') delete s.days[k];
    if (what === 'weight') { Object.assign(d, weighs([])); d.waist = undefined; }
    if (what === 'food') { d.food = []; d.closed = false; }
    if (what === 'move') { d.steps = undefined; d.ticks = {}; d.moves = []; } }
}

export const kg = w => { const r = Math.round(w * 100) / 100; return Math.abs(r * 10 - Math.round(r * 10)) > 1e-6 ? r.toFixed(2) : r.toFixed(1); };
export function weighNote(s, k) { // how a weigh-in compares with the one before
  const a = weights(s).filter(x => x.k <= k), n = a.length; if (n < 2 || a[n - 1].k !== k) return '';
  const d = Math.round((a[n - 1].w - a[n - 2].w) * 100) / 100; return d ? `${d < 0 ? 'down' : 'up'} ${kg(Math.abs(d))}` : 'same as last time';
}

export const repsOf = (s, o) => s.reps[o.id] || o.reps;
export const amount = (s, o) => o.reps ? repsOf(s, o) + o.per : o.time;
export const squatsIn = (s, id) => { const o = OPTIONS.find(x => x.id === id); return !o || !SQUATS[id] ? 0 : o.reps ? repsOf(s, o) : SQUATS[id]; };

export function lifetime(s, today) {
  const ds = Object.values(s.days), ticks = how => ds.reduce((a, d) => a + s.goals.filter(g => g.how === how).reduce((b, g) => b + (d.ticks[g.id] || 0), 0), 0);
  const steps = ds.reduce((a, d) => a + (d.steps || 0), 0), tr = trend(s), extra = g => ds.reduce((a, d) => a + (d.moves || []).filter(m => !m.g && OPTIONS.find(o => o.id === m.id)?.g === g).length, 0);
  // Breaks ticked before the app offered a choice were all 50 squats.
  const old = ds.reduce((a, d) => a + Math.max(0, (d.ticks.snack || 0) - (d.moves || []).filter(m => m.g === 'snack').length), 0);
  return { steps, km: steps * s.profile.height * 0.415 / 1e5, squats: old * 50 + ds.reduce((a, d) => a + (d.moves || []).reduce((b, m) => b + (m.sq || 0), 0), 0), jogs: ticks('jog') + extra('jog'), climbs: ticks('climb') + extra('climb'),
    workouts: ['legs', 'full', 'abs', 'indoor'].reduce((a, g) => a + ticks(g) + extra(g), 0), breaks: ticks('snack') + extra('snack'), lost: tr.length ? Math.max(0, tr[0].t - Math.min(...tr.map(x => x.t))) : 0,
    logs: ds.filter(d => d.closed).length, streak: streak(s, today).best, weeks: altitude(s).perfect };
}
export const milestones = (s, today) => { const l = lifetime(s, today); return LADDERS.map(([id, name, unit, steps]) => { const v = l[id], hit = steps.filter(x => v >= x); return { id, name, unit, v, hit: hit.length, last: hit.at(-1), next: steps[hit.length] }; }); };
export const closest = ms => ms.filter(m => m.next && m.v / m.next >= 0.75).sort((a, b) => b.v / b.next - a.v / a.next);

// Your chosen route first, then the others in order. Distance carries on from one to the next.
export function journey(s, km) {
  const rs = [ROUTES.find(r => r.id === s.route), ...ROUTES.filter(r => r.id !== s.route)]; let left = km, arrived = 0;
  for (const [i, r] of rs.entries()) {
    const end = r.stops.at(-1)[1], j = r.stops.findIndex(x => x[1] > left);
    if (j > 0) return { route: r, km: left, end, prev: r.stops[j - 1], next: r.stops[j], togo: r.stops[j][1] - left, arrived: arrived + j - 1 };
    if (i === rs.length - 1) return { route: r, km: end, end, prev: r.stops.at(-1), next: r.stops.at(-1), togo: 0, arrived: arrived + r.stops.length - 1 };
    left -= end; arrived += r.stops.length - 1;
  }
}
