const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* ---------- PICK THE SERVICE FROM THE URL (services.html?s=passport-assistance) ---------- */
const S = SERVICES[new URLSearchParams(location.search).get('s') || 'passport-assistance'];

if (!S) {
  $('#main').innerHTML = `<div class="center" style="padding:80px 0"><h2>Service not found</h2><p style="margin:14px 0 26px">Choose a service:</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">${Object.values(SERVICES).map(v => `<a class="btn" href="services.html?s=${v.slug}">${v.name}</a>`).join('')}</div></div>`;
} else {
  document.title = `${S.name} – MyTrips and Travel Tours`;
  $('#crumb').textContent = S.name;
  $('#sTitle').textContent = S.name;
  $('#sLead').textContent = S.lead || 'Send us an inquiry and our team will get back to you.';

  /* hero: gradient + big icon, photo on top if images/services/<slug>.jpg exists */
  const hero = $('#sHero'); hero.style.background = `linear-gradient(135deg,${S.c1},${S.c2})`;
  $('i.big', hero).classList.add(S.icon);
  $('#sImg').insertAdjacentHTML('beforeend', `<img src="images/services/${S.slug}.jpg" alt="${S.name}" onerror="this.remove()">`);

  /* quick switcher + tiles */
  $('#sSwitch').innerHTML = Object.values(SERVICES).map(v => `<a href="services.html?s=${v.slug}" class="${v.slug === S.slug ? 'on' : ''}"><i class="fa-solid ${v.icon}"></i>${v.name}</a>`).join('');
  const on = $('#sSwitch .on'); if (on) $('#sSwitch').scrollLeft = on.offsetLeft - 20;
  $('#sAll').innerHTML = Object.values(SERVICES).map(v => `<a class="sv-tile ${v.slug === S.slug ? 'cur' : ''}" style="--c1:${v.c1};--c2:${v.c2}" href="services.html?s=${v.slug}"><i class="fa-solid ${v.icon}"></i><b>${v.name}</b><small>${v.slug === S.slug ? 'You are here' : 'Inquire →'}</small></a>`).join('');

  /* how it works + what to include */
  $('#sSteps').innerHTML = [
    ['fa-pen-to-square', 'Send your inquiry', 'Fill in the form with your details and preferences.'],
    ['fa-magnifying-glass', 'We review it', 'Our team looks at your request and your options.'],
    ['fa-phone-volume', 'We reach out', 'Expect a reply by phone or email with next steps.'],
    ['fa-circle-check', 'Confirm and go', 'Finalize the details and get ready for your trip.']
  ].map(([i, t, d]) => `<div class="sv-step"><i class="fa-solid ${i}"></i><b>${t}</b><span>${d}</span></div>`).join('');
  $('#sTips').innerHTML = (S.tips || []).map(t => `<li><i class="fa-solid fa-circle-check"></i>${t}</li>`).join('');

  /* requirements: only shown when this service has its OWN content (not the visa stand-in) */
  if (S.special !== VISA_SPECIAL || S.slug === 'passport-assistance') {
    $('#sReq').hidden = false;
    $('#sSpecial').innerHTML = S.special.map(([h, items]) => `<h4>${h}</h4><ol>${items.map(i => `<li>${i}</li>`).join('')}</ol>`).join('');
    $('#sExtra').innerHTML = (S.notes.length ? `<h4>SPECIAL NOTES</h4><ul class="dots">${S.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : '') +
      (S.notice.length ? `<h4 class="nt">Notice</h4><ul class="dots">${S.notice.map(n => `<li>${n}</li>`).join('')}</ul>` : '');
  }

  /* inquiry form: service-specific fields + contact details */
  const fields = [
    ...(S.form || []),
    { name: 'name', label: 'Full name', type: 'text', req: true, icon: 'fa-user-pen', ac: 'name' },
    { name: 'phone', label: 'Phone number', type: 'tel', req: true, icon: 'fa-phone', half: true, ac: 'tel' },
    { name: 'email', label: 'Email address', type: 'email', req: true, icon: 'fa-envelope', half: true, ac: 'email' },
    { name: 'request', label: 'Special request', type: 'textarea', rows: 4, max: 500 }
  ];
  $('#sFields').innerHTML = FX.render(fields);
  const firstRows = (S.form || []).filter(f => f.type !== 'textarea').slice(0, 3).map(f => f.name);
  FX.form({
    root: $('#sf'), fields, host: $('#sq'), to: () => S.to + '@mytripstravelandtours.com',
    subject: () => `Inquiry – ${S.name}`, intro: () => [`Service: ${S.name}`],
    summary: () => [['Service', S.name]], rows: firstRows
  });
}

/* ---------- HEADER + MENU + REVEAL ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');
$$('.reveal').forEach(el => requestAnimationFrame(() => el.classList.add('in')));
