import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, invalidate, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import type { MotionValue } from 'framer-motion';
import * as THREE from 'three';
import { aboutPage, type ShelfId } from '../../content';
import { cutSize, layouts, type Box, type Layout, type LayoutName, type Shelf, type V3 } from './layout';

/* The About room — a react-three-fiber scene rendered on demand (no idle frames).
 * Furniture and books are simple geometry under one warm key light; the personal objects
 * are paper cut-outs of the hero illustrations, standing on the shelves and casting shadows.
 * Every object is a button: hover lifts it, click focuses the camera on it and opens its story. */

const C = {
  wall: '#3A2A20', floor: '#271A12', base: '#2F2018',
  mustard: '#D8A325', mustardBack: '#B98A1C',
  frame: '#3B261A', cork: '#B98B5C', corkFrame: '#7E5434',
};
const BOOKS = ['#2F4A3A', '#7A2E2A', '#C98B2B', '#23324F', '#E6D9BF', '#B5654A', '#3E3A5C', '#8C9A6B', '#D4C29B', '#5B2B3A', '#1F2B26', '#A8473A'];

type Props = {
  layout: LayoutName;
  started: boolean;
  selected: ShelfId | null;
  seen: ShelfId[];
  hints: boolean;
  lampOn: boolean;
  flightKey: number;
  reduced: boolean;
  sheet: 'side' | 'bottom';
  scroll: MotionValue<number>;
  onSelect: (id: ShelfId) => void;
  onMiss: () => void;
};

/* ------------------------------------------------------------------ helpers */
function rng(seed: number) { let a = seed * 9301 + 49297; return () => { a = (a * 9301 + 49297) % 233280; return a / 233280; }; }
const ease = (t: number) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const label = (id: ShelfId) => aboutPage.shelf.find(s => s.id === id)?.label ?? id;

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

/** world-space focus point + size of an object in this layout */
export function focusOf(L: Layout, id: ShelfId): { at: V3; size: number } {
  if (L.focus[id]) return L.focus[id]!;
  if (id === 'plane') return { at: [L.plane.at[0], L.plane.at[1] + L.plane.h / 2, L.plane.at[2]], size: 0.5 };
  const c = L.cuts[id]!; const [pw, ph] = cutSize[id];
  return { at: [c.at[0], c.at[1] + c.h / 2, c.at[2]], size: Math.max(c.h, (c.h * pw) / ph) * 1.05 };
}

/* ------------------------------------------------------------------ interaction wrapper */
type Pick = { id: ShelfId; selected: ShelfId | null; started: boolean; order: number; reduced: boolean; onSelect: (id: ShelfId) => void; hover: React.MutableRefObject<ShelfId | null>; setHover: (id: ShelfId | null) => void };

