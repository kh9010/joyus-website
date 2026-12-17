// What a story needs to keep going on any machine: waits that end, less work for a slow phone, and fixed moments when motion is off.
// If a story cannot run at all (no JavaScript, no 3D, a file that never came), the page shows it plainly instead: see .plain in frame.css
// and the few lines at the top of every page (site-parts/stamp.mjs).
export const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const low = !!(navigator.connection?.saveData || navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4);
const within = (p, ms) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise(r => setTimeout(r, ms))]);
// the fonts, or four seconds, whichever is first; the story then starts in whatever type there is
export const fonts = (list = []) => within(Promise.all([...list.map(f => document.fonts.load(f)), document.fonts.ready]), 4000);
// the moment nearest to u, from a story's list of them: with motion off it goes from one to the next and nothing is caught half way
export const nearest = (u, list) => list.reduce((a, b) => Math.abs(b - u) < Math.abs(a - u) ? b : a);
// Watches how long frames take. Too slow: the drawing gets coarser, a step at a time; still too slow at the coarsest: calm, and the story
// draws only when the reader scrolls. resize() is called when the size to draw at has changed.
export function pace(resize) {
  let last = 0, n = -10, sum = 0; const P = { scale: low ? .75 : 1, calm: false, dpr: () => Math.min(2, devicePixelRatio || 1) * P.scale };
  P.tick = (now) => { const d = now - last; last = now; if (P.calm || d > 1000 || document.hidden) return; if (++n <= 0) { sum = 0; return; } sum += d; if (n < 24) return;
    const a = sum / n; n = -6; sum = 0; if (a < 40) return; if (P.scale > .5) { P.scale = Math.max(.5, P.scale * .75); resize(); } else if (a > 55) P.calm = true; };
  return P;
}
