{
const $ = id => document.getElementById(id);
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- Pages: each one is a <main data-view>, opened by its #name ---------- */
const views = [...document.querySelectorAll('[data-view]')];
let first = true;
function route() {
  const id = location.hash.slice(1) || 'home';
  if (id === 'contact') { $('contact').scrollIntoView(); return; }
  const name = id === 'projects' ? 'home' : views.some(v => v.dataset.view === id) ? id : 'home';
  const view = views.find(v => v.dataset.view === name);
  const changed = view.hidden;
  views.forEach(v => { v.hidden = v !== view; });
  document.body.dataset.page = name;
  document.title = view.dataset.title ? view.dataset.title + ' | Vansh Chachan' : 'Vansh Chachan';
  document.querySelectorAll('.top nav a').forEach(a => {
    const on = a.hash === '#about' ? name === 'about' : a.hash === '#projects' && name !== 'home' && name !== 'about';
    on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  });
  paintCar();
  if (id === 'projects') $('projects').scrollIntoView();
  else if (!first || changed) {
    scrollTo({ top: 0, behavior: 'instant' });
    if (!first) view.querySelector('h1').focus({ preventScroll: true });
  }
  first = false;
}
/* a second click on the same link should still move the page */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (a && a.hash === location.hash) { e.preventDefault(); route(); }
});

/* ---------- Home: the demo car. All figures are made up. ---------- */
const NEW = 5000000;
function paintCar() {
  const d = +$('days').value, km = +$('kms').value;
  const age = d <= 60 ? 0 : d <= 110 ? .02 : .05;            // cheaper as it ages
  const price = NEW * (1 - .04 - km / 1000 * .008 - age);    // 4% off as a demo car, 0.8% per 1,000 km
  const interest = Math.max(0, d - 120) * NEW * .10 / 365;   // 10% a year after day 120
  $('dayOut').textContent = d;
  $('kmOut').textContent = km.toLocaleString('en-IN') + ' km';
  $('price').textContent = '₹' + (price / 1e5).toFixed(1) + ' lakh';
  $('cost').textContent = inr(interest);
  $('note').textContent = d <= 60 ? 'Fresh stock. Price it on its kilometres.'
    : d <= 110 ? 'Getting old. Trim the price a little.'
    : d <= 120 ? 'Sell it now. Interest is about to start.'
    : 'Paying interest now. Every extra day eats the margin.';
  $('dust').setAttribute('opacity', Math.min(1, d / 150) * .85);
  $('dash').setAttribute('stroke-dashoffset', km * .32);
  document.querySelectorAll('.wheel').forEach(w => w.setAttribute('transform', `translate(${w.dataset.x} 256) rotate(${km * .36})`));
  const home = !document.querySelector('[data-view=home]').hidden;
  document.body.classList.toggle('late', home && d > 120);
}
['days', 'kms'].forEach(i => $(i).addEventListener('input', paintCar));

/* ---------- Late deliveries chart: [days late, reviews, bad reviews] ---------- */
const DAYS = [[-5,81555,7392],[-4,1903,210],[-3,1715,187],[-2,1540,181],[-1,1450,160],[0,1280,159],[1,820,161],[2,536,184],[3,496,250],[4,436,244],[5,434,281],[6,407,312],[7,471,346],[8,330,259],[9,219,177],[10,2232,1769]];
const when = d => d === -5 ? '5 or more days early' : d === 10 ? '10 or more days late' : d === 0 ? 'On the promised day'
  : `${Math.abs(d)} day${Math.abs(d) === 1 ? '' : 's'} ${d < 0 ? 'early' : 'late'}`;
$('bars').innerHTML = DAYS.map(([d, n, b]) => `<button type="button" class="${d >= 3 ? 'bad' : ''}" aria-label="${when(d)}: ${Math.round(100 * b / n)}% bad reviews"><span style="height:${100 * b / n / .85}%"></span></button>`).join('');
$('ticks').innerHTML = DAYS.map(([d]) => `<span>${d === -5 ? '5+' : d === 10 ? '10+' : Math.abs(d)}</span>`).join('');
const bars = [...$('bars').children];
function readBar(i) {
  const [d, n, b] = DAYS[i];
  bars.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
  $('read').textContent = `${when(d)}: ${Math.round(100 * b / n)}% of reviews were bad (${b.toLocaleString('en-IN')} of ${n.toLocaleString('en-IN')}).`;
}
bars.forEach((b, i) => { b.addEventListener('click', () => readBar(i)); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && readBar(i)); });
readBar(8);

