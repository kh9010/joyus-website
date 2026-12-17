// Canvases sized to their box, and pictures loaded once.
export const DPR = Math.min(2, window.devicePixelRatio || 1);
export function fit(c, x, y, w, h) { Object.assign(c.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }); const W = Math.round(w * DPR), H = Math.round(h * DPR); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const ctx = c.getContext('2d'); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, w, h); return ctx; }
export function layer(host, cls = '') { const c = document.createElement('canvas'); c.className = 'layer ' + cls; c.setAttribute('aria-hidden', 'true'); host.prepend(c); return c; }
const pics = new Map();
export const pic = (src) => { if (!src) return Promise.resolve(null); if (!pics.has(src)) pics.set(src, new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; })); return pics.get(src); };
