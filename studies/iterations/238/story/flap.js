const flap = (() => {
  const mk = () => { const e = document.createElement('span'); e.className = 'fl'; e.dataset.v = ''; e.setAttribute('aria-hidden', 'true'); e.innerHTML = ['a', 'b', 'fa', 'fb'].map(c => `<i class="${c}"><b></b></i>`).join(''); return e; };
  const C = [mk(), mk(), mk()], lab = document.createElement('span'); lab.className = 'lab'; let now = null, target = null, busy = false; count.replaceChildren(...C, lab);
  const put = (e, sel, v) => e.querySelectorAll(sel).forEach(x => { x.firstChild.textContent = v; });
  const of = n => (n === NUM[N - 1] && FILE.atLeast ? n + '+' : '' + n).padStart(3, ' ').split('').map(c => c.trim());
  // one card falls: the new figure is already behind the top half and on the back of the falling one
  const turn = (e, v, move) => {
    const was = e.dataset.v; if (was === v) return; e.dataset.v = v; e.classList.remove('go');
    if (!move || !was || !v) { put(e, 'i', v); return; }
    put(e, '.a, .fb', v); put(e, '.fa, .b', was); void e.offsetWidth; e.classList.add('go');
    setTimeout(() => { if (e.dataset.v === v) { put(e, 'i', v); e.classList.remove('go'); } }, 345);
  };
  const show = (n, move) => { now = n; of(n).forEach((v, i) => turn(C[i], v, move)); lab.textContent = n === 1 ? 'version' : 'versions'; count.setAttribute('aria-label', of(n).join('') + ' ' + lab.textContent); };
  // a fast scroll does not skip to the end: the board keeps falling, a few figures at a time, until it is there
  const step = () => { if (now === target) { busy = false; return; } busy = true; const d = target - now; show(now + Math.sign(d) * Math.max(1, Math.round(Math.abs(d) / 5)), true); setTimeout(step, 190); };
  return { say(n, move) { target = n; if (now === null || !move || still) { show(n, false); return; } if (!busy) step(); } };
})();
