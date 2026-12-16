// Study 237: TomboyX, one garment and four prints (Divya, 15 Dec: "the visuals are so dead"). Their first product was a boxer brief, and their
// line is "Fit for you". So the story is a pair of them on a washing line: the cut never changes; for each room it turns in the wind and
// comes back in another print, made from the slide that room was shown, with that room's line on the waistband. At the end all four hang together.
//   1 the early investors: the five words of the brand-equities slide      2 values-driven: the rainbow scales of their own print
//   3 tech angels: the slide's round charts, as dots (a % in each, never the client's own figures)                      4 syndicates: the gold of the key-highlights slide, striped
// The cloth is real geometry (three.js): it hangs from two pegs, folds, swings with the scroll and is lit, so it is never a flat picture.
// Time is u, in screens scrolled. ?u=4.7 holds one moment.
import * as THREE from '../shared/three.js';
import { still, low, fonts, nearest, pace } from '../shared/safe.js';
const $ = (id) => document.getElementById(id), stage = $('stage'), run = $('run'), cv = $('scene'), nav = $('nav');
const hold = new URLSearchParams(location.search).get('u');
const clamp = (a, x, b) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const at = (u, a, b, f = ease) => f(clamp(0, (u - a) / (b - a), 1)), END = 9.5;
const PINK = '#f25aa3', PURPLE = '#7a35f0', BLUE = '#2fc0d8', YEL = '#ffcb1f', INK = '#222222';
const TURN = [2.1, 3.95, 5.6, 7.2], TL = .62, BACK = [8.45, 8.95];   // when it turns to each print, how long a turn takes, and the pull back
const GROUND = ['#ffffff', PINK, BLUE, PURPLE, YEL, '#ffffff'].map(c => new THREE.Color().setStyle(c));
await fonts(["800 100px 'Bricolage Grotesque'", "700 60px 'Onest'"]); const FONT = "800 100px 'Bricolage Grotesque'", early = !document.fonts.check(FONT);

// ---- the cut: a boxer brief, 1000 x 1000, the same path for the shape, its seams and its shadow
const S = 1024, K = low ? 1 : 2, cutPath = (g) => { g.beginPath(); g.moveTo(150, 110); g.lineTo(874, 110); g.bezierCurveTo(884, 300, 930, 560, 962, 800); g.bezierCurveTo(860, 846, 690, 862, 566, 850); g.bezierCurveTo(560, 770, 545, 706, 512, 672); g.bezierCurveTo(479, 706, 464, 770, 458, 850); g.bezierCurveTo(334, 862, 164, 846, 62, 800); g.bezierCurveTo(94, 560, 140, 300, 150, 110); g.closePath(); };
const canvas = () => { const c = document.createElement('canvas'); c.width = c.height = S * K; const g = c.getContext('2d'); g.scale(K, K); return [c, g]; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const PRINT = {
  plain(g) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S); },
  words(g) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S); g.fillStyle = INK; g.textBaseline = 'middle'; const W = ['Original', 'Resolute', 'Intimate', 'Fearless', 'Ready'];
    g.save(); g.translate(512, 512); g.rotate(-.2); for (let r = -9; r < 10; r++) { g.font = "800 92px 'Bricolage Grotesque'"; let x = -980 + (r & 1 ? -170 : 0), i = ((r % 5) + 5) % 5; while (x < 900) { const w = W[i % 5]; g.fillStyle = (i + r) % 4 === 0 ? PINK : INK; g.fillText(w, x, r * 96); x += g.measureText(w).width + 34; i++; } } g.restore(); },
  scales(g) { g.fillStyle = '#111'; g.fillRect(0, 0, S, S); const R = 46, H = R * 1.02; for (let r = 24; r >= 0; r--) for (let c = -1; c < 14; c++) { const x = c * R * 1.72 + (r & 1 ? R * .86 : 0), y = 80 + r * H * .92, h = (c / 12 * 300 + r * 9) % 360; g.beginPath(); g.moveTo(x - R * .78, y - R * .4); g.quadraticCurveTo(x - R * .78, y + R * .5, x, y + R * .86); g.quadraticCurveTo(x + R * .78, y + R * .5, x + R * .78, y - R * .4); g.closePath();
      const q = g.createLinearGradient(x, y - R * .5, x, y + R * .9); q.addColorStop(0, `hsl(${h} 92% 64%)`); q.addColorStop(1, `hsl(${h + 14} 90% 50%)`); g.fillStyle = q; g.fill(); g.lineWidth = 5; g.strokeStyle = '#111'; g.stroke(); } },
  dots(g) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S); const N = [['%', '#12a37f', '#2c86d8'], ['%', '#2c86d8', '#a13b7f'], ['%', '#cfcf3c', '#1f9d55'], ['%', '#ff8a1f', '#ffd21f']]; let k = 0; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let r = 0; r < 6; r++) for (let c = -1; c < 6; c++) { const x = 60 + c * 190 + (r & 1 ? 95 : 0), y = 290 + r * 128, [t, a, b] = N[(k++ + r) % 4], R = 80, q = g.createLinearGradient(x - R, y, x + R, y); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = "800 92px 'Bricolage Grotesque'"; g.fillText(t, x, y + 3); } g.textAlign = 'left'; },
  gold(g) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S); g.save(); g.translate(512, 512); g.rotate(.62); for (let i = -8; i < 9; i++) { g.fillStyle = i & 1 ? '#222222' : '#dcae5c'; g.fillRect(i * 132, -900, i & 1 ? 26 : 92, 1800); } g.restore(); } };
