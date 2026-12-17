// Study 237: Rachna, hidden by her own titles (Divya, 15 Dec: "How? Why would anybody read this?"). Rachna is there from the start, dancing.
// The old biography is read out beside her, and every title in it is a ribbon of words that winds round her: eleven of them, all true, and she
// cannot be seen. Then they come off, the bells at her ankles ring, and she says it herself.
// The ribbons are real bands round a real middle (three.js), so they pass behind her and in front. Her photo is img/rachna.webp, cut out by
// ../render/rachna-cut.py. Time is u, in screens scrolled. ?u=4.2 holds one moment.
import * as THREE from 'three';
const $ = (id) => document.getElementById(id), stage = $('stage'), run = $('run'), cv = $('scene'), nav = $('nav');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, hold = new URLSearchParams(location.search).get('u');
const clamp = (a, x, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = (t) => 1 - Math.pow(1 - t, 3);
const at = (u, a, b, f = ease) => f(clamp(0, (u - a) / (b - a), 1)), END = 9;
const IN = [.3, 1.0], BIO = 1.1, FIRST = 1.45, STEP = .25, WRAP = .42, OFF = 5.0;   // she comes; the biography; each ribbon; they come off
const WHITE = new THREE.Color('#ffffff'), BLUE = new THREE.Color('#2fc0d8'), YEL = new THREE.Color('#ffcb1f');
const words = [...document.querySelectorAll('#bio s')], N = words.length;
await Promise.all([document.fonts.load("800 100px 'Bricolage Grotesque'"), document.fonts.ready]);

const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(2, devicePixelRatio || 1));
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 80), ground = new THREE.Color(), world = new THREE.Group(); sc.add(world); sc.background = ground;

// ---- her. 780 x 970, 3 units high; she pivots on the foot she stands on. The skirt and the braid go on moving (a small warp of the picture)
const H = 3, AW = 780 / 970 * H, FOOT = [(392 / 780 - .5) * AW, (.5 - 925 / 970) * H];
const tex = await new THREE.TextureLoader().loadAsync('img/rachna.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
const hu = { map: { value: tex }, t: { value: 0 }, go: { value: 1 } };
const her = new THREE.Mesh(new THREE.PlaneGeometry(AW, H, 60, 60), new THREE.ShaderMaterial({ uniforms: hu, transparent: true, depthWrite: true,
  vertexShader: `uniform float t, go; varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; vec2 px = vec2(uv.x * 780., (1. - uv.y) * 970.);
    float skirt = smoothstep(400., 560., px.y) * (1. - smoothstep(600., 720., px.y)), out_ = abs(px.x - 400.) / 330.;
    p.y += sin(px.x * .016 - t * 2.6) * .045 * skirt * out_ * go; p.x += sin(t * 2.1 + px.y * .01) * .022 * skirt * out_ * go;
    float arm = smoothstep(480., 690., px.x) * (1. - smoothstep(260., 330., px.y)); p.y += sin(t * 1.3) * .03 * arm * go; p.x += cos(t * 1.3) * .018 * arm * go;
    p.z += .12 * skirt * sin(px.x * .012 + t * 1.7) * go; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; void main(){ vec4 c = texture2D(map, vUv); if (c.a < .02) discard; gl_FragColor = c;
  #include <colorspace_fragment>
}` }));
const body = new THREE.Group(); her.position.set(-FOOT[0], -FOOT[1], 0); body.add(her); body.position.set(FOOT[0], FOOT[1], 0); world.add(body); her.renderOrder = 2;
// her shadow on the floor
const sh = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.scale(1, .25); const q = g.createRadialGradient(128, 128, 4, 128, 128, 126); q.addColorStop(0, 'rgba(20,10,40,.5)'); q.addColorStop(.4, 'rgba(20,10,40,.2)'); q.addColorStop(1, 'rgba(20,10,40,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .26), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.position.set(FOOT[0] - .05, FOOT[1] - .015, -.05); m.renderOrder = 1; world.add(m); return m; })();

// ---- the ribbons: one title each, printed over and over, wound on from the side
const BH = .285, TOP = 1.16, GAPY = (TOP + 1.26) / (N - 1);
// the order they go on is not top to bottom, so she disappears bit by bit; her face is the last thing to go
const ORDER = [6, 3, 8, 5, 10, 2, 7, 4, 9, 1, 0];
let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
const band = words.map((w, i) => {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 180; const g = c.getContext('2d'), t = w.textContent; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 4096, 180); g.fillStyle = '#222222'; g.textBaseline = 'middle'; g.font = "800 118px 'Bricolage Grotesque'";
  const one = g.measureText(t).width + 70, n = Math.max(1, Math.round(4096 / one)), fit = 4096 / (n * one); g.save(); g.scale(fit, 1); for (let k = 0; k < n; k++) g.fillText(t, k * one + 35, 88); g.restore();
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; tx.wrapS = THREE.RepeatWrapping;
  const u = { map: { value: tx }, arc: { value: 0 }, from: { value: 0 }, sl: { value: 0 }, curl: { value: 0 } };
  const r = .93 + rnd() * .2, geo = new THREE.CylinderGeometry(1, 1, BH, 160, 4, true);
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, transparent: false,
    vertexShader: `uniform float arc, curl; varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec3 p = position; float e = max(0., 1. - abs(uv.x - arc) / .08); p.xz *= 1. + curl * (uv.x * .9) + e * .25 * step(.001, 1. - arc); p.y += curl * sin(uv.x * 14.) * .22; vec4 m = modelViewMatrix * vec4(p, 1.); vec3 n = normalize(normalMatrix * vec3(position.x, 0., position.z)); vD = n.z * .5 + .5 + n.x * -.12; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform sampler2D map; uniform float arc, from, sl; varying vec2 vUv; varying float vD; void main(){ if (vUv.x > arc || vUv.x < from) discard; vec4 c = texture2D(map, vec2(vUv.x + sl, vUv.y)); bool f = gl_FrontFacing; float l = f ? mix(.66, 1.03, smoothstep(.35, .95, vD)) : .62; float edge = smoothstep(0., .035, vUv.y) * smoothstep(0., .035, 1. - vUv.y); gl_FragColor = vec4((f ? c.rgb : mix(c.rgb, vec3(1.), .75)) * vec3(l) * mix(.86, 1., edge), 1.);
  #include <colorspace_fragment>
}` }));
  const slot = ORDER[i]; m.userData = { u, r, y: TOP - slot * GAPY, tx: (rnd() - .5) * .2, tz: (rnd() - .5) * .26, dir: i % 2 ? -1 : 1, spin: rnd() * 6.28, fall: rnd() * .35 + slot * .035 }; world.add(m); return m;
});

