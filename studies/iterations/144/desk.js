// Study 144 (141's, carried forward), the list. The rows are in the page (written by build.cjs, readable with no JS); their data is the
// JSON block in the page. Saving, the status line, the editor and the copy are store.js, shared with the page view.
(() => {
  const LINES = JSON.parse(document.getElementById('lines').textContent);
  const NAMES = {}; document.querySelectorAll('section.study').forEach((s) => { NAMES[s.id.slice(2)] = s.querySelector('h2').textContent; });
  const { store, editor, copier, el } = window.W141;
  const st = store(LINES);
  const status = document.getElementById('status');
  let opened = null;

  function paintRow(id) {
    const li = document.getElementById('r-' + id), v = st.view(id);
    if (!li || st.byId[id].quoted) return;
    li.classList.toggle('has', !!v);
    li.classList.toggle('pending', st.pending(id));
    li.querySelector('.tag.sv').textContent = st.pending(id) ? 'not saved yet' : 'saved';
    const box = li.querySelector('.saved');
    box.replaceChildren();
    box.hidden = !v || opened === id;
    if (!v) return;
    const line = st.byId[id];
    if ('pick' in v) { const p = el('p'); p.append(el('span', 'k', 'Picked option ' + (v.pick + 1)), line.options[v.pick]); box.append(p); }
    if ('text' in v) { const p = el('p'); p.append(el('span', 'k', 'New words'), v.text); box.append(p); }
    if ('note' in v) { const p = el('p'); p.append(el('span', 'k', 'Note'), v.note); box.append(p); }
    const clear = el('button', 'clear', 'Clear'); clear.type = 'button';
    clear.addEventListener('click', (e) => { e.stopPropagation(); st.send(id, null); });
    box.append(clear);
  }
  const paintStatus = () => { const s = st.status(); status.innerHTML = s.html; status.classList.toggle('warn', s.warn); };
  st.on((id) => { if (id) paintRow(id); else LINES.forEach((l) => paintRow(l.id)); paintStatus(); });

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
    const li = document.getElementById('r-' + id);
    li.classList.add('open'); li.querySelector('.line').setAttribute('aria-expanded', 'true');
    li.querySelector('.saved').hidden = true;
    li.append(editor(st, id, close));
    li.scrollIntoView({ block: 'nearest' });
  }

  copier(st, NAMES, document.getElementById('copy'), document.getElementById('copied'), document.getElementById('copytext'), (t) => { status.textContent = t; setTimeout(paintStatus, 2500); });
  document.getElementById('copyclose').addEventListener('click', () => { document.getElementById('copied').hidden = true; });
  document.querySelectorAll('button.line').forEach((b) => b.addEventListener('click', () => open(b.closest('.row').dataset.id)));

  window.__desk = { copyText: () => st.copyText(NAMES), state: () => ({ server: st.S.server, saved: st.S.saved, pending: st.S.pending, opened }) };
  LINES.forEach((l) => paintRow(l.id)); paintStatus();
  st.load().finally(() => { window.__deskReady = 1; });
})();
