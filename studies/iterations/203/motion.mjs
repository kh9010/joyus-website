// frames of one change, for looking at motion:  node motion.mjs "<page?query>" "<action js>" <out.png> [frames] [span s] [w] [h] [crop x,y,w,h]
// The page runs at ?slow=S (S times slower), so a screenshot every span/frames page-seconds is reliable even on SwiftShader.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { chrome, sleep } from './cdp.mjs';
const [page, action, out, frames = 8, span = 1.6, w = 1440, h = 900, crop] = process.argv.slice(2);
const S = 10, url = 'http://127.0.0.1:8794/studies/iterations/203/' + page + (page.includes('?') ? '&' : '?') + 'slow=' + S;
const c = await chrome(), files = [];
try {
  await c.visit(url, +w, +h); await c.waitFor('window.__ready', 30000); await sleep(1800 * S);
  const clip = crop ? Object.fromEntries(crop.split(',').map((v, i) => [['x', 'y', 'width', 'height'][i], +v])) : { x: 0, y: 0, width: +w, height: +h };
  const t0 = Date.now(); await c.evaluate(action);
  for (let k = 0; k <= +frames; k++) {
    const due = t0 + (k * +span / +frames) * 1000 * S; while (Date.now() < due) await sleep(10);
    const { data } = await c.send('Page.captureScreenshot', { format: 'png', clip: { ...clip, scale: 1 } });
    const f = out.replace(/\.png$/, `-${k}.png`); fs.writeFileSync(f, Buffer.from(data, 'base64')); files.push([f, ((Date.now() - t0) / 1000 / S).toFixed(2)]);
  }
  if (c.errors.length) console.log('errors:', c.errors);
} finally { c.close(); }
// a strip, each frame labelled with its page time
execFileSync('python', ['-c', `
import sys
from PIL import Image, ImageDraw
fs=sys.argv[2::2]; ts=sys.argv[3::2]; ims=[Image.open(f) for f in fs]; W=360; ims=[i.resize((W,int(i.height*W/i.width))) for i in ims]
cols=3; rows=(len(ims)+cols-1)//cols; H=ims[0].height
s=Image.new('RGB',(cols*W+(cols-1)*8,rows*(H+26)),'white'); d=ImageDraw.Draw(s)
for k,(i,t) in enumerate(zip(ims,ts)): x=(k%cols)*(W+8); y=(k//cols)*(H+26); s.paste(i,(x,y+22)); d.text((x+2,y+4),t+' s',fill=(90,90,90))
s.save(sys.argv[1])
`, out, ...files.flat()]);
files.forEach(([f]) => fs.unlinkSync(f));
