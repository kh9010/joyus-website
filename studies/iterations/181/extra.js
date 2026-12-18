(() => { const d = [...document.querySelectorAll('#grid .d')], g = document.getElementById('grid'), r = g.getBoundingClientRect();
  const o = (id) => +(+getComputedStyle(document.getElementById(id)).opacity).toFixed(2);
  return { dots: d.length, dim: d.filter(e => e.classList.contains('lit')).length, back: g.classList.contains('lit'),
    states: Object.fromEntries(['s-a', 's-b1', 's-b2', 's-b3', 's-c', 's-d'].map(id => [id, o(id)])), grid: [Math.round(r.top), Math.round(r.bottom), Math.round(r.width)] }; })()
