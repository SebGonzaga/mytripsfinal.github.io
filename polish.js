/* polish.js – shared page chrome (loads LAST on every page, after the data files) */
(() => {
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const home = file === '' || file === 'index.html';
  const cfg = (typeof FX !== 'undefined' && FX.cfg) || { wa: '639999954234', fb: 'https://www.facebook.com/mytripstravelandtroursph' };

  /* scroll progress */
  const bar = document.createElement('div'); bar.id = 'progress'; document.body.prepend(bar);

  /* speed dial: call / WhatsApp / email / Facebook + back to top */
  const wa = `https://wa.me/${cfg.wa}?text=${encodeURIComponent('Hello MyTrips! I would like to inquire about: ' + document.title.split('–')[0].trim())}`;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="dial" id="dial">
      <button class="dial-top" id="dialTop" aria-label="Back to top"><i class="fa-solid fa-arrow-up"></i></button>
      <div class="dial-list">
        <a href="${cfg.fb}" target="_blank" rel="noopener">Facebook <i class="fa-brands fa-facebook-f" style="background:#1877f2"></i></a>
        <a href="mailto:info@mytripstravelandtours.com">Email us <i class="fa-solid fa-envelope" style="background:#fbb03b"></i></a>
        <a href="${wa}" target="_blank" rel="noopener">WhatsApp <i class="fa-brands fa-whatsapp" style="background:#25d366"></i></a>
        <a href="tel:09999954234">Call 0999 995 4234 <i class="fa-solid fa-phone" style="background:#4f9d2d"></i></a>
      </div>
      <button class="dial-main" id="dialMain" aria-label="Contact options" aria-expanded="false"><i class="fa-solid fa-headset"></i></button>
    </div>`);
  const dial = $('#dial');
  $('#dialMain').onclick = () => { const o = dial.classList.toggle('open'); $('#dialMain').setAttribute('aria-expanded', o); };
  document.addEventListener('click', e => { if (!dial.contains(e.target)) dial.classList.remove('open'); });
  $('#dialTop').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? Math.min(1, scrollY / h) : 0})`;
    $('#dialTop').classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* call-to-action band above the footer (not on home / contact) */
  if (!home && file !== 'contact.html' && file !== 'explore.html' && $('footer')) {
    $('footer').insertAdjacentHTML('beforebegin', `
      <section class="cta-band">
        <div><span class="script">Ready when you are</span><h2>Tell us where you want to go</h2>
          <p>Send a quick inquiry and our team will help you with tours, visas, flights, hotels and more.</p></div>
        <div class="cta-act"><a class="btn amber2" href="contact.html"><i class="fa-solid fa-paper-plane"></i>&nbsp; Send an inquiry</a><a class="btn ghost" href="tel:09999954234"><i class="fa-solid fa-phone"></i>&nbsp; 0999 995 4234</a></div>
      </section>`);
  }

  /* ---------- HOME: working search panel ---------- */
  if (home && $('#sf')) {
    // replace the lorem-ipsum line under "International Tour Packages"
    const sub = $('#intl .sub'); if (sub && /Etiam ac tortor/.test(sub.textContent)) sub.textContent = 'Explore Asia and beyond with MyTrips tour packages, from city escapes to cultural trips.';

    const form = $('#sf'), orig = form.innerHTML, go = () => $('.go', form);
    let mode = 'tour';
    const flashLabel = () => { const l = $('label', form); l.animate([{ background: '#fff3d4' }, { background: 'transparent' }], { duration: 1200 }); };
    const hint = msg => {
      let h = $('.search-hint'); if (!h) { h = document.createElement('div'); h.className = 'search-hint'; $('.search').appendChild(h); }
      h.textContent = msg; clearTimeout(h._t); h._t = setTimeout(() => h.remove(), 3200);
    };
    const setMode = m => {
      mode = m;
      if (m === 'tour') form.innerHTML = orig;
      else {
        const opts = typeof VISAS !== 'undefined' ? Object.values(VISAS).map(v => `<option value="${v.slug}">${v.name.replace(/ Visa$/i, '')}</option>`).join('') : '';
        form.innerHTML = `<label><i class="fa-solid fa-passport"></i><span>Visa for which country?<select id="vc"><option value="">Select Country</option>${opts}</select></span></label><label><i class="fa-regular fa-clock"></i><span>Processing<select disabled><option>Varies by embassy</option></select></span></label><button class="go">Check Requirements</button>`;
      }
    };
    $$('.tabs button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.t)));
    form.addEventListener('submit', e => { e.preventDefault(); });
    form.addEventListener('click', e => {
      if (!e.target.closest('.go')) return;
      e.preventDefault();
      if (mode === 'visa') {
        const v = $('#vc').value; if (!v) { flashLabel(); return hint('Pick a country to see its visa requirements.'); }
        location.href = `visa.html?v=${v}`; return;
      }
      const sel = $$('select', form), dest = sel[0].value;
      if (!sel[0].selectedIndex) { flashLabel(); return hint('Pick a destination first, then press Search.'); }
      if (typeof TOURS === 'undefined') return;
      const hits = Object.values(TOURS).filter(t => (t.region === 'dom' || t.region === 'int') && (t.country === dest || t.place === dest));
      if (hits.length === 1) { location.href = `tour.html?t=${hits[0].slug}`; return; }
      const target = $(dest === 'Philippines' ? '#tours' : '#intl'); target.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => $$('.card', target).forEach((c, i) => setTimeout(() => { c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1700); }, i * 120)), 700);
    });
  }
})();

