const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* ---------- DATA – edit dates, add photos in /images, paste YouTube IDs ---------- */
// events: [name, subtitle, start, end, venue]
const events = [
  ['PHITEX 2025', 'Philippine Travel Exchange', '2025-09-08', '2025-09-10', 'Conrad Hotel Manila, Philippines'],
  ['WTE Miami 2025', 'World Travel Expo – Miami', '2025-09-17', '2025-09-18', 'Miami Beach Convention Center, Florida USA'],
  ['Tourism Expo Japan 2025', 'Tourism Expo Japan', '2025-09-25', '2025-09-27', 'Aichi, Japan'],
  ['ITB Asia Singapore 2025', 'ITB Asia', '2025-10-15', '2025-10-17', 'Marina Bay Sands, Singapore'],
  ['WTM London 2025', 'World Travel Mart London', '2025-11-04', '2025-11-06', 'London']
];
// awards: [image, title, text, year]
const awards = [
  ['images/award-1.jpg', 'Travel Sale Expo Queen', 'Travel Sale Expo, Megatrade Hall, SM Megamall, Mandaluyong City', '2023'],
  ['images/award-2.jpg', 'Premier Trusted and Affordable Travel Solution', '5th Elite Business and Leadership Awards (Batangas Awards)', '2019'],
  ['images/award-3.jpg', 'Travel Sale Expo Queen', 'Receiving the award at the expo', '2023']
];
// gallery: [image, caption, group, ratio, color1, color2]
const gal = [
  ['images/media-1.jpg', '4th World Travel Exchange Indonesia · Surabaya, Aug 2024', 'asia', '3/4.6', '#b3262d', '#4a4a8a'],
  ['images/media-2.jpg', 'ITB Asia', 'asia', '3/4.2', '#c9822b', '#2f6d7a'],
  ['images/media-3.jpg', 'Grand ballroom event', 'world', '3/4.6', '#e0b84a', '#7a1f3a'],
  ['images/media-4.jpg', 'PATA Travel Mart 2023 · India', 'asia', '4/5', '#3a4b8a', '#9fb4d8'],
  ['images/media-5.jpg', 'Love the Philippines booth', 'ph', '4/5.2', '#e0902b', '#2f9e6d'],
  ['images/media-6.jpg', 'PHITEX 2023', 'ph', '4/5.6', '#5a4bd6', '#c58de8'],
  ['images/media-7.jpg', 'Travel trade appointments', 'world', '1/1', '#8a6a4a', '#d8b78a'],
  ['images/media-8.jpg', 'ITE Hong Kong · June 15–18, 2023', 'asia', '4/5', '#4a5a6a', '#b5c0cc'],
  ['images/media-9.jpg', 'MyTrips booth', 'world', '4/5', '#6a8a5a', '#d6c08a'],
  ['images/media-10.jpg', 'ITB Berlin', 'world', '3/2.2', '#1f78c8', '#e0902b'],
  ['images/media-11.jpg', 'India travel trade show', 'asia', '3/2.4', '#d6344f', '#f5b7c0'],
  ['images/media-12.jpg', 'WTE Miami · U.S. & International Travel Market', 'world', '3/2', '#c4162a', '#4fb3e0']
];
// videos: [title, YouTube video ID (paste it to embed), color1, color2]
const CH = 'https://www.youtube.com/channel/UCbKnOrd-qKfUw8gD0AgP_Hg';
const vids = [
  ['Bohol', '', '#2f5a2a', '#7fb36a'], ['Boracay', '', '#d4652a', '#2a1a3a'], ['Cebu', '', '#2a7fa8', '#4c3f8a'],
  ['Coron', '', '#0f8f94', '#2a5a7a'], ['El Nido', '', '#3d6a2a', '#a8924a'], ['Ilocos', '', '#2a7aa8', '#8fc1d9'],
  ['Manila', '', '#1a1a3a', '#c9822b'], ['Puerto Galera', '', '#3a7a8a', '#d6a64a'], ['Explore Philippines', '', '#2f8a2f', '#0e3d1a']
];

/* ---------- UPCOMING EVENTS ---------- */
const M = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const ev = events.map(([n, s, a, b, v]) => ({ n, s, v, a: new Date(a + 'T00:00:00'), b: new Date(b + 'T23:59:59') }));
const now = new Date();
$('#timeline').innerHTML = ev.map(e => {
  const st = now < e.a ? 'up' : now <= e.b ? 'now' : 'done';
  const lbl = { up: 'Upcoming', now: 'Happening now', done: 'Completed' }[st];
  const d1 = String(e.a.getDate()).padStart(2, '0'), d2 = String(e.b.getDate()).padStart(2, '0');
  return `<li class="reveal ${st === 'done' ? '' : 'up'}"><div class="date">${d1}–${d2}<small>${M[e.a.getMonth()]} ${e.a.getFullYear()}</small></div>
    <div><h3>${e.n}</h3><p>${e.s}<br><i class="fa-solid fa-location-dot"></i>${e.v}</p></div><span class="st ${st === 'done' ? '' : 'up'}">${lbl}</span></li>`;
}).join('');