// the waistband is woven with the room's line, over and over, the way a real one is
const LOOK = [['plain', 'tomboyx', INK, '#fff'], ['words', 'we are your people', PINK, INK], ['scales', 'women-founded  queer-led', INK, '#fff'], ['dots', 'a business with great margins', INK, '#fff'], ['gold', 'product leader  category pioneer', INK, '#f2c877']];
function garment([print, band, bg, fg]) {
  const [c, g] = canvas(); cutPath(g); g.save(); g.clip(); PRINT[print](g);
  const sh = g.createLinearGradient(0, 110, 0, 860); sh.addColorStop(0, 'rgba(0,0,0,.10)'); sh.addColorStop(.25, 'rgba(0,0,0,0)'); g.fillStyle = sh; g.fillRect(0, 0, S, S);
  const dark = print === 'scales', seam = dark ? 'rgba(255,255,255,.75)' : 'rgba(34,34,34,.5)'; g.strokeStyle = seam; g.lineWidth = 2.6; g.lineCap = 'round';
  const stitch = (f, d = [9, 7]) => { g.setLineDash(d); g.beginPath(); f(); g.stroke(); g.setLineDash([]); };
  for (const o of [0, 9]) { stitch(() => { g.moveTo(352 - o, 205); g.bezierCurveTo(366 - o, 420, 400 - o, 590, 505, 668 + o); }); stitch(() => { g.moveTo(672 + o, 205); g.bezierCurveTo(658 + o, 420, 624 + o, 590, 519, 668 + o); }); }
  for (const o of [0, 9]) { stitch(() => { g.moveTo(60, 770 + o - 4); g.bezierCurveTo(164, 818 + o, 334, 832 + o, 462, 820 + o); }); stitch(() => { g.moveTo(964, 770 + o - 4); g.bezierCurveTo(860, 818 + o, 690, 832 + o, 562, 820 + o); }); }
  // the band
  g.fillStyle = bg; g.fillRect(0, 100, S, 104); g.fillStyle = fg; g.globalAlpha = .9; g.fillRect(0, 113, S, 4); g.fillRect(0, 189, S, 4); g.globalAlpha = 1; g.textBaseline = 'middle'; g.font = `800 ${print === 'plain' ? 66 : 56}px 'Bricolage Grotesque'`;
  if (print === 'plain') { g.textAlign = 'center'; g.fillText(band, 512, 150); } else { const w = g.measureText(band).width, fit = Math.min(1.15, 470 / w); g.save(); g.translate(512, 152); g.scale(fit, fit); g.textAlign = 'center'; g.fillText(band, 0, 0); g.restore(); } g.textAlign = 'left';
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 204, S, 5); g.restore();
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.22)'; cutPath(g); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const TEX = LOOK.map(garment);
if (early) document.fonts.load(FONT).then(() => { TEX.forEach((t, i) => { t.image = garment(LOOK[i]).image; t.needsUpdate = true; }); was = null; }, () => {});   // the font came after the cloth was printed: print it again

