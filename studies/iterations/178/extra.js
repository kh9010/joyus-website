(() => { const o = (id) => +getComputedStyle(document.getElementById(id)).opacity; const r = document.querySelector('.ph').getBoundingClientRect();
  return { pieces: Object.fromEntries(['p-sun', 'p-mountain', 'p-hand', 'p-plus', 'p-name', 'p-words'].map(id => [id, +o(id).toFixed(2)])), screen: [Math.round(r.top), Math.round(r.bottom), Math.round(r.width)] }; })()
