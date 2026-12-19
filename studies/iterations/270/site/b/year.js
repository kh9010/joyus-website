// One year of the Delhi Metro's lost-and-found list, from year.json beside this file: the counts are read from it, never typed here.
// Scrolling passes through the months; each month's marks come in as it passes, one mark for every ten entries.
// With motion off the whole year is drawn at once and every line stands in order. If year.json cannot be read, the page shows plainly.
(() => {
  const $ = (s) => document.querySelector(s), h = document.documentElement, yr = $('#yr'), ys = $('#ys'), box = $('#year');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, hold = new URLSearchParams(location.search).get('m');
  const WORD = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const cap = (w) => w[0].toUpperCase() + w.slice(1);
  const FMT = {
    n: (v) => v.toLocaleString('en-GB'), word: (v) => WORD[v], Word: (v) => cap(WORD[v]),
    place: (v) => v.toLowerCase().replace(/\b\w/g, cap),
    date: (v) => { const [d, m, y] = v.split('/').map(Number); return `${d} ${MONTH[m - 1]} ${y}`; },
  };
  // how long each part holds the screen: the title, then the twelve months (the ones with something to read are longer), then December stays
  const WEIGHT = [1, 2, .7, .7, .7, .7, .7, 3, 3, .7, 2, .7, 2.5, 1];
  const ease = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const fail = () => h.classList.add('plain');

  fetch('year.json').then((r) => r.json()).then((Y) => {
    for (const e of document.querySelectorAll('[data-y]')) {
      const v = e.dataset.y.split('.').reduce((o, k) => o[k], Y);
      if (v === undefined) throw new Error('year.json has no ' + e.dataset.y);
      e.textContent = FMT[e.dataset.f || 'n'](v);
    }
    const rows = [...box.querySelectorAll('.marks')].map((ol) => [...ol.children].map((li, i) => {
      const n = Math.max(1, Math.round(Y[ol.dataset.k].byMonth[i] / 10));
      li.replaceChildren(...Array.from({ length: n }, () => document.createElement('i'))); return li;
    }));
    const most = Math.max(...rows.flat().map((li) => li.children.length)), mons = [...box.querySelectorAll('.mon li')];
    const lines = [...document.querySelectorAll('.line')].map((e) => ({ e, m: +e.dataset.m, ps: [...e.children].map((p) => ({ p, at: +(p.dataset.at || 0) })) }));
    const ghost = rows[0][10];   // November's umbrellas, shown in outline while July says what November had

    function size() {   // the marks fill the height they are given: three to a column if there is room, else two
      // the year starts under the longest thing said above it, so no words ever sit on the marks
      if (!h.classList.contains('still')) { box.style.top = ''; const words = Math.max(...[$('#q'), ...lines.map((l) => l.e)].map((e) => e.offsetTop + e.offsetHeight)); box.style.top = Math.max(box.offsetTop, words + 24) + 'px'; }
      const ol = box.querySelector('.marks'), H = ol.clientHeight, W = ol.clientWidth / 12, k = W >= 60 ? 3 : 2;
      const step = Math.max(4, Math.min(H / Math.ceil(most / k), (W * .8) / k)), d = Math.round(step * .7), g = Math.max(2, Math.round(step - d));
      box.style.setProperty('--d', d + 'px'); box.style.setProperty('--g', g + 'px'); box.style.setProperty('--w', (k * d + (k - 1) * g) + 'px');
    }
    function at() {   // where in the year the reader is: -1 the title, 0 to 12 the months
      if (hold !== null) return +hold;
      const t = Math.min(1, Math.max(0, scrollY / Math.max(1, yr.offsetHeight - ys.offsetHeight))) * WEIGHT.reduce((a, b) => a + b);
      let s = 0; for (let i = 0; i < WEIGHT.length; i++) { if (t <= s + WEIGHT[i] || i === WEIGHT.length - 1) return i - 1 + Math.min(1, (t - s) / WEIGHT[i]); s += WEIGHT[i]; }
    }
    let last = null;
    function draw() {
      const m = h.classList.contains('still') ? 12 : at(); if (m === last) return; last = m;
      rows.forEach((row) => row.forEach((li, i) => { const c = li.children; for (let k = 0; k < c.length; k++) c[k].classList.toggle('on', m >= 12 || m > i + .05 + .55 * k / c.length); }));
      mons.forEach((li, i) => { li.classList.toggle('now', m >= i && m < i + 1); li.classList.toggle('past', m >= i + 1); });
      if (m >= 12 && h.classList.contains('still')) return;   // still: every line stands as the page wrote it
      const july = lines.find((l) => l.m === 6);
      ghost.classList.toggle('ghost', m >= 6 + july.ps[1].at && m < 7);
      $('#q').style.opacity = 1 - ease(m, -.35, -.05);
      for (const { e, m: lm, ps } of lines) {
        const out = lm === 11 ? 1 : 1 - ease(m, lm + .9, lm + 1);
        e.style.opacity = out; e.style.visibility = out > 0 && m >= lm ? 'visible' : 'hidden';
        for (const { p, at: a } of ps) { p.style.opacity = ease(m, lm + .05 + a, lm + .2 + a); }
      }
    }
    if (still) h.classList.add('still');
    box.classList.add('drawn'); size(); draw(); window.__ready = true;
    const again = () => { size(); last = null; draw(); }; addEventListener('resize', again); document.fonts.ready.then(again);
    addEventListener('scroll', draw, { passive: true });
  }).catch(fail);
})();
