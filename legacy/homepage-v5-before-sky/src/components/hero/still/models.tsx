import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  DoubleSide, ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial,
  Object3D, PMREMGenerator, Shape, Vector2, Vector3, BoxGeometry, CylinderGeometry, type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { stillState, STILL_IDS, type StillId } from './state';
import * as T from './textures';

/* The five belongings (decisions 0056, 0058, 0060). Each object is two parts:
 *   <XModel/>  the asset: geometry and PBR materials only, authored here in code. scripts/export-models.mjs exports
 *              each one to public/models/<id>.glb (glTF 2.0, binary); the About scene loads those GLBs at runtime.
 *              Animated parts are named nodes ("tilt", "hinge", "ice0"…); renderer hints glTF can't carry
 *              (draw order, depth writes, tone mapping, env intensity, bump maps, polygon offset) ride along as
 *              glTF extras (userData) and are re-applied on load by rehydrate().
 *   <X/>       the behaviour: hover lift, turn toward the pointer, the contact shadow, and the object's own gesture,
 *              driven by springs (useRig) and applied to the named nodes of whichever model it's given.
 * Each model sits on a table at y = 0, in units of ~10 cm.
 *
 * Glass is "fake" on purpose: a transmission material refracts only what's in the WebGL buffer, and the page
 * behind the transparent canvas is DOM — so the glasses are thin, clear, reflective shells over coloured liquid,
 * which lets the real page show through them. */

/** the key light: a low sun at the upper left */
export const LIGHT: [number, number, number] = [-3.2, 6.5, 2.4];

/* Shadow maps redraw only while an object's own pose changes; shadowFrames[id] counts the renders left. */
export const shadowFrames = Object.fromEntries(STILL_IDS.map(i => [i, 4])) as Record<StillId, number>;

export function useRoomEnv() {
  const gl = useThree(s => s.gl);
  return useMemo(() => { const pm = new PMREMGenerator(gl); const t = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); return t; }, [gl]);
}

