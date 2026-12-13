/* =====================================================================
   explore.js – Explore globe: spin, search, distance, scenery, Tripi the bird
   Needs: geolib.js (d3-geo), world-data.js, tours-data.js, visa-data.js, explore-data.js
   ===================================================================== */
(() => {
  'use strict';
  const $ = (s, e = document) => e.querySelector(s);
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const G = GeoLib;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const DEG = 180 / Math.PI, EARTH = 6371;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const money = n => '$' + Number(n).toLocaleString();
  const WA = '639999954234'; /* WhatsApp number – same one as fx.js */

  /* ---------------------------------------------------------------
     DATA
     --------------------------------------------------------------- */
  const FEATS = G.feature(WORLD_TOPO, WORLD_TOPO.objects.countries).features;
  FEATS.forEach(f => { f._c = G.geoCentroid(f); });
  const TL = Object.values(TOURS);
  const DESTS = EX.dests.map(d => ({ ...d, lat: d.ll[0], lon: d.ll[1], slugs: [] }));
  const DBY = Object.fromEntries(DESTS.map(d => [d.id, d]));
  TL.forEach(t => (EX.countryToDest[t.country] || []).forEach(id => DBY[id] && DBY[id].slugs.push(t.slug)));
  const COUNTRY_DEST = {}; DESTS.forEach(d => d.countries.forEach(c => COUNTRY_DEST[c] = d));
  const gd = (a, b) => G.geoDistance([a.lon, a.lat], [b.lon, b.lat]);
  const kmOf = (a, b) => Math.round(gd(a, b) * EARTH);

  const MK = {}, MARKERS = [];
  TL.forEach(t => {
    const xy = EX.tourXY[t.slug]; if (!xy) return;
    const k = xy.join(',');
    const m = MK[k] || (MK[k] = { lat: xy[0], lon: xy[1], name: t.place, slugs: [], ph: Math.random() * 2 });
    if (!MK[k]._in) { MK[k]._in = 1; MARKERS.push(m); }
    m.slugs.push(t.slug);
  });
  MARKERS.forEach(m => {
    const c = [...new Set(m.slugs.flatMap(s => EX.countryToDest[TOURS[s].country] || []))].map(id => DBY[id]).filter(Boolean);
    m.dest = c.sort((a, b) => gd(a, m) - gd(b, m))[0] || null;
  });

  let flt = 'all';
  const passes = t => flt === 'all' || (flt === 'dom' && t.region === 'dom') || (flt === 'int' && t.region === 'int') || (flt === 'grp' && (t.region === 'gi' || t.region === 'gl'));
  const destTours = d => d.slugs.map(s => TOURS[s]).filter(t => t && passes(t));
  const destActive = d => destTours(d).length > 0;
  const mkActive = m => m.slugs.some(s => passes(TOURS[s]));
  const countryAt = (lon, lat) => FEATS.find(f => G.geoContains(f, [lon, lat])) || null;
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const REGION = { dom: 'Domestic', int: 'International', gi: 'Group · Intl', gl: 'Group · Local' };
  const PAL = [['#2a7fa8', '#4cc9a0'], ['#c9822b', '#f5cf8a'], ['#3a7d44', '#a8d672'], ['#6a4c93', '#c9a4e8'], ['#c0504d', '#f4a582'], ['#10301f', '#2a8a8c']];

  /* origin (office until the visitor shares a location) */
  let origin = { ...EX.origin, real: false };

  /* ---------------------------------------------------------------
     TARGETS (what the visitor picked)
     --------------------------------------------------------------- */
  const destTarget = d => ({ name: d.name, lat: d.lat, lon: d.lon, dest: d, prio: [], kind: 'Destination', feats: d.countries.map(c => FEATS.find(f => f.properties.name === c)).filter(Boolean) });
  const markerTarget = m => ({ name: m.name, lat: m.lat, lon: m.lon, dest: m.dest, prio: m.slugs, kind: 'Tour spot', feats: m.dest ? destTarget(m.dest).feats : [] });
  function pointTarget(name, lat, lon, kind) {
    const c = countryAt(lon, lat), d = c ? COUNTRY_DEST[c.properties.name] || null : null;
    return { name, lat, lon, dest: d, prio: [], kind, country: c ? c.properties.name : null, feats: d ? destTarget(d).feats : (c ? [c] : []) };
  }
  function countryTarget(f) {
    const n = f.properties.name, d = COUNTRY_DEST[n];
    if (d) return destTarget(d);
    return { name: n, lat: f._c[1], lon: f._c[0], dest: null, prio: [], kind: 'Country', country: n, feats: [f] };
  }

  /* ---------------------------------------------------------------
     SCENERY ART (always works, even without photos)
     --------------------------------------------------------------- */
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  function wave(r, base, amp, step = 10) { const f1 = 0.01 + r() * .02, f2 = 0.03 + r() * .03, p1 = r() * 6, p2 = r() * 6; let d = `M0 240L0 ${base}`; for (let x = 0; x <= 400; x += step) d += `L${x} ${(base + Math.sin(x * f1 + p1) * amp + Math.sin(x * f2 + p2) * amp * .4).toFixed(1)}`; return d + 'L400 240Z'; }
  function peaks(r, base, amp, n) { let d = `M0 240L0 ${base}`; for (let i = 1; i <= n; i++) d += `L${(i * 400 / n - 200 / n + (r() - .5) * 200 / n).toFixed(1)} ${(base - amp * (.4 + r() * .6)).toFixed(1)}L${(i * 400 / n).toFixed(1)} ${base - r() * 8}`; return d + 'L400 240Z'; }
  function palm(x, y, s, col) { return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0q7-22 0-46" stroke="${col}" stroke-width="3.2" fill="none" stroke-linecap="round"/>${[-70, -35, 0, 35, 70, 110, -110].map(a => `<path d="M0-46q-16-10-30 2q14-6 30-2z" fill="${col}" transform="rotate(${a} 0 -46)"/>`).join('')}</g>`; }
  function sceneSVG(name, lat) {
    const r = rng(hash(name)), al = Math.abs(lat);
    const kind = al > 50 ? 'cold' : (al < 36 && r() < .22) ? 'desert' : al < 24 ? 'tropic' : 'temperate';
    const id = 's' + (hash(name) % 99999);
    let defs = '', body = '';
    if (kind === 'tropic') {
      const sunset = r() < .6, top = sunset ? '#ff8f6b' : '#3fb5f0', bot = sunset ? '#ffe1a8' : '#dff6ff', sx = 80 + r() * 240;
      defs = `<linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#27c4c4"/><stop offset="1" stop-color="#0b6b85"/></linearGradient><radialGradient id="${id}g"><stop offset="0" stop-color="#fff6c9"/><stop offset="1" stop-color="#fff6c900"/></radialGradient>`;
      body = `<rect width="400" height="240" fill="url(#${id}k)" class="sky"/><circle cx="${sx}" cy="120" r="70" fill="url(#${id}g)" class="sunc"/><circle cx="${sx}" cy="120" r="24" fill="#fff3b0" class="sunc"/>
        <g class="cld" opacity=".8"><ellipse cx="60" cy="50" rx="40" ry="9" fill="#fff"/><ellipse cx="90" cy="44" rx="26" ry="8" fill="#fff"/></g>
        <path d="${peaks(r, 150, 38, 5)}" fill="${sunset ? '#7d4a6b' : '#3c8f8a'}" opacity=".6"/><rect y="150" width="400" height="90" fill="url(#${id}s)"/>
        ${[0, 1, 2, 3].map(i => `<path d="M0 ${168 + i * 16}q50-6 100 0t100 0t100 0t100 0" stroke="#fff" stroke-opacity=".28" stroke-width="2" fill="none"/>`).join('')}
        <path d="${wave(r, 196, 6)}" fill="#f4dba0"/>${palm(60 + r() * 40, 206, 1.15, '#0f4a38')}${palm(330 - r() * 30, 212, .9, '#0f4a38')}${palm(300, 214, 1.3, '#0b3d2e')}`;
    } else if (kind === 'cold') {
      defs = `<linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071a3a"/><stop offset="1" stop-color="#2d5f8a"/></linearGradient><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dffb2" stop-opacity=".85"/><stop offset="1" stop-color="#58c7ff" stop-opacity="0"/></linearGradient>`;
      body = `<rect width="400" height="240" fill="url(#${id}k)" class="sky"/>${Array.from({ length: 36 }, () => `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 120).toFixed(0)}" r="${(r() * 1.2 + .3).toFixed(1)}" fill="#fff" opacity="${(.4 + r() * .6).toFixed(2)}"/>`).join('')}
        <g class="aur"><path d="M-20 110C60 40 120 120 200 60S340 20 420 70L420 140C340 100 260 160 190 110S60 170 -20 130Z" fill="url(#${id}a)"/></g>
        <path d="${peaks(r, 170, 90, 4)}" fill="#33527a"/><path d="${peaks(r, 190, 70, 5)}" fill="#dfeaf5"/><path d="${wave(r, 204, 5)}" fill="#f3f8fc"/>
        ${[0, 1, 2].map(() => { const x = 40 + r() * 320; return `<path d="M${x} 214l8-26l8 26z" fill="#173b4d"/><path d="M${x + 3} 200l5-16l5 16z" fill="#1f5166"/>`; }).join('')}`;
    } else if (kind === 'desert') {
      defs = `<linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb26b"/><stop offset="1" stop-color="#ffeccc"/></linearGradient>`;
      body = `<rect width="400" height="240" fill="url(#${id}k)" class="sky"/><circle cx="${120 + r() * 200}" cy="96" r="30" fill="#fff1c9" class="sunc"/>
        <path d="${wave(r, 150, 12)}" fill="#f0b46a"/><path d="${wave(r, 176, 14)}" fill="#d98e46"/><path d="${wave(r, 206, 12)}" fill="#a95f2b"/>
        ${[0, 1].map(() => { const x = 40 + r() * 300; return `<path d="M${x} 168l14-34l14 34z" fill="#c78542"/><path d="M${x + 16} 150l10-24l10 24z" fill="#b7742f"/>`; }).join('')}`;
    } else {
      const day = r() < .65, top = day ? '#4ea8f2' : '#25356d', bot = day ? '#e8f7ff' : '#f6b3a0';
      defs = `<linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bot}"/></linearGradient>`;
      const sky = Array.from({ length: 9 }, () => { const x = 20 + r() * 360, h = 18 + r() * 44, w = 12 + r() * 14; return `<rect x="${x.toFixed(0)}" y="${(200 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#1d4d4a" opacity=".9"/>`; }).join('');
      body = `<rect width="400" height="240" fill="url(#${id}k)" class="sky"/><circle cx="${60 + r() * 280}" cy="${70 + r() * 20}" r="22" fill="${day ? '#fff4b8' : '#fff7e0'}" class="sunc"/>
        <g class="cld" opacity=".85"><ellipse cx="50" cy="48" rx="42" ry="10" fill="#fff"/><ellipse cx="86" cy="42" rx="28" ry="9" fill="#fff"/></g>
        <path d="${peaks(r, 160, 60, 4)}" fill="#8fc9b4" opacity=".85"/><path d="${wave(r, 176, 12)}" fill="#5fae8a"/>${sky}<path d="${wave(r, 206, 10)}" fill="#2f7a58"/>`;
    }
    return `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;
  }

  /* ---------------------------------------------------------------
     GLOBE ENGINE
     --------------------------------------------------------------- */
  const stage = $('#stage'), cv = $('#globe'), ctx = cv.getContext('2d');
  const proj = G.geoOrthographic().clipAngle(90).precision(.7);
  const gpath = G.geoPath(proj, ctx);
  const SPHERE = { type: 'Sphere' }, GRAT = G.geoGraticule10();
  const view = { lon: -35, lat: 18, k: .92 };
  let W = 0, H = 0, DPR = 1, BASE = 260, CX = 0, CY = 0, tk = view.k;
  let target = null, hoverF = null, hoverM = null, selT = 0, arc = null, flyS = null;
  let spin = !reduce, lastTouch = performance.now(), drag = null;
  const vel = { x: 0, y: 0 }, ptrs = new Map(); let pinch = null;
  const stars = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + .2, p: Math.random() * 6 }));
  const touch = () => { lastTouch = performance.now(); };

  function resize() {
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height; DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const compact = W < 700; CX = W / 2 - (compact ? 0 : 22); CY = H * (compact ? .58 : .55);
    BASE = Math.max(150, Math.min((W - 130) / 2, (H - 170) / 2));
    if (typeof bird !== 'undefined') bird.reflow();
  }
  function applyProj() { proj.rotate([-view.lon, -view.lat, 0]).scale(BASE * view.k).translate([CX, CY]); }
  const visible = (lon, lat) => G.geoDistance([lon, lat], [view.lon, view.lat]) < Math.PI / 2 - .03;

  function cancelFly() { flyS = null; }
  function flyTo(lon, lat, k, dur = 1800, cb) {
    cancelFly();
    const a = [view.lon, view.lat], b = [lon, lat], d = G.geoDistance(a, b);
    const total = reduce ? 1 : clamp(dur * (.55 + d * .5), 900, 2800);
    flyS = { t0: performance.now(), dur: total, itp: G.geoInterpolate(a, b), k0: view.k, k1: k, dip: clamp(d * .45, 0, .8) * Math.min(view.k, k), cb }; tk = k;
  }
  function frame(t) { /* decide camera for a target and fly there */
    const o = origin, d = gd(o, t);
    let c, k;
    if (d > 1.9) { c = [t.lon, t.lat]; k = 1.15; }
    else { c = G.geoInterpolate([o.lon, o.lat], [t.lon, t.lat])(d < .15 ? .9 : .5); k = clamp(1.25 / (d + .35), 1, 4.6); }
    flyTo(c[0], c[1], k, 1800, null);
    return d;
  }

  function featAt(x, y) {
    if ((x - CX) ** 2 + (y - CY) ** 2 > (proj.scale()) ** 2) return null;
    const ll = proj.invert([x, y]); if (!ll || isNaN(ll[0])) return null;
    return FEATS.find(f => G.geoContains(f, ll)) || null;
  }
  function markerAt(x, y) {
    let best = null, bd = 15;
    for (const m of MARKERS) {
      if (!mkActive(m) || !visible(m.lon, m.lat)) continue;
      const p = proj([m.lon, m.lat]); if (!p) continue;
      const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; best = m; }
    }
    return best;
  }

  /* ---------- draw ---------- */
  const LAND = '#2f7a58', LAND_H = '#3f9a72', SELC = '#ffc24b';
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) { ctx.globalAlpha = .35 + .5 * Math.abs(Math.sin(now * .0008 + s.p)); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(((s.x * W - view.lon * .6) % W + W) % W, s.y * H, s.r, 0, 6.283); ctx.fill(); }
    ctx.globalAlpha = 1;
    applyProj();
    const r = proj.scale();
    let g = ctx.createRadialGradient(CX, CY, r * .95, CX, CY, r * 1.3);
    g.addColorStop(0, 'rgba(120,235,185,.42)'); g.addColorStop(1, 'rgba(120,235,185,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, r * 1.3, 0, 6.283); ctx.fill();
    g = ctx.createRadialGradient(CX - r * .35, CY - r * .4, r * .1, CX, CY, r);
    g.addColorStop(0, '#2088a0'); g.addColorStop(.55, '#0f5570'); g.addColorStop(1, '#082c46');
    ctx.beginPath(); gpath(SPHERE); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); gpath(GRAT); ctx.strokeStyle = 'rgba(255,255,255,.075)'; ctx.lineWidth = .6; ctx.stroke();

    const selF = target ? target.feats : [];
    const pulse = .86 + .1 * Math.sin(now * .003);
    ctx.lineWidth = .7; ctx.strokeStyle = 'rgba(5,34,26,.7)';
    for (const f of FEATS) {
      const d = COUNTRY_DEST[f.properties.name], isSel = selF.includes(f), hot = d && destActive(d), hov = hoverF === f;
      let fill = hov ? LAND_H : LAND, a = 1;
      if (hot) { fill = hov ? '#aef27d' : '#8ddc5c'; a = pulse; }
      if (isSel) { fill = SELC; a = 1; }
      ctx.globalAlpha = a; ctx.fillStyle = fill; ctx.beginPath(); gpath(f); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    }
    g = ctx.createRadialGradient(CX - r * .42, CY - r * .46, r * .08, CX, CY, r * 1.02);
    g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,12,24,.6)');
    ctx.beginPath(); gpath(SPHERE); ctx.fillStyle = g; ctx.fill();
    ctx.beginPath(); gpath(SPHERE); ctx.strokeStyle = 'rgba(170,255,215,.4)'; ctx.lineWidth = 1.6; ctx.stroke();

    /* virtual destinations (no outline on the map): soft glowing disc */
    for (const d of DESTS) {
      if (!d.virtual || !destActive(d) || !visible(d.lon, d.lat)) continue;
      const p = proj([d.lon, d.lat]), rr = (10 + 3 * Math.sin(now * .003)) * Math.sqrt(view.k);
      g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr * 1.6); g.addColorStop(0, 'rgba(141,220,92,.85)'); g.addColorStop(1, 'rgba(141,220,92,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], rr * 1.6, 0, 6.283); ctx.fill();
    }

    /* arc */
    let kmChip = null;
    if (arc) {
      const p = clamp((now - arc.t0) / arc.dur, 0, 1), e = ease(p), N = 90, pts = [];
      for (let i = 0; i <= Math.round(N * e); i++) pts.push(arc.itp(i / N));
      if (pts.length > 1) {
        const ls = { type: 'LineString', coordinates: pts };
        ctx.save(); ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(255,190,60,.9)'; ctx.shadowBlur = 14; ctx.strokeStyle = 'rgba(255,196,70,.95)'; ctx.lineWidth = 3; ctx.beginPath(); gpath(ls); ctx.stroke();
        ctx.shadowBlur = 0; ctx.setLineDash([2, 9]); ctx.lineDashOffset = -now * .03; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); gpath(ls); ctx.stroke(); ctx.restore();
        const head = pts[pts.length - 1];
        if (p < 1 && visible(head[0], head[1])) { const hp = proj(head); g = ctx.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], 14); g.addColorStop(0, '#fff'); g.addColorStop(.4, 'rgba(255,214,102,.9)'); g.addColorStop(1, 'rgba(255,214,102,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hp[0], hp[1], 14, 0, 6.283); ctx.fill(); }
      }
      if (p >= 1) { const m = arc.itp(.5); if (visible(m[0], m[1])) { const mp = proj(m); kmChip = mp; } }
    }
    placeKm(kmChip);

    /* markers */
    const showAll = view.k > 2.1;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    for (const m of MARKERS) {
      if (!mkActive(m) || !visible(m.lon, m.lat)) continue;
      const p = proj([m.lon, m.lat]); if (!p) continue;
      const isSel = target && target.prio.length && target.prio === m.slugs || (target && target.lat === m.lat && target.lon === m.lon);
      const s = clamp(Math.sqrt(view.k), .9, 1.7), rr = (isSel ? 5.2 : 3.6) * s, ph = ((now * .0008 + m.ph) % 1.6) / 1.6;
      g = ctx.createRadialGradient(p[0], p[1], 0, p[0], p[1], rr * 4); g.addColorStop(0, 'rgba(255,209,102,.8)'); g.addColorStop(1, 'rgba(255,209,102,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p[0], p[1], rr * 4, 0, 6.283); ctx.fill();
      ctx.strokeStyle = `rgba(255,214,110,${(1 - ph) * .9})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(p[0], p[1], rr + ph * 16 * s, 0, 6.283); ctx.stroke();
      ctx.fillStyle = hoverM === m ? '#fff' : '#ffd166'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, 6.283); ctx.fill(); ctx.stroke();
      const same = target && target.lat === m.lat && target.lon === m.lon;
      if (!same && (showAll || (target && target.dest && m.dest === target.dest && view.k > 1.3) || hoverM === m)) label(m.name, p[0] + rr + 6, p[1]);
    }
    /* origin */
    if (visible(origin.lon, origin.lat)) {
      const p = proj([origin.lon, origin.lat]), ph = ((now * .0009) % 1.4) / 1.4, s = clamp(Math.sqrt(view.k), .9, 1.5);
      ctx.strokeStyle = `rgba(88,183,255,${1 - ph})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 5 + ph * 20 * s, 0, 6.283); ctx.stroke();
      ctx.fillStyle = '#58b7ff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 5.5 * s, 0, 6.283); ctx.fill(); ctx.stroke();
      label(origin.real ? 'You' : 'Our office', p[0] + 10, p[1] - 12, '#9fd8ff');
    }
    /* pin on target */
    if (target && visible(target.lon, target.lat)) {
      const p = proj([target.lon, target.lat]), t = clamp((now - selT) / 650, 0, 1), drop = (1 - t) ** 2 * 70, bounce = t < 1 ? 0 : Math.abs(Math.sin((now - selT - 650) * .004)) * 3 * Math.exp(-(now - selT - 650) * .002);
      const x = p[0], y = p[1] - drop - bounce;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 8; ctx.fillStyle = '#ff7a3d'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x - 4, y - 8, x - 11, y - 14, x - 11, y - 22); ctx.arc(x, y - 22, 11, Math.PI, 0); ctx.bezierCurveTo(x + 11, y - 14, x + 4, y - 8, x, y); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y - 22, 4.2, 0, 6.283); ctx.fill();
      label(target.name, x + 16, y - 24, '#fff', 15);
    }
  }
  function label(txt, x, y, col = '#fff', size = 12.5) {
    ctx.font = `600 ${size}px Rubik, sans-serif`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(5,24,19,.85)'; ctx.lineJoin = 'round'; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y);
  }
  const kmEl = $('#exKm');
  function placeKm(p) { if (!p || !arc) { kmEl.hidden = true; return; } if (kmEl.hidden) { kmEl.hidden = false; kmEl.innerHTML = '<i class="fa-solid fa-route"></i>' + arc.km.toLocaleString() + ' km'; } kmEl.style.transform = `translate(${p[0] - kmEl.offsetWidth / 2}px,${p[1] - 44}px)`; }

  /* ---------- loop ---------- */
  let lastT = performance.now(), running = true;
  function tick(now) {
    requestAnimationFrame(tick);
    if (!running || document.hidden) { lastT = now; return; }
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    if (flyS) {
      const p = clamp((now - flyS.t0) / flyS.dur, 0, 1), e = ease(p), c = flyS.itp(e);
      view.lon = c[0]; view.lat = c[1]; view.k = lerp(flyS.k0, flyS.k1, e) - flyS.dip * Math.sin(Math.PI * e);
      if (p >= 1) { const cb = flyS.cb; flyS = null; view.k = tk; cb && cb(); }
    } else if (!drag) {
      if (Math.abs(vel.x) > .02 || Math.abs(vel.y) > .02) { view.lon += vel.x; view.lat = clamp(view.lat + vel.y, -85, 85); vel.x *= .94; vel.y *= .94; }
      else if (spin && !target && now - lastTouch > 4500) view.lon += 4 * dt;
      view.k += (tk - view.k) * .18;
    }
    draw(now);
  }

  /* ---------- pointer / wheel / keys ---------- */
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY }); touch(); cancelFly(); tk = view.k;
    if (ptrs.size === 1) { drag = { sx: e.offsetX, sy: e.offsetY, x: e.offsetX, y: e.offsetY, moved: 0 }; vel.x = vel.y = 0; cv.classList.add('drag'); bird.userBusy(); }
    else if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: view.k }; drag = null; }
  });
  cv.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (p) { p.x = e.offsetX; p.y = e.offsetY; }
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()]; view.k = tk = clamp(pinch.k * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, .8, 8); touch(); return; }
    if (drag) {
      const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y; drag.x = e.offsetX; drag.y = e.offsetY; drag.moved += Math.abs(dx) + Math.abs(dy);
      const s = proj.scale(); const dl = -dx / s * DEG, da = dy / s * DEG;
      view.lon += dl; view.lat = clamp(view.lat + da, -85, 85); vel.x = dl * .9; vel.y = da * .9; touch(); hideTip();
    } else hover(e.offsetX, e.offsetY, e.clientX, e.clientY);
  });
  const endPtr = e => {
    const had = ptrs.delete(e.pointerId); if (!had) return;
    if (ptrs.size < 2) pinch = null;
    if (drag && ptrs.size === 0) { const moved = drag.moved; cv.classList.remove('drag'); if (moved < 6 && e.type === 'pointerup') clickAt(e.offsetX, e.offsetY); drag = null; }
  };
  cv.addEventListener('pointerup', endPtr); cv.addEventListener('pointercancel', endPtr);
  cv.addEventListener('pointerleave', () => { hoverF = null; hoverM = null; hideTip(); });
  cv.addEventListener('wheel', e => { e.preventDefault(); touch(); cancelFly(); tk = clamp(tk * Math.exp(-e.deltaY * .0016), .8, 8); }, { passive: false });
  cv.addEventListener('keydown', e => {
    const k = e.key; if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', '+', '=', '-', '_'].includes(k)) return; e.preventDefault(); touch(); cancelFly();
    if (k === 'ArrowLeft') view.lon -= 8 / view.k; if (k === 'ArrowRight') view.lon += 8 / view.k;
    if (k === 'ArrowUp') view.lat = clamp(view.lat + 8 / view.k, -85, 85); if (k === 'ArrowDown') view.lat = clamp(view.lat - 8 / view.k, -85, 85);
    if (k === '+' || k === '=') tk = clamp(tk * 1.25, .8, 8); if (k === '-' || k === '_') tk = clamp(tk / 1.25, .8, 8);
  });
  let hoverBusy = 0;
  function hover(x, y, cx, cy) {
    const n = performance.now(); if (n - hoverBusy < 45) return; hoverBusy = n;
    applyProj();
    const m = markerAt(x, y), f = m ? null : featAt(x, y);
    hoverM = m; hoverF = f; cv.classList.toggle('hit', !!(m || f));
    const tip = $('#exTip');
    if (m || f) {
      let t1, t2;
      if (m) { t1 = m.name; t2 = plural(m.slugs.filter(s => passes(TOURS[s])).length, 'package'); }
      else { const n = f.properties.name, d = COUNTRY_DEST[n]; t1 = d ? d.name : n; t2 = d && destActive(d) ? plural(destTours(d).length, 'package') : 'No package yet · tap to see distance'; }
      tip.innerHTML = `${esc(t1)}<small>${esc(t2)}</small>`; tip.hidden = false;
      const r = stage.getBoundingClientRect(); tip.style.left = (cx - r.left) + 'px'; tip.style.top = (cy - r.top) + 'px';
    } else hideTip();
  }
  const hideTip = () => { $('#exTip').hidden = true; };
  function clickAt(x, y) {
    applyProj(); const m = markerAt(x, y);
    if (m) return select(markerTarget(m), { by: 'click' });
    const f = featAt(x, y); if (f) select(countryTarget(f), { by: 'click' });
  }

  /* ---------------------------------------------------------------
     SELECT A PLACE
     --------------------------------------------------------------- */
  let birdSeq = 0;
  function select(t, opts = {}) {
    target = t; selT = performance.now() + 500; touch(); hideSug();
    $('#exq').value = t.name; $('#exClear').hidden = false;
    const d = frame(t), km = kmOf(origin, t);
    arc = { itp: G.geoInterpolate([origin.lon, origin.lat], [t.lon, t.lat]), t0: performance.now() + (reduce ? 0 : 750), dur: reduce ? 1 : 1700, km };
    renderDetail(t, km);
    $('#exMore').hidden = false;
    const my = ++birdSeq;
    bird.react(t, km, my, () => my === birdSeq);
    if (opts.by === 'click' && innerWidth <= 1000) { /* keep the globe in view; the pill scrolls to the panel */ }
  }
  function clearTarget() {
    target = null; arc = null; selT = 0; birdSeq++; kmEl.hidden = true; $('#exq').value = ''; $('#exClear').hidden = true; $('#exMore').hidden = true;
    renderOverview(); bird.home();
    flyTo(view.lon, view.lat, 1.15, 900);
  }

  /* ---------------------------------------------------------------
     PANEL
     --------------------------------------------------------------- */
  const panel = $('#panel');
  let sceneTimer = null;
  function destCard(d, i) {
    const t0 = TOURS[d.slugs[0]], n = destTours(d).length, c = PAL[i % PAL.length], img = t0 && t0.images[0];
    return `<button type="button" class="dc ${n ? '' : 'off'}" data-d="${d.id}" style="--c1:${c[0]};--c2:${c[1]}">${img ? `<img loading="lazy" src="${esc(img)}" alt="" onerror="this.remove()">` : ''}<span><b>${esc(d.name)}</b><small>${plural(n, 'package')}</small></span></button>`;
  }
  function filterBar() {
    return `<div class="px-filter" role="group" aria-label="Tour type">${[['all', 'All'], ['dom', 'Domestic'], ['int', 'International'], ['grp', 'Group']].map(([k, l]) => `<button type="button" data-f="${k}" class="${flt === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  }
  function renderOverview() {
    clearInterval(sceneTimer);
    const act = DESTS.filter(destActive).sort((a, b) => destTours(b).length - destTours(a).length);
    panel.innerHTML = `<div class="px-pad"><span class="px-kick"><i class="fa-solid fa-earth-asia"></i> Explore</span><h2>Where to next?</h2>
      <p>Spin the globe, tap a glowing country, or search a place. I’ll show you how far it is and the packages we have there.</p>
      ${filterBar()}<div class="px-h"><span>${plural(act.length, 'destination')}</span><span>${plural(TL.filter(passes).length, 'package')}</span></div>
      <div class="px-grid">${DESTS.map((d, i) => ({ d, i })).sort((a, b) => destTours(b.d).length - destTours(a.d).length).map(({ d, i }) => destCard(d, i)).join('')}</div>
      <a class="px-card cta" href="services.html?s=customized-tour-booking"><i class="fa-solid fa-wand-magic-sparkles"></i><div><b>Dreaming of somewhere else?</b><small>We can build a custom trip for you.</small></div></a></div>`;
    panel.scrollTop = 0;
  }
  function flightText(km) {
    if (km < 250) return 'Short trip';
    const h = Math.round((km / 820 + .7) * 4) / 4, hh = Math.floor(h), mm = Math.round((h - hh) * 60);
    return '≈ ' + (hh ? hh + 'h' : '') + (mm ? (hh ? ' ' : '') + mm + 'm' : '') + (km > 9000 ? '+' : '');
  }
  function visaFor(d) {
    if (typeof VISAS === 'undefined' || !d) return null;
    const vs = Object.values(VISAS);
    if (d.id === 'europe' || d.id === 'spain-portugal') return vs.find(v => /schengen/i.test(v.name));
    return vs.find(v => new RegExp('^' + rx(d.name.split(' ')[0]), 'i').test(v.name)) || null;
  }
  function renderDetail(t, km) {
    clearInterval(sceneTimer);
    let list = [], near = false;
    if (t.dest) { list = destTours(t.dest); }
    if (!list.length && !(t.dest && t.dest.slugs.length && flt !== 'all')) {
      near = true;
      list = TL.filter(passes).filter(x => EX.tourXY[x.slug]).map(x => ({ x, d: kmOf({ lat: t.lat, lon: t.lon }, { lat: EX.tourXY[x.slug][0], lon: EX.tourXY[x.slug][1] }) })).sort((a, b) => a.d - b.d).slice(0, 4).map(o => (o.x._km = o.d, o.x));
    }
    if (!near) list = [...list].sort((a, b) => (t.prio.includes(b.slug) ? 1 : 0) - (t.prio.includes(a.slug) ? 1 : 0));
    const imgs = []; (t.prio.length ? [...t.prio.map(s => TOURS[s]), ...list] : list).forEach(x => x && x.images.slice(0, 2).forEach(u => u && imgs.push(u)));
    const uniq = [...new Set(imgs)].slice(0, 6), art = !uniq.length || near;
    const visa = visaFor(t.dest), seeAll = t.dest && t.dest.slugs.length && !destActive(t.dest);
    const wa = `https://wa.me/${WA}?text=${encodeURIComponent('Hello MyTrips! I am interested in a trip to ' + t.name + '.')}`;
    panel.innerHTML = `<div class="scene" id="scene">${sceneSVG(t.name, t.lat)}${near ? '' : uniq.map((u, i) => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}
        ${near ? `<span class="scene-tag"><i class="fa-solid fa-palette"></i> Illustrated preview</span>` : ''}
        <div class="scene-t"><small>${esc(t.kind)}${t.country && t.country !== t.name ? ' · ' + esc(t.country) : ''}</small><h2>${esc(t.name)}</h2></div><div class="scene-dots" id="sdots"></div></div>
      <div class="px-pad"><button type="button" class="px-back" id="pxBack"><i class="fa-solid fa-arrow-left"></i> All destinations</button>
      <div class="px-stats"><div class="st"><i class="fa-solid fa-route"></i><b>${km.toLocaleString()} km</b><small>From ${origin.real ? 'you' : 'office'}</small></div>
        <div class="st"><i class="fa-solid ${km < 250 ? 'fa-car-side' : 'fa-plane-up'}"></i><b>${flightText(km)}</b><small>${km < 250 ? 'By road or sea' : km > 9000 ? 'Est. flight + stops' : 'Est. flight'}</small></div>
        <div class="st"><i class="fa-solid fa-suitcase-rolling"></i><b>${near ? '0' : list.length}</b><small>Packages</small></div></div>
      <div class="px-h" style="margin-top:22px"><span>${near ? 'Closest MyTrips packages' : 'Packages in ' + esc(t.dest ? t.dest.name : t.name)}</span></div>
      ${filterBar()}
      ${seeAll ? `<div class="px-empty">No ${{ dom: 'domestic', int: 'international', grp: 'group' }[flt]} packages here.<br><button type="button" data-f="all">Show all types</button></div>` : ''}
      ${near && !t.dest ? `<div class="px-empty">We don’t have a ready-made package for <b>${esc(t.name)}</b> yet. These are the closest ones, or we can <b>plan it for you</b>.</div>` : ''}
      ${list.map((x, i) => { const c = PAL[(i + 2) % PAL.length]; return `<a class="tc ${t.prio.includes(x.slug) ? 'pr' : ''}" href="tour.html?t=${x.slug}"><div class="th" style="--c1:${c[0]};--c2:${c[1]}">${x.images[0] ? `<img loading="lazy" src="${esc(x.images[0])}" alt="" onerror="this.remove()">` : ''}</div><div class="tb"><b>${esc(x.name)}</b><small>${x.nights} nights${near && x._km != null ? ' · ' + x._km.toLocaleString() + ' km from ' + esc(t.name) : ''}</small><em>from ${money(x.price)}</em></div><span class="tg">${REGION[x.region] || ''}</span></a>`; }).join('')}
      ${visa ? `<a class="px-card" href="visa.html?v=${visa.slug}"><i class="fa-solid fa-passport"></i><div><b>${esc(visa.name)} help</b><small>${esc(visa.time)} processing · from ${money(visa.price)}</small></div></a>` : ''}
      <a class="px-card cta" href="${wa}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i><div><b>Ask about ${esc(t.name)}</b><small>Chat with our team on WhatsApp</small></div></a>
      <a class="px-card" href="services.html?s=customized-tour-booking"><i class="fa-solid fa-wand-magic-sparkles" style="background:linear-gradient(135deg,#c9822b,#f5cf8a)"></i><div><b>Build a custom trip</b><small>Your dates, your pace, your budget.</small></div></a></div>`;
    panel.scrollTop = 0;
    if (!near) setupScene(uniq.length);
  }
  function setupScene(n) {
    const imgs = $$('#scene img'); if (!imgs.length) return;
    const ok = []; let cur = -1;
    const show = () => { if (!ok.length) return; cur = (cur + 1) % ok.length; imgs.forEach(i => i.classList.remove('on')); ok[cur].classList.add('on'); $$('#sdots i').forEach((d, i) => d.classList.toggle('on', i === cur)); };
    const dots = $('#sdots');
    imgs.forEach(im => { const fin = () => { if (!ok.includes(im) && im.naturalWidth) { ok.push(im); dots.innerHTML = ok.map(() => '<i></i>').join(''); if (ok.length === 1) show(); } }; im.addEventListener('load', fin); im.addEventListener('error', () => im.remove()); if (im.complete) fin(); });
    sceneTimer = setInterval(show, 4800);
  }
  panel.addEventListener('click', e => {
    const dc = e.target.closest('.dc'); if (dc) { select(destTarget(DBY[dc.dataset.d]), { by: 'panel' }); return; }
    const f = e.target.closest('[data-f]'); if (f) { flt = f.dataset.f; target ? renderDetail(target, arc ? arc.km : kmOf(origin, target)) : renderOverview(); return; }
    if (e.target.closest('#pxBack')) clearTarget();
  });

  /* ---------------------------------------------------------------
     SEARCH
     --------------------------------------------------------------- */
  const SI = [], seen = new Set();
  const addSI = o => { const k = o.label.toLowerCase(); if (seen.has(k)) return; seen.add(k); o.lc = (o.label + ' ' + (o.keys || '')).toLowerCase(); SI.push(o); };
  const aliasFor = n => Object.entries(EX.aliases).filter(([, v]) => v === n).map(([k]) => k).join(' ');
  DESTS.forEach(d => addSI({ label: d.name, sub: () => plural(destTours(d).length, 'package'), kind: 'Destination', pill: 'Packages', icon: 'fa-suitcase-rolling', col: 'linear-gradient(135deg,#3a7d44,#a8d672)', rank: 0, keys: d.countries.join(' ') + ' ' + d.countries.map(aliasFor).join(' ') + ' tour package trip', go: () => destTarget(d) }));
  MARKERS.forEach(m => { if (m.dest && m.dest.name.toLowerCase() === m.name.toLowerCase()) return; addSI({ label: m.name, sub: () => (m.dest ? m.dest.name + ' · ' : '') + plural(m.slugs.length, 'package'), kind: 'Tour spot', pill: 'Packages', icon: 'fa-location-dot', col: 'linear-gradient(135deg,#c9822b,#f5cf8a)', rank: 1, go: () => markerTarget(m) }); });
  EX.cities.forEach(([n, la, lo]) => addSI({ label: n, sub: () => 'City', kind: 'City', icon: 'fa-city', col: 'linear-gradient(135deg,#2a7fa8,#4cc9a0)', rank: 2, go: () => pointTarget(n, la, lo, 'City') }));
  FEATS.forEach(f => { const n = f.properties.name; if (COUNTRY_DEST[n]) return; addSI({ label: n, sub: () => 'Country', kind: 'Country', icon: 'fa-flag', col: 'linear-gradient(135deg,#10301f,#2a8a8c)', rank: 3, keys: aliasFor(n), go: () => countryTarget(f) }); });
  const sug = $('#exsug'), q = $('#exq'); let sugItems = [], sugI = 0;
  function score(it, ts) { let s = 0; for (const k of ts) { if (it.label.toLowerCase().startsWith(k)) s += 50; else if (new RegExp('\\b' + rx(k)).test(it.label.toLowerCase())) s += 35; else if (it.label.toLowerCase().includes(k)) s += 20; else if (new RegExp('\\b' + rx(k)).test(it.lc)) s += 10; else return 0; } return s - it.rank; }
  const mark = (txt, ts) => ts.length ? esc(txt).replace(new RegExp('(' + ts.map(k => rx(esc(k))).join('|') + ')', 'ig'), '<mark>$1</mark>') : esc(txt);
  function runSearch() {
    const val = q.value.trim().toLowerCase(), ts = val.split(/\s+/).filter(Boolean);
    $('#exClear').hidden = !q.value && !target;
    let rows;
    if (!ts.length) rows = DESTS.filter(destActive).slice(0, 7).map(d => SI.find(s => s.label === d.name)).filter(Boolean);
    else rows = SI.map(it => ({ it, s: score(it, ts) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 8).map(x => x.it);
    sugItems = rows; sugI = 0;
    if (!rows.length) { sug.innerHTML = `<div class="ex-sg" style="cursor:default"><span class="ic2" style="background:#b9d3ab"><i class="fa-regular fa-face-frown-open"></i></span><span><b>No place found</b><small>Try a country or city, like “Japan” or “Paris”.</small></span></div>`; }
    else sug.innerHTML = (!ts.length ? '<div class="px-h" style="margin:6px 10px">Popular destinations</div>' : '') + rows.map((it, i) => `<div class="ex-sg ${i === 0 ? 'on' : ''}" role="option" data-i="${i}"><span class="ic2" style="background:${it.col}"><i class="fa-solid ${it.icon}"></i></span><span><b>${mark(it.label, ts)}</b><small>${esc(it.sub())}</small></span><span class="pill ${it.pill ? 'p' : ''}">${it.pill || it.kind}</span></div>`).join('');
    sug.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  function hideSug() { sug.hidden = true; q.setAttribute('aria-expanded', 'false'); }
  const pick = i => { const it = sugItems[i]; if (it) { select(it.go(), { by: 'search' }); q.blur(); } };
  q.addEventListener('input', runSearch); q.addEventListener('focus', runSearch);
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!sugItems.length) return; sugI = (sugI + (e.key === 'ArrowDown' ? 1 : -1) + sugItems.length) % sugItems.length; $$('.ex-sg', sug).forEach((el, i) => el.classList.toggle('on', i === sugI)); const on = $$('.ex-sg', sug)[sugI]; on && on.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); pick(sugI); }
    else if (e.key === 'Escape') { hideSug(); q.blur(); }
  });
  sug.addEventListener('mousedown', e => { const el = e.target.closest('.ex-sg[data-i]'); if (el) { e.preventDefault(); pick(+el.dataset.i); } });
  sug.addEventListener('mousemove', e => { const el = e.target.closest('.ex-sg[data-i]'); if (el) { sugI = +el.dataset.i; $$('.ex-sg', sug).forEach((x, i) => x.classList.toggle('on', i === sugI)); } });
  document.addEventListener('pointerdown', e => { if (!$('#exSearch').contains(e.target)) hideSug(); });
  $('#exClear').onclick = () => { q.value = ''; if (target) clearTarget(); else { $('#exClear').hidden = true; } q.focus(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && target && document.activeElement !== q) clearTarget(); });

  /* chips + controls */
  $('#exChips').innerHTML = ['Philippines', 'Japan', 'Korea', 'Singapore', 'Thailand', 'Vietnam', 'Europe', 'Australia'].map(n => `<button type="button" data-n="${n}">${n}</button>`).join('');
  $('#exChips').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { const d = DESTS.find(x => x.name === b.dataset.n); d && select(destTarget(d), { by: 'chip' }); } });
  stage.insertAdjacentHTML('beforeend', '<button type="button" class="ex-more" id="exMore" hidden><i class="fa-solid fa-circle-chevron-down"></i> See packages</button>');
  $('#exMore').onclick = () => panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  $('#cIn').onclick = () => { touch(); cancelFly(); tk = clamp(tk * 1.4, .8, 8); };
  $('#cOut').onclick = () => { touch(); cancelFly(); tk = clamp(tk / 1.4, .8, 8); };
  $('#cSpin').onclick = e => { spin = !spin; e.currentTarget.classList.toggle('on', spin); e.currentTarget.setAttribute('aria-pressed', spin); touch(); lastTouch -= 5000; };
  $('#cHome').onclick = () => { if (target) clearTarget(); flyTo(origin.lon - 6, origin.lat - 2, 1.5, 1600); };
  $('#cLoc').onclick = () => locate(true);

  /* ---------------------------------------------------------------
     GEOLOCATION
     --------------------------------------------------------------- */
  function nearestName(lat, lon) {
    let best = null, bd = 160;
    const here = { lat, lon };
    [...EX.cities.map(c => ({ n: c[0], lat: c[1], lon: c[2] })), ...MARKERS.map(m => ({ n: m.name, lat: m.lat, lon: m.lon })), ...DESTS.map(d => ({ n: d.name, lat: d.lat, lon: d.lon }))].forEach(p => { const k = kmOf(here, p); if (k < bd) { bd = k; best = p.n; } });
    return best;
  }
  function locate(manual) {
    const btn = $('#cLoc');
    if (!navigator.geolocation) { bird.say('Your browser can’t share a location, so I’ll measure from our office.', { dur: 4500 }); return; }
    btn.classList.add('busy');
    navigator.geolocation.getCurrentPosition(p => {
      btn.classList.remove('busy'); try { sessionStorage.setItem('mt-geo', 'yes'); } catch (e) {}
      const near = nearestName(p.coords.latitude, p.coords.longitude);
      origin = { name: 'Your location', lat: p.coords.latitude, lon: p.coords.longitude, real: true };
      $('#lgYou').textContent = 'You' + (near ? ' · near ' + near : '');
      if (target) { arc = { itp: G.geoInterpolate([origin.lon, origin.lat], [target.lon, target.lat]), t0: performance.now(), dur: 1500, km: kmOf(origin, target) }; renderDetail(target, arc.km); frame(target); }
      else flyTo(origin.lon, origin.lat, 2.1, 1800);
      bird.happy(); bird.say(`Found you${near ? ' near <b>' + esc(near) + '</b>' : ''}! I’ll measure every trip from here now.`, { dur: 5200 });
    }, err => {
      btn.classList.remove('busy'); try { sessionStorage.setItem('mt-geo', 'no'); } catch (e) {}
      bird.say(err && err.code === 1 ? 'No problem! I’ll measure from our Santo Tomas office. You can tap the target button any time.' : 'I couldn’t get your location (it needs a secure https page). I’ll measure from our office instead.', { dur: 6200 });
    }, { enableHighAccuracy: false, timeout: 9000, maximumAge: 600000 });
  }

  /* ---------------------------------------------------------------
     TRIPI THE BIRD
     --------------------------------------------------------------- */
  const bird = (() => {
    const tfly = $('#tfly'), rot = $('#trot'), flip = $('#tflip'), svg = $('.bird'), bub = $('#tbub');
    const pos = { x: -200, y: -200 }; let seq = 0, perched = false, busyUntil = 0, bubT = 0, talkT = 0, introDone = false, lookUntil = 0;
    const FW = 104;
    const setPos = (x, y) => { pos.x = x; pos.y = y; tfly.style.transform = `translate3d(${x}px,${y}px,0)`; };
    const sr = () => { const r = stage.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
    const perch = () => { const s = sr(); return { x: s.x + 16, y: s.y + s.h - 118 }; };
    const face = f => { svg.style.transform = `scaleX(${f})`; };
    function fly(tx, ty, { dur = 1300, arc: ah = 70 } = {}) {
      return new Promise(res => {
        const my = ++seq, sx = pos.x, sy = pos.y, cx = (sx + tx) / 2, cy = Math.min(sy, ty) - ah, t0 = performance.now();
        const d = reduce ? 1 : dur; svg.classList.add('fly'); perched = false; if (Math.abs(tx - sx) > 8) face(tx < sx ? -1 : 1);
        (function step(now) {
          if (my !== seq) { res(false); return; }
          const p = clamp((now - t0) / d, 0, 1), e = ease(p), u = 1 - e;
          const x = u * u * sx + 2 * u * e * cx + e * e * tx, y = u * u * sy + 2 * u * e * cy + e * e * ty;
          const dx = 2 * u * (cx - sx) + 2 * e * (tx - cx), dy = 2 * u * (cy - sy) + 2 * e * (ty - cy);
          setPos(x, y); rot.style.transform = `rotate(${clamp(dy / Math.max(40, Math.abs(dx)) * 10 * (dx < 0 ? -1 : 1), -16, 16)}deg)`;
          if (bub && !bub.hidden) placeBubble();
          if (p < 1) requestAnimationFrame(step); else { svg.classList.remove('fly'); rot.style.transform = ''; res(true); }
        })(t0);
      });
    }
    function placeBubble() {
      const vx = pos.x - scrollX, vy = pos.y - scrollY, w = bub.offsetWidth || 260;
      const left = clamp(vx - 6, 8, Math.max(8, innerWidth - 8 - w));
      bub.style.left = (left - vx) + 'px'; bub.style.right = 'auto';
      bub.classList.toggle('d', vy < 170);
    }
    function say(html, { buttons, dur } = {}) {
      clearTimeout(bubT); clearTimeout(talkT);
      bub.innerHTML = html + (buttons ? `<div class="bb">${buttons.map((b, i) => `<button type="button" class="${b.s ? 's' : ''}" data-i="${i}">${b.t}</button>`).join('')}</div>` : '');
      bub.hidden = false; placeBubble();
      if (buttons) bub.querySelectorAll('button').forEach(b => b.onclick = () => { hide(); buttons[+b.dataset.i].cb(); });
      svg.classList.add('talk'); talkT = setTimeout(() => svg.classList.remove('talk'), Math.min(3200, html.length * 38));
      if (!buttons) bubT = setTimeout(hide, dur || Math.max(3800, html.length * 55));
      busyUntil = performance.now() + (dur || 4000);
    }
    function hide() { bub.hidden = true; clearTimeout(bubT); svg.classList.remove('talk'); }
    function hop() { flip.classList.remove('hop'); void flip.offsetWidth; flip.classList.add('hop'); }
    function happy() { svg.classList.remove('happy'); void svg.getBoundingClientRect(); svg.classList.add('happy'); hop(); setTimeout(() => svg.classList.remove('happy'), 1400); }
    async function home() {
      const p = perch(); if (perched && Math.abs(pos.x - p.x) < 4) return;
      const ok = await fly(p.x, p.y, { dur: 1100, arc: 50 }); if (ok) { perched = true; face(1); flip.classList.remove('land'); void flip.offsetWidth; flip.classList.add('land'); }
    }
    function reflow() { if (perched) { const p = perch(); setPos(p.x, p.y); } }
    function userBusy() { if (!perched && introDone) { /* user is playing with the globe: head home */ clearTimeout(userBusy.t); userBusy.t = setTimeout(() => { if (!perched) home(); }, 1200); } }
    async function react(t, km, my, ok) {
      if (!introDone) return;
      await wait(reduce ? 100 : 2300); if (!ok()) return;
      const s = sr(), pinX = CX, pinY = CY; /* the destination sits near the centre of the stage after the camera move */
      applyProj(); const p = proj([t.lon, t.lat]) || [CX, CY];
      const tx = clamp(s.x + p[0] - 128, s.x + 10, s.x + s.w - 190), ty = clamp(s.y + p[1] - 130, s.y + 250, s.y + s.h - 150);
      const n = t.dest ? destTours(t.dest).length : 0;
      const near = km < 250 ? `just a short trip from ${origin.real ? 'you' : 'our office'}` : `about <b>${km.toLocaleString()} km</b> away, ${flightText(km).replace('≈ ', 'roughly ')} by air`;
      await fly(tx, ty, { dur: 1500, arc: 80 }); if (!ok()) return;
      hop();
      say(`<b>${esc(t.name)}</b> is ${near}. ${n ? `We have <b>${plural(n, 'package')}</b> there. Check out the view!` : 'No ready-made package there yet, but our team can plan one for you!'}`, { dur: 7000 });
      await wait(7200); if (!ok()) return; hide(); home();
    }
    const TIPS = ['Tap any glowing green country to see our packages.', 'Search “Japan” and I’ll show you how far it is!', 'Drag the globe. I’ll hold on tight!', 'Use the filter to see only group tours.', 'Tap the target button and I’ll measure trips from where you are.', 'Scroll or pinch to zoom in on a city.'];
    let tipI = 0;
    function sparkles(cx, cy) { for (let i = 0; i < 12; i++) { const s = document.createElement('i'); s.className = 'spark fa-solid fa-star'; const a = Math.random() * 6.283, d = 40 + Math.random() * 60; s.style.cssText = `left:${cx}px;top:${cy}px;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;font-size:${8 + Math.random() * 10}px`; document.body.appendChild(s); setTimeout(() => s.remove(), 1100); } }
    async function intro() {
      const logo = $('header .logo'), lr = logo ? logo.getBoundingClientRect() : { left: 40, top: 20, width: 120, height: 40 };
      const sx = lr.left + scrollX + lr.width / 2 - FW / 2, sy = lr.top + scrollY + lr.height / 2 - 62;
      tfly.style.opacity = 0; setPos(sx, sy); face(1);
      await wait(reduce ? 100 : 700);
      logo && logo.classList.add('wake'); setTimeout(() => logo && logo.classList.remove('wake'), 1200);
      sparkles(lr.left + lr.width / 2, lr.top + lr.height / 2);
      await wait(reduce ? 50 : 650);
      tfly.style.opacity = 1; if (!reduce) rot.classList.add('hatch');
      await wait(reduce ? 50 : 900); rot.classList.remove('hatch');
      const p = perch(); await fly(p.x, p.y, { dur: 2100, arc: 160 });
      perched = true; face(1); flip.classList.add('land'); introDone = true;
      await wait(500);
      say('Hi, I’m <b>Tripi</b>! Drag the globe, tap a country, or search any place and I’ll show you the way.', { dur: 5200 });
      await wait(5600);
      let st = null; try { st = sessionStorage.getItem('mt-geo'); } catch (e) {}
      if (st === 'yes') { locate(false); return; }
      if (st === 'no') return;
      let perm = 'prompt'; try { perm = (await navigator.permissions.query({ name: 'geolocation' })).state; } catch (e) {}
      if (perm === 'granted') locate(false);
      else if (perm === 'denied') say('Location is blocked in your browser, so I’m measuring from our office. Allow it any time to get your own distances.', { dur: 6500 });
      else if (perm === 'prompt') say('Want me to find where you are so I can measure how far each place is?', { buttons: [{ t: '<i class="fa-solid fa-location-crosshairs"></i> Yes, find me', cb: () => locate(true) }, { t: 'Not now', s: 1, cb: () => { try { sessionStorage.setItem('mt-geo', 'no'); } catch (e) {} say('Okay! I’ll measure from our Santo Tomas office.', { dur: 3500 }); } }] });
    }
    /* life: eyes follow the pointer, random little moves, tips when idle */
    const pupils = $$('.b-pupil', svg);
    addEventListener('pointermove', e => {
      if (performance.now() < lookUntil) return;
      const cx = pos.x - scrollX + FW / 2, cy = pos.y - scrollY + 60, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 160) * 3.4;
      pupils.forEach(p => p.style.transform = `translate(${(dx / d * m).toFixed(2)}px,${(dy / d * m).toFixed(2)}px)`);
    }, { passive: true });
    setInterval(() => {
      if (!introDone || !perched || document.hidden) return;
      const r = Math.random();
      if (r < .3) hop();
      else if (r < .6) { lookUntil = performance.now() + 1400; const ox = (Math.random() - .5) * 7; pupils.forEach(p => p.style.transform = `translate(${ox}px,${(Math.random() - .5) * 3}px)`); }
      else if (r < .75) happy();
      if (performance.now() - busyUntil > 24000 && performance.now() - lastTouch > 20000 && bub.hidden) { say(TIPS[tipI++ % TIPS.length], { dur: 4800 }); busyUntil = performance.now(); }
    }, 5500);
    flip.addEventListener('click', () => { hop(); say(TIPS[tipI++ % TIPS.length], { dur: 4200 }); });
    addEventListener('resize', () => { reflow(); });
    return { intro, say, fly, home, hop, happy, react, reflow, userBusy };
  })();

  /* ---------------------------------------------------------------
     INIT
     --------------------------------------------------------------- */
  resize(); addEventListener('resize', resize);
  new IntersectionObserver(es => { running = es[0].isIntersecting; }, { threshold: 0 }).observe(stage);
  renderOverview();
  requestAnimationFrame(tick);
  setTimeout(() => flyTo(origin.lon - 4, origin.lat - 2, 1.35, 3400), reduce ? 0 : 500);
  const deep = new URLSearchParams(location.search).get('q');
  if (deep) { const it = SI.find(s => s.label.toLowerCase() === deep.toLowerCase()); if (it) setTimeout(() => select(it.go(), { by: 'link' }), 600); }
  bird.intro();
  window.__ex = { view, select, SI, get target() { return target; }, flyTo };
})();
