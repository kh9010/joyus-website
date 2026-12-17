// The homepage's clock: the projects one after another in the order of the strip, so the line under them runs left to right, then round again.
// Choosing a kind goes to that kind's next project; choosing anything holds the clock for 15 s. ?kind=story&n=1 parks on one (for pictures).
import { KINDS } from './projects.js';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const q = new URLSearchParams(location.search), SLOW = +q.get('slow') || 1;
export function rotation(list, { leave, show, dwell = 6000, out = 450 }) {
  let at = 0, timer = null, resume = null;
  const now = () => { const piece = list[at], i = KINDS.findIndex(k => k.id === piece.kind); return { kind: KINDS[i], piece, i }; };
  const go = (n) => { at = n; if (reduce) return show(now()); leave(); setTimeout(() => show(now()), out * SLOW); };
  const play = () => { clearInterval(timer); if (reduce) return; timer = setInterval(() => { if (!document.hidden) go((at + 1) % list.length); }, dwell * SLOW); };   // with motion off nothing changes unless it is asked to
  const stop = () => { clearInterval(timer); clearTimeout(resume); };
  const hold = () => { clearInterval(timer); clearTimeout(resume); resume = setTimeout(play, 15000 * SLOW); };
  const choose = (i) => { for (let s = 1; s <= list.length; s++) { const n = (at + s) % list.length; if (list[n].kind === KINDS[i].id) { go(n); break; } } hold(); };
  const pick = (id) => { go(list.findIndex(p => p.id === id)); hold(); };
  if (q.get('kind')) { const L = list.filter(p => p.kind === q.get('kind')); at = list.indexOf(L[(+q.get('n') || 0) % L.length]); show(now()); } else { show(now()); if (!q.has('still')) play(); }
  return { choose, pick, hold, stop, now };
}