function roundedRect(w: number, h: number, r: number) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
/** a rounded slab lying flat: w (x) × d (z), thickness t (y), centred, bottom at y = 0 */
function slab(w: number, d: number, t: number, r: number, bevel = 0.012) {
  const g = new ExtrudeGeometry(roundedRect(w - bevel * 2, d - bevel * 2, Math.max(0.001, r - bevel)), { depth: t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 14 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return g;
}

const glassMat = () => new MeshPhysicalMaterial({
  color: '#FFFFFF', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.16, clearcoat: 1, clearcoatRoughness: 0.03,
  envMapIntensity: 2.4, ior: 1.5, specularIntensity: 1, side: DoubleSide, depthWrite: false,
});

/** springs for one object: h = hover (0..1), a = idle gesture (0..1), p = tap pulse; nx/ny = pointer within the slot */
export type Rig = { h: number; hv: number; a: number; av: number; nx: number; ny: number; t: number; live: boolean };
export function useRig(id: StillId) {
  const invalidate = useThree(s => s.invalidate);
  const r = useRef<Rig>({ h: 0, hv: 0, a: 0, av: 0, nx: 0, ny: 0, t: 0, live: false });
  useFrame((_, delta) => {
    const s = stillState[id], o = r.current, dt = Math.min(delta, 1 / 30), now = performance.now();
    o.t += dt;
    const ht = s.hover || s.held || now - s.pokeAt < 1600 ? 1 : 0;
    const at = now - s.idleAt < 1300 ? 1 : 0;
    const K = 90, C = 2 * Math.sqrt(K) * 0.62;                // a soft spring with a whisper of overshoot
    o.hv += ((ht - o.h) * K - o.hv * C) * dt; o.h += o.hv * dt;
    o.av += ((at - o.a) * 60 - o.av * 2 * Math.sqrt(60) * 0.5) * dt; o.a += o.av * dt;
    o.nx += ((s.hover ? s.nx : 0) - o.nx) * Math.min(1, dt * 7); o.ny += ((s.hover ? s.ny : 0) - o.ny) * Math.min(1, dt * 7);
    o.live = Math.abs(ht - o.h) > 0.002 || Math.abs(o.hv) > 0.002 || Math.abs(at - o.a) > 0.002 || Math.abs(o.av) > 0.002 || Math.abs(o.nx) > 0.004 || Math.abs(o.ny) > 0.004 || ht > 0 || at > 0;
    if (o.live) { invalidate(); shadowFrames[id] = 2; }
  });
  return r;
}

/** lifts and turns the object toward the pointer; the contact shadow spreads and fades with height */
export function Lift({ rig, lift = 0.22, turn = 0.22, children, blobSize = [1, 1], blobOpacity = 0.55 }: { rig: MutableRefObject<Rig>; lift?: number; turn?: number; children: ReactNode; blobSize?: [number, number]; blobOpacity?: number }) {
  const g = useRef<Group>(null), b = useRef<Mesh>(null);
  const tex = useMemo(() => T.blob(), []);
  useFrame(() => {
    const { h, a, nx, ny } = rig.current;
    if (g.current) {
      g.current.position.y = h * lift + a * lift * 0.18;
      g.current.rotation.y = nx * turn * h;
      g.current.rotation.x = ny * turn * 0.45 * h;
      g.current.rotation.z = -nx * turn * 0.3 * h;
    }
    if (b.current) {
      const e = h * lift + a * lift * 0.18;
      b.current.scale.set(blobSize[0] * (1 + e * 0.9), blobSize[1] * (1 + e * 0.9), 1);
      (b.current.material as MeshStandardMaterial).opacity = blobOpacity * (1 - Math.min(0.6, e * 2.2));
      b.current.position.set(e * 0.35, 0.002, e * 0.2);   // the shadow slides away from the light as it rises
    }
  });
  return (
    <>
      <mesh ref={b} rotation-x={-Math.PI / 2} renderOrder={-1}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#2A2216" alphaMap={tex} transparent depthWrite={false} opacity={blobOpacity} />
      </mesh>
      <group ref={g}>{children}</group>
    </>
  );
}

/* ---------------- shared runtime helpers ---------------- */
/** finds named nodes inside a model once they exist (a GLB may arrive after the first frame) */
function useNodes(root: RefObject<Object3D>, names: string[]) {
  const nodes = useRef<Record<string, Object3D | undefined>>({});
  useFrame(() => {
    if (!root.current) return;
    const r = root.current;
    const inside = (o: Object3D) => { for (let p: Object3D | null = o; p; p = p.parent) if (p === r) return true; return false; };
    // (re)find: the code-built stand-in is swapped for the GLB once it loads, so a cached node can go stale
    for (const n of names) { const c = nodes.current[n]; if (!c || !inside(c)) nodes.current[n] = r.getObjectByName(n) ?? undefined; }
  });
  return nodes;
}
type Hint = { renderOrder?: number; cast?: boolean; receive?: boolean };
type MatHint = { depthWrite?: boolean; toneMapped?: boolean; env?: number; offset?: boolean; bump?: { seed: number; base: number; spread: number; blobs: number; scale: number } };
/** re-applies the renderer hints a GLB carries in its extras (see the header) */
export function rehydrate(root: Object3D) {
  root.traverse(o => {
    const h = o.userData as Hint;
    if (h.renderOrder !== undefined) o.renderOrder = h.renderOrder;
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.castShadow = !!h.cast; m.receiveShadow = !!h.receive;
    (Array.isArray(m.material) ? m.material : [m.material]).forEach(mat => {
      const x = mat.userData as MatHint & Record<string, unknown>;
      if (x.depthWrite === false) mat.depthWrite = false;
      if (x.toneMapped === false) mat.toneMapped = false;
      if (x.offset) { mat.polygonOffset = true; mat.polygonOffsetFactor = -2; }
      const sm = mat as MeshStandardMaterial;
      if (typeof x.env === 'number') sm.envMapIntensity = x.env;
      if (x.bump) { sm.bumpMap = T.grain(x.bump.seed, x.bump); sm.bumpScale = x.bump.scale; }
      mat.needsUpdate = true;
    });
  });
  return root;
}
const ud = (h: Hint) => h;              // object hints
const mu = (h: MatHint) => h;           // material hints

/* ---------------- 1 · the phone, in a printed case ---------------- */
const PH = { W: 0.76, D: 1.56, TH: 0.1 };
export function PhoneModel() {
  const { W, D, TH } = PH;
  const [print, setPrint] = useState<Texture | null>(null);
  useEffect(() => { let on = true; T.casePrint().then(t => { if (on) setPrint(t); }); return () => { on = false; }; }, []);
  const inv = useThree(s => s.invalidate);
  useEffect(() => { inv(); }, [print, inv]);
  const geo = useMemo(() => ({ body: slab(W, D, TH, 0.12, 0.03), bump: slab(0.34, 0.36, 0.035, 0.09, 0.012) }), [W, D, TH]);
  const soft = useMemo(() => T.grain(21, { base: 150, spread: 26 }), []);
  const caseMat = useMemo(() => { const m = new MeshPhysicalMaterial({ name: 'case', color: '#2F5D45', roughness: 0.62, roughnessMap: soft, clearcoat: 0.18, clearcoatRoughness: 0.5, sheen: 0.3, sheenColor: '#7FA58C', envMapIntensity: 0.9 }); m.userData = mu({ env: 0.9 }); return m; }, [soft]);
  return (
    <group name="tilt" position={[0, 0, D / 2]}>
      <group position={[0, 0, -D / 2]}>
        <mesh name="case" geometry={geo.body} material={caseMat} castShadow userData={ud({ cast: true })} />
        {print && (
          <mesh name="print" position={[0, TH + 0.0015, 0.04]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[W * 0.9, D * 0.9]} />
            <meshStandardMaterial name="print" map={print} transparent roughness={0.5} polygonOffset polygonOffsetFactor={-2} userData={mu({ offset: true })} />
          </mesh>
        )}
        {/* camera module */}
        <group position={[-W / 2 + 0.24, TH, -D / 2 + 0.25]}>
          <mesh geometry={geo.bump} castShadow userData={ud({ cast: true })}><meshPhysicalMaterial name="bump" color="#244A37" roughness={0.45} clearcoat={0.4} /></mesh>
          {[[-0.075, -0.08], [0.075, -0.08], [-0.075, 0.08]].map(([x, z], i) => (
            <group key={i} position={[x, 0.035, z]}>
              <mesh><cylinderGeometry args={[0.062, 0.066, 0.026, 32]} /><meshStandardMaterial name="ring" color="#B9BCC0" metalness={1} roughness={0.28} /></mesh>
              <mesh position-y={0.014}><cylinderGeometry args={[0.05, 0.05, 0.004, 32]} /><meshPhysicalMaterial name="lens" color="#0B0D12" roughness={0.04} clearcoat={1} metalness={0.3} envMapIntensity={2.2} userData={mu({ env: 2.2 })} /></mesh>
              <mesh position-y={0.0165}><cylinderGeometry args={[0.018, 0.018, 0.002, 20]} /><meshPhysicalMaterial name="iris" color="#1B2A4A" roughness={0.05} metalness={0.6} /></mesh>
            </group>
          ))}
          <mesh position={[0.075, 0.036, 0.08]}><cylinderGeometry args={[0.024, 0.024, 0.01, 20]} /><meshStandardMaterial name="flash" color="#F5EEDC" emissive="#F5EEDC" emissiveIntensity={0.08} roughness={0.3} /></mesh>
        </group>
        {/* the case's button covers */}
        <mesh position={[W / 2 + 0.006, TH * 0.5, -0.28]} castShadow userData={ud({ cast: true })}><boxGeometry args={[0.02, 0.04, 0.22]} /><meshPhysicalMaterial name="button" color="#2A5540" roughness={0.6} /></mesh>
        {[-0.42, -0.25].map(z => <mesh key={z} position={[-W / 2 - 0.006, TH * 0.5, z]} castShadow userData={ud({ cast: true })}><boxGeometry args={[0.02, 0.04, 0.12]} /><meshPhysicalMaterial name="button" color="#2A5540" roughness={0.6} /></mesh>)}
        {/* a sliver of the phone's metal frame showing at the open bottom edge */}
        <mesh position={[0, TH * 0.5, D / 2 - 0.004]}><boxGeometry args={[0.3, 0.035, 0.012]} /><meshStandardMaterial name="frame" color="#C9CCD1" metalness={1} roughness={0.25} /></mesh>
      </group>
    </group>
  );
}
export function Phone({ rig, model }: { rig: MutableRefObject<Rig>; model?: ReactNode }) {
  const root = useRef<Group>(null);
  const n = useNodes(root, ['tilt']);
  useFrame(() => {
    const { h, a, t } = rig.current, tilt = n.current.tilt;
    // hover: the case tips up toward you, so the print faces the camera; idle: a small settle
    if (tilt) { tilt.rotation.x = h * 0.42 + Math.sin(t * 2.2) * a * 0.03; tilt.rotation.z = a * 0.02; }
  });
  return (
    <group rotation-y={0.32} position={[0.05, 0, 0.08]}>
      <Lift rig={rig} lift={0.2} turn={0.26} blobSize={[1.05, 1.75]}>
        <group ref={root} name="model-phone">{model ?? <PhoneModel />}</group>
      </Lift>
    </group>
  );
}

/* ---------------- 2 · green tea in a clear glass, on a cork coaster ---------------- */
export function GreenTeaModel() {
  const glass = useMemo(() => new LatheGeometry([[0, 0.008], [0.29, 0.008], [0.31, 0.022], [0.34, 0.72], [0.336, 0.733], [0.327, 0.728], [0.3, 0.07], [0, 0.064]].map(([x, y]) => new Vector2(x, y)), 72), []);
  const tea = useMemo(() => new LatheGeometry([[0, 0.066], [0.3, 0.072], [0.322, 0.54], [0, 0.54]].map(([x, y]) => new Vector2(x, y)), 72), []);
  const gm = useMemo(() => { const m = glassMat(); m.name = 'glass'; m.userData = mu({ depthWrite: false, env: 2.4 }); return m; }, []);
  const corkBump = { seed: 33, base: 140, spread: 90, blobs: 60, scale: 0.6 };
  const cork = useMemo(() => T.grain(33, corkBump), []);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {/* cork coaster */}
      <mesh name="coaster" castShadow receiveShadow position-y={0.02} userData={ud({ cast: true, receive: true })}><cylinderGeometry args={[0.52, 0.52, 0.04, 64]} /><meshStandardMaterial name="cork" color="#B88A5C" roughness={0.95} roughnessMap={cork} bumpMap={cork} bumpScale={0.6} userData={mu({ bump: corkBump })} /></mesh>
      <group name="cup" position-y={0.04}>
        <mesh geometry={tea} renderOrder={1} userData={ud({ renderOrder: 1 })}><meshPhysicalMaterial name="tea" color="#A8BC5E" transparent opacity={0.5} roughness={0.12} clearcoat={0.6} envMapIntensity={1.1} depthWrite={false} userData={mu({ depthWrite: false, env: 1.1 })} /></mesh>
        {/* the tea's surface catches the light */}
        <mesh position-y={0.541} rotation-x={-Math.PI / 2} renderOrder={1} userData={ud({ renderOrder: 1 })}><circleGeometry args={[0.322, 64]} /><meshPhysicalMaterial name="teaTop" color="#C2CF7A" transparent opacity={0.5} roughness={0.02} clearcoat={1} envMapIntensity={2} depthWrite={false} userData={mu({ depthWrite: false, env: 2 })} /></mesh>
        {/* a few leaves settled at the bottom */}
        {[[0.08, 0.04, 0.4], [-0.1, 0.07, 1.6], [0.02, -0.11, 2.6], [-0.05, -0.02, 0.9]].map(([x, z, r], i) => (
          <mesh key={i} position={[x, 0.075, z]} rotation={[-Math.PI / 2, 0, r]} scale={[1, 0.45, 1]}><circleGeometry args={[0.035, 12]} /><meshStandardMaterial name="leaf" color="#5E6B2A" roughness={0.8} /></mesh>
        ))}
        <mesh name="glass" geometry={glass} material={gm} renderOrder={2} userData={ud({ renderOrder: 2 })} />
        <mesh position-y={0.734} rotation-x={Math.PI / 2} renderOrder={3} userData={ud({ renderOrder: 3 })}><torusGeometry args={[0.3315, 0.006, 10, 128]} /><meshPhysicalMaterial name="rim" color="#FFFFFF" transparent opacity={0.4} depthWrite={false} roughness={0.02} clearcoat={1} envMapIntensity={3} userData={mu({ depthWrite: false, env: 3 })} /></mesh>
      </group>
    </>
  );
}
export function GreenTea({ rig, model }: { rig: MutableRefObject<Rig>; model?: ReactNode }) {
  // steam is a runtime effect, not part of the asset
  const steam = useMemo(() => [T.steam(1), T.steam(2), T.steam(3)], []);
  const wisps = useRef<(Mesh | null)[]>([]);
  const camera = useThree(s => s.camera);
  useFrame(() => {
    const { h, a, t } = rig.current, v = Math.max(h, a * 0.6);
    wisps.current.forEach((m, i) => {
      if (!m) return;
      const ph = (t * 0.22 + i / 3) % 1;
      m.position.set(Math.sin(t * 0.9 + i * 2) * 0.05 + (i - 1) * 0.07, 0.74 + ph * 0.55, 0);
      m.quaternion.copy(camera.quaternion);
      (m.material as MeshStandardMaterial).opacity = v * 0.85 * Math.sin(ph * Math.PI);
      m.visible = v > 0.01;
    });
  });
  return (
    <group>
      <Lift rig={rig} lift={0.16} turn={0.16} blobSize={[1.25, 1.25]} blobOpacity={0.5}>
        <group name="model-green">{model ?? <GreenTeaModel />}</group>
        {steam.map((s, i) => (
          <mesh key={i} ref={m => { wisps.current[i] = m; }} visible={false} renderOrder={4}>
            <planeGeometry args={[0.26, 0.8]} />
            <meshBasicMaterial map={s} transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </Lift>
    </group>
  );
}

/* ---------------- 3 · the passport ---------------- */
const PP = { W: 0.88, D: 1.25, CT: 0.016, PT: 0.05 };
export function PassportModel() {
  const { W, D, CT, PT } = PP;
  const [foil, setFoil] = useState<Texture | null>(null);
  useEffect(() => { let on = true; T.passportFoil().then(t => { if (on) setFoil(t); }); return () => { on = false; }; }, []);
  const inv = useThree(s => s.invalidate);
  useEffect(() => { inv(); }, [foil, inv]);
  const geo = useMemo(() => ({ cover: slab(W, D, CT, 0.05, 0.005) }), [W, D, CT]);
  const leatherBump = { seed: 44, base: 170, spread: 60, blobs: 90, scale: 0.35 };
  const leather = useMemo(() => T.grain(44, leatherBump), []);   // eslint-disable-line react-hooks/exhaustive-deps
  const cover = useMemo(() => { const m = new MeshPhysicalMaterial({ name: 'leather', color: '#1A2747', roughness: 0.72, roughnessMap: leather, bumpMap: leather, bumpScale: 0.35, sheen: 0.4, sheenColor: '#4A5F96', envMapIntensity: 0.8 }); m.userData = mu({ env: 0.8, bump: leatherBump }); return m; }, [leather]);   // eslint-disable-line react-hooks/exhaustive-deps
  const page = useMemo(() => T.passportPage(), []);
  const edges = useMemo(() => T.pageEdges(), []);
  const pagesMat = useMemo(() => {
    const side = new MeshStandardMaterial({ name: 'pageEdges', map: edges, roughness: 0.9 });
    const top = new MeshStandardMaterial({ name: 'page', map: page, roughness: 0.85 });
    return [side, side, top, side, side, side];
  }, [edges, page]);
  return (
    <>
      <mesh name="back" geometry={geo.cover} material={cover} castShadow userData={ud({ cast: true })} />
      <mesh name="pages" position={[0.008, CT + PT / 2, 0]} material={pagesMat} castShadow userData={ud({ cast: true })}><boxGeometry args={[W - 0.03, PT, D - 0.035]} /></mesh>
      <group name="hinge" position={[-W / 2, CT + PT, 0]}>
        <group position={[W / 2, 0, 0]}>
          <mesh name="front" geometry={geo.cover} material={cover} castShadow userData={ud({ cast: true })} />
          {foil && (
            <mesh name="foil" position={[0, CT + 0.0012, 0]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[W * 0.86, D * 0.86]} />
              <meshPhysicalMaterial name="foil" map={foil} transparent color="#F0CF86" metalness={0.85} roughness={0.28} clearcoat={0.3} envMapIntensity={2.2} emissive="#6B5222" emissiveIntensity={0.35} emissiveMap={foil} polygonOffset polygonOffsetFactor={-2} userData={mu({ env: 2.2, offset: true })} />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}
export function Passport({ rig, model }: { rig: MutableRefObject<Rig>; model?: ReactNode }) {
  const root = useRef<Group>(null);
  const n = useNodes(root, ['hinge']);
  useFrame(() => {
    const { h, a } = rig.current, hinge = n.current.hinge;
    // hover: the cover opens a little on its spine; idle: it lifts a breath and settles
    if (hinge) hinge.rotation.z = h * 0.62 + a * 0.08;
  });
  return (
    <group rotation-y={-0.24}>
      <Lift rig={rig} lift={0.12} turn={0.18} blobSize={[1.15, 1.55]}>
        <group ref={root} name="model-passport">{model ?? <PassportModel />}</group>
      </Lift>
    </group>
  );
}

/* ---------------- 4 · Rio's photograph, a print with white borders ---------------- */
const PR = { W: 0.92, D: 1.12, TH: 0.008 };
/** the print; its face (material "photoFace") gets the photo at runtime — exported blank, so a real
 *  public/assets/rio-photo.jpg shows without re-exporting the model */
export function PhotoModel({ blank = false }: { blank?: boolean }) {
  const { W, D, TH } = PR;
  const [map, setMap] = useState<Texture | null>(null);
  useEffect(() => { if (blank) return; let on = true; T.photoPrint().then(r => { if (on) setMap(r.map); }); return () => { on = false; }; }, [blank]);
  const inv = useThree(s => s.invalidate);
  useEffect(() => { inv(); }, [map, inv]);
  const geo = useMemo(() => {
    const g = new BoxGeometry(W, TH, D, 24, 1, 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {      // a print never lies quite flat: a soft curl toward two corners
      const x = p.getX(i) / (W / 2), z = p.getZ(i) / (D / 2);
      p.setY(i, p.getY(i) + TH / 2 + 0.012 * x * x + 0.006 * z * z);
    }
    g.computeVertexNormals();
    return g;
  }, [W, D, TH]);
  const mats = useMemo(() => {
    const paper = new MeshStandardMaterial({ name: 'paper', color: '#F6F3EC', roughness: 0.85 });
    const face = new MeshPhysicalMaterial({ name: 'photoFace', map, roughness: 0.32, clearcoat: 0.35, clearcoatRoughness: 0.2, envMapIntensity: 0.6, toneMapped: false });
    face.userData = mu({ toneMapped: false, env: 0.6 });
    return [paper, paper, face, paper, paper, paper];
  }, [map]);
  return (
    <group name="tilt" position={[0, 0, D / 2]}>
      <mesh name="print" geometry={geo} material={mats} position={[0, 0, -D / 2]} castShadow userData={ud({ cast: true })} />
    </group>
  );
}
export function Photo({ rig, model }: { rig: MutableRefObject<Rig>; model?: ReactNode }) {
  const root = useRef<Group>(null);
  const n = useNodes(root, ['tilt']);
  // a loaded model's blank face gets the print (Rio's photo, or the marked placeholder)
  const [map, setMap] = useState<Texture | null>(null);
  const inv = useThree(s => s.invalidate);
  useEffect(() => { if (!model) return; let on = true; T.photoPrint().then(r => { if (on) setMap(r.map); }); return () => { on = false; }; }, [model]);
  useFrame(() => {
    const { h, a } = rig.current, tilt = n.current.tilt;
    if (tilt) { tilt.rotation.x = h * 0.5; tilt.position.x = a * 0.03; }   // lifts from its near edge, showing the photo
    if (map && root.current) {
      root.current.traverse(o => { const m = o as Mesh; if (!m.isMesh) return; (Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { const sm = mt as MeshStandardMaterial; if (mt.name === 'photoFace' && sm.map !== map) { sm.map = map; sm.color.set('#ffffff'); sm.needsUpdate = true; inv(); } }); });
    }
  });
  return (
    <group rotation-y={0.2}>
      <Lift rig={rig} lift={0.16} turn={0.2} blobSize={[1.1, 1.3]} blobOpacity={0.35}>
        <group ref={root} name="model-photo">{model ?? <PhotoModel />}</group>
      </Lift>
    </group>
  );
}

/* ---------------- 5 · peach iced tea ---------------- */
const ICE: [number, number, number, number][] = [[-0.12, 0.93, 0.06, 0.4], [0.1, 0.95, -0.08, 1.1], [0.06, 0.9, 0.14, 2.2], [-0.06, 0.78, -0.12, 0.8]];
export function PeachTeaModel() {
  const glass = useMemo(() => new LatheGeometry([[0, 0.006], [0.31, 0.006], [0.335, 0.03], [0.39, 1.25], [0.385, 1.262], [0.376, 1.256], [0.322, 0.11], [0, 0.1]].map(([x, y]) => new Vector2(x, y)), 72), []);
  const tea = useMemo(() => new LatheGeometry([[0, 0.102], [0.322, 0.112], [0.368, 1.0], [0, 1.0]].map(([x, y]) => new Vector2(x, y)), 72), []);
  const gm = useMemo(() => { const m = glassMat(); m.name = 'glass'; m.userData = mu({ depthWrite: false, env: 2.4 }); return m; }, []);
  const flesh = useMemo(() => T.peachFlesh(), []);
  const slice = useMemo(() => new CylinderGeometry(0.2, 0.2, 0.05, 32, 1, false, 0, Math.PI), []);
  const sliceMats = useMemo(() => [new MeshStandardMaterial({ name: 'skin', color: '#D9663A', roughness: 0.55 }), new MeshStandardMaterial({ name: 'flesh', map: flesh, roughness: 0.45 }), new MeshStandardMaterial({ name: 'flesh', map: flesh, roughness: 0.45 })], [flesh]);
  const iceMat = useMemo(() => { const m = new MeshPhysicalMaterial({ name: 'ice', color: '#F6FBFF', transparent: true, opacity: 0.5, roughness: 0.18, clearcoat: 0.8, envMapIntensity: 1.6, depthWrite: false }); m.userData = mu({ depthWrite: false, env: 1.6 }); return m; }, []);
  const iceGeo = useMemo(() => slab(0.2, 0.2, 0.19, 0.04, 0.03), []);
  // condensation: small flattened droplets on the outside, below the tea line
  const drops = useRef<InstancedMesh>(null);
  const dropMat = useMemo(() => { const m = new MeshPhysicalMaterial({ name: 'droplets', color: '#FFFFFF', transparent: true, opacity: 0.5, roughness: 0, clearcoat: 1, envMapIntensity: 2.6, depthWrite: false }); m.userData = mu({ depthWrite: false, env: 2.6 }); return m; }, []);
  const N = 150;
  useLayoutEffect(() => {
    const m = drops.current; if (!m) return;
    const o = new Object3D(); let s = 9;
    const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < N; i++) {
      const y = 0.14 + r() * 0.84, th = r() * Math.PI * 2, rad = 0.335 + (0.39 - 0.335) * (y / 1.25) + 0.004;
      const sz = 0.005 + r() ** 2 * 0.014;
      o.position.set(Math.cos(th) * rad, y, Math.sin(th) * rad);
      o.lookAt(new Vector3(Math.cos(th) * 2, y, Math.sin(th) * 2));
      o.scale.set(sz, sz * 1.35, sz * 0.45);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <>
      <mesh geometry={tea} renderOrder={1} userData={ud({ renderOrder: 1 })}><meshPhysicalMaterial name="peachTea" color="#E98A45" transparent opacity={0.8} roughness={0.1} clearcoat={0.5} envMapIntensity={1} depthWrite={false} userData={mu({ depthWrite: false, env: 1 })} /></mesh>
      <mesh position-y={1.001} rotation-x={-Math.PI / 2} renderOrder={1} userData={ud({ renderOrder: 1 })}><circleGeometry args={[0.368, 64]} /><meshPhysicalMaterial name="peachTop" color="#F2A866" transparent opacity={0.7} roughness={0.03} clearcoat={1} envMapIntensity={1.8} depthWrite={false} userData={mu({ depthWrite: false, env: 1.8 })} /></mesh>
      {/* peach slices against the glass */}
      <mesh geometry={slice} material={sliceMats} position={[0.2, 0.62, 0.12]} rotation={[0.3, -0.9, 1.35]} renderOrder={1} userData={ud({ renderOrder: 1 })} />
      <mesh geometry={slice} material={sliceMats} position={[-0.17, 0.45, 0.16]} rotation={[-0.2, 0.7, -1.5]} renderOrder={1} userData={ud({ renderOrder: 1 })} />
      {ICE.map(([x, y, z, rr], i) => <mesh key={i} name={`ice${i}`} geometry={iceGeo} material={iceMat} position={[x, y, z]} rotation={[rr * 0.3, rr, rr * 0.2]} renderOrder={2} userData={ud({ renderOrder: 2 })} />)}
      <mesh name="glass" geometry={glass} material={gm} renderOrder={3} userData={ud({ renderOrder: 3 })} />
      <mesh position-y={1.258} rotation-x={Math.PI / 2} renderOrder={4} userData={ud({ renderOrder: 4 })}><torusGeometry args={[0.3855, 0.006, 10, 128]} /><meshPhysicalMaterial name="rim" color="#FFFFFF" transparent opacity={0.4} depthWrite={false} roughness={0.02} clearcoat={1} envMapIntensity={3} userData={mu({ depthWrite: false, env: 3 })} /></mesh>
      <instancedMesh name="drops" ref={drops} args={[undefined, undefined, N]} material={dropMat} renderOrder={5} userData={ud({ renderOrder: 5 })}><sphereGeometry args={[1, 10, 8]} /></instancedMesh>
    </>
  );
}
export function PeachTea({ rig, model }: { rig: MutableRefObject<Rig>; model?: ReactNode }) {
  const root = useRef<Group>(null);
  const n = useNodes(root, ['ice0', 'ice1', 'ice2', 'ice3', 'drops']);
  useFrame(() => {
    const { h, a, t } = rig.current, v = Math.max(h, a);
    ICE.forEach(([x, y, z, rr], i) => {
      const m = n.current[`ice${i}`]; if (!m) return;
      m.position.set(x + Math.sin(t * 1.7 + i) * 0.012 * v, y + Math.sin(t * 2.4 + i * 1.3) * 0.022 * v, z);
      m.rotation.set(rr * 0.3 + Math.sin(t * 1.3 + i) * 0.08 * v, rr, rr * 0.2);
    });
    const d = n.current.drops as Mesh | undefined;
    if (d) (d.material as MeshStandardMaterial).envMapIntensity = 2.6 + v * (1.4 + Math.sin(t * 3) * 0.6);   // the droplets catch the light as it moves
  });
  return (
    <group>
      <Lift rig={rig} lift={0.14} turn={0.14} blobSize={[1.0, 1.0]} blobOpacity={0.5}>
        <group ref={root} name="model-peach">{model ?? <PeachTeaModel />}</group>
      </Lift>
    </group>
  );
}
