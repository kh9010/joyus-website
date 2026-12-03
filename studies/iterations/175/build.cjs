// Study 175: three options for each current case page, written from the page as it stands.
// Nothing in the page is changed: a <base> so its own pictures and scripts still load, one style block,
// and the added blocks, each between <!--175--> and <!--/175-->. check.cjs strips those and compares bytes.
//   1 the say hi says what happens, and the tag     2 adds the plain words     3 adds the situation under the question
const fs = require('fs'), path = require('path');
const here = __dirname;
const pages = JSON.parse(fs.readFileSync(path.join(here, 'pages.json'), 'utf8'));
const adds = JSON.parse(fs.readFileSync(path.join(here, 'adds.json'), 'utf8'));
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const wrap = s => `<!--175-->${s}<!--/175-->`;
const CSS = `<style>
.b175{padding:0 clamp(16px,4vw,60px);font-family:var(--sans,inherit)}
.b175-plain{padding-top:clamp(28px,6vh,64px)}
.b175-plain p{margin:0;max-width:62ch;padding-top:18px;border-top:1.5px solid var(--rule,#e4e4e7);font-size:clamp(1rem,1.25vw,1.12rem);line-height:1.5;color:var(--soft,#52525b)}
.b175-hi{margin-top:calc(-1 * clamp(20px,5vh,56px));padding-bottom:clamp(36px,7vh,80px)}
.b175-hi p{margin:0 0 6px;max-width:34ch;font-size:clamp(1.05rem,1.5vw,1.3rem);line-height:1.35;font-weight:500}
.b175-hi p + p{color:var(--soft,#52525b);font-size:clamp(.95rem,1.2vw,1.05rem)}
.b175-tag{padding-bottom:34px;color:var(--soft,#52525b);font-size:14px}
.b175-tag + .foot{display:none}
.b175-sit{position:absolute;z-index:6;left:0;right:0;top:61vh;margin:0;padding:0 28px;text-align:center;pointer-events:none;font-family:var(--sans,inherit)}
.b175-sit span{display:block;max-width:30ch;margin:0 auto;font-size:15px;line-height:1.4;color:var(--soft,#52525b)}
.b175-sit span + span{margin-top:4px;color:var(--ink,#18181b);font-weight:600}
</style>`;
const FADE = `<script>(function(){var e=document.querySelector('.b175-sit');if(!e)return;function f(){e.style.opacity=Math.max(0,1-scrollY/(innerHeight*.3))}addEventListener('scroll',f,{passive:true});f()})()</script>`;
fs.mkdirSync(path.join(here, 'o'), { recursive: true });
const made = [];
for (const p of pages.filter(p => !p.ref)) {
  const src = fs.readFileSync(path.join(here, '..', p.study, p.file), 'utf8');
  const a = adds.pages[p.slug];
  for (const opt of [1, 2, 3]) {
    let h = src;
    const put = (re, fn, what) => { let n = 0; h = h.replace(re, (m) => { n++; return fn(m); }); if (n !== 1) throw new Error(`${p.slug}: ${what} found ${n} times`); };
    put(/<head>/, m => m + wrap(`<base href="../../${p.study}/">` + CSS), 'head');
    const hiRe = /<div class="(?:on|hi)"[^>]*>[\s\S]*?<\/div>/;
    if (opt >= 2 && a.plain) put(hiRe, m => wrap(`<section class="b175 b175-plain"><p>${esc(a.plain)}</p></section>`) + m, 'say hi');
    put(hiRe, m => m + wrap(`<div class="b175 b175-hi">${adds.hi.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div>` + (a.tag ? `<div class="b175 b175-tag">${a.tag.map(esc).join(' · ')}</div>` : '')), 'say hi');
    if (opt >= 3 && a.situation) put(/<body[^>]*>/, m => m + wrap(`<p class="b175-sit">${a.situation.map(l => `<span>${esc(l)}</span>`).join('')}</p>` + FADE), 'body');
    const name = `${p.slug}-${opt}.html`;
    fs.writeFileSync(path.join(here, 'o', name), h);
    made.push({ slug: `${p.slug}-${opt}`, page: p.slug, opt, url: `/studies/iterations/175/o/${name}`, swipe: p.swipe });
  }
}
fs.writeFileSync(path.join(here, 'options.json'), JSON.stringify(made, null, 1));
console.log('wrote', made.length, 'pages to o/');
