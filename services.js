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
  const img = $('#sImg'); img.style.background = `linear-gradient(135deg,${S.c1},${S.c2})`;
  $('i', img).classList.add(S.icon);
  img.insertAdjacentHTML('beforeend', `<img src="images/services/${S.slug}.jpg" alt="${S.name}" onerror="this.remove()">`);

  $('#sSpecial').innerHTML = S.special.map(([h, items]) => `<h4>${h}</h4><ol>${items.map(i => `<li>${i}</li>`).join('')}</ol>`).join('');
  $('#sExtra').innerHTML = (S.notes.length ? `<h4>SPECIAL NOTES</h4><ul class="dots">${S.notes.map(n => `<li>${n}</li>`).join('')}</ul>` : '') +
    (S.notice.length ? `<h4 class="nt">Notice</h4><ul class="dots">${S.notice.map(n => `<li>${n}</li>`).join('')}</ul>` : '');

  if (S.field) {
    $('#sxWrap').hidden = false; $('#sxLabel').textContent = S.field.label;
    S.field.options.forEach(o => $('#sx').insertAdjacentHTML('beforeend', `<option>${o}</option>`));
  }

  /* inquiry form -> opens the visitor's email app */
  $('#sf').addEventListener('submit', e => {
    e.preventDefault();
    const checks = [['sn', v => v.trim().length > 1], ['se', v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)], ['sp', v => v.replace(/\D/g, '').length >= 7], ['sr', v => v.trim().length >= 3]];
    if (S.field && S.field.options.length) checks.push(['sx', v => v !== '']);
    const ok = checks.map(([id, fn]) => {
      const w = $('#' + id).parentElement; w.classList.remove('err'); void w.offsetWidth;
      const r = fn($('#' + id).value); if (!r) w.classList.add('err'); return r;
    }).every(Boolean);
    if (!ok) return;
    const body = `Service: ${S.name}\nName: ${$('#sn').value}\nEmail: ${$('#se').value}\nPhone: ${$('#sp').value}\n` +
      (S.field ? `${S.field.label}: ${$('#sx').value || '-'}\n` : '') + `\nSpecial request:\n${$('#sr').value}`;
    location.href = `mailto:${S.to}@mytripstravelandtours.com?subject=${encodeURIComponent('Inquiry – ' + S.name)}&body=${encodeURIComponent(body)}`;
    $('#sNote').textContent = 'Your email app should open with your inquiry ready to send.';
  });
  $('#sf').addEventListener('input', e => e.target.closest('.fld')?.classList.remove('err'));
}

/* ---------- HEADER + MENU + REVEAL ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');
$$('.reveal').forEach(el => requestAnimationFrame(() => el.classList.add('in')));