/* ---------- SPOT toy map ---------- */
const PLACES = [['Café Kulhad',90,90],['Lake Park',210,250],['Book Nook',300,120],['Dosa Corner',330,300],['Gallery',420,200],['Rooftop',520,90],['Night Market',500,320],['Chai Point',150,340],['The Yard',250,190]];
const pals = [{ n: 'A', x: 70, y: 300 }, { n: 'B', x: 540, y: 220 }, { n: 'C', x: 380, y: 50 }];
const NS = 'http://www.w3.org/2000/svg';
const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.append(e); return e; };
const map = $('map');
[[0,150,600,150],[0,275,600,275],[180,0,180,400],[360,0,360,400],[470,0,470,400],[0,60,600,60]].forEach(([a,b,c,d]) => el('line', { x1:a, y1:b, x2:c, y2:d, stroke:'#fff', 'stroke-width':14 }, map));
const lines = pals.map(() => el('line', { stroke: 'var(--ink)', 'stroke-width': 4, 'stroke-dasharray': '3 9', 'stroke-linecap': 'round' }, map));
const dots = PLACES.map(([, x, y]) => el('circle', { cx: x, cy: y, r: 9 }, map));
const tag = el('text', { 'text-anchor': 'middle', 'font-weight': 800, 'font-size': 20, fill: 'var(--ink)', stroke: '#eef0f4', 'stroke-width': 6, 'paint-order': 'stroke' }, map);
pals.forEach(p => {
  p.g = el('g', { class: 'pin', tabindex: 0, role: 'button', 'aria-label': `Friend ${p.n}. Use the arrow keys to move.` }, map);
  el('circle', { r: 34, fill: 'transparent' }, p.g); el('circle', { r: 23, fill: 'var(--ink)' }, p.g);
  el('text', { 'text-anchor': 'middle', y: 8, 'font-weight': 800, 'font-size': 22, fill: '#fff' }, p.g).textContent = p.n;
  const move = (x, y) => { p.x = Math.max(24, Math.min(576, x)); p.y = Math.max(24, Math.min(376, y)); paintMap(); };
  p.g.addEventListener('pointerdown', e => { p.g.setPointerCapture(e.pointerId); p.drag = true; });
  p.g.addEventListener('pointermove', e => { if (!p.drag) return; const r = map.getBoundingClientRect(); move((e.clientX - r.left) * 600 / r.width, (e.clientY - r.top) * 400 / r.height); });
  ['pointerup', 'pointercancel'].forEach(t => p.g.addEventListener(t, () => { p.drag = false; }));
  p.g.addEventListener('keydown', e => { const s = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key]; if (s) { e.preventDefault(); move(p.x + s[0], p.y + s[1]); } });
});
function paintMap() {
  const far = PLACES.map(([, x, y]) => Math.max(...pals.map(p => Math.hypot(p.x - x, p.y - y))));
  const best = far.indexOf(Math.min(...far)), [name, bx, by] = PLACES[best];
  dots.forEach((c, i) => { c.setAttribute('r', i === best ? 17 : 9); c.setAttribute('fill', i === best ? 'var(--alert)' : '#8b94a6'); });
  tag.textContent = name; tag.setAttribute('x', Math.max(70, Math.min(530, bx))); tag.setAttribute('y', by < 50 ? by + 42 : by - 27);
  const trip = pals.map(p => Math.hypot(p.x - bx, p.y - by) / 50);
  pals.forEach((p, i) => { p.g.setAttribute('transform', `translate(${p.x} ${p.y})`); const l = lines[i]; l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', bx); l.setAttribute('y2', by); });
  $('mapSay').textContent = `Meet at ${name}.`;
  const top = Math.max(...trip);
  $('trips').innerHTML = trip.map((t, i) => `<div class="trip${t === top ? ' far' : ''}">${pals[i].n} travels ${t.toFixed(1)} km<i style="width:${Math.max(2, t / 12 * 100)}%"></i></div>`).join('');
}
paintMap();

/* ---------- Reaction game ---------- */
const game = $('game');
let phase = 'idle', timer, t0, times = [];
const say = (big, small, cls = '') => { $('gameBig').textContent = big; $('gameSmall').textContent = small; game.className = 'game ' + cls; };
const wait = () => { phase = 'wait'; say('Wait for green', `Round ${times.length + 1} of 3`, 'wait'); timer = setTimeout(() => { phase = 'go'; t0 = performance.now(); say('Tap!', '', 'go'); }, 1200 + Math.random() * 2300); };
function tap() {
  if (phase === 'wait') { clearTimeout(timer); phase = 'early'; say('Too soon', 'Tap to try that round again'); }
  else if (phase === 'go') {
    times.push(performance.now() - t0);
    const ms = Math.round(times.at(-1));
    if (times.length < 3) { phase = 'next'; say(`${ms} ms`, 'Tap for the next round'); }
    else { phase = 'done'; say(`${Math.round(times.reduce((a, b) => a + b) / 3)} ms on average`, `Your rounds: ${times.map(t => Math.round(t)).join(', ')} ms. Tap to play again, maybe late at night.`); }
  } else { if (phase === 'done' || phase === 'idle') times = []; wait(); }
}
game.addEventListener('pointerdown', e => { if (e.button === 0) { e.preventDefault(); game.focus({ preventScroll: true }); tap(); } });
game.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); tap(); } });
game.addEventListener('click', e => { if (e.detail === 0) tap(); });
addEventListener('hashchange', () => { clearTimeout(timer); if (phase !== 'idle') { phase = 'idle'; say('Start', 'Tap or press Enter to begin'); } });

