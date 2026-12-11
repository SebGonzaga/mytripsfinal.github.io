const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];
const U = 'https://mytripstravelandtours.com/wp-content/uploads/';

/* ---------- DATA (swap image paths for your own files in /images) ---------- */
// hero: [title, subtitle, local image, fallback gradient]
const hero = [
  ['Explore, Experience and Enjoy Philippines!', 'Best Beaches in the Philippines for Crystal Clear Waters and White Sands.', 'images/hero-1.jpg', '#2a7fa8,#4cc9a0'],
  ['Discover Boracay', 'The Ultimate Guide To The Most Beautiful Beaches In The Philippines.', 'images/hero-2.jpg', '#1f8fb5,#5fd0b4'],
  ['Discover El Nido', 'A Beach Lover’s Dream: Must-Visit Islands in the Philippines', 'images/hero-3.jpg', '#157a8c,#7fd6c2'],
  ['Discover Siargao', 'Adventure Awaits: Beaches in the Philippines Perfect for Water Sports', 'images/hero-4.jpg', '#2c6e9c,#6fcf97'],
  ['Discover Banaue Rice Terraces', 'The Ancient Marvel of the Philippines You Must Experience', 'images/hero-5.jpg', '#3a7d44,#a8d672'],
  ['Discover Taal Volcano', 'Discovering the Philippines’ Iconic Volcano Within a Lake', 'images/hero-6.jpg', '#456b8a,#8fc1a9'],
  ['Discover Intramuros', 'Exploring the Historic Heart of Manila and Its Timeless Charm', 'images/hero-7.jpg', '#8a5a3c,#e0b36a']
];
// tours: [image, place, duration, name, price]
const dom = [
  ['2024/10/pp4-650x450.jpg', 'Philippines', '2 Night / 3 Days', 'Puerto Princesa Tour Package', 430],
  ['2024/10/iloilo2-650x450.jpg', 'Philippines', '2 Night / 3 Days', 'Iloilo And Guimaras Tour Package', 320],
  ['2024/10/baguio1-650x450.jpg', 'Philippines', '2 Nights / 3 Days', 'Baguio Tour Package', 780],
  ['2024/10/ilocos4-650x450.jpg', 'Philippines', '2 Night / 3 Days', 'Ilocos Tour Package', 859],
  ['2024/10/bohol1-650x450.jpg', 'Philippines', '2 Night / 3 Days', 'Bohol Tour Package', 350]
];
const intl = [
  ['2024/10/t3-6-650x450.jpg', 'Vietnam', '3 Night / 4 Days', 'Vietnam Group Tour Package', 850],
  ['2024/10/t5-7-650x450.jpg', 'Korea', '4 Night / 5 Days', 'Korea Tour Package', 978],
  ['2024/10/t2-5-650x450.jpg', 'Hong Kong', '2 Night / 3 Days', 'Hong Kong Tour Package', 236],
  ['2024/10/t2-4-650x450.jpg', 'Japan', '4 Night / 5 Days', 'Tokyo Japan Tour Package', 1079],
  ['2024/10/t1-2-650x450.jpg', 'Singapore', '2 Night / 3 Days', 'Singapore Tour Package', 299],
  ['2024/10/t4-650x450.jpg', 'Thailand', '3 Night / 4 Days', 'Thailand Tour Package', 738]
];
const spots = [['2024/11/india1.jpg', 'India', 'm'], ['2024/11/spain1.jpg', 'Spain', 'w'], ['2024/11/hl2.jpg', 'Holy Land', 'm'], ['2024/11/eur4.jpg', 'Europe', 'w'], ['2024/11/aus1.jpg', 'Australia', 'n']];
const why = [
  ['fa-earth-asia', 'Worldwide Coverage', 'Explore global destinations with our extensive network and travel expertise.'],
  ['fa-tags', 'Competitive Pricing', 'Get the best travel deals with our affordable and transparent rates.'],
  ['fa-calendar-check', 'Fast Booking', 'Enjoy a quick and seamless booking process for all services.'],
  ['fa-person-hiking', 'Guided Tours', 'Experience destinations with professional guides for an enriching journey.'],
  ['fa-headset', 'Best Support 24/7', 'Our dedicated team is available 24/7 to assist your needs.'],
  ['fa-shuffle', 'Ultimate Flexibility', 'Customize your trips with flexible itineraries to suit your preferences.']
];
const visas = [['2024/10/russia-650x450.jpg', 'Russia', 250], ['2024/10/italy-2-650x450.jpg', 'Italy', 256], ['2024/10/egypt-650x450.jpg', 'Egypt', 90], ['2024/10/india-650x450.jpg', 'India', 90], ['2024/10/japan-650x450.jpg', 'Japan', 70], ['2024/10/schengen-1-650x450.jpg', 'Schengen', 356]];
const reviews = [
  ['Rhoan Acena Napata', '"Highly recommended for your dream vacation, good services aprub. Thank you! Till next time Mytrips travel and tours"'],
  ['Abner Antazo', '"Thank you My Trips Travel and Tours for a very enjoyable and well-organized 4D/3N All-in Hanoi and Halong Bay Tour Package. Very good hotel accommodations, tour, delicious food and kind, competent and caring tour guides from the Philippines and counterpart from Vietnam. 👍!"'],
  ['miles capule', '"Thank u so much din ate Rachelle..super naapreciate nmin lahat..super cool ng aming tour guide and super kikisig at bbait din ng aming mga drivers..Godbless🥰"'],
  ['Rolando Pinonsan', '"We have a great experienced here in taiwan. I\'ll definitely recommend this to my friends. Thank you so much for helping us spend our travel smooth and easy ❤️❤️❤️"'],
  ['Jose Jobo Villanueva', '"If you wanted a hassle free Boracay trip, contact them now. Mitch and her partners in Boracay were awesome 😘. Highly recommended 💯"'],
  ['Anne Bautista', '"Thanks Michelle for being an awesome agent! 🌟🌟🌟🌟🌟 We really enjoyed our Boracay vacation and you were very attentive and helpful with any concerns that we had. Keep it up, God bless! 🤗"']
];