/* =====================================================================
   SITE SEARCH – header button, Ctrl/Cmd+K or "/" to open.
   Searches every tour, visa, service and page from the data files, so new
   items you add to tours-data.js / visa-data.js / service-data.js show up
   automatically. Extra pages / shortcuts: edit PAGES below.
   ===================================================================== */
(() => {
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /* ---------- index ---------- */
  const idx = [];
  const add = (type, title, sub, url, icon, keys = '') => idx.push({ type, title, sub, url, icon, keys: (title + ' ' + keys).toLowerCase() });
  const REG = { dom: ['Domestic tour', 'fa-umbrella-beach', 'philippines local'], int: ['International tour', 'fa-earth-asia', 'abroad overseas'], gi: ['Group departure · International', 'fa-people-group', 'group abroad overseas'], gl: ['Group departure · Local', 'fa-people-group', 'group philippines local'] };
  if (typeof TOURS !== 'undefined') Object.values(TOURS).forEach(t => {
    const r = REG[t.region] || ['Tour', 'fa-compass', ''];
    add('Tours', t.name, `${r[0]} · from $${t.price.toLocaleString()} · ${t.nights} nights`, `tour.html?t=${t.slug}`, r[1], `${t.place} ${t.country} ${r[0]} ${r[2]} package tour trip travel`);
  });
  if (typeof VISAS !== 'undefined') Object.values(VISAS).forEach(v =>
    add('Visas', v.name, `Visa · ${v.time} · from $${v.price.toLocaleString()}`, `visa.html?v=${v.slug}`, 'fa-passport', `${v.name.replace(/ visa$/i, '')} visa requirements documents embassy application processing`));
  if (typeof SERVICES !== 'undefined') Object.values(SERVICES).forEach(s =>
    add('Services', s.name, s.lead || 'Send us an inquiry', `services.html?s=${s.slug}`, s.icon, 'service inquiry booking'));
  const PAGES = [
    ['Home', 'Start here', 'index.html', 'fa-house', 'main homepage welcome'],
    ['Explore the Globe', 'Spin the globe, search a place, see how far it is', 'explore.html', 'fa-earth-asia', 'globe map world destinations country near me distance km explore tripi bird'],
    ['About Us', 'Who we are, founded 2015, our team', 'about.html', 'fa-circle-info', 'company story team agency history'],
    ['Media', 'Events, awards, gallery and videos', 'media.html', 'fa-photo-film', 'photos videos awards events gallery'],
    ['Contact Us', 'Phone, email, branches and inquiry form', 'contact.html', 'fa-headset', 'phone number email address branch batangas laoag santo tomas ilocos map inquiry message call book'],
    ['Domestic Tour Packages', 'Philippine destinations on the home page', 'index.html#tours', 'fa-umbrella-beach', 'philippines local beach'],
    ['International Tour Packages', 'Trips abroad on the home page', 'index.html#intl', 'fa-earth-asia', 'abroad overseas asia'],
    ['Group Departures', 'Desired vacation spots', 'index.html#spots', 'fa-people-group', 'group destinations europe india australia holy land spain'],
    ['Visa Processing', 'Visa cards on the home page', 'index.html#visa', 'fa-passport', 'visa requirements'],
    ['Client Reviews', 'What travelers say about us', 'index.html#reviews', 'fa-star', 'testimonials feedback']
  ];
  PAGES.forEach(([t, s, u, i, k]) => add('Pages', t, s, u, i, k));

  const TYPES = ['Tours', 'Visas', 'Services', 'Pages'];
  const TCOL = { Tours: 'linear-gradient(135deg,#3a7d44,#a8d672)', Visas: 'linear-gradient(135deg,#2a7fa8,#4cc9a0)', Services: 'linear-gradient(135deg,#c9822b,#f5cf8a)', Pages: 'linear-gradient(135deg,#10301f,#2a8a8c)' };
  const POP = ['Boracay', 'Japan', 'Korea visa', 'Hotel booking', 'Baguio', 'Contact'];

  /* ---------- search ---------- */
  const toks = q => q.toLowerCase().split(/\s+/).filter(Boolean);
  function score(it, ts) {
    const t = it.title.toLowerCase(); let s = 0;
    for (const k of ts) {
      if (t.startsWith(k)) s += 50;
      else if (new RegExp('\\b' + rx(k)).test(t)) s += 35;
      else if (t.includes(k)) s += 20;
      else if (new RegExp('\\b' + rx(k)).test(it.keys)) s += 10;
      else if (it.keys.includes(k)) s += 5;
      else return 0;
    }
    return s;
  }
  const mark = (txt, ts) => ts.length ? esc(txt).replace(new RegExp('(' + ts.map(k => rx(esc(k))).join('|') + ')', 'ig'), '<mark>$1</mark>') : esc(txt);

  /* ---------- UI ---------- */
  document.body.insertAdjacentHTML('beforeend', `
    <div class="srch" id="srch" hidden>
      <div class="srch-bd" data-close></div>
      <div class="srch-box" role="dialog" aria-modal="true" aria-label="Search the site">
        <div class="srch-top"><i class="fa-solid fa-magnifying-glass"></i>
          <input id="srchq" type="search" placeholder="Search tours, visas, services…" autocomplete="off" spellcheck="false" aria-controls="srchres">
          <button type="button" class="srch-x" data-close aria-label="Close search">Esc</button></div>
        <div class="srch-tabs" id="srchtabs"></div>
        <div class="srch-res" id="srchres" role="listbox"></div>
        <div class="srch-ft"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div>
    </div>`);
  const root = $('#srch'), inp = $('#srchq'), res = $('#srchres'), tabs = $('#srchtabs');
  let filter = 'All', items = [], cur = 0, lastFocus = null;

  const recent = () => { try { return JSON.parse(localStorage.getItem('mt-recent') || '[]'); } catch (e) { return []; } };
  const saveRecent = q => { q = q.trim(); if (!q) return; try { localStorage.setItem('mt-recent', JSON.stringify([q, ...recent().filter(x => x !== q)].slice(0, 4))); } catch (e) {} };

  function run() {
    const q = inp.value.trim(), ts = toks(q);
    if (!ts.length) {
      tabs.innerHTML = '';
      const rc = recent();
      res.innerHTML = `${rc.length ? `<div class="srch-h">Recent</div><div class="srch-chips">${rc.map(r => `<button type="button" data-q="${esc(r)}"><i class="fa-solid fa-clock-rotate-left"></i>${esc(r)}</button>`).join('')}</div>` : ''}
        <div class="srch-h">Popular searches</div><div class="srch-chips">${POP.map(r => `<button type="button" data-q="${esc(r)}"><i class="fa-solid fa-arrow-trend-up"></i>${esc(r)}</button>`).join('')}</div>
        <div class="srch-h">Browse</div><div class="srch-chips">${TYPES.map(t => `<button type="button" data-f="${t}"><i class="fa-solid ${{ Tours: 'fa-suitcase-rolling', Visas: 'fa-passport', Services: 'fa-concierge-bell', Pages: 'fa-file-lines' }[t]}"></i>All ${t.toLowerCase()}</button>`).join('')}</div>`;
      items = []; return;
    }
    const all = idx.map(it => ({ it, s: score(it, ts) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    const counts = { All: all.length }; TYPES.forEach(t => counts[t] = all.filter(x => x.it.type === t).length);
    tabs.innerHTML = ['All', ...TYPES].filter(t => t === 'All' || counts[t]).map(t => `<button type="button" data-f="${t}" class="${t === filter ? 'on' : ''}">${t}<b>${counts[t]}</b></button>`).join('');
    if (filter !== 'All' && !counts[filter]) filter = 'All';
    if (!all.length) {
      items = [];
      res.innerHTML = `<div class="srch-none"><i class="fa-regular fa-face-frown-open"></i><b>No results for “${esc(q)}”</b><p>Try a destination, a country or a service, like “Japan”, “visa” or “hotel”.</p>
        <div class="srch-chips">${POP.slice(0, 4).map(r => `<button type="button" data-q="${esc(r)}">${esc(r)}</button>`).join('')}</div>
        <a class="btn" href="contact.html"><i class="fa-solid fa-paper-plane"></i>&nbsp; Ask our team instead</a></div>`;
      return;
    }
    const rows = filter === 'All' ? all : all.filter(x => x.it.type === filter);
    const groups = TYPES.map(t => ({ t, list: rows.filter(x => x.it.type === t) })).filter(g => g.list.length).sort((a, b) => b.list[0].s - a.list[0].s);
    const lim = filter === 'All' ? 5 : 14; items = [];
    res.innerHTML = groups.map(g => {
      const shown = g.list.slice(0, lim), more = g.list.length - shown.length;
      return `<div class="srch-h">${g.t}</div>` + shown.map(({ it }) => {
        const i = items.push(it) - 1;
        return `<a class="srch-it" role="option" id="so${i}" data-i="${i}" href="${it.url}"><span class="srch-ic" style="background:${TCOL[it.type]}"><i class="fa-solid ${it.icon}"></i></span><span class="srch-tx"><b>${mark(it.title, ts)}</b><small>${esc(it.sub)}</small></span><i class="fa-solid fa-arrow-right srch-go"></i></a>`;
      }).join('') + (more > 0 ? `<button type="button" class="srch-more" data-f="${g.t}">Show ${more} more ${g.t.toLowerCase()} <i class="fa-solid fa-chevron-right"></i></button>` : '');
    }).join('');
    cur = 0; hi();
  }
  function hi() {
    $$('.srch-it', res).forEach((a, i) => a.classList.toggle('on', i === cur));
    const a = $$('.srch-it', res)[cur]; if (a) { a.scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', a.id); }
  }
  function open(q) {
    lastFocus = document.activeElement; root.hidden = false; document.documentElement.classList.add('srch-lock');
    requestAnimationFrame(() => root.classList.add('on'));
    if (typeof q === 'string') inp.value = q; filter = 'All'; run(); setTimeout(() => inp.focus(), 30);
  }
  function close() {
    root.classList.remove('on'); document.documentElement.classList.remove('srch-lock');
    setTimeout(() => { root.hidden = true; }, 220); lastFocus && lastFocus.focus && lastFocus.focus();
  }

  inp.addEventListener('input', () => { filter = 'All'; run(); });
  root.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) return close();
    const q = e.target.closest('[data-q]'); if (q) { inp.value = q.dataset.q; filter = 'All'; run(); inp.focus(); return; }
    const f = e.target.closest('[data-f]'); if (f) { filter = f.dataset.f; if (!inp.value.trim()) inp.value = ' '; inp.value = inp.value.trim(); run(); inp.focus(); return; }
    if (e.target.closest('.srch-it')) saveRecent(inp.value);
  });
  res.addEventListener('mousemove', e => { const a = e.target.closest('.srch-it'); if (a && +a.dataset.i !== cur) { cur = +a.dataset.i; hi(); } });
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (items.length) { cur = (cur + 1) % items.length; hi(); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (items.length) { cur = (cur - 1 + items.length) % items.length; hi(); } }
    else if (e.key === 'Enter') { const a = $$('.srch-it', res)[cur]; if (a) { saveRecent(inp.value); location.href = a.getAttribute('href'); } }
  });
  addEventListener('keydown', e => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName) || (document.activeElement || {}).isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); root.hidden ? open() : close(); }
    else if (e.key === '/' && !typing && root.hidden) { e.preventDefault(); open(); }
    else if (e.key === 'Escape' && !root.hidden) close();
  });

  /* header button */
  const hdr = $('header'), call = $('header .call');
  if (hdr) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'srch-btn'; b.setAttribute('aria-label', 'Search the site'); b.title = 'Search (Ctrl K or /)';
    b.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i>';
    hdr.insertBefore(b, call || $('#burger')); b.onclick = () => open();
  }
  /* add a search option to the speed dial */
  const dl = $('.dial-list');
  if (dl) { dl.insertAdjacentHTML('afterbegin', '<a href="#" id="dialSearch">Search <i class="fa-solid fa-magnifying-glass" style="background:#10301f"></i></a>'); $('#dialSearch').onclick = e => { e.preventDefault(); $('#dial').classList.remove('open'); open(); }; }
  /* deep link: any page?search=japan opens the box */
  const qp = new URLSearchParams(location.search).get('search'); if (qp) open(qp);
})();
