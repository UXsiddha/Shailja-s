import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { Desk, MonitorBody, Keyboard, Mouse, Lamp, Mug, Plant, Notebook, PencilCup, Headphones, Notes, Polaroid, Books, SCREEN, DESK_Y } from './objects';
import { TW, TH, drawScreen, cardAtUV, loadImg, SCREEN_PROJECTS, type ScreenImages } from './monitorTexture';
import { fx } from './fx';
import { Spring, prefersReducedMotion, rubberClamp } from '../lib/spring';
import { scroll, store, useStore } from '../lib/store';
import { setSound, sfx } from '../lib/sound';
import { goTo } from '../lib/nav';

const DAY = { bg: new THREE.Color('#CFCDF5'), sky: new THREE.Color('#F4F2FF'), ground: new THREE.Color('#ADA7E6') };
const NIGHT = { bg: new THREE.Color('#2B2858'), sky: new THREE.Color('#5A55A0'), ground: new THREE.Color('#1B1838') };

/* ---------------- seamless floor + curved backdrop (cyclorama) ---------------- */
function Cyclorama() {
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  const geo = useMemo(() => {
    // profile in the (z, y) plane: floor → quarter arc → wall
    const pts: [number, number][] = [];
    const R = 1.6, zBack = -1.2;
    for (let z = 7; z > zBack; z -= 0.25) pts.push([z, 0]);
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * (Math.PI / 2); pts.push([zBack - Math.sin(a) * R, R - Math.cos(a) * R]); }
    for (let y = R + 0.5; y <= 9; y += 0.5) pts.push([zBack - R, y]);
    const W = 26, cols = 2;
    const pos: number[] = [], idx: number[] = [], uv: number[] = [];
    pts.forEach(([z, y], r) => { for (let c = 0; c <= cols; c++) { pos.push(-W / 2 + (W * c) / cols, y, z); uv.push(c / cols, r / pts.length); } });
    for (let r = 0; r < pts.length - 1; r++) for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c, b = a + cols + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals(); return g;
  }, []);
  useFrame(() => { if (!mat.current) return; mat.current.color.copy(DAY.bg).lerp(NIGHT.bg, fx.night); mat.current.emissiveIntensity = 0.16 * (1 - fx.night); });
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial ref={mat} color={DAY.bg} emissive="#E9E7FF" emissiveIntensity={0.16} roughness={1} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* --------------------------------- lights --------------------------------- */
function Lights({ shadows }: { shadows: boolean }) {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const fill = useRef<THREE.DirectionalLight>(null);
  const glow = useRef<THREE.PointLight>(null);
  const { scene } = useThree();
  useFrame(() => {
    const n = fx.night, i = fx.intro;
    if (hemi.current) {
      hemi.current.color.copy(DAY.sky).lerp(NIGHT.sky, n);
      hemi.current.groundColor.copy(DAY.ground).lerp(NIGHT.ground, n);
      hemi.current.intensity = (1.15 - n * 0.85) * i;
    }
    if (key.current) key.current.intensity = (2.3 - n * 2.15) * i;
    if (fill.current) fill.current.intensity = (0.55 - n * 0.4) * i;
    if (glow.current) glow.current.intensity = 0.25 + n * 0.9;
    const bg = (scene.background as THREE.Color) ?? (scene.background = new THREE.Color());
    bg.copy(DAY.bg).lerp(NIGHT.bg, n);
    if (scene.fog) (scene.fog as THREE.Fog).color.copy(bg);
  });
  return (
    <>
      <fog attach="fog" args={['#CFCDF5', 5, 13]} />
      <hemisphereLight ref={hemi} args={['#F4F2FF', '#ADA7E6', 1.15]} />
      <directionalLight ref={key} position={[-2.2, 3.6, 2.4]} color="#FFF5EA" intensity={2.3} castShadow={shadows}
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.02}
        shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-1} shadow-camera-near={1} shadow-camera-far={9} />
      <directionalLight ref={fill} position={[2.5, 1.6, 1.2]} color="#C9C3FF" intensity={0.55} />
      <pointLight ref={glow} position={[0, SCREEN.y, SCREEN.z + 0.35]} color="#F2F2F2" intensity={0.25} distance={1.4} decay={2} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#FFFFFF" position={[-3, 3, 2]} scale={[4, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#EDEDED" position={[3, 1.5, 2]} scale={[3, 2, 1]} />
        <Lightformer form="ring" intensity={0.8} color="#F1C9D9" position={[0, 4, -3]} scale={2} />
      </Environment>
    </>
  );
}

