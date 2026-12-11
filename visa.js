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
  $('#vTime').textContent = $('#vTime2').textContent = V.time;
  const price = '$' + V.price.toLocaleString();
  $('#vPrice').textContent = $('#vPriceS').textContent = price;
  $('#vCount').textContent = V.docs.length + ' items';
  $('#vImg').insertAdjacentHTML('afterbegin', `<img src="${V.image}" alt="${V.name}" onerror="this.remove()">`);
  $('#vSpecial').innerHTML = V.special.map(([h, items]) => `<h4>${h}</h4><ol>${items.map(i => `<li>${i}</li>`).join('')}</ol>`).join('');
  $('#vNotes').innerHTML = V.notes.map(n => `<li>${n}</li>`).join(''); $('#vNotesBox').hidden = !V.notes.length;
  $('#vNotice').innerHTML = V.notice.map(n => `<li>${n}</li>`).join(''); $('#vNoticeBox').hidden = !V.notice.length;
  $('#vOthers').innerHTML = Object.values(VISAS).filter(v => v.slug !== V.slug).map(v => `<a href="visa.html?v=${v.slug}">${v.name.replace(/ Visa$/i, '')}</a>`).join('');

  /* ---------- interactive document checklist (saved on this device) ---------- */
  const KEY = 'mt-visa-' + V.slug;
  let done = []; try { done = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  $('#vDocs').innerHTML = V.docs.map((d, i) => `<li><label><input type="checkbox" data-i="${i}"${done.includes(i) ? ' checked' : ''}><span class="bx"><i class="fa-solid fa-check"></i></span><span class="tx">${d}</span></label></li>`).join('');
  const boxes = $$('#vDocs input');
  const upd = () => {
    const n = boxes.filter(b => b.checked).length;
    $('#vBar').style.width = (V.docs.length ? n / V.docs.length * 100 : 0) + '%';
    $('#vPt').innerHTML = n === V.docs.length ? '<b>All documents ready!</b> You can send your inquiry now.' : `<b>${n}</b> of ${V.docs.length} documents ready`;
    try { localStorage.setItem(KEY, JSON.stringify(boxes.map((b, i) => b.checked ? i : -1).filter(i => i >= 0))); } catch (e) {}
  };
  boxes.forEach(b => b.onchange = upd); upd();
  $('#vAll').onclick = () => { const all = boxes.every(b => b.checked); boxes.forEach(b => b.checked = !all); $('#vAll').innerHTML = all ? '<i class="fa-solid fa-check-double"></i> Tick all' : '<i class="fa-solid fa-rotate-left"></i> Clear all'; upd(); };
  $('#vCopy').onclick = e => {
    navigator.clipboard?.writeText(`${V.name} – required documents\n` + V.docs.map((d, i) => `${boxes[i].checked ? '[x]' : '[ ]'} ${d}`).join('\n'));
    const b = e.currentTarget; b.innerHTML = '<i class="fa-solid fa-check"></i> Copied'; setTimeout(() => b.innerHTML = '<i class="fa-regular fa-copy"></i> Copy list', 1800);
  };
  $('#vPrint').onclick = () => window.print();

  /* ---------- inquiry form (FX kit) ---------- */
  const months = Array.from({ length: 12 }, (_, i) => { const d = new Date(); d.setMonth(d.getMonth() + i, 1); return d.toLocaleString('en', { month: 'long', year: 'numeric' }); });
  const fields = [
    { name: 'name', label: 'Full name', type: 'text', req: true, icon: 'fa-user-pen', ac: 'name' },
    { name: 'email', label: 'Email address', type: 'email', req: true, icon: 'fa-envelope', ac: 'email' },
    { name: 'phone', label: 'Phone number', type: 'tel', req: true, icon: 'fa-phone', ac: 'tel' },
    { name: 'month', label: 'Travel month', type: 'select', icon: 'fa-calendar-days', options: months, placeholder: 'Not sure yet', half: true },
    { name: 'applicants', label: 'Applicants', type: 'step', icon: 'fa-users', min: 1, max: 20, value: 1, half: true },
    { name: 'status', label: 'Applicant type', type: 'chips', options: [['Employed', 'fa-briefcase'], ['Business owner', 'fa-store'], ['Student', 'fa-graduation-cap'], ['Other', 'fa-user']] },
    { name: 'requirement', label: 'Write your requirement', type: 'textarea', rows: 4, max: 500 }
  ];
  $('#vFields').innerHTML = FX.render(fields);
  FX.form({
    root: $('#vf'), fields, host: $('#vq'), to: () => 'visa@mytripstravelandtours.com',
    subject: () => `Visa inquiry – ${V.name}`, intro: () => [`Visa: ${V.name}`],
    summary: () => [['Visa', V.name]], rows: ['month', 'applicants']
  });
}

/* ---------- HEADER + MENU + REVEAL ---------- */
addEventListener('scroll', () => $('#header').classList.toggle('stuck', scrollY > 30), { passive: true });
$('#burger').onclick = () => $('#nav').classList.toggle('open');
$$('.reveal').forEach(el => requestAnimationFrame(() => el.classList.add('in')));