/** Lifts the object on hover/selection and drops it in on entrance. Everything else is the child. */
function Interactive({ pick, children, lift = 0.07, labelAt, hint }: { pick: Pick; children: React.ReactNode; lift?: number; labelAt: V3; hint: boolean }) {
  const g = useRef<THREE.Group>(null);
  const t0 = useRef<number | null>(null);
  const hovered = useRef(false);
  const { id, selected, started, order, reduced, onSelect } = pick;
  useEffect(() => { invalidate(); }, [selected, started, hint]);

  useFrame(({ clock }) => {
    const o = g.current; if (!o) return;
    if (!started) { o.visible = false; return; }
    o.visible = true;
    if (t0.current === null) t0.current = clock.elapsedTime;
    const t = (clock.elapsedTime - t0.current - 0.15 - order * 0.07) / 0.75;
    const e = reduced ? (t > 0 ? 1 : 0) : ease(t);
    const active = selected === id || hovered.current;
    const targetZ = active ? lift : 0;
    o.position.z = THREE.MathUtils.damp(o.position.z, targetZ, 10, 1 / 60);
    o.position.y = (1 - e) * 0.32;
    const s = (0.92 + 0.08 * e) * (selected === id ? 1.04 : 1);
    o.scale.setScalar(THREE.MathUtils.damp(o.scale.x, s, 10, 1 / 60));
    if (o.userData.e !== e) {   // fade only while the entrance runs
      o.userData.e = e;
      o.traverse(m => { const mat = (m as THREE.Mesh).material as THREE.Material | undefined; if (mat && 'opacity' in mat) { mat.transparent = e < 1; mat.opacity = e; mat.depthWrite = e > 0.98 || !mat.transparent; } });
    }
    if (t < 1 || Math.abs(o.position.z - targetZ) > 0.001 || Math.abs(o.scale.x - s) > 0.001) invalidate();
  });

  return (
    <group ref={g}
      onClick={(e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(id); }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); hovered.current = true; pick.setHover(id); document.body.style.cursor = 'pointer'; invalidate(); }}
      onPointerOut={() => { hovered.current = false; pick.setHover(null); document.body.style.cursor = ''; invalidate(); }}>
      {children}
      {hint && (
        <Html position={labelAt} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
          <span className="shelf-hint" aria-hidden="true" />
        </Html>
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ furniture */
function Boards({ list, color }: { list: Box[]; color: string }) {
  return (
    <>
      {list.map((b, i) => (
        <mesh key={i} position={[b[0], b[1], b[2]]} castShadow receiveShadow>
          <boxGeometry args={[b[3], b[4], b[5]]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
      ))}
    </>
  );
}

function Arch({ a }: { a: Layout['arch'] }) {
  const [frame, back] = useMemo(() => {
    const r = a.w / 2, ri = r - a.t, hs = a.h - r;
    const outer = new THREE.Shape();
    outer.moveTo(-r, 0); outer.lineTo(r, 0); outer.lineTo(r, hs); outer.absarc(0, hs, r, 0, Math.PI, false); outer.lineTo(-r, 0);
    const hole = new THREE.Path();
    hole.moveTo(-ri, a.t); hole.lineTo(-ri, hs); hole.absarc(0, hs, ri, Math.PI, 0, true); hole.lineTo(ri, a.t); hole.lineTo(-ri, a.t);
    outer.holes.push(hole);
    const inner = new THREE.Shape();
    inner.moveTo(-ri, a.t); inner.lineTo(ri, a.t); inner.lineTo(ri, hs); inner.absarc(0, hs, ri, 0, Math.PI, false); inner.lineTo(-ri, a.t);
    return [new THREE.ExtrudeGeometry(outer, { depth: a.d, bevelEnabled: false, curveSegments: 40 }), new THREE.ShapeGeometry(inner, 40)];
  }, [a]);
  return (
    <group position={[a.x, a.y, 0]}>
      <mesh geometry={frame} castShadow receiveShadow><meshStandardMaterial color={C.mustard} roughness={0.72} /></mesh>
      <mesh geometry={back} position={[0, 0, 0.012]} receiveShadow><meshStandardMaterial color={C.mustardBack} roughness={0.85} /></mesh>
    </group>
  );
}

/** All books in one instanced mesh: one draw call, deterministic per seed. */
function Books({ shelves }: { shelves: Shelf[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const specs = useMemo(() => {
    const out: { p: V3; s: V3; rz: number; c: string }[] = [];
    for (const sh of shelves) {
      const r = rng(sh.seed); let x = sh.x0 + 0.02;
      const stackAt = sh.mode === 'mixed' ? sh.x0 + (sh.x1 - sh.x0) * (0.45 + r() * 0.2) : Infinity;
      while (x < sh.x1 - 0.04) {
        if (x > stackAt) {
          // a horizontal stack, then stop
          let y = sh.y; const n = 3 + Math.floor(r() * 3); const w = Math.min(sh.x1 - x - 0.02, 0.26 + r() * 0.06);
          for (let i = 0; i < n; i++) { const th = 0.035 + r() * 0.02; out.push({ p: [x + w / 2 + (r() - 0.5) * 0.02, y + th / 2, sh.z], s: [w - r() * 0.04, th, sh.d * (0.6 + r() * 0.2)], rz: 0, c: BOOKS[Math.floor(r() * BOOKS.length)] }); y += th; }
          break;
        }
        const w = 0.028 + r() * 0.03, h = sh.h * (0.62 + r() * 0.32), d = sh.d * (0.62 + r() * 0.22);
        const lean = r() < 0.08 && x > sh.x0 + 0.2;
        out.push({ p: [x + w / 2 + (lean ? 0.04 : 0), sh.y + h / 2 - (lean ? 0.02 : 0), sh.z], s: [w, h, d], rz: lean ? -0.28 : 0, c: BOOKS[Math.floor(r() * BOOKS.length)] });
        x += w + (lean ? 0.12 : 0.002);
        if (r() < 0.06) x += 0.05; // a breath
      }
    }
    return out;
  }, [shelves]);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return; const o = new THREE.Object3D(); const col = new THREE.Color();
    specs.forEach((b, i) => { o.position.set(...b.p); o.rotation.set(0, 0, b.rz); o.scale.set(...b.s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(b.c)); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [specs]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, specs.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}

/** Pothos in a terracotta pot: leaves along a few trailing strands (one instanced mesh). */
function Plant({ at }: { at: V3 }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const leaves = useMemo(() => {
    const r = rng(42); const out: { p: V3; rz: number; ry: number; s: number; c: string }[] = [];
    const greens = ['#4E7A3A', '#5E8C45', '#3F6630', '#6E9A50', '#46713A'];
    const strands = [[-0.08, 0.62], [-0.03, 0.45], [0.02, 0.72], [0.07, 0.38], [-0.11, 0.3], [0.1, 0.55]];
    for (const [dx, len] of strands) {
      for (let t = 0; t < len; t += 0.032) {
        const sway = Math.sin(t * 7 + dx * 30) * 0.035;
        out.push({ p: [at[0] + dx * 1.3 + sway + (r() - 0.5) * 0.02, at[1] + 0.12 - t, at[2] + 0.06 + r() * 0.05], rz: (r() - 0.5) * 2.4, ry: (r() - 0.5) * 0.8, s: 0.75 + r() * 0.5 - t * 0.4, c: greens[Math.floor(r() * greens.length)] });
      }
    }
    for (let i = 0; i < 16; i++) out.push({ p: [at[0] + (r() - 0.5) * 0.2, at[1] + 0.15 + r() * 0.08, at[2] + (r() - 0.5) * 0.12], rz: (r() - 0.5) * 3, ry: r(), s: 0.9 + r() * 0.4, c: greens[Math.floor(r() * greens.length)] });
    return out;
  }, [at]);
  useLayoutEffect(() => {
    const m = ref.current; if (!m) return; const o = new THREE.Object3D(); const col = new THREE.Color();
    leaves.forEach((l, i) => { o.position.set(...l.p); o.rotation.set(0, l.ry, l.rz); o.scale.set(l.s * 0.034, l.s * 0.024, 1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, col.set(l.c)); });
    m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [leaves]);
  return (
    <group>
      <mesh position={[at[0], at[1] + 0.07, at[2]]} castShadow receiveShadow>
        <cylinderGeometry args={[0.085, 0.065, 0.14, 24]} />
        <meshStandardMaterial color="#9A5636" roughness={0.9} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, leaves.length]} castShadow>
        <circleGeometry args={[1, 10]} />
        <meshStandardMaterial side={THREE.DoubleSide} roughness={0.6} />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------------------------------------------ objects */
function Cutout({ id, url, at, h, lit = 0 }: { id: string; url: string; at: V3; h: number; lit?: number }) {
  const tex = useTexture(url);
  useLayoutEffect(() => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true; }, [tex]);
  const [pw, ph] = cutSize[id]; const w = (h * pw) / ph;
  return (
    <mesh position={[at[0], at[1] + h / 2, at[2]]} castShadow>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={tex} alphaTest={0.45} roughness={0.85} emissive={lit ? '#ffffff' : '#000000'} emissiveMap={lit ? tex : null} emissiveIntensity={lit * 0.16} />
    </mesh>
  );
}

function Frames({ frames }: { frames: Layout['frames'] }) {
  const mats = useMemo(() => aboutPage.shelf.find(s => s.id === 'photos')!.slots!.map(slot => canvasTexture(256, 320, g => {
    g.fillStyle = '#EFE6D6'; g.fillRect(0, 0, 256, 320);
    g.strokeStyle = 'rgba(70,50,35,.45)'; g.setLineDash([8, 6]); g.lineWidth = 3; g.strokeRect(34, 34, 188, 252);
    g.fillStyle = 'rgba(70,50,35,.7)'; g.font = '500 20px "Geist Mono", monospace'; g.textAlign = 'center';
    slot.replace(/[[\]]/g, '').split(' ').forEach((w, i) => g.fillText(w, 128, 150 + i * 26));
    g.font = '500 15px "Geist Mono", monospace'; g.fillText('photo to supply', 128, 252);
  })), []);
  return (
    <>
      {frames.map((f, i) => (
        <group key={i} position={[f.at[0], f.at[1] + f.h / 2, f.at[2]]} rotation={[-0.06, 0, 0]}>
          <mesh castShadow receiveShadow><boxGeometry args={[f.w, f.h, 0.025]} /><meshStandardMaterial color={C.frame} roughness={0.6} /></mesh>
          <mesh position={[0, 0, 0.0135]}><planeGeometry args={[f.w - 0.04, f.h - 0.04]} /><meshStandardMaterial map={mats[i % mats.length]} roughness={0.9} /></mesh>
        </group>
      ))}
    </>
  );
}

function Corkboard({ c }: { c: Layout['cork'] }) {
  const cork = useMemo(() => canvasTexture(512, 384, g => {
    g.fillStyle = C.cork; g.fillRect(0, 0, 512, 384); const r = rng(9);
    for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,55,25,.28)' : 'rgba(235,200,150,.25)'; g.fillRect(r() * 512, r() * 384, 1 + r() * 2.5, 1 + r() * 2.5); }
  }), []);
  const story = aboutPage.shelf.find(s => s.id === 'corkboard')!;
  const lines = story.body[0].split('. ').map(s => s.replace(/\.$/, '') + '.');
  const notes = useMemo(() => {
    const tones = ['#F5E3A0', '#E4E1F7', '#FCE1CF', '#DCEBD3'];
    const texts = [...lines.slice(0, 3), '“' + (story.quote ?? '').split(' ').slice(0, 5).join(' ') + '…”'];
    return texts.map((t, i) => canvasTexture(256, 256, g => {
      g.fillStyle = tones[i % tones.length]; g.fillRect(0, 0, 256, 256);
      g.fillStyle = '#3A2E25'; g.font = '600 44px "Caveat", cursive'; g.textAlign = 'center';
      const words = t.split(' '); let line = ''; const out: string[] = [];
      for (const w of words) { if ((line + ' ' + w).trim().length > 11) { out.push(line.trim()); line = w; } else line += ' ' + w; }
      out.push(line.trim());
      out.forEach((l, k) => g.fillText(l, 128, 128 - (out.length - 1) * 22 + k * 44));
    }));
  }, []);
  const spots: [number, number, number][] = [[-0.28, 0.12, -0.06], [0.04, 0.16, 0.05], [0.3, 0.06, -0.04], [-0.08, -0.16, 0.07]];
  const pins = ['#B5402F', '#3E5BA8', '#D9A325', '#2F6B4A'];
  return (
    <group position={c.at}>
      <mesh castShadow receiveShadow position={[0, 0, 0.012]}><boxGeometry args={[c.w + 0.05, c.h + 0.05, 0.024]} /><meshStandardMaterial color={C.corkFrame} roughness={0.7} /></mesh>
      <mesh position={[0, 0, 0.0245]} receiveShadow><planeGeometry args={[c.w - 0.02, c.h - 0.02]} /><meshStandardMaterial map={cork} roughness={1} /></mesh>
      {notes.map((t, i) => {
        const [x, y, rz] = spots[i]; const s = c.w * 0.27;
        return (
          <group key={i} position={[x * c.w / 0.95, y * c.h / 0.7, 0.03]} rotation={[0, 0, rz]}>
            <mesh castShadow receiveShadow><planeGeometry args={[s, s]} /><meshStandardMaterial map={t} roughness={0.95} /></mesh>
            <mesh position={[0, s * 0.4, 0.012]} castShadow><sphereGeometry args={[0.012, 12, 12]} /><meshStandardMaterial color={pins[i]} roughness={0.35} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

/** The plane hangs on a thread; a click sends it once around the room and home again. */
function Plane({ L, flightKey, reduced }: { L: Layout; flightKey: number; reduced: boolean }) {
  const g = useRef<THREE.Group>(null); const tex = useTexture('/assets/about/plane.webp');
  useLayoutEffect(() => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; }, [tex]);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(L.plane.loop.map(p => new THREE.Vector3(...p)), false, 'centripetal', 0.5), [L]);
  const start = useRef<number | null>(null); const flying = useRef(false);
  useEffect(() => { if (flightKey > 0 && !reduced) { flying.current = true; start.current = null; invalidate(); } }, [flightKey, reduced]);
  const [pw, ph] = cutSize.plane; const h = L.plane.h, w = (h * pw) / ph;
  const thread = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const o = g.current; if (!o) return;
    if (!flying.current) { o.position.set(L.plane.at[0], L.plane.at[1] + h / 2, L.plane.at[2]); o.rotation.z = 0; o.scale.x = 1; if (thread.current) thread.current.visible = true; return; }
    if (start.current === null) start.current = clock.elapsedTime;
    const u = Math.min((clock.elapsedTime - start.current) / 3.2, 1);
    const k = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;  // ease in-out: lift off, cruise, settle
    const p = curve.getPointAt(k), tan = curve.getTangentAt(Math.min(k + 0.001, 1));
    o.position.set(p.x, p.y + h / 2, p.z);
    o.scale.x = THREE.MathUtils.damp(o.scale.x, tan.x < 0 ? -1 : 1, 8, 1 / 60);
    o.rotation.z = THREE.MathUtils.damp(o.rotation.z, Math.atan2(tan.y, Math.abs(tan.x) + 0.001) * 0.6 * Math.sign(o.scale.x), 6, 1 / 60);
    if (thread.current) thread.current.visible = false;
    if (u >= 1) flying.current = false;
    invalidate();
  });
  return (
    <>
      <mesh ref={thread} position={[L.plane.at[0], L.plane.at[1] + h + 1.2, L.plane.at[2]]}>
        <cylinderGeometry args={[0.002, 0.002, 2.4, 4]} /><meshBasicMaterial color="#C9B68F" />
      </mesh>
      <group ref={g}>
        <mesh castShadow><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} alphaTest={0.45} roughness={0.8} side={THREE.DoubleSide} /></mesh>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ lights + camera */
function Lights({ L, lampOn, mobile, reduced }: { L: Layout; lampOn: boolean; mobile: boolean; reduced: boolean }) {
  const key = useRef<THREE.SpotLight>(null); const lamp = useRef<THREE.PointLight>(null); const amb = useRef<THREE.AmbientLight>(null);
  const { scene } = useThree();
  useLayoutEffect(() => { if (key.current) { key.current.target.position.set(0.3, 1.1, 0); scene.add(key.current.target); } }, [scene]);
  useEffect(() => { invalidate(); }, [lampOn]);
  useFrame((_, dt) => {
    const k = key.current, l = lamp.current, a = amb.current; if (!k || !l || !a) return;
    const tk = lampOn ? 80 : 120, tl = lampOn ? 0.9 : 0, ta = lampOn ? 0.42 : 0.55;
    const lam = reduced ? 1000 : 5;
    k.intensity = THREE.MathUtils.damp(k.intensity, tk, lam, dt); l.intensity = THREE.MathUtils.damp(l.intensity, tl, lam, dt); a.intensity = THREE.MathUtils.damp(a.intensity, ta, lam, dt);
    if (Math.abs(k.intensity - tk) > 0.05 || Math.abs(l.intensity - tl) > 0.005) invalidate();
  });
  const [lx, ly, lz] = L.lampLight;
  return (
    <>
      <ambientLight ref={amb} color="#FFE3C4" intensity={0.55} />
      <hemisphereLight args={['#FFE9CF', '#2A1A10', 0.35]} />
      <spotLight ref={key} position={mobile ? [-2.6, 6.2, 5] : [-3.4, 5.4, 4.4]} angle={0.62} penumbra={0.85} intensity={120} decay={2} color="#FFD9A6"
        castShadow shadow-mapSize-width={mobile ? 1024 : 2048} shadow-mapSize-height={mobile ? 1024 : 2048} shadow-bias={-0.0004} shadow-normalBias={0.02} />
      <directionalLight position={[4, 2.5, 3]} intensity={0.35} color="#FFC9A0" />
      <pointLight ref={lamp} position={[lx, ly, lz]} intensity={0} distance={1.5} decay={2} color="#FFB75E" />
    </>
  );
}

function CameraRig({ L, selected, reduced, sheet, scroll }: { L: Layout; selected: ShelfId | null; reduced: boolean; sheet: 'side' | 'bottom'; scroll: MotionValue<number> }) {
  const { camera, size } = useThree();
  const pos = useRef(new THREE.Vector3()); const look = useRef(new THREE.Vector3()); const ready = useRef(false);
  useEffect(() => { invalidate(); }, [selected, size.width, size.height]);
  useEffect(() => scroll.on('change', () => invalidate()), [scroll]);
  useFrame((_, dt) => {
    const cam = camera as THREE.PerspectiveCamera; const aspect = size.width / size.height;
    if (cam.fov !== L.camera.fov) { cam.fov = L.camera.fov; cam.updateProjectionMatrix(); }
    const tanH = Math.tan(THREE.MathUtils.degToRad(L.camera.fov / 2));
    const s = (scroll.get() - 0.5);  // −0.5 … 0.5 while the room passes through the viewport
    let tp: THREE.Vector3, tl: THREE.Vector3;
    // the plane's story keeps the wide view, so its lap around the room stays in frame
    if (!selected || selected === 'plane') {
      const z = Math.max(L.camera.fitW / 2 / (tanH * aspect), L.camera.fitH / 2 / tanH);
      tl = new THREE.Vector3(L.camera.look[0], L.camera.look[1] - s * 0.22, 0);
      tp = new THREE.Vector3(tl.x + s * 0.18, tl.y + 0.12, z);
    } else {
      const f = focusOf(L, selected);
      const share = sheet === 'bottom' ? 0.26 : 0.36;              // how much of the view height the object fills
      const viewH = f.size / share, dist = Math.max(viewH / 2 / tanH, 1.3);
      tl = new THREE.Vector3(...f.at);
      if (sheet === 'side') tl.x += viewH * aspect * 0.15;      // object sits left of the story panel
      else tl.y -= viewH * 0.24;                                 // object sits above the bottom sheet
      tp = new THREE.Vector3(tl.x, tl.y + 0.06, f.at[2] + dist);
    }
    if (!ready.current || reduced) { pos.current.copy(tp); look.current.copy(tl); ready.current = true; }
    else { const lam = 3.6; pos.current.set(THREE.MathUtils.damp(pos.current.x, tp.x, lam, dt), THREE.MathUtils.damp(pos.current.y, tp.y, lam, dt), THREE.MathUtils.damp(pos.current.z, tp.z, lam, dt));
      look.current.set(THREE.MathUtils.damp(look.current.x, tl.x, lam, dt), THREE.MathUtils.damp(look.current.y, tl.y, lam, dt), THREE.MathUtils.damp(look.current.z, tl.z, lam, dt)); }
    cam.position.copy(pos.current); cam.lookAt(look.current);
    if (pos.current.distanceTo(tp) > 0.0008 || look.current.distanceTo(tl) > 0.0008) invalidate();
  });
  return null;
}

/* ------------------------------------------------------------------ room */
function Room(p: Props) {
  const L = layouts[p.layout];
  const mobile = p.layout === 'phone';
  const hoverRef = useRef<ShelfId | null>(null);
  const hoverLabel = useRef<HTMLSpanElement>(null);
  const setHover = (id: ShelfId | null) => { hoverRef.current = id; if (hoverLabel.current) { hoverLabel.current.textContent = id ? label(id) : ''; hoverLabel.current.dataset.on = id ? '1' : '0'; } };
  const order = (id: ShelfId) => L.items.indexOf(id);
  const pick = (id: ShelfId): Pick => ({ id, selected: p.selected, started: p.started, order: order(id), reduced: p.reduced, onSelect: p.onSelect, hover: hoverRef, setHover });
  const hint = (id: ShelfId) => p.hints && !p.selected && !p.seen.includes(id);
  const top = (id: ShelfId): V3 => { const f = focusOf(L, id); if (id === 'books') return [L.books[0].x0 + 0.25, 0.42, 0.46]; return [f.at[0], f.at[1] + f.size * 0.5 + 0.06, f.at[2] + 0.05]; };
  const cut = (id: ShelfId, url = `/assets/about/${id}.webp`, lit = 0) => {
    const c = L.cuts[id]; if (!c || !L.items.includes(id)) return null;
    return <Interactive key={id} pick={pick(id)} labelAt={top(id)} hint={hint(id)}><Cutout id={id} url={url} at={c.at} h={c.h} lit={lit} /></Interactive>;
  };

  return (
    <>
      <color attach="background" args={[C.wall]} />
      <Lights L={L} lampOn={p.lampOn} mobile={mobile} reduced={p.reduced} />
      <CameraRig L={L} selected={p.selected} reduced={p.reduced} sheet={p.sheet} scroll={p.scroll} />

      {/* wall, skirting, floor */}
      <mesh position={[0, 3, 0]} receiveShadow><planeGeometry args={[30, 10]} /><meshStandardMaterial color={C.wall} roughness={0.95} /></mesh>
      <mesh position={[0, 0.05, 0.01]} receiveShadow><boxGeometry args={[30, 0.1, 0.02]} /><meshStandardMaterial color={C.base} roughness={0.8} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 5]} receiveShadow><planeGeometry args={[30, 10]} /><meshStandardMaterial color={C.floor} roughness={0.9} /></mesh>

      <Boards list={L.boards} color={C.mustard} />
      <Boards list={L.backs} color={C.mustardBack} />
      <Arch a={L.arch} />
      <Plant at={L.plant} />

      <Interactive pick={pick('books')} labelAt={top('books')} hint={hint('books')} lift={0.03}><Books shelves={L.books} /></Interactive>
      <Interactive pick={pick('photos')} labelAt={top('photos')} hint={hint('photos')} lift={0.05}><Frames frames={L.frames} /></Interactive>
      <Interactive pick={pick('corkboard')} labelAt={top('corkboard')} hint={hint('corkboard')} lift={0.04}><Corkboard c={L.cork} /></Interactive>
      <Interactive pick={pick('plane')} labelAt={top('plane')} hint={hint('plane')} lift={0}><Plane L={L} flightKey={p.flightKey} reduced={p.reduced} /></Interactive>
      {cut('rio')}
      {cut('tea')}
      {cut('tools')}
      {cut('sign')}
      {cut('lighter')}
      {cut('passport')}
      {cut('lamp', p.lampOn ? '/assets/about/lamp-on.webp' : '/assets/about/lamp.webp', p.lampOn ? 1 : 0)}

      <Html fullscreen zIndexRange={[4, 0]} style={{ pointerEvents: 'none' }}>
        <span ref={hoverLabel} className="shelf-hover mono" data-on="0" aria-hidden="true" />
      </Html>
    </>
  );
}

export default function ShelfScene(p: Props) {
  const mobile = p.layout === 'phone';
  // textures used by the lamp's lit state are fetched up front so the switch is instant
  useEffect(() => { useTexture.preload('/assets/about/lamp-on.webp'); }, []);
  return (
    <Canvas className="shelf-canvas" frameloop="demand" shadows dpr={mobile ? [1, 1.5] : [1, 1.75]} flat
      camera={{ fov: layouts[p.layout].camera.fov, near: 0.1, far: 60, position: [0, 1.5, 7] }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      onPointerMissed={() => p.onMiss()}
      aria-hidden="true">
      <Suspense fallback={null}><Room {...p} /></Suspense>
    </Canvas>
  );
}