/* ---------- RENDER ---------- */
const SLUG = { 'Puerto Princesa Tour Package': 'puerto-princesa', 'Iloilo And Guimaras Tour Package': 'iloilo-and-guimaras', 'Baguio Tour Package': 'baguio', 'Ilocos Tour Package': 'ilocos', 'Bohol Tour Package': 'bohol', 'Vietnam Group Tour Package': 'vietnam', 'Korea Tour Package': 'korea', 'Hong Kong Tour Package': 'hong-kong', 'Tokyo Japan Tour Package': 'japan', 'Singapore Tour Package': 'singapore', 'Thailand Tour Package': 'thailand' };
const tourCard = ([img, loc, dur, name, price]) => `
  <article class="card"><div class="im"><img loading="lazy" src="${U + img}" alt="${name}"></div>
  <div class="meta"><span><i class="fa-solid fa-location-dot"></i> ${loc}</span><span><i class="fa-regular fa-calendar-check"></i> ${dur}</span></div>
  <h3><a href="${SLUG[name] ? 'tour.html?t=' + SLUG[name] : '#'}">${name}</a></h3>
  <div class="foot"><div><small>Starting From:</small><div class="price">$${price}<br><em>TAXES INCL/PERS</em></div></div>
  <a class="btn" href="${SLUG[name] ? 'tour.html?t=' + SLUG[name] : '#'}">Book Now <i class="fa-solid fa-plane"></i></a></div></article>`;
$('#dom').innerHTML = dom.map(tourCard).join('');
$('#int').innerHTML = intl.map(tourCard).join('');

const SPOT = { India: 'india', Spain: 'spain-and-portugal', 'Holy Land': 'holy-land', Europe: 'europe', Australia: 'australia' };
$('#spotsGrid').innerHTML = spots.map(([i, n, c]) => `<a class="spot ${c}" href="tour.html?t=group-${SPOT[n]}"><img loading="lazy" src="${U + i}" alt="${n}"><span>${n}</span></a>`).join('') +
  `<div class="promo"><b>Get 10% Off</b><h3>Of Our All<br>Destination</h3><a class="btn" href="#">View All Destination</a></div>`;

