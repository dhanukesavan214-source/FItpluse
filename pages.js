const EX = `Wall push-up|Chest|0|1|Hands on wall, lower chest, push back
Push-up|Chest|0|2|Body straight, chest near floor, press up
Dumbbell bench press|Chest|1|2|Lower to chest level, press up
Bird dog|Back|0|1|On all fours, extend opposite arm and leg
Band row|Back|1|1|Pull band to ribs, squeeze shoulder blades
Lat pulldown|Back|2|2|Pull bar to upper chest, control return
Arm circles|Shoulders|0|1|Small controlled circles both ways
Pike push-up|Shoulders|0|3|Hips high, lower head, press up
Dumbbell shoulder press|Shoulders|1|2|Press overhead, ribs down
Towel curl hold|Biceps|0|1|Pull up on towel pinned under foot
Dumbbell curl|Biceps|1|1|Elbows by sides, curl slowly
Bench dip|Triceps|0|2|Hands on sturdy chair, bend elbows, press
Band pushdown|Triceps|1|1|Elbows fixed, straighten arms
Dead bug|Abs|0|1|Lower back down, extend opposite limbs
Plank|Abs|0|2|Forearms down, hold straight line
Chair squat|Legs|0|1|Sit back to chair, stand up
Reverse lunge|Legs|0|2|Step back, lower gently, return
Leg press|Legs|2|2|Push platform, do not lock knees
Glute bridge|Glutes|0|1|Lie down, lift hips, squeeze
Single leg bridge|Glutes|0|3|Bridge with one leg raised`.split('\n').map(l => { const [name, part, eq, lv, how] = l.split('|'); return { name, part, eq: +eq, lv: +lv, how }; });
const PARTS = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Abs', 'Legs', 'Glutes'];
const AVOID = { knee: ['Legs'], back: ['Back', 'Glutes'], shoulder: ['Shoulders', 'Chest', 'Triceps'] };

function pool(p, recent) {
  let lv = +p.level || 1; if (p.age < 18 || p.age >= 60) lv = Math.min(lv, 2);
  const blocked = (p.limits || []).flatMap(l => AVOID[l] || []);
  return EX.filter(e => e.lv <= lv && e.eq <= +(p.equip || 0) && (p.parts || []).includes(e.part) && !blocked.includes(e.part) && !recent.includes(e.part)).sort((a, b) => b.lv - a.lv || b.eq - a.eq);
}
function plan(p, list) {
  const n = Math.max(2, Math.min(8, Math.floor((+p.time || 30) / 6))), out = [];
  for (let r = 0; r < 5; r++) for (const part of PARTS) { const e = list.filter(x => x.part === part)[r]; if (e && out.length < n) out.push(e); }
  return out;
}
const dose = (e, p) => `${p.level == 1 ? 2 : 3} sets × ${['Plank', 'Towel curl hold'].includes(e.name) ? '20-30 sec' : p.goal === 'Strength' ? '6-10 reps' : '10-15 reps'}, rest ${p.goal === 'Strength' ? 90 : 60}s`;

const IMG = { 'Push-up': 'pushup', 'Chair squat': 'squat', Plank: 'plank', 'Reverse lunge': 'lunge' };
const HUE = ['#9dff20', '#22e4ff', '#b06bff', '#ffb020', '#ff3d8b', '#ffe600', '#3d8bff', '#ff6a3d'];
const R = (p, x, y, w, h) => `<rect data-p="${p}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`;
const man = (o, parts) => `<g transform="translate(${o})"><circle cx="50" cy="14" r="12"/>${parts}</g>`;
const limbs = arm => R('Shoulders', 14, 30, 18, 16) + R('Shoulders', 68, 30, 18, 16) + R(arm, 10, 48, 14, 40) + R(arm, 76, 48, 14, 40) + R('Legs', 30, 108, 18, 80) + R('Legs', 52, 108, 18, 80);
const BODY = `<svg class="body" viewBox="0 0 220 195">${man(0, limbs('Biceps') + R('Chest', 33, 30, 34, 26) + R('Abs', 36, 58, 28, 40))}${man(115, limbs('Triceps') + R('Back', 33, 30, 34, 52) + R('Glutes', 31, 84, 38, 22))}</svg>`;