// ---- the scene: a line, pegs, cloth
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false }); const P = pace(() => size()); R.toneMapping = THREE.NoToneMapping;
const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 60), ground = new THREE.Color();
const U = () => ({ map: { value: TEX[0] }, back: { value: TEX[0] }, t: { value: 0 }, wind: { value: .3 }, push: { value: 0 }, seed: { value: 0 }, side: { value: 1 }, face: { value: 1 }, shadow: { value: 0 }, tint: { value: new THREE.Color() } });
const VS = `uniform float t, wind, push, seed, face; varying vec2 vUv; varying vec3 vN, vP;
// the cloth: held at the two pegs (x = +-.30 of its width), sagging between them, folds running down and opening out toward the hem
vec3 cloth(vec2 q){ float d = clamp(.5 - q.y, 0., 1.), x = q.x; float held = smoothstep(.0, .42, d);
  float sag = -.030 * (1. - pow(abs(x) / .30, 2.)) * (1. - held * .7) * step(abs(x), .30) - .10 * max(0., abs(x) - .30) * (1. - held);
  float fold = sin(x * 13. + d * 1.6 + seed + face + sin(t * .7 + seed) * .5) * .026 + sin(x * 25. - d * 3. + 1.7 + seed - t * .9) * .011;
  float body = face * .13 * sqrt(max(0., 1. - pow(x / .5, 2.))) * smoothstep(.02, .55, d);
  float blow = sin(d * 5.2 - t * 2.1 + x * 2.4 + seed) * .045 * wind + push * d * d * .34;
  return vec3(x * (1. + .02 * held), q.y + sag, fold * (.22 + held * 1.1) * (1. - .5 * smoothstep(.36, .5, abs(x))) + body + blow * held); }
void main(){ vUv = uv; vec2 q = position.xy; float e = .004; vec3 p = cloth(q), a = cloth(q + vec2(e, 0.)) - p, b = cloth(q + vec2(0., e)) - p; vN = normalize(normalMatrix * normalize(cross(a, b))); vec4 m = modelViewMatrix * vec4(p, 1.); vP = m.xyz; gl_Position = projectionMatrix * m; }`;
const FS = `uniform sampler2D map, back; uniform float shadow, side; uniform vec3 tint; varying vec2 vUv; varying vec3 vN, vP;
void main(){ bool f = gl_FrontFacing; vec2 u = f ? vUv : vec2(1. - vUv.x, vUv.y); vec4 c = f ? texture2D(map, u) : texture2D(back, u); if (c.a < .5) discard;
  if (shadow > 0.) { gl_FragColor = vec4(tint, shadow); return; }
  vec3 n = normalize(vN) * (f ? 1. : -1.); vec3 L = normalize(vec3(-.55, .5, .95)); float d = dot(n, L); float l = (f == (side > 0.)) ? .52 + .58 * smoothstep(.1, 1., d) : .42 + .2 * max(0., d); float s = pow(max(0., dot(reflect(-L, n), normalize(-vP))), 18.) * .06;
  gl_FragColor = vec4(c.rgb * l + s, 1.);
  #include <colorspace_fragment>
}`;
const geo = new THREE.PlaneGeometry(1, 1, low ? 56 : 110, low ? 56 : 110), W = 1.9;   // W: the garment's width on the line
function piece(i) {
  const g = new THREE.Group(), u = U(); u.map.value = u.back.value = TEX[i]; u.seed.value = i * 2.1;
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide })); m.scale.setScalar(W); m.position.y = -W * .392; g.add(m);
  const ub = { ...u, face: { value: -1 }, side: { value: -1 } }, mb = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: ub, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide })); mb.scale.setScalar(W); mb.position.y = m.position.y; mb.position.z = -.012; g.add(mb);
  g.userData = { u, m }; sc.add(g); return g;
}
const hero = piece(0), row = [1, 2, 3, 4].map(piece);
// pegs: two to a garment, wooden, gripping the band; the line runs through all of them
const wood = new THREE.MeshStandardMaterial({ color: '#e0a860', roughness: .7 }), steel = new THREE.MeshStandardMaterial({ color: '#9aa0ab', roughness: .35, metalness: .8 });
function peg(x, p) { const g = new THREE.Group(); for (const z of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.068, .30, .034), wood); b.position.set(0, -.01, z * .027); b.rotation.x = z * .05; g.add(b); } const s = new THREE.Mesh(new THREE.TorusGeometry(.034, .0085, 10, 24), steel); s.position.y = .03; s.rotation.y = Math.PI / 2; g.add(s); g.position.set(x, .0, 0); p.add(g); }
for (const g of [hero, ...row]) for (const s of [-1, 1]) peg(s * .30 * W, g);
const N = 80, lineGeo = new THREE.BufferGeometry(), rope = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: '#222222', roughness: .8 })); sc.add(rope); const rope2 = new THREE.Mesh(rope.geometry, rope.material); sc.add(rope2);
sc.add(new THREE.HemisphereLight('#ffffff', '#d8d8e4', 2.1)); const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(-3, 4, 6); sc.add(sun);

