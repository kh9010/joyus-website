(() => { const o = (id) => +(+getComputedStyle(document.getElementById(id)).opacity).toFixed(2); const r = document.querySelector('.ph').getBoundingClientRect();
  return { pieces: Object.fromEntries(['p-sun', 'p-mountain', 'p-hand', 'p-plus', 'p-name', 'p-words'].map(id => [id, o(id)])),
    whys: ['w-1', 'w-2', 'w-3', 'w-4', 'w-5'].map(o), screen: [Math.round(r.top), Math.round(r.bottom), Math.round(r.width)] }; })()
