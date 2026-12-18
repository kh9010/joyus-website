(() => { const d = [...document.querySelectorAll('#grid .d')], g = document.getElementById('grid'), r = g.getBoundingClientRect();
  const o = (id) => +(+getComputedStyle(document.getElementById(id)).opacity).toFixed(2);
  return { dots: d.length, dim: d.filter(e => e.classList.contains('lit')).length, back: g.classList.contains('lit'), tally: document.getElementById('tally').textContent,
    states: Object.fromEntries(['s-a', 's-b', 's-c', 's-d'].map(id => [id, o(id)])), grid: [Math.round(r.top), Math.round(r.bottom), Math.round(r.width)] }; })()
