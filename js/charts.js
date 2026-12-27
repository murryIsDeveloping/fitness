// SVG charts as strings, plus one shared hover/tap tooltip handler.
import { diffDays, fmtDay, addDays, weekStart, dayScore, kg, clock } from './logic.js';
const W = 360, H = 200, L = 36, R = 10, T = 12, B = 24;
const hits = (pts) => `data-pts="${encodeURIComponent(JSON.stringify(pts))}"`;

export function weightChart(tr, goal) {
  if (tr.length < 2) return '<p class="muted">Two weigh-ins and your trend line appears here.</p>';
  const a = tr[0].k, n = Math.max(1, diffDays(a, tr[tr.length - 1].k)), vs = tr.flatMap(p => [p.w, p.t]);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (goal < lo && lo - goal < (hi - lo) + 2) lo = goal;
  const step = [0.5, 1, 2, 5, 10, 20].find(s => (hi - lo) / s <= 4) || 50;
  lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step; if (hi === lo) hi += step;
  const x = k => L + (W - L - R) * diffDays(a, k) / n, y = v => T + (H - T - B) * (hi - v) / (hi - lo);
  let g = '';
  for (let v = lo; v <= hi + 1e-6; v += step) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${+v.toFixed(1)}</text>`;
  if (goal >= lo && goal <= hi) g += `<line class="ref" x1="${L}" x2="${W - R}" y1="${y(goal)}" y2="${y(goal)}"/><text x="${L + 4}" y="${y(goal) - 5}">Goal ${goal}</text>`;
  const end = tr[tr.length - 1];
  return `<div class="legend"><span><i class="dot"></i>Weigh-in</span><span><i class="ln"></i>Trend</span></div>
  <div class="chart" ${hits(tr.map(p => ({ x: x(p.k), y: y(p.t), t: `${fmtDay(p.k)}${p.at ? ' ' + clock(p.at) : ''}: ${kg(p.w)} kg, trend ${p.t.toFixed(2)}` })))}><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight from ${tr[0].w} to ${end.w} kg, trend now ${end.t.toFixed(1)}">${g}
  ${tr.map(p => `<circle class="raw" cx="${x(p.k)}" cy="${y(p.w)}" r="2.5"/>`).join('')}
  <path class="trend" d="${tr.map((p, i) => (i ? 'L' : 'M') + x(p.k).toFixed(1) + ' ' + y(p.t).toFixed(1)).join('')}"/><circle class="end" cx="${x(end.k)}" cy="${y(end.t)}" r="5"/>
  <text x="${L}" y="${H - 6}">${fmtDay(a, { day: 'numeric', month: 'short' })}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fmtDay(end.k, { day: 'numeric', month: 'short' })}</text><line class="cross" y1="${T}" y2="${H - B}"/></svg><div class="tip" hidden></div></div>`;
}

export function kcalChart(rows, target) { // rows: {k, v, closed}
  const max = Math.max(target * 1.2, ...rows.map(r => r.v)), step = max > 4000 ? 2000 : max > 2000 ? 1000 : 500, hi = Math.ceil(max / step) * step;
  const y = v => T + (H - T - B) * (1 - v / hi), slot = (W - L - R) / rows.length, bw = Math.min(24, slot - 4), b = H - B;
  let g = '';
  for (let v = 0; v <= hi; v += step) g += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v.toLocaleString()}</text>`;
  const bars = rows.map((r, i) => { const x = L + slot * i + (slot - bw) / 2, t = y(r.v), q = Math.min(4, b - t); return r.v ? `<path class="bar" d="M${x} ${b}V${t + q}q0 ${-q} ${q} ${-q}h${bw - 2 * q}q${q} 0 ${q} ${q}V${b}z"/>` : ''; }).join('');
  const dl = rows.map((r, i) => i % 3 === 1 ? `<text x="${L + slot * (i + .5)}" y="${H - 6}" text-anchor="middle">${fmtDay(r.k, { day: 'numeric', month: 'short' })}</text>` : '').join('');
  return `<div class="legend"><span><i class="dash"></i>Target ${target.toLocaleString()}</span></div><div class="chart" ${hits(rows.map((r, i) => ({ x: L + slot * (i + .5), y: y(r.v), t: `${fmtDay(r.k)}: ${r.v ? r.v.toLocaleString() + ' cal' : 'not logged'}, target ${target.toLocaleString()}` })))}><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Calories per day for two weeks against a target of ${target}">${g}${bars}<line class="ref" x1="${L}" x2="${W - R}" y1="${y(target)}" y2="${y(target)}"/>${dl}<line class="cross" y1="${T}" y2="${b}"/></svg><div class="tip" hidden></div></div>`;
}