let VW = 0, VH = 0, tall = false, was = null, calmAt = null;
function size() { was = null; R.setPixelRatio(P.dpr()); VW = stage.clientWidth; VH = stage.clientHeight; tall = VW < VH; R.setSize(VW, VH, false); cam.aspect = VW / VH; cam.updateProjectionMatrix(); }
const says = [...document.querySelectorAll('.say')].map(e => ({ e, r: e.dataset.u.split(' ').map(Number) })), names = [...$('names').children];
const sagAt = (x, k) => -.05 * k * (1 - Math.pow(clamp(-1, x / 7, 1), 2)) ;
let u = 0, last = 0, vel = 0, t0 = performance.now();
function draw(now) {
  const time = still ? 1.2 : (now - t0) / 1000; sc.background = ground;
  // which print: a turn to each room; the new print comes round on its back, and the turn ends face on
  let k = 0, turn = 0; TURN.forEach((a, i) => { if (u >= a) { k = i; turn = clamp(0, (u - a) / TL, 1); } }); const on = u >= TURN[0], tt = on ? ease(turn) : 0;
  const from = on ? k : 0, to = on ? k + 1 : 0, h = hero.userData;
  // two half turns: at each one the side facing away takes the new print, so the change is never seen happening
  const ang = tt * Math.PI * 2; h.u.map.value = TEX[tt > .5 ? to : from]; h.u.back.value = TEX[tt > .5 ? to : tt > 0 ? to : from];
  const back = at(u, BACK[0], BACK[1]), arrive = at(u, .25, 1.05, (t) => 1 - Math.pow(1 - t, 3));
  // the ground takes the room's colour as the garment comes round
  const gi = on ? [from, to] : [0, 0]; ground.copy(GROUND[gi[0]]).lerp(GROUND[gi[1]], at(tt, .35, .65)); if (back > 0) ground.lerp(GROUND[5], back);
  const dark = ground.getHSL({}).l < .56 && back < .4 && (k === 2 && on && tt > .5 || (k === 3 && tt < .5)), blow = clamp(-1, vel * .55, 1);
  // the camera: close on the one garment, to the right of the words; then back, until the four fit
  const span = tall ? 4 * 1.1 : 4 * 1.16, GAP = span / 4 * W, half = Math.tan(cam.fov * Math.PI / 360);
  const near = tall ? W * 1.22 / (2 * half * cam.aspect) : Math.max(W * 1.12 / (2 * half * .84), W / (2 * half * cam.aspect * .5)), far = tall ? Math.max(GAP * 2.08 / (2 * half * cam.aspect), W * 2.9 / (2 * half)) : (GAP * 4 + .25) / (2 * half * cam.aspect), LOW = W * 1.28;
  const spot = (i) => tall ? [((i % 2) - .5) * GAP - .5 * GAP, i < 2 ? LOW : 0] : [(i - 3) * GAP, 0];   // where each of the four hangs, counted from the last
  const z = mix(near, Math.max(far, near * .8), back), vw = 2 * half * z * cam.aspect, vh = 2 * half * z;
  const heroAt = tall ? .5 * GAP : 1.5 * GAP, cx0 = tall ? 0 : -vw * .17, cy0 = tall ? -W * .42 - vh * .085 : -W * .40;
  cam.position.set(mix(cx0, -heroAt, back), mix(cy0, tall ? LOW / 2 - W * .5 : -W * .42, back), z); cam.lookAt(cam.position.x, cam.position.y, 0);
  // the garment flies in along the line, and hangs
  hero.position.set(mix(vw * 1.1, 0, arrive), sagAt(0, 1), 0); hero.rotation.y = ang; hero.rotation.z = still ? 0 : Math.sin(time * 1.1) * .012 - (1 - arrive) * .18 + blow * .05;
  h.u.t.value = time; h.u.wind.value = .55 + Math.abs(blow) * 1.2 + Math.sin(Math.PI * tt) * 1.1; h.u.push.value = Math.sin(Math.PI * tt) * .9 + blow * .5 + (1 - arrive) * .8; hero.visible = arrive > 0;
  // the four: the one we followed is the last of them; the others were there all along, out of sight
  row.forEach((g, i) => { const me = i === 3, d = g.userData; g.visible = back > 0 && !me; g.position.set(spot(i)[0], sagAt(0, 1) + spot(i)[1], 0); g.rotation.z = still ? 0 : Math.sin(time * 1.1 + i) * .015; d.u.t.value = time + i; d.u.wind.value = .6 + Math.abs(blow); d.u.push.value = blow * .5; });
  // the line itself
  const ro = at(u, .05, .6); if (rope.userData.ro !== ro || rope.userData.vw !== vw || back > 0) { const X0 = cam.position.x - Math.max(vw, 4) * .7, X1 = X0 + Math.max(vw, 4) * 1.4 * Math.max(.001, ro), pts = Array.from({ length: 24 }, (_, i) => { const x = mix(X0, X1, i / 23); return new THREE.Vector3(x, .025 + sagAt(0, 1) + .014 * Math.sin(x * 2.2), 0); }); rope.geometry.dispose(); rope.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .012, 8); rope.userData = { ro, vw }; } rope.visible = ro > 0; rope2.visible = tall && back > 0; rope2.geometry = rope.geometry; rope2.position.y = LOW;
  R.render(sc, cam);
  // the words
  $('q').style.opacity = 1 - at(u, .3, .65); $('q').style.visibility = u > .65 ? 'hidden' : 'visible';
  for (const { e, r: [a, b] } of says) { const o = Math.min(at(u, a, a + .18), 1 - at(u, b - .12, b)); e.style.opacity = o; e.style.transform = `translateY(${(1 - at(u, a, a + .3)) * 18}px)`; e.classList.toggle('on-dark', dark); }
  $('names').style.opacity = at(u, BACK[1] - .1, BACK[1] + .05); names.forEach((n, i) => { const v = new THREE.Vector3(spot(i)[0], spot(i)[1] - W * .93, 0).project(cam); n.style.left = (v.x * .5 + .5) * VW + 'px'; n.style.top = (-v.y * .5 + .5) * VH + 'px'; });
  nav.classList.toggle('clear', scrollY < run.offsetHeight - VH + 60); nav.style.setProperty('--ink', dark ? '#ffffff' : '');
}
const REST = [0, 1.7, 3.3, 5, 6.7, 8.1, 9.4];   // with motion off: one moment for each thing said
const want = () => hold !== null ? +hold : clamp(0, scrollY / Math.max(1, run.offsetHeight - VH) * END, END);
size(); u = still && hold === null ? nearest(want(), REST) : want(); let seen = true; new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(stage);
function loop(now) { if (seen) { const w = still && hold === null ? nearest(want(), REST) : want(), p = u; if (hold === null) P.tick(now); if (!P.calm) calmAt = now; u = still || hold !== null ? w : u + (w - u) * .14; if (Math.abs(w - u) < .0005) u = w; vel = vel * .9 + (u - p) * 9 * .1; if (still) vel = 0; if (!(still || P.calm) || u !== was) { was = u; try { draw(calmAt); } catch (e) { console.error(e); document.documentElement.classList.add('plain'); return; } } } requestAnimationFrame(loop); }
addEventListener('resize', size); requestAnimationFrame(loop); window.__ready = true;
