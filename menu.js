/* Shared mega menus (Tour Services, Group Departures, Other Services).
   Needs tours-data.js and visa-data.js loaded first.
   Markup: <div class="mm" data-groups="key:Label,key:Label" data-links='[["Label","url"]]'></div> */
(() => {
  if (typeof TOURS === 'undefined') return;
  const items = g => g === 'visa' && typeof VISAS !== 'undefined'
    ? Object.values(VISAS).map(v => `<a href="visa.html?v=${v.slug}">${v.name}</a>`)
    : Object.values(TOURS).filter(t => t.region === g).map(t => `<a href="tour.html?t=${t.slug}">${t.place}</a>`);
  document.querySelectorAll('.mm[data-groups]').forEach(mm => {
    const groups = mm.dataset.groups.split(',').map(x => x.split(':'));
    const links = JSON.parse(mm.dataset.links || '[]');
    mm.innerHTML = `<div class="mm-l">${groups.map(([g, n], i) => `<button type="button" data-g="${g}" class="${i ? '' : 'on'}">${n}<i>+</i></button>`).join('')}${links.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}</div><div class="mm-r"></div>`;
    const r = mm.querySelector('.mm-r'), bs = [...mm.querySelectorAll('button')];
    const show = g => { bs.forEach(b => b.classList.toggle('on', b.dataset.g === g)); r.innerHTML = items(g).join(''); };
    bs.forEach(b => { b.onmouseenter = () => show(b.dataset.g); b.onclick = () => show(b.dataset.g); });
    show(groups[0][0]);
  });
})();
