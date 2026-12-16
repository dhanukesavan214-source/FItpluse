const app = document.getElementById('app'), page = document.body.dataset.page;
const get = (k, d = []) => { try { return JSON.parse(localStorage.getItem('fp_' + k)) ?? d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem('fp_' + k, JSON.stringify(v)); } catch {} };
const db = { from: t => ({
  insert: v => (set(t, [{ id: String(Date.now()), ...v }, ...get(t)]), {}),
  update: v => ({ eq: (_, id) => (set(t, get(t).map(x => x.id === id ? { ...x, ...v } : x)), {}) }),
  delete: () => ({ eq: (_, id) => (set(t, get(t).filter(x => x.id !== id)), {}) })
}) };
let profile = get('profile', {});
const user = { user_metadata: { name: 'Champ' } };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const day = (n = 0) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toLocaleDateString('en-CA'); };
const sum = (a, k) => a.reduce((t, x) => t + (+x[k] || 0), 0);
const bar = (label, v, max) => `<div>${esc(label)}: ${v}<div class="bar"><i style="width:${Math.min(100, v / (max || 1) * 100)}%"></i></div></div>`;
const tile = (l, v) => `<div class="tile">${l}<strong>${v}</strong></div>`;
const ok = r => r;
const saveProfile = async d => set('profile', profile = d);
const rows = async t => get(t).sort((a, b) => b.day.localeCompare(a.day));
function nav() {
  $('nav').innerHTML = '<b>⚡ FITPULSE</b>' + ['index:🏠:Home', 'dashboard:📊:Dashboard', 'activity:🏃:Activity', 'workout:🏋️:Workout', 'progress:📈:Progress', 'profile:👤:Profile']
    .map(x => { const [f, i, n] = x.split(':'); return `<a class="${f === page ? 'on' : ''}" href="${f}.html"><span>${i}</span>${n}</a>`; }).join('');
}
const cols = data => { const m = Math.max(1, ...data.map(x => x[1])); return `<div class="cols">${data.map(([d, v]) => `<div><small>${v}</small><i style="height:${v / m * 130 + 3}px"></i>${d.slice(8)}</div>`).join('')}</div>`; };
const week = list => [6, 5, 4, 3, 2, 1, 0].map(n => [day(n), sum(list.filter(x => x.day === day(n)), 'minutes')]);
function demo() {
  set('activity_logs', [0, 1, 2, 3, 4, 5, 6].map(n => ({ id: 'd' + n, type: ['Walking', 'Running', 'Cycling'][n % 3], minutes: 30 + (n * 17) % 40, km: 2 + n % 4, steps: 4000 + (n * 1300) % 5000, day: day(n), note: 'Demo' })));
  set('workout_logs', [0, 2, 4, 5, 6].map(n => ({ day: day(n), minutes: 35, parts: ['Chest', 'Legs', n % 4 ? 'Back' : 'Abs'], exercises: ['Push-up', 'Chair squat'] })));
  location.reload();
}
function countUp() {
  document.querySelectorAll('.tile strong').forEach(el => {
    const end = Number(el.textContent); if (!end) return; let i = 0;
    const t = setInterval(() => { el.textContent = Math.round(end * ++i / 30); if (i === 30) clearInterval(t); }, 30);
  });
}
