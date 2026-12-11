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

/* ---------- FORM ---------- */
let topic = 'Tour Package';
$$('#topics button').forEach(b => b.onclick = () => {
  topic = b.textContent.trim();
  $$('#topics button').forEach(x => x.classList.toggle('on', x === b));
});
$('#m').addEventListener('input', e => {
  if (e.target.value.length > 500) e.target.value = e.target.value.slice(0, 500);
  $('#cnt').textContent = e.target.value.length + ' / 500';
});
const rules = {
  n: v => v.trim().length >= 2 || 'Enter your name',
  p: v => v.replace(/\D/g, '').length >= 7 || 'Enter a valid number',
  e: v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || 'Enter a valid email',
  m: v => v.trim().length >= 5 || 'Write a short message'
};
$('#cf').addEventListener('submit', ev => {
  ev.preventDefault();
  let ok = true;
  Object.entries(rules).forEach(([id, fn]) => {
    const el = $('#' + id), wrap = el.closest('.f'), r = fn(el.value);
    wrap.classList.remove('err'); void wrap.offsetWidth;
    if (r !== true) { wrap.classList.add('err'); wrap.dataset.e = r; ok = false; }
  });
  if (!ok) return;
  const to = MAIL[topic] + '@mytripstravelandtours.com';
  const body = `Name: ${$('#n').value}\nPhone: ${$('#p').value}\nEmail: ${$('#e').value}\nInterested in: ${topic}\n\n${$('#m').value}`;
  location.href = `mailto:${to}?subject=${encodeURIComponent('Website inquiry – ' + topic)}&body=${encodeURIComponent(body)}`;
  $('#okMail').textContent = to;
  $('#ok').classList.add('on');
});
$('#cf').addEventListener('input', e => e.target.closest('.f')?.classList.remove('err'));
$('#again').onclick = () => { $('#ok').classList.remove('on'); $('#cf').reset(); $('#cnt').textContent = '0 / 500'; };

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
