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
  if (!home && file !== 'contact.html' && $('footer')) {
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
