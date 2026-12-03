// Study 144 (141's, carried forward), the page view: page.html?p=<study>. The study page as it really is, full screen in a same-origin frame
// (the study's own files are never changed). This script reaches into the frame and finds, for each row of
// lines.json, the element(s) that show its words, as the page renders them: on load, while scrolling and when the
// page's script rebuilds parts of itself. Tapping a line that is a row opens the sheet (the same editor as the list,
// store.js). Quoted rows say so and cannot be edited. Text that is no row does nothing; links never navigate.
// Hit-testing is our own (the visible element under the finger, smallest first), not the browser's, because the
// study pages put their words in layers with pointer-events: none and stack faded lines over shown ones.
// Saved rows are marked (a pink outline). New words are shown in place where the line is one plain text node that
// the page's script never rewrites ("swap"); elsewhere the line is only marked ("mark") and the words are in the sheet.
(() => {
  const P = new URLSearchParams(location.search).get('p');
  const ALL = JSON.parse(document.getElementById('lines').textContent);
  const STUDIES = JSON.parse(document.getElementById('studies').textContent);
  const NAMES = Object.fromEntries(Object.entries(STUDIES).map(([k, v]) => [k, v.name]));
  const { store, editor, copier } = window.W141;
  const st = store(ALL);
  const $ = (id) => document.getElementById(id);
  const frame = $('frame'), sheet = $('sheet'), status = $('status');
  const rows = ALL.filter((l) => l.study === P);
  const S = { open: null, preview: true, prevented: 0, listOnly: null, attached: false };
  if (!STUDIES[P]) { $('pname').textContent = 'No such page.'; status.textContent = ''; return; }
  $('pname').textContent = STUDIES[P].name + '.';
  $('back').href = 'index.html#s-' + P;
  document.title = '144 / ' + STUDIES[P].name + ' on the page · Joyus homepage';

  const strip = (t) => String(t).normalize('NFC').replace(/\s+/g, '');
  const els = new Map();                 // row id -> [elements that show it]
  const rowOf = new WeakMap();           // element -> row id
  const orig = new WeakMap(), ours = new WeakMap();
  const touched = new WeakSet();         // elements whose words the page's own script has changed
  const live = new Set();                // rows the page's script rewrites: never swapped
  let W = null, D = null;

  const paintStatus = () => { const s = st.status(); status.innerHTML = s.html; status.classList.toggle('warn', s.warn); };

  // ---- finding the rows in the page --------------------------------------------------------------
  function sibRuns(all, txt, t) {
    const out = [];
    for (const p of all) {
      const pt = txt.get(p);
      if (pt.length <= t.length || !pt.includes(t)) continue;
      const kids = [...p.children];
      for (let i = 0; i < kids.length; i++) {
        let acc = '';
        for (let j = i; j < kids.length; j++) {
          acc += txt.get(kids[j]) ?? strip(kids[j].textContent);
          if (!t.startsWith(acc)) break;
          if (acc === t && j > i) { out.push(kids.slice(i, j + 1)); break; }
        }
      }
    }
    return out.filter((run) => run.every((e) => !rowOf.has(e)));
  }
  function match() {
    if (!D) return;
    for (const [id, list] of els) { const keep = list.filter((e) => e.isConnected); if (keep.length) els.set(id, keep); else els.delete(id); }
    const todo = rows.filter((r) => !els.has(r.id));
    if (!todo.length) return;
    const all = [...D.body.querySelectorAll('*')].filter((e) => !e.closest('script,style'));
    const txt = new Map(all.map((e) => [e, strip(e.textContent)]));
    const groups = new Map();
    for (const r of todo) { const k = strip(r.text); groups.set(k, [...(groups.get(k) || []), r]); }
    let found = false;
    for (const [t, rs] of groups) {
      let hits = all.filter((e) => txt.get(e) === t && !rowOf.has(e));
      hits = hits.filter((e) => !hits.some((o) => o !== e && e.contains(o))).map((e) => [e]);   // the deepest
      let run = false;
      if (!hits.length) { hits = sibRuns(all, txt, t); run = hits.length > 0; }                  // a line set as two elements
      if (!hits.length) {                                                                       // a line that ends inside a longer one
        let pre = all.filter((e) => !rowOf.has(e) && txt.get(e).startsWith(t) && txt.get(e).length <= t.length * 2);
        pre = pre.filter((e) => !pre.some((o) => o !== e && e.contains(o)));
        hits = pre.map((e) => [e]);
      }
      if (!hits.length) continue;
      // one row: every place it shows (139's callouts are on the page and in the phone's list); rows that share
      // their words (138's newcomer and her tile) take the places in reading order, one each
      const give = rs.length === 1 ? [hits.flat()] : rs.map((_, i) => hits[i] || null);
      rs.forEach((r, i) => { const list = give[i]; if (!list) return; if (run) runs.add(r.id); els.set(r.id, list); list.forEach((e) => { rowOf.set(e, r.id); e.setAttribute('data-w141', r.quoted ? 'q' : 'row'); }); found = true; });
    }
    if (found) paint();
  }
  // a row can show new words in place only if each of its elements is one plain text node the page never rewrites
  const runs = new Set();                // rows shown as two or more elements side by side: never swapped
  const swappable = (id) => !live.has(id) && !runs.has(id) && (els.get(id) || []).every((e) => e.childNodes.length === 1 && e.firstChild.nodeType === 3 && !touched.has(e));
  const mode = (id) => (swappable(id) ? 'swap' : 'mark');

  // ---- marks and the preview ------------------------------------------------------------------------
  function paint() {
    if (!D) return;
    let moved = false;
    for (const r of rows) {
      const list = els.get(r.id); if (!list) continue;
      const v = st.view(r.id), w = st.words(r.id);
      const swap = swappable(r.id);
      for (const e of list) {
        e.toggleAttribute('data-w141-saved', !!v && !r.quoted);
        if (!swap) continue;
        if (!orig.has(e)) orig.set(e, e.textContent);
        const want = S.preview && w != null ? w : orig.get(e);
        if (e.textContent !== want) { ours.set(e, want); e.textContent = want; moved = true; }
      }
    }
    if (moved) W.dispatchEvent(new W.Event('resize'));   // the page lays itself out again around the new words
    paintStatus();
  }
  function unswap(id) { for (const e of els.get(id) || []) if (orig.has(e) && e.textContent !== orig.get(e)) { ours.set(e, orig.get(e)); e.textContent = orig.get(e); } }

  // ---- what is under a finger -------------------------------------------------------------------------
  function shown(e) {
    let o = 1;
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const c = W.getComputedStyle(x); if (c.display === 'none' || c.visibility === 'hidden') return false; o *= +c.opacity; }
    return o > 0.5;
  }
  function hit(x, y) {
    let best = null, area = Infinity;
    for (const [id, list] of els) for (const e of list) {
      const rs = [...e.getClientRects()];
      if (!rs.some((r) => x >= r.left - 6 && x <= r.right + 6 && y >= r.top - 6 && y <= r.bottom + 6)) continue;
      if (!shown(e)) continue;
      const a = rs.reduce((s, r) => s + r.width * r.height, 0);
      if (a < area) { area = a; best = { id, e }; }
    }
    return best;
  }
  // for the check: every row that can be tapped right now, and a point that reaches it
  function probe() {
    const out = {}, H = W.innerHeight, Wd = W.innerWidth;
    for (const [id, list] of els) for (const e of list) for (const r of e.getClientRects()) {
      const x = r.left + Math.min(r.width / 2, 20), y = r.top + r.height / 2;
      if (x < 2 || y < 2 || x > Wd - 2 || y > H - 2 || out[id]) continue;
      const h = hit(x, y);
      if (h && h.id === id) out[id] = [Math.round(x), Math.round(y)];
    }
    return out;
  }

  // ---- the sheet --------------------------------------------------------------------------------------
  function closeSheet() {
    if (!S.open) return;
    for (const e of els.get(S.open) || []) e.removeAttribute('data-w141-on');
    S.open = null; sheet.hidden = true; $('sbody').replaceChildren();
    paint();
  }
  function openSheet(id, e) {
    closeSheet();
    const r = st.byId[id];
    S.open = id;
    for (const x of els.get(id) || []) x.setAttribute('data-w141-on', '');
    $('slabel').textContent = r.label + (r.placeholder ? ' · placeholder' : '');
    $('snow').textContent = (r.quoted ? '' : 'On the page: ') + r.text;
    const body = $('sbody');
    body.replaceChildren();
    if (r.quoted) { const q = document.createElement('p'); q.className = 'sq'; q.textContent = 'Quoted, not ours: ' + r.quoted + '. It stays as it is.'; body.append(q); }
    else body.append(editor(st, id, closeSheet));
    // the sheet goes where it does not cover the line: at the bottom, unless the line is in the bottom half
    const fr = frame.getBoundingClientRect(), lr = e.getBoundingClientRect();
    const mid = fr.top + (lr.top + lr.bottom) / 2;
    sheet.classList.toggle('top', mid > fr.top + fr.height / 2);
    sheet.hidden = false;
  }

  // ---- wiring the frame ------------------------------------------------------------------------------
  function attach() {
    W = frame.contentWindow; D = frame.contentDocument;
    if (!D || !D.body) return;
    const css = D.createElement('style');
    css.textContent = '[data-w141]{cursor:pointer}[data-w141][data-w141-hover]{outline:1px dashed rgba(44,53,68,.45);outline-offset:3px}' +
      '[data-w141-saved]{outline:2px solid #E91E7B !important;outline-offset:3px}[data-w141-on]{outline:2px solid #2C3544 !important;outline-offset:3px;background-color:rgba(242,201,74,.28)}';
    D.head.append(css);
    W.addEventListener('click', (ev) => {
      const a = ev.target && ev.target.closest && ev.target.closest('a');
      if (a) { ev.preventDefault(); S.prevented++; }
      const h = hit(ev.clientX, ev.clientY);
      if (h) { ev.preventDefault(); ev.stopPropagation(); openSheet(h.id, h.e); }
    }, true);
    let hov = null;
    W.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      const h = hit(ev.clientX, ev.clientY), list = h ? els.get(h.id) : null;
      if (hov && hov !== list) hov.forEach((e) => e.removeAttribute('data-w141-hover'));
      hov = list; if (list) list.forEach((e) => e.setAttribute('data-w141-hover', ''));
    }, { passive: true });
    let t = 0; const soon = () => { if (!t) t = setTimeout(() => { t = 0; match(); }, 150); };
    W.addEventListener('scroll', soon, { passive: true });
    W.addEventListener('resize', soon);
    new W.MutationObserver((ms) => {
      for (const m of ms) {
        const e = m.type === 'characterData' ? m.target.parentElement : m.target;
        if (!e || e === D.head || (e.closest && e.closest('head'))) continue;
        if (ours.has(e) && e.textContent === ours.get(e)) continue;     // our own preview
        touched.add(e);
        for (let x = e; x && x !== D.body; x = x.parentElement) { const id = rowOf.get(x); if (id && !st.byId[id].quoted && !live.has(id)) { live.add(id); unswap(id); } }
      }
      soon();
    }).observe(D.body, { childList: true, characterData: true, subtree: true });
    S.attached = true;
    match(); paint();
    window.__page141Ready = 1;
  }
  frame.addEventListener('load', () => {
    const t0 = Date.now();
    const wait = () => { let ok = false; try { ok = frame.contentWindow.__ready || Date.now() - t0 > 6000; } catch {} if (ok) attach(); else setTimeout(wait, 100); };
    wait();
  });
  frame.src = '../' + P + '/' + STUDIES[P].page;

  // ---- the bar --------------------------------------------------------------------------------------
  // one switch: your new words in place, or the page's own words
  $('which').addEventListener('click', () => { S.preview = !S.preview; $('which').setAttribute('aria-pressed', String(S.preview)); $('which').textContent = S.preview ? 'Showing your words' : "Showing the page's words"; paint(); });
  $('sdone').addEventListener('click', closeSheet);
  copier(st, NAMES, $('copy'), $('copied'), $('copytext'), (t) => { status.textContent = t; setTimeout(paintStatus, 2500); });
  $('copyclose').addEventListener('click', () => { $('copied').hidden = true; });
  st.on(() => paint());
  paintStatus();
  st.load();
  // how many of this page's lines can only be changed from the list (worked out by shoot.mjs, scrolling the page end to end)
  fetch('report.json', { cache: 'no-store' }).then((r) => r.json()).then((rep) => {
    const lo = rep.pages && rep.pages[P] && rep.pages[P].listOnly;
    if (!lo) return;
    S.listOnly = lo;
    $('found').textContent = lo.length ? lo.length + (lo.length === 1 ? ' line is' : ' lines are') + ' only in the list.' : 'Every line can be tapped here.';
  }).catch(() => {});

  window.__page141 = {
    probe: () => (D ? probe() : {}),
    state: () => ({ open: S.open, preview: S.preview, prevented: S.prevented, href: W ? W.location.href : '', matched: [...els.keys()], modes: Object.fromEntries(rows.filter((r) => els.has(r.id)).map((r) => [r.id, mode(r.id)])), sheetTop: sheet.classList.contains('top'), listOnly: S.listOnly, server: st.S.server }),
    shown: (id) => (els.get(id) || []).map((e) => e.textContent),
    // for the check: does the open sheet cover the line it is editing (its visible parts, in this page's pixels)
    covered: () => { if (!S.open) return null; const f = frame.getBoundingClientRect(), sh = sheet.getBoundingClientRect();
      return (els.get(S.open) || []).filter(shown).some((e) => { const r = e.getBoundingClientRect(), t = f.top + r.top, b = f.top + r.bottom; return t < sh.bottom && b > sh.top; }); },
  };
})();
