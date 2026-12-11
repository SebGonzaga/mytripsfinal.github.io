/* =====================================================================
   fx.js – shared inquiry-form kit (floating labels, chips, steppers,
   email + WhatsApp sending, boarding-pass confirmation).
   Load it BEFORE the page script. It only defines one global: FX.

   EDIT HERE:
   FX.cfg.wa  = WhatsApp number in international format, no + or spaces.
                (Set from 0999 995 4234 -> 639999954234. Change it if the
                 WhatsApp number is a different one.)
   ===================================================================== */
const FX = (() => {
  const cfg = {
    wa: '639999954234',
    fb: 'https://www.facebook.com/mytripstravelandtroursph',
    phone: '0999 995 4234',
    mail: 'info@mytripstravelandtours.com'
  };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const fam = i => /whatsapp|facebook/.test(i) ? 'fa-brands' : 'fa-solid';
  const pad = n => String(n).padStart(2, '0');
  const code = () => 'MT-' + Array.from({ length: 4 }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');

  /* ---------- RENDER ---------- */
  function field(f) {
    const id = 'fx-' + f.name, req = f.req ? ' data-req="1"' : '';
    const ic = f.icon ? `<i class="fa-solid ${f.icon} fx-ic"></i>` : '';
    const lbl = esc(f.label) + (f.req ? ' <em>*</em>' : '');
    const w = (f.half ? ' fx-half' : '') + (f.icon ? ' has-ic' : '');
    const base = `data-name="${f.name}" data-type="${f.type || 'text'}"${req}`;
    switch (f.type) {
      case 'select':
        return `<div class="fx-f fx-static${w}" ${base}>${ic}<select id="${id}" name="${f.name}"><option value="">${esc(f.placeholder || 'Choose one…')}</option>${f.options.map(o => `<option>${esc(o)}</option>`).join('')}</select><label for="${id}">${lbl}</label><span class="fx-err"></span></div>`;
      case 'textarea':
        return `<div class="fx-f fx-ta${w}" ${base}><textarea id="${id}" name="${f.name}" rows="${f.rows || 4}" maxlength="${f.max || 600}" placeholder=" "></textarea><label for="${id}">${lbl}</label><small class="fx-cnt">0 / ${f.max || 600}</small><span class="fx-err"></span></div>`;
      case 'chips': case 'multi': case 'seg': {
        const t = f.type === 'multi' ? 'checkbox' : 'radio';
        const opts = f.options.map(o => Array.isArray(o) ? o : [o, '']);
        return `<fieldset class="fx-grp${f.half ? ' fx-half' : ''}" ${base}><legend>${lbl}</legend><div class="${f.type === 'seg' ? 'fx-seg' : 'fx-chips'}">${opts.map(([v, i]) => `<label class="fx-chip"><input type="${t}" name="${f.name}" value="${esc(v)}"${f.value === v ? ' checked' : ''}><span>${i ? `<i class="${fam(i)} ${i}"></i>` : ''}${esc(v)}</span></label>`).join('')}</div><span class="fx-err"></span></fieldset>`;
      }
      case 'step': {
        const v = f.value ?? f.min ?? 0;
        return `<div class="fx-step${f.half ? ' fx-half' : ''}" ${base} data-min="${f.min ?? 0}" data-max="${f.max ?? 99}"><span class="fx-step-l">${ic}<b>${esc(f.label)}</b>${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</span><div class="fx-step-c"><button type="button" data-d="-1" aria-label="Fewer ${esc(f.label)}"><i class="fa-solid fa-minus"></i></button><output>${pad(v)}</output><button type="button" data-d="1" aria-label="More ${esc(f.label)}"><i class="fa-solid fa-plus"></i></button></div><input type="hidden" name="${f.name}" value="${v}"></div>`;
      }
      default: {
        const t = f.type || 'text', st = t === 'date' || t === 'time' ? ' fx-static' : '';
        const extra = t === 'date' ? ` min="${today()}"` : '';
        return `<div class="fx-f${st}${w}" ${base}${f.after ? ` data-after="${f.after}"` : ''}>${ic}<input id="${id}" name="${f.name}" type="${t}" placeholder=" " autocomplete="${f.ac || 'off'}"${extra}><label for="${id}">${lbl}</label><span class="fx-err"></span></div>`;
      }
    }
  }
  const render = fields => `<div class="fx-grid">${fields.map(field).join('')}</div>`;

  /* ---------- BIND (steppers, counters, error clearing, date ordering) ---------- */
  function bind(root) {
    root.querySelectorAll('.fx-step').forEach(s => {
      const out = s.querySelector('output'), hid = s.querySelector('input[type=hidden]');
      const min = +s.dataset.min, max = +s.dataset.max;
      s.querySelectorAll('button').forEach(b => b.onclick = () => {
        const n = Math.max(min, Math.min(max, +hid.value + +b.dataset.d));
        if (n === +hid.value) return;
        hid.value = n; out.textContent = pad(n);
        out.classList.remove('pop'); void out.offsetWidth; out.classList.add('pop');
        hid.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });
    root.querySelectorAll('.fx-ta').forEach(w => {
      const t = w.querySelector('textarea'), c = w.querySelector('.fx-cnt'), m = t.maxLength;
      t.addEventListener('input', () => c.textContent = `${t.value.length} / ${m}`);
    });
    const clear = e => { const w = e.target.closest('[data-name]'); if (w) w.classList.remove('err'); };
    root.addEventListener('input', clear); root.addEventListener('change', clear);
    root.querySelectorAll('[data-after] input').forEach(inp => {
      const src = root.querySelector(`[name="${inp.closest('[data-after]').dataset.after}"]`);
      if (src) src.addEventListener('change', () => { inp.min = src.value || today(); if (inp.value && inp.value < inp.min) inp.value = ''; });
    });
  }

  /* ---------- READ + VALIDATE ---------- */
  function read(root, fields) {
    return fields.map(f => {
      let v = '';
      if (f.type === 'multi') v = [...root.querySelectorAll(`[name="${f.name}"]:checked`)].map(x => x.value).join(', ');
      else if (f.type === 'chips' || f.type === 'seg') v = (root.querySelector(`[name="${f.name}"]:checked`) || {}).value || '';
      else { const el = root.querySelector(`[name="${f.name}"]`); v = el ? el.value.trim() : ''; }
      return { f, v };
    });
  }
  const rules = {
    email: v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || 'Enter a valid email',
    tel: v => v.replace(/\D/g, '').length >= 7 || 'Enter a valid number'
  };
  function validate(root, fields) {
    let first = null;
    read(root, fields).forEach(({ f, v }) => {
      const w = root.querySelector(`[data-name="${f.name}"]`); if (!w) return;
      let msg = true;
      if (f.req && !v) msg = f.type === 'chips' || f.type === 'seg' ? 'Choose one' : 'Required';
      else if (v && rules[f.type]) msg = rules[f.type](v);
      else if (v && f.after) { const src = root.querySelector(`[name="${f.after}"]`); if (src && src.value && v < src.value) msg = 'Must be after departure'; }
      w.classList.remove('err'); void w.offsetWidth;
      if (msg !== true) { w.classList.add('err'); w.querySelector('.fx-err').textContent = msg; first = first || w; }
    });
    if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); const i = first.querySelector('input,select,textarea'); i && setTimeout(() => i.focus({ preventScroll: true }), 350); }
    return !first;
  }

  /* ---------- MESSAGE + SENDING ---------- */
  const lines = (list, skip = []) => list.filter(({ f, v }) => v && !skip.includes(f.name)).map(({ f, v }) => `${f.label}: ${v}`);
  const mailto = (to, subject, body) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const waLink = text => `https://wa.me/${cfg.wa}?text=${encodeURIComponent(text)}`;

  /* send({ via:'mail'|'wa', to, subject, body }) – opens the visitor's app, returns the link used */
  function send({ via, to, subject, body }) {
    const url = via === 'wa' ? waLink(subject + '\n\n' + body) : mailto(to, subject, body);
    if (via === 'wa') window.open(url, '_blank', 'noopener'); else location.href = url;
    return url;
  }

  /* ---------- BOARDING-PASS CONFIRMATION ---------- */
  function ticket(host, o) {
    // o: { title, name, rows:[[k,v]], via, to, subject, body, onBack }
    const mailUrl = mailto(o.to, o.subject, o.body), wa = waLink(o.subject + '\n\n' + o.body);
    host.insertAdjacentHTML('beforeend', `
      <div class="fx-ticket" role="status">
        <div class="fx-tk-main">
          <span class="fx-tk-kicker"><i class="fa-solid fa-circle-check"></i> Inquiry ready to send</span>
          <h3>${o.name ? `Almost there, ${esc(o.name.split(' ')[0])}!` : 'Almost there!'}</h3>
          <p>Your ${o.via === 'wa' ? 'WhatsApp chat' : 'email app'} should have opened with everything filled in. <b>Press send there to finish</b>, nothing is sent from this page.</p>
          <dl class="fx-tk-rows">${o.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
          <div class="fx-tk-act">
            <button type="button" data-a="copy"><i class="fa-regular fa-copy"></i> Copy message</button>
            <a href="${mailUrl}"><i class="fa-regular fa-envelope"></i> Open email</a>
            <a href="${wa}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> WhatsApp</a>
            <button type="button" data-a="back" class="ghost"><i class="fa-solid fa-pen"></i> Edit details</button>
          </div>
        </div>
        <div class="fx-tk-stub"><i class="fa-solid fa-plane-departure"></i><small>Inquiry code</small><b>${o.code}</b><span class="fx-bar"></span><small>Quote this code when we reply</small></div>
      </div>`);
    const t = host.lastElementChild;
    t.querySelector('[data-a=copy]').onclick = e => {
      navigator.clipboard?.writeText(`${o.subject}\n\n${o.body}`);
      const b = e.currentTarget; b.innerHTML = '<i class="fa-solid fa-check"></i> Copied'; setTimeout(() => b.innerHTML = '<i class="fa-regular fa-copy"></i> Copy message', 1800);
    };
    t.querySelector('[data-a=back]').onclick = () => { t.remove(); o.onBack && o.onBack(); };
    requestAnimationFrame(() => t.classList.add('on'));
    t.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return t;
  }

  /* One-call wiring for a standard form:
     FX.form({ root, fields, buttons:'[data-via]', to, subject(), intro(list), nameField, rowsFrom, host }) */
  function form(o) {
    const root = o.root; bind(root);
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-via]'); if (!b) return;
      e.preventDefault();
      if (!validate(root, o.fields)) return;
      const list = read(root, o.fields), c = code();
      const get = n => (list.find(x => x.f.name === n) || {}).v || '';
      const body = [...(o.intro ? o.intro(list) : []), '', ...lines(list, o.skip || []), '', `Inquiry code: ${c}`].join('\n');
      const subject = `${o.subject(list)} [${c}]`, via = b.dataset.via, to = o.to(list);
      send({ via, to, subject, body });
      const form = o.host || root; form.classList.add('sent');
      ticket(form, {
        code: c, name: get(o.nameField || 'name'), via, to, subject, body,
        rows: [...(o.summary ? o.summary(list) : []), ...list.filter(x => x.v && (o.rows || []).includes(x.f.name)).map(x => [x.f.label, x.v])].slice(0, 6),
        onBack: () => form.classList.remove('sent')
      });
    });
    root.addEventListener('submit', e => { e.preventDefault(); const b = root.querySelector('[data-via]'); b && b.click(); });
  }

  return { cfg, esc, today, pad, render, field, bind, read, validate, lines, mailto, waLink, send, ticket, form, code };
})();
