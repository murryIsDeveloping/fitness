// Sample data for ?demo (losing) and ?demo=stall. Never saved.
import { addDays, toDate } from './logic.js';
import { FOODS } from './data.js';
export function demo(today, mode) {
  let x = 7; const r = () => (x = (x * 16807) % 2147483647) / 2147483647, days = {}, N = 75, pick = ids => ids.map(i => FOODS.find(f => f.id === 'f_' + i));
  const menu = [['Breakfast', pick(['eggs_on_toast', 'porridge_with_light_milk'])], ['Breakfast', pick(['flat_white_full_cream'])], ['Lunch', pick(['chicken_wrap', 'chicken_salad', 'sushi_rolls_2'])], ['Snack', pick(['greek_yoghurt_high_protein', 'apple', 'almonds'])], ['Dinner', pick(['chicken_rice_veg', 'spaghetti_bolognese', 'steak_potato_veg'])]];
  for (let i = N; i >= 0; i--) {
    const k = addDays(today, -i), t = N - i, wd = toDate(k).getDay(), base = mode === 'stall' ? 92 - Math.min(t, 45) * .08 : 92 - t * .075, food = [];
    for (const [m, fs] of menu) { if (i === 0 && m !== 'Breakfast') continue; const f = fs[Math.floor(r() * fs.length)]; food.push({ e: k + food.length, id: f.id, n: f.n, k: f.k, p: f.p, q: 1, m }); }
    if ([0, 6].includes(wd) && i) food.push({ e: k + 'b', id: 'f_beer', n: 'Beer', k: 140, p: 1, q: 3, m: 'Dinner' }, { e: k + 'p', id: 'f_pizza', n: 'Pizza', k: 560, p: 24, q: 1, m: 'Snack' });
    days[k] = { w: r() < .88 || i < 1 ? +(base + (r() - .5) * 1.3).toFixed(1) : undefined, wt: '07:05', steps: i ? Math.round(7500 + r() * 6000) : 3200, food, closed: i > 0 && r() < .93, sleep: 6.5 + Math.round(r() * 4) / 4, hunger: 1 + Math.floor(r() * 4), ticks: i ? { snack: 2 + Math.floor(r() * 3), ...([1, 3, 6].includes(wd) && r() < .85 && { jog: 1 }), ...(wd === 4 && { climb: 1 }), ...(wd === 2 && { legs: 1 }), ...(wd === 5 && r() < .8 && { full: 1 }) } : { snack: 1 }, moves: i && [1, 3, 6].includes(wd) ? [{ g: "jog", id: ["easy", "hard20", "intervals"][i % 3], n: ["Easy jog", "Hard 20", "One-minute repeats"][i % 3] }] : [], note: i === 9 ? 'Work dinner, went over. Knee a bit sore (left).' : undefined };
  }
  return { profile: { name: 'Demo', sex: 'm', birthYear: 1990, height: 180, startWeight: 92, startDate: addDays(today, -N), goalWeight: 80, activity: 'light', pace: .5, kcal: 2050, protein: 140, steps: 10000 }, foods: [...new Set(menu.flatMap(m => m[1]))].concat(pick(['banana', 'beer', 'pizza'])), days };
}
