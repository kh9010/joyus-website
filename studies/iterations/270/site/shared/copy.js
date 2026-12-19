// The address hello@joyus.studio: a click copies it and says so for a moment, and still opens a mail app where there is one.
// Many people read mail in a browser and have no mail app, so the link alone did nothing for them (Divya, 18 Dec 2026).
// If the browser will not copy, nothing changes: the link is the plain mail link it was.
(() => {
  const SAID = 1600;   // how long "Copied" shows, in ms
  const told = document.createElement('p'); told.setAttribute('role', 'status'); told.style.cssText = 'position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap'; document.body.append(told);
  document.addEventListener('click', async (e) => {
    const a = e.target.closest?.('a[href^="mailto:"]'); if (!a || a.dataset.copied || !navigator.clipboard) return;
    const address = a.getAttribute('href').slice(7).split('?')[0];
    try { await navigator.clipboard.writeText(address); } catch { return; }
    let t = a; while (t.children.length === 1 && t.firstElementChild.textContent === t.textContent) t = t.firstElementChild;   // the words, wherever a page has wrapped them
    const was = t.textContent, look = a.getAttribute('style');
    a.dataset.copied = ''; a.style.display = 'inline-block'; a.style.minWidth = a.getBoundingClientRect().width + 'px';   // the line does not move while the word is shorter
    t.textContent = 'Copied'; told.textContent = 'Address copied: ' + address;
    setTimeout(() => { t.textContent = was; told.textContent = ''; delete a.dataset.copied; if (look === null) a.removeAttribute('style'); else a.setAttribute('style', look); }, SAID);
  });
})();
