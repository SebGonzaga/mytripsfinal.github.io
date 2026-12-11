const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* ---------- PICK THE TOUR FROM THE URL (tour.html?t=boracay) ---------- */
const slug = new URLSearchParams(location.search).get('t') || 'baguio';
const T = TOURS[slug];


if (!T) {
  $('#main').innerHTML = `<div class="center" style="padding:80px 0"><h2>Tour not found</h2><p style="margin:14px 0 26px">Choose one of our packages:</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">${Object.values(TOURS).map(t => `<a class="btn" href="tour.html?t=${t.slug}">${t.place}</a>`).join('')}</div></div>`;
} else {
  document.title = `${T.name} – MyTrips and Travel Tours`;
  $('#crumb').textContent = T.name;
  const mm = $$('#nav .mega > a'); mm.forEach(a => a.classList.remove('active')); mm[T.region[0] === 'g' ? 1 : 0].classList.add('active');
  const money = n => '$' + n.toLocaleString();

  /* gallery: 1 big + 4 small; click a small one to swap it into the big slot */
  const cols = [['#3a7d44', '#a8d672'], ['#2a7fa8', '#4cc9a0'], ['#8a5a3c', '#e0b36a'], ['#456b8a', '#8fc1a9'], ['#6a4a8a', '#d6a8e0']];
  let order = [0, 1, 2, 3, 4];
  const drawGal = () => {
    $('#gal').innerHTML = order.map((n, pos) => `<div class="gi ${pos ? '' : 'sel'}" data-p="${pos}" style="--c1:${cols[n][0]};--c2:${cols[n][1]}"><div class="ph"><i class="fa-regular fa-image"></i></div>${T.images[n] ? `<img src="${T.images[n]}" alt="${T.name}" onerror="this.remove()">` : ''}</div>`).join('');
    $$('.gi').forEach(g => g.onclick = () => { const p = +g.dataset.p; if (!p) return; [order[0], order[p]] = [order[p], order[0]]; drawGal(); });
  };
  drawGal();

  $('#tTitle').textContent = T.name;
  $('#tPrice').textContent = money(T.price);
  $('#tMeta').innerHTML = `<span><i class="fa-solid fa-clock"></i>${T.nights} Nights / ${T.nights + 1} Days</span><span><i class="fa-solid fa-user"></i>Max People : ${T.max}</span><span><i class="fa-solid fa-map"></i>${T.country}</span>`;
  $('#tIntro').textContent = T.intro;
  $('#inc').innerHTML = T.included.map(x => `<li>${x}</li>`).join('');
  $('#exc').innerHTML = T.excluded.map(x => `<li>${x}</li>`).join('');
  $('#hl').innerHTML = T.highlights.map(x => `<li>${x}</li>`).join('');

  /* itinerary accordion */
  $('#itin').innerHTML = T.days.map(([d, items], i) => `<div class="acc ${i ? '' : 'open'}"><button class="acc-h" type="button"><b>${d} :</b><i class="fa-solid fa-chevron-down"></i></button><div class="acc-b"><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`).join('');
  const fit = a => { const b = $('.acc-b', a); b.style.maxHeight = a.classList.contains('open') ? b.scrollHeight + 'px' : 0; };
  $$('.acc').forEach(a => { fit(a); $('.acc-h', a).onclick = () => { a.classList.toggle('open'); fit(a); }; });

  /* ---------- booking card (FX form kit) ---------- */
  const PILL = { dom: ['fa-umbrella-beach', 'Domestic tour'], int: ['fa-earth-asia', 'International tour'], gi: ['fa-people-group', 'Group departure · International'], gl: ['fa-people-group', 'Group departure · Local'] }[T.region] || ['fa-compass', 'Tour package'];
  $('#tPill').innerHTML = `<i class="fa-solid ${PILL[0]}"></i> ${PILL[1]}`;
  $('#bkPrice').textContent = money(T.price);

  const times = Array.from({ length: 15 }, (_, i) => `${String(i + 6).padStart(2, '0')}:00`);
  const f1 = [
    { name: 'date', label: 'Travel date', type: 'date', req: true, icon: 'fa-calendar-days', half: true },
    { name: 'time', label: 'Preferred time', type: 'select', icon: 'fa-clock', options: times, placeholder: 'Any time', half: true },
    { name: 'tz', label: 'Timezone', type: 'select', icon: 'fa-globe', options: ['Asia/Manila (GMT+08:00)', 'Asia/Singapore (GMT+08:00)', 'Asia/Tokyo (GMT+09:00)'], placeholder: 'Asia/Manila (GMT+08:00)' },
    { name: 'adults', label: 'Adults', type: 'step', icon: 'fa-user', min: 1, max: T.max, value: 1, half: true },
    { name: 'children', label: 'Children', type: 'step', icon: 'fa-child-reaching', min: 0, max: T.max, value: 0, half: true },
    { name: 'name', label: 'Your name', type: 'text', req: true, icon: 'fa-user-pen', ac: 'name' },
    { name: 'phone', label: 'Phone number', type: 'tel', req: true, icon: 'fa-phone', half: true, ac: 'tel' },
    { name: 'email', label: 'Email', type: 'email', icon: 'fa-envelope', half: true, ac: 'email' },
    { name: 'note', label: 'Anything we should know? (optional)', type: 'textarea', rows: 3, max: 300 }
  ];
  const f2 = [
    { name: 'name', label: 'Your name', type: 'text', req: true, icon: 'fa-user-pen', ac: 'name' },
    { name: 'phone', label: 'Phone number', type: 'tel', req: true, icon: 'fa-phone', half: true, ac: 'tel' },
    { name: 'email', label: 'Email', type: 'email', req: true, icon: 'fa-envelope', half: true, ac: 'email' },
    { name: 'topics', label: 'What would you like to know?', type: 'multi', options: [['Availability', 'fa-calendar-check'], ['Inclusions', 'fa-list-check'], ['Custom itinerary', 'fa-route'], ['Group booking', 'fa-people-group'], ['Payment options', 'fa-credit-card']] },
    { name: 'message', label: 'Your message / questions', type: 'textarea', rows: 4, max: 500 }
  ];
  $('#f1').innerHTML = FX.render(f1); $('#f2').innerHTML = FX.render(f2);

  const root1 = $('#p1'), root2 = $('#p2'), host = $('#bkBody');
  const qty = () => ({ a: +root1.querySelector('[name=adults]').value, c: +root1.querySelector('[name=children]').value });
  const total = () => { const q = qty(); return q.a * T.price + q.c * T.child; };
  function receipt(bump) {
    const q = qty();
    $('#rc').innerHTML = `<div class="rw"><span>${money(T.price)} <em>×</em> ${q.a}<small>ADULT · PRICE × QTY</small></span><span>${money(q.a * T.price)}</span></div>` +
      (q.c ? `<div class="rw"><span>${money(T.child)} <em>×</em> ${q.c}<small>CHILD · PRICE × QTY</small></span><span>${money(q.c * T.child)}</span></div>` : '') +
      `<div class="tt"><span>Estimated total</span><b>${money(total())}</b></div>`;
    if (bump) { const t = $('#rc .tt b'); t.classList.add('bump'); }
  }
  root1.addEventListener('change', e => { if (e.target.closest('.fx-step')) receipt(true); });
  receipt();

  /* tabs with sliding thumb */
  $$('#bkTabs button').forEach((b, i) => b.onclick = () => {
    $('#bkTabs').dataset.i = i;
    $$('#bkTabs button').forEach(x => x.classList.toggle('on', x === b));
    $$('.panel').forEach(p => p.classList.toggle('on', p.id === b.dataset.p));
  });

  FX.form({
    root: root1, fields: f1, host, to: () => 'bookings@mytripstravelandtours.com',
    subject: () => `Booking request – ${T.name}`,
    intro: () => [`Tour: ${T.name}`, `Estimated total: ${money(total())} (${money(T.price)} per adult)`],
    summary: () => [['Tour', T.place], ['Estimated total', money(total())]], rows: ['date', 'adults', 'children']
  });
  FX.form({
    root: root2, fields: f2, host, to: () => 'bookings@mytripstravelandtours.com',
    subject: () => `Inquiry – ${T.name}`,
    intro: () => [`Tour: ${T.name}`],
    summary: () => [['Tour', T.place]], rows: ['topics']
  });

  /* sticky section nav with scroll-spy */
  const links = $$('#tNav a');
  const spy = () => {
    let cur = links[0];
    links.forEach(a => { const el = $(a.getAttribute('href')); if (el && el.getBoundingClientRect().top < 220) cur = a; });
    links.forEach(a => a.classList.toggle('on', a === cur));
  };
  addEventListener('scroll', spy, { passive: true });
  links.forEach(a => a.addEventListener('click', e => { e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' }); }));

  /* related tours (same type, real data) */
  const rel = Object.values(TOURS).filter(t => t.region === T.region && t.slug !== T.slug).sort((a, b) => (b.images[0].startsWith('http') ? 1 : 0) - (a.images[0].startsWith('http') ? 1 : 0)).slice(0, 3);
  if (rel.length) {
    $('#related').hidden = false;
    $('#relGrid').innerHTML = rel.map((t, i) => `<a class="rel" href="tour.html?t=${t.slug}" style="--c1:${cols[i + 1][0]};--c2:${cols[i + 1][1]}">${t.images[0] ? `<img loading="lazy" src="${t.images[0]}" alt="${t.place}" onerror="this.remove()">` : ''}<div><b>${t.place}</b><small>From ${money(t.price)} · ${t.nights} nights / ${t.nights + 1} days</small></div></a>`).join('');
  }
}

/* ---------- HEADER + MENU + REVEAL ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');
$$('.reveal').forEach(el => requestAnimationFrame(() => el.classList.add('in')));
