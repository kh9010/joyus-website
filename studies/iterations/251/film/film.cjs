// How Study 251's second half was filmed (frames 94 to 260), 16 Dec 2026: 250's method and its three changes (250/film/film.cjs), plus
// one notice in five on the wall is for a phone, from real phone records, so the phone line has something to point at. Run with
// PATHJ=path-w.json (or path-p.json), TOTAL=417 FROM=93 SHIFT=-73; SHIFT moves the city while you are in a doorway, so the big bag is in the window.
// usage: node film.cjs <outdir> <w> <h> <fov> <n|keys>
const pp=require('/Users/kahransingh/dev/metro-museum/node_modules/puppeteer-core'),S=__dirname,fs=require('fs');
const [,,out,W,H,FOV,N]=process.argv;const exe=require('child_process').execSync('find ~/.cache/puppeteer/chrome -type f -name "Google Chrome for Testing"').toString().trim().split('\n').pop();
const SP=21.8,K=require(process.env.PATHJ||'./path.json'); // [u, coach, z, x, yawdeg, pitchdeg]  u = 0..1 along the film
const at=u=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const a=K[i],b=K[i+1],p=K[i-1]||a,n=K[i+2]||b;const h=b[0]-a[0],t=Math.min(1,Math.max(0,(u-a[0])/h));
 const val=(k,j)=>j===0?k[1]*SP+k[2]:k[j+2];const r=[];for(let j=0;j<4;j++){const va=val(a,j),vb=val(b,j);const d=(b-0,(vb-va)/h);
 // monotone cubic: never walks backwards, never swings past a look
 const dp=a===p?d:(va-val(p,j))/(a[0]-p[0]),dn=b===n?d:(val(n,j)-vb)/(n[0]-b[0]);const m=(x,y)=>x*y<=0?0:2*x*y/(x+y);const ma=a===p?d:m(dp,d),mb=b===n?d:m(d,dn);
 const t2=t*t,t3=t2*t;r.push((2*t3-3*t2+1)*va+(t3-2*t2+t)*h*ma+(-2*t3+3*t2)*vb+(t3-t2)*h*mb)}return r};
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await pp.launch({executablePath:exe,headless:true,protocolTimeout:120000,args:['--use-mock-keychain','--password-store=basic','--enable-unsafe-webgpu','--use-angle=metal','--hide-scrollbars']});
const p=await b.newPage();await p.setViewport({width:+W,height:+H});p.on('pageerror',e=>console.log('ERR',e.message));
await p.evaluateOnNewDocument(()=>{const raf=window.requestAnimationFrame.bind(window),now=performance.now.bind(performance);let q=[];window.__held=false;window.__vt=0;performance.now=()=>window.__held?window.__vt:now();
window.requestAnimationFrame=f=>{if(!window.__held)return raf(f);q.push(f);return 1};window.__hold=()=>{window.__vt=now();window.__held=true};
window.__step=async ms=>{window.__vt+=ms;const c=q;q=[];c.forEach(f=>f(window.__vt));await new Promise(r=>raf(()=>raf(r)))}});
const R=JSON.parse(fs.readFileSync(S+'/mm/public/data/records.json')).filter(r=>/^MOBILE( PHONE)?$/.test(r.name)&&r.qty===1).slice(0,60);const r0=JSON.parse(fs.readFileSync(S+'/mm/public/data/records.json')).find(r=>r.id===20737);
await p.evaluateOnNewDocument(x=>{window.__phones=x},[r0,...R]);
await p.goto('http://127.0.0.1:8815/game.html',{waitUntil:'domcontentloaded'});
await p.waitForFunction(()=>window.__mm&&window.__mmSetpieces?.ready(),{timeout:90000,polling:300});await new Promise(r=>setTimeout(r,5000));
await p.addStyleTag({content:'body>*:not(canvas):not(:has(canvas)),body *:not(canvas):not(:has(canvas)){visibility:hidden!important} canvas{visibility:visible!important}'});
console.log(await p.evaluate(async fov=>{const{camera,PARAMS,carSlots}=window.__mm;PARAMS.hourDying=false;PARAMS.sway=0;if(fov){camera.fov=fov;camera.updateProjectionMatrix()}
 const u=await import('/src/props/pocket-vinyl.js'),{MATS}=await import('/src/visual/materials.js');const g=u.umbrella({prop:MATS.prop,accent:MATS.accent,pole:MATS.pole},()=>.5);g.rotation.y=Math.PI/2+.5;g.scale.setScalar(1.25);const s=carSlots.find(s=>s.logicalIndex===0);g.position.set(-1.08,.44,15.2);s.group.add(g);window.__umb=g;window.__hold();return JSON.stringify({fov:camera.fov,trainSpeed:PARAMS.trainSpeed,eye:PARAMS.eyeHeight,canv:document.querySelectorAll('canvas').length})},+FOV||0));
const us=N==='keys'?K.map(k=>k[0]):Array.from({length:+N},(_,i)=>Math.min(1,i*(399/249)/+(process.env.TOTAL||399)));let t0=Date.now();
// warm: let the coaches ahead build
for(let i=0;i<us.length;i++){const c=at(us[i]);const settle=N==='keys'?12:(i?4:40);
 for(let k=0;k<settle;k++)await p.evaluate(async(c,ms)=>{const{camera}=window.__mm;camera.position.set(c[1],camera.position.y,c[0]);camera.rotation.set(c[3]*Math.PI/180,Math.PI+c[2]*Math.PI/180,0,'YXZ');await window.__step(ms)},c,N==='keys'?30:20);
 if(+process.env.SHIFT&&i===191)await p.evaluate(d=>{window.__mmCity.city.offset+=d},+process.env.SHIFT); // in the doorway, where the windows are out of sight
 if(i>=+(process.env.FROM||0))await p.screenshot({path:`${out}/${String(i).padStart(4,'0')}.png`});}
console.log(us.length,'frames',Math.round((Date.now()-t0)/1000)+'s');await b.close()})();
