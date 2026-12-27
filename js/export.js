// PDF report (real selectable text, written by hand so there is no library), calendar file, backup, share.
import * as L from './logic.js';

const MAP = { '\u2013': '-', '\u2014': '-', '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"', '\u2026': '...', '\u2022': '-' };
const latin = s => String(s).replace(/[\u2010-\u2026]/g, c => MAP[c] || '-').replace(/[^\x20-\x7e\xa0-\xff]/g, '?');
const ctx = document.createElement('canvas').getContext('2d');
const width = (s, size, bold) => { ctx.font = `${bold ? 'bold ' : ''}${size}px Arial, "Liberation Sans", Helvetica, sans-serif`; return ctx.measureText(s).width * 1.03; };

class Pdf {
  constructor() { this.pages = []; this.add(); }
  add() { this.cur = []; this.pages.push(this.cur); this.y = 800; }
  need(h) { if (this.y - h < 45) this.add(); }
  raw(s) { this.cur.push(s); }
  put(s, x, y, size = 9.5, bold = false) { this.raw(`BT /F${bold ? 2 : 1} ${size} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${latin(s).replace(/[\\()]/g, '\\$&')}) Tj ET`); }
  text(s, { size = 9.5, bold = false, gap = 3, x = 45 } = {}) {
    const max = 550 - x;
    for (const para of String(s).split('\n').map(latin)) {
      let line = '';
      const flush = () => { this.need(size + 4); this.y -= size + 3; this.put(line, x, this.y, size, bold); line = ''; };
      for (let w of para.split(' ')) {
        while (width(w, size, bold) > max) { let n = w.length; while (width(w.slice(0, n), size, bold) > max) n--; if (line) flush(); line = w.slice(0, n); flush(); w = w.slice(n); }
        if (line && width(line + ' ' + w, size, bold) > max) flush();
        line += (line ? ' ' : '') + w;
      }
      if (line) flush();
    }
    this.y -= gap;
  }
  h(s) { this.need(60); this.y -= 10; this.text(s, { size: 13, bold: true, gap: 4 }); }
  table(head, rows, cols) {
    const row = (r, b) => { this.y -= 12; r.forEach((c, i) => this.put(c ?? '-', cols[i], this.y, 8, b)); };
    const top = () => { row(head, true); this.raw(`0.7 G 0.5 w 45 ${(this.y - 3).toFixed(1)} m 550 ${(this.y - 3).toFixed(1)} l S 0 G`); this.y -= 3; };
    this.need(40); top();
    for (const r of rows) { if (this.y - 14 < 45) { this.add(); top(); } row(r); }
    this.y -= 6;
  }
  chart(tr) {
    this.need(150); const x0 = 80, w = 460, h = 110, y0 = this.y - h - 8, vs = tr.flatMap(p => [p.w, p.t]), lo = Math.floor(Math.min(...vs)), hi = Math.max(lo + 1, Math.ceil(Math.max(...vs))), n = Math.max(1, L.diffDays(tr[0].k, tr[tr.length - 1].k));
    const X = k => (x0 + w * L.diffDays(tr[0].k, k) / n).toFixed(1), Y = v => (y0 + h * (v - lo) / (hi - lo)).toFixed(1);
    this.raw(`0.8 G 0.5 w ${x0} ${y0} m ${x0 + w} ${y0} l S ${x0} ${y0 + h} m ${x0 + w} ${y0 + h} l S 0.6 g`);
    for (const p of tr) this.raw(`${(X(p.k) - 1).toFixed(1)} ${(Y(p.w) - 1).toFixed(1)} 2 2 re f`);
    this.raw(`0 g 0.78 0.27 0.05 RG 1.6 w ${tr.map((p, i) => `${X(p.k)} ${Y(p.t)} ${i ? 'l' : 'm'}`).join(' ')} S 0 G`);
    this.put(`${hi} kg`, 45, y0 + h - 3, 8); this.put(`${lo} kg`, 45, y0 - 3, 8); this.put(tr[0].k, x0, y0 - 12, 8); this.put(tr[tr.length - 1].k, x0 + w - 42, y0 - 12, 8);
    this.y = y0 - 18;
  }
  bytes() {
    const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'], kids = [];
    this.pages.forEach((p, i) => {
      this.cur = p; this.put(`Page ${i + 1} of ${this.pages.length}`, 495, 25, 8);
      const s = p.join('\n'); objs.push(`<< /Length ${s.length} >>\nstream\n${s}\nendstream`); const c = objs.length;
      objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${c} 0 R >>`); kids.push(`${objs.length} 0 R`);
    });
    objs[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${kids.length} >>`;
    let out = '%PDF-1.4\n'; const off = [];
    objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xr = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
    return Uint8Array.from(out, c => c.charCodeAt(0));
  }
}

const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null;
const f1 = v => v == null ? '-' : v.toFixed(1);

export function report(s, today, days) {
  const p = s.profile, d = new Pdf(), a = L.analyse(s, today), pl = L.plan(p, a.current), ks = Object.keys(s.days).filter(k => k <= today && k > L.addDays(today, -days)).sort();
  const tr = L.trend(s).filter(x => ks.includes(x.k)), goals = s.goals.filter(g => !g.archived), tick = goals.filter(g => g.type === 'tick'), st = L.streak(s, today);
  d.text('Weight loss progress report', { size: 20, bold: true, gap: 4 });
  d.text(`Created ${today}. Covers ${ks[0] || today} to ${today}. Weights in kg, energy in kcal, protein in grams.`);
  d.h('Instructions for the AI reading this');
  d.text('You are my weight loss coach. This is my own tracked data. Please:');
  ['Tell me if I am on track, based on the weight trend and not single weigh-ins.', 'If I am stalling, rank the most likely reasons and point to the evidence in the data. Consider missed or incomplete food logs, weekends, steps, sleep, water retention, and an outdated calorie target.',
    'Look at the foods I actually eat and suggest specific swaps.', 'Give me the 1 to 3 most useful changes for the next two weeks, with numbers.', 'Say what is going well. If something is unclear, ask me before guessing.', 'Do not suggest a calorie target below ' + L.kcalFloor(p) + '. Flag anything I should see a doctor about.']
    .forEach((t, i) => d.text(`${i + 1}. ${t}`, { gap: 1, x: 55 }));
  d.h('About me');
  d.text(`${{ m: 'Male', f: 'Female', x: 'Sex not stated' }[p.sex]}, about ${new Date().getFullYear() - p.birthYear} years old, ${p.height} cm. Started ${p.startDate} at ${L.startWeight(s)} kg. Goal ${p.goalWeight} kg, planned pace ${p.pace} kg a week.`);
  d.text(`Daily targets: ${p.kcal} kcal, ${p.protein} g protein, ${p.steps} steps. Formula-estimated maintenance: ${pl.tdee} kcal (Mifflin-St Jeor, activity x${L.ACTIVITY[p.activity]}). Exercise calories are not added back.`);
  d.h('Where I am now');
  d.text(`Trend weight ${f1(a.current)} kg (${(a.current - L.startWeight(s)).toFixed(1)} kg since the start). Last 28 days: ${a.rate == null ? 'not enough weigh-ins for a rate' : a.rate.toFixed(2) + ' kg a week'}. Streak ${st.n} days, best ${st.best}.`);
  d.text(`Last 28 days, using days that look complete (finished in the app, or at least 60% of target logged): average ${a.avg ? Math.round(a.avg) : '-'} kcal and ${a.prot ? Math.round(a.prot) : '-'} g protein. ${Math.round(a.cover * 100)}% of days look complete. Average steps ${a.steps ? Math.round(a.steps) : '-'}.${a.maint ? ` Maintenance estimated from my own data: ${a.maint} kcal.` : ''}`);
  d.text("Lifetime totals: " + L.milestones(s, today).map(m => `${m.name.toLowerCase()} ${m.id === "lost" ? m.v.toFixed(1) : Math.floor(m.v)} ${m.unit}`).join(", ") + ".");
  if (a.findings.length) { d.text("The app's own checks flagged:", { gap: 1 }); a.findings.forEach(f => d.text(`- ${f.title}: ${f.why}`, { gap: 1, x: 55 })); }
  if (tr.length > 1) { d.h('Weight: dots are weigh-ins, line is trend'); d.chart(tr); }
  d.h('Week by week');
  const wk = [...new Set(ks.map(L.weekStart))];
  d.table(['Week of', 'Avg weight', 'Avg kcal', 'Avg protein', 'Full logs', 'Avg steps', 'Weekly goals done'], wk.map(w => {
    const ds = Array.from({ length: 7 }, (_, i) => L.addDays(w, i)).filter(k => s.days[k] && k <= today).map(k => s.days[k]), fd = ds.filter(x => x.closed), ww = ds.filter(x => x.w).map(x => x.w);
    return [w, ww.length ? (ww.reduce((x, y) => x + y, 0) / ww.length).toFixed(1) : '-', avg(fd.map(L.kcalOf)), avg(fd.map(L.proteinOf)), `${fd.length}/7`, avg(ds.filter(x => x.steps != null).map(x => x.steps)), goals.filter(g => g.per === 'week').map(g => `${g.name.split(' ')[0]} ${L.weekCount(s, g, w)}/${g.target}`).join(', ')];
  }), [45, 105, 165, 215, 275, 325, 380]);
  d.text('Averages for kcal and protein use only days I marked as finished.', { size: 8 });
  d.h('Day by day');
  d.table(['Date', 'Weight', 'Kcal', 'Protein', 'Log full?', 'Steps', 'Sleep h', 'Hunger/5', 'Activity'], ks.map(k => { const x = s.days[k]; let t = tick.filter(g => x.ticks[g.id]).map(g => g.per === "week" && (x.moves || []).some(m => m.g === g.id) ? x.moves.filter(m => m.g === g.id).map(m => m.n).join(", ") : `${g.name.slice(0, 18)}${x.ticks[g.id] > 1 ? ' x' + x.ticks[g.id] : ''}`).join(', '); if (t.length > 46) t = t.slice(0, 44) + '..';
    return [L.fmtDay(k, { weekday: 'short' }) + ' ' + k, x.w ? L.kg(x.w) : "-", x.food.length ? L.kcalOf(x) : '-', x.food.length ? L.proteinOf(x) : '-', x.closed ? 'yes' : 'no', x.steps, x.sleep, x.hunger, t]; }), [45, 118, 155, 190, 228, 270, 310, 345, 390]);
  const cnt = new Map(); for (const k of ks) for (const f of s.days[k].food) { const c = cnt.get(f.n) || { n: 0, k: 0 }; c.n++; c.k += f.k * f.q; cnt.set(f.n, c); }
  if (cnt.size) { d.h('Foods I eat most, by total calories'); d.table(['Food', 'Times', 'Total kcal'], [...cnt].sort((x, y) => y[1].k - x[1].k).slice(0, 25).map(([n, c]) => [n.slice(0, 55), c.n, Math.round(c.k)]), [45, 330, 400]); }
  const mv = new Map(); for (const k of ks) for (const m of s.days[k].moves || []) { const c = mv.get(m.n) || { n: 0 }; c.n++; c.k = k; mv.set(m.n, c); }
  if (mv.size) { d.h("Exercise I did"); d.table(["What", "Times", "Last done"], [...mv].sort((x, y) => y[1].n - x[1].n).map(([n, c]) => [n.slice(0, 55), c.n, c.k]), [45, 330, 400]); }
  const wi = ks.filter(k => s.days[k].wi?.some(x => x.t)), tod = L.timeOfDay(s);
  if (wi.length) { d.h('Weigh-in times, 24-hour'); d.text('The first weigh-in of a day is the one used for the trend.', { gap: 2 }); if (tod.length) d.text('Average difference from trend: ' + tod.map(x => `${x.name.toLowerCase()} ${x.diff >= 0 ? '+' : ''}${x.diff.toFixed(1)} kg (${x.n} weigh-ins)`).join(', ') + '.', { gap: 2 });
    d.text(wi.map(k => `${k}: ${s.days[k].wi.map(x => `${L.kg(x.w)}${x.t ? ' at ' + x.t : ''}`).join(', ')}`).join('; '), { size: 8.5 }); }
  const waist = ks.filter(k => s.days[k].waist); if (waist.length) { d.h('Waist, cm'); d.text(waist.map(k => `${k}: ${s.days[k].waist}`).join('   ')); }
  const notes = ks.filter(k => s.days[k].note); if (notes.length) { d.h('My notes'); notes.forEach(k => d.text(`${k}: ${s.days[k].note.replace(/\s+/g, ' ')}`, { gap: 1 })); }
  const fk = ks.filter(k => s.days[k].food.length).slice(-28);
  if (fk.length) { d.h('Food log, last 28 logged days'); fk.forEach(k => d.text(`${k}: ` + s.days[k].food.map(f => `${f.q !== 1 ? f.q + ' x ' : ''}${f.n} (${Math.round(f.k * f.q)})`).join('; '), { size: 8.5, gap: 2 })); }
  return d.bytes();
}

export async function send(name, type, data) {
  const file = new File([data], name, { type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true; } catch (e) { if (e.name === 'AbortError') return false; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); return true;
}

export function calendar(s, today) {
  const E = t => t.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, ' '), D = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], d0 = today.replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ''); let i = 0;
  const ev = (time, name, days) => { let start = today; if (days) while (!days.includes(L.toDate(start).getDay())) start = L.addDays(start, 1);
    return ['BEGIN:VEVENT', `UID:ascent-${++i}-${d0}@local`, `DTSTAMP:${stamp}`, `DTSTART:${start.replace(/-/g, '')}T${time.replace(':', '')}00`, 'DURATION:PT5M', `RRULE:FREQ=${days ? 'WEEKLY;BYDAY=' + days.map(x => D[x]).join(',') : 'DAILY'}`, `SUMMARY:${E(name)}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${E(name)}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']; };
  const live = id => s.goals.find(g => g.id === id && !g.archived), out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ascent//EN'];
  if (live('weigh')) out.push(...ev(s.times.weigh, 'Weigh in'));
  const sn = live('snack'); if (sn) s.times.snacks.forEach(t => out.push(...ev(t, `Stand up: ${sn.name}`)));
  s.goals.filter(g => !g.archived && g.per === 'week' && g.days.length).forEach(g => out.push(...ev('17:00', g.name, g.days)));
  out.push(...ev(s.times.log, 'Finish food log and steps'), 'END:VCALENDAR'); return out.join('\r\n');
}
