// The wireframe's rotation (Study 02, round 4), shared by a, b and c: each kind of work stays a while, then the next;
// after the last, every kind moves on to its next piece. Choosing a kind shows it and holds the rotation for 15 s.
// ?kind=story&n=1 parks on one piece (for pictures and checks). A page passes leave() and show(); show gets { kind, piece, i }.
import { KINDS, PIECES } from './data.js';
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SLOW = +new URLSearchParams(location.search).get('slow') || 1;   // see kit.js
export function rotation({ leave, show, dwell = 6000, out = 450 }) {
  dwell *= SLOW; out *= SLOW;
  const P = KINDS.map(k => ({ ...k, pieces: PIECES.filter(p => p.kind === k.id), cursor: 0 }));
  const q = new URLSearchParams(location.search);
  const st = { i: 0, paused: false, parked: false, since: performance.now(), dwell };
  let timer = null, resume = null;
  const now = () => ({ kind: P[st.i], piece: P[st.i].pieces[P[st.i].cursor], i: st.i, st });
  function go(i, quick) {
    const before = now(); st.i = i; st.since = performance.now();
    if (reduce || quick) { show(now(), before); return; }
    leave(before); setTimeout(() => show(now(), before), out);
  }
  function tick() { const n = (st.i + 1) % P.length; if (n === 0) P.forEach(k => k.cursor = (k.cursor + 1) % k.pieces.length); go(n); }
  function play() { st.paused = false; clearInterval(timer); timer = setInterval(tick, dwell); }
  function hold() { st.paused = true; clearInterval(timer); clearTimeout(resume); resume = setTimeout(play, 15000 * SLOW); }
  const choose = (i) => { if (i === st.i) P[i].cursor = (P[i].cursor + 1) % P[i].pieces.length; go(i); hold(); };
  if (q.get('kind')) { st.i = P.findIndex(k => k.id === q.get('kind')); P[st.i].cursor = +(q.get('n') || 0); st.parked = st.paused = true; show(now(), null); }
  else { show(now(), null); if (!q.has('still')) play(); }
  const pick = (id) => { const i = P.findIndex(k => k.pieces.some(p => p.id === id)); P[i].cursor = P[i].pieces.findIndex(p => p.id === id); go(i); hold(); };   // 219: straight to one piece
  window.__choose = (id) => choose(P.findIndex(k => k.id === id));
  return { choose, pick, hold, kinds: P, st, now };
}
