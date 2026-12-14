// Study 193: reads every line of the desk's pages out of the pages as they render, and writes lines.json.
// Run with the studies server up: node studies/iterations/193/build.mjs  (BASE=http://127.0.0.1:<port> for another server).
// Nothing in the studies it reads is written: the pages are opened in headless Chrome and only looked at.
//   pages.json  the pages (the one list; a tenth page is a line there, then this)
//   whose.json  whose each line is (his, kept, placeholder, quoted), from the studies' own records
// For each page file: the lines (data-ph / data-q marked lines where the study marks them; else every block of words
// on the page that is not the site's chrome), each with one CSS selector that finds exactly that element; 139, 142 and
// 143 take 144's rows (same ids, so a note saved on either desk is the same note). Then the page's scroll is walked at
// wide (1440x900) and phone (390x844) sizes: where each line is best seen (the desk's hint), and whether the page's
// own script rewrites it (live: the desk marks it, never swaps its words). Lines shared by a page's variants are one row.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chrome } from './cdp.mjs';
import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const BASE = process.env.BASE || 'http://127.0.0.1:8794';
const J = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const { pages } = J('pages.json');
const WHOSE = J('whose.json');
const L144 = J('../144/lines.json');
const SEEK = fs.readFileSync(path.join(here, 'seek.js'), 'utf8');
const sitemap = J('../../sitemap/pages.json');
const items = []; (function walk(n) { if (Array.isArray(n)) return n.forEach(walk); if (n && typeof n === 'object') { if (n.id) items.push(n); (n.kids || n.tree || []).forEach(walk); } })(sitemap.tree);
// 192's frame marks (a.f2-sub) as words: Screen 2, the line under
const frame = (ph) => { const m = /f(\d)-(big|sub|head)$/.exec(ph || ''); return m && 'Screen ' + m[1] + ', ' + { big: 'large line', sub: 'the line under', head: 'label' }[m[2]]; };
const norm = (t) => String(t).normalize('NFC').replace(/\s+/g, ' ').trim();

// in the page: the lines, in document order, each with a selector that finds only it (nth-of-type, not nth-child:
// the desk puts a <section> before Say hi and the footer on pages with no closing section, and that must not move them)
const EXTRACT = `(() => {
  const SKIP = 'script,style,svg,head,header.top,[data-chrome],#roster,a[href^="mailto"],a.next,.parts,.on a,.hi a';
  const skip = (e) => e.closest(SKIP);
  const own = (e) => { let t = ''; const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (!skip(n.parentElement)) t += n.data; return t.replace(/\\s+/g, ' ').trim(); };
  const block = (e) => getComputedStyle(e).display !== 'inline';
  const all = [...document.body.querySelectorAll('*')].filter((e) => !skip(e) && own(e));
  const rows = new Set(all.filter((e) => e.matches('[data-ph],[data-q]') && !e.parentElement.closest('[data-ph],[data-q]')));
  for (const e of all) {
    if (rows.has(e) || e.closest('[data-ph],[data-q]') || !block(e) || e.querySelector('[data-ph],[data-q]')) continue;
    if ([...e.querySelectorAll('*')].some((d) => !skip(d) && block(d) && own(d))) continue;
    if (/^\\d+$/.test(own(e))) continue;                       // a badge's number
    rows.add(e);
  }
  const uniq = (s) => { try { return document.querySelectorAll(s).length === 1; } catch { return false; } };
  const sel = (e) => {
    for (const a of ['data-ph', 'data-q']) if (e.hasAttribute(a)) { const s = '[' + a + '="' + e.getAttribute(a) + '"]'; if (uniq(s)) return s; }
    const parts = [];
    for (let x = e; x && x !== document.body; x = x.parentElement) {
      if (x.id && uniq('#' + CSS.escape(x.id))) { parts.unshift('#' + CSS.escape(x.id)); return parts.join(' > '); }
      parts.unshift(x.tagName.toLowerCase() + ':nth-of-type(' + ([...x.parentElement.children].filter((k) => k.tagName === x.tagName).indexOf(x) + 1) + ')');
    }
    return 'body > ' + parts.join(' > ');
  };
  return [...rows].sort((a, b) => (a.compareDocumentPosition(b) & 4 ? -1 : 1)).map((e) => ({ sel: sel(e), text: own(e), ph: e.dataset.ph || null, q: e.dataset.q || null }));
})()`;

// in the page: 144's rows found by their words, as 144's page view finds them (deepest element whose words are the row's,
// whitespace aside); a row shown in two places (139's callouts, on the page and in the phone's list) keeps both
const LOCATE = (rows) => `(() => {
  const rows = ${JSON.stringify(rows)};
  const strip = (t) => String(t).normalize('NFC').replace(/\\s+/g, '');
  const all = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('script,style,head'));
  const uniq = (s) => document.querySelectorAll(s).length === 1;
  const sel = (e) => { const parts = []; for (let x = e; x && x !== document.body; x = x.parentElement) { if (x.id && uniq('#' + CSS.escape(x.id))) { parts.unshift('#' + CSS.escape(x.id)); return parts.join(' > '); } parts.unshift(x.tagName.toLowerCase() + ':nth-of-type(' + ([...x.parentElement.children].filter((k) => k.tagName === x.tagName).indexOf(x) + 1) + ')'); } return 'body > ' + parts.join(' > '); };
  const used = new Set();
  return rows.map((r) => {
    if (r.sel) return { id: r.id, sels: [r.sel] };
    const t = strip(r.text);
    let hits = all.filter((e) => strip(e.textContent) === t && !used.has(e));
    hits = hits.filter((e) => !hits.some((o) => o !== e && e.contains(o)));
    hits.forEach((e) => used.add(e));
    return { id: r.id, sels: hits.map(sel) };
  });
})()`;