/* ---------- Deck galleries ---------- */
const DECKS = {
  drivers: ['Problem statement and objective', 'Core recommendation: a pre-shift reaction test', 'Supporting people controls', 'Supporting process controls', 'Success metrics'],
  zomato: ['Cover', 'Company overview', 'Three user personas', 'User journey through the app', 'What works and what does not', 'Recommendations', 'Metrics and business value', 'Thank you and contact']
};
for (const k in DECKS) {
  const g = $('gal-' + k), nav = g.nextElementSibling;
  g.innerHTML = DECKS[k].map((t, i) => `<img src="img/${k}-${i + 1}.jpg" width="1280" height="720" loading="lazy" alt="Slide ${i + 1}: ${t}">`).join('');
  nav.innerHTML = '<button class="btn" type="button">Previous slide</button><button class="btn" type="button">Next slide</button>';
  const go = s => g.scrollBy({ left: s * (g.firstChild.offsetWidth + 16), behavior: calm.matches ? 'auto' : 'smooth' });
  nav.children[0].onclick = () => go(-1); nav.children[1].onclick = () => go(1);
  g.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1); } });
}

/* ---------- The seven looks ---------- */
$('looks').innerHTML = [
  ['Shade card', "Every project was a paint colour from my father's shop. I kept the way it ended and dropped the rest."],
  ['Showroom', 'A car that gathers dust as you drag a slider. This was the idea worth keeping.'],
  ['Shop ledger', 'An old account book. I dropped the theme but kept how it set out each project.'],
  ['First mix', 'All three together. The colours and the font were awful, so it went.'],
  ['Ink blue', 'Careful colours, a serious font, and far too plain.'],
  ['Deep green', 'The same page, dressed for a bank. Still too plain.'],
  ['Test drive', 'The one you are on. Back to the car, with a second slider for kilometres.']
].map(([t, p], i) => `<div class="${i === 6 ? 'picked' : ''}"><img src="img/look${i + 1}.jpg" width="960" height="600" loading="lazy" alt="Design ${i + 1}, ${t}"><h3>${i + 1}. ${t}</h3><p>${p}</p></div>`).join('');

addEventListener('hashchange', route);
route();
}