$('#whyGrid').innerHTML = why.map(([ic, t, d]) => `<div class="w"><div class="ic"><i class="fa-solid ${ic}"></i></div><div><h3>${t}</h3><p>${d}</p></div></div>`).join('');

$('#visaGrid').innerHTML = visas.map(([i, n, p]) => `
  <article class="card"><div class="im"><img loading="lazy" src="${U + i}" alt="${n} Visa"></div>
  <div class="body"><h3><a href="visa.html?v=${n.toLowerCase()}">${n} Visa</a></h3><p><b>Country :</b> ${n} &nbsp; <b>Visa Type :</b> Tourist</p><p><b>Processing Time</b> 15-30 Working Days</p></div>
  <div class="foot"><a class="btn" href="visa.html?v=${n.toLowerCase()}">Apply Now <i class="fa-regular fa-circle-right"></i></a><div><small>Starting From :</small><div class="price">$${p} <em>Perperson</em></div></div></div></article>`).join('');

$('#rv').innerHTML = reviews.map(([n, t]) => `<div class="rv"><blockquote>${t}</blockquote><div class="au"><i>${n[0].toUpperCase()}</i>${n}</div></div>`).join('');

/* ---------- ABOUT STAGGER ---------- */
$$('.about-imgs i').forEach((el, i) => el.style.transitionDelay = i * 0.12 + 's');

/* ---------- HERO SLIDER ---------- */
const slides = $('.slides'), txt = $('.hero-text');
slides.innerHTML = hero.map(h => `<div class="slide" style="background-image:url('${h[2]}'),linear-gradient(120deg,${h[3]})"></div>`).join('');
const sl = $$('.slide');
let cur = 0, timer;
function show(n) {
  cur = (n + hero.length) % hero.length;
  sl.forEach((s, i) => s.classList.toggle('on', i === cur));
  txt.classList.remove('in'); void txt.offsetWidth;
  $('h1', txt).textContent = hero[cur][0];
  $('p', txt).textContent = hero[cur][1];
  txt.classList.add('in');
}
const auto = () => { clearInterval(timer); timer = setInterval(() => show(cur + 1), 6000); };
$('.next').onclick = () => { show(cur + 1); auto(); };
$('.prev').onclick = () => { show(cur - 1); auto(); };
show(0); auto();

/* ---------- SEARCH TABS ---------- */
$$('.tabs button').forEach(b => b.onclick = () => {
  $$('.tabs button').forEach(x => x.classList.remove('on'));
  b.classList.add('on');
});

/* ---------- HEADER ---------- */
const header = $('#header');
addEventListener('scroll', () => header.classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');
$$('#nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));

/* ---------- REVIEWS ARROWS ---------- */
$$('.rv-arrow').forEach(b => b.onclick = () => {
  const t = $('#rv'), w = t.firstElementChild.offsetWidth + 28;
  t.scrollBy({ left: w * +b.dataset.d, behavior: 'smooth' });
});
setInterval(() => {
  const t = $('#rv');
  t.scrollLeft + t.clientWidth >= t.scrollWidth - 4 ? t.scrollTo({ left: 0, behavior: 'smooth' }) : t.scrollBy({ left: t.firstElementChild.offsetWidth + 28, behavior: 'smooth' });
}, 5500);

/* ---------- SCROLL REVEAL + COUNTER ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const el = e.target;
  const sibs = [...el.parentElement.children].filter(c => c.className === el.className);
  el.style.transitionDelay = (sibs.indexOf(el) % 3) * 0.12 + 's';
  el.classList.add('in');
  $$('.count', el).forEach(count);
  io.unobserve(el);
}), { threshold: .15 });
$$('.reveal,.card,.spot,.promo,.why .w,.rv,.title').forEach(el => io.observe(el));

function count(el) {
  const to = +el.dataset.to, t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / 1800, 1);
    el.textContent = Math.floor(to * (1 - Math.pow(1 - p, 3))).toLocaleString();
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}
