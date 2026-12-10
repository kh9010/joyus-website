// Study 205: the opening is a field of coloured pebbles; the J and "We are Joyus." are cut out of it (Divya, 10 Dec).
// The pebbles are a power diagram over a jittered grid, in the four colours. They drift a little, always (calm, never bouncy),
// and swell gently under the pointer. With reduced motion the field is drawn once, still.
import { power, clipBox, roundPath, rng } from './cells.js';
import { fit } from './kit.js';

const COLS = ['#f25aa3', '#2fc0d8', '#7d55d4', '#f5c63c'];

export function pebbles(canvas, { cell = 96, gap = 3, round = 8, reduce = false } = {}) {
  let W = 0, H = 0, sites = [], ptr = null, raf = 0;
  const host = canvas.parentElement;

  function build() {
    W = host.clientWidth; H = host.clientHeight; const R = rng(205); sites = [];
    const nx = Math.ceil(W / cell) + 1, ny = Math.ceil(H / (cell * 0.87)) + 1;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = (i + (j % 2) * 0.5 - 0.25 + (R() - 0.5) * 0.7) * cell, y = (j - 0.2 + (R() - 0.5) * 0.6) * cell * 0.87;
      // a colour unlike its left and upper neighbours, so no two of a colour run together
      const left = sites[sites.length - 1], up = sites[sites.length - nx];
      let c; do { c = COLS[Math.floor(R() * 4)]; } while ((left && left.c === c && i > 0) || (up && up.c === c));
      sites.push({ x0: x, y0: y, x, y, w: 0, c, ph: R() * 6.28, sp: 0.15 + R() * 0.2, a: cell * (0.06 + R() * 0.06) });
    }
  }

  function cutText(ctx) {
    // the J: the brand's J (Arial Black, as in brand/j.svg), as tall as the band allows
    const jh = H * 0.86, x0 = Math.max(24, W * 0.035);
    ctx.font = `900 ${jh}px "Arial Black", "Bricolage Grotesque", sans-serif`; ctx.textBaseline = 'alphabetic';
    const jm = ctx.measureText('J'), jw = jm.width, base = H / 2 + (jm.actualBoundingBoxAscent - jm.actualBoundingBoxDescent) / 2;
    ctx.fillText('J', x0, base);
    // the words, to the right of the J, as wide as fits
    const tx = x0 + jw + W * 0.03, room = W - tx - W * 0.035;
    let fs = H * 0.36; ctx.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`;
    const w0 = ctx.measureText('We are Joyus.').width; fs = Math.min(fs, fs * room / w0); ctx.font = `800 ${fs}px "Bricolage Grotesque", sans-serif`;
    const m = ctx.measureText('We are Joyus.');
    ctx.fillText('We are Joyus.', tx, H / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  }

  function draw(t) {
    const ctx = fit(canvas, 0, 0, W, H);
    for (const s of sites) {
      s.x = s.x0 + Math.sin(t * s.sp + s.ph) * s.a; s.y = s.y0 + Math.cos(t * s.sp * 0.8 + s.ph * 1.3) * s.a;
      const d = ptr ? Math.hypot(s.x - ptr[0], s.y - ptr[1]) : 1e9, target = d < cell * 2.2 ? (1 - d / (cell * 2.2)) * cell * cell * 0.9 : 0;
      s.w += (target - s.w) * 0.08;            // swell under the pointer, and settle back slowly
    }
    power(sites, [], gap).forEach((c) => {
      const P = clipBox(c.P, [0, 0, W, H]); if (P.length < 3) return;
      ctx.fillStyle = c.c; roundPath(ctx, P, round); ctx.fill();
    });
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = '#000'; cutText(ctx); ctx.globalCompositeOperation = 'source-over';
  }

  const loop = (now) => { draw(now / 1000); raf = requestAnimationFrame(loop); };
  build();
  new ResizeObserver(() => { build(); if (reduce) draw(0); }).observe(host);
  host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; });
  host.addEventListener('pointerleave', () => { ptr = null; });
  if (reduce) draw(0); else raf = requestAnimationFrame(loop);
  return { redraw: () => draw(performance.now() / 1000) };
}