export function heatmap(s, today, weeks = 14) {
  const first = addDays(weekStart(today), -7 * (weeks - 1)), c = 22; let o = '', pts = [];
  for (let i = 0; i < weeks * 7; i++) {
    const k = addDays(first, i); if (k > today) break;
    const { done, total } = dayScore(s, k), r = total ? done / total : 0, x = 34 + Math.floor(i / 7) * c, y = (i % 7) * c;
    o += `<rect class="h${done ? Math.min(4, Math.ceil(r * 4)) : 0}" x="${x}" y="${y}" width="${c - 3}" height="${c - 3}" rx="4"/>`;
    pts.push({ x: x + 9.5, y: y + 9.5, t: `${fmtDay(k)}: ${done} of ${total} daily goals` });
  }
  return `<div class="chart" data-2d ${hits(pts)}><svg viewBox="0 0 ${W} 154" role="img" aria-label="Daily goals completed, last ${weeks} weeks">${['Mon', '', 'Wed', '', 'Fri', '', 'Sun'].map((d, i) => `<text x="0" y="${i * c + 14}">${d}</text>`).join('')}${o}</svg><div class="tip" hidden></div></div>`;
}

export function bindCharts(root) {
  const move = e => {
    const c = e.target.closest?.('.chart'); root.querySelectorAll('.tip').forEach(t => { if (t.parentNode !== c) t.hidden = true; });
    root.querySelectorAll('.cross').forEach(l => l.classList.toggle('on', !!c && c.contains(l)));
    if (!c) return;
    const svg = c.querySelector('svg'), r = svg.getBoundingClientRect(), sc = W / r.width, mx = (e.clientX - r.left) * sc, my = (e.clientY - r.top) * sc, two = 'd' in c.dataset || c.hasAttribute('data-2d');
    const pts = JSON.parse(decodeURIComponent(c.dataset.pts)); let best = pts[0], bd = 1e9;
    for (const p of pts) { const d = Math.abs(p.x - mx) + (two ? Math.abs(p.y - my) : 0); if (d < bd) { bd = d; best = p; } }
    const tip = c.querySelector('.tip'), cr = c.querySelector('.cross'); tip.textContent = best.t; tip.hidden = false;
    const px = best.x / sc; tip.style.left = Math.max(0, Math.min(r.width - tip.offsetWidth, px - tip.offsetWidth / 2)) + 'px'; tip.style.top = Math.max(-34, best.y / sc - 40) + 'px';
    if (cr) { cr.setAttribute('x1', best.x); cr.setAttribute('x2', best.x); }
  };
  root.addEventListener('pointermove', move); root.addEventListener('pointerdown', move);
}

// Hero: a ridge whose shape comes from the peak's index. t = share climbed (0 to 1).
export function ridge(i, t) {
  let seed = i * 97 + 13; const rnd = () => (seed = (seed * 16807 + 7) % 2147483647) / 2147483647; for (let j = 0; j < 5; j++) rnd();
  const n = 9, top = [250, 26], pts = [[0, 146]];
  for (let j = 1; j < n; j++) { const f = j / n; pts.push([f * top[0] + (rnd() - .5) * 10, 146 - (146 - top[1]) * (f ** 1.35) + (rnd() - .5) * 13]); }
  pts.push(top);
  const down = [[278, 52 + rnd() * 10], [300, 60 + rnd() * 12], [332, 96], [360, 112]];
  const len = []; let tot = 0; for (let j = 1; j < pts.length; j++) { tot += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); len.push(tot); }
  const goal = tot * t, j = Math.max(0, len.findIndex(l => l >= goal)), a = pts[j], b = pts[j + 1], prev = j ? len[j - 1] : 0, f = (goal - prev) / (len[j] - prev);
  const me = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], P = q => q.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
  const contours = [26, 52, 78, 104].map(d => `<path class="contour" d="M${P([...pts, ...down].map(([x, y]) => [x, y + d * (1 - Math.abs(x - 250) / 900)]))}"/>`).join('');
  return `<svg class="ridge" viewBox="0 0 360 170" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path class="rock" d="M${P([...pts, ...down])}L360 170L0 170z"/>${contours}<path class="route" d="M${P([...pts, ...down])}"/><path class="done" d="M${P([...pts.slice(0, j + 1), me])}"/><path class="flag" d="M250 26V6l15 5-15 5"/><circle class="me" cx="${me[0]}" cy="${me[1]}" r="6"/></svg>`;
}
