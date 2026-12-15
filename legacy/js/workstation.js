import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Spring, onFrame, reducedMotion } from './spring.js';

/* ------------------------------------------------------------------ *
 * Monitor UI — drawn to a canvas and used as the screen texture.
 * Canvas is 16:10 to match the screen plane.
 * ------------------------------------------------------------------ */
const TW = 2048, TH = 1280;
const PROJECTS = [
  { id: 'pre',  n: '01', title: 'Pre-Enrolment Portal', sub: 'Bajaj Finserv Health · Vidal Health TPA', tag: 'Enrolment portal' },
  { id: 'util', n: '02', title: 'Utilisation',          sub: 'Bajaj Finserv Health · My Plans & Usage Summary', tag: 'Mobile app & PWA' },
];
const CARD = { y: 330, h: 860, w: (TW - 96 * 2 - 56) / 2, gap: 56, x0: 96, img: 600 };
const cardRect = i => ({ x: CARD.x0 + i * (CARD.w + CARD.gap), y: CARD.y, w: CARD.w, h: CARD.h });

function loadImg(src) {
  return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function coverTop(ctx, img, x, y, w, h) {
  const s = Math.max(w / img.width, h / img.height);
  const sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) / 2, 0, sw, sh, x, y, w, h);
}
function widthTop(ctx, img, x, y, w, h) {           // fit width, crop from top
  const s = w / img.width; const sh = Math.min(img.height, h / s);
  ctx.drawImage(img, 0, 0, img.width, sh, x, y, w, sh * s);
}

