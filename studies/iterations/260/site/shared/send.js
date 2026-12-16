// The Say hi form: sends to studies/say-hi (a small Netlify site), which emails hello@joyus.studio. It says thanks only when the
// message was taken; if it was not, the words stay in the form and the address is offered instead.
(() => {
  const f = document.querySelector('form.hi'); if (!f) return;
  const b = f.querySelector('button'), label = b.textContent;
  const note = document.createElement('p'); note.className = 'sendnote'; note.setAttribute('role', 'status'); f.append(note);
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return;
    const bad = [...f.elements].filter(i => i.name && !i.checkValidity()); [...f.elements].forEach(i => i.name && i.setAttribute('aria-invalid', bad.includes(i)));
    if (bad.length) { note.textContent = bad[0].name === 'email' ? 'We need an email to write back to.' : 'Tell us what\'s on your mind.'; bad[0].focus(); return; }
    b.disabled = true; b.textContent = 'Sending'; note.textContent = '';
    try {
      const r = await fetch(f.action, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...Object.fromEntries(new FormData(f)), page: location.pathname }), signal: AbortSignal.timeout(20000) });
      if (!r.ok || !(await r.json()).ok) throw 0;
      f.innerHTML = '<p class="lead t-lead sent" role="status">Thanks. Talk soon.</p>';
    } catch { b.disabled = false; b.textContent = label; note.innerHTML = 'That didn\'t send. Your words are still here: try again, or write to <a href="mailto:hello@joyus.studio">hello@joyus.studio</a>.'; }
  });
})();
