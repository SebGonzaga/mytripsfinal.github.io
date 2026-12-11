const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* ---------- DATA ---------- */
const branches = [
  {
    name: 'Batangas Branch',
    phones: ['0999 995 4234', '0945 263 5596'],
    emails: ['info@mytripstravelandtours.com', 'bookings@mytripstravelandtours.com', 'visa@mytripstravelandtours.com'],
    addr: '2nd Floor The Lifestyle Strip National Highway San Antonio, Santo Tomas, Batangas, Philippines, 4234',
    note: 'Beside Southbox and upper floor of China Savings Bank',
    q: 'The Lifestyle Strip National Highway San Antonio Santo Tomas Batangas'
  },
  {
    name: 'Laoag Branch',
    phones: ['0947 492 0391'],
    emails: ['info@mytripstravelandtours.com', 'bookings@mytripstravelandtours.com', 'visa@mytripstravelandtours.com'],
    addr: 'Brgy 12 15 General Luna Avenue along Bacarra Rd, Laoag City, Ilocos Norte',
    note: '',
    q: '15 General Luna Avenue Laoag City Ilocos Norte'
  }
];
const MAIL = { 'Tour Package': 'bookings', Visa: 'visa', Hotel: 'bookings', Flights: 'bookings', 'Van & Bus': 'bookings', Other: 'info' };

/* ---------- BRANCH CARDS + MAP ---------- */
const cp = t => `<button class="cp" type="button" data-c="${t}" aria-label="Copy"><i class="fa-regular fa-copy"></i></button>`;
function showBranch(i) {
  const b = branches[i];
  $('#cards').innerHTML = `
    <div class="ic"><b>Phone</b><span class="ico"><i class="fa-solid fa-phone-volume"></i></span>
      <div class="tx">${b.phones.map(p => `<a href="tel:${p.replace(/\s/g, '')}">${p}</a>`).join('<br>')}</div>${cp(b.phones[0])}</div>
    <div class="ic"><b>Email Now</b><span class="ico"><i class="fa-solid fa-at"></i></span>
      <div class="tx">${b.emails.map(m => `<a href="mailto:${m}">${m}</a>`).join('<br>')}</div>${cp(b.emails[0])}</div>
    <div class="ic"><b>${b.name}</b><span class="ico"><i class="fa-solid fa-location-dot"></i></span>
      <div class="tx">${b.addr}${b.note ? `<small>${b.note}</small>` : ''}</div>${cp(b.addr)}</div>`;
  $$('.cp').forEach(btn => btn.onclick = () => {
    navigator.clipboard?.writeText(btn.dataset.c);
    btn.classList.add('done'); btn.innerHTML = '<i class="fa-solid fa-check"></i>';
    setTimeout(() => { btn.classList.remove('done'); btn.innerHTML = '<i class="fa-regular fa-copy"></i>'; }, 1500);
  });
  $('#map').src = `https://maps.google.com/maps?q=${encodeURIComponent(b.q)}&z=16&output=embed`;
  const card = $('#mapCard');
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  card.innerHTML = `<h3>${b.name}</h3><p>${b.addr}</p><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.q)}"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open in Maps</a>`;
  $$('#tabs button').forEach((t, k) => t.classList.toggle('on', k === i));
}
$$('#tabs button').forEach(t => t.onclick = () => showBranch(+t.dataset.b));
showBranch(0);

