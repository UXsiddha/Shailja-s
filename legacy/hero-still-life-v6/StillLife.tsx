import { useEffect, useLayoutEffect, useRef, type MutableRefObject, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, PerspectiveCamera, View } from '@react-three/drei';
import { NeutralToneMapping, type PerspectiveCamera as PCam } from 'three';
import { setStillWake, stillState, STILL_IDS, type StillId } from './state';
import { GreenTea, LIGHT, Passport, PeachTea, Phone, Photo, shadowFrames, useRig, useRoomEnv } from './models';

/* The hero still life (decision 0056): five of Shailja's things, modelled procedurally in three.js and lit
 * like a small product photograph. One canvas for the whole hero; each object is a drei <View> that tracks its
 * slot in the existing hero layout (StillObjects.tsx), so placement, scroll drift and the entrance stay in CSS.
 *
 * Camera: one shared three-quarter angle (≈33° above the table) and one key light from the upper left, so all
 * five read as one photograph. The canvas renders on demand only: hover springs, idle gestures, scroll and the
 * entrance ask for frames; at rest nothing renders.
 * The models themselves live in models.tsx. */

const PPU = 150;             // px per world unit at --k = 1 (1 unit ≈ 10 cm)
const CAM_D = 9;
const ELEV = 0.58;           // camera elevation (rad)

/** Views share one depth buffer and drei doesn't clear it between them, so where two slots overlap the later
 * object would be hidden behind the earlier one's depth. Clear depth (inside this view's scissor) before drawing. */
/* Shadow maps are only redrawn while that object itself moves (its springs), not when its frame moves with
 * scroll or parallax — the pose relative to its light hasn't changed. shadowFrames[id] counts the renders left. */
function DepthClear({ id }: { id: StillId }) {
  const scene = useThree(s => s.scene);
  useLayoutEffect(() => {
    const prev = scene.onBeforeRender;
    scene.onBeforeRender = r => { r.clearDepth(); r.shadowMap.needsUpdate = shadowFrames[id] > 0; if (shadowFrames[id] > 0) shadowFrames[id]--; };
    return () => { scene.onBeforeRender = prev; };
  }, [scene, id]);
  return null;
}

/** lights, environment, the invisible table that catches real shadows, and the shared camera */
function Stage({ id, track, slotH, aim = 0.3, children }: { id: StillId; track: RefObject<HTMLElement>; slotH: number; aim?: number; children: ReactNode }) {
  const env = useRoomEnv();
  const cam = useRef<PCam>(null);
  const fov = (2 * Math.atan((slotH / PPU) / 2 / CAM_D) * 180) / Math.PI;
  useLayoutEffect(() => { cam.current?.lookAt(0, aim, 0); }, [aim]);
  return (
    <View track={track as MutableRefObject<HTMLElement>}>
      <PerspectiveCamera ref={cam} makeDefault fov={fov} near={0.5} far={40} position={[0, Math.sin(ELEV) * CAM_D + aim, Math.cos(ELEV) * CAM_D]} onUpdate={c => c.lookAt(0, aim, 0)} />
      <DepthClear id={id} />
      <Environment map={env} environmentIntensity={0.55} />
      <hemisphereLight args={['#FFF6EA', '#C9BBA6', 0.55]} />
      <directionalLight position={LIGHT} intensity={2.1} color="#FFF3E2" castShadow
        shadow-mapSize={[1024, 1024]} shadow-radius={9} shadow-blurSamples={10} shadow-bias={-0.0004}
        shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} shadow-camera-near={1} shadow-camera-far={16} />
      <directionalLight position={[3, 2, 4]} intensity={0.35} color="#E8EEFF" />
      <mesh rotation-x={-Math.PI / 2} receiveShadow position-y={0}>
        <planeGeometry args={[8, 8]} />
        <shadowMaterial transparent opacity={0.3} color="#2B2114" />
      </mesh>
      {children}
    </View>
  );
}

const SLOT_H: Record<StillId, number> = { phone: 300, green: 300, passport: 250, photo: 230, peach: 300 };
const AIM: Record<StillId, number> = { phone: 0.1, green: 0.62, passport: 0.05, photo: 0.05, peach: 0.62 };

function Obj({ id, track }: { id: StillId; track: RefObject<HTMLElement> }) {
  const rig = useRig(id);
  const C = { phone: Phone, green: GreenTea, passport: Passport, photo: Photo, peach: PeachTea }[id];
  return <Stage id={id} track={track} slotH={SLOT_H[id]} aim={AIM[id]}><C rig={rig} /></Stage>;
}

function Waker({ away, capture, slots }: { away: boolean; capture: boolean; slots: Record<StillId, RefObject<HTMLDivElement>> }) {
  const invalidate = useThree(s => s.invalidate);
  // the slots move with CSS (entrance springs, scroll drift, pointer parallax): re-render whenever one has moved
  useEffect(() => {
    if (away) return;
    let last = '', raf = 0;
    const check = () => {
      raf = requestAnimationFrame(check);
      const sig = STILL_IDS.map(i => { const r = slots[i].current?.getBoundingClientRect(); return r ? `${r.x | 0},${r.y | 0},${r.width | 0}` : ''; }).join('|');
      if (sig !== last) { last = sig; invalidate(); }
    };
    raf = requestAnimationFrame(check);
    return () => cancelAnimationFrame(raf);
  }, [away, slots, invalidate]);
  useEffect(() => { setStillWake(invalidate); return () => setStillWake(null); }, [invalidate]);
  useEffect(() => { if (capture) document.documentElement.classList.add('still-capture'); }, [capture]);
  // night: the same objects in a dimmer room
  const gl = useThree(s => s.gl);
  useEffect(() => {
    const root = document.documentElement;
    const set = () => { gl.toneMappingExposure = root.dataset.theme === 'night' ? 0.78 : 1.05; invalidate(); };
    set(); const mo = new MutationObserver(set); mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, [gl, invalidate]);
  // capture keeps the drawing buffer, so wipe it at the start of every frame
  useFrame(({ gl }) => { if (capture) { gl.setScissorTest(false); gl.clear(true, true); } });
  // ambient life: now and then one object makes a small gesture; never two at once, never while one is hovered
  useEffect(() => {
    if (away || capture) return;
    let t = 0, last = '';
    const go = () => {
      t = window.setTimeout(() => {
        if (!document.hidden && !STILL_IDS.some(i => stillState[i].hover)) {
          const pool = STILL_IDS.filter(i => i !== last); const id = pool[Math.floor(Math.random() * pool.length)];
          last = id; stillState[id].idleAt = performance.now(); invalidate();
        }
        go();
      }, 6500 + Math.random() * 7000);
    };
    go(); return () => clearTimeout(t);
  }, [away, capture, invalidate]);
  return null;
}

export default function StillLife({ slots, away, onReady }: { slots: Record<StillId, RefObject<HTMLDivElement>>; away: boolean; onReady: () => void }) {
  const q = new URLSearchParams(location.search);
  const capture = q.get('still') === 'capture';
  const only = q.get('only');
  return (
    <Canvas className="still-canvas" frameloop="demand" shadows="variance" dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: capture }}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} eventSource={undefined}
      onCreated={({ gl }) => { gl.toneMapping = NeutralToneMapping; gl.shadowMap.autoUpdate = false; requestAnimationFrame(() => onReady()); }}>
      <Waker away={away} capture={capture} slots={slots} />
      {STILL_IDS.filter(id => !capture || !only || id === only).map(id => <Obj key={id} id={id} track={slots[id]} />)}
    </Canvas>
  );
}
