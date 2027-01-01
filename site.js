// ---- Settings you may want to change ----
const IP = 'play.atombox.fun';
const OPENS = new Date('2027-01-01T18:00:00+03:00'); // before this the page counts down, after it shows who is online

const $ = (s) => document.querySelector(s);
const videos = [...document.querySelectorAll('video')];

// ---- Videos: one on phones, three on bigger screens ----
const small = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)');
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const loaded = {};
// Load each clip in one go first: iPhones refuse to stream video from hosts that can't send it in pieces
const load = (src) => (loaded[src] ??= fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject())).then((b) => URL.createObjectURL(b)).catch(() => src));
function roll() {
  videos.forEach(async (v, i) => {
    const src = small.matches ? (i ? '' : 'video/phone.mp4') : v.dataset.src;
    if (!playing || !src) { v.pause(); return; }
    const url = await load(src);
    if (!playing || small.matches !== (src === 'video/phone.mp4')) return; // changed while loading
    if (v.getAttribute('src') !== url) v.src = url;
    v.play().catch(() => {}); // blocked by the browser (battery saver): the picture stays
  });
  $('#pause').textContent = playing ? 'Pause video' : 'Play video';
}
$('#pause').addEventListener('click', () => { playing = !playing; roll(); });
small.addEventListener('change', roll);
if (document.readyState === 'complete') roll(); else addEventListener('load', roll);

// ---- Copy the IP ----
const copy = $('.copy');
let back;
copy.addEventListener('click', async () => {
  let ok = true;
  try { await navigator.clipboard.writeText(IP); } catch { ok = oldCopy(); }
  copy.textContent = ok ? 'Copied!' : IP;
  $('#hint').textContent = 'In Minecraft: Multiplayer, Add Server, paste.';
  clearTimeout(back);
  back = setTimeout(() => { copy.textContent = `Copy ${IP}`; }, 2200);
});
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
function show(lead, big, words) {
  $('#lead').textContent = lead;
  $('#big').textContent = big;
  $('#big').classList.toggle('words', words);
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
    if (!up) show('Marvel BoxPvP', 'Back soon', true);
    else if (n) show('Marvel BoxPvP. Playing now:', `${n} ${n === 1 ? 'player' : 'players'}`, true);
    else show('Marvel BoxPvP', "We're open", true);
  } catch {
    show('Marvel BoxPvP', "We're open", true);
  }
}
const two = (n) => String(Math.floor(n)).padStart(2, '0');
function tick() {
  const s = Math.ceil((OPENS - Date.now()) / 1000);
  if (s > 0) {
    show('Marvel BoxPvP opens in', `${two(s / 3600)}:${two((s / 60) % 60)}:${two(s % 60)}`, false);
    setTimeout(tick, 1000);
  } else {
    show('Marvel BoxPvP', "We're open", true);
    status();
    setInterval(() => { if (!document.hidden) status(); }, 60000);
  }
}
tick();
