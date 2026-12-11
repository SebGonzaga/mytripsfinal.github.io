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

  /* booking widget */
  const d = new Date(), iso = d.toISOString().slice(0, 10);
  $('#bDate').min = $('#bDate').value = iso;
  $('#bTime').innerHTML = Array.from({ length: 15 }, (_, i) => `<option>${String(i + 6).padStart(2, '0')}:00</option>`).join('');
  const q = { a: 1, c: 0 };
  const pad = n => String(n).padStart(2, '0');
  const total = () => q.a * T.price + q.c * T.child;
  function calc() {
    $('#nA').textContent = pad(q.a); $('#nC').textContent = pad(q.c);
    $('#sum').innerHTML = `<div><span>${money(T.price)} <em>×</em> ${q.a}<small>ADULT · PRICE × QTY</small></span><span>${money(q.a * T.price)}</span></div>` +
      (q.c ? `<div><span>${money(T.child)} <em>×</em> ${q.c}<small>CHILD · PRICE × QTY</small></span><span>${money(q.c * T.child)}</span></div>` : '');
    const t = $('#tot'); t.textContent = money(total()); t.classList.remove('bump'); void t.offsetWidth; t.classList.add('bump');
  }
  $$('.ctr button').forEach(b => b.onclick = () => {
    const k = b.dataset.c; q[k] = Math.max(k === 'a' ? 1 : 0, Math.min(T.max, q[k] + +b.dataset.d)); calc();
  });
  calc();
  $$('.bt button').forEach(b => b.onclick = () => {
    $$('.bt button').forEach(x => x.classList.toggle('on', x === b));
    $$('.panel').forEach(p => p.classList.toggle('on', p.id === b.dataset.p));
    $('#note').textContent = '';
  });
  const send = (subject, body) => { location.href = `mailto:bookings@mytripstravelandtours.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; };
  $('#bookNow').onclick = () => {
    send(`Booking request – ${T.name}`, `Tour: ${T.name}\nDate: ${$('#bDate').value}\nTime: ${$('#bTime').value} (${$('#bTz').value})\nAdults: ${q.a}\nChildren: ${q.c}\nTotal: ${money(total())}\n\nName:\nPhone:\n`);
    $('#note').textContent = 'Your email app should open with the booking details ready to send.';
  };
  $('#p2').addEventListener('submit', e => {
    e.preventDefault();
    const ok = [['qn', v => v.trim().length > 1], ['qp', v => v.replace(/\D/g, '').length >= 7], ['qe', v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)]]
      .map(([id, fn]) => { const w = $('#' + id).parentElement; w.classList.remove('err'); void w.offsetWidth; const r = fn($('#' + id).value); if (!r) w.classList.add('err'); return r; }).every(Boolean);
    if (!ok) return;
    send(`Inquiry – ${T.name}`, `Tour: ${T.name}\nName: ${$('#qn').value}\nPhone: ${$('#qp').value}\nEmail: ${$('#qe').value}\n\n${$('#qm').value}`);
    $('#note').textContent = 'Your email app should open with your inquiry ready to send.';
  });
}

/* ---------- HEADER + MENU + REVEAL ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');
$$('.reveal').forEach(el => requestAnimationFrame(() => el.classList.add('in')));
