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
  const HERE = new URL('.', location.href).href;   // Safari resolves a relative address against the frame, not this page
  const later = (a, b) => (!a ? b : !b ? a : String(b.at || '') > String(a.at || '') ? b : a);
  const get = (u) => fetch(u, { cache: 'no-store' }).then((r) => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); });
  Promise.all([get('../193/pages.json'), get('../193/lines.json'), get('../212/saved.json'), get('/api/study-193/notes').catch(() => ({})), get('summaries.json')]).then(([P, L, snap, live, SUMS]) => {
    sums = SUMS;
    const page = P.pages.find((p) => p.id === q.get('p')) || P.pages[0];
    const file = page.files.some(([f]) => f === q.get('f')) ? q.get('f') : page.files[0][0];
    const rows = L.filter((l) => l.at[file] && !(l.appended || '').startsWith('home'));   // the homepage rows live on the homepage
    const words = {};
    for (const l of rows) { const w = later(snap[l.id], live && live[l.id]); if (w && typeof w.text === 'string') words[l.id] = w.text; }
    document.title = '236 ' + page.title + ', with Kahran\'s words';
    window.__view212 = { page: page.id, file, words, ready: false, missed: [] };
    frame.onload = () => {
      const t0 = Date.now();
      const wait = () => { let ok = false; try { const d = frame.contentDocument; ok = frame.contentWindow.__ready || (!d.querySelector('script') && d.fonts.status === 'loaded') || Date.now() - t0 > 8000; } catch {} if (ok) attach(page, file, rows, words, P.pages); else setTimeout(wait, 80); };
      wait();
    };
    frame.src = '../' + file;
  });

  let sums = {};
  function attach(page, file, rows, words, pages) {
    const W = frame.contentWindow, D = frame.contentDocument;
    if (page.hide) { const h = D.createElement('style'); h.textContent = page.hide.sel + '{display:none!important}'; D.head.append(h); }
    // 233, Divya 15 Dec: Secret Senses has one case study on the site, so no switch to Packaging at the top and no "next: Packaging" at the end
    if (page.id === 'secret-senses') { const h = D.createElement('style'); h.setAttribute('data-v233', 'one case'); h.textContent = '.parts, .on .next { display: none !important }'; D.head.append(h); }
    retype(D, W);   // 233: the homepage's type over the page (Divya, 15 Dec: "just change the font")
    if (page.dress) { const h = D.createElement('style'); h.setAttribute('data-v212-dress', page.dress.why); h.textContent = page.dress.css; D.head.append(h); }
    if (sums[page.id]) summary(D, page.id, sums[page.id]); else appendEnd(D, rows);   // 236: the project summary, where one is written
    chrome(D);   // 233: the same bar, Say hi and footer as every other page, after the closing section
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

// ---- 233: the homepage's type on a case page that was built in Space Grotesk. Fonts only, and the weight, spacing
// and leading that go with them (213/joyus.css): titles in Bricolage Grotesque, everything else in Onest. Sizes and
// layout stay the page's own. A title is any text the page sets at 600 or heavier and 19px or larger; the test is
// run on the page's own styles, before the new fonts, and again on anything the page's script adds later.
function retype(D, W) {
  const F = new URL('../208/fonts/', location.href).href;
  const css = D.createElement('style'); css.setAttribute('data-v233', 'type');
  css.textContent = "@font-face{font-family:'Bricolage Grotesque';font-weight:200 800;font-display:block;src:url(" + F + "bricolagegrotesque.woff) format('woff')}"
    + "@font-face{font-family:'Onest';font-weight:100 900;font-display:block;src:url(" + F + "onest.woff) format('woff')}"
    + "body,body *:not(svg):not(svg *){font-family:'Onest',system-ui,sans-serif!important}"
    + "body .v233-t{font-family:'Bricolage Grotesque',system-ui,sans-serif!important;letter-spacing:-.025em!important}"
    + "body .v233-t.v233-big{font-weight:700!important;line-height:1.02!important}"
    + "body .v233-t.v233-mid{font-weight:800!important;line-height:1.04!important}"
    + "body .v233-t.v233-sm{font-weight:800!important}"
    + "body .v233-b{font-weight:400!important;letter-spacing:-.025em!important}";
  const mark = (root) => {
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.nodeType !== 1 || el.closest('svg') || el.closest('.v233-chrome, header.top') || el.classList.contains('v233-t') || el.classList.contains('v233-b')) continue;
      const c = W.getComputedStyle(el), w = +c.fontWeight, s = parseFloat(c.fontSize);
      if (w >= 600 && s >= 19) el.classList.add('v233-t', s >= 70 ? 'v233-big' : s >= 30 ? 'v233-mid' : 'v233-sm');
      else if (w === 500 && s >= 22) el.classList.add('v233-b');   // the pages' 500 lead paragraphs: Onest's lead is 400
    }
  };
  mark(D.body); D.head.append(css);
  new W.MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) mark(n); }).observe(D.body, { childList: true, subtree: true });
  D.fonts.ready.then(() => W.dispatchEvent(new W.Event('resize')));   // the pages that measure their words measure again
}