// ---- the bells at her ankles: brass, they jump when the ribbons come off, and stay round her feet
const M = 46, bells = new THREE.InstancedMesh(new THREE.SphereGeometry(.035, 18, 14), new THREE.MeshStandardMaterial({ color: '#d99a2b', metalness: .55, roughness: .3, emissive: '#6b3c00', emissiveIntensity: .35 }), M); world.add(bells);
const bs = Array.from({ length: M }, () => ({ a: rnd() * Math.PI, v: .7 + rnd() * 1.7, h: 1.1 + rnd() * 1.5, d: rnd() * .22, s: .7 + rnd() * .7, z: rnd() * .9 - .2 })), mt = new THREE.Matrix4();
sc.add(new THREE.HemisphereLight('#ffffff', '#ffd9a0', 2.4)); const sun = new THREE.DirectionalLight('#ffffff', 3); sun.position.set(-3, 5, 5); sc.add(sun);
// one jump, then two smaller ones, then it lies there
const hop = (t, h) => { let T = .42, x = t; for (let k = 0; k < 3; k++) { if (x < T) { const q = x / T; return h * 4 * q * (1 - q); } x -= T; T *= .6; h *= .3; } return 0; };

let VW = 0, VH = 0, tall = false;
function size() { VW = stage.clientWidth; VH = stage.clientHeight; tall = VW < VH; R.setSize(VW, VH, false); cam.aspect = VW / VH; cam.updateProjectionMatrix(); }
const says = [...document.querySelectorAll('.say[data-u]')].map(e => ({ e, r: e.dataset.u.split(' ').map(Number) }));
let u = 0, vel = 0; const t0 = performance.now();
function draw(now) {
  const time = still ? 1.4 : (now - t0) / 1000, come = at(u, ...IN, out), off = clamp(0, (u - OFF) / 1.0, 1), full = at(u, OFF, OFF + .3);
  ground.copy(WHITE).lerp(BLUE, at(u, .3, .7)); if (u > OFF) ground.lerp(WHITE, at(u, OFF, OFF + .25)).lerp(YEL, at(u, OFF + .25, OFF + .6));   // through white: blue into yellow goes muddy
  // the picture: she stands right of the words (above them on a phone)
  const half = Math.tan(cam.fov * Math.PI / 360), z = tall ? Math.max(4.4 / (2 * half) , 2.75 / (2 * half * cam.aspect)) : 3.62 / (2 * half), vh = 2 * half * z, vw = vh * cam.aspect;
  cam.position.set(0, .34, z); cam.lookAt(0, 0, 0); world.position.set(tall ? -.02 * vw : vw * .215, tall ? vh * .5 - 1.5 - vh * .085 : -.09, 0);
  // she comes in on a leap, sways on her foot, and bursts out again when the ribbons go
  const pop = at(u, OFF + .1, OFF + .45, out) * (1 - at(u, OFF + .45, OFF + 1)) * .07;
  body.position.set(FOOT[0] + (1 - come) * vw * .75, FOOT[1] + Math.sin(Math.PI * come) * .35 * (come < 1 ? 1 : 0), 0); body.rotation.z = (still ? 0 : Math.sin(time * 1.15) * .022) - (1 - come) * .25 + vel * .04; body.scale.setScalar(1 + pop); her.visible = come > 0;
  hu.t.value = time + u * 2.2; hu.go.value = 1 + Math.min(2, Math.abs(vel) * 2) + pop * 10; sh.visible = come > .5; sh.material.opacity = at(come, .6, 1);
  // the ribbons
  band.forEach((m, i) => {
    const d = m.userData, a = FIRST + i * STEP, w = at(u, a, a + WRAP, (t) => 1 - Math.pow(1 - t, 2)), f = clamp(0, (u - OFF - d.fall * .9) / .7, 1), k = f * f;
    m.visible = w > .001 && f < 1 && come > 0; if (!m.visible) return; d.u.arc.value = w; d.u.from.value = 0; d.u.curl.value = k * 1.5;
    const r = d.r * (1 + (1 - w) * .35 + k * .7); m.scale.set(r, 1, r * .92); m.position.set(.02 + k * d.dir * .9, d.y - k * 4.4 + Math.sin(f * Math.PI) * .25, 0); m.rotation.set(d.tx + k * 1.1 * d.dir, d.spin + d.dir * ((still ? 0 : time * .16) + u * .55 + w * 2.4), d.tz + k * .9, 'ZXY');
  });
  words.forEach((w, i) => w.classList.toggle('on', u > FIRST + i * STEP + .05));
  // the bells
  const bt = u - OFF - .12; bells.visible = bt > 0; if (bells.visible) { bs.forEach((b, i) => { const t = clamp(0, bt - b.d, 1.1), run_ = out(clamp(0, t / .85, 1)), x = FOOT[0] + Math.cos(b.a) * b.v * (Math.cos(b.a) < 0 ? .62 : 1) * run_, y = FOOT[1] + .03 + (t > 0 ? hop(t, b.h) : .12); mt.makeScale(b.s, b.s, b.s); mt.setPosition(x, y, b.z * run_ + .1); bells.setMatrixAt(i, mt); }); bells.instanceMatrix.needsUpdate = true; }
  R.render(sc, cam);
  $('q').style.opacity = 1 - at(u, .3, .6); $('q').style.visibility = u > .6 ? 'hidden' : 'visible';
  const b = Math.min(at(u, BIO, BIO + .2), 1 - at(u, 4.2, 4.33)); $('bio').style.opacity = b;
  for (const { e, r: [a, z1] } of says) { const o = Math.min(at(u, a, a + .18), 1 - at(u, z1 - .12, z1)); e.style.opacity = o; e.style.transform = `translateY(${(1 - at(u, a, a + .3)) * 18}px)`; }
  nav.classList.toggle('clear', scrollY < run.offsetHeight - VH + 60);
}
const want = () => hold !== null ? +hold : still ? Math.round(scrollY / VH * 2) / 2 : clamp(0, scrollY / Math.max(1, run.offsetHeight - VH) * END, END);
size(); u = want(); let seen = true; new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(stage);
function loop(now) { if (seen) { const w = want(), p = u; u = still || hold !== null ? w : u + (w - u) * .14; if (Math.abs(w - u) < .0005) u = w; vel = vel * .9 + (u - p) * .9; try { draw(now); } catch (e) { console.error(e); return; } } requestAnimationFrame(loop); }
addEventListener('resize', size); requestAnimationFrame(loop);
