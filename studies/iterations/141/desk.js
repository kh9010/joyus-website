// Study 141, the words desk on the client. The rows are in the page (written by build.cjs, readable with no JS);
// their data is the JSON block in the page. Saved notes come from notes.json; each change goes to
// POST /api/study-141/note (note.cjs), which writes notes.json. Every change that has not reached the disk yet
// is kept in this browser (localStorage) and sent again the next time the page opens with the server up.
// "Copy all my notes" copies every line with something on it as plain text, saved or not.
(() => {
  const LINES = JSON.parse(document.getElementById('lines').textContent);
  const byId = Object.fromEntries(LINES.map((l) => [l.id, l]));
  const NAMES = {}; document.querySelectorAll('section.study').forEach((s) => { NAMES[s.id.slice(2)] = s.querySelector('h2').textContent; });
  const KEY = 'study-141-pending';
  const status = document.getElementById('status');
  let saved = {}, pending = {}, server = null, opened = null, lastFail = '';
  try { pending = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { pending = {}; }
  for (const id of Object.keys(pending)) if (!byId[id] || byId[id].quoted) delete pending[id];
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(pending)); } catch {} };
  const view = (id) => (id in pending ? pending[id] : saved[id] || null);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  function paintRow(id) {
    const li = document.getElementById('r-' + id), v = view(id);
    if (!li || byId[id].quoted) return;
    li.classList.toggle('has', !!v);
    li.classList.toggle('pending', id in pending);
    li.querySelector('.tag.sv').textContent = id in pending ? 'not saved yet' : 'saved';
    const box = li.querySelector('.saved');
    box.replaceChildren();
    box.hidden = !v || opened === id;
    if (!v) return;
    const line = byId[id];
    if ('pick' in v) { const p = el('p'); p.append(el('span', 'k', 'Picked option ' + (v.pick + 1)), line.options[v.pick]); box.append(p); }
    if ('text' in v) { const p = el('p'); p.append(el('span', 'k', 'New words'), v.text); box.append(p); }
    if ('note' in v) { const p = el('p'); p.append(el('span', 'k', 'Note'), v.note); box.append(p); }
    const clear = el('button', 'clear', 'Clear'); clear.type = 'button';
    clear.addEventListener('click', (e) => { e.stopPropagation(); send(id, null); });
    box.append(clear);
  }
  function paintStatus() {
    const n = LINES.filter((l) => view(l.id)).length, k = Object.keys(pending).length;
    const lines = n ? '<b>' + n + (n === 1 ? ' line' : ' lines') + '</b> with notes. ' : 'No notes yet. ';
    let s;
    if (server === false) s = lines + 'Not saved: this page was opened without the studies server, so nothing was written to disk. It stays in this browser. Use Copy all my notes.';
    else if (k) s = lines + k + ' not saved yet' + (lastFail ? ' (' + lastFail + ')' : '') + '. Use Copy all my notes to keep them.';
    else if (server === null) s = lines + 'Checking the server.';
    else s = lines + (n ? 'Saved.' : 'Tap a line to change it.');
    status.innerHTML = s;
    status.classList.toggle('warn', server === false || k > 0);
  }
  const paint = () => { LINES.forEach((l) => paintRow(l.id)); paintStatus(); };

  async function send(id, save) {
    pending[id] = save; keep(); paintRow(id); paintStatus();
    if (server === false) return false;
    try {
      const r = await fetch('/api/study-141/note', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ row: id, save }) });
      if (!r.ok) { lastFail = 'the server said ' + r.status; paintStatus(); return false; }
      const back = await r.json();
      if (back.saved) saved[id] = back.saved; else delete saved[id];
      delete pending[id]; keep(); lastFail = ''; server = true;
    } catch { lastFail = 'no answer from the server'; }
    paintRow(id); paintStatus();
    return !(id in pending);
  }

  function close() {
    if (!opened) return;
    const li = document.getElementById('r-' + opened);
    li.classList.remove('open'); li.querySelector('.line').setAttribute('aria-expanded', 'false');
    li.querySelector('.edit')?.remove();
    const was = opened; opened = null; paintRow(was);
  }
  function open(id) {
    if (opened === id) { close(); return; }
    close();
    opened = id;
    const line = byId[id], v = view(id) || {}, li = document.getElementById('r-' + id);
    li.classList.add('open'); li.querySelector('.line').setAttribute('aria-expanded', 'true');
    li.querySelector('.saved').hidden = true;
    const form = el('div', 'edit');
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
      const l = el('label', '', 'Options'); form.append(l, opts);
    }
    const note = el('textarea'); note.rows = 2; note.name = 'note'; note.value = v.note || '';
    const lw = el('label', '', 'New words'), ln = el('label', '', 'Note');
    lw.append(words); ln.append(note);
    const acts = el('div', 'acts'), save = el('button', 'save', 'Save'), cancel = el('button', 'cancel', 'Close'), msg = el('p', 'msg');
    save.type = cancel.type = 'button';
    acts.append(save, cancel);
    form.append(lw, ln, acts, msg);
    li.append(form);
    words.addEventListener('input', () => { if (pick != null && words.value !== line.options[pick]) { pick = null; form.querySelectorAll('.opt').forEach((x) => x.setAttribute('aria-pressed', 'false')); } });
    cancel.addEventListener('click', close);
    save.addEventListener('click', async () => {
      const out = {};
      if (pick != null && words.value === line.options[pick]) { if (pick !== 0) out.pick = pick; }
      else if (words.value.trim() && words.value !== line.text) out.text = words.value;
      if (note.value.trim()) out.note = note.value;
      for (const k of ['text', 'note']) if ((out[k] || '').length > 2000) { msg.textContent = 'Too long: 2000 characters at most.'; return; }
      if (!Object.keys(out).length) { msg.textContent = 'Nothing to save. Change the words or write a note.'; return; }
      close();
      await send(id, out);
    });
    li.scrollIntoView({ block: 'nearest' });
  }

  function copyText() {
    const out = [];
    for (const l of LINES) {
      const v = view(l.id);
      if (!v) continue;
      const lines = ['Study ' + l.study + ' ' + (NAMES[l.study] || '') + ' (' + l.page + '), ' + l.label, 'Was: ' + l.text];
      if ('pick' in v) lines.push('Pick: option ' + (v.pick + 1) + ': ' + l.options[v.pick]);
      if ('text' in v) lines.push('New words: ' + v.text);
      if ('note' in v) lines.push('Note: ' + v.note);
      if (l.id in pending) lines.push('(not saved to disk)');
      out.push(lines.join('\n'));
    }
    return out.length ? out.join('\n\n') + '\n' : 'No notes yet.\n';
  }
  const panel = document.getElementById('copied'), ta = document.getElementById('copytext');
  document.getElementById('copy').addEventListener('click', async () => {
    const t = copyText();
    ta.value = t;
    let done = false;
    try { if (window.isSecureContext && navigator.clipboard) { await navigator.clipboard.writeText(t); done = true; } } catch {}
    if (done) { panel.hidden = true; status.textContent = 'Copied. Paste it to Claude.'; setTimeout(paintStatus, 2500); return; }
    panel.hidden = false; ta.focus(); ta.select();
    try { document.execCommand('copy'); } catch {}
  });
  document.getElementById('copyclose').addEventListener('click', () => { panel.hidden = true; });
  document.querySelectorAll('button.line').forEach((b) => b.addEventListener('click', () => open(b.closest('.row').dataset.id)));

  window.__desk = { copyText, state: () => ({ server, saved, pending, opened }) };
  paint();
  fetch('notes.json', { cache: 'no-store' }).then((r) => { if (!r.ok) throw 0; return r.json(); })
    .then(async (n) => {
      saved = n && typeof n === 'object' ? n : {}; server = true; paint();
      for (const id of Object.keys(pending)) await send(id, pending[id]);
    })
    .catch(() => { server = false; paint(); })
    .finally(() => { window.__deskReady = 1; });
})();