const READY = "window.__ready || (!document.querySelector('script') && document.readyState === 'complete' && document.fonts.status === 'loaded')";   // a page with no script of its own (211) is ready once loaded
const c = await chrome();
const out = [];
const problems = [];
try {
  for (const P of pages) {
    const W = WHOSE[P.id] || { rules: [] };
    const words = W.words ? J('../' + W.words).lines : null;
    const item = items.find((n) => n.id === P.item);
    const byKey = new Map();          // a line shared by a page's variants is one row
    for (const [file, vname] of P.files) {
      const v = vname ? vname.split(' ')[0] : '';
      const study = file.split('/')[0];
      await c.visit(BASE + '/studies/iterations/' + file, 1440, 900);
      try { await c.waitFor(READY, 10000); } catch { problems.push(file + ': no __ready'); }
      let found;
      const from144 = L144.filter((l) => l.study === study);
      if (from144.length) {
        const live = (W.rules || []).filter((r) => r.live).map((r) => r.id);
        const loc = await c.evaluate(LOCATE(from144.map((l) => ({ id: l.id, text: l.text, sel: live.includes(l.id) ? '#count' : null }))));
        found = loc.map((x) => { const l = from144.find((r) => r.id === x.id); return { id: l.id, label: l.label, text: l.text, sels: x.sels, quoted: l.quoted, placeholder: l.placeholder }; });
      } else {
        found = (await c.evaluate(EXTRACT)).map((x) => ({ ...x, sels: [x.sel] }));
      }
      // a section the desk does not show (pages.json hide, e.g. In plain words, removed 10 Dec): its lines are no rows;
      // they still take their place in the count, so no later row's id moves
      if (P.hide) {
        const gone = await c.evaluate(`(() => ${JSON.stringify(found.map((f) => f.sels[0] || null))}.map((s) => { const e = s && document.querySelector(s); return !!(e && e.closest(${JSON.stringify(P.hide.sel)})); }))()`);
        found.forEach((f, i) => { f.gone = gone[i]; });
      }
      let n = 0;
      for (const f of found) {
        if (!f.sels.length) { problems.push(file + ': ' + (f.id || f.text) + ' not found'); continue; }
        const text = norm(f.text);
        // whose: the first rule that matches
        const rule = (W.rules || []).find((r) => (r.id && (r.id === f.id || (r.id.endsWith('*') && f.id && f.id.startsWith(r.id.slice(0, -1)))))
          || (r.ph && f.ph && (r.ph === '*' || r.ph === f.ph)) || (r.q && f.q && (r.q === '*' || r.q === f.q))
          || (r.t != null && !f.id && !f.ph && !f.q && text.startsWith(r.t))) || {};
        const w = words && words.find((x) => norm(x.line) === text);
        let kind = rule.kind, whose = rule.whose;
        if (!kind && w) [kind, whose] = W.map[w.whose];
        if (!kind && f.id) { kind = f.quoted ? 'q' : f.placeholder ? 'ph' : 'ours'; whose = f.quoted || (f.placeholder ? 'placeholder' : 'kept'); }
        if (!kind) { kind = f.q ? 'q' : f.ph ? 'ph' : 'ours'; whose = f.q ? 'quoted' : f.ph ? 'placeholder' : 'kept'; }
        if (f.id && f.quoted && !rule.unlock) { kind = 'q'; whose = f.quoted; }       // 144's quoted rows stay quoted, unless a rule unlocks them (142's asks, 10 Dec)
        // the key a line is shared by across variants: its mark, else its words and which of those words it is
        const key = f.id || (f.ph ? 'ph:' + f.ph : (f.q ? 'q:' + f.q + ':' : 't:') + text + ':' + found.slice(0, found.indexOf(f)).filter((g) => !g.id && g.ph === f.ph && g.q === f.q && norm(g.text) === text).length);
        let row = byKey.get(key);
        if (!row) {
          n++;
          const id = f.id || (study + '-' + (f.ph ? f.ph.replace(/[^a-z0-9]+/gi, '-') : w ? w.id : (f.q ? 'q-' : '') + String(byKey.size + 1).padStart(2, '0')));
          row = { id, page: P.id, label: f.label || rule.label || (w && W.labels && W.labels[w.id]) || frame(f.ph) || 'Line ' + (byKey.size + 1), text, kind, whose, at: {} };
          if (rule.blurb) row.blurb = true;
          if (rule.seekWith) row.seekWith = rule.seekWith;
          if (f.gone) row.gone = P.hide.why;
          byKey.set(key, row);
        }
        // a mark the page uses more than once (180's "the work deck" label, under two of its whys): one row, every place
        // (14 Dec, Kahran: "I should be able to change the first 'work deck'"; before, only the last place was the row's)
        if (row.at[file]) row.at[file].also = [...(row.at[file].also || []), ...f.sels];
        else { row.at[file] = { sel: f.sels[0] }; if (f.sels.length > 1) row.at[file].also = f.sels.slice(1); }
      }
    }
    const rows = [...byKey.values()].filter((r) => !r.gone);
    // ids are unique across the desk
    for (const r of rows) if (out.some((o) => o.id === r.id) || rows.filter((o) => o.id === r.id).length > 1) problems.push('duplicate id ' + r.id);
    // the closing-section rows, offered where the page has none: 191's form, words from the site map where it has them
    if (P.blurb === 'append') {
      const type = P.title.slice(P.client.length).trim();
      const pre = { who: P.client, what: type, short: (item && item.line) || '', came: '', tag: [P.client, type.toLowerCase(), 'Kahran Singh and Divya Tak'].join(' · ') };
      const LAB = { who: 'Who', what: 'What', short: 'In short', came: 'What came of it', tag: 'Tag' };
      for (const k of Object.keys(pre)) rows.push({ id: P.id + '-end-' + k, page: P.id, label: 'Closing section, ' + LAB[k], text: pre[k], kind: 'ph', whose: 'placeholder: the closing section, ' + (k === 'short' ? 'the site map\'s line' : k === 'came' ? 'empty' : 'from the site map'), blurb: true, appended: k,
        at: Object.fromEntries(P.files.map(([f]) => [f, { sel: '[data-d193="' + k + '"]' }])) });
    }
    // the homepage block (10 Dec): Divya's question and three real options, then the blurb (what we did, shown once they
    // choose), last; all shown in the desk's own block at the page's end, in the preview only
    for (const [k, lab] of [['q', 'Homepage, the question'], ['ours', 'Homepage, the option we chose'], ['alt1', 'Homepage, another real option'], ['alt2', 'Homepage, another real option (2)']])
      rows.push({ id: P.id + '-home-' + k, page: P.id, label: lab, text: '', kind: 'ph', whose: 'placeholder: the homepage question and options (Divya, 10 Dec)', appended: 'home-' + k,
        at: Object.fromEntries(P.files.map(([f]) => [f, { sel: '[data-d193="home-' + k + '"]' }])) });
    rows.push({ id: P.id + '-home', page: P.id, label: 'Homepage, what we did (shown after they choose)', text: (item && item.line) || '', kind: 'ph', whose: 'placeholder: the homepage blurb, the site map\'s line', appended: 'home',
      at: Object.fromEntries(P.files.map(([f]) => [f, { sel: '[data-d193="home"]' }])) });
    out.push(...rows);
  }

  // where each line is best seen, wide and phone, and which lines the page's script rewrites
  await c.evaluate(SEEK);
  for (const P of pages) for (const [file] of P.files) {
    const rows = out.filter((r) => r.at[file] && !r.appended);
    for (const [size, w, h] of [['wide', 1440, 900], ['phone', 390, 844]]) {
      await c.visit(BASE + '/studies/iterations/' + file, w, h);
      try { await c.waitFor(READY, 10000); } catch {}
      await c.evaluate(SEEK);
      const res = await c.evaluate(`(async () => { const sels = ${JSON.stringify(rows.map((r) => { const t = r.seekWith ? out.find((o) => o.id === r.seekWith).at[file] : r.at[file]; return [t.sel, ...(t.also || [])]; }))};
        return D193.scan(window, sels.map((g) => g.map((s) => document.querySelector(s))), 0.12); })()`);
      rows.forEach((r, i) => {
        r.at[file][size] = res[i].f;
        if (res[i].score < 0.5) problems.push(file + ' ' + size + ': ' + r.id + ' never seen (' + res[i].score + ')');
        if (res[i].texts.length > 1 && !r.live) r.live = true;
      });
    }
  }
} finally { c.close(); }

fs.writeFileSync(path.join(here, 'lines.json'), JSON.stringify(out, null, 1) + '\n');
// the pages as they were read: their git blob ids, which check.cjs holds them to (the desk never changes a page)
const frozen = Object.fromEntries(pages.flatMap((p) => p.files.map(([f]) => [f, execFileSync('git', ['hash-object', path.join(here, '..', f)], { encoding: 'utf8' }).trim()])));
fs.writeFileSync(path.join(here, 'frozen.json'), JSON.stringify(frozen, null, 1) + '\n');
const count = (p) => out.filter((r) => r.page === p.id);
for (const p of pages) console.log(p.id.padEnd(16), count(p).length + ' rows,', count(p).filter((r) => r.kind === 'ph').length + ' placeholders,', count(p).filter((r) => r.kind === 'q').length + ' quoted,', count(p).filter((r) => r.live).length + ' live');
if (problems.length) { console.log('problems:\n  ' + problems.join('\n  ')); process.exitCode = 1; }