const nextE = ev.find(e => e.b >= now);
const box = $('#nextEv');
if (!nextE) {
  box.innerHTML = '<div><small>Next event</small><h3>New dates coming soon</h3></div><small>Follow us on Facebook for announcements. The events below are our latest trade shows.</small>';
} else {
  box.innerHTML = `<div><small>Next event</small><h3>${nextE.n}</h3><small>${nextE.v}</small></div><div class="cd"><div id="cd-d">0<small>Days</small></div><div id="cd-h">0<small>Hrs</small></div><div id="cd-m">0<small>Min</small></div><div id="cd-s">0<small>Sec</small></div></div>`;
  (function tick() {
    let t = Math.max(0, nextE.a - new Date()) / 1000;
    [['d', 86400], ['h', 3600], ['m', 60], ['s', 1]].forEach(([k, u]) => {
      const v = Math.floor(t / u); t -= v * u;
      $('#cd-' + k).firstChild.textContent = v;
    });
    setTimeout(tick, 1000);
  })();
}

/* ---------- AWARDS / GALLERY / VIDEOS ---------- */
$('#awards').innerHTML = awards.map(([img, t, p, y], i) => `
  <article class="aw reveal" data-i="${i}"><img src="${img}" alt="${t}" onerror="this.remove()"><div class="cap"><span class="yr">${y}</span><h3>${t}</h3><p>${p}</p></div></article>`).join('');

$('#gallery').innerHTML = gal.map(([img, cap, g, r, c1, c2], i) => `
  <figure class="g reveal" data-g="${g}" data-i="${i}" style="--r:${r};--c1:${c1};--c2:${c2}"><div class="ph"><i class="fa-regular fa-image"></i></div><img loading="lazy" src="${img}" alt="${cap}" onerror="this.remove()">
  <div class="ov"><i class="fa-regular fa-eye"></i><b>${cap}</b></div></figure>`).join('');

$('#vids').innerHTML = vids.map(([t, id, c1, c2], i) => `
  <article class="card reveal" data-i="${i}"><div class="vc" style="--c1:${c1};--c2:${c2}">${id ? `<img loading="lazy" src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${t}">` : ''}
  <span class="by">MYTRIPS TRAVEL AND TOURS</span><div class="t"><small>LET'S GO TO</small>${t}</div><span class="play"><i class="fa-solid fa-play"></i></span></div></article>`).join('');

/* ---------- GALLERY FILTER ---------- */
$$('#chips button').forEach(b => b.onclick = () => {
  $$('#chips button').forEach(x => x.classList.toggle('on', x === b));
  $$('.g').forEach(g => g.classList.toggle('hide', b.dataset.f !== 'all' && g.dataset.g !== b.dataset.f));
});

/* ---------- LIGHTBOX ---------- */
const lb = $('#lb'), lbBox = $('#lbBox');
let set = [], idx = 0;
function render() {
  const it = set[idx];
  if (it.yt) lbBox.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${it.yt}?autoplay=1" allow="autoplay;encrypted-media;fullscreen" allowfullscreen></iframe><p>${it.cap}</p>`;
  else lbBox.innerHTML = `<img src="${it.img}" alt="" onerror="this.outerHTML='<div class=nf style=--c1:${it.c1};--c2:${it.c2}>${it.cap}</div>'"><p>${it.cap}</p>`;
}
function open(items, i) { set = items; idx = i; render(); lb.classList.add('on'); document.body.style.overflow = 'hidden'; }
function close() { lb.classList.remove('on'); lbBox.innerHTML = ''; document.body.style.overflow = ''; }
$('.lb-x').onclick = close;
lb.onclick = e => { if (e.target === lb) close(); };
$$('.lb-a').forEach(b => b.onclick = () => { idx = (idx + +b.dataset.d + set.length) % set.length; render(); });
addEventListener('keydown', e => {
  if (!lb.classList.contains('on')) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') $('.lb-a.r').click();
  if (e.key === 'ArrowLeft') $('.lb-a:not(.r)').click();
});
$$('.aw').forEach(el => el.onclick = () => open(awards.map(a => ({ img: a[0], cap: a[1] + ' · ' + a[3], c1: '#1e3a8a', c2: '#a78a3b' })), +el.dataset.i));
$$('.g').forEach(el => el.onclick = () => {
  const vis = $$('.g:not(.hide)');
  open(vis.map(g => { const d = gal[+g.dataset.i]; return { img: d[0], cap: d[1], c1: d[4], c2: d[5] }; }), vis.indexOf(el));
});
$$('#vids .card').forEach(el => el.onclick = () => {
  const v = vids[+el.dataset.i];
  v[1] ? open(vids.filter(x => x[1]).map(x => ({ yt: x[1], cap: x[0] })), vids.filter(x => x[1]).indexOf(v)) : window.open(CH, '_blank', 'noopener');
});

/* ---------- HEADER + MENU ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');

/* ---------- REVEAL + COUNTERS ---------- */
function count(el) {
  const to = +el.dataset.to, t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1600, 1);
    el.textContent = Math.floor(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  el.style.transitionDelay = (([...el.parentElement.children].indexOf(el)) % 3) * 0.1 + 's';
  el.classList.add('in');
  if (el.classList.contains('count')) count(el);
  io.unobserve(el);
}), { threshold: .12 });
$$('.reveal,.count').forEach(el => io.observe(el));
