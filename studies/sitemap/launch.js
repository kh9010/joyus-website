// The V1 launch checklist at the top of the Site map tab: launch.json is the list, launch-ticks.json what is ticked.
(async () => {
  const box = document.getElementById('launch');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const get = f => fetch(f, { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
  let L, T;
  try { [L, T] = await Promise.all([get('launch.json'), get('launch-ticks.json')]); } catch (e) { box.textContent = 'Could not read the launch checklist (' + e.message + ').'; return; }
  const tick = (id, label) => '<input type="checkbox" data-id="' + id + '"' + (T[id] ? ' checked' : '') + (label ? ' aria-label="' + esc(label) + '"' : '') + '>';
  const row = i => '<label class="ln">' + tick(i.id) + '<span>' + esc(i.t) + '</span><em>' + (i.who === 'both' ? 'Both' : i.who) + '</em></label>';
  const n = k => '<b class="lc" data-c="' + k + '"></b>';
  box.innerHTML = '<div class="lt"><h2>Launch checklist, V1</h2>' + n('all') + '</div><div class="lbar"><i></i></div>'
    + '<details open data-g="home"><summary>Homepage ' + n('home') + '</summary><div class="lhome">' + L.home.map(s => '<section data-g="' + s.id + '"><h3>' + esc(s.name) + ' ' + n(s.id) + '</h3>' + s.items.map(row).join('') + '</section>').join('') + '</div></details>'
    + '<details open data-g="cases"><summary>The 11 case studies ' + n('cases') + '</summary><table class="lcases"><thead><tr><th></th>' + L.steps.map(s => '<th>' + s[1] + '<em>' + s[2] + '</em></th>').join('') + '</tr></thead><tbody>'
    + L.cases.map(c => '<tr data-g="' + c.id + '"><th><a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.name) + '</a> <span>' + esc(c.what) + '</span>' + (c.note ? '<small>' + esc(c.note) + '</small>' : '') + '</th>' + L.steps.map(s => '<td><label>' + tick(c.id + '.' + s[0], c.name + ' ' + c.what + ': ' + s[1]) + '</label></td>').join('') + '</tr>').join('') + '</tbody></table></details>'
    + '<details open data-g="live"><summary>Going live ' + n('live') + '</summary><div class="llive">' + L.live.map(row).join('') + '</div></details><p class="lerr" role="status"></p>';
  const count = () => {
    const of = el => { const a = [...el.querySelectorAll('input')]; return [a.filter(x => x.checked).length, a.length]; };
    box.querySelectorAll('[data-c]').forEach(b => { const g = b.dataset.c === 'all' ? box : box.querySelector('[data-g="' + b.dataset.c + '"]'), [d, t] = of(g); b.textContent = d + ' of ' + t; b.classList.toggle('full', d === t); });
    const [d, t] = of(box); box.querySelector('.lbar i').style.width = d / t * 100 + '%';
  };
  box.addEventListener('change', async e => {
    const i = e.target, on = i.checked, err = box.querySelector('.lerr'); count();
    try { const r = await fetch('/api/launch', { method: 'POST', body: JSON.stringify({ id: i.dataset.id, on }) }); if (!r.ok) throw 0; err.textContent = ''; }
    catch { i.checked = !on; count(); err.textContent = 'That tick was not saved. Restart node studies/server.cjs and try again.'; }
  });
  count(); box.dataset.ready = 1;
})();
