// ---- Settings you may want to change ----
const IP = 'play.atombox.fun';
const OPENS = new Date('2027-01-01T00:00:00+03:00'); // before this the page counts down, after it shows who is online

// TODO: REAL LEADERBOARD DATA. Everything below is made up.
// To make it real: have the server (or AtomBot) write a public JSON file in this same shape, then load it here.
// The server already counts kills and playtime.
const BOARDS = {
  kills: [['Sample_One', '128'], ['Sample_Two', '97'], ['Sample_Three', '84'], ['Sample_Four', '61'], ['Sample_Five', '40']],
  time: [['Sample_Three', '31 h'], ['Sample_One', '27 h'], ['Sample_Five', '22 h'], ['Sample_Two', '15 h'], ['Sample_Four', '9 h']],
};

// Where each mine sits on img/arena.webp, in percent from the left and top
const PINS = { wood: [28.0, 47.7], iron: [37.7, 36.9], emerald: [58.8, 35.7], diamond: [37.5, 69.5], copper: [72.7, 52.0], gold: [66.4, 67.3], netherite: [52.5, 62.2] };

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Lightning made of square blocks, from the sky to Doom's fist ----
const hero = $('.hero');
const doom = $('.doom');
function strike() {
  if (calm) return;
  const h = hero.getBoundingClientRect(), d = doom.getBoundingClientRect();
  const size = Math.max(5, h.width / 190);
  const fistX = d.left - h.left + d.width * 0.235, fistY = d.top - h.top + d.height * 0.1;
  let x = fistX + (Math.random() - 0.4) * h.width * 0.1, y = -size, path = '';
  while (y < fistY) {
    const left = (fistY - y) / size;
    const n = Math.max(-5, Math.min(5, Math.round((fistX - x) / size / Math.max(2, left) + (Math.random() - 0.5) * (left < 4 ? 0 : 4))));
    const w = (Math.abs(n) + 1) * size;
    path += `M${Math.min(x, x + n * size)} ${y}h${w}v${size}h${-w}z`;
    x += n * size; y += size;
  }
  $('.bolt path').setAttribute('d', path);
  hero.classList.remove('strike'); void hero.offsetWidth; hero.classList.add('strike');
}
addEventListener('load', () => {
  if (calm) return;
  const lit = Object.assign(new Image(), { className: 'lit', alt: '', src: 'img/lit.webp' });
  lit.onload = () => { doom.append(lit); setTimeout(strike, 400); };
});

// ---- Copy the IP ----
for (const b of $$('.copy')) {
  let back;
  b.addEventListener('click', async () => {
    if (hero.contains(b)) strike();
    let ok = true;
    try { await navigator.clipboard.writeText(IP); } catch { ok = oldCopy(); }
    b.textContent = ok ? 'Copied!' : IP;
    clearTimeout(back);
    back = setTimeout(() => { b.textContent = `Copy ${IP}`; }, 2200);
  });
}
// Some in-app browsers (TikTok, Instagram) block the modern way
function oldCopy() {
  const t = document.createElement('textarea');
  t.value = IP; t.style.cssText = 'position:fixed;opacity:0';
  document.body.append(t); t.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* the button shows the IP instead */ }
  t.remove();
  return ok;
}

