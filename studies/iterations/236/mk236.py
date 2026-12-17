# 236/tatsam.html from 216's case.html, and pratham.html from 227's: the summary in, the last picture and the line under the close out, its data for search in the head
import json, re, html
S = json.load(open('summaries.json', encoding='utf8')); s = S['tatsam']; e = lambda t: html.escape(t, quote=True)
h = open('../216/case.html', encoding='utf8').read()
def sub(a, b, n=1):
    global h; assert h.count(a) >= 1 and (n == 0 or h.count(a) == n), (h.count(a), a[:70]); h = h.replace(a, b)
sub('href="page.css">', 'href="../216/page.css"><link rel="stylesheet" href="sum.css">'); sub('src="img/', 'src="../216/img/', 0); sub('../219/home.html', '../232/home.html', 0)
h, n = re.subn(r'<img class="full" src="../216/img/closing.webp"[^>]*>\n', '', h); assert n == 1
h, n = re.subn(r'<p class="t-lead" data-ph="close-under">.*?</p>', '', h); assert n == 1
block = '<section class="psum after" id="sum"><h2>Project summary</h2><dl>\n' + '\n'.join(f'<div><dt>{l}</dt><dd>{e(s[k])}</dd></div>' for k, l in (('who', 'Who'), ('what', 'What we did'), ('came', 'What came of it'))) + '\n</dl></section>'
h, n = re.subn(r'<section class="sum after".*?</section>', lambda m: block, h, flags=re.S); assert n == 1
ld = {"@context": "https://schema.org", "@type": "CreativeWork", "name": s['page'], "description": s['description'], "abstract": ' '.join(s[k] for k in ('who', 'what', 'came')), "creator": {"@type": "Organization", "name": "Joyus Studio", "url": "https://joyus.studio/"}, "url": "https://joyus.studio/tatsam"}
sub('<link rel="icon"', f'<meta name="description" content="{e(s["description"])}"><script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script><link rel="icon"')
open('tatsam.html', 'w', encoding='utf8').write(h); print('ok')

# Pratham
s = S['pratham']; h = open('../227/case.html', encoding='utf8').read()
sub('<link rel="stylesheet" href="../216/page.css">', '<link rel="stylesheet" href="../216/page.css"><link rel="stylesheet" href="sum.css">'); sub('src="img/', 'src="../227/img/', 0); sub('../219/home.html', '../232/home.html', 0); sub('src="scene.js"', 'src="scene-pratham.js"')
block = '<section class="psum after" id="sum"><h2>Project summary</h2><dl>\n' + '\n'.join(f'<div><dt>{l}</dt><dd>{e(s[k])}</dd></div>' for k, l in (('who', 'Who'), ('what', 'What we did'), ('came', 'What came of it'))) + '\n</dl></section>'
h, n = re.subn(r'<section class="sum after".*?</section>', lambda m: block, h, flags=re.S); assert n == 1
ld.update(name=s['page'], description=s['description'], abstract=' '.join(s[k] for k in ('who', 'what', 'came')), url='https://joyus.studio/pratham')
sub('<link rel="icon"', f'<meta name="description" content="{e(s["description"])}"><script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script><link rel="icon"')
open('pratham.html', 'w', encoding='utf8').write(h); print('pratham ok')
