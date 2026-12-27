import * as L from './logic.js';
import { FOODS, CATS, MEALS, GUIDES, GOAL_IDEAS, DEFAULT_GOALS, PEAKS, ROUTES } from './data.js';
import { GROUPS, OPTIONS, option, makeWorkout } from './moves.js';
import { weightChart, kcalChart, heatmap, bindCharts, ridge } from './charts.js';
import { FIGS, figOf, figOfMove, figure, play, stop, pause } from './figures.js';
import { report, send, calendar } from './export.js';

const KEY = 'ascent.v1', q = new URLSearchParams(location.search), DEMO = q.has('demo');
const $ = (s, r = document) => r.querySelector(s), view = $('#view'), sheet = $('#sheet'), toastEl = $('#toast');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const n0 = v => Math.round(v).toLocaleString();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const TABS = ['today', 'food', 'progress', 'guide', 'plan'];

let s, today = L.key(new Date()), sel = today, tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'today';
let ui = { range: 90, slot: null, q: '', table: false, cat: 'All', guide: 'move', mk: { focus: 'full', mins: 20, quiet: false }, made: null }, setup = null;

function load() {
  let raw = null;
  try { raw = localStorage.getItem(KEY); return L.normalise(raw ? JSON.parse(raw) : null); }
  catch { if (raw) localStorage.setItem(KEY + '.damaged', raw); return L.normalise(null); }
}
function save() {
  if (DEMO) return;
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { toast('Could not save. Your phone may be out of space.'); }
}
// All changes go through here: save, celebrate, offer undo.
function commit(fn, msg, k = sel) {
  const before = JSON.stringify(s), a = L.altitude(s).m, was = marks();
  fn();
  if (s.days[k] && (!s.days[k].t || k === today)) s.days[k].t = { k: s.profile.kcal, p: s.profile.protein, s: s.profile.steps };
  save(); render();
  const b = L.altitude(s).m, pa = L.expedition(a), pb = L.expedition(b), up = b - a;
  if (msg !== null) toast(`${msg || 'Saved'}${up > 0 ? `. +${up} m` : ''}`, () => { s = L.normalise(JSON.parse(before)); save(); render(); });
  if (up > 0) navigator.vibrate?.(15);
  const wins = [], now = marks();
  if (pb.summited > pa.summited) wins.push(['You reached the top of', pa.name, `${n0(pa.height)} m`, `Next up is ${pb.name}, ${n0(pb.height)} m.`]);
  if (now.j.route.id === was.j.route.id ? now.j.arrived > was.j.arrived : now.j.arrived > was.j.arrived && s.route === was.route) { const done = now.j.route.id !== was.j.route.id; wins.push(['You have walked all the way to', done ? was.j.route.stops.at(-1)[0] : now.j.prev[0], `${n0(done ? was.j.end : now.j.prev[1])} km`, `Next stop is ${now.j.next[0]}, ${n0(Math.ceil(now.j.togo))} km away.`]); }
  now.ms.forEach((m, i) => { if (m.hit > was.ms[i].hit) wins.push(['New milestone', `${num(m.last)} ${m.unit}`, m.name, m.next ? `Next one is ${num(m.next)}.` : 'That is the top of the ladder.']); });
  if (wins.length && msg !== null) celebrate(wins);
}
const num = v => v % 1 ? v.toFixed(1) : n0(v);
const marks = () => { const ms = L.milestones(s, today); return { ms, route: s.route, j: L.journey(s, ms[0].v) }; };
const day = (k = sel) => (s.days[k] ??= { food: [], ticks: {}, moves: [] });
let tt;
function toast(msg, undo) {
  toastEl.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Undo</button>' : ''}`; toastEl.hidden = false;
  if (undo) $('button', toastEl).onclick = () => { undo(); toastEl.hidden = true; };
  clearTimeout(tt); tt = setTimeout(() => toastEl.hidden = true, undo ? 6000 : 3500);
}
function open(html) { sheet.innerHTML = `<div class="sheet-in"><button class="x" data-a="shut" aria-label="Close">&times;</button>${html}</div>`; if (!sheet.open) sheet.showModal(); sheet.focus(); sheet.scrollTop = 0; draw(sheet); }
// Figures are drawn and move only while on screen. Tap one to pause it. Small ones, and all of them if your phone is set to reduce motion, stay still.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const eye = new IntersectionObserver(es => es.forEach(({ target: el, isIntersecting: on }) => { const { fig: k, label } = el.dataset; if (!on) stop(el); else if (calm.matches || el.classList.contains('mini')) el.innerHTML = figure(k, label); else play(el, k, label); }), { rootMargin: '40px' });
const draw = root => root.querySelectorAll('.fig').forEach(el => eye.observe(el));
const fig = (key, label, size) => { const tag = size === 'mini' || size === 'card' ? 'span' : 'button'; return `<${tag} class="fig ${size}" ${tag === 'button' ? 'data-a="pause"' : ''} data-fig="${key}" data-label="${esc(label)}, stick figure"></${tag}>`; };
const shut = () => sheet.open && sheet.close();
sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });

function celebrate(wins) {
  const [a, b, c, d] = wins[0];
  open(`<div class="summit"><div class="bits" aria-hidden="true">${Array.from({ length: 24 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i % 8) * .12}s;--r:${i * 47}deg"></i>`).join('')}</div><p>${a}</p><h2>${esc(b)}</h2><p class="big">${esc(c)}</p><p>${esc(d)}</p>${wins.slice(1).map(w => `<p><b>Also: ${esc(w[1])}</b><br>${esc(w[2])}</p>`).join('')}<button class="btn" data-a="shut">Keep going</button></div>`);
}
function walkCard() {
  const { ms, j } = marks(), near = L.closest(ms.filter(m => m.id !== 'km'))[0];
  return `<section class="walk"><button class="plain" data-a="journey"><h2>Walking to ${esc(j.route.stops.at(-1)[0])}</h2><p><b class="num">${n0(j.km)}</b> of ${n0(j.end)} km. ${n0(Math.ceil(j.togo))} km to ${esc(j.next[0])}.</p>${roadLine(j)}</button>
  ${near ? `<p class="near">So close: <b>${num(near.id === 'lost' ? Math.ceil((near.next - near.v) * 10) / 10 : Math.ceil(near.next - near.v))} more</b> to reach ${num(near.next)} ${near.unit}.</p>` : ''}</section>`;
}
const roadLine = j => `<div class="road" aria-hidden="true"><i style="width:${j.km / j.end * 100}%"></i>${j.route.stops.map(([, k]) => `<b class="${k <= j.km ? 'on' : ''}" style="left:${k / j.end * 100}%"></b>`).join('')}<em style="left:${j.km / j.end * 100}%"></em></div>`;
const ladder = ms => `<ul class="ladder">${ms.map(m => `<li><div><b>${m.name}</b><span>${m.id === 'lost' ? m.v.toFixed(1) : n0(Math.floor(m.v))}${m.next ? ` of ${num(m.next)}` : ''} ${m.unit}</span></div><div class="meter thin"><i style="width:${m.next ? Math.min(100, m.v / m.next * 100) : 100}%"></i></div><small>${m.hit ? `${m.hit} milestone${m.hit > 1 ? 's' : ''} reached, last was ${num(m.last)}` : 'First one coming up'}</small></li>`).join('')}</ul>`;

/* ---------- Today ---------- */
const dateBar = () => `<div class="datebar"><button data-a="day" data-v="-1" aria-label="Previous day">&#8249;</button><button class="d" data-a="day" data-v="0">${sel === today ? 'Today' : sel === L.addDays(today, -1) ? 'Yesterday' : L.fmtDay(sel)}</button><button data-a="day" data-v="1" aria-label="Next day" ${sel >= today ? 'disabled' : ''}>&#8250;</button></div>`;