function drawScreen(ctx, imgs, amt, press) {
  ctx.clearRect(0, 0, TW, TH);
  ctx.fillStyle = '#FBFAF6'; ctx.fillRect(0, 0, TW, TH);

  // top bar
  ctx.fillStyle = '#F0EDE5'; ctx.fillRect(0, 0, TW, 76);
  ctx.fillStyle = 'rgba(22,22,19,.08)'; ctx.fillRect(0, 76, TW, 2);
  ['#E2DDD0', '#E2DDD0', '#E2DDD0'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(46 + i * 34, 38, 11, 0, 7); ctx.fill(); });
  ctx.fillStyle = '#6E695E'; ctx.font = '500 26px "Geist Mono", monospace'; ctx.textBaseline = 'middle';
  ctx.fillText('shailja.design / work', 170, 39);
  ctx.textAlign = 'right'; ctx.fillText('2 PROJECTS', TW - 48, 39); ctx.textAlign = 'left';

  // heading
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#161613'; ctx.font = '400 150px "Instrument Serif", serif';
  ctx.fillText('Selected work', 90, 250);
  ctx.fillStyle = '#6E695E'; ctx.font = '400 30px "Geist", sans-serif'; ctx.textAlign = 'right';
  ctx.fillText('Click a project to explore', TW - 96, 240); ctx.textAlign = 'left';

  PROJECTS.forEach((p, i) => {
    const r0 = cardRect(i), a = amt[i], on = a > 0.5;
    // pressed cards sink slightly (scale about centre) — feedback on pointer-down
    const sc = 1 - 0.025 * press[i];
    const r = { x: r0.x + r0.w * (1 - sc) / 2, y: r0.y + r0.h * (1 - sc) / 2, w: r0.w * sc, h: r0.h * sc };
    const y = r.y - 12 * a;
    ctx.save();
    ctx.shadowColor = `rgba(0,0,0,${0.08 + 0.14 * a})`; ctx.shadowBlur = 24 + 36 * a; ctx.shadowOffsetY = 8 + 16 * a;
    rr(ctx, r.x, y, r.w, r.h, 28); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();

    // preview area
    ctx.save(); rr(ctx, r.x, y, r.w, r.h, 28); ctx.clip();
    const ih = CARD.img;
    if (p.id === 'pre') {
      ctx.fillStyle = '#173F38'; ctx.fillRect(r.x, y, r.w, ih);
      const bx = r.x + 70, by = y + 70, bw = r.w - 140, bh = ih - 70;
      ctx.save(); rr(ctx, bx, by, bw, bh + 40, 18); ctx.clip();
      ctx.fillStyle = '#ECEAE4'; ctx.fillRect(bx, by, bw, 40);
      [0, 1, 2].forEach(k => { ctx.fillStyle = '#CFCBC0'; ctx.beginPath(); ctx.arc(bx + 24 + k * 22, by + 20, 7, 0, 7); ctx.fill(); });
      coverTop(ctx, imgs.pre, bx, by + 40, bw, bh);
      ctx.restore();
    } else {
      ctx.fillStyle = '#E7ECF6'; ctx.fillRect(r.x, y, r.w, ih);
      const ph = 470, pw = ph * 360 / 760, cx = r.x + r.w / 2, py = y + 80;
      const phone = (img, x, yy, s, rot) => {
        ctx.save(); ctx.translate(x, yy); ctx.rotate(rot); ctx.scale(s, s);
        ctx.shadowColor = 'rgba(15,35,80,.3)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
        rr(ctx, -pw / 2 - 10, 0, pw + 20, ph + 20, 40); ctx.fillStyle = '#10131B'; ctx.fill();
        ctx.shadowColor = 'transparent';
        rr(ctx, -pw / 2, 10, pw, ph, 32); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(-pw / 2, 10, pw, ph);
        widthTop(ctx, img, -pw / 2, 10, pw, ph);
        ctx.restore();
      };
      phone(imgs.usage, cx - 230, py + 60, .86, -0.07);
      phone(imgs.consult, cx + 230, py + 60, .86, 0.07);
      phone(imgs.plans, cx, py, 1, 0);
    }
    ctx.restore();

    // text
    const ty = y + ih + 92;
    ctx.fillStyle = '#6E695E'; ctx.font = '500 26px "Geist Mono", monospace';
    ctx.fillText(p.n + '  ·  ' + p.tag.toUpperCase(), r.x + 48, ty - 18);
    ctx.fillStyle = '#161613'; ctx.font = '400 84px "Instrument Serif", serif';
    ctx.fillText(p.title, r.x + 46, ty + 76);
    ctx.fillStyle = '#6E695E'; ctx.font = '400 30px "Geist", sans-serif';
    ctx.fillText(p.sub, r.x + 48, ty + 130);

    // open pill
    const pw2 = 180, px = r.x + r.w - pw2 - 40, py2 = ty + 26;
    rr(ctx, px, py2, pw2, 64, 32);
    ctx.fillStyle = '#F0EDE5'; ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = p.id === 'pre' ? '#173F38' : '#2456D6'; ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = on ? '#fff' : '#161613'; ctx.font = '500 28px "Geist", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Open  →', px + pw2 / 2, py2 + 42); ctx.textAlign = 'left';

    if (a > 0.01) { ctx.globalAlpha = a; rr(ctx, r.x + 2, y + 2, r.w - 4, r.h - 4, 27); ctx.lineWidth = 4; ctx.strokeStyle = p.id === 'pre' ? '#173F38' : '#2456D6'; ctx.stroke(); ctx.globalAlpha = 1; }
  });
}

