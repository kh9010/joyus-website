// Study 154: 153's timing.cjs with one change: the screens are the layers the page has (154 has no screen 3), not a fixed list.
// Study 153: reads a page's timing out of its own code (the run's height in its CSS, the fade length its script uses,
// and the data-a / data-b / data-at in its markup) and turns it into vh of scroll. build.cjs writes the front page's
// numbers from this; check.cjs holds the front page to it. 1vh of scroll = 8.44px on a 390x844 phone.
const fs = require('node:fs');
const path = require('node:path');
const parse = require('./parse.cjs');
const r1 = (x) => Math.round(x * 10) / 10;
module.exports = function timing(file) {
  const html = fs.readFileSync(file, 'utf8'), dir = path.dirname(file);
  const css = fs.readFileSync(path.join(dir, 'case.css'), 'utf8') + (html.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1];
  const runVh = +[...css.matchAll(/#run\{[^}]*height:(\d+(?:\.\d+)?)vh/g)].pop()[1];
  const S = runVh - 100; // scroll through the run: its height less the one screen the stage stays on
  const js = fs.readFileSync(path.join(dir, (html.match(/<script src="([^"]+)"/) || [])[1]), 'utf8');
  const fadeP = /dataset\.fade/.test(js) ? +(html.match(/<body[^>]*data-fade="([^"]+)"/) || [])[1] : +js.match(/ramp\(p, a, a \+ ([.\d]+)\)/)[1];
  const vh = (p) => r1(p * S), F = r1(fadeP * S);
  const { els } = parse(html);
  const byId = (id) => els.find(e => e.attrs.id === id);
  // each screen: when it is fully up (the latest of its own data-a and those of the lines inside it that come with it, not the note,
  // which comes later on purpose), and when it starts to go (the earliest data-b inside it if the layer has none)
  const layers = [...html.matchAll(/<(?:div|h1) id="(\w+)" class="layer/g)].map(m => m[1]).map(id => {
    const e = byId(id);
    const inside = els.filter(x => x.from > e.from && x.from < e.from + e.inner.length && x.attrs['data-b'] !== undefined);
    const a = +e.attrs['data-a'], b = e.attrs['data-b'] !== undefined ? +e.attrs['data-b'] : inside.length ? Math.min(...inside.map(x => +x.attrs['data-b'])) : 1;
    const late = els.filter(x => x.from > e.from && x.from < e.from + e.inner.length && x.attrs['data-a'] !== undefined && x.attrs['data-ph'] !== 'c.note').map(x => +x.attrs['data-a']);
    const up = a < 0 ? 0 : Math.max(a, ...late) * S + F, goes = b >= 1 ? S : b * S - F;
    return { id, upAt: r1(up), goesAt: r1(goes), hold: r1(goes - up) };
  });
  const had = byId('had');
  const c = els.filter(e => e.attrs.class === 'c' && e.from > had.from && e.from < had.from + had.inner.length).map(e => +e.attrs['data-at']);
  const note = els.find(e => e.attrs['data-ph'] === 'c.note');
  const H = layers[1];
  return {
    runVh, scrollVh: S, fadeVh: F,
    phrases: c.length,
    countVh: vh(c[c.length - 1] - c[0]),             // first phrase lit to last phrase lit
    countPx: Math.round((c[c.length - 1] - c[0]) * S * 8.44),
    stepVh: vh(c[1] - c[0]),                         // between one phrase and the next
    noteUpVh: r1(+note.attrs['data-a'] * S + F - H.upAt), // from the biography fully up to "All of it true at once." fully up
    finishedHoldVh: r1(H.goesAt - (+note.attrs['data-a'] * S + F)), // "All of it true at once." fully up, before the section starts to go
    sectionVh: H.hold,                               // the old biography fully up, start to end
    layers,
  };
};
