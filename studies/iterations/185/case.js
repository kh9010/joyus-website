// The scroll for Study 158's page: Study 157's case.js (151's with the tallies measured) plus whatever the page adds to the measure (window.__more). Everything is timed in the page itself, as a share of the scroll:
//   [data-a] comes in there and, with data-b, leaves there; data-pa / data-pb replace them on a phone;
//   data-dim fades it back (wide only, where both sides of a page stay up together);
//   [data-at] is marked (class lit) from there on; [data-tally] shows how many of its selector are marked; [data-count] climbs from nothing to its number between data-from and data-to.
// ?p=0..1 holds the page at one point of the scroll; ?p=close shows only what comes after it. The check reads body[data-m].
const stage = document.getElementById('stage'), run = document.getElementById('run');
const q = new URLSearchParams(location.search).get('p');
const close = q === 'close', fixed = q !== null && !close ? +q : null;
if (close) run.style.display = 'none';
else if (fixed !== null) run.style.height = '100dvh';
const clamp = (a, x, b) => Math.min(b, Math.max(a, x)), ease = t => t * t * (3 - 2 * t);
const ramp = (p, a, b) => ease(clamp(0, (p - a) / (b - a), 1));
const phone = () => matchMedia('(max-width:760px)').matches;
const timed = [...stage.querySelectorAll('[data-a]')], lit = [...stage.querySelectorAll('[data-at]')], counts = [...stage.querySelectorAll('[data-count]')], tallies = [...stage.querySelectorAll('[data-tally]')];
const pick = (e, k, pk) => (phone() && e.dataset[pk] != null ? e.dataset[pk] : e.dataset[k]);
function draw() {
  const p = fixed !== null ? fixed : clamp(0, scrollY / Math.max(1, run.offsetHeight - stage.clientHeight), 1);
  for (const e of timed) {
    const a = +pick(e, 'a', 'pa'), b = pick(e, 'b', 'pb');
    let o = a < 0 ? 1 : ramp(p, a, a + .03);
    if (b != null) o = Math.min(o, 1 - ramp(p, +b - .03, +b));
    if (e.dataset.dim != null && !phone()) o *= 1 - .7 * ramp(p, +e.dataset.dim, +e.dataset.dim + .03);
    e.style.opacity = o;
  }
  let n = 0; for (const e of lit) { const on = p >= +pick(e, 'at', 'pat'); e.classList.toggle('lit', on); if (on) n++; }
  for (const e of tallies) e.textContent = document.querySelectorAll(e.dataset.tally + '.lit').length;
  for (const e of counts) e.textContent = Math.round(ramp(p, +e.dataset.from, +e.dataset.to) * +e.dataset.count).toLocaleString('en-US');
  window.__state = { p, n };
}
// what the check reads: of what is showing, is anything off the screen, does anything sit on anything else, does the page scroll sideways
window.__measure = () => {
  const W = document.documentElement.clientWidth, H = innerHeight;
  const shown = (e) => { let o = 1; for (let x = e; x && x !== document.body; x = x.parentElement) o *= +getComputedStyle(x).opacity; return o > .5; };
  const scope = close ? document.querySelectorAll('.after') : [stage];
  const parts = [...scope].flatMap(s => [...s.querySelectorAll('h1, h2, p, li, img, figcaption')]).filter(e => shown(e) && e.getClientRects().length && e.getBoundingClientRect().height > 0);
  const R = parts.map(e => e.getBoundingClientRect());
  const isQ = parts.length === 1 && parts[0].id === 'q';
  const out = R.filter(r => r.left < -1 || r.right > W + 1 || (!close && (r.top < (isQ ? 0 : 46) || r.bottom > H + 1))).length;
  const hits = [];
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
    if (parts[i].contains(parts[j]) || parts[j].contains(parts[i])) continue;
    const a = R[i], b = R[j], x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (x > 2 && y > 2) hits.push((parts[i].dataset.ph || parts[i].dataset.q || parts[i].tagName) + ' / ' + (parts[j].dataset.ph || parts[j].dataset.q || parts[j].tagName));
  }
  return { p: close ? 'close' : +window.__state.p.toFixed(3), showing: [...new Set(parts.map(e => (e.closest('.layer, .after') || e).id))], marked: window.__state.n,
    counts: counts.map(e => e.textContent), tallies: tallies.map(e => e.textContent), out, overlaps: hits, sideways: document.documentElement.scrollWidth > W + 1,
    smallest: Math.min(...parts.filter(e => !e.matches('img')).map(e => parseFloat(getComputedStyle(e).fontSize))), ...(window.__more ? window.__more() : {}) };
};
const settle = () => { draw(); document.body.dataset.m = JSON.stringify(window.__measure()); window.__ready = 1; };
addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
addEventListener('resize', draw);
settle();
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 3000))]).then(settle);
addEventListener('load', settle);
