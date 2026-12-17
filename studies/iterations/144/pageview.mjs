// Study 144 (141's): driving the page view (page.html?p=NN) in headless Chrome, for shoot.mjs.
import { sleep } from './cdp.mjs';

export const STEPS = 50;
// the frame's scroll, as a share of everything the study page can scroll (its stage, then the close)
export const scrollFrame = (c, f) => c.evaluate(`(() => { const w = document.getElementById('frame').contentWindow; w.scrollTo(0, ${f} * (w.document.documentElement.scrollHeight - w.innerHeight)); return 1 })()`);
export const frameTop = (c) => c.evaluate(`(() => { const r = document.getElementById('frame').getBoundingClientRect(); return [r.left, r.top]; })()`);
export const state = (c) => c.evaluate('window.__page141.state()');

export async function open(c, base, study, w, h) {
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: w < 700, maxTouchPoints: w < 700 ? 5 : 0 });
  await c.visit(`${base}/studies/iterations/144/page.html?p=${study}`, w, h);
  await c.waitFor('window.__page141Ready', 30000);
  await sleep(300);
}
// a real tap (a touch on a phone, a mouse click on a wide screen) at a point in the frame
export async function tap(c, x, y, touch) {
  const [fx, fy] = await frameTop(c), X = fx + x, Y = fy + y;
  if (touch) await c.send('Input.synthesizeTapGesture', { x: X, y: Y, gestureSourceType: 'touch' });
  else for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x: X, y: Y, button: 'left', clickCount: 1 });
  await sleep(250);
}
// scroll the study page end to end; at each step note every row that can be tapped there, and a point that reaches it
export async function scan(c) {
  const reach = {};
  for (let i = 0; i <= STEPS; i++) {
    await scrollFrame(c, i / STEPS); await sleep(260);
    const p = await c.evaluate('window.__page141.probe()');
    for (const [id, xy] of Object.entries(p)) if (!reach[id]) reach[id] = [i, ...xy];
  }
  return reach;
}
