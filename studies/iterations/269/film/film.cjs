// How Study 251's coach-3 stretch was refilmed (frames 95 to 152), 18 Dec 2026. Same method as 251/film/film.cjs, three changes:
// 1. The camera keys inside the mannequins coach (path-w.json, path-p.json, the keys between u 0.41 and 0.55) were replaced: you walk in,
//    step to the standing figure's pole side, see his head, shoulders and hand on the pole (from frame 116), tilt down to his feet
//    (in view by 126, held to 138), then step back to the aisle and rejoin 251's path at its key on frame ~145. Every other key is 251's,
//    so frames up to 94 and from 153 on come out as 251's did.
// 2. Chrome runs with --disable-gpu-vsync --disable-frame-rate-limit. Without them, on 18 Dec, headless Chrome stopped drawing frames
//    (the Mac's display had gone to sleep, which stops the vsync that paces Chrome's frames) and 251's script hung with a protocol
//    timeout. The flags change when frames are drawn, not what is in them. Frames 94 and 153 were checked against 251's.
// 3. Each frame is read off the game's canvas (toDataURL, in the same step that drew it) instead of a page screenshot: with the flags
//    in 2, Page.captureScreenshot never returned. The canvas is the whole picture; 251 hid everything else on the page anyway.
// 4. FROM and TO pick the frames to save; puppeteer-core is loaded from the game copy beside this script.
// Needs the same throwaway copy of the game as 251 (divyatak/metro-museum at 97a1904 with 250/251's changes: names as black bars, notices and
// handbag coaches swapped, one notice in five a MOBILE PHONE) in ./mm, with its dev server (vite) on port 8815. Her repo is never touched.
// Run: PATHJ=./path-w.json TOTAL=417 FROM=94 TO=153 node film.cjs <outdir> 1280 720 0 261
//      PATHJ=./path-p.json TOTAL=417 FROM=94 TO=153 node film.cjs <outdir> 480 854 64 261
// then cwebp -q 32 -m 6 (wide) and -q 34 -m 6 (upright), as 250/251 were. Keep 0095 to 0152; 0094 and 0153 are only to check the joins.
// usage: node film.cjs <outdir> <w> <h> <fov> <n|keys>
const S=__dirname,pp=require(S+'/mm/node_modules/puppeteer-core'),fs=require('fs');
const [,,out,W,H,FOV,N]=process.argv;const exe=require('child_process').execSync('find ~/.cache/puppeteer/chrome -type f -name "Google Chrome for Testing"').toString().trim().split('\n').pop();
const SP=21.8,K=require(process.env.PATHJ||'./path.json'); // [u, coach, z, x, yawdeg, pitchdeg]  u = 0..1 along the film
const at=u=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],p=K[i-1]||a,n=K[i+2]||b;const h=b[0]-a[0],t=Math.min(1,Math.max(0,(u-a[0])/h));
 const val=(k,j)=>j===0?k[1]*SP+k[2]:k[j+2];const r=[];for(let j=0;j<4;j++){const va=val(a,j),vb=val(b,j);const d=(b-0,(vb-va)/h);
 // monotone cubic: never walks backwards, never swings past a look
 const dp=a===p?d:(va-val(p,j))/(a[0]-p[0]),dn=b===n?d:(val(n,j)-vb)/(n[0]-b[0]);const m=(x,y)=>x*y<=0?0:2*x*y/(x+y);const ma=a===p?d:m(dp,d),mb=b===n?d:m(d,dn);
 const t2=t*t,t3=t2*t;r.push((2*t3-3*t2+1)*va+(t3-2*t2+t)*h*ma+(-2*t3+3*t2)*vb+(t3-t2)*h*mb)}return r};
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await pp.launch({executablePath:exe,headless:true,protocolTimeout:120000,args:['--use-mock-keychain','--password-store=basic','--enable-unsafe-webgpu','--use-angle=metal','--hide-scrollbars','--disable-gpu-vsync','--disable-frame-rate-limit']});
try{
const p=await b.newPage();await p.setViewport({width:+W,height:+H});p.on('pageerror',e=>console.log('ERR',e.message));
await p.evaluateOnNewDocument(()=>{const raf=window.requestAnimationFrame.bind(window),now=performance.now.bind(performance);let q=[];window.__held=false;window.__vt=0;performance.now=()=>window.__held?window.__vt:now();
window.requestAnimationFrame=f=>{if(!window.__held)return raf(f);q.push(f);return 1};window.__hold=()=>{window.__vt=now();window.__held=true};
window.__step=async(ms,grab)=>{window.__vt+=ms;const c=q;q=[];c.forEach(f=>f(window.__vt));if(grab)window.__shot=document.querySelector('canvas').toDataURL('image/png');await new Promise(r=>raf(()=>raf(r)))}});
const R=JSON.parse(fs.readFileSync(S+'/mm/public/data/records.json')).filter(r=>/^MOBILE( PHONE)?$/.test(r.name)&&r.qty===1).slice(0,60);const r0=JSON.parse(fs.readFileSync(S+'/mm/public/data/records.json')).find(r=>r.id===20737);
await p.evaluateOnNewDocument(x=>{window.__phones=x},[r0,...R]);
await p.goto('http://127.0.0.1:8815/game.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mm&&window.__mmSetpieces?.ready(),{timeout:90000,polling:300});await new Promise(r=>setTimeout(r,5000));
await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)),body *:not(canvas):not(:has(canvas)){visibility:hidden!important} canvas{visibility:visible!important}'});
console.log(await p.evaluate(async fov=>{const{camera,PARAMS,carSlots}=window.__mm;PARAMS.hourDying=false;PARAMS.sway=0;if(fov){camera.fov=fov;camera.updateProjectionMatrix()}
 const u=await import('/src/props/pocket-vinyl.js'),{MATS}=await import('/src/visual/materials.js');const g=u.umbrella({prop:MATS.prop,accent:MATS.accent,pole:MATS.pole},()=>.5);g.rotation.y=Math.PI/2+.5;g.scale.setScalar(1.25);const s=carSlots.find(s=>s.logicalIndex===0);g.position.set(-1.08,.44,15.2);s.group.add(g);window.__umb=g;window.__hold();return JSON.stringify({fov:camera.fov,trainSpeed:PARAMS.trainSpeed,eye:PARAMS.eyeHeight,canv:document.querySelectorAll('canvas').length})},+FOV||0));