// ---- Countdown before opening, live players after ----
const state = $('#state');
function say(bold, text, cls = '') {
  const b = document.createElement('b'); b.textContent = bold;
  state.className = `state ${cls}`;
  state.replaceChildren(...(cls ? [`${text} `, b] : [b, ` ${text}`]));
}
async function status() {
  try {
    const r = await fetch(`https://api.mcstatus.io/v2/status/java/${IP}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(r.status);
    const s = await r.json();
    // The host (Exaroton) still answers when the server is stopped, and says so in the version or message
    const says = `${s.version?.name_clean ?? ''} ${s.motd?.clean ?? ''}`;
    const up = s.online && !/\b(offline|stopped|sleeping|starting|stopping)\b/i.test(says);
    const n = Number(s.players?.online ?? 0);
    if (!up) say('', 'Server is offline right now. Discord has the news.');
    else if (n) say(`${n} ${n === 1 ? 'player' : 'players'}`, 'on right now');
    else say('Server is up.', 'Be the first one in.');
  } catch {
    say('', 'Minecraft Java, version 26.3');
  }
}
function clock() {
  const s = Math.floor((OPENS - Date.now()) / 1000);
  if (s <= 0) {
    clearInterval(ticking);
    status();
    setInterval(() => { if (!document.hidden) status(); }, 60000);
    return;
  }
  const two = (n) => String(Math.floor(n)).padStart(2, '0');
  say(`${two(s / 3600)}:${two((s / 60) % 60)}:${two(s % 60)}`, 'Opens in', 'clock');
}
const ticking = setInterval(clock, 1000);
clock();

// ---- The map: a pin flies the camera to that mine, a second tap flies back ----
const stage = $('#stage');
const plane = $('.plane');
const pins = $$('.pin');
let at = null;
function fly() {
  const W = stage.clientWidth, H = stage.clientHeight, w = plane.offsetWidth, h = plane.offsetHeight;
  const [px, py] = at ? PINS[at.dataset.pin] : [51, 50];
  const z = at ? (innerWidth > 820 ? 1.7 : 1.35) : 1;
  const fit = (size, view, p) => (size * z <= view ? (view - size * z) / 2 : Math.max(view - size * z, Math.min(0, view / 2 - size * z * p / 100)));
  plane.style.transform = `translate(${fit(w, W, px)}px,${fit(h, H, py)}px) scale(${z})`;
  plane.style.setProperty('--z', 1 / z);
}
for (const p of pins) {
  const [x, y] = PINS[p.dataset.pin];
  p.style.left = `${x}%`; p.style.top = `${y}%`;
  p.addEventListener('click', () => {
    at = at === p ? null : p;
    for (const q of pins) q.setAttribute('aria-pressed', q === at);
    $('#note').textContent = at ? at.dataset.text : 'Tap a mine to fly to it.';
    fly();
  });
}
fly();
addEventListener('resize', fly);

// ---- Pick a side ----
const sides = $$('.side');
for (const s of sides) s.addEventListener('click', () => { for (const o of sides) o.setAttribute('aria-expanded', o === s); });

// ---- Ore blocks: three taps break one, then it grows back ----
const haul = {};
for (const ore of $$('.ore')) {
  let hits = 0;
  ore.addEventListener('click', () => {
    if (hits > 2) return;
    ore.dataset.hits = ++hits;
    if (hits < 3) return;
    const name = ore.dataset.ore;
    haul[name] = (haul[name] ?? 0) + 1;
    $('#haul').textContent = `You mined ${Object.entries(haul).map(([n, c]) => `${c} ${n}`).join(', ')}. In game, someone would be behind you by now.`;
    if (!calm) burst(ore);
    setTimeout(() => { hits = 0; delete ore.dataset.hits; }, 1100);
  });
}
function burst(ore) {
  for (let i = 0; i < 12; i++) {
    const bit = document.createElement('u');
    bit.style.backgroundPosition = `${-(ore.style.getPropertyValue('--n') * 96 + Math.random() * 80)}px ${-Math.random() * 80}px`;
    bit.style.left = bit.style.top = '45%';
    ore.append(bit);
    const x = (Math.random() - 0.5) * 170, y = -40 - Math.random() * 70;
    bit.animate([{ transform: 'none' }, { transform: `translate(${x * 0.6}px,${y}px) rotate(90deg)`, offset: 0.4 }, { transform: `translate(${x}px,130px) rotate(200deg)`, opacity: 0 }],
      { duration: 750, easing: 'ease-out' }).onfinish = () => bit.remove();
  }
}

// ---- Screenshots ----
const shots = $$('.shot');
const viewer = $('#viewer');
let current = 0;
function view(i) {
  current = (i + shots.length) % shots.length;
  const s = shots[current], img = $('img', s);
  Object.assign($('img', viewer), { src: img.dataset.full, alt: img.alt });
  $('p b', viewer).textContent = $('b', s).textContent;
  $('p span', viewer).textContent = s.dataset.text;
  if (!viewer.open) viewer.showModal();
}
shots.forEach((s, i) => s.addEventListener('click', () => view(i)));
viewer.addEventListener('click', (e) => {
  if (e.target === viewer || e.target.closest('[data-close]')) viewer.close();
  const go = e.target.closest('[data-go]');
  if (go) view(current + Number(go.dataset.go));
});
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight') view(current + 1);
  if (e.key === 'ArrowLeft') view(current - 1);
});

// ---- Leaderboards ----
const tabs = $$('.tabs button');
function board(b) {
  for (const x of tabs) { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; }
  $('#scores').setAttribute('aria-labelledby', b.id);
  $('#rows').replaceChildren(...BOARDS[b.dataset.board].map(([name, score], i) => {
    const li = document.createElement('li');
    li.style.setProperty('--i', i);
    for (const [tag, text] of [['span', i + 1], ['span', name], ['b', score]]) {
      const el = document.createElement(tag); el.textContent = text; li.append(el);
    }
    return li;
  }));
}
tabs.forEach((b, i) => {
  b.addEventListener('click', () => board(b));
  b.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next = tabs[(i + 1) % tabs.length];
    board(next); next.focus();
  });
});
board(tabs[0]);

// ---- Phone button bar, and Doom moving a little with the mouse ----
const dock = $('#dock');
const seen = new Set();
const watch = new IntersectionObserver((list) => {
  for (const e of list) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
  dock.classList.toggle('on', !seen.size);
  dock.inert = seen.size > 0;
});
for (const el of $$('.hero .go, .join li:nth-child(2), footer .go')) watch.observe(el);
if (!calm && matchMedia('(hover: hover)').matches) {
  hero.addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    doom.style.transform = `translate(${-x * 22}px,${-y * 12}px)`;
    $('.sky', hero).style.transform = `translate(${x * 16}px,${y * 10}px)`;
  });
}