/* ---------- FORM (FX kit) ---------- */
const TOPICS = [['Tour Package', 'fa-umbrella-beach'], ['Visa', 'fa-passport'], ['Hotel', 'fa-hotel'], ['Flights', 'fa-plane-departure'], ['Van & Bus', 'fa-van-shuttle'], ['Other', 'fa-comment-dots']];
const CTX = {
  'Tour Package': [
    { name: 'dest', label: 'Where to?', type: 'text', icon: 'fa-map-location-dot', req: true },
    { name: 'depart', label: 'Travel date', type: 'date', icon: 'fa-calendar-days', half: true },
    { name: 'pax', label: 'Travelers', type: 'step', icon: 'fa-users', min: 1, max: 80, value: 2, half: true }
  ],
  Visa: [
    { name: 'dest', label: 'Visa for which country?', type: 'text', icon: 'fa-passport', req: true },
    { name: 'depart', label: 'Travel date', type: 'date', icon: 'fa-calendar-days', half: true },
    { name: 'pax', label: 'Applicants', type: 'step', icon: 'fa-users', min: 1, max: 30, value: 1, half: true }
  ],
  Hotel: [
    { name: 'dest', label: 'City or destination', type: 'text', icon: 'fa-location-dot', req: true },
    { name: 'depart', label: 'Check-in', type: 'date', icon: 'fa-calendar-days', half: true },
    { name: 'ret', label: 'Check-out', type: 'date', icon: 'fa-calendar-check', half: true, after: 'depart' },
    { name: 'pax', label: 'Guests', type: 'step', icon: 'fa-user-group', min: 1, max: 50, value: 2 }
  ],
  Flights: [
    { name: 'from', label: 'From', type: 'text', icon: 'fa-plane-departure', req: true, half: true },
    { name: 'dest', label: 'To', type: 'text', icon: 'fa-plane-arrival', req: true, half: true },
    { name: 'depart', label: 'Depart', type: 'date', icon: 'fa-calendar-days', half: true },
    { name: 'ret', label: 'Return', type: 'date', icon: 'fa-calendar-check', half: true, after: 'depart' },
    { name: 'pax', label: 'Passengers', type: 'step', icon: 'fa-users', min: 1, max: 50, value: 1 }
  ],
  'Van & Bus': [
    { name: 'from', label: 'Pick-up place', type: 'text', icon: 'fa-location-dot', req: true, half: true },
    { name: 'dest', label: 'Destination', type: 'text', icon: 'fa-flag-checkered', req: true, half: true },
    { name: 'depart', label: 'Date', type: 'date', icon: 'fa-calendar-days', half: true },
    { name: 'pax', label: 'Passengers', type: 'step', icon: 'fa-users', min: 1, max: 80, value: 10, half: true }
  ],
  Other: [{ name: 'about', label: 'What can we help with?', type: 'text', icon: 'fa-circle-question', req: true }]
};
const topicField = { name: 'topic', label: 'Topic', type: 'chips', value: 'Tour Package', options: TOPICS, req: true };
const mainFields = [
  { name: 'name', label: 'Your full name', type: 'text', req: true, icon: 'fa-user-pen', ac: 'name' },
  { name: 'phone', label: 'Phone', type: 'tel', req: true, icon: 'fa-phone', half: true, ac: 'tel' },
  { name: 'email', label: 'Email', type: 'email', req: true, icon: 'fa-envelope', half: true, ac: 'email' },
  { name: 'reach', label: 'Best way to reach you', type: 'chips', options: [['Email', 'fa-envelope'], ['Phone call', 'fa-phone'], ['WhatsApp', 'fa-whatsapp'], ['Any', 'fa-hand-peace']] },
  { name: 'branch', label: 'Nearest branch', type: 'chips', options: ['Batangas', 'Laoag', 'No preference'] },
  { name: 'msg', label: 'Write your message', type: 'textarea', rows: 4, max: 500 }
];
/* one shared array that FX.form reads; topic fields get swapped in place */
const fields = [topicField, ...CTX['Tour Package'], ...mainFields];
$('#cTopic').innerHTML = FX.render([topicField]);
$('#cTopic .fx-chips').classList.add('cf-topics');
$('#cMain').innerHTML = FX.render(mainFields);
const setTopic = t => {
  fields.splice(1, fields.length - 1 - mainFields.length, ...CTX[t]);
  $('#cCtx').innerHTML = FX.render(CTX[t]); FX.bind($('#cCtx'));
};
FX.form({
  root: $('#cf'), fields, host: $('#cq'),
  to: l => MAIL[(l[0] || {}).v || 'Other'] + '@mytripstravelandtours.com',
  subject: l => `Website inquiry – ${l[0].v}`,
  intro: l => [`Interested in: ${l[0].v}`], skip: ['topic'],
  summary: l => [['Topic', l[0].v]], rows: ['dest', 'depart', 'pax']
});
$('#cf').addEventListener('change', e => { if (e.target.name === 'topic') setTopic(e.target.value); });
setTopic('Tour Package');

/* ---------- HEADER + MENU ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');

/* ---------- REVEAL ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  io.unobserve(e.target);
}), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));
