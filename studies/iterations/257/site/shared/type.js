// The site's type on a story first built in another font: titles in Bricolage Grotesque, everything else in Onest (233's rule: a title is
// any text the page sets at 600 or heavier and 19px or larger). It runs before the story's own script, so the story measures these fonts.
(() => {
  const css = document.createElement('style');
  css.textContent = "body,#run *{font-family:'Onest',system-ui,sans-serif!important}"
    + "#run .v-t{font-family:'Bricolage Grotesque',system-ui,sans-serif!important;letter-spacing:-.025em!important}"
    + '#run .v-big{font-weight:700!important;line-height:1.02!important}#run .v-mid{font-weight:800!important;line-height:1.04!important}#run .v-sm{font-weight:800!important}'
    + '#run .v-b{font-weight:400!important;letter-spacing:-.025em!important}';
  const run = document.getElementById('run');
  const mark = (root) => {
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (el.closest('svg') || el.classList.contains('v-t') || el.classList.contains('v-b')) continue;
      const c = getComputedStyle(el), w = +c.fontWeight, s = parseFloat(c.fontSize);
      if (w >= 600 && s >= 19) el.classList.add('v-t', s >= 70 ? 'v-big' : s >= 30 ? 'v-mid' : 'v-sm'); else if (w === 500 && s >= 22) el.classList.add('v-b');
    }
  };
  mark(run); document.head.append(css);
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) mark(n); }).observe(run, { childList: true, subtree: true });
  document.fonts.ready.then(() => dispatchEvent(new Event('resize')));
})();
