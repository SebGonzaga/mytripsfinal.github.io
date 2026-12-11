const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* ---------- DATA (put photos in /images as team-1.jpg ... team-4.jpg) ---------- */
const team = [
  ['Michelle Caguicla', 'CEO | Founder'],
  ['Joy Juaman', 'Outbound - Operations Head'],
  ['Angelica Sagisi', 'Accounting and Billing -Head'],
  ['Kristel Cassedy Natividad', 'Inbound Operations - Head']
];
const why = [
  ['fa-earth-asia', 'Worldwide Coverage', 'Explore global destinations with our extensive network and travel expertise.'],
  ['fa-tags', 'Competitive Pricing', 'Get the best travel deals with our affordable and transparent rates.'],
  ['fa-calendar-check', 'Fast Booking', 'Enjoy a quick and seamless booking process for all services.'],
  ['fa-person-hiking', 'Guided Tours', 'Experience destinations with professional guides for an enriching journey.'],
  ['fa-headset', 'Best Support 24/7', 'Our dedicated team is available 24/7 to assist your needs.'],
  ['fa-shuffle', 'Ultimate Flexibility', 'Customize your trips with flexible itineraries to suit your preferences.']
];

/* ---------- RENDER ---------- */
$('#team').innerHTML = team.map(([n, r], i) => `
  <article class="tm"><div class="top"><div class="halo"><div class="ph">${n.split(' ').map(w => w[0]).slice(0, 2).join('')}<img src="images/team-${i + 1}.jpg" alt="${n}" onerror="this.remove()"></div></div></div>
  <div class="info"><h3>${n}</h3><p>${r}</p></div></article>`).join('');
$('#whyGrid').innerHTML = why.map(([ic, t, d]) => `<div class="w"><div class="ic"><i class="fa-solid ${ic}"></i></div><div><h3>${t}</h3><p>${d}</p></div></div>`).join('');

/* ---------- HEADER + MENU ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');

/* ---------- TEAM ARROWS ---------- */
$$('.tm-nav button').forEach(b => b.onclick = () => {
  const t = $('#team');
  t.scrollBy({ left: (t.firstElementChild.offsetWidth + 26) * +b.dataset.d, behavior: 'smooth' });
});

/* ---------- SCROLL REVEAL + COUNTERS ---------- */
function count(el) {
  const to = +el.dataset.to, dec = +el.dataset.dec || 0, pad = +el.dataset.pad || 0, t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1800, 1), v = to * (1 - Math.pow(1 - p, 3));
    el.textContent = dec ? v.toFixed(dec) : String(Math.floor(v)).padStart(pad, '0');
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  const sibs = [...el.parentElement.children].filter(c => c.className === el.className);
  el.style.transitionDelay = (sibs.indexOf(el) % 4) * 0.12 + 's';
  el.classList.add('in');
  if (el.classList.contains('count')) count(el);
  io.unobserve(el);
}), { threshold: .15 });
$$('.reveal,.tm,.why .w,.stat,.count').forEach(el => io.observe(el));
$$('.stat,.tm').forEach(el => { el.style.opacity = 0; el.style.transform = 'translateY(40px)'; el.style.transition = 'opacity .8s,transform .8s,box-shadow .4s'; });