const us=N==='keys'?K.map(k=>k[0]):Array.from({length:+N},(_,i)=>Math.min(1,i*(399/249)/+(process.env.TOTAL||399)));let t0=Date.now();
const TO=process.env.TO?+process.env.TO:us.length-1;
// warm: let the coaches ahead build
for(let i=0;i<=TO&&i<us.length;i++){const c=at(us[i]);const settle=N==='keys'?12:(i?4:40);
 const save=i>=+(process.env.FROM||0);
 for(let k=0;k<settle;k++)await p.evaluate(async(c,ms,g)=>{const{camera}=window.__mm;camera.position.set(c[1],camera.position.y,c[0]);camera.rotation.set(c[3]*Math.PI/180,Math.PI+c[2]*Math.PI/180,0,'YXZ');await window.__step(ms,g)},c,N==='keys'?30:20,save&&k===settle-1);
 if(+process.env.SHIFT&&i===191)await p.evaluate(d=>{window.__mmCity.city.offset+=d},+process.env.SHIFT); // in the doorway, where the windows are out of sight
 // the frame is read straight off the canvas, in the same task that drew it (page screenshots hung on 18 Dec, see 3 above)
 if(save)fs.writeFileSync(`${out}/${String(i).padStart(4,'0')}.png`,Buffer.from((await p.evaluate(()=>{const s=window.__shot;window.__shot=null;return s})).split(',')[1],'base64'));}
console.log(Math.min(TO+1,us.length),'frames walked',Math.round((Date.now()-t0)/1000)+'s');
}finally{await b.close()}})();
