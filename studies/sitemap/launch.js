// The V1 launch checklist at the top of the Site map tab: launch.json is the list, launch-ticks.json what is ticked.
(async () => {
  const box = document.getElementById('launch');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const get = f => fetch(f, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
  let L, T, P;
  try { [L, T, P] = await Promise.all([get('launch.json'), get('launch-ticks.json'), get('/api/launch')]); } catch (e) { box.textContent = 'Could not read the launch checklist (' + e.message + ').'; return; }
  const tick = (id, label) => '<input type="checkbox" data-id="' + id + '"' + (T[id] ? ' checked' : '') + (label ? ' aria-label="' + esc(label) + '"' : '') + '>';
  const row = i => '<label class="ln">' + tick(i.id) + '<span>' + esc(i.t) + '</span><em>' + (i.who === 'both' ? 'Both' : i.who) + '</em></label>';
  // a case study's part: not looked at, yes, or no (Divya, 15 Dec: approved or turned down one by one)
  // an approval holds only for the page as it was: changed since, it is gone and has to be given again
  const SAY = { '': ['', 'not looked at'], yes: ['\u2713', 'yes'], no: ['\u2715', 'no'], gone: ['\u21bb', 'the page changed since, needs approving again'] };
  const said = id => { if (!T[id]) return ''; const at = String(T[id]).split('@')[1]; return at && at !== P[id.split('.')[0]] ? 'gone' : String(T[id]).startsWith('no') ? 'no' : 'yes'; };
  const say = (id, label) => { const v = said(id); return '<button type="button" class="say" data-id="' + id + '" data-say="' + v + '" title="' + (v === 'gone' ? 'Changed since. Needs approving again.' : '') + '" aria-label="' + esc(label) + ': ' + SAY[v][1] + '">' + SAY[v][0] + '</button>'; };
  const n = k => '<b class="lc" data-c="' + k + '"></b>';
  box.innerHTML = '<div class="lt"><h2>Launch checklist, V1</h2>' + n('all') + '</div><div class="lbar"><i></i></div>'
    + '<details open data-g="home"><summary>Homepage ' + n('home') + '</summary><div class="lhome">' + L.home.map(s => '<section data-g="' + s.id + '"><h3>' + esc(s.name) + ' ' + n(s.id) + '</h3>' + s.items.map(row).join('') + '</section>').join('') + '</div></details>'
    + '<details open data-g="cases"><summary>Case studies, one at a time ' + n('cases') + '</summary><p class="lhow">Tap once for yes, again for no, again to clear. The approvals open when everything to their left is done. A change to a case study clears both (\u21bb).</p><table class="lcases"><thead><tr><th></th>' + L.steps.map((s, i) => '<th' + (s[0] === 'divya' ? ' class="ap"' : '') + '>' + s[1] + '</th>').join('') + '</tr></thead><tbody>'
    + L.cases.map(c => '<tr data-g="' + c.id + '"><th><a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.name) + '</a> <span>' + esc(c.what) + '</span>' + (c.note ? '<small>' + esc(c.note) + '</small>' : '') + '</th>' + L.steps.map((s, i) => '<td' + (s[0] === 'divya' ? ' class="ap"' : '') + '>' + say(c.id + '.' + s[0], c.name + ' ' + c.what + ': ' + s[1]) + '</td>').join('') + '</tr>').join('') + '</tbody></table></details>'
    + '<details open data-g="live"><summary>Going live ' + n('live') + '</summary><div class="llive">' + L.live.map(row).join('') + '</div></details>'
    + (L.next ? '<details open><summary>Next version</summary><div class="llive">' + L.next.map(x => '<p class="ln"><span><a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.t) + '</a></span></p>').join('') + '</div></details>' : '')
    + '<p class="lerr" role="status"></p>';
  // the approvals open only when everything to their left is a yes; take one of those back and they go
  const lock = () => box.querySelectorAll('.lcases tbody tr').forEach(r => { const b = [...r.querySelectorAll('.say')], right = b.filter(x => /\.(divya|kahran)$/.test(x.dataset.id)), open = b.every(x => right.includes(x) || x.dataset.say === 'yes');
    right.forEach(x => { x.disabled = !open; if (!open) { x.dataset.say = ''; x.textContent = ''; } x.title = open ? (x.dataset.say === 'gone' ? 'Changed since. Needs approving again.' : '') : 'Opens when everything to the left is done.'; }); });
  const count = () => {
    lock();
    const of = el => { const a = [...el.querySelectorAll('input, .say')]; return [a.filter(x => x.checked || x.dataset.say === 'yes').length, a.length]; };
    box.querySelectorAll('[data-c]').forEach(b => { const g = b.dataset.c === 'all' ? box : box.querySelector('[data-g="' + b.dataset.c + '"]'), [d, t] = of(g); b.textContent = d + ' of ' + t; b.classList.toggle('full', d === t); });
    const [d, t] = of(box); box.querySelector('.lbar i').style.width = d / t * 100 + '%';
  };
  box.addEventListener('click', async e => {
    const b = e.target.closest('.say'); if (!b) return; const was = b.dataset.say, next = { '': 'yes', yes: 'no', no: '', gone: 'yes' }[was], err = box.querySelector('.lerr');
    const put = v => { b.dataset.say = v; b.title = ''; b.textContent = SAY[v][0]; b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/: [^:]*$/, ': ' + SAY[v][1])); count(); };
    put(next);
    try { const r = await fetch('/api/launch', { method: 'POST', body: JSON.stringify({ id: b.dataset.id, say: next || null }) }); if (!r.ok) throw 0; err.textContent = ''; }
    catch { put(was); err.textContent = 'That was not saved. Restart node studies/server.cjs and try again.'; }
  });
  box.addEventListener('change', async e => {
    const i = e.target, on = i.checked, err = box.querySelector('.lerr'); count();
    try { const r = await fetch('/api/launch', { method: 'POST', body: JSON.stringify({ id: i.dataset.id, on }) }); if (!r.ok) throw 0; err.textContent = ''; }
    catch { i.checked = !on; count(); err.textContent = 'That tick was not saved. Restart node studies/server.cjs and try again.'; }
  });
  count(); box.dataset.ready = 1;
})();
