// Study 144 (141's, carried forward; only the key and the address changed), shared by the list (desk.js) and the page view (page.js): what Kahran has saved, how it is sent,
// the status line's words, the editor (New words, Note, options), and "Copy all my notes".
// Saved notes live in studies/words-desk/notes.json (outside iterations/, so saving notes never counts as editing
// an old study for verify.cjs's snapshot rule). POST /api/study-144/note (note.cjs) writes it. Every change that
// has not reached the disk yet is kept in this browser (localStorage) and sent again when a view opens with the
// server up. Both views share the key, so a note saved in one shows in the other.
window.W141 = (() => {
  const KEY = 'study-144-pending', NOTES = '../../words-desk/notes.json', API = '/api/study-144/note', MAX = 2000;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function store(LINES) {
    const byId = Object.fromEntries(LINES.map((l) => [l.id, l]));
    const subs = [];
    const S = { saved: {}, pending: {}, server: null, lastFail: '' };
    try { S.pending = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { S.pending = {}; }
    const clean = () => { for (const id of Object.keys(S.pending)) if (!byId[id] || byId[id].quoted) delete S.pending[id]; };
    clean();
    const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S.pending)); } catch {} };
    const tell = (id) => subs.forEach((f) => f(id));
    const view = (id) => (id in S.pending ? S.pending[id] : S.saved[id] || null);
    // the words a row has now, if Kahran gave new ones (his own, or an option he picked)
    const words = (id) => { const v = view(id), l = byId[id]; if (!v) return null; if ('text' in v) return v.text; if ('pick' in v && l.options) return l.options[v.pick]; return null; };
    async function send(id, save) {
      S.pending[id] = save; keep(); tell(id);
      if (S.server === false) return false;
      try {
        const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ row: id, save }) });
        if (!r.ok) { S.lastFail = 'the server said ' + r.status; tell(id); return false; }
        const back = await r.json();
        if (back.saved) S.saved[id] = back.saved; else delete S.saved[id];
        delete S.pending[id]; keep(); S.lastFail = ''; S.server = true;
      } catch { S.lastFail = 'no answer from the server'; }
      tell(id);
      return !(id in S.pending);
    }
    async function load() {
      try {
        let r = await fetch(API + 's', { cache: 'no-store' }).catch(() => null);           // the studies server
        if (!r || !r.ok) r = await fetch(NOTES, { cache: 'no-store' });                   // any other server: the file
        if (!r.ok) throw 0;
        const n = await r.json();
        S.saved = n && typeof n === 'object' ? n : {}; S.server = true;
      } catch { S.server = false; }
      try { S.pending = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch {}
      clean();
      tell(null);
      if (S.server) for (const id of Object.keys(S.pending)) await send(id, S.pending[id]);
    }
    function status() {
      const n = LINES.filter((l) => view(l.id)).length, k = Object.keys(S.pending).length;
      const lines = n ? '<b>' + n + (n === 1 ? ' line' : ' lines') + '</b> with notes. ' : 'No notes yet. ';
      let s;
      if (S.server === false) s = lines + 'Not saved: this page was opened without the studies server, so nothing was written to disk. It stays in this browser. Use Copy all my notes.';
      else if (k) s = lines + k + ' not saved yet' + (S.lastFail ? ' (' + S.lastFail + ')' : '') + '. Use Copy all my notes to keep them.';
      else if (S.server === null) s = lines + 'Checking the server.';
      else s = lines + (n ? 'Saved.' : 'Tap a line to change it.');
      return { html: s, warn: S.server === false || k > 0 };
    }
    function copyText(NAMES) {
      const out = [];
      for (const l of LINES) {
        const v = view(l.id);
        if (!v) continue;
        const t = ['Study ' + l.study + ' ' + (NAMES[l.study] || '') + ' (' + l.page + '), ' + l.label, 'Was: ' + l.text];
        if ('pick' in v) t.push('Pick: option ' + (v.pick + 1) + ': ' + l.options[v.pick]);
        if ('text' in v) t.push('New words: ' + v.text);
        if ('note' in v) t.push('Note: ' + v.note);
        if (l.id in S.pending) t.push('(not saved to disk)');
        out.push(t.join('\n'));
      }
      return out.length ? out.join('\n\n') + '\n' : 'No notes yet.\n';
    }
    // a view that comes back into sight (the other view may have saved something) reads notes.json again
    addEventListener('pageshow', (e) => { if (e.persisted) load(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.server) load(); });
    return { S, byId, view, words, send, load, status, copyText, on: (f) => subs.push(f), pending: (id) => id in S.pending };
  }

  // The editor for one row: options (when the row has them), New words (prefilled), Note, Save / Clear / Close.
  // done() is called after Save, Clear or Close.
  function editor(st, id, done) {
    const line = st.byId[id], v = st.view(id) || {};
    const form = el('div', 'edit');
    form.dataset.row = id;
    let pick = 'pick' in v ? v.pick : null;
    const words = el('textarea'); words.rows = 3; words.name = 'text';
    words.value = 'text' in v ? v.text : pick != null ? line.options[pick] : line.text;
    if (line.options) {
      const opts = el('div', 'opts');
      line.options.forEach((o, i) => {
        const b = el('button', 'opt'); b.type = 'button'; b.dataset.i = i;
        b.append(el('small', '', i ? 'Option ' + (i + 1) : 'Option 1, on the page now'), o);
        b.setAttribute('aria-pressed', String(pick === i));
        b.addEventListener('click', () => { pick = i; words.value = o; opts.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-pressed', String(+x.dataset.i === i))); });
        opts.append(b);
      });
      form.append(el('label', '', 'Options'), opts);
    }
    const note = el('textarea'); note.rows = 2; note.name = 'note'; note.value = v.note || '';
    const lw = el('label', '', 'New words'), ln = el('label', '', 'Note');
    lw.append(words); ln.append(note);
    const acts = el('div', 'acts'), save = el('button', 'save', 'Save'), close = el('button', 'cancel', 'Close'), msg = el('p', 'msg');
    save.type = close.type = 'button';
    acts.append(save);
    if (st.view(id)) { const clear = el('button', 'clear', 'Clear'); clear.type = 'button'; acts.append(clear); clear.addEventListener('click', async () => { done(); await st.send(id, null); }); }
    acts.append(close);
    form.append(lw, ln, acts, msg);
    words.addEventListener('input', () => { if (pick != null && words.value !== line.options[pick]) { pick = null; form.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-pressed', 'false')); } });
    close.addEventListener('click', () => done());
    save.addEventListener('click', async () => {
      const out = {};
      if (pick != null && words.value === line.options[pick]) { if (pick !== 0) out.pick = pick; }
      else if (words.value.trim() && words.value !== line.text) out.text = words.value;
      if (note.value.trim()) out.note = note.value;
      for (const k of ['text', 'note']) if ((out[k] || '').length > MAX) { msg.textContent = 'Too long: 2000 characters at most.'; return; }
      if (!Object.keys(out).length) { msg.textContent = 'Nothing to save. Change the words or write a note.'; return; }
      done();
      await st.send(id, out);
    });
    return form;
  }

  // "Copy all my notes": the clipboard where the browser allows it, else a box with the text selected
  function copier(st, NAMES, button, panel, ta, flash) {
    button.addEventListener('click', async () => {
      const t = st.copyText(NAMES);
      ta.value = t;
      let done = false;
      try { if (window.isSecureContext && navigator.clipboard) { await navigator.clipboard.writeText(t); done = true; } } catch {}
      if (done) { panel.hidden = true; flash('Copied. Paste it to Claude.'); return; }
      panel.hidden = false; ta.focus(); ta.select();
      try { document.execCommand('copy'); } catch {}
    });
  }
  return { store, editor, copier, el };
})();