/* ------------------------------------------------------------------ */
export async function initWorkstation({ onOpen, reduced }) {
  const canvas = document.getElementById('desk');
  const hero = document.getElementById('hero');
  const stage = hero.querySelector('.hero__stage');
  const fades = hero.querySelectorAll('[data-fade]');
  const veil = hero.querySelector('.hero__veil');
  const chips = [...hero.querySelectorAll('.chip[data-target]')];
  if (reduced) hero.classList.add('is-static');
  let needs = true, screenDirty = true;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 50);

  /* lights */
  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xb9ae98, 1.25));
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.1);
  sun.position.set(1.4, 2.4, 1.8); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 6 });
  scene.add(sun);
  const glow = new THREE.PointLight(0xdfe8ff, 0.6, 1.4, 2); glow.position.set(0, 0.45, 0.35); scene.add(glow);

  const M = (color, rough = .6, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
  const add = (geo, mat, x, y, z, opts = {}) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
    if (opts.ry) m.rotation.y = opts.ry; if (opts.rx) m.rotation.x = opts.rx; if (opts.rz) m.rotation.z = opts.rz;
    m.castShadow = opts.cast !== false; m.receiveShadow = !!opts.receive;
    (opts.parent || scene).add(m); return m;
  };

  /* desk */
  add(new RoundedBoxGeometry(2.8, 0.06, 1.1, 3, 0.012), M(0xD3B78F, .62), 0, -0.03, 0.18, { receive: true, cast: false });

  /* monitor */
  const mon = new THREE.Group(); scene.add(mon);
  const dark = M(0x1C1C1A, .38, .35);
  add(new RoundedBoxGeometry(1.08, 0.705, 0.034, 4, 0.014), dark, 0, 0.47, 0, { parent: mon });
  add(new RoundedBoxGeometry(0.5, 0.34, 0.05, 4, 0.02), dark, 0, 0.46, -0.035, { parent: mon });
  add(new RoundedBoxGeometry(0.07, 0.34, 0.026, 3, 0.01), M(0xC9C6BF, .35, .6), 0, 0.2, -0.07, { parent: mon, rx: -0.08 });
  add(new RoundedBoxGeometry(0.3, 0.012, 0.2, 3, 0.005), M(0xC9C6BF, .35, .6), 0, 0.006, -0.06, { parent: mon, receive: true });

  const sc = document.createElement('canvas'); sc.width = TW; sc.height = TH;
  const sctx = sc.getContext('2d');
  const tex = new THREE.CanvasTexture(sc);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const screen = add(new THREE.PlaneGeometry(1.0, 0.625), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 0.475, 0.0175, { parent: mon, cast: false });

  /* keyboard */
  const kbd = new THREE.Group(); kbd.position.set(0, 0, 0.36); kbd.rotation.y = 0.02; scene.add(kbd);
  add(new RoundedBoxGeometry(0.47, 0.014, 0.16, 3, 0.006), M(0xE6E2D9, .5), 0, 0.007, 0, { parent: kbd, receive: true });
  const keyGeo = new RoundedBoxGeometry(0.025, 0.008, 0.025, 2, 0.003);
  const keys = new THREE.InstancedMesh(keyGeo, M(0xF8F6F1, .45), 15 * 5); keys.castShadow = true;
  const d = new THREE.Object3D(); let k = 0;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) {
    d.position.set(-0.203 + c * 0.029, 0.018, -0.058 + r * 0.029); d.updateMatrix(); keys.setMatrixAt(k++, d.matrix);
  }
  kbd.add(keys);
  add(new THREE.SphereGeometry(0.03, 24, 16).scale(1, 0.45, 1.6), M(0xF2F0EA, .4), 0.36, 0.012, 0.38);

  /* mug */
  const mug = new THREE.Group(); mug.position.set(-0.58, 0, 0.3); scene.add(mug);
  const clay = M(0xC8643B, .55);
  add(new THREE.CylinderGeometry(0.04, 0.036, 0.095, 40), clay, 0, 0.0475, 0, { parent: mug });
  add(new THREE.TorusGeometry(0.024, 0.007, 12, 24), clay, 0.045, 0.05, 0, { parent: mug, rz: Math.PI / 2 });
  add(new THREE.CircleGeometry(0.035, 32), M(0x3B2418, .3), 0, 0.088, 0, { parent: mug, rx: -Math.PI / 2, cast: false });

  /* notebook + pen */
  const nb = new THREE.Group(); nb.position.set(-0.5, 0, 0.02); nb.rotation.y = 0.3; scene.add(nb);
  add(new RoundedBoxGeometry(0.21, 0.016, 0.28, 2, 0.004), M(0x173F38, .7), 0, 0.008, 0, { parent: nb, receive: true });
  add(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 12), M(0x161613, .3, .2), 0.04, 0.02, 0, { parent: nb, rx: Math.PI / 2, rz: 0.2 });

  /* books */
  const books = [[0x2456D6, 0.03, 0.26], [0xEDE6D8, 0.026, 0.24], [0x161613, 0.022, 0.25]];
  let by = 0; books.forEach(([c, h, w], i) => {
    add(new RoundedBoxGeometry(w, h, 0.18, 2, 0.003), M(c, .7), 0.8, by + h / 2, -0.12, { ry: 0.12 - i * 0.08, receive: true }); by += h;
  });

  /* plant */
  const plant = new THREE.Group(); plant.position.set(-0.86, 0, -0.18); scene.add(plant);
  add(new THREE.CylinderGeometry(0.075, 0.06, 0.13, 40), M(0xEFE9DD, .8), 0, 0.065, 0, { parent: plant });
  add(new THREE.CircleGeometry(0.07, 32), M(0x4A3A2C, .9), 0, 0.125, 0, { parent: plant, rx: -Math.PI / 2, cast: false });
  const leafMat = M(0x3F6E52, .55); leafMat.side = THREE.DoubleSide;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, tilt = 0.3 + (i % 3) * 0.16, len = 0.075 + (i % 4) * 0.018;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12).scale(0.028, len, 0.006), leafMat);
    leaf.castShadow = true;
    const holder = new THREE.Group(); holder.position.set(0, 0.125, 0); holder.rotation.set(0, a, 0);
    leaf.position.set(0, len * 0.9, 0); const tilter = new THREE.Group(); tilter.rotation.x = tilt; tilter.add(leaf); holder.add(tilter);
    plant.add(holder);
  }

  /* ---------- screen content ---------- */
  await Promise.all([
    document.fonts.load('400 84px "Instrument Serif"'),
    document.fonts.load('400 30px "Geist"'), document.fonts.load('500 30px "Geist"'),
    document.fonts.load('500 26px "Geist Mono"'),
  ]).catch(() => {});
  const [pre, plans, usage, consult] = await Promise.all([
    loadImg('assets/pre/sc-104.jpg'), loadImg('assets/util/new-my-plans.png'),
    loadImg('assets/util/new-usage-summary.png'), loadImg('assets/util/new-sheet-consult.png'),
  ]);
  const imgs = { pre, plans, usage, consult };
  let hover = -1, pressed = -1;
  // Per-card hover + press springs: critically damped, short response
  const mark = () => { screenDirty = true; needs = true; kick(); };
  const hoverS = PROJECTS.map(() => new Spring(0, { response: 0.3, damping: 1, onUpdate: mark }));
  const pressS = PROJECTS.map(() => new Spring(0, { response: 0.18, damping: 1, onUpdate: mark }));
  const paint = () => {
    drawScreen(sctx, imgs, hoverS.map(s => s.value), pressS.map(s => s.value));
    tex.needsUpdate = true; screenDirty = false;
  };
  paint();

  /* ---------- camera rig ---------- */
  const SCREEN_Y = 0.475;
  let vw = 1, vh = 1, aspect = 1, start = {}, end = {};
  function layout() {
    vw = stage.clientWidth; vh = stage.clientHeight; aspect = vw / vh;
    renderer.setSize(vw, vh, false);
    camera.fov = aspect < 0.8 ? 46 : 35;
    camera.aspect = aspect; camera.updateProjectionMatrix();
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const fitW = aspect < 0.8 ? 1.3 : 2.15;                    // scene width to show at rest
    const dStart = Math.max(fitW / (2 * t * aspect), 0.9 / (2 * t));
    const dEnd = Math.min(0.625 / (2 * t), 1.0 / (2 * t * aspect)) * 0.9; // screen fills view
    const shiftX = aspect > 1.25 ? -0.36 : 0;                    // leave room for the name on wide screens
    const lift = aspect < 0.8 ? -0.12 : 0;                      // push monitor below the title on phones
    start = { pos: new THREE.Vector3(shiftX, SCREEN_Y + dStart * 0.32 + lift, dStart), tgt: new THREE.Vector3(shiftX, 0.36 + lift, 0) };
    end = { pos: new THREE.Vector3(0, SCREEN_Y, dEnd), tgt: new THREE.Vector3(0, SCREEN_Y, 0) };
    needs = true; kick();
  }

  /* ---------- state ---------- */
  let progress = 0, running = false;
  const pointer = new THREE.Vector2();
  const ray = new THREE.Raycaster();
  const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  // Camera follows scroll through a critically damped spring: continuous, no jumps,
  // and a reversed scroll re-targets from the current position and velocity.
  const camS = new Spring(0, { response: 0.45, damping: 1, precision: 0.0002, onUpdate: () => { needs = true; kick(); } });
  // Pointer parallax: independent X and Y springs (never one spring on a 2D distance).
  const parX = new Spring(0, { response: 0.6, damping: 1, onUpdate: () => { needs = true; kick(); } });
  const parY = new Spring(0, { response: 0.6, damping: 1, onUpdate: () => { needs = true; kick(); } });

  function readScroll() {
    if (reduced) { progress = 0; camS.jump(0); return; }
    const r = hero.getBoundingClientRect();
    const span = r.height - innerHeight;
    progress = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    camS.to(progress);
  }

  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
  function render() {
    if (screenDirty) paint();
    const p = ease(Math.min(1, Math.max(0, camS.value)));
    camPos.lerpVectors(start.pos, end.pos, p);
    camTgt.lerpVectors(start.tgt, end.tgt, p);
    const free = 1 - p;
    camPos.x += parX.value * 0.09 * free; camPos.y += parY.value * 0.05 * free;
    camera.position.copy(camPos); camera.lookAt(camTgt);
    renderer.render(scene, camera);

    const f = 1 - sstep(0.02, 0.3, camS.value);
    fades.forEach(el => { el.style.opacity = f; el.style.visibility = f < 0.02 ? 'hidden' : ''; });
    veil.style.opacity = sstep(0.8, 1, camS.value);
  }

  function setHover(i) {
    if (i === hover) return;
    hover = i;
    hoverS.forEach((s, j) => s.to(j === i ? 1 : 0));
    if (i < 0) setPress(-1);
    canvas.style.cursor = i >= 0 ? 'pointer' : '';
    chips.forEach((c, j) => c.classList.toggle('is-hot', j === i));
  }
  function setPress(i) { pressed = i; pressS.forEach((s, j) => s.to(j === i ? 1 : 0)); }
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    if (progress > 0.7) return -1;
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObject(screen)[0];
    if (!hit) return -1;
    const x = hit.uv.x * TW, y = (1 - hit.uv.y) * TH;
    return PROJECTS.findIndex((_, i) => { const c = cardRect(i); return x >= c.x && x <= c.x + c.w && y >= c.y && y <= c.y + c.h; });
  }

  canvas.addEventListener('pointermove', e => {
    const i = pick(e);
    if (!reduced) { parX.to(pointer.x); parY.to(pointer.y); }
    setHover(i);
    if (pressed >= 0 && i !== pressed) setPress(-1);   // drag away cancels the press
  });
  canvas.addEventListener('pointerleave', () => { setHover(-1); parX.to(0); parY.to(0); });
  // Feedback on pointer-down, commit on release over the same card
  canvas.addEventListener('pointerdown', e => { const i = pick(e); if (i >= 0) setPress(i); });
  canvas.addEventListener('pointerup', e => {
    const i = pick(e), was = pressed; setPress(-1);
    if (i >= 0 && i === was) onOpen(PROJECTS[i].id);
  });
  canvas.addEventListener('pointercancel', () => setPress(-1));
  chips.forEach((c, j) => {
    c.addEventListener('pointerenter', () => setHover(j));
    c.addEventListener('pointerleave', () => setHover(-1));
    c.addEventListener('focus', () => setHover(j));
    c.addEventListener('blur', () => setHover(-1));
  });

  addEventListener('resize', layout);
  addEventListener('scroll', () => { readScroll(); needs = true; }, { passive: true });

  // Render on the shared spring ticker; sleeps when nothing moves or hero is off-screen.
  let looping = false;
  function kick() {
    if (looping || !running) return;
    looping = true;
    onFrame(() => {
      if (!running) { looping = false; return false; }
      if (needs) { render(); needs = false; return true; }
      looping = false; return false;
    });
  }
  new IntersectionObserver(([en]) => {
    running = en.isIntersecting;
    if (running) { needs = true; kick(); }
  }).observe(hero);

  layout(); readScroll(); camS.jump(progress); render();
  canvas.classList.add('ready');
}