// ---- 233: the shared bar, Say hi and footer (chrome.css). The page's own bar stays (its script moves it); its wordmark becomes the J
// and its three links the homepage's. The page's own small "Say hi" line (.on) gives way to 216's band and footer, word for word.
function chrome(D) {
  const U = (u) => new URL(u, location.href).href, J = U('../215/j.svg'), HOME = U('../232/home.html');
  const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = U('chrome.css'); D.head.append(l);
  const top = D.querySelector('header.top');
  if (top) {
    const wm = top.querySelector('.wm'); if (wm) { wm.href = HOME; wm.setAttribute('aria-label', 'Joyus'); wm.innerHTML = '<img src="' + J + '" alt="">'; }
    const a = top.querySelectorAll('nav a'); [['Work', HOME + '#work'], ['About', HOME + '#about'], ['Say hi', '#say-hi']].forEach(([t, h], i) => { if (a[i]) { a[i].textContent = t; a[i].href = h; } });
  }
  const end = D.createElement('div'); end.className = 'v233-chrome';
  end.innerHTML = '<section class="hi-band" id="say-hi"><div class="hi-head"><h2 class="t-display">Say hi</h2><p class="t-lead">Let\'s figure something out together. <a href="mailto:hello@joyus.studio">hello@joyus.studio</a></p></div>'
    + '<form class="hi" action="https://joyus-say-hi.netlify.app/send" novalidate><input name="name" autocomplete="name" placeholder="Name" aria-label="Name"><input name="email" type="email" autocomplete="email" placeholder="Email" aria-label="Email" required>'
    + '<textarea name="message" placeholder="What\'s on your mind" aria-label="Message" required></textarea><input class="trap" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button type="submit">Send</button></form></section>'
    + '<footer class="foot"><a class="mark" href="' + HOME + '"><img src="' + J + '" alt="">joyus</a><a href="mailto:hello@joyus.studio">hello@joyus.studio</a><a href="https://open.spotify.com/show/1tr060dblBf7kUvIQ1Qanz" target="_blank" rel="noopener">Podcast</a><span>\u00a9 2026 Joyus Studio</span></footer>';
  D.body.append(end);
  const s = D.createElement('script'); s.src = U('../217/send.js'); D.body.append(s);
}

// ---- 236: one project summary in full sentences (summaries.json), in place of Who / What / In short / What came of it and the tags; the
// page's credit line goes. Its description and data for search go in this page's head (on joyus.studio they are written into the page itself).
const ADDR = { ewc: 'east-west-club', rachna: 'rachna-nivas', 'agemo-design': 'agemo-product-design', 'agemo-strategy': 'agemo-product-strategy', 'agemo-story': 'agemo-storytelling' };
function summary(D, id, s) {
  const l = D.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('sum.css', location.href).href; D.head.append(l);
  const sec = D.createElement('section'); sec.className = 'psum v233-chrome'; const h = D.createElement('h2'); h.textContent = 'Project summary'; const dl = D.createElement('dl');
  for (const [k, t] of [['who', 'Who'], ['what', 'What we did'], ['came', 'What came of it']]) { const d = D.createElement('div'), a = D.createElement('dt'), b = D.createElement('dd'); a.textContent = t; b.textContent = s[k]; d.append(a, b); dl.append(d); }
  sec.append(h, dl); const at = D.querySelector('body > .on, body > .foot'); if (at) at.before(sec); else D.body.append(sec);
  // the old closing words, credit line and Rachna's own Say hi link are hidden, never removed: Kahran's saved words find their line by its place in the page (all kept in old-endings.json)
  const no = D.createElement('style'); no.textContent = '.sum > dl, .sum > .tag, .sum > .tags, section.plain, body > div.foot, body > div.hi { display: none !important }'; D.head.append(no);
  const m = document.createElement('meta'); m.name = 'description'; m.content = s.description; const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: s.page, description: s.description, abstract: [s.who, s.what, s.came].join(' '), creator: { '@type': 'Organization', name: 'Joyus Studio', url: 'https://joyus.studio/' }, url: 'https://joyus.studio/' + (ADDR[id] || id) });
  document.head.append(m, ld);
}
