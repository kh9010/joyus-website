// Study 212: one case page, full window, with Kahran's saved words in, the way the writing desk (Study 193) shows them,
// without the desk. page.html?p=<desk page id>[&f=<file>, for a page with variants; the first by default].
// The page itself is never changed: its words are put in at runtime, in the frame. Read-only from 193: pages.json,
// lines.json (each row's place on the page). Taken from 193's desk.js, cut to what the preview does:
//   every saved row's words at its selector (and its second place, `also`), quoted rows and rows the page's own script
//   writes (`live`, 143's count) left alone; the closing section appended from the -end-* rows (191's form, before
//   Say hi); the section named by `hide` hidden; the CSS named by `dress` added (XTDB, 14 Dec). Not the homepage block: that is on 212's homepage now.
// Words: per row, whichever of saved.json (the snapshot, committed) and the desk's live GET /api/study-193/notes has
// the later `at`; no server, the snapshot alone.
// Links in the page: an in-page link (#...) and mailto stay as the page does them; a link to another desk page opens
// 212's view of it; any other link opens in the whole window, not inside the frame.
(() => {
  const q = new URLSearchParams(location.search);
  const frame = document.getElementById('frame');
  const HERE = new URL('.', location.href).href;   // 217: Safari resolves a relative address against the frame, not this page
  const later = (a, b) => (!a ? b : !b ? a : String(b.at || '') > String(a.at || '') ? b : a);
  const get = (u) => fetch(u, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  Promise.all([get('../193/pages.json'), get('../193/lines.json'), get('../212/saved.json'), get('/api/study-193/notes').catch(() => ({}))]).then(([P, L, snap, live]) => {
    const page = P.pages.find((p) => p.id === q.get('p')) || P.pages[0];
    const file = page.files.some(([f]) => f === q.get('f')) ? q.get('f') : page.files[0][0];
    const rows = L.filter((l) => l.at[file] && !(l.appended || '').startsWith('home'));   // the homepage rows live on the homepage
    const words = {};
    for (const l of rows) { const w = later(snap[l.id], live && live[l.id]); if (w && typeof w.text === 'string') words[l.id] = w.text; }
    document.title = '217 ' + page.title + ', with Kahran\'s words';
    window.__view212 = { page: page.id, file, words, ready: false, missed: [] };
    frame.onload = () => {
      const t0 = Date.now();
      const wait = () => { let ok = false; try { const d = frame.contentDocument; ok = frame.contentWindow.__ready || (!d.querySelector('script') && d.fonts.status === 'loaded') || Date.now() - t0 > 8000; } catch {} if (ok) attach(page, file, rows, words, P.pages); else setTimeout(wait, 80); };
      wait();
    };
    frame.src = '../' + file;
  });

  function attach(page, file, rows, words, pages) {
    const W = frame.contentWindow, D = frame.contentDocument;
    if (page.hide) { const h = D.createElement('style'); h.textContent = page.hide.sel + '{display:none!important}'; D.head.append(h); }
    if (page.dress) { const h = D.createElement('style'); h.setAttribute('data-v212-dress', page.dress.why); h.textContent = page.dress.css; D.head.append(h); }
    appendEnd(D, rows);
    const orig = new Map(), live = new Set(rows.filter((l) => l.live).map((l) => l.id)), at = new Map();
    for (const l of rows) {
      const a = l.at[file], list = [a.sel, ...(a.also || [])].map((s) => D.querySelector(s)).filter(Boolean);
      at.set(l.id, list); list.forEach((e) => e.setAttribute('data-v212-row', l.id));
      if (l.id in words && !list.length) window.__view212.missed.push(l.id);
    }
    // the page's own script rewriting a line: the page's words come back and that line is left to the script
    const mo = new W.MutationObserver((ms) => {
      for (const m of ms) for (let x = m.type === 'characterData' ? m.target.parentElement : m.target; x && x.nodeType === 1; x = x.parentElement) {
        const id = x.getAttribute('data-v212-row');
        if (id && !live.has(id)) { live.add(id); for (const e of at.get(id) || []) if (orig.has(e)) e.innerHTML = orig.get(e); }
      }
    });
    for (const l of rows) {
      if (live.has(l.id) || l.kind === 'q' || !(l.id in words)) continue;
      for (const e of at.get(l.id)) { orig.set(e, e.innerHTML); e.textContent = words[l.id]; }
    }
    mo.observe(D.body, { childList: true, characterData: true, subtree: true });
    W.dispatchEvent(new W.Event('resize'));
    // links: after the page's own handlers, so its in-page scrolling still works
    W.addEventListener('click', (ev) => {
      const a = ev.target.closest && ev.target.closest('a[href]');
      if (!a || (ev.defaultPrevented && !a.closest('header.top')) || a.target === '_blank') return;
      const top = a.closest('header.top') && a.textContent.trim().toLowerCase();   // 217: the bar goes home
      if (top) { ev.preventDefault(); location.href = HERE + 'home.html' + ({ work: '#work', about: '#about', 'say hi': '#say-hi' }[top] || ''); return; }
      const raw = a.getAttribute('href'), url = new URL(a.href);
      if (raw.startsWith('#') || /^(mailto|tel|javascript):/.test(url.protocol)) return;
      if (url.origin === W.location.origin && url.pathname === W.location.pathname && url.hash) return;
      ev.preventDefault();
      const m = /\/studies\/iterations\/(.+)$/.exec(url.pathname), other = m && pages.find((p) => p.files.some(([f]) => f === m[1]));
      location.href = other ? HERE + 'page.html?p=' + other.id + (other.files[0][0] === m[1] ? '' : '&f=' + m[1]) : url.href;
    });
    window.__view212.ready = true; window.__ready = true;
  }

  // the closing section, as the desk shows it (193 desk.js appendEnd, 191's form), in the page's own font
  function appendEnd(D, rows) {
    const end = rows.filter((l) => l.appended && !l.appended.startsWith('home'));
    if (!end.length) return;
    const css = D.createElement('style');
    css.textContent = '[data-d193-end]{margin-top:clamp(40px,8vh,90px);padding:clamp(40px,8vh,90px) clamp(16px,4vw,60px) 0;border-top:1.5px solid rgba(44,53,68,.16);font-family:inherit;color:inherit;text-align:left}' +
      '[data-d193-end] dl{margin:0;max-width:1180px}[data-d193-end] dl>div{display:grid;grid-template-columns:11ch minmax(0,1fr);column-gap:clamp(12px,2vw,32px);padding:14px 0;border-top:1.5px solid rgba(44,53,68,.16)}' +
      '[data-d193-end] dt{padding-top:.35em;opacity:.7;font-size:14px}[data-d193-end] dd{margin:0;max-width:40ch;min-height:1.3em;font-size:clamp(1.15rem,1.9vw,1.6rem);line-height:1.3;font-weight:500}' +
      '[data-d193-end] .came dd{max-width:22ch;font-weight:700;font-size:clamp(1.5rem,3.3vw,2.9rem);line-height:1.05;letter-spacing:-.03em}' +
      '[data-d193-end] p{margin:0;padding:14px 0 clamp(36px,7vh,80px);opacity:.7;font-size:14px}' +
      '@media(max-width:760px){[data-d193-end] dl>div{grid-template-columns:minmax(0,1fr);row-gap:4px}[data-d193-end] dt{padding-top:0}}';
    D.head.append(css);
    const sec = D.createElement('section'); sec.setAttribute('data-d193-end', ''); sec.setAttribute('aria-label', 'The project, in short');
    const dl = D.createElement('dl');
    for (const [k, lab] of [['who', 'Who'], ['what', 'What'], ['short', 'In short'], ['came', 'What came of it']]) {
      const d = D.createElement('div'); if (k === 'came') d.className = 'came';
      const dt = D.createElement('dt'); dt.textContent = lab;
      const dd = D.createElement('dd'); dd.setAttribute('data-d193', k); dd.textContent = (end.find((l) => l.appended === k) || {}).text || '';
      d.append(dt, dd); dl.append(d);
    }
    const tag = D.createElement('p'); tag.setAttribute('data-d193', 'tag'); tag.textContent = (end.find((l) => l.appended === 'tag') || {}).text || '';
    sec.append(dl, tag);
    const before = D.querySelector('body > .on, body > .hi, body > .foot');
    if (before) before.before(sec); else D.body.append(sec);
  }
})();
