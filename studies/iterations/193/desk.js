// Study 193, the writing desk: every line of the case pages Kahran and Divya are finishing, in one place, with the
// real page beside them changing as he types. The pages are never changed: his words are put into the page in its
// frame, at runtime, and saved to studies/words-desk/notes.json through note.cjs (the file 141's and 144's desks share).
//   pages.json   the pages and their variants          lines.json  every line: where it is (a selector per file), whose
//   seek.js      finds where on a scroll-driven page a line is shown, and goes there
//   options.json words offered for a row; a row whose words differ from the page's, or that has options, gets a
//                dropdown: the page's words, his own, each option (picking one saves it as typing does)
//                his versions (tried-193.json, 10 Dec) are kept per row and listed there too, under "Yours"
//   pages.json's hide: a section of a page the preview does not show (In plain words, removed 10 Dec); no row for it
//   pages.json's dress: a small block of CSS the preview adds to a page (XTDB's first panel, 14 Dec); rows unchanged
//   drafts.json  the words Claude saved for him through the API on 10 Dec (14 Dec): a placeholder row still holding one
//                of them, or nothing, that he has not ticked (seen-193.json) or worked on (tried-193.json) is "to look at"
// Wide: the lines on the left, the page on the right. Typing in a row changes that line in the page at once; focusing a
// row takes the page to where that line is shown; clicking a line in the page focuses its row. Phone (760 and under):
// the page fills the screen; tapping a line opens it in a sheet (144's edit-on-the-page); Lines shows the list.
// Saving: each row is sent a moment after typing stops, and on leaving it. Until the server has it, the row's words are
// kept in this browser (localStorage) and the row says "not saved"; they are sent again when the desk next opens.
(() => {
  const API = '/api/study-193/note', NOTES = '../../words-desk/notes.json', KEY = 'study-193-drafts', MAX = 2000;
  const TRIED = '/api/study-193/tried', TRIEDF = '../../words-desk/tried-193.json';
  const SEEN = '/api/study-193/seen', SEENF = '../../words-desk/seen-193.json', SEENKEY = 'study-193-seen';
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const phone = () => matchMedia('(max-width:760px)').matches;
  const S = { pages: [], lines: [], byId: {}, opts: {}, saved: {}, drafts: {}, sending: {}, failed: {}, tried: {}, picked: {}, server: null, page: null, file: null, focus: null, owed: false,
    claude: {}, seen: {}, seenOwe: {}, seenFail: {}, look: false };
  const timers = {}, inputs = {};          // row id -> save timer; row id -> its textareas (the list's and the sheet's)

  // ---- the state of a row -----------------------------------------------------------------------------
  try { S.drafts = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { S.drafts = {}; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S.drafts)); } catch {} };
  const cur = (id) => S.drafts[id] || S.saved[id] || null;
  const words = (id) => { const v = cur(id); return v && typeof v.text === 'string' ? v.text : null; };   // null: the page's own words
  const noteOf = (id) => (cur(id) || {}).note || '';
  const owed = (id) => S.byId[id].kind === 'ph' && words(id) == null;
  const want = (id) => { const d = S.drafts[id]; if (!d) return undefined; const o = {}; if (d.text != null && d.text.trim() && d.text !== S.byId[id].text) o.text = d.text; if (d.note && d.note.trim()) o.note = d.note; return Object.keys(o).length ? o : null; };
  const state = (id) => (S.sending[id] ? 'saving' : id in S.drafts ? 'not saved' : S.saved[id] ? 'saved' : '');
  // to look at (Kahran, 14 Dec): a placeholder row he has not ticked, not worked on (tried-193.json), and that holds
  // nothing, or exactly the words Claude saved for it (drafts.json) with no note. His and Divya's rows never are.
  const look = (id) => { const l = S.byId[id]; if (!l || l.kind !== 'ph' || S.seen[id] || (S.tried[id] || []).length) return false;
    const v = cur(id); return !v || (typeof v.text === 'string' && v.text === S.claude[id] && !noteOf(id)); };
  // "Looks good": a tick in seen-193.json through note.cjs; until the server has it, it is kept in this browser and the row says "not saved"
  const keepSeen = () => { try { localStorage.setItem(SEENKEY, JSON.stringify(S.seenOwe)); } catch {} };
  function tick(id, on) {
    if (on) S.seen[id] = new Date().toISOString(); else delete S.seen[id];
    S.seenOwe[id] = on; keepSeen(); delete S.seenFail[id];
    paintRow(id); paintCounts(); sendSeen(id);
  }
  async function sendSeen(id) {
    if (!(id in S.seenOwe)) return;
    const on = S.seenOwe[id];
    try {
      const r = await fetch(SEEN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ row: id, on }) });
      if (!r.ok) throw new Error('the server said ' + r.status);
      const back = await r.json();
      if (S.seenOwe[id] === on) { delete S.seenOwe[id]; if (back.seen) S.seen[id] = back.seen; }
      delete S.seenFail[id]; keepSeen();
    } catch (e) { S.seenFail[id] = e.message.startsWith('the server') ? e.message : 'no answer from the server'; }
    paintRow(id); paintCounts();
  }

  async function send(id) {
    clearTimeout(timers[id]);
    if (!(id in S.drafts) || S.sending[id]) return;
    if (S.server === false) { S.failed[id] = 'no studies server'; paintRow(id); return; }
    const sent = JSON.stringify(S.drafts[id]), save = want(id);
    S.sending[id] = true; paintRow(id);
    try {
      const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ row: id, save }) });
      if (!r.ok) throw new Error('the server said ' + r.status);
      const back = await r.json();
      if (back.saved) S.saved[id] = back.saved; else delete S.saved[id];
      if (JSON.stringify(S.drafts[id]) === sent) delete S.drafts[id];       // typed again while it was going: keep the newer words
      delete S.failed[id]; keep(); S.server = true;
    } catch (e) { S.failed[id] = e.message.startsWith('the server') ? e.message : 'no answer from the server'; }
    S.sending[id] = false;
    paintRow(id); paintCounts();
    if (id in S.drafts && !S.failed[id]) later(id);
  }
  const later = (id, ms = 700) => { clearTimeout(timers[id]); timers[id] = setTimeout(() => send(id), ms); };
  function edit(id, field, value) {
    const d = S.drafts[id] || { text: words(id) ?? S.byId[id].text, note: noteOf(id) };
    d[field] = value;
    S.drafts[id] = d; keep(); delete S.failed[id];
    if (field === 'text') apply(id);
    for (const t of inputs[id] || []) if (t.dataset.f === field && t !== document.activeElement) t.value = value;
    paintRow(id); paintCounts();
    later(id);
  }
  function clearRow(id, keepNote, quiet) {
    if (!quiet) leave(id);
    const note = keepNote ? noteOf(id) : '';
    S.drafts[id] = { text: S.byId[id].text, note }; keep();
    for (const t of inputs[id] || []) t.value = t.dataset.f === 'text' ? S.byId[id].text : note;
    apply(id); paintRow(id); paintCounts(); send(id);
  }

  // ---- the choices (options.json): where his words differ from the page's, or where there are options ----
  // His versions (Kahran, 10 Dec: "when I do multiple options please keep adding them as dropdowns"): a wording counts
  // when he LEAVES it (the words field loses focus, he picks something else, he clears the row) while the row held words
  // of his own: not the page's, not an offered option as it was. Never on a keystroke or an autosave, so a half-typed
  // fragment is not kept. They go to tried-193.json through note.cjs; a failed write never touches the row's own save:
  // the change waits here (owe) and is sent with the next one.
  const owe = []; let posting = false;
  async function flush() {
    if (posting) return; posting = true;
    while (owe.length) {
      try { const r = await fetch(TRIED, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(owe[0]) }); if (!r.ok) throw new Error(); owe.shift(); }
      catch { break; }
    }
    posting = false;
  }
  function remember(id, text, add) {
    let l = (S.tried[id] || []).filter((x) => x !== text);
    if (add) l = [...l, text].slice(-12);
    if (l.length) S.tried[id] = l; else delete S.tried[id];
    owe.push({ row: id, [add ? 'add' : 'drop']: text }); flush();
  }
  function leave(id) {
    const l = S.byId[id], w = words(id);
    if (!l || l.kind === 'q' || w == null || !w.trim() || w === l.text || w.length > MAX) return;
    if ((S.opts[id] || []).some((o) => o && o.text === w)) return;          // an offered option as it was: listed already
    if ((S.tried[id] || []).slice(-1)[0] === w && !owe.length) return;    // already the newest
    remember(id, w, true);
  }
  const cut = (t) => (t.length > 64 ? t.slice(0, 63).trimEnd() + '…' : t);
  function choices(id) {
    const l = S.byId[id]; if (!l || l.kind === 'q') return [];
    const opts = (S.opts[id] || []).filter((o) => o && typeof o.text === 'string' && o.text.trim() && o.text !== l.text);
    const w = words(id), changed = w != null && w !== l.text, offered = (t) => opts.some((o) => o.text === t);
    const earlier = (S.tried[id] || []).filter((t) => t !== w && t !== l.text && !offered(t)).reverse();
    if (!changed && !opts.length && !earlier.length) return [];
    const out = [];
    if (changed && !offered(w)) out.push({ text: w, group: 'Yours', label: 'Your own words: ' + (w ? cut(w) : '(empty)') });
    for (const t of earlier) out.push({ text: t, group: 'Yours', earlier: true, label: cut(t) });
    for (const o of opts) out.push({ text: o.text, group: 'Offered', label: cut(o.text) + (o.why ? ' · ' + o.why : '') });
    out.push({ text: l.text, page: true, group: 'The page', label: l.text ? 'As on the page: ' + cut(l.text) : 'Empty, as on the page' });
    return out;
  }
  function paintChoices(sel, id) {
    const cs = choices(id), now = words(id) ?? S.byId[id].text;
    sel.hidden = !cs.length;
    const sig = JSON.stringify(cs.map((c) => c.group + '|' + c.label));
    if (sel.dataset.sig !== sig) {
      sel.dataset.sig = sig; const gs = [];
      cs.forEach((c, i) => { let g = gs[gs.length - 1]; if (!g || g.label !== c.group) { g = el('optgroup'); g.label = c.group; gs.push(g); } const o = el('option', '', c.label); o.value = String(i); g.append(o); });
      sel.replaceChildren(...gs);
    }
    const at = cs.findIndex((c) => c.text === now);
    if (at >= 0) sel.value = String(at);
    // "forget this version": only while the words showing are one of his earlier versions, just picked from the list
    const fg = sel.parentElement && sel.parentElement.querySelector('button.forget');
    if (fg) fg.hidden = !(S.picked[id] && S.picked[id].text === now && (S.tried[id] || []).includes(now));
  }
  function choose(id, i) {
    const c = choices(id)[i]; if (!c) return;
    const before = words(id);
    leave(id);                                    // the wording it replaces is kept
    if (c.page) clearRow(id, true, true); else edit(id, 'text', c.text);
    if (c.earlier) S.picked[id] = { text: c.text, before }; else delete S.picked[id];
    paintRow(id);
  }
  // forget the earlier version he just picked: out of the list and the file, and the row back to what it replaced
  function forget(id) {
    const p = S.picked[id], w = words(id); if (!p || p.text !== w) return;
    delete S.picked[id];
    remember(id, w, false);
    if (p.before != null && p.before !== S.byId[id].text) edit(id, 'text', p.before); else clearRow(id, true, true);
  }

  // ---- the rows ---------------------------------------------------------------------------------------
  const rowsOf = (file) => S.lines.filter((l) => l.at[file]);
  const pageRows = (p) => S.lines.filter((l) => l.page === p.id);
  function editor(l, inSheet) {
    const box = el('div', 'ed');
    if (l.kind === 'q') { box.append(el('p', 'qt', l.text)); return box; }
    const t = el('textarea', 'words'); t.dataset.f = 'text'; t.dataset.row = l.id; t.rows = 1; t.maxLength = MAX;
    t.value = words(l.id) ?? l.text;
    t.setAttribute('aria-label', l.label);
    const n = el('textarea', 'note'); n.dataset.f = 'note'; n.dataset.row = l.id; n.rows = 1; n.maxLength = MAX; n.placeholder = 'Note';
    n.value = noteOf(l.id); n.classList.toggle('has', !!n.value);
    n.setAttribute('aria-label', 'Note on ' + l.label);
    const sel = el('select', 'opts'); sel.hidden = true; sel.setAttribute('aria-label', 'Words for ' + l.label);
    sel.addEventListener('change', () => choose(l.id, +sel.value));
    sel.addEventListener('focus', () => focusRow(l.id, { from: inSheet ? 'sheet' : 'list' }));
    const fg = el('button', 'forget', 'forget this version'); fg.type = 'button'; fg.hidden = true;
    fg.addEventListener('click', () => forget(l.id));
    const was = el('p', 'was');
    const acts = el('div', 'acts'), clear = el('button', '', 'Page\'s words'); clear.type = 'button';
    acts.append(clear);
    for (const x of [t, n]) {
      (inputs[l.id] ||= new Set()).add(x);
      x.addEventListener('input', () => edit(l.id, x.dataset.f, x.value));
      x.addEventListener('focus', () => focusRow(l.id, { from: inSheet ? 'sheet' : 'list' }));
      x.addEventListener('blur', () => { if (l.id in S.drafts) send(l.id); if (x.dataset.f === 'text') leave(l.id); });
    }
    clear.addEventListener('click', () => clearRow(l.id));
    const lk = el('div', 'lk');
    if (l.kind === 'ph') {
      const ok = el('button', 'good', 'Looks good'); ok.type = 'button'; ok.addEventListener('click', () => tick(l.id, true));
      const un = el('button', 'undo', 'Undo'); un.type = 'button'; un.addEventListener('click', () => tick(l.id, false));
      lk.append(ok, el('span', 'lkd', 'looked'), un, el('span', 'tag st nos'));
    }
    box.append(t, sel, fg, n, was, acts, lk);
    return box;
  }
  function rowEl(l) {
    const li = el('li', 'row k-' + l.kind + (l.blurb ? ' end' : '')); li.id = 'r-' + l.id; li.dataset.id = l.id;
    const head = el('div', 'head');
    head.append(el('span', 'lab', l.label), el('span', 'tag w', l.kind === 'q' ? 'quoted · ' + l.whose : l.whose), el('span', 'tag st'), el('span', 'tag tl', 'to look at'));
    li.append(head, editor(l, false));
    li.addEventListener('pointerdown', (e) => { if (!e.target.closest('textarea,button,select')) focusRow(l.id, { from: 'list' }); });
    return li;
  }
  function paintRow(id) {
    const l = S.byId[id];
    for (const li of document.querySelectorAll('[data-id="' + id + '"]')) {
      const st = li.querySelector('.tag.st'), s = state(id);
      if (st) { st.textContent = s === 'not saved' && S.failed[id] ? 'not saved · ' + S.failed[id] : s; st.classList.toggle('saved', s === 'saved'); }
      li.classList.toggle('done', !owed(id));
      li.dataset.state = s;
      const w = words(id), was = li.querySelector('.was');
      if (was) was.textContent = w != null && w !== l.text ? 'On the page: ' + l.text : '';
      const acts = li.querySelector('.acts');
      if (acts) acts.classList.toggle('has', w != null || !!noteOf(id));
      const n = li.querySelector('textarea.note'); if (n) n.classList.toggle('has', !!n.value);
      const sel = li.querySelector('select.opts'); if (sel) paintChoices(sel, id);
      const tl = look(id), sn = !!S.seen[id];
      li.classList.toggle('tolook', tl); li.classList.toggle('looked', sn);
      const nos = li.querySelector('.lk .nos'); if (nos) nos.textContent = id in S.seenOwe && S.seenFail[id] ? 'not saved · ' + S.seenFail[id] : '';
    }
  }
  const owedIn = (rows) => rows.filter((l) => owed(l.id)).length;
  const lookIn = (rows) => rows.filter((l) => look(l.id)).length;
  function paintCounts() {
    for (const b of document.querySelectorAll('.pick button')) { const rs = pageRows(S.pages.find((p) => p.id === b.dataset.page)), n = owedIn(rs); const s = b.querySelector('.n'); s.textContent = n; s.classList.toggle('z', !n);
      const k = lookIn(rs), t = b.querySelector('.tl'); t.textContent = k ? k + ' to look at' : ''; }
    for (const b of document.querySelectorAll('.vars button')) { const n = owedIn(rowsOf(b.dataset.file)); const s = b.querySelector('.n'); s.textContent = n; s.classList.toggle('z', !n); }
    for (const o of $('psel').options) { const p = S.pages.find((x) => x.id === o.value), k = lookIn(pageRows(p)); o.textContent = p.title + ' · ' + owedIn(pageRows(p)) + (k ? ' · ' + k + ' to look at' : ''); }
    for (const o of $('vsel').options) o.textContent = o.dataset.name + ' · ' + owedIn(rowsOf(o.value));
    const rows = rowsOf(S.file), unsaved = Object.keys(S.drafts).length;
    let s = owedIn(rows) + ' owed · ' + rows.filter((l) => words(l.id) != null).length + ' changed · ' + lookIn(rows) + ' to look at';
    if (S.server === false) s += ' · not saved to disk: no studies server; kept in this browser';
    else if (unsaved) s += ' · ' + unsaved + ' not saved';
    else if (S.server) s += ' · saved';
    for (const x of [$('status'), $('pstatus')]) { x.textContent = s; x.classList.toggle('warn', S.server === false || unsaved > 0); }
  }

  // ---- the page picker --------------------------------------------------------------------------------
  function paintPicker() {
    const nav = $('pick'); nav.replaceChildren();
    const psel = $('psel'); psel.replaceChildren();
    for (const cat of [...new Set(S.pages.map((p) => p.cat))]) {
      nav.append(el('h2', '', cat));
      const og = el('optgroup'); og.label = cat; psel.append(og);
      for (const p of S.pages.filter((x) => x.cat === cat)) {
        const b = el('button'); b.type = 'button'; b.dataset.page = p.id;
        b.append(el('span', '', p.title), el('span', 'n'), el('span', 'tl'));
        b.addEventListener('click', () => open(p.id));
        nav.append(b);
        const o = el('option', '', p.title); o.value = p.id; og.append(o);
      }
    }
    psel.addEventListener('change', () => open(psel.value));
    $('vsel').addEventListener('change', () => open(S.page.id, $('vsel').value));
  }
  function open(pageId, file) {
    const p = S.pages.find((x) => x.id === pageId) || S.pages[0];
    file = p.files.some(([f]) => f === file) ? file : p.files[0][0];
    if (S.page === p && S.file === file) return;
    if (S.focus) leave(S.focus);
    for (const id of Object.keys(S.drafts)) if (S.byId[id] && S.byId[id].page === (S.page && S.page.id)) send(id);
    S.page = p; S.file = file; S.focus = null; closeSheet();
    try { localStorage.setItem('study-193-at', JSON.stringify([p.id, file])); } catch {}
    history.replaceState(null, '', '#' + p.id + (p.files.length > 1 ? '/' + file.split('/')[1].replace('.html', '') : ''));
    for (const b of document.querySelectorAll('.pick button')) b.setAttribute('aria-current', String(b.dataset.page === p.id));
    $('psel').value = p.id;
    const vars = $('vars'); vars.replaceChildren();
    const vsel = $('vsel'); vsel.replaceChildren(); vsel.hidden = p.files.length < 2;
    if (p.files.length > 1) for (const [f, name] of p.files) {
      const b = el('button'); b.type = 'button'; b.dataset.file = f; b.setAttribute('aria-pressed', String(f === file));
      b.append(el('span', '', name), el('span', 'n')); b.addEventListener('click', () => open(p.id, f)); vars.append(b);
      const o = el('option', '', name); o.value = f; o.dataset.name = name; vsel.append(o);
    }
    vsel.value = file;
    for (const k of Object.keys(inputs)) delete inputs[k];
    $('rows').replaceChildren(...rowsOf(file).map(rowEl));
    rowsOf(file).forEach((l) => paintRow(l.id));
    paintCounts();
    load(file);
  }

  // ---- the page in its frame --------------------------------------------------------------------------
  const frame = $('frame');
  const F = { W: null, D: null, els: new Map(), orig: new Map(), live: new Set(), mo: null, file: null, ready: false };
  const strip = (t) => String(t).normalize('NFC').replace(/\s+/g, '');
  function load(file) {
    F.ready = false; F.file = file; F.els = new Map(); F.orig = new Map(); F.live = new Set(); if (F.mo) F.mo.disconnect();
    frame.onload = () => {
      const t0 = Date.now();
      const wait = () => { let ok = false; try { const d = frame.contentDocument; ok = frame.contentWindow.__ready || (!d.querySelector('script') && d.fonts.status === 'loaded') || Date.now() - t0 > 8000; } catch {} if (ok && F.file === file) attach(); else if (F.file === file) setTimeout(wait, 80); };
      wait();
    };
    frame.src = '../' + file;
  }
  function els(id) {
    const l = S.byId[id], at = l && l.at[F.file];
    if (!at || !F.D) return [];
    let list = F.els.get(id);
    if (!list || list.some((e) => !e.isConnected)) {
      list = [at.sel, ...(at.also || [])].map((s) => F.D.querySelector(s)).filter(Boolean);
      F.els.set(id, list);
      list.forEach((e) => e.setAttribute('data-d193-row', id));
    }
    return list;
  }
  // the closing section, where the page has none: 191's form (who, what, in short, what came of it, the tag), in this page only
  function appendEnd() {
    appendHome();
    const rows = rowsOf(F.file).filter((l) => l.appended && !l.appended.startsWith('home'));
    if (!rows.length) return;
    const D = F.D, css = D.createElement('style');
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
      const dd = D.createElement('dd'); dd.setAttribute('data-d193', k); dd.textContent = (rows.find((l) => l.appended === k) || {}).text || '';
      d.append(dt, dd); dl.append(d);
    }
    const tag = D.createElement('p'); tag.setAttribute('data-d193', 'tag'); tag.textContent = (rows.find((l) => l.appended === 'tag') || {}).text || '';
    sec.append(dl, tag);
    const before = D.querySelector('body > .on, body > .hi, body > .foot');
    if (before) before.before(sec); else D.body.append(sec);
  }
  // the homepage block (10 Dec): the desk's own neutral block at the very end of the page, after everything, so the words
  // can be written beside their page; not a design for the homepage's Work section (that is open, and Divya's).
  // Divya's ask: a question, three real options, the visitor picks one, and the line says what we did ("We chose this one"
  // on ours, theirs kept selected). An empty row shows nothing (an empty row being edited shows an empty box); with no
  // options written the block is the title and the line, as before. Before a choice the line is hidden, once there is an option.
  // The options' order is fixed per page and not always ours first: HOME_ORDERS[homeOrder(page id)], a sum of the id's char codes mod 6.
  const HOME_ORDERS = [['ours', 'alt1', 'alt2'], ['ours', 'alt2', 'alt1'], ['alt1', 'ours', 'alt2'], ['alt1', 'alt2', 'ours'], ['alt2', 'ours', 'alt1'], ['alt2', 'alt1', 'ours']];
  const homeOrder = (id) => HOME_ORDERS[[...id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 6];
  function appendHome() {
    const rs = rowsOf(F.file), l = rs.find((x) => x.appended === 'home');
    if (!l) return;
    const D = F.D, css = D.createElement('style');
    css.textContent = '[data-d193-home]{margin:clamp(40px,8vh,90px) 0 0;padding:clamp(24px,5vh,48px) clamp(16px,4vw,60px) clamp(36px,7vh,80px);border-top:1.5px dashed rgba(44,53,68,.4);font-family:inherit;color:inherit;text-align:left}' +
      '[data-d193-home] small{display:block;margin:0 0 12px;font-size:15px;opacity:.7}[data-d193-home] b{display:block;font-size:17px;font-weight:600;margin:0 0 4px}' +
      '[data-d193-home] p{margin:0;max-width:60ch;min-height:1.4em;font-size:17px;line-height:1.4}[data-d193-home] .hq{margin:8px 0 12px;font-weight:600}' +
      '[data-d193-home] .ho{display:flex;flex-direction:column;gap:8px;max-width:60ch;margin:0 0 14px}[data-d193-home] .ho>div{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}' +
      '[data-d193-home] .ho button{flex:1 1 16em;min-width:0;min-height:44px;padding:10px 14px;font:inherit;font-size:16px;line-height:1.3;color:inherit;text-align:left;background:transparent;border:1.5px solid rgba(44,53,68,.4);border-radius:6px;cursor:pointer}' +
      '[data-d193-home] .ho button[aria-pressed=true]{border-color:currentColor;box-shadow:inset 0 0 0 1.5px currentColor;font-weight:600}' +
      '[data-d193-home] .mark{display:none;font-size:15px;font-weight:600}[data-d193-home].chosen .ours .mark{display:inline}' +
      '[data-d193-home] .again{display:none;min-height:44px;padding:0 4px;margin:12px 0 0;font:inherit;font-size:16px;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer}[data-d193-home].chosen .again{display:inline-block}' +
      '[data-d193-home] [data-d193]:empty:not([data-d193-on]),[data-d193-home] .ho>div:has(>button:empty:not([data-d193-on])){display:none}' +
      '[data-d193-home]:has(.ho button:not(:empty)):not(.chosen) [data-d193="home"]:not([data-d193-on]){display:none}';
    D.head.append(css);
    const sec = D.createElement('aside'); sec.setAttribute('data-d193-home', ''); sec.setAttribute('aria-label', 'On the homepage, the desk\'s preview');
    const lab = D.createElement('small'); lab.textContent = 'On the homepage';
    const t = D.createElement('b'); t.textContent = S.page.title;
    const word = (k) => (rs.find((x) => x.appended === k) || {}).text || '';
    const q = D.createElement('p'); q.className = 'hq'; q.setAttribute('data-d193', 'home-q'); q.textContent = word('home-q');
    const opts = D.createElement('div'); opts.className = 'ho'; opts.setAttribute('role', 'group');
    for (const k of homeOrder(S.page.id)) {
      const d = D.createElement('div'); if (k === 'ours') d.className = 'ours';
      const b = D.createElement('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('aria-pressed', 'false'); b.setAttribute('data-d193', 'home-' + k); b.textContent = word('home-' + k);
      b.addEventListener('click', () => homePick(k));
      const m = D.createElement('span'); m.className = 'mark'; m.textContent = 'We chose this one';
      d.append(b, m); opts.append(d);
    }
    const p = D.createElement('p'); p.setAttribute('data-d193', 'home'); p.textContent = l.text;
    const again = D.createElement('button'); again.type = 'button'; again.className = 'again'; again.textContent = 'Again';
    again.addEventListener('click', () => homePick(null));
    sec.append(lab, t, q, opts, p, again);
    D.body.append(sec);
  }
  // a pick in the homepage block (null: back to before the choice)
  function homePick(k) {
    const sec = F.D && F.D.querySelector('[data-d193-home]'); if (!sec) return;
    sec.classList.toggle('chosen', !!k);
    if (k) sec.dataset.pick = k; else delete sec.dataset.pick;
    for (const b of sec.querySelectorAll('.ho button')) b.setAttribute('aria-pressed', String(b.dataset.k === k));
  }
  function attach() {
    F.W = frame.contentWindow; F.D = frame.contentDocument;
    const D = F.D;
    const css = D.createElement('style');
    css.textContent = '[data-d193-row]{cursor:text}[data-d193-on]{outline:2px solid #2C3544 !important;outline-offset:3px;background-color:rgba(242,201,74,.28) !important}[data-d193-changed]{outline:2px solid #E91E7B;outline-offset:3px}';
    D.head.append(css);
    // a section the desk does not show (pages.json hide; 10 Dec, In plain words removed): hidden in the preview only, the page is frozen
    if (S.page.hide) { const h = D.createElement('style'); h.setAttribute('data-d193-hide', S.page.hide.why); h.textContent = S.page.hide.sel + '{display:none!important}'; D.head.append(h); }
    // a look the preview adds (pages.json dress; 14 Dec, XTDB's client line as a pull quotation, Kahran's ask, Divya's to judge): preview only
    if (S.page.dress) { const h = D.createElement('style'); h.setAttribute('data-d193-dress', S.page.dress.why); h.textContent = S.page.dress.css; D.head.append(h); }
    appendEnd();
    rowsOf(F.file).forEach((l) => els(l.id));
    // the page's own script rewriting a line (143's count): that line is only marked, never swapped
    F.mo = new F.W.MutationObserver((ms) => {
      for (const m of ms) {
        const e = m.type === 'characterData' ? m.target.parentElement : m.target;
        for (let x = e; x && x.nodeType === 1; x = x.parentElement) { const id = x.getAttribute('data-d193-row'); if (id && S.byId[id] && !F.live.has(id)) { F.live.add(id); unswap(id); } }
      }
    });
    for (const l of rowsOf(F.file)) if (l.live) F.live.add(l.id);
    F.mo.observe(D.body, { childList: true, characterData: true, subtree: true });
    rowsOf(F.file).forEach((l) => apply(l.id, true));
    F.mo.takeRecords();
    F.W.dispatchEvent(new F.W.Event('resize'));
    D.addEventListener('click', (ev) => {
      if (ev.target.closest && ev.target.closest('a')) ev.preventDefault();
      if (ev.detail === 0) return;          // a keyboard press on a button (the homepage options): its own, no focus by position
      const h = hit(ev.clientX, ev.clientY);
      if (h) {
        ev.preventDefault(); ev.stopPropagation(); focusRow(h, { from: 'page' });
        // a click on an option in the homepage block focuses its row AND chooses it, as a visitor's would
        const k = S.byId[h].appended; if (/^home-(ours|alt1|alt2)$/.test(k || '')) homePick(k.slice(5));
      }
    }, true);
    F.ready = true;
    window.__desk193.ready = F.file;
    if (S.focus) focusRow(S.focus, { from: 'load' });
  }
  function unswap(id) { for (const e of els(id)) if (F.orig.has(e)) { e.innerHTML = F.orig.get(e); F.orig.delete(e); } }
  // a line's words into the page: the element's words replaced (its inner marks, an underline, go while new words show)
  function apply(id, quiet) {
    if (!F.D || !S.byId[id] || !S.byId[id].at[F.file]) return;
    const w = words(id), list = els(id);
    for (const e of list) e.toggleAttribute('data-d193-changed', w != null);
    if (F.live.has(id) || S.byId[id].kind === 'q') return;
    let moved = false;
    for (const e of list) {
      if (w != null) { if (!F.orig.has(e)) F.orig.set(e, e.innerHTML); if (e.textContent !== w) { e.textContent = w; moved = true; } }
      else if (F.orig.has(e)) { e.innerHTML = F.orig.get(e); F.orig.delete(e); moved = true; }
    }
    if (F.mo) F.mo.takeRecords();
    if (moved && !quiet) { clearTimeout(apply.t); apply.t = setTimeout(() => { F.W.dispatchEvent(new F.W.Event('resize')); if (F.mo) F.mo.takeRecords(); }, 120); }
  }
  // what is under a click: the smallest line shown there (the pages stack faded lines over shown ones)
  function hit(x, y) {
    let best = null, area = Infinity;
    for (const l of rowsOf(F.file)) for (const e of els(l.id)) {
      const rs = [...e.getClientRects()];
      if (!rs.some((r) => x >= r.left - 4 && x <= r.right + 4 && y >= r.top - 4 && y <= r.bottom + 4)) continue;
      if (D193.seen(F.W, e) <= 0) continue;
      const a = rs.reduce((s, r) => s + r.width * r.height, 0);
      if (a < area) { area = a; best = l.id; }
    }
    return best;
  }

  // ---- focus: the row and the page follow each other --------------------------------------------------
  let seeking = Promise.resolve(), want1 = null;
  function focusRow(id, { from } = {}) {
    const l = S.byId[id]; if (!l) { S.focus = null; return; }
    const same = S.focus === id && from !== 'load';
    S.focus = id;
    for (const li of document.querySelectorAll('.row.on')) if (li.dataset.id !== id) li.classList.remove('on');
    const li = $('r-' + id); if (li) li.classList.add('on');
    if (F.D) { for (const e of F.D.querySelectorAll('[data-d193-on]')) e.removeAttribute('data-d193-on'); els(id).forEach((e) => e.setAttribute('data-d193-on', '')); }
    // the homepage line is shown after a choice: focusing it shows the block chosen (ours), so the line being edited is seen
    if (F.D && l.appended === 'home' && !F.D.querySelector('[data-d193-home].chosen')) homePick('ours');
    if (from === 'page') {
      if (phone() && !document.body.classList.contains('lines')) { openSheet(id); return; }
      if (li) { li.scrollIntoView({ block: 'nearest' }); const t = li.querySelector('textarea.words'); if (t && document.activeElement !== t) t.focus({ preventScroll: true }); }
      return;
    }
    if (same || !F.ready) return;
    want1 = id;
    const target = l.seekWith ? l.seekWith : id, hint = l.at[F.file] && l.at[F.file][F.W.innerWidth <= 760 ? 'phone' : 'wide'];
    seeking = seeking.then(async () => {
      if (want1 !== id || !F.ready) return;
      window.__desk193.seeking = id;
      const list = els(target);
      // a seek on a frame that is swapped under it may throw: the next seek still runs
      try {
        const score = l.appended ? await D193.seek(F.W, list, null) : await D193.seek(F.W, list, l.seekWith ? (S.byId[target].at[F.file] || {})[F.W.innerWidth <= 760 ? 'phone' : 'wide'] : hint);
        window.__desk193.seen[id] = score;
      } catch (e) { /* the page it was seeking is gone */ }
      window.__desk193.seeking = null;
    });
  }

  // ---- phone: the sheet -----------------------------------------------------------------------------
  function openSheet(id) {
    const l = S.byId[id];
    $('slabel').textContent = l.label;
    const body = $('sbody'); body.replaceChildren();
    const box = el('div', 'row k-' + l.kind); box.dataset.id = id;
    const head = el('div', 'head'); head.append(el('span', 'lab', l.label), el('span', 'tag w', l.kind === 'q' ? 'quoted · ' + l.whose : l.whose), el('span', 'tag st'), el('span', 'tag tl', 'to look at'));
    box.append(head, editor(l, true)); body.append(box);
    paintRow(id);
    const sh = $('sheet');
    const e = els(id).find((x) => D193.seen(F.W, x) > 0), fr = frame.getBoundingClientRect();
    sh.classList.toggle('top', !!e && fr.top + (e.getBoundingClientRect().top + e.getBoundingClientRect().bottom) / 2 > fr.top + fr.height / 2);
    sh.hidden = false;
  }
  function closeSheet() {
    const sh = $('sheet'); if (sh.hidden) return;
    for (const t of sh.querySelectorAll('textarea')) { inputs[t.dataset.row] && inputs[t.dataset.row].delete(t); }
    const id = sh.querySelector('[data-id]') && sh.querySelector('[data-id]').dataset.id;
    sh.hidden = true; $('sbody').replaceChildren();
    if (id && id in S.drafts) send(id);
  }
  $('sdone').addEventListener('click', closeSheet);
  $('lines').addEventListener('click', () => {
    const on = !document.body.classList.contains('lines');
    document.body.classList.toggle('lines', on); $('lines').setAttribute('aria-pressed', String(on)); closeSheet();
    if (!on && S.focus) { const f = S.focus; S.focus = null; requestAnimationFrame(() => focusRow(f, { from: 'list' })); }
  });
  $('owed').addEventListener('click', () => { S.owed = !S.owed; $('owed').setAttribute('aria-pressed', String(S.owed)); $('rows').classList.toggle('owed', S.owed); });
  $('look').addEventListener('click', () => { S.look = !S.look; $('look').setAttribute('aria-pressed', String(S.look)); $('rows').classList.toggle('look', S.look); });

  // ---- start --------------------------------------------------------------------------------------------
  window.__desk193 = { seen: {}, ready: null, seeking: null,
    state: () => ({ page: S.page && S.page.id, file: S.file, focus: S.focus, server: S.server, saved: S.saved, drafts: S.drafts, failed: S.failed, live: [...F.live] }),
    els: (id) => els(id), words, homePick, tried: () => S.tried, owe: () => owe.length, homeOrder, owed, look, seen: () => S.seen, open, focusRow, hit, apply, choices, opts: () => S.opts,
    shown: (id) => els(id).map((e) => e.textContent),
    // every row of the open file against the page: how many elements its selector finds, whether its words are there, and no element twice
    audit: () => { const seen = new Map(), out = {};
      for (const l of rowsOf(F.file)) { const at = l.at[F.file], sels = [at.sel, ...(at.also || [])];
        const counts = sels.map((s) => { try { return F.D.querySelectorAll(s).length; } catch { return -1; } });
        const es = sels.map((s) => F.D.querySelector(s));
        const text = es.every((e) => e && (l.live || strip(F.orig.has(e) ? (() => { const d = F.D.createElement('div'); d.innerHTML = F.orig.get(e); return d.textContent; })() : e.textContent) === strip(l.text)));
        const shared = es.filter((e) => e && seen.has(e)).map((e) => seen.get(e)); es.forEach((e) => e && seen.set(e, l.id));
        out[l.id] = { counts, text, shared }; }
      return out; } };
  Promise.all([fetch('pages.json').then((r) => r.json()), fetch('lines.json').then((r) => r.json()), fetch('options.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
    fetch('drafts.json', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}))]).then(async ([P, L, O, C]) => {
    S.claude = C && typeof C === 'object' && !Array.isArray(C) ? C : {};
    S.pages = P.pages; S.lines = L; S.byId = Object.fromEntries(L.map((l) => [l.id, l]));
    S.opts = O && O.rows && typeof O.rows === 'object' ? O.rows : {};
    for (const id of Object.keys(S.drafts)) if (!S.byId[id] || S.byId[id].kind === 'q') delete S.drafts[id];
    try {
      let r = await fetch(API + 's', { cache: 'no-store' }).catch(() => null);
      if (r && r.ok) S.server = true; else { r = await fetch(NOTES, { cache: 'no-store' }); S.server = false; }
      const n = await r.json(); S.saved = n && typeof n === 'object' ? n : {};
    } catch { S.server = false; }
    try {   // his versions; without the endpoint (a server started before it), the file as it is
      let r = await fetch(TRIED, { cache: 'no-store' }).catch(() => null);
      if (!r || !r.ok) r = await fetch(TRIEDF, { cache: 'no-store' });
      const t = await r.json();
      for (const [k, v] of Object.entries(t && typeof t === 'object' ? t : {})) if (S.byId[k] && S.byId[k].kind !== 'q' && Array.isArray(v)) S.tried[k] = v.filter((x) => typeof x === 'string' && x.trim());
    } catch {}
    try {   // the rows he has looked at; without the endpoint (a server started before it), the file as it is
      let r = await fetch(SEEN, { cache: 'no-store' }).catch(() => null);
      if (!r || !r.ok) r = await fetch(SEENF, { cache: 'no-store' });
      const t = await r.json();
      for (const [k, v] of Object.entries(t && typeof t === 'object' ? t : {})) if (S.byId[k] && typeof v === 'string') S.seen[k] = v;
    } catch {}
    try { const o = JSON.parse(localStorage.getItem(SEENKEY) || '{}') || {}; for (const [k, v] of Object.entries(o)) if (S.byId[k] && typeof v === 'boolean') { S.seenOwe[k] = v; if (v) S.seen[k] ||= new Date().toISOString(); else delete S.seen[k]; } } catch {}
    // a saved note only counts here if it is for one of this desk's rows (the file also holds 141's and 144's)
    for (const id of Object.keys(S.saved)) if (!S.byId[id]) delete S.saved[id];
    paintPicker();
    const [hp, hv] = location.hash.slice(1).split('/');
    let at = null; try { at = JSON.parse(localStorage.getItem('study-193-at')); } catch {}
    const p = S.pages.find((x) => x.id === hp) ? hp : at ? at[0] : S.pages[0].id;
    const pg = S.pages.find((x) => x.id === p) || S.pages[0];
    open(pg.id, hv ? pg.files.map(([f]) => f).find((f) => f.endsWith('/' + hv + '.html')) : at && at[0] === pg.id ? at[1] : null);
    for (const id of Object.keys(S.drafts)) if (S.server) send(id);
    for (const id of Object.keys(S.seenOwe)) sendSeen(id);
    window.__desk193.loaded = true;
  });
  addEventListener('pagehide', () => { for (const id of Object.keys(S.drafts)) if (S.server && !S.sending[id]) fetch(API, { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ row: id, save: want(id) }) }).catch(() => {}); });
})();
