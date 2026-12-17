// Study 194's copy of the wireframe's script, with one line more for Study 197: before a change, the page says so
// (joyus:leaving, with the picture on show), so the cells under the word can shrink back and the old picture stays under the new one.
// The wireframe's own script (Study 13's one-pager), with three changes and no others:
// the first four kinds of work show the pieces picked on 8 Dec, with a picture from each one's study;
// the panel opens that study; and every change is announced, so a variant's stones can follow it.
(function () {
  const HUE = { brand: '#f25aa3', web: '#2fc0d8', strategy: '#7d55d4', story: '#f5c63c', exp: '#222222' };
  const mix = (hex, t) => { const n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255], to = t >= 0 ? 255 : 34, k = Math.abs(t); return '#' + c.map(v => Math.round(v + (to - v) * k).toString(16).padStart(2, '0')).join(''); };
  const PICKED = [
    { pill: 'brand', client: 'Tatsam', piece: 'branding', s: "For Tatsam, we built the brand of a workplace-wellbeing company around one belief: grow people's strengths, don't catalogue their deficits.", tags: ['branding', 'client work'], href: '../180/case.html', img: '../180/shots/case-wide-mountain.png' },
    { pill: 'brand', client: 'Secret Senses', piece: 'branding', s: 'For Secret Senses, we drew the identity, illustrations and packaging for an Indian hair-care brand.', tags: ['identity', 'packaging', 'illustration', 'client work'], href: '../70/branding.html', img: '../70/img/family.jpg' },
    { pill: 'web', client: 'Agemo', piece: 'product design', s: 'For Agemo, we drew eight hypotheses twenty-six times to find the interface for a GenAI product nobody had seen before.', tags: ['product design', 'client work'], href: '../139/case.html', img: '../139/shots/wide-read.png' },
    { pill: 'web', client: 'Agemo', piece: 'product strategy', s: 'For Agemo, we set the product strategy for a GenAI startup with nothing to copy.', tags: ['product strategy', 'client work'], href: '../142/case.html', img: '../142/shots/wide-landed.png' },
    { pill: 'web', client: 'Pratham USA', piece: 'communication strategy', s: 'For Pratham USA, we worked out why donors give once and stop, and designed the strategy to bring them back and keep them.', tags: ['communication strategy', 'client work'], href: '../192/index.html', img: '../192/shots/a-wide-pages.png' },
    { pill: 'strategy', client: 'East West Club', piece: 'strategy', s: '[the sentence for East West Club: still to write]', tags: ['strategy', 'client work'], href: '../191/index.html', img: '../191/shots/a-wide-full.png', ph: true },
    { pill: 'story', client: 'TomboyX', piece: 'investor storytelling', s: 'For TomboyX, we rewrote the story of a beloved underwear brand for three different investor rooms, in a down round.', tags: ['storytelling', 'client work'], href: '../150/case.html', img: '../150/shots/wide-four.png' },
    { pill: 'story', client: 'Agemo', piece: 'storytelling', s: '[the sentence for Agemo storytelling: still to write]', tags: ['storytelling', 'client work'], href: '../143/a.html', img: '../143/shots/a-wide-mid-2.png', ph: true },
    { pill: 'story', client: 'Rachna Nivas', piece: 'voice', s: "For Rachna Nivas, we found the story of a Kathak soloist's work so her photographers, editors and apprentices could carry it.", tags: ['storytelling', 'client work'], href: '../165/case.html', img: '../165/shots/case-wide-counting.png' },
  ];
  const PIECES = [...PICKED, ...SITE.pieces.filter(p => p.pill === 'exp').map(p => ({ ...p, href: '../13/' + pieceHref(p) }))];
  window.HOME_PICKED = PICKED;

  // logo wall: round 4's eleven names, in its order (unchanged)
  const WALL = ['klydo', 'tomboyx', 'agemo', 'pratham', 'convegenius', 'rachna-nivas', 'tatsam', 'xtdb', 'gliitch', 'secret-senses', 'ewc'];
  document.getElementById('logos').innerHTML = WALL.map(c => `<div class="gbox">${esc(SITE.clients[c].name)}</div>`).join('') + '<div class="gbox">logo</div>';
  document.querySelectorAll('.nav .gbox, .foot .gbox').forEach(e => { e.textContent = 'joyus'; });

  // the rotation: round 4's, unchanged
  const DWELL = 5000, RESUME = 15000, FADE = 350;
  const P = SITE.pills.map(p => ({ ...p, blank: { brand: 'brand & identity', web: 'websites & products', strategy: 'strategy', story: 'stories', exp: 'whatever we’re curious about' }[p.id], pieces: PIECES.filter(x => x.pill === p.id), cursor: 0 }));
  const pillsEl = document.getElementById('pills'), panel = document.getElementById('panel'), blank = document.getElementById('blank');
  const box = panel.querySelector('.gbox--img'), pic = document.createElement('img'); pic.className = 'pic'; pic.alt = '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer = null, resumeTimer = null;
  const state = window.HOME_STATE = { id: 'brand', hue: HUE.brand, since: performance.now(), dwell: DWELL, paused: false, parked: false, reduce };
  document.documentElement.style.setProperty('--dwell', DWELL + 'ms');
  P.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'pill'; b.setAttribute('role', 'tab'); b.innerHTML = p.label + '<i></i>';
    b.addEventListener('click', () => { if (i === cur) advance(p); show(i); pause(); });
    pillsEl.appendChild(b);
  });
  const btns = pillsEl.querySelectorAll('.pill');
  const params = new URLSearchParams(location.search);
  function advance(p) { p.cursor = (p.cursor + 1) % p.pieces.length; }
  function render(i) {
    const p = P[i], w = p.pieces[p.cursor];
    btns.forEach((b, k) => b.setAttribute('aria-selected', k === i ? 'true' : 'false'));
    const bar = btns[i].querySelector('i'); bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = '';
    blank.textContent = p.blank;
    document.getElementById('img').textContent = 'image · ' + w.client + ' · ' + w.piece;
    if (w.img) { pic.src = w.img; pic.alt = w.client + ', ' + w.piece; box.appendChild(pic); box.classList.add('has-pic'); } else { pic.remove(); box.classList.remove('has-pic'); }
    const s = document.getElementById('sentence'); s.textContent = w.s; s.classList.toggle('lorem', !!w.ph);
    document.getElementById('tags').innerHTML = w.tags.map(t => '<li>' + esc(t) + '</li>').join('');
    document.getElementById('client').textContent = w.client + ' · ' + w.piece;
    document.getElementById('soon').hidden = !w.soon;
    if (w.soon) panel.removeAttribute('href'); else panel.setAttribute('href', w.href);
    const root = document.documentElement.style, hue = HUE[p.id];
    root.setProperty('--hue', hue); root.setProperty('--hue-deep', p.id === 'exp' ? '#222' : mix(hue, p.id === 'story' ? -.36 : -.17)); root.setProperty('--hue-pale', mix(hue, p.id === 'exp' ? .93 : .86));
    Object.assign(state, { id: p.id, hue, since: performance.now(), index: i });
    document.dispatchEvent(new CustomEvent('joyus:kind', { detail: state }));
  }
  function show(i) { cur = i; if (reduce) return render(i); document.dispatchEvent(new CustomEvent('joyus:leaving', { detail: { src: pic.getAttribute('src') } })); blank.classList.add('is-out'); panel.classList.add('is-out'); setTimeout(() => { render(i); blank.classList.remove('is-out'); panel.classList.remove('is-out'); }, FADE); }
  function tick() { const next = (cur + 1) % P.length; if (next === 0) P.forEach(advance); show(next); }
  function play() { state.paused = false; state.since = performance.now(); document.body.classList.remove('paused'); clearInterval(timer); timer = setInterval(tick, DWELL); }
  function pause() { state.paused = true; document.body.classList.add('paused'); clearInterval(timer); clearTimeout(resumeTimer); resumeTimer = setTimeout(play, RESUME); }
  // ?pill=web&n=7 parks the rotation on one piece (for the crawl and for screenshots)
  if (params.get('pill')) { const i = P.findIndex(p => p.id === params.get('pill')); P[i].cursor = +(params.get('n') || 0); cur = i; state.parked = state.paused = true; document.body.classList.add('paused'); render(i); }
  else { render(0); if (!reduce) play(); }
  window.HOME_SHOW = (id) => { show(P.findIndex(p => p.id === id)); pause(); };

  // signup: in place (Study 03), four states (Study 11)
  const sign = document.getElementById('sign');
  document.getElementById('form').addEventListener('submit', (e) => { e.preventDefault(); sign.dataset.state = 'sending'; document.dispatchEvent(new CustomEvent('joyus:sending')); setTimeout(() => sign.dataset.state = 'done', 700); });

  // what the pictures and the check read: where every box of the wireframe sits
  const BOXES = ['.nav', '.nav .gbox', '.hero', '.hero h1', '#sign', '#form', '#form input', '#form button', '.pills', '#panel', '.panel .gbox--img', '.panel .body', '.client .gbox', '.logos-sec', '#logos', '#logos .gbox', '#about', '#about .two', '.who .gbox', '#say-hi', 'form.hi', 'form.hi input', 'form.hi textarea', 'form.hi button', '.foot'];
  window.__boxes = () => { const out = {}; for (const sel of BOXES) document.querySelectorAll(sel).forEach((e, k) => { const r = e.getBoundingClientRect(); out[sel + (k ? ' #' + (k + 1) : '')] = [r.left, r.top + scrollY, r.width, r.height].map(v => Math.round(v * 10) / 10); }); return out; };
  window.__page = () => ({ scrollWidth: document.documentElement.scrollWidth, innerWidth, height: document.documentElement.scrollHeight, blank: blank.textContent, pills: [...btns].map(b => Math.round(b.getBoundingClientRect().top + scrollY)), font: getComputedStyle(document.querySelector('.hero h1')).fontFamily.split(',')[0].replace(/["']/g, '') });
  document.fonts.ready.then(() => { window.__ready = true; });
})();
