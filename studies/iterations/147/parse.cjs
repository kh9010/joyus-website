// A small HTML reader for Study 146's check and build: every element with its attributes, its raw inner HTML and its text,
// and every piece of text with the elements it sits inside. Enough for these three hand-written pages, not a general parser.
const VOID = new Set(['img', 'br', 'meta', 'link', 'input', 'hr', 'source']);
module.exports = function parse(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, m => ' '.repeat(m.length));
  const els = [], texts = [], stack = [];
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  let m;
  while ((m = re.exec(body))) {
    if (m[4] !== undefined) { if (m[4].trim()) texts.push({ text: m[4], within: stack.slice() }); continue; }
    const [, close, tag, rest] = m, t = tag.toLowerCase();
    if (close) {
      const i = stack.map(e => e.tag).lastIndexOf(t);
      if (i < 0) continue;
      for (const e of stack.splice(i)) { e.inner = html.slice(e.from, m.index); e.text = e.inner.replace(/<[^>]+>/g, ''); }
      continue;
    }
    const attrs = {};
    for (const a of rest.matchAll(/([\w-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = a[2] === undefined ? '' : a[2];
    const el = { tag: t, attrs, from: m.index + m[0].length };
    els.push(el);
    if (!VOID.has(t) && !rest.endsWith('/')) stack.push(el);
  }
  return { els, texts };
};