/* ------------------------------- monitor screen ------------------------------- */
function Screen() {
  const canvas = useMemo(() => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; }, []);
  const ctx = useMemo(() => canvas.getContext('2d')!, [canvas]);
  const gl = useThree(s => s.gl);
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = gl.capabilities.getMaxAnisotropy(); return t;
  }, [canvas, gl]);
  const imgs = useRef<ScreenImages | null>(null);
  const hover = useMemo(() => SCREEN_PROJECTS.map(() => new Spring(0, 0.3, 1)), []);
  const press = useMemo(() => SCREEN_PROJECTS.map(() => new Spring(0, 0.16, 1)), []);
  const dirty = useRef(true);
  const hot = useRef(-1); const downAt = useRef(-1);

  useEffect(() => {
    let live = true;
    Promise.all([
      document.fonts?.load('500 60px "Archivo"'), document.fonts?.load('400 30px "Geist"'), document.fonts?.load('500 26px "Geist Mono"'),
    ]).catch(() => {}).finally(async () => {
      const [pre, plans, usage, consult] = await Promise.all(['/assets/pre/sc-104.jpg', '/assets/util/new-my-plans.png', '/assets/util/new-usage-summary.png', '/assets/util/new-sheet-consult.png'].map(loadImg));
      if (live) { imgs.current = { pre, plans, usage, consult }; dirty.current = true; }
    });
    return () => { live = false; };
  }, []);

  useFrame((_, dt) => {
    let moving = false;
    hover.forEach(s => { if (s.step(dt)) moving = true; }); press.forEach(s => { if (s.step(dt)) moving = true; });
    if (moving || dirty.current) {
      drawScreen(ctx, imgs.current, hover.map(s => s.value), press.map(s => s.value));
      tex.needsUpdate = true; dirty.current = false;
    }
  });

  const setHot = (i: number) => {
    if (i === hot.current) return;
    hot.current = i; hover.forEach((s, j) => s.set(j === i ? 1 : 0));
    document.body.style.cursor = i >= 0 ? 'pointer' : '';
    store.set({ hovered: i >= 0 ? 'monitor' : null });
    document.querySelectorAll<HTMLElement>('[data-monitor-link]').forEach((el, j) => el.classList.toggle('is-hot', j === i));
    if (i >= 0) sfx('tick');
  };
  const pick = (e: ThreeEvent<PointerEvent>) => (e.uv && scroll.hero < 0.7 ? cardAtUV(e.uv.x, e.uv.y) : -1);

  return (
    <mesh
      position={[0, SCREEN.y, SCREEN.z + 0.0035]}
      onPointerMove={e => { e.stopPropagation(); setHot(pick(e)); if (downAt.current >= 0 && pick(e) !== downAt.current) { press.forEach(s => s.set(0)); downAt.current = -1; } }}
      onPointerOut={() => { setHot(-1); press.forEach(s => s.set(0)); downAt.current = -1; }}
      onPointerDown={e => { e.stopPropagation(); const i = pick(e); if (i >= 0) { downAt.current = i; press[i].set(1); sfx('press'); } }}
      onPointerUp={e => {
        e.stopPropagation(); const i = pick(e); press.forEach(s => s.set(0));
        if (i >= 0 && i === downAt.current) { store.discover('monitor'); if (store.get().viewing) store.set({ viewing: false }); goTo(SCREEN_PROJECTS[i].id); }
        downAt.current = -1;
      }}
    >
      <planeGeometry args={[SCREEN.w, SCREEN.h]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/* ---------------------------------- camera ---------------------------------- */
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

function CameraRig({ mobile }: { mobile: boolean }) {
  const { camera, size, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const reduced = useMemo(prefersReducedMotion, []);
  const S = useMemo(() => ({
    intro: new Spring(reduced ? 1 : 0, 1.6, 1),
    prog: new Spring(0, 0.45, 1, 0.0002),
    px: new Spring(0, 0.7, 1), py: new Spring(0, 0.7, 1),
    yaw: new Spring(0, 0.45, 1), pitch: new Spring(0, 0.45, 1),
    night: new Spring(0, 0.9, 1),
  }), [reduced]);
  const viewing = useStore(s => s.viewing);
  const theme = useStore(s => s.theme);

  useEffect(() => { S.intro.set(1); }, [S]);
  useEffect(() => { S.night.set(theme === 'night' ? 1 : 0); if (reduced) S.night.jump(S.night.target); }, [theme, S, reduced]);
  useEffect(() => { if (!viewing) { S.yaw.set(0); S.pitch.set(0); } }, [viewing, S]);

  /* drag-to-look in View Scene mode: 1:1 tracking, rubber-banded limits,
     momentum projected on release, spring settles inside the bounds */
  useEffect(() => {
    if (!viewing) return;
    const el = gl.domElement;
    const LIM = { yaw: 0.55, pitch: 0.22 };
    let drag: { x: number; y: number; yaw: number; pitch: number; hist: { t: number; x: number; y: number }[] } | null = null;
    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, yaw: S.yaw.value, pitch: S.pitch.value, hist: [] }; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const k = 2.2 / size.width;
      const yaw = rubberClamp(drag.yaw - (e.clientX - drag.x) * k, -LIM.yaw, LIM.yaw, 0.6);
      const pitch = rubberClamp(drag.pitch + (e.clientY - drag.y) * k, -LIM.pitch, LIM.pitch, 0.3);
      S.yaw.jump(yaw); S.pitch.jump(pitch);
      drag.hist.push({ t: performance.now(), x: e.clientX, y: e.clientY }); if (drag.hist.length > 6) drag.hist.shift();
    };
    const up = () => {
      if (!drag) return;
      const h = drag.hist; let vx = 0, vy = 0;
      if (h.length > 1) { const a = h[0], b = h[h.length - 1], dt = Math.max(1, b.t - a.t) / 1000; vx = (b.x - a.x) / dt; vy = (b.y - a.y) / dt; }
      const k = 2.2 / size.width;
      const project = (v: number) => (v / 1000) * 0.995 / (1 - 0.995);
      const ty = Math.max(-LIM.yaw, Math.min(LIM.yaw, S.yaw.value - project(vx) * k));
      const tp = Math.max(-LIM.pitch, Math.min(LIM.pitch, S.pitch.value + project(vy) * k));
      S.yaw.set(ty, -vx * k); S.pitch.set(tp, vy * k);
      drag = null;
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [viewing, gl, S, size.width]);

  const tmp = useMemo(() => ({ pos: new THREE.Vector3(), look: new THREE.Vector3(), a: new THREE.Vector3(), b: new THREE.Vector3(), la: new THREE.Vector3(), lb: new THREE.Vector3() }), []);

  useFrame((state, dt) => {
    const aspect = size.width / size.height;
    const portrait = aspect < 0.85;
    const fov = portrait ? 40 : 30;
    if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
    const t = Math.tan(THREE.MathUtils.degToRad(fov / 2));

    S.prog.set(reduced ? 0 : scroll.hero);
    if (!reduced && !mobile && !viewing) { S.px.set(state.pointer.x); S.py.set(state.pointer.y); }
    else if (!viewing) { S.px.set(0); S.py.set(0); }
    Object.values(S).forEach(s => s.step(dt));
    fx.intro = clamp01(S.intro.value); fx.night = clamp01(S.night.value);

    // rest framing: solved so the monitor top and the desk's front edge land on
    // fixed lines of the viewport (see FRAME), the whole desk fits the width, and a
    // lens shift (view offset) places it without changing the perspective.
    const R = restFor(size.width, size.height, fov);
    tmp.la.copy(R.look);
    const intro = 1 - easeInOut(clamp01(S.intro.value));
    const dist = R.dist * (1 + 0.3 * intro);
    const elev = R.elev + S.pitch.value;
    tmp.a.set(R.look.x + Math.sin(S.yaw.value) * dist * Math.cos(elev),
      R.look.y + Math.sin(elev) * dist + intro * 0.35,
      R.look.z + Math.cos(S.yaw.value) * dist * Math.cos(elev));

    // end framing: the screen fills the viewport
    const dEnd = Math.min(SCREEN.h / (2 * t), SCREEN.w / (2 * t * aspect)) * 0.9;
    tmp.lb.set(0, SCREEN.y, SCREEN.z); tmp.b.set(0, SCREEN.y, SCREEN.z + dEnd);

    const p = easeInOut(clamp01((S.prog.value - 0.08) / 0.8));
    tmp.pos.lerpVectors(tmp.a, tmp.b, p); tmp.look.lerpVectors(tmp.la, tmp.lb, p);
    const free = 1 - p;
    tmp.pos.x += S.px.value * 0.12 * free; tmp.pos.y += S.py.value * 0.06 * free;
    cam.position.copy(tmp.pos); cam.lookAt(tmp.look);
    const offY = R.offY * (1 - p);                 // the lens shift eases out as we dive into the screen
    if (Math.abs(offY) > 0.5) cam.setViewOffset(size.width, size.height, 0, offY, size.width, size.height);
    else if (cam.view) cam.clearViewOffset();
  });
  return null;
}

/* ---------- framing solver ---------- */
// Where things should sit, as fractions of viewport height from the top.
const FRAME = {
  wide: { top: 0.385, front: 0.88, maxX: 0.9, elev: 0.3 },   // desktop / tablet landscape
  tall: { top: 0.3, front: 0.6, maxX: 1.1, elev: 0.38 },   // desk edges bleed off the sides on purpose  // phones
};
const KEY = {
  top: new THREE.Vector3(0, SCREEN.y + SCREEN.h / 2 + 0.03, SCREEN.z - 0.012),
  front: new THREE.Vector3(0, DESK_Y, 0.37),
  corners: [-0.8, 0.8].flatMap(x => [new THREE.Vector3(x, DESK_Y, 0.37), new THREE.Vector3(x, DESK_Y, -0.37)]),
};
const LOOK = new THREE.Vector3(0, (DESK_Y + SCREEN.y) / 2, -0.02);
const probe = new THREE.PerspectiveCamera();
const pv = new THREE.Vector3();
let cache: { key: string; v: { look: THREE.Vector3; dist: number; elev: number; offY: number } } | null = null;
function restFor(w: number, h: number, fov: number) {
  const key = `${w}x${h}x${fov}`;
  if (cache?.key === key) return cache.v;
  const aspect = w / h, F = aspect < 0.85 ? FRAME.tall : FRAME.wide;
  probe.fov = fov; probe.aspect = aspect; probe.near = 0.05; probe.far = 40; probe.updateProjectionMatrix();
  const place = (d: number) => { probe.position.set(LOOK.x, LOOK.y + Math.sin(F.elev) * d, LOOK.z + Math.cos(F.elev) * d); probe.lookAt(LOOK); probe.updateMatrixWorld(); };
  const ndc = (v: THREE.Vector3) => pv.copy(v).project(probe);
  const span = (d: number) => { place(d); return (ndc(KEY.top).y - ndc(KEY.front).y) / 2; };
  const widest = (d: number) => { place(d); return Math.max(...KEY.corners.map(c => Math.abs(ndc(c).x))); };
  const solve = (f: (d: number) => number, target: number) => { let lo = 0.5, hi = 12; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (f(m) > target) lo = m; else hi = m; } return hi; };
  const dist = Math.max(solve(span, F.front - F.top), solve(widest, F.maxX));
  place(dist);
  const yTop = ndc(KEY.top).y, yFront = ndc(KEY.front).y;
  const centre = (yTop + yFront) / 2, want = 1 - (F.top + F.front);
  const offY = ((want - centre) * h) / 2;
  cache = { key, v: { look: LOOK.clone(), dist, elev: F.elev, offY } };
  return cache.v;
}

/* Pause rendering when the hero is off-screen (one WebGL context, no waste). */
function FrameGate({ el }: { el: HTMLElement | null }) {
  const setFrameloop = useThree(s => s.setFrameloop);
  useEffect(() => {
    if (!el) return;
    const io = new IntersectionObserver(([en]) => setFrameloop(en.isIntersecting ? 'always' : 'never'));
    io.observe(el); return () => io.disconnect();
  }, [el, setFrameloop]);
  return null;
}

function Ready() {
  useEffect(() => { store.set({ sceneReady: true }); }, []);
  return null;
}

/* ---------------------------------- scene ---------------------------------- */
export default function Scene({ gateEl }: { gateEl: HTMLElement | null }) {
  const [mobile] = useState(() => matchMedia('(max-width: 760px), (pointer: coarse)').matches);
  const toggleTheme = () => store.set({ theme: store.get().theme === 'day' ? 'night' : 'day' });
  const leaveTo = (id: string) => { if (store.get().viewing) store.set({ viewing: false }); goTo(id); };

  return (
    <Canvas
      className="scene-canvas"
      shadows={mobile ? false : 'soft'}
      dpr={mobile ? [1, 1.5] : [1, 2]}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
      camera={{ fov: 30, near: 0.05, far: 40, position: [0, 1.4, 3] }}
      onPointerMissed={() => { document.body.style.cursor = ''; }}
    >
      <FrameGate el={gateEl} />
      <Lights shadows={!mobile} />
      <Cyclorama />
      <Suspense fallback={null}>
        <group>
          <Desk />
          <MonitorBody />
          <Screen />
          <Keyboard />
          <Mouse />
          <Lamp onToggle={toggleTheme} />
          <Mug />
          <Notebook onOpen={() => leaveTo('about')} />
          <Notes onContact={() => leaveTo('contact')} />
          <Headphones onToggle={() => setSound(!store.get().sound)} />
          <Books />
          {!mobile && <PencilCup />}
          {!mobile && <Polaroid onOpen={() => leaveTo('about')} />}
          <Plant position={[-0.5, DESK_Y, -0.29]} small />
          {!mobile && <Plant position={[1.0, 0, -0.66]} scale={2.6} />}
        </group>
        <ContactShadows position={[0, 0.002, 0]} opacity={0.32} scale={4} blur={2.8} far={1} frames={1} color="#3B3478" />
        {/* soft contact shadows on the desk top ground every object (and stand in for the shadow map on phones) */}
        <ContactShadows position={[0, DESK_Y + 0.0015, 0]} opacity={mobile ? 0.45 : 0.28} scale={[1.56, 0.74]} blur={1.6} far={0.3} resolution={512} frames={1} color="#2A2550" />
        <Ready />
      </Suspense>
      <CameraRig mobile={mobile} />
    </Canvas>
  );
}
