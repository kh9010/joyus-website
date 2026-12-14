// Study 193: finding a line on a page that moves as you scroll. Shared by the desk (desk.js, on the page in its frame)
// and by build.mjs / shoot.mjs (on the page itself). Many of the case pages are scroll-driven: a line exists in the page
// the whole time but is only shown (opacity, a sticky stage) over one stretch of the scroll, so scrollIntoView is not
// enough. seen() scores how much of an element is on screen and shown (1 = all of it); scan() walks the page's scroll
// and returns, for each element, the middle of the longest stretch where it is best seen; seek() goes there.
window.D193 = (() => {
  const frames = (W, n = 2) => new Promise((r) => { const f = () => (--n ? W.requestAnimationFrame(f) : r()); W.requestAnimationFrame(f); });
  const timeout = (W, ms) => new Promise((r) => setTimeout(r, ms));   // this window's own timer: the desk's frame can be swapped mid-seek, and its timers stop with it
  const tick = (W) => Promise.race([frames(W), timeout(W, 120)]);   // a frame where frames run, a short wait where they do not
  function seen(W, e) {
    if (!e || !e.isConnected) return 0;
    let o = 1;
    for (let x = e; x && x.nodeType === 1; x = x.parentElement) {
      const c = W.getComputedStyle(x);
      if (c.display === 'none' || c.visibility === 'hidden') return 0;
      o *= +c.opacity;
    }
    if (o <= 0.5) return 0;
    const H = W.innerHeight, Wd = W.innerWidth;
    let all = 0, vis = 0;
    for (const r of e.getClientRects()) {
      const a = r.width * r.height; if (!a) continue;
      all += a;
      const w = Math.max(0, Math.min(r.right, Wd) - Math.max(r.left, 0)), h = Math.max(0, Math.min(r.bottom, H) - Math.max(r.top, 0));
      vis += w * h;
    }
    return all ? vis / all : 0;
  }
  // a line inside a row that scrolls sideways (150's cards on a phone): bring it into that row first
  function reveal(W, e) {
    for (let x = e && e.parentElement; x && x !== W.document.body; x = x.parentElement) {
      if (x.scrollWidth <= x.clientWidth + 4 || !/auto|scroll/.test(W.getComputedStyle(x).overflowX)) continue;
      const r = e.getBoundingClientRect(), b = x.getBoundingClientRect();
      x.scrollTo({ left: x.scrollLeft + (r.left + r.width / 2) - (b.left + b.width / 2), behavior: 'instant' });
    }
  }
  // the best of a line's places (139's callouts are on the page and in the phone's list): revealed, then scored
  const best = (W, list) => Math.max(0, ...[].concat(list).filter(Boolean).map((e) => { reveal(W, e); return seen(W, e); }));
  const maxY = (W) => Math.max(0, W.document.scrollingElement.scrollHeight - W.innerHeight);
  async function go(W, y) { W.scrollTo({ top: y, left: 0, behavior: 'instant' }); W.dispatchEvent(new W.Event('scroll')); await tick(W); }
  // while looking, the page's own fades are switched off (139's callouts fade in over .45s, so a look two frames
  // after a scroll would miss them; on a phone its list rises in by an animation, not a transition, so animations
  // jump to their end too: 14 Dec, callouts 1 and 4 were missed there); the style is taken out again when the look is done
  async function still(W, fn) {
    const css = W.document.createElement('style');
    css.textContent = '*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;scroll-behavior:auto!important}';
    W.document.head.append(css);
    try { return await fn(); } finally { css.remove(); }
  }
  // els: an element (or the list of a line's places) per entry. Returns [{f, score, texts}] where f is the share of the scroll to go to.
  const scan = (W, els, stepShare = 0.2) => still(W, () => scan1(W, els, stepShare));
  async function scan1(W, els, stepShare) {
    const M = maxY(W), step = Math.max(24, W.innerHeight * stepShare), ys = [];
    for (let y = 0; y < M; y += step) ys.push(Math.round(y));
    ys.push(M);
    const top = els.map(() => ({ score: 0, runs: [], texts: new Set() }));
    for (const y of ys) {
      await go(W, y);
      els.forEach((e, i) => {
        const s = best(W, e), b = top[i];
        for (const x of [].concat(e)) if (x) b.texts.add(x.textContent);
        if (s > b.score + 0.01) { b.score = s; b.runs = [[y, y]]; }
        else if (s > 0 && Math.abs(s - b.score) <= 0.01) { const last = b.runs[b.runs.length - 1]; if (last && last[1] === b.prev) last[1] = y; else b.runs.push([y, y]); }
        b.prev = y;
      });
    }
    return top.map((b) => {
      const run = b.runs.sort((p, q) => (q[1] - q[0]) - (p[1] - p[0]))[0];
      return { f: run && M ? +(((run[0] + run[1]) / 2) / M).toFixed(4) : 0, score: +b.score.toFixed(3), texts: [...b.texts] };
    });
  }
  // go to where e is best seen: the hint first (a share of the scroll, from build.mjs), then where it is now, then a full scan
  const seek = (W, list, hint) => still(W, () => seek1(W, list, hint));
  async function seek1(W, list, hint) {
    list = [].concat(list).filter(Boolean);
    if (!list.length) return 0;
    if (hint != null) { await go(W, Math.round(hint * maxY(W))); if (best(W, list) >= 0.98) return 1; }
    // a line in the page's normal flow: centre it
    for (const e of list) {
      const r = e.getBoundingClientRect();
      if (!r.height) continue;
      await go(W, Math.max(0, W.scrollY + r.top - (W.innerHeight - Math.min(r.height, W.innerHeight)) / 2));
      if (best(W, list) >= 0.98) return 1;
    }
    const [b] = await scan1(W, [list], 0.15);
    if (b.score > 0) await go(W, Math.round(b.f * maxY(W)));
    return best(W, list);
  }
  return { seen, best, reveal, scan, seek, go, maxY, tick };
})();
