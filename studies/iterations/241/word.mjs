// Study 240: the word "Joyus" cut into stones by the Brand Studio's own pattern system (joyus/brand-lab/pattern-core.js, copied to brand/).
// Each letter of Bricolage Grotesque Black is one shape to fill. Writes brand/joyus.svg, 1000 units to the em, baseline at 0.
// node 240/word.mjs [seed]   (the studies server must be up)
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), pw = createRequire('C:/Users/divya/Work/Renpy Game Trial/Field generator/package.json')('playwright');
const b = await pw.chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--disable-gpu'] }), p = await b.newPage();
p.on('pageerror', e => console.log(String(e)));
await p.goto('http://localhost:8794/studies/iterations/238/home.html?still');
const out = await p.evaluate(async (seed0) => {
  const { generatePattern, patternSettings } = await import('/studies/iterations/241/brand/pattern-core.js');
  await document.fonts.load("900 100px 'Bricolage Grotesque'");
  const R = 1024, EM = R * .98, font = `900 ${EM}px 'Bricolage Grotesque'`, N = { J: 8, o: 9, y: 10, u: 9, s: 9 }, PAL = ['#f25aa3', '#7a35f0', '#2fc0d8', '#ffcb1f'], TRACK = -.02, BASE = .74;
  const cv = document.createElement('canvas'); cv.width = cv.height = R; const c = cv.getContext('2d', { willReadFrequently: true }); c.font = font;
  const area = (P) => Math.abs(P.reduce((v, p, i) => { const q = P[(i + 1) % P.length]; return v + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
  const hull = (P) => { const Q = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (L) => { const H = []; for (const p of L) { while (H.length > 1 && (H.at(-1)[0] - H.at(-2)[0]) * (p[1] - H.at(-2)[1]) - (H.at(-1)[1] - H.at(-2)[1]) * (p[0] - H.at(-2)[0]) <= 0) H.pop(); H.push(p); } H.pop(); return H; }; return [...half(Q), ...half(Q.reverse())]; };
  let x = 0, svg = '', all = 0; const word = 'Joyus';
  for (let i = 0; i < word.length; i++) {
    const l = word[i], m = c.measureText(l), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, ox = (R - w) / 2 + m.actualBoundingBoxLeft;
    c.clearRect(0, 0, R, R); c.fillText(l, ox, R * BASE);
    { // Bricolage has ink traps, narrow notches where a bowl meets a stem; a stone there comes out hooked. Grown by 17 and shrunk by 17, they close.
      const round = (src, r) => { const n = document.createElement('canvas'); n.width = n.height = R; const x2 = n.getContext('2d'); for (let q = 0; q < 48; q++) x2.drawImage(src, Math.cos(q * Math.PI / 24) * r, Math.sin(q * Math.PI / 24) * r); for (let q = 0; q < 24; q++) x2.drawImage(src, Math.cos(q * Math.PI / 12) * r / 2, Math.sin(q * Math.PI / 12) * r / 2); x2.drawImage(src, 0, 0); return n; };
      const not = (src) => { const n = document.createElement('canvas'); n.width = n.height = R; const x2 = n.getContext('2d'); x2.fillRect(0, 0, R, R); x2.globalCompositeOperation = 'destination-out'; x2.drawImage(src, 0, 0); return n; };
      const shut = not(round(not(round(cv, 17)), 17)); c.drawImage(shut, 0, 0); }
    const px = c.getImageData(0, 0, R, R).data, bin = new Uint8Array(R * R), alpha = new Uint8Array(R * R); for (let k = 0; k < bin.length; k++) { alpha[k] = px[k * 4 + 3]; bin[k] = alpha[k] > 127 ? 1 : 0; }
    // of 140 cuts, the one with the plainest stones: none tiny, none hooked round a notch (how much of its own convex outline each fills)
    let got = null, top = 0;
    for (let t = 0; t < 140; t++) {
      const g = generatePattern(patternSettings({ seed: seed0 + l + t, count: N[l], sizes: 'even', gap: 20, round: 42, boundary: 'letter', palette: PAL }), 0, { R, bin, alpha });
      if (!g.ok || new Set(g.colours).size < 4) continue;
      const A = [], full = g.paths.map(q => { const Z = q.d.split('Z').filter(Boolean).map(r => r.slice(1).split('L').map(z => z.split(' ').map(Number))); if (Z.length > 1) return 0; const P = Z[0], a = area(P); A.push(a); return a / area(hull(P)); });
      const score = Math.min(...full) * Math.min(1, Math.min(...A) / Math.max(...A) / .5); if (score > top) { top = score; got = g; }
    }
    if (!got) throw new Error('no cut for ' + l);
    const k = 1000 / EM * R / 1080, dx = x - ox * 1000 / EM, dy = -BASE * R * 1000 / EM;
    svg += `<g>` + got.paths.map(q => `<path fill="${q.fill}" d="${q.d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => (a * k + dx).toFixed(1) + ' ' + (b * k + dy).toFixed(1))}"/>`).join('') + '</g>'; all += got.paths.length;
    const next = word[i + 1]; x += (next ? c.measureText(l + next).width - c.measureText(next).width : m.width) * 1000 / EM + TRACK * 1000;
  }
  return { svg, w: x - TRACK * 1000, all };
}, process.argv[2] || 'joyus');
await b.close();
// points closer than half a unit to the line they sit on are not needed
const thin = out.svg.replace(/d="([^"]+)"/g, (_, d) => 'd="' + d.split('Z').filter(Boolean).map(s => { const P = s.slice(1).split('L').map(q => q.split(' ').map(Number)), keep = (A) => { if (A.length < 3) return A; const [a, z] = [A[0], A[A.length - 1]], L = Math.hypot(z[0] - a[0], z[1] - a[1]); let m = 0, at = 0; for (let i = 1; i < A.length - 1; i++) { const d = L < 1e-6 ? Math.hypot(A[i][0] - a[0], A[i][1] - a[1]) : Math.abs((z[0] - a[0]) * (A[i][1] - a[1]) - (z[1] - a[1]) * (A[i][0] - a[0])) / L; if (d > m) { m = d; at = i; } } return m < .35 ? [a, z] : [...keep(A.slice(0, at + 1)).slice(0, -1), ...keep(A.slice(at))]; };
  return 'M' + keep(P).map(q => q.join(' ')).join('L') + 'Z'; }).join('') + '"');
fs.writeFileSync(path.join(HERE, 'brand/joyus.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -740 ${Math.round(out.w)} 960" fill-rule="evenodd">${thin}</svg>`);
console.log(Math.round(out.w), out.all, 'stones', Math.round(thin.length / 1024) + ' KB');