function calorieBlock() {
  const d = L.dayOf(s, sel), t = L.targetsOf(s, d), k = L.kcalOf(d), p = L.proteinOf(d), left = t.k - k, over = left < 0;
  return `<div class="kcal"><div><b class="num">${n0(Math.abs(left))}</b><span>${over ? 'calories over' : 'calories left'}</span></div><p>${n0(k)} of ${n0(t.k)}<br>${p} of ${t.p} g protein</p></div>
  <div class="meter ${over ? 'over' : ''}" role="img" aria-label="${k} of ${t.k} calories"><i style="width:${Math.min(100, k / t.k * 100)}%"></i></div><div class="meter thin" role="img" aria-label="${p} of ${t.p} grams protein"><i style="width:${Math.min(100, p / t.p * 100)}%"></i></div>`;
}
function goalRow(g) {
  const n = L.countFor(s, g, sel), done = n >= g.target, d = L.dayOf(s, sel), t = L.targetsOf(s, d), mine = g.type === 'tick' && d.ticks[g.id];
  const sub = { weigh: d.w ? `${L.kg(d.w)} kg${d.wt ? ' at ' + L.clock(d.wt) : ''}${L.weighNote(s, sel) ? ', ' + L.weighNote(s, sel) : ''}` : 'Not yet', steps: `${n0(d.steps || 0)} of ${n0(t.s)}`, log: d.closed ? 'Day finished' : `${d.food.length} item${d.food.length === 1 ? '' : 's'} so far`, zone: `${L.zoneOf(s, d).map(n0).join(' to ')}${d.closed ? '' : ', counts once you finish the day'}`, protein: `${L.proteinOf(d)} of ${t.p} g` }[g.type]
    ?? (g.per === 'week' ? `${Math.min(n, 99)} of ${g.target} this week${g.days.length && !done ? ', ' + g.days.map(x => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x]).join(' ') : ''}` : g.target > 1 ? `${n} of ${g.target}${(d.moves || []).some(m => m.g === g.id) ? ': ' + esc(d.moves.filter(m => m.g === g.id).map(m => m.n).join(', ')) : ''}` : done ? 'Done' : 'Not yet');
  const act = { weigh: 'weigh', steps: 'steps', log: 'close', zone: 'close', protein: 'food' }[g.type] || 'tick';
  return `<li class="${done ? 'done' : ''}"><button class="tick" data-a="${act}" data-v="${act === 'tick' ? esc(g.id) : act === 'close' ? sel : ''}" aria-label="${esc(g.name)}: ${done ? 'done' : 'mark'}">${done ? '&#10003;' : g.type === 'tick' ? '+' : ''}</button>
  <div class="g"><b>${esc(g.name)}</b><span>${sub}</span>${g.target > 1 ? `<span class="pips" aria-hidden="true">${Array.from({ length: g.target }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>
  ${g.type === 'weigh' && d.w ? '<button class="link" data-a="weigh">Edit</button>' : ''}${mine ? `<button class="link" data-a="untick" data-v="${esc(g.id)}" aria-label="Remove one ${esc(g.name)}">&minus;1</button>` : ''}<span class="pts">${g.pts * g.target} m</span></li>`;
}
function todayView() {
  const alt = L.altitude(s), ex = L.expedition(alt.m), st = L.streak(s, today), nx = L.nextUp(s, today, new Date()), h = new Date().getHours();
  const active = s.goals.filter(g => L.activeOn(g, sel)), slot = L.slotFor(h), name = s.profile.name;
  const backup = !DEMO && Object.keys(s.days).length > 10 && (!s.lastBackup || L.diffDays(s.lastBackup, today) > 14);
  return `<section class="hero"><p class="hi">${h < 12 ? 'Morning' : h < 18 ? 'Afternoon' : 'Evening'}${name ? ', ' + esc(name) : ''}. You are climbing</p><h1>${esc(ex.name)}</h1>
    <p class="alt"><b class="num">${n0(ex.at)}</b> of ${n0(ex.height)} m<br><button class="link" data-a="game">How does this work?</button></p>
    <p class="streak"><b>${st.n}</b> day streak${st.rest ? `<br>${st.rest} rest day${st.rest > 1 ? 's' : ''} saved` : ''}</p>${ridge(ex.index, ex.at / ex.height)}</section>
  <section class="next"><div class="top3"><div><h2>${esc(nx.title)}</h2><p>${esc(nx.text)}</p></div>${nx.act === 'did' ? `<button class="show" data-a="how" data-v="${esc(nx.arg)}">${figOf(option(nx.arg)) ? fig(figOf(option(nx.arg)), option(nx.arg).title, 'card') : ''}How to do it</button>` : ''}</div><div class="acts">${nx.btn ? `<button class="btn" data-a="${nx.act}" data-v="${esc(nx.arg || '')}" data-today="1">${esc(nx.btn)}</button>` : ''}${nx.reps ? `<button class="btn ghost" data-a="reps" data-v="${nx.reps}:-5" aria-label="5 fewer">&minus;5</button><button class="btn ghost" data-a="reps" data-v="${nx.reps}:5" aria-label="5 more">+5</button>` : ''}${nx.swap ? `<button class="btn ghost" data-a="swap" data-v="${esc(nx.swap)}">Something else</button><button class="btn ghost" data-a="pick" data-v="${esc(nx.swap)}">See all</button>` : ''}</div></section>
  ${backup ? `<section class="note"><p>Your data lives only on this phone. Save a backup so you cannot lose it.</p><button class="btn ghost" data-a="backup">Back up</button></section>` : ''}
  ${walkCard()}
  ${dateBar()}
  <section>${calorieBlock()}<div class="quick">${L.usuals(s, slot, 4).map(foodBtn).join('')}</div><div class="acts"><button class="btn ghost" data-a="food">All my foods</button><button class="btn ghost" data-a="quickcal">Just calories</button></div></section>
  <section><h2>${sel === today ? "Today's" : 'Daily'} goals</h2><ul class="goals">${active.filter(g => g.per === 'day').map(goalRow).join('')}</ul></section>
  <section><h2>This week</h2><ul class="goals">${active.filter(g => g.per === 'week').map(goalRow).join('')}</ul><p class="muted">Finish every weekly goal for a 100 m bonus. Each kilo your trend drops is worth another 100 m.</p></section>`;
}

/* ---------- Food ---------- */
const foodBtn = f => `<button class="food" data-a="eat" data-v="${esc(f.id)}"><b>${esc(f.n)}</b><span>${f.k} cal</span></button>`;
const slotNow = () => ui.slot || L.slotFor(new Date().getHours());
function foodResults() {
  const qy = ui.q.trim().toLowerCase(), m = f => (f.n + ' ' + f.s).toLowerCase().includes(qy), have = new Set(s.foods.map(f => f.id));
  const mine = s.foods.filter(f => (!qy || m(f)) && (ui.cat === 'All' || f.c === ui.cat)).sort((a, b) => a.n.localeCompare(b.n)), lib = qy ? FOODS.filter(f => !have.has(f.id) && m(f)) : [];
  const row = (f, own) => `<li><button class="row" data-a="eat" data-v="${esc(f.id)}"><span><b>${esc(f.n)}</b><small>${esc(f.s)}${f.f ? (f.s ? ', ' : '') + 'filling' : ''}</small></span><span class="r">${f.k} cal<small>${f.p} g protein</small></span></button>${own ? `<button class="link" data-a="editfood" data-v="${esc(f.id)}" aria-label="Edit ${esc(f.n)}">Edit</button>` : ''}</li>`;
  return `${mine.length ? `<ul class="list">${mine.map(f => row(f, 1)).join('')}</ul>` : qy ? '' : '<p class="muted">Nothing here yet.</p>'}${lib.length ? `<h3>Not on your list yet</h3><p class="muted">Tap to log it and add it to your foods.</p><ul class="list">${lib.map(f => row(f)).join('')}</ul>` : ''}
  ${qy ? `<button class="btn ghost wide" data-a="newfood" data-v="${esc(ui.q.trim())}">Add "${esc(ui.q.trim())}" as a new food</button>` : ''}`;
}
function foodView() {
  const d = L.dayOf(s, sel), slot = slotNow(), y = L.dayOf(s, L.addDays(sel, -1)).food.filter(f => f.m === slot);
  return `<h1>Food</h1>${dateBar()}<section>${calorieBlock()}</section>
  <section><div class="seg" role="group" aria-label="Meal">${MEALS.map(m => `<button data-a="slot" data-v="${m}" aria-pressed="${m === slot}">${m}</button>`).join('')}</div>
  <div class="quick six">${L.usuals(s, slot, 6).map(foodBtn).join('')}</div>
  <div class="acts">${y.length ? `<button class="btn ghost" data-a="same">Same as yesterday (${n0(y.reduce((a, f) => a + f.k * f.q, 0))})</button>` : ''}<button class="btn ghost" data-a="quickcal">Just calories</button><button class="btn ghost" data-a="newfood">New food</button></div></section>
  ${d.food.length ? `<section><h2>Eaten</h2>${MEALS.filter(m => d.food.some(f => f.m === m)).map(m => { const fs = d.food.filter(f => f.m === m); return `<div class="meal"><h3>${m}<span>${n0(fs.reduce((a, f) => a + f.k * f.q, 0))} cal</span></h3><ul class="list">${fs.map(f => `<li><button class="row" data-a="entry" data-v="${esc(f.e)}"><span><b>${esc(f.n)}</b>${f.q !== 1 ? `<small>${f.q} serves</small>` : ''}</span><span class="r">${n0(f.k * f.q)}</span></button></li>`).join('')}</ul>${fs.length > 1 ? `<button class="link" data-a="savemeal" data-v="${m}">Save as a one-tap meal</button>` : ''}</div>`; }).join('')}
  <button class="btn wide" data-a="close" data-v="${sel}">${d.closed ? 'Day finished. Edit details' : 'That is everything. Finish day'}</button></section>` : ''}
  <section><h2>My foods</h2><input type="search" id="fq" placeholder="Search, or type something new" value="${esc(ui.q)}" aria-label="Search foods" autocomplete="off"><div class="chips">${['All', ...CATS].map(c => `<button data-a="cat" data-v="${c}" aria-pressed="${c === ui.cat}">${c}</button>`).join('')}</div><div id="fr">${foodResults()}</div></section>`;
}

/* ---------- Progress ---------- */
function progressView() {
  const p = s.profile, a = L.analyse(s, today), all = L.trend(s), tr = all.filter(x => !ui.range || x.k > L.addDays(today, -ui.range)), start = L.startWeight(s), lost = start - a.current, total = start - p.goalWeight, tod = L.timeOfDay(s);
  const rows = Array.from({ length: 14 }, (_, i) => L.addDays(today, i - 13)).map(k => ({ k, v: L.kcalOf(L.dayOf(s, k)) })), alt = L.altitude(s), ex = L.expedition(alt.m), last = all.at(-1);
  return `<h1>Progress</h1>
  <section><div class="stats"><div><span>Trend weight</span><b class="num">${a.current.toFixed(1)}</b><small>kg</small></div><div><span>${lost >= 0 ? 'Lost' : 'Gained'}</span><b class="num">${Math.abs(lost).toFixed(1)}</b><small>of ${Math.max(0, total).toFixed(1)} kg</small></div><div><span>Pace</span><b class="num">${a.rate == null ? '&ndash;' : (a.rate > 0 ? '+' : '') + a.rate.toFixed(2)}</b><small>kg a week</small></div></div>
  ${last ? `<p>Last weigh-in <b>${L.kg(last.w)} kg</b>${last.at ? ' at ' + L.clock(last.at) : ''}${L.weighNote(s, last.k) ? ', ' + L.weighNote(s, last.k) : ''}. Lowest so far <b>${L.kg(Math.min(...all.map(x => x.w)))} kg</b>. Started at <b>${L.kg(start)} kg</b>.</p>` : ''}
  ${a.eta ? `<p>At this pace you reach ${p.goalWeight} kg around <b>${L.fmtDay(a.eta, { month: 'long', year: 'numeric' })}</b>.</p>` : ''}</section>
  <section><div class="head"><h2>Weight</h2><div class="seg small">${[[30, '30 d'], [90, '90 d'], [0, 'All']].map(([v, l]) => `<button data-a="range" data-v="${v}" aria-pressed="${ui.range === v}">${l}</button>`).join('')}</div></div>${weightChart(tr, p.goalWeight)}
  <div class="acts"><button class="btn ghost" data-a="weigh" data-today="1">Weigh in</button><button class="btn ghost" data-a="table">${ui.table ? 'Hide' : 'See or edit'} weigh-ins</button></div>
  ${ui.table ? `<table><thead><tr><th>Date</th><th>Weight</th><th>Trend</th><th>Calories</th><th></th></tr></thead><tbody>${tr.slice().reverse().map(x => `<tr><td>${L.fmtDay(x.k)}</td><td>${s.days[x.k].wi.map(w => `${L.kg(w.w)}${w.t ? `<small>${L.clock(w.t)}</small>` : ''}`).join('<br>')}</td><td>${x.t.toFixed(2)}</td><td>${n0(L.kcalOf(s.days[x.k])) || '-'}</td><td><button class="link" data-a="weigh" data-v="${x.k}" aria-label="Edit ${L.fmtDay(x.k)}">Edit</button></td></tr>`).join('')}</tbody></table>` : ''}
  ${tod.length ? `<h3>Time of day</h3><p class="muted">How your weigh-ins compare with your trend line.</p><table><tbody>${tod.map(x => `<tr><td>${x.name}<small>${x.n} weigh-ins</small></td><td>${Math.abs(x.diff) < .05 ? 'on trend' : `${Math.abs(x.diff).toFixed(1)} kg ${x.diff > 0 ? 'heavier' : 'lighter'}`}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Each weigh-in saves the time. Once you have three or more at two different times of day, you will see how they compare here.</p>'}</section>
  <section class="coach ${a.status}"><h2>${esc(a.title)}</h2><p>${esc(a.text)}</p>${a.findings.length ? `<ol>${a.findings.map(f => `<li><b>${esc(f.title)}</b><p>${esc(f.why)}</p><p class="do">${esc(f.act)}</p></li>`).join('')}</ol>` : ''}
  ${a.maint ? `<p class="muted">Your own data suggests you maintain at about ${n0(a.maint)} calories.</p>` : ''}${a.suggest ? `<button class="btn" data-a="target" data-v="${a.suggest}">Set target to ${n0(a.suggest)}</button>` : ''}</section>
  <section class="ai"><h2>Ask Gemini</h2><p>Makes a PDF with your weight, food, activity and notes, plus instructions telling the AI how to coach you.</p><div class="acts"><button class="btn" data-a="pdf" data-v="90">PDF, last 90 days</button><button class="btn ghost" data-a="pdf" data-v="36500">Everything</button></div></section>
  <section><h2>Calories, last 14 days</h2>${kcalChart(rows, p.kcal)}</section>
  <section><h2>Showing up</h2><p class="muted">Stronger colour means more daily goals done.</p>${heatmap(s, today)}</section>
  <section><h2>Everything so far</h2><p class="muted">Your lifetime totals. These only go up.</p>${ladder(L.milestones(s, today))}</section>
  ${walkCard()}
  <section><h2>Expedition</h2><p>${n0(alt.m)} m climbed in total, ${alt.perfect} perfect week${alt.perfect === 1 ? '' : 's'}.</p><ol class="peaks">${PEAKS.map(([n, h, what], i) => `<li class="${i < ex.index || ex.laps ? 'got' : i === ex.index ? 'now' : ''}"><span>${esc(n)}<small>${esc(what)}</small></span><span>${n0(h)} m</span></li>`).join('')}</ol></section>
`;
}

/* ---------- Guide ---------- */
function guideView() {
  return `<h1>Guide</h1><div class="seg top" role="group" aria-label="Guide section">${[['move', 'Exercise'], ['tips', 'Food and tips']].map(([v, l]) => `<button data-a="gtab" data-v="${v}" aria-pressed="${ui.guide === v}">${l}</button>`).join('')}</div>${ui.guide === 'move' ? moveGuide() : tipsGuide()}`;
}
function tipsGuide() {
  const a = L.analyse(s, today), f = a.findings[0], pick = a.status === 'stall' || a.status === 'gain' ? 'stall' : a.status === 'early' ? 'first' : 'eat';
  const order = [...GUIDES].sort((x, y) => (y.id === pick) - (x.id === pick));
  return `<section class="next"><div><h2>Your next move</h2><p>${f ? `<b>${esc(f.title)}.</b> ${esc(f.act)}` : a.status === 'early' ? 'Weigh in and log your food every day for two weeks. Nothing else needs to be perfect yet.' : 'Keep doing what you are doing. Consistency is the whole trick.'}</p></div></section>
  ${order.map((g, i) => `<details ${i ? '' : 'open'}><summary>${g.title}</summary><div>${g.body}</div></details>`).join('')}`;
}
function moveGuide() {
  const m = ui.mk, w = ui.made, seg = (k, list) => `<div class="seg" role="group">${list.map(([v, l]) => `<button data-a="mk" data-v="${k}:${v}" aria-pressed="${String(m[k]) === String(v)}">${l}</button>`).join('')}</div>`;
  return `<section class="next maker"><h2>Make me a workout</h2>${seg('focus', [['full', 'Full'], ['legs', 'Legs'], ['upper', 'Upper'], ['cardio', 'Cardio']])}${seg('mins', [[10, '10 min'], [20, '20 min'], [30, '30 min']])}${seg('quiet', [[false, 'Any moves'], [true, 'Quiet, no jumping']])}
  ${w ? `<div class="made"><h3>${esc(w.title)}</h3>${workout({ ...w, g: '' })}<div class="acts"><button class="btn" data-a="didmade">I did this</button><button class="btn ghost" data-a="make">Shuffle</button></div></div>` : '<button class="btn wide" data-a="make">Make it</button>'}</section>
  ${Object.entries(GROUPS).map(([id, g]) => { const n = OPTIONS.filter(o => o.g === id).length; return `<details><summary>${g.title} <small class="inl">${n}</small></summary><div><p class="muted">${g.intro}</p>${optionList(id)}</div></details>`; }).join('')}
  <section><h2>What burns the most</h2><p class="muted">Rough extra calories for someone your weight.</p><table><tbody>${L.burnTable(L.currentWeight(s)).map(([n, c, t]) => `<tr><td><b>${n}</b><small>${t}</small></td><td class="r">${c}</td></tr>`).join('')}</tbody></table><p class="muted">Do not eat these back. Your calorie target already allows for your activity level.</p></section>`;
}
const workout = w => { const k = figOf(w);
  return `<p class="muted">${w.time}</p><p>${w.intro}</p>${k ? `${fig(k, w.title, 'big')}<ol class="steps">${FIGS[k].how.map(x => `<li>${x}</li>`).join('')}</ol><p><b>Watch for:</b> ${FIGS[k].watch}</p>` : ''}${w.moves.length ? `${k ? '<h3>The session</h3>' : ''}<ol class="moves">${w.moves.map(([a, b, c]) => { const m = figOfMove(a);
    return m && m !== k ? `<li class="has">${fig(m, a, 'mid')}<div><b>${a}</b><span>${b}</span>${c ? `<p><b>${c}</b></p>` : ''}<p>${FIGS[m].how.join(' ')}</p><p><b>Watch for:</b> ${FIGS[m].watch}</p></div></li>` : `<li><b>${a}</b><span>${b}</span>${c ? `<p>${c}</p>` : ''}</li>`; }).join('')}</ol>` : ''}`; };
// Suggested first; ones you hid go last and can be brought back.
function optionList(group) {
  const on = L.ranked(s, group, today), off = OPTIONS.filter(o => o.g === group && s.skip.includes(o.id) && !on.includes(o));
  return `<ul class="opts">${[...on, ...off].map((o, i) => `<li><details class="opt"><summary class="pic">${figOf(o) && !['jog', 'climb'].includes(o.g) ? fig(figOf(o), o.title, 'mini') : ''}<span><b>${o.title}</b><small>${L.amount(s, o)}${i === 0 ? ', try this next' : off.includes(o) ? ', hidden from suggestions' : ''}</small></span></summary><div>${workout({ ...o, time: L.amount(s, o) })}<button class="link" data-a="skip" data-v="${o.id}">${s.skip.includes(o.id) ? 'Suggest this again' : 'Do not suggest this'}</button></div></details><button class="btn ghost" data-a="did" data-v="${o.id}" aria-label="I did ${o.title}">Did it</button></li>`).join('')}</ul>`;
}

/* ---------- Plan ---------- */
function planView() {
  const p = s.profile, gs = s.goals.filter(g => !g.archived), t = L.plan(p, L.currentWeight(s)), names = new Set(gs.map(g => g.name)), row = g => `<li><button class="row" data-a="editgoal" data-v="${esc(g.id)}"><span><b>${esc(g.name)}</b><small>${g.target > 1 || g.per === 'week' ? `${g.target} a ${g.per}` : 'Daily'}</small></span><span class="r">${g.pts} m each</span></button></li>`;
  return `<h1>Plan</h1>
  <section><h2>My targets</h2><div class="stats"><div><span>Calories</span><b class="num">${n0(p.kcal)}</b></div><div><span>Protein</span><b class="num">${p.protein}</b><small>g</small></div><div><span>Steps</span><b class="num">${n0(p.steps)}</b></div></div>
  ${Math.abs(t.kcal - p.kcal) >= 50 ? `<p class="muted">At your current weight the formula suggests ${n0(t.kcal)} calories.</p>` : ''}<button class="btn ghost" data-a="profile">Edit targets and details</button></section>
  <section><h2>My goals</h2><ul class="list">${gs.map(row).join('')}</ul><button class="btn ghost" data-a="editgoal">New goal</button><h3>Ideas</h3><div class="chips">${[...DEFAULT_GOALS, ...GOAL_IDEAS].filter(g => !names.has(g.name) && !gs.some(x => x.id === g.id)).map(g => `<button data-a="idea" data-v="${esc(g.name)}">+ ${esc(g.name)}</button>`).join('')}</div></section>
  <section><h2>Reminders</h2><p>Set your times, then add them to your phone's calendar. The calendar does the alerting, so it works even when this app is closed.</p><form data-f="times"><div class="two"><label>Weigh in<input type="time" name="weigh" value="${s.times.weigh}" required></label><label>Finish log<input type="time" name="log" value="${s.times.log}" required></label></div><label>Movement breaks, 24-hour times<input name="snacks" value="${esc(s.times.snacks.join(', '))}" inputmode="text" autocomplete="off"></label><button class="btn ghost wide">Save times and get calendar file</button></form></section>
  <section><h2>My data</h2><p>Everything stays on this phone. ${s.lastBackup ? 'Last backup ' + L.fmtDay(s.lastBackup) + '.' : 'You have not made a backup yet.'}</p><div class="acts"><button class="btn ghost" data-a="backup">Back up</button><button class="btn ghost" data-a="restore">Restore</button><button class="btn ghost" data-a="pdf" data-v="90">PDF for Gemini</button></div><button class="link danger" data-a="clear">Clear data</button><input type="file" id="file" accept=".json,application/json" hidden></section>`;
}

/* ---------- First run ---------- */
function setupView() {
  const st = setup, v = st.p || {};
  const bar = `<p class="muted">Step ${st.step} of 3</p>`;
  if (st.step === 1) return `<div class="setup">${bar}<h1>Let's set up your climb</h1><p>This stays on your phone.</p><form data-f="setup1">${profileFields(v, true)}<button class="btn wide">Next: my foods</button></form><button class="link" data-a="restore">Restore from a backup</button><input type="file" id="file" accept=".json,application/json" hidden></div>`;
  if (st.step === 2) return `<div class="setup">${bar}<h1>What do you actually eat?</h1><p>Tap your regulars. Only these go on your list, and you can fix the calories later.</p>
    ${CATS.map(c => `<h3>${c}</h3><div class="chips">${FOODS.filter(f => f.c === c).map(f => `<button data-a="pickfood" data-v="${f.id}" aria-pressed="${st.foods.has(f.id)}">${esc(f.n)} <small>${f.k}</small></button>`).join('')}</div>`).join('')}
    <h3>Something missing?</h3><form data-f="setupfood" class="inline"><input name="n" placeholder="Food" required maxlength="80" aria-label="Food name"><input name="k" type="number" min="0" max="5000" placeholder="Calories" required aria-label="Calories"><button class="btn ghost">Add</button></form><div class="chips">${st.custom.map(f => `<button aria-pressed="true" data-a="dropcustom" data-v="${f.id}">${esc(f.n)} <small>${f.k}</small></button>`).join('')}</div>
    <div class="stick"><button class="btn ghost" data-a="step" data-v="1">Back</button><button class="btn" data-a="step" data-v="3">Next: my exercise (${st.foods.size + st.custom.length})</button></div></div>`;
  return `<div class="setup">${bar}<h1>What counts as a win?</h1><p>Tap to switch goals on or off. You can add your own later in Plan.</p>${[['day', 'Every day'], ['week', 'Every week']].map(([p, l]) => `<h3>${l}</h3><div class="chips">${st.goals.filter(g => g.per === p).map(g => `<button data-a="pickgoal" data-v="${esc(g.id)}" aria-pressed="${g.on}">${esc(g.name)}${g.target > 1 ? ` &times;${g.target}` : ''}</button>`).join('')}</div>`).join('')}
    <p class="muted">Been inactive for a while, or have a health condition? Check with a doctor before the hard jogs, and start with half the reps.</p><div class="stick"><button class="btn ghost" data-a="step" data-v="2">Back</button><button class="btn" data-a="finish">Start climbing</button></div></div>`;
}
function profileFields(v, first) {
  const o = (list, cur) => list.map(([a, b]) => `<option value="${a}" ${String(cur) === String(a) ? 'selected' : ''}>${b}</option>`).join('');
  return `<label>Name<input name="name" value="${esc(v.name)}" maxlength="30" autocomplete="given-name"></label>
  <div class="two"><label>Sex, for the calorie formula<select name="sex" required>${first ? '<option value="">Choose</option>' : ''}${o([['m', 'Male'], ['f', 'Female'], ['x', 'Prefer not to say']], v.sex)}</select></label><label>Year of birth<input name="birthYear" type="number" min="1920" max="${new Date().getFullYear() - 18}" value="${esc(v.birthYear)}" required></label>
  <label>Height, cm<input name="height" type="number" min="120" max="230" step="0.5" value="${esc(v.height)}" required></label>${first ? `<label>Weight today, kg, like 97.3<input name="startWeight" type="number" inputmode="decimal" min="35" max="350" step="any" value="${esc(v.startWeight)}" required></label>` : ''}
  <label>Goal weight, kg<input name="goalWeight" type="number" inputmode="decimal" min="35" max="350" step="0.1" value="${esc(v.goalWeight)}" required></label><label>Pace<select name="pace">${o([[0.25, '0.25 kg a week, gentle'], [0.5, '0.5 kg a week, steady'], [0.75, '0.75 kg a week, hard'], [0, 'Hold my weight']], v.pace ?? 0.5)}</select></label></div>
  <label>A normal week, including exercise<select name="activity">${o([['low', 'Mostly sitting'], ['light', 'Desk job, some walking or 1 to 3 workouts'], ['mid', '10,000 steps most days and 3 to 5 workouts'], ['high', 'Physical job and regular training']], v.activity || 'light')}</select></label>`;
}

/* ---------- Render ---------- */
function render() {
  document.body.classList.toggle('setting-up', !s.profile);
  view.innerHTML = !s.profile ? setupView() : { today: todayView, food: foodView, progress: progressView, guide: guideView, plan: planView }[tab]();
  draw(view);
  document.querySelectorAll('nav button').forEach(b => b.toggleAttribute('aria-current', b.dataset.v === tab));
}
const go = t => { tab = t; history.replaceState(null, '', location.pathname + location.search + '#' + t); render(); scrollTo(0, 0); };
const field = (l, n, v, x = '') => `<label>${l}<input name="${n}" value="${esc(v)}" ${x}></label>`;

function foodForm(f, title) {
  open(`<h2>${title}</h2><form data-f="food"><input type="hidden" name="id" value="${esc(f.id)}">${field('Food', 'n', f.n, 'required maxlength="80"')}${field('Serve', 's', f.s, 'maxlength="80" placeholder="1 bowl, 200 g, 1 cup"')}
  <div class="two">${field('Calories per serve', 'k', f.k, 'type="number" min="0" max="5000" step="1" required')}${field('Protein, g', 'p', f.p, 'type="number" min="0" max="300" step="0.1"')}</div>
  <label>Type<select name="c">${CATS.map(c => `<option ${c === (f.c || 'Meals') ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
  <button type="button" class="link" data-a="lookup">Look up the calories on Google</button>
  <details class="calc"><summary>Work it out from a label</summary><div><p>Use the "per 100 g" column.</p><div class="two">${field('kJ per 100 g', 'lk', '', 'type="number" min="0" step="any" data-calc')}${field('Protein per 100 g', 'lp', '', 'type="number" min="0" step="any" data-calc')}${field('My serve, g', 'lg', '', 'type="number" min="0" step="any" data-calc')}</div></div></details>
  <button class="btn wide">${f.id ? 'Save' : 'Save and log it'}</button>${f.id ? `<button type="button" class="link danger" data-a="delfood" data-v="${esc(f.id)}">Remove from my foods</button>` : ''}</form>`);
}
const eat = (f, q = 1) => day().food.push({ e: uid(), id: f.id || '', n: f.n, k: f.k, p: f.p, q, m: slotNow() });

function record(group, id, name) {
  const g = L.goalFor(s, group);
  commit(() => { const d = day(); if (g) d.ticks[g.id] = (d.ticks[g.id] || 0) + 1; (d.moves ??= []).push({ g: g?.id || '', id, n: name, sq: L.squatsIn(s, id) || undefined }); }, g ? name : `${name} logged. Add a goal for it in Plan to earn metres`);
}
const A = {
  shut, tab: v => go(v), food: () => go('food'),
  day: v => { sel = v === '0' ? today : L.addDays(sel, +v); if (sel > today) sel = today; render(); },
  slot: v => { ui.slot = v; render(); }, range: v => { ui.range = +v; render(); }, table: () => { ui.table = !ui.table; render(); },
  cat: v => { ui.cat = v; const y = scrollY; render(); scrollTo(0, y); },
  tick: v => { const g = s.goals.find(x => x.id === v); if (!g) return; if (GROUPS[g.how]) return A.pick(g.how, null, g); if (g.per === 'day' && L.dayCount(s, g, sel) >= g.target) return toast('Already done. Use -1 to take one off.'); commit(() => { const d = day(); d.ticks[v] = (d.ticks[v] || 0) + 1; }, g.name); },
  untick: v => commit(() => { const d = day(); if (--d.ticks[v] <= 0) delete d.ticks[v]; const i = (d.moves || []).findLastIndex(m => m.g === v); if (i >= 0) d.moves.splice(i, 1); }, 'Removed one'),
  pick: (v, _el, g) => { const G = GROUPS[v]; g ||= L.goalFor(s, v); open(`<h2>${G.title}</h2><p>${G.intro}</p>${optionList(v)}${v === 'jog' && L.goalFor(s, 'indoor')?.how === 'jog' ? `<h3>Indoors instead</h3>${optionList('indoor')}` : ''}${g ? `<button class="link" data-a="justtick" data-v="${esc(g.id)}">I did something else, just tick it</button>` : ''}`); },
  justtick: v => { shut(); commit(() => { const d = day(); d.ticks[v] = (d.ticks[v] || 0) + 1; (d.moves ??= []).push({ g: v, id: 'other', n: 'Something else' }); }, 'Ticked'); },
  how: v => { const o = option(v); open(`<h2>${o.title}</h2>${workout({ ...o, time: L.amount(s, o) })}<button class="btn wide" data-a="did" data-v="${o.id}">Done</button>`); },
  pause: (_v, el) => pause(el),
  swap: v => { L.swap(v); keep(); },
  did: v => { const o = option(v); shut(); L.unswap(o.g); record(o.g, o.id, o.title); },
  didmade: () => { const w = ui.made; ui.made = null; record(w.g, '', w.title); },
  skip: v => { const back = s.skip.includes(v), o = option(v); commit(() => { s.skip = back ? s.skip.filter(x => x !== v) : [...s.skip, v]; }, back ? `${o.title} is back` : `${o.title} will not be suggested`); if (sheet.open) A.pick(o.g); },
  gtab: v => { ui.guide = v; render(); }, mk: v => { const [k, x] = v.split(':'); ui.mk[k] = k === 'mins' ? +x : k === 'quiet' ? x === 'true' : x; if (ui.made) ui.made = makeWorkout(ui.mk); keep(); },
  make: () => { ui.made = makeWorkout(ui.mk); keep(); },
  reps: v => { const [id, n] = v.split(':'), o = option(id); s.reps[id] = Math.max(5, Math.min(1000, L.repsOf(s, o) + +n)); save(); keep(); },
  route: v => { s.route = v; save(); render(); A.journey(); },
  journey: () => { const { j } = marks(); open(`<h2>${esc(j.route.title)}</h2><p>Every step you log moves you along the real road. You have walked <b>${n0(j.km)} km</b> of ${n0(j.end)}.</p>${roadLine(j)}<ol class="peaks">${j.route.stops.map(([n, k]) => `<li class="${k <= j.km ? 'got' : n === j.next[0] ? 'now' : ''}"><span>${esc(n)}</span><span>${n0(k)} km</span></li>`).join('')}</ol><h3>Change my walk</h3><p class="muted">Your distance comes with you.</p><div class="chips">${ROUTES.map(r => `<button data-a="route" data-v="${r.id}" aria-pressed="${s.route === r.id}">${esc(r.title)} <small>${n0(r.stops.at(-1)[1])} km</small></button>`).join('')}</div><p class="muted">Distances are approximate. Steps become kilometres using your height.</p>`); },
  game: () => { const e = L.expedition(L.altitude(s).m), gs = s.goals.filter(g => !g.archived);
    open(`<h2>How the climb works</h2><p>Every goal you tick moves you up a real mountain. When you reach the top, you start the next, taller one.</p><p>You are on <b>${esc(e.name)}</b>. ${esc(PEAKS[e.index][2])} It is ${n0(e.height)} m high and you have ${n0(e.height - e.at)} m to go.</p><h3>What earns metres</h3><table><tbody>${gs.map(g => `<tr><td>${esc(g.name)}${g.target > 1 ? ` <small>${g.pts} m each, ${g.target} a ${g.per}</small>` : `<small>${g.per === 'day' ? 'Every day' : 'Once a week'}</small>`}</td><td class="r">${g.pts * g.target}</td></tr>`).join('')}<tr><td>All weekly goals done<small>Bonus</small></td><td class="r">100</td></tr><tr><td>Each kilo your trend drops<small>Bonus</small></td><td class="r">100</td></tr></tbody></table>
    <h3>Streaks</h3><p>Do any three daily goals and the day counts. Every seven days in a row earns a rest day, which covers one miss.</p><h3>The mountains</h3><ol class="peaks">${PEAKS.map(([n, h, w], i) => `<li class="${i < e.index || e.laps ? 'got' : i === e.index ? 'now' : ''}"><span>${esc(n)}<small>${esc(w)}</small></span><span>${n0(h)} m</span></li>`).join('')}</ol>`); },
  eat: v => { let f = s.foods.find(x => x.id === v); const lib = !f && FOODS.find(x => x.id === v); f ||= lib; if (!f) return; const y = scrollY; commit(() => { if (lib) s.foods.push({ ...lib }); eat(f); }, `${f.n}, ${f.k} cal`); scrollTo(0, y); },
  same: () => { const m = slotNow(); commit(() => { for (const f of L.dayOf(s, L.addDays(sel, -1)).food.filter(f => f.m === m)) day().food.push({ ...f, e: uid() }); }, `${m} copied`); },
  // Nothing yet that day: ask. Otherwise list what is there, to fix, delete or add to.
  weigh: v => { const k = v || sel, wi = L.dayOf(s, k).wi || []; if (!wi.length) return A.weighform(k + '|');
    open(`<h2>${k === today ? "Today's weigh-ins" : 'Weigh-ins, ' + L.fmtDay(k)}</h2><ul class="list">${wi.map((x, i) => `<li><div class="g"><b>${L.kg(x.w)} kg</b><span>${x.t ? L.clock(x.t) : 'No time saved'}${i === 0 && wi.length > 1 ? ', used for your trend' : ''}</span></div><button class="link" data-a="weighform" data-v="${k}|${i}" aria-label="Edit ${L.kg(x.w)} kg">Edit</button><button class="link danger" data-a="delweigh" data-v="${k}|${i}" aria-label="Delete ${L.kg(x.w)} kg">Delete</button></li>`).join('')}</ul><p class="muted">The first weigh-in of the day counts towards your trend.</p><button class="btn ghost wide" data-a="weighform" data-v="${k}|">${k === today ? 'Weigh in again' : 'Add another'}</button>`); },
  delweigh: v => { const [k, i] = v.split('|'), d = day(k), x = d.wi[i]; shut(); commit(() => { Object.assign(d, L.weighs(d.wi.filter(y => y !== x))); }, `${L.kg(x.w)} kg deleted`, k); },
  weighform: v => { const [k, i] = v.split('|'), d = L.dayOf(s, k), old = i === '' ? null : d.wi[i], w = old?.w ?? d.w ?? L.weights(s).at(-1)?.w ?? s.profile.startWeight;
    open(`<h2>${old ? 'Fix this weigh-in' : k === today ? "What's your weight today?" : 'Weight on ' + L.fmtDay(k)}</h2>${old?.t ? `<p>Entered at ${L.clock(old.t)}. The time stays the same.</p>` : ''}<form data-f="weigh"><input type="hidden" name="k" value="${k}"><input type="hidden" name="i" value="${i}"><div class="step"><button type="button" data-a="nudge" data-v="-0.1" aria-label="Down 0.1">&minus;</button><input class="num" name="w" type="number" inputmode="decimal" step="any" min="30" max="400" value="${L.kg(w)}" required onfocus="this.select()" aria-label="Weight in kg"><button type="button" data-a="nudge" data-v="0.1" aria-label="Up 0.1">+</button></div><p class="muted">kg. One day means little, the trend is what counts.</p>${field('Waist, cm (optional, try once a fortnight)', 'waist', d.waist, 'type="number" inputmode="decimal" step="0.5" min="30" max="250"')}<button class="btn wide">Save</button></form>`); },
  nudge: v => { const i = $('[name=w]', sheet); i.value = L.kg(Number(i.value) + Number(v)); },
  steps: () => open(`<h2>Steps ${sel === today ? 'today' : 'on ' + L.fmtDay(sel)}</h2><form data-f="steps">${field('Steps', 'steps', L.dayOf(s, sel).steps, 'type="number" inputmode="numeric" min="0" max="200000" required')}<button type="button" class="btn ghost wide" data-a="allsteps">I hit ${n0(s.profile.steps)}</button><button class="btn wide">Save</button></form>`),
  allsteps: () => { $('[name=steps]', sheet).value = s.profile.steps; $('form', sheet).requestSubmit(); },
  close: v => { const k = v || sel, d = L.dayOf(s, k), has = d.food.length; if (!has) { sel = k; go('food'); return toast('Log some food first.'); }
    open(`<h2>Finish ${k === today ? 'today' : L.fmtDay(k)}</h2><p>${n0(L.kcalOf(d))} calories and ${L.proteinOf(d)} g protein. Oils, drinks and bites included?</p><form data-f="close"><input type="hidden" name="k" value="${k}"><div class="two">${field('Steps', 'steps', d.steps, 'type="number" inputmode="numeric" min="0" max="200000"')}${field('Sleep last night, hours', 'sleep', d.sleep, 'type="number" inputmode="decimal" step="0.25" min="0" max="24"')}</div>
    <fieldset><legend>How hungry were you?</legend><div class="seg">${[1, 2, 3, 4, 5].map(i => `<label><input type="radio" name="hunger" value="${i}" ${d.hunger === i ? 'checked' : ''}><span>${i}</span></label>`).join('')}</div><p class="muted">1 is not at all, 5 is starving.</p></fieldset><label>Anything worth noting?<textarea name="note" rows="2" maxlength="1000" placeholder="Birthday dinner, sore knee, stressful day">${esc(d.note)}</textarea></label><button class="btn wide">${d.closed ? 'Save' : 'Finish day'}</button>${d.closed ? `<button type="button" class="link" data-a="reopen" data-v="${k}">Mark as not finished</button>` : ''}</form>`); },
  reopen: v => { shut(); commit(() => { day(v).closed = false; }, 'Day reopened', v); },
  quickcal: () => open(`<h2>Just calories</h2><p>For when you only have a rough guess.</p><form data-f="quickcal"><div class="two">${field('Calories', 'k', '', 'type="number" inputmode="numeric" min="1" max="5000" required')}${field('Protein, g (optional)', 'p', '', 'type="number" inputmode="numeric" min="0" max="300"')}</div>${field('What was it? (optional)', 'n', '', 'maxlength="80"')}<button class="btn wide">Log it</button></form>`),
  newfood: v => foodForm({ n: v || '' }, 'New food'), editfood: v => { const f = s.foods.find(x => x.id === v); if (f) foodForm(f, 'Edit food'); },
  delfood: v => { shut(); commit(() => { s.foods = s.foods.filter(f => f.id !== v); }, 'Removed. Past logs are kept'); },
  lookup: () => { const n = $('[name=n]', sheet).value.trim(), sv = $('[name=s]', sheet).value.trim(); if (!n) return toast('Type the food name first.'); window.open('https://www.google.com/search?q=' + encodeURIComponent(`calories and protein in ${sv} ${n}`), '_blank', 'noopener'); },
  savemeal: v => { const fs = L.dayOf(s, sel).food.filter(f => f.m === v); foodForm({ n: `My ${v.toLowerCase()}`, s: fs.map(f => f.n).join(', ').slice(0, 80), k: Math.round(fs.reduce((a, f) => a + f.k * f.q, 0)), p: Math.round(fs.reduce((a, f) => a + f.p * f.q, 0)), c: v === 'Breakfast' ? 'Breakfast' : v === 'Snack' ? 'Snacks' : 'Meals' }, 'Save as one-tap meal'); $('form', sheet).dataset.f = 'savemeal'; $('.btn.wide', sheet).textContent = 'Save meal'; },
  entry: v => { const f = L.dayOf(s, sel).food.find(x => x.e === v); if (f) open(`<h2>${esc(f.n)}</h2><p>${f.k} calories a serve</p><form data-f="entry"><input type="hidden" name="e" value="${esc(v)}"><fieldset><legend>How many serves?</legend><div class="seg">${[0.5, 1, 1.5, 2, 3].map(i => `<button type="button" data-a="serve" data-v="${i}">${i}</button>`).join('')}</div></fieldset>${field('Serves', 'q', f.q, 'type="number" inputmode="decimal" step="0.25" min="0.25" max="20" required')}<label>Meal<select name="m">${MEALS.map(m => `<option ${m === f.m ? 'selected' : ''}>${m}</option>`).join('')}</select></label><button class="btn wide">Save</button><button type="button" class="link danger" data-a="delentry" data-v="${esc(v)}">Delete</button></form>`); },
  serve: v => { $('[name=q]', sheet).value = v; },
  delentry: v => { shut(); commit(() => { const d = day(); d.food = d.food.filter(f => f.e !== v); }, 'Deleted'); },
  editgoal: v => { const g = s.goals.find(x => x.id === v) || { name: '', per: 'day', target: 1, pts: 10, days: [], type: 'tick' }, auto = g.type !== 'tick';
    open(`<h2>${v ? 'Edit goal' : 'New goal'}</h2><form data-f="goal"><input type="hidden" name="id" value="${esc(v)}">${field('Goal', 'name', g.name, 'required maxlength="80"')}${auto ? '<p class="muted">This one fills in from your data. Change the numbers under My targets.</p>' : `<div class="two"><label>How often<select name="per"><option value="day" ${g.per === 'day' ? 'selected' : ''}>Daily</option><option value="week" ${g.per === 'week' ? 'selected' : ''}>Weekly</option></select></label>${field('Times', 'target', g.target, 'type="number" min="1" max="50" required')}</div><fieldset><legend>Days for weekly goals (optional)</legend><div class="seg">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label><input type="checkbox" name="days" value="${i}" ${g.days.includes(i) ? 'checked' : ''}><span>${'SMTWTFS'[i]}</span></label>`).join('')}</div></fieldset>`}${field('Metres each time', 'pts', g.pts, 'type="number" min="0" max="500" required')}<button class="btn wide">Save</button>${v ? `<button type="button" class="link danger" data-a="delgoal" data-v="${esc(v)}">Stop this goal</button>` : ''}</form>`); },
  delgoal: v => { shut(); commit(() => { s.goals.find(g => g.id === v).archived = today; }, 'Stopped. You keep the metres'); },
  idea: v => { const g = [...DEFAULT_GOALS, ...GOAL_IDEAS].find(x => x.name === v), old = g.id && s.goals.find(x => x.id === g.id); commit(() => { if (old) delete old.archived; else s.goals.push({ days: [], type: 'tick', ...g, id: g.id || uid(), created: today }); s.goals = L.normalise(s).goals; }, 'Goal added'); },
  profile: () => { const p = s.profile; open(`<h2>Targets and details</h2><form data-f="profile">${profileFields(p)}<div class="two">${field('Calories a day', 'kcal', p.kcal, `type="number" min="${L.kcalFloor(p)}" max="8000" required`)}${field('Protein, g', 'protein', p.protein, 'type="number" min="0" max="500" required')}${field('Steps', 'steps', p.steps, 'type="number" min="500" max="100000" step="100" required')}</div><button type="button" class="btn ghost wide" data-a="recalc">Work out calories for me</button><button class="btn wide">Save</button></form>`); },
  recalc: () => { const f = $('form', sheet); if (!f.reportValidity()) return; const p = L.normalise({ profile: { ...s.profile, ...Object.fromEntries(new FormData(f)) } }).profile, t = L.plan(p, L.currentWeight(s)); f.kcal.min = t.floor; f.kcal.value = t.kcal; f.protein.value = t.protein; toast(t.clipped ? `${t.kcal} is the lowest this app will set. Expect a slower pace.` : `Maintenance is about ${n0(t.tdee)}. Target ${n0(t.kcal)}.`); },
  target: v => commit(() => { s.profile.kcal = +v; }, `Target is now ${n0(+v)}`),
  pdf: async v => { await send(`ascent-report-${today}.pdf`, 'application/pdf', report(s, today, +v)); },
  backup: async () => { if (await send(`ascent-backup-${today}.json`, 'application/json', JSON.stringify(s))) { s.lastBackup = today; save(); render(); } },
  restore: () => $('#file').click(),
  clear: () => open(`<h2>Clear data</h2><p>Your foods, goals and targets stay, unless you erase everything.</p><form data-f="clearday"><label>Clear one day<input type="date" name="k" value="${sel}" max="${today}" required></label><button class="btn ghost wide">Clear this day</button></form><h3>Clear from every day</h3><div class="acts">${Object.entries(CLEARS).map(([v, [l]]) => `<button class="btn ghost" data-a="askclear" data-v="${v}">${l}</button>`).join('')}</div><button class="link danger" data-a="askclear" data-v="erase">Erase everything and start again</button>`),
  askclear: v => { const [w, k] = v.split('|'), what = k ? `everything logged on ${L.fmtDay(k)}` : w === 'erase' ? 'everything, including your foods, goals and details' : CLEARS[w][1];
    open(`<h2>Are you sure?</h2><p>This clears ${what}. You can undo it for a few seconds, then it is gone for good.</p>${k ? '' : '<button class="btn ghost wide" data-a="backup">Save a backup first</button>'}<button class="btn wide" data-a="doclear" data-v="${v}">${w === 'erase' ? 'Erase everything' : 'Clear it'}</button><button class="link" data-a="shut">Keep my data</button>`); },
  doclear: v => { const [w, k] = v.split('|'); shut();
    if (w !== 'erase') return commit(() => { const cur = L.currentWeight(s); L.clearLogs(s, w, k ? [k] : undefined); if (!L.weights(s).length) s.profile.startWeight = cur; if (w === "all" && !k) s.profile.startDate = today; }, 'Cleared', k || today);
    const old = JSON.stringify(s); s = L.normalise(null); save(); if (!DEMO) localStorage.removeItem(KEY + '.damaged'); setup = newSetup(); sel = today; render(); scrollTo(0, 0);
    toast('Everything erased', () => { s = L.normalise(JSON.parse(old)); setup = null; save(); render(); }); },
  pickfood: (v, el) => { setup.foods.has(v) ? setup.foods.delete(v) : setup.foods.add(v); el.setAttribute('aria-pressed', setup.foods.has(v)); $('[data-v="3"]').textContent = `Next: my exercise (${setup.foods.size + setup.custom.length})`; },
  dropcustom: v => { setup.custom = setup.custom.filter(f => f.id !== v); keep(); }, step: v => { setup.step = +v; render(); scrollTo(0, 0); },
  pickgoal: (v, el) => { const g = setup.goals.find(x => x.id === v); g.on = !g.on; el.setAttribute('aria-pressed', g.on); },
  finish: () => { const p = setup.p, t = L.plan(p, p.startWeight), now = new Date();
    s = L.normalise({ profile: { ...p, kcal: t.kcal, protein: t.protein, steps: 10000, startDate: today }, foods: [...FOODS.filter(f => setup.foods.has(f.id)), ...setup.custom], goals: setup.goals.filter(g => g.on), days: { [today]: { w: p.startWeight, wt: L.pad(now.getHours()) + ':' + L.pad(now.getMinutes()), food: [], ticks: {} } } });
    setup = null; tab = 'today'; navigator.storage?.persist?.(); commit(() => {}, null); scrollTo(0, 0);
    open(`<h2>Your numbers</h2><p>You burn roughly <b>${n0(t.tdee)}</b> calories a day. Your target is <b>${n0(t.kcal)}</b> calories and <b>${t.protein} g</b> of protein.</p>${t.clipped ? '<p>That is the lowest target this app sets, so your loss will be slower than the pace you picked.</p>' : ''}<p>It is an estimate. After a few weeks the app works out your real number from your own logs and weight.</p><button class="btn wide" data-a="shut">Got it</button>`); },
};
const CLEARS = { weight: ['Weigh-ins', 'every weigh-in and waist measurement'], food: ['Food', 'all the food you have logged'], move: ['Steps and exercise', 'all steps, exercise and ticked goals'], all: ['All of my logs', 'every day you have logged'] };
const newSetup = () => ({ step: 1, foods: new Set(), custom: [], goals: [...DEFAULT_GOALS.map(g => ({ ...g, on: true })), ...GOAL_IDEAS.map((g, i) => ({ days: [], type: 'tick', ...g, id: 'i' + i, on: false }))] });
const keep = () => { const y = scrollY; render(); scrollTo(0, y); };

const okProfile = p => { const m = L.minHealthyWeight(+p.height); if (+p.goalWeight < m) { toast(`${m} kg is the lowest healthy goal for your height.`); return false; } return true; };
const opt = v => v === '' || v == null ? undefined : +v;
const FORMS = {
  setup1: o => { if (!okProfile(o)) return; setup.p = L.normalise({ profile: o }).profile; setup.step = 2; render(); scrollTo(0, 0); },
  setupfood: o => { setup.custom.push({ id: 'c_' + uid(), n: o.n, s: '1 serve', k: +o.k, p: 0, c: 'Meals' }); keep(); },
  weigh: o => { shut(); const n = new Date(), w = Math.round(o.w * 100) / 100; commit(() => { const d = day(o.k), wi = [...(d.wi || [])]; if (o.i !== '') wi[o.i] = { ...wi[o.i], w }; else wi.push({ w, t: o.k === today ? L.pad(n.getHours()) + ':' + L.pad(n.getMinutes()) : undefined }); Object.assign(d, L.weighs(wi)); d.waist = opt(o.waist); }, o.i !== '' ? `Changed to ${L.kg(w)} kg` : `${L.kg(w)} kg logged`, o.k); },
  clearday: o => s.days[o.k] ? A.askclear('all|' + o.k) : toast('Nothing is logged on that day.'),
  steps: o => { shut(); commit(() => { day().steps = +o.steps; }, `${n0(+o.steps)} steps`); },
  close: o => { shut(); commit(() => { const d = day(o.k); d.steps = opt(o.steps); d.sleep = opt(o.sleep); d.hunger = opt(o.hunger); d.note = o.note.trim() || undefined; d.closed = true; }, 'Day finished', o.k); },
  quickcal: o => { shut(); commit(() => eat({ n: o.n.trim() || 'Quick calories', k: +o.k, p: +o.p || 0 }), `${+o.k} cal logged`); },
  food: o => { shut(); const f = { id: o.id || 'c_' + uid(), n: o.n.trim(), s: o.s.trim(), k: +o.k, p: +o.p || 0, c: o.c }, i = s.foods.findIndex(x => x.id === o.id); ui.q = ''; commit(() => { if (i >= 0) s.foods[i] = { ...s.foods[i], ...f }; else { s.foods.push(f); eat(f); } }, i >= 0 ? 'Food updated' : `${f.n} saved and logged`); },
  savemeal: o => { shut(); commit(() => { s.foods.push({ id: 'c_' + uid(), n: o.n.trim(), s: o.s, k: +o.k, p: +o.p || 0, c: o.c }); }, 'Meal saved'); },
  entry: o => { shut(); commit(() => { const f = day().food.find(x => x.e === o.e); f.q = +o.q; f.m = o.m; }, 'Updated'); },
  goal: (o, fd) => { shut(); commit(() => { const g = s.goals.find(x => x.id === o.id), n = { name: o.name.trim(), pts: +o.pts }; if (!g || g.type === 'tick') Object.assign(n, { per: o.per, target: +o.target, days: o.per === 'week' ? fd.getAll('days').map(Number) : [] }); if (g) Object.assign(g, n); else s.goals.push({ id: uid(), type: 'tick', created: today, ...n }); }, 'Goal saved'); },
  profile: o => { if (!okProfile(o)) return; const p = L.normalise({ profile: { ...s.profile, ...o } }).profile; if (p.kcal < L.kcalFloor(p)) return toast(`${L.kcalFloor(p)} calories is the lowest target this app sets.`); shut(); commit(() => { s.profile = p; }, 'Saved'); },
  times: async o => { const ts = (o.snacks.match(/\d{1,2}:\d{2}/g) || []).map(t => t.padStart(5, '0')).filter(t => t < '24:00').sort(); s.times = { weigh: o.weigh, log: o.log, snacks: ts }; save(); render(); await send('ascent-reminders.ics', 'text/calendar', calendar(s, today)); toast('Open the file to add the reminders.'); },
};

document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.today) sel = today; if (b.dataset.a === 'tab') ui.slot = null; A[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('submit', e => { const f = e.target, h = FORMS[f.dataset.f]; if (!h) return; e.preventDefault(); const fd = new FormData(f); h(Object.fromEntries(fd), fd); });
document.addEventListener('input', e => {
  if (e.target.id === 'fq') { ui.q = e.target.value; $('#fr').innerHTML = foodResults(); }
  if (e.target.dataset.calc !== undefined) { const f = e.target.form; if (f.lk.value && f.lg.value) f.k.value = Math.round(f.lk.value / 4.184 * f.lg.value / 100); if (f.lp.value && f.lg.value) f.p.value = (f.lp.value * f.lg.value / 100).toFixed(1); }
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  try { const o = L.normalise(JSON.parse(await e.target.files[0].text())); if (!o.profile) throw 0;
    window.__in = o; open(`<h2>Restore this backup?</h2><p>It has ${Object.keys(o.days).length} days of data. It replaces everything in the app now.</p><button class="btn wide" data-a="doRestore">Restore</button>`); }
  catch { toast('That file is not an Ascent backup.'); }
  e.target.value = '';
});
A.doRestore = () => { s = window.__in; setup = null; save(); shut(); render(); toast('Restored'); };

// New day while the app was in the background: move to it.
const refresh = () => { const k = L.key(new Date()); if (k !== today) { if (sel === today) sel = k; today = k; ui.slot = null; } if (s.profile && !sheet.open && !view.contains(document.activeElement)) keep(); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); }); setInterval(refresh, 6e4);
addEventListener('storage', e => { if (e.key === KEY && !DEMO) { s = load(); render(); } });

if (DEMO) { const { demo } = await import('./demo.js'); s = L.normalise(demo(today, q.get('demo'))); } else s = load();
if (!s.profile) setup = newSetup();
render(); bindCharts(view);
if (s.profile && q.get('do') === 'weigh') A.weigh();
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js');
