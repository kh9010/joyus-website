// The order of the projects: new on every visit, for any number of them. Shuffled, then the best of a few tries is kept: the same client never sits
// beside itself if that can be helped, kinds alternate, the first `show` hold every kind, and no visit opens on the project the last one opened on.
// Coming back with the browser's Back button keeps the order you left, so the page is as it was.
const get = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch { return null; } }, put = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); } catch { /* private window: a plain shuffle */ } };
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export function cost(L, show, last) {
  let c = L[0]?.id === last ? 50 : 0;
  L.forEach((p, i) => { if (i && L[i - 1].client === p.client) c += 20; if (i > 1 && L[i - 2].client === p.client) c += 3; if (i && L[i - 1].kind === p.kind) c += 2; });
  const top = new Set(L.slice(0, show).map(p => p.kind)); new Set(L.map(p => p.kind)).forEach(k => { if (!top.has(k)) c += 100; });
  return c;
}
export function order(list, { key, show = list.length }) {
  const back = performance.getEntriesByType('navigation')[0]?.type === 'back_forward', kept = back && get(sessionStorage, key);
  let best = null;
  if (kept && kept.length === list.length && kept.every(id => list.some(p => p.id === id))) best = kept.map(id => list.find(p => p.id === id));
  else { const last = get(localStorage, key + '-first'); let low = Infinity; for (let n = 0; n < 60; n++) { const L = shuffle(list), c = cost(L, show, last); if (c < low) { low = c; best = L; } } }
  put(sessionStorage, key, best.map(p => p.id)); put(localStorage, key + '-first', best[0]?.id); return best.slice(0, show);
}