const views = {
  async index() {
    app.innerHTML = `<section class="hero"><div><h1>BUILD YOUR<br><em>BETTER SELF.</em></h1><p>Get easy exercises, note your walks and runs, and see how you improve.</p><a class="btn" href="workout.html">Get Started →</a><a class="btn ghost" href="#features">Explore Features</a></div><img class="cut" src="person.png" alt="Man showing his back muscles"></section><div class="grid" id="features">${['🏋️ Personalized Workouts', '👟 Activity Tracking', '📊 Fitness Progress', '📋 Workout History', '🎯 Daily Goals', '📈 Fitness Analytics'].map(x => `<div class="card">${x}</div>`).join('')}</div><h2>How FITPULSE Works?</h2><div class="grid">${['Enter your details', 'Pick body parts', 'Say where you exercise', 'Do the exercises', 'See your results'].map((x, i) => `<div class="card"><span class="num">${i + 1}</span> ${x}</div>`).join('')}</div>`;
  },
  async dashboard() {
    const a = await rows('activity_logs'), w = await rows('workout_logs'), t = a.filter(x => x.day === day()), goal = +profile.goalMin || 30;
    const week = [6, 5, 4, 3, 2, 1, 0].map(n => [day(n), sum([...a, ...w].filter(x => x.day === day(n)), 'minutes')]);
    app.innerHTML = `<h1>Welcome back, ${esc(profile.name || user.user_metadata.name)}! 👋</h1><p>Keep going! You're getting stronger every day.</p><div class="grid">${tile('👟 Steps today', sum(t, 'steps'))}${tile('⏱️ Active min', sum(t, 'minutes') + sum(w.filter(x => x.day === day()), 'minutes'))}${tile('🔥 Activities', t.length)}${tile('🏆 Workouts', w.filter(x => x.day === day()).length)}</div>
    <div class="card">${bar('Today’s target (minutes: ' + goal + ')', week[6][1], goal)}</div><div class="card"><h3>Exercise minutes, last 7 days</h3>${cols(week)}</div><div class="card"><h3>What to do next</h3><p>${a.length ? '✅' : '1️⃣'} Add your walk, run or cycle in <a href="activity.html">Activity</a></p><p>${w.length ? '✅' : '2️⃣'} Get exercises in <a href="workout.html">Workout</a></p><p>${a.length && w.length ? '✅' : '3️⃣'} See your results in <a href="progress.html">Progress</a></p></div><a class="btn" href="activity.html">Add activity</a><a class="btn" href="workout.html">Start workout</a><button onclick="demo()">Show sample data (replaces your records)</button>`;
  },
  async activity() {
    const a = await rows('activity_logs'); let id;
    app.innerHTML = `<h1>Activity</h1><form id="f" class="card"><select name="type"><option>Walking</option><option>Running</option><option>Cycling</option><option>Other</option></select><input name="minutes" type="number" min="1" max="600" placeholder="Minutes" required><input name="km" type="number" step="0.1" min="0" placeholder="Distance km"><input name="steps" type="number" min="0" max="100000" placeholder="Steps"><input name="day" type="date" value="${day()}" max="${day()}" required><input name="note" placeholder="Notes"><button>Save</button></form><div class="card"><h3>Your minutes in the last 7 days</h3><svg viewBox="0 0 300 110" width="100%"><polygon fill="#8cff0033" points="0,110 ${week(a).map((x, i) => i * 50 + ',' + (105 - Math.min(x[1], 100))).join(' ')} 300,110"/><polyline fill="none" stroke="#9dff20" stroke-width="3" points="${week(a).map((x, i) => i * 50 + ',' + (105 - Math.min(x[1], 100))).join(' ')}"/></svg></div><select id="filter"><option value="">All</option><option>Walking</option><option>Running</option><option>Cycling</option><option>Other</option></select><div id="list"></div>`;
    const draw = () => $('#list').innerHTML = a.filter(x => !$('#filter').value || x.type === $('#filter').value).map(x => `<div class="card"><b>${esc(x.type)}</b> ${x.day} · ${x.minutes} min · ${x.km || 0} km<p>${esc(x.note)}</p><button data-e="${x.id}">Edit</button><button data-d="${x.id}">Delete</button></div>`).join('') || '<p>Innum activity illa. Mela add pannunga.</p>';
    draw(); $('#filter').onchange = draw;
    $('#list').onclick = async e => {
      const { e: ed, d } = e.target.dataset;
      if (d && confirm('Delete pannava?')) { ok(await db.from('activity_logs').delete().eq('id', d)); views.activity(); }
      if (ed) { id = ed; const x = a.find(y => y.id === ed); for (const el of $('#f').elements) if (el.name) el.value = x[el.name] ?? ''; scrollTo(0, 0); }
    };
    $('#f').onsubmit = async e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); v.km = +v.km; v.steps = +v.steps; ok(await (id ? db.from('activity_logs').update(v).eq('id', id) : db.from('activity_logs').insert(v))); views.activity(); };
  },
  async workout() {
    const p = profile, w = await rows('workout_logs');
    const sel = (n, o) => `<select name="${n}">${o.map(([v, t]) => `<option value="${v}" ${p[n] == v ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
    const chips = (n, o) => `<div class="chips">${o.map(v => `<label><input type="checkbox" name="${n}" value="${v}" ${(p[n] || []).includes(v) ? 'checked' : ''}>${v}</label>`).join('')}</div>`;
    app.innerHTML = `<h1>Workout Center</h1><form id="f" class="card"><input name="age" type="number" min="13" max="90" placeholder="Age" value="${esc(p.age)}" required>${sel('level', [[1, 'Beginner'], [2, 'Intermediate'], [3, 'Advanced']])}${sel('goal', [['General', 'General fitness'], ['Strength', 'Strength']])}${sel('equip', [[0, 'Home - no equipment'], [1, 'Home - dumbbells/bands'], [2, 'Gym']])}<input name="time" type="number" min="10" max="90" placeholder="Minutes available" value="${esc(p.time || 30)}"><h3>Body parts</h3>${BODY}<button type="button" id="full">Full body</button>${chips('parts', PARTS)}<h3>Any pain? Tick the place</h3>${chips('limits', Object.keys(AVOID))}<button>Get my workout</button></form><div id="out"></div>`;
    const paint = () => { const on = new FormData($('#f')).getAll('parts'); document.querySelectorAll('[data-p]').forEach(el => el.classList.toggle('lit', on.includes(el.dataset.p))); };
    paint(); $('#f').onchange = paint;
    $('#full').onclick = () => { document.querySelectorAll('[name=parts]').forEach(el => el.checked = true); paint(); };
    $('#f').onsubmit = async e => {
      e.preventDefault(); const f = new FormData(e.target), v = { ...profile, ...Object.fromEntries(f), parts: f.getAll('parts'), limits: f.getAll('limits') };
      await saveProfile(v);
      const recent = w.filter(x => x.day >= day(1)).flatMap(x => x.parts), list = pool(v, recent), chosen = plan(v, list);
      if (!chosen.length) return $('#out').innerHTML = '<div class="card">Match illa. Vera body part select pannunga, illa rest edunga (netru/inniku train panna parts skip aagum).</div>';
      let sec = 0, rest = 0, running = false; clearInterval(window.tm);
      const draw = () => {
        $('#out').innerHTML = (v.limits.length ? '<p>Pain irundha doctor/physio kitta kelunga.</p>' : '') + chosen.map((x, i) => `<div class="card"><label><input type="checkbox" style="width:auto" ${x.done ? 'checked' : ''} data-c="${i}"> <b>${x.name}</b></label> (${x.part})${IMG[x.name] ? `<img class="ex" src="${IMG[x.name]}.jpg" alt="${x.name}">` : ''}<p>${x.how}. ${dose(x, v)}</p><p>Pain vandha stop pannunga.</p><a target="_blank" href="https://www.youtube.com/results?search_query=${encodeURIComponent(x.name + ' form')}">Demo video search</a> <button data-s="${i}">Replace</button></div>`).join('') + '<div class="card"><h2 id="clock">0s</h2><button id="start">Start / Pause</button><button id="rest">Rest 60s</button><button id="end">Finish & save</button></div>';
        $('#start').onclick = () => running = !running; $('#rest').onclick = () => rest = 60;
        $('#end').onclick = async () => { const done = chosen.filter(x => x.done); if (!done.length) return alert('Oru exercise-aavadhu tick pannunga'); ok(await db.from('workout_logs').insert({ day: day(), minutes: Math.max(1, Math.round(sec / 60)), parts: [...new Set(done.map(x => x.part))], exercises: done.map(x => x.name) })); clearInterval(window.tm); alert('Super! Saved'); location.href = 'progress.html'; };
      };
      $('#out').onclick = e => { const { c, s } = e.target.dataset; if (c) chosen[c].done = e.target.checked; if (s) { const alt = list.find(x => x.part === chosen[s].part && !chosen.some(y => y.name === x.name)); alt ? (chosen[s] = alt, draw()) : alert('Vera option illa'); } };
      draw();
      window.tm = setInterval(() => { if (running) sec++; if (rest) rest--; $('#clock').textContent = `${sec}s ${rest ? '· rest ' + rest : ''}`; }, 1000);
    };
  },
  async progress() {
    const a = await rows('activity_logs'), w = await rows('workout_logs'), all = [...a, ...w];
    const since = n => all.filter(x => x.day >= day(n - 1)); let streak = 0; while (all.some(x => x.day === day(streak))) streak++;
    const count = k => all.filter(x => x.type === k).length, parts = w.flatMap(x => x.parts);
    const badges = [['First Workout', w.length >= 1], ['5 Workouts', w.length >= 5], ['10 Workouts', w.length >= 10], ['7-Day Streak', streak >= 7]];
    app.innerHTML = `<h1>Progress</h1><div class="grid">${tile('7 days min', sum(since(7), 'minutes'))}${tile('30 days min', sum(since(30), 'minutes'))}${tile('Workouts', w.length)}${tile('Streak', streak)}</div><div class="card"><h3>Activities</h3>${['Walking', 'Running', 'Cycling', 'Other'].map(k => bar(k, count(k), a.length)).join('')}</div><div class="card"><h3>Body parts you exercised</h3><div class="donut" style="background:conic-gradient(${(() => { let t = 0; return PARTS.map((k, i) => { const from = t; t += parts.filter(x => x === k).length / (parts.length || 1) * 100; return `${HUE[i]} ${from}% ${t}%`; }).join(); })()},#2a352c 0)"></div>${PARTS.map((k, i) => `<span style="color:${HUE[i]}">● ${k} ${parts.filter(x => x === k).length} </span>`).join('')}</div><div class="card"><h3>Minutes per day</h3>${cols(week(all))}</div><div class="card"><h3>Badges</h3>${badges.map(([n, y]) => `<p>${y ? '🏆' : '🔒'} ${n}</p>`).join('')}</div><div class="card"><h3>History</h3>${w.slice(0, 10).map(x => `<p>${x.day}: ${esc(x.exercises.join(', '))}</p>`).join('') || 'Innum workout illa'}</div>`;
  },
  async profile() {
    const p = profile;
    app.innerHTML = `<h1>Profile & Settings</h1><div class="card"><div class="avatar">${esc((p.name || 'C')[0])}</div><h2>${esc(p.name || 'Champ')}</h2></div><form id="f" class="card">${[['name', 'Name'], ['height', 'Height cm'], ['weight', 'Weight kg'], ['goalMin', 'Daily goal minutes']].map(([n, t]) => `<input name="${n}" placeholder="${t}" value="${esc(p[n])}">`).join('')}<button>Save</button></form><button id="out">Reset all data</button>`;
    $('#f').onsubmit = async e => { e.preventDefault(); await saveProfile({ ...profile, ...Object.fromEntries(new FormData(e.target)) }); alert('Saved'); };
    $('#out').onclick = () => { if (confirm('Ella data-vum delete pannava?')) { localStorage.clear(); location.href = 'index.html'; } };
  }
};
const HELP = {
  dashboard: 'This page shows what you did today.',
  activity: 'Walked, ran or cycled? Type the minutes and press Save.',
  workout: '1. Tick body parts. 2. Press “Get my workout”. 3. Press Start, tick each exercise you finish, then press Finish.',
  progress: 'See how much you exercised and which badges you won.',
  profile: 'Change your details here, then press Save.'
};
function welcome() {
  $('nav').innerHTML = '<b>⚡ FITPULSE</b>';
  const f = (t, hint, input) => `<label><b>${t}</b><small>${hint}</small>${input}</label>`;
  app.innerHTML = `<h1>Welcome to FITPULSE</h1><div class="card">FITPULSE helps you <b>exercise the right way</b> and <b>note your progress</b>. First, answer the 6 questions below. It takes 1 minute. We use your answers to choose safe exercises for you.</div><form id="w" class="card"><h3>Step 1: About you</h3>${f('Your name', 'Example: Arun', '<input name="name" required>')}${f('Your age', 'In years', '<input name="age" type="number" min="13" max="90" required>')}${f('Your height', 'In cm. Example: 170', '<input name="height" type="number" min="100" max="230" required>')}${f('Your weight', 'In kg. Example: 65', '<input name="weight" type="number" min="30" max="250" required>')}${f('Have you exercised before?', 'Choose one', '<select name="level"><option value="1">No, I am a beginner</option><option value="2">Yes, a little</option><option value="3">Yes, I exercise a lot</option></select>')}${f('What do you want?', 'Choose one', '<select name="goal"><option value="General">Stay fit and healthy</option><option value="Strength">Build strength</option></select>')}<button>Save and continue →</button></form>`;
  $('#w').onsubmit = async e => { e.preventDefault(); await saveProfile({ ...profile, ...Object.fromEntries(new FormData(e.target)) }); location.href = 'dashboard.html'; };
}
(async () => {
  nav();
  if (!profile.name) return welcome();
  await views[page]();
  if (HELP[page]) app.querySelector('h1').insertAdjacentHTML('afterend', `<p class="card">💡 ${HELP[page]}</p>`);
  countUp();
})();
