const $ = (s, e = document) => e.querySelector(s);
const $$ = (s, e = document) => [...e.querySelectorAll(s)];

/* ---------- PICK THE VISA FROM THE URL (visa.html?v=japan) ---------- */
const V = VISAS[new URLSearchParams(location.search).get('v') || 'australia'];

if (!V) {
  $('#main').innerHTML = `<div class="center" style="padding:80px 0"><h2>Visa page not found</h2><p style="margin:14px 0 26px">Choose a country:</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">${Object.values(VISAS).map(v => `<a class="btn" href="visa.html?v=${v.slug}">${v.name}</a>`).join('')}</div></div>`;
} else {
  document.title = `${V.name} – MyTrips and Travel Tours`;
  $('#crumb').textContent = V.name;
  $('#vTitle').textContent = V.name;
  $('#vTime').textContent = V.time;
  $('#vPrice').textContent = '$' + V.price.toLocaleString();
  $('#vImg').insertAdjacentHTML('beforeend', `<img src="${V.image}" alt="${V.name}" onerror="this.remove()">`);
  $('#vDocs').innerHTML = V.docs.map(d => `<li>${d}</li>`).join('');
  $('#vSpecial').innerHTML = V.special.map(([h, items]) => `<h4>${h}</h4><ol>${items.map(i => `<li>${i}</li>`).join('')}</ol>`).join('');
  $('#vNotes').innerHTML = V.notes.map(n => `<li>${n}</li>`).join('');
  $('#vNotice').innerHTML = V.notice.map(n => `<li>${n}</li>`).join('');

  /* inquiry form -> opens the visitor's email app addressed to visa@ */
  $('#vf').addEventListener('submit', e => {
    e.preventDefault();
    const checks = [['vn', v => v.trim().length > 1], ['ve', v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)], ['vp', v => v.replace(/\D/g, '').length >= 7], ['vr', v => v.trim().length >= 3]];
    const ok = checks.map(([id, fn]) => {
      const w = $('#' + id).parentElement; w.classList.remove('err'); void w.offsetWidth;
      const r = fn($('#' + id).value); if (!r) w.classList.add('err'); return r;
    }).every(Boolean);
    if (!ok) return;
    const body = `Visa: ${V.name}\nName: ${$('#vn').value}\nEmail: ${$('#ve').value}\nPhone: ${$('#vp').value}\n\nRequirement:\n${$('#vr').value}`;
    location.href = `mailto:visa@mytripstravelandtours.com?subject=${encodeURIComponent('Visa inquiry – ' + V.name)}&body=${encodeURIComponent(body)}`;
    $('#vNote').textContent = 'Your email app should open with your inquiry ready to send. Attach your documents there.';
  });
  $('#vf').addEventListener('input', e => e.target.closest('.fld')?.classList.remove('err'));
}

/* ---------- HEADER + MENU + REVEAL ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');
$$('.reveal').forEach(el => requestAnimationFrame(() => el.classList.add('in')));
