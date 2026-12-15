import { Component, Suspense, useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Html, useGLTF } from '@react-three/drei';
import {
  CustomBlending, HalfFloatType, Mesh, NeutralToneMapping, OneFactor, OneMinusSrcAlphaFactor, OrthographicCamera,
  PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget, type DirectionalLight, type Group, type Material, type PerspectiveCamera,
} from 'three';
import { stillState, STILL_IDS, type StillId } from './state';
import { GreenTea, GreenTeaModel, LIGHT, Passport, PassportModel, PeachTea, PeachTeaModel, Phone, PhoneModel, Photo, PhotoModel, rehydrate, useRig, useRoomEnv } from './models';

/* The About page's archive (decision 0058): the five belongings as ONE still life — one table, one camera at a
 * three-quarter angle, one low sun from the upper left — so overlaps and shadows are real, not composited.
 * Hover lifts an object and turns it toward the pointer; a click opens its small story beside it (the caption
 * expands; nothing else moves). Renders on demand: springs, the idle gesture, and a very slow drift of the sun
 * (a few frames a second) are the only things that ask for frames. Captions are DOM (drei <Html>), so they
 * stay crisp, focusable and readable by screen readers. */

export type Layout = 'wide' | 'tall';
type Place = { p: [number, number, number]; ry: number; cap: [number, number, number]; side: 'l' | 'r' | 'c'; up?: boolean };

/* positions on the table (x right, z toward the camera), in ~10 cm units */
const LAYOUTS: Record<Layout, { places: Record<StillId, Place>; look: [number, number, number]; radius: number; elev: number; az: number }> = {
  wide: {
    // a tighter cluster: the phone diagonal and forward, Rio's print tucked against its left edge, the passport
    // behind them, the green tea at the back, the peach tea set back on the right as the colour accent
    places: {
      phone:    { p: [0.22, 0.02, 0.42],  ry: 0.62,  cap: [1.02, 0.1, 1.12],   side: 'r' },
      photo:    { p: [-0.66, 0, 0.74],    ry: -0.18, cap: [-0.98, 0.02, 1.38], side: 'l' },
      passport: { p: [-1.02, 0, -0.46],   ry: 0.5,   cap: [-1.62, 0.05, -0.22], side: 'l' },
      green:    { p: [-0.18, 0, -1.16],   ry: 0,     cap: [-0.18, 1.0, -1.16],  side: 'c', up: true },
      peach:    { p: [1.3, 0, -0.62],     ry: 0,     cap: [1.3, 1.42, -0.62],   side: 'c', up: true },
    },
    look: [0.1, 0.28, 0.02], radius: 1.8, elev: 0.6, az: -0.1,
  },
  tall: {
    places: {
      phone:    { p: [0.0, 0.012, 0.25],  ry: 0.18,  cap: [0.42, 0.1, 0.1],    side: 'r' },
      photo:    { p: [-0.7, 0, 1.45],     ry: -0.12, cap: [-1.15, 0.02, 2.12],  side: 'r' },
      passport: { p: [-0.65, 0, -1.25],   ry: 0.32,  cap: [-1.15, 0.05, -1.98], side: 'r', up: true },
      green:    { p: [0.75, 0, -1.45],    ry: 0,     cap: [0.42, 1.05, -1.45],  side: 'l', up: true },
      peach:    { p: [0.95, 0, 1.25],     ry: 0,     cap: [1.38, 0.02, 1.88],   side: 'l' },
    },
    look: [0.08, 0.2, 0.2], radius: 2.15, elev: 0.74, az: -0.06,
  },
};

/** the green tea stands furthest back: the soft layer (SoftFar). (The peach tea, nearer, stays crisp: in the soft
 *  layer its glass and liquid blend in linear light and lose their saturation — it's the colour accent.) */
const FAR: StillId[] = ['green'];
const MODELS = { phone: Phone, green: GreenTea, passport: Passport, photo: Photo, peach: PeachTea };
const ASSETS = { phone: PhoneModel, green: GreenTeaModel, passport: PassportModel, photo: PhotoModel, peach: PeachTeaModel };

/* The assets: public/models/<id>.glb (glTF 2.0, exported from models.tsx by scripts/export-models.mjs).
 * While a GLB loads — or if it's missing — the same model built in code stands in, so the scene never waits empty. */
function Glb({ id }: { id: StillId }) {
  const gltf = useGLTF(`/models/${id}.glb`);
  const scene = useMemo(() => rehydrate(gltf.scene.clone(true)), [gltf]);
  return <primitive object={scene} />;
}
class OrCode extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { /* a missing or broken GLB: keep the code-built model */ }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
function Asset({ id, source }: { id: StillId; source: 'glb' | 'code' }) {
  const Code = ASSETS[id];
  const code = id === 'photo' && source === 'code' ? <PhotoModel /> : <Code />;
  if (source === 'code') return code;
  return <OrCode fallback={code}><Suspense fallback={code}><Glb id={id} /></Suspense></OrCode>;
}

/** frames the composition: the whole arrangement fits whatever the canvas's aspect */
function Camera({ layout }: { layout: Layout }) {
  const { camera, size, invalidate } = useThree();
  const L = LAYOUTS[layout];
  useEffect(() => {
    const cam = camera as PerspectiveCamera;
    const vfov = 26, aspect = size.width / Math.max(1, size.height);
    const hfov = (2 * Math.atan(Math.tan((vfov * Math.PI) / 360) * aspect) * 180) / Math.PI;
    const d = L.radius / Math.sin((Math.min(vfov, hfov) * Math.PI) / 360) * 0.98;
    cam.fov = vfov; cam.near = 0.5; cam.far = 60;
    cam.position.set(L.look[0] + Math.sin(L.az) * Math.cos(L.elev) * d, L.look[1] + Math.sin(L.elev) * d, L.look[2] + Math.cos(L.az) * Math.cos(L.elev) * d);
    cam.lookAt(...L.look);
    cam.updateProjectionMatrix(); invalidate();
  }, [camera, size, L, invalidate]);
  return null;
}

/** the sun drifts very slowly (a passing haze, a little warmer, a little cooler); a few frames a second at most */
function Sun({ still, lite }: { still: boolean; lite: boolean }) {
  const key = useRef<DirectionalLight>(null);
  const invalidate = useThree(s => s.invalidate);
  const gl = useThree(s => s.gl);
  // only while the scene is on screen and the tab is visible
  useEffect(() => {
    if (still) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(gl.domElement);
    const t = window.setInterval(() => { if (visible && !document.hidden) invalidate(); }, 160);
    return () => { clearInterval(t); io.disconnect(); };
  }, [still, invalidate, gl]);
  useFrame(({ clock }) => {
    if (!key.current || still) return;
    const t = clock.elapsedTime;
    key.current.intensity = 2.1 * (0.93 + 0.05 * Math.sin(t * 0.21) + 0.02 * Math.sin(t * 0.077 + 1));
    key.current.position.set(LIGHT[0] + Math.sin(t * 0.05) * 0.25, LIGHT[1], LIGHT[2] + Math.cos(t * 0.043) * 0.2);
  });
  return (
    <directionalLight ref={key} position={LIGHT} intensity={2.1} color="#FFF3E2" castShadow
      shadow-mapSize={lite ? [1024, 1024] : [2048, 2048]} shadow-radius={10} shadow-blurSamples={lite ? 8 : 12} shadow-bias={-0.0004}
      shadow-camera-left={-3.4} shadow-camera-right={3.4} shadow-camera-top={3.4} shadow-camera-bottom={-3.4} shadow-camera-near={1} shadow-camera-far={20} />
  );
}

function Thing({ id, place, open, onOpen, caption, story, still, portal, capture, source }: { id: StillId; place: Place; open: boolean; onOpen: (id: StillId | null) => void; caption: string; story: string; still: boolean; portal?: MutableRefObject<HTMLElement>; capture?: boolean; source: 'glb' | 'code' }) {
  const rig = useRig(id);
  const C = MODELS[id];
  const g = useRef<Group>(null);
  const { invalidate, gl } = useThree();
  const s = stillState[id];
  useEffect(() => { s.held = open; invalidate(); }, [open, s, invalidate]);
  const move = (e: ThreeEvent<PointerEvent>) => {
    if (!g.current || still) return;
    const c = g.current.position;
    s.nx = Math.max(-1, Math.min(1, (e.point.x - c.x) / 0.7)); s.ny = Math.max(-1, Math.min(1, (e.point.z - c.z) / 0.7));
    invalidate();
  };
  return (
    <group ref={g} position={place.p} userData={FAR.includes(id) ? { far: true } : { near: true }}
      onPointerOver={e => { e.stopPropagation(); if (!still) s.hover = true; gl.domElement.style.cursor = 'pointer'; invalidate(); }}
      onPointerMove={move}
      onPointerOut={() => { s.hover = false; s.nx = s.ny = 0; gl.domElement.style.cursor = ''; invalidate(); }}
      onClick={e => { e.stopPropagation(); onOpen(open ? null : id); }}>
      <group rotation-y={place.ry}><C rig={rig} model={source === 'glb' ? <Asset id={id} source="glb" /> : undefined} /></group>
      {!capture && <Html position={[place.cap[0] - place.p[0], place.cap[1] - place.p[1], place.cap[2] - place.p[2]]} zIndexRange={[40, 20]} portal={portal}>
        <div className={`irl-cap irl-cap--${place.side}${place.up ? ' irl-cap--up' : ''}${open ? ' is-open' : ''}`}>
        <button type="button" className="irl-cap__btn" aria-expanded={open} aria-controls={`irl-story-${id}`}
          onClick={() => onOpen(open ? null : id)}
          onPointerEnter={() => { if (!still) { s.hover = true; invalidate(); } }} onPointerLeave={() => { s.hover = false; invalidate(); }}
          onFocus={() => { s.hover = true; invalidate(); }} onBlur={() => { s.hover = false; invalidate(); }}>
          <span className="irl-cap__t hand">{caption}</span>
        </button>
        <p id={`irl-story-${id}`} className={`irl-cap__story${/\[.*\]/.test(story) ? ' is-ph' : ''}`} hidden={!open}>{story}</p>
        </div>
      </Html>}
    </group>
  );
}

/** ambient life: now and then one object makes a small gesture; never while one is hovered or open */
function Idle({ still, open }: { still: boolean; open: StillId | null }) {
  const invalidate = useThree(s => s.invalidate);
  useEffect(() => {
    if (still) return;
    let t = 0, last = '';
    const go = () => { t = window.setTimeout(() => {
      if (!document.hidden && !open && !STILL_IDS.some(i => stillState[i].hover)) {
        const pool = STILL_IDS.filter(i => i !== last); const id = pool[Math.floor(Math.random() * pool.length)];
        last = id; stillState[id].idleAt = performance.now(); invalidate();
      }
      go();
    }, 7000 + Math.random() * 7000); };
    go(); return () => clearTimeout(t);
  }, [still, open, invalidate]);
  return null;
}

/** ?still=export: writes each code-built asset to glTF binary and hands it to the export script (window.__glb) */
function Exporter() {
  const scene = useThree(s => s.scene);
  useEffect(() => {
    const t = window.setTimeout(async () => {
      const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
      const ex = new GLTFExporter(); const out: Record<string, string> = {};
      for (const id of STILL_IDS) {
        const node = scene.getObjectByName(`model-${id}`); if (!node) continue;
        // the asset is the group's children, exported as one root at identity
        const root = node.clone(true); root.position.set(0, 0, 0); root.rotation.set(0, 0, 0); root.scale.set(1, 1, 1); root.name = id;
        if (id === 'photo') root.traverse(o => { const m = o as unknown as { material?: { name: string; map: unknown }[] }; (Array.isArray(m.material) ? m.material : []).forEach(mt => { if (mt.name === 'photoFace') mt.map = null; }); });
        const buf = await ex.parseAsync(root, { binary: true, onlyVisible: true }) as ArrayBuffer;
        let bin = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) bin += String.fromCharCode(...u.subarray(i, i + 0x8000));
        out[id] = btoa(bin);
      }
      (window as unknown as { __glb: Record<string, string> }).__glb = out;
    }, 3500);   // the painted textures (case print, foil) are async
    return () => clearTimeout(t);
  }, [scene]);
  return null;
}

/* Depth of field, lightly (decision 0060). The two drinks stand furthest back; they're drawn first into a half-
 * resolution layer that gets a small gaussian blur, then everything nearer — phone, passport, Rio's print, the table
 * and its shadows — is drawn sharp on top. Like a photograph focused on the phone at a moderate aperture: nothing
 * important softens. In the sharp pass the far objects draw no colour but keep their depth and cast shadows, so the
 * table's shadow layer stays behind them.
 * The canvas stays transparent; the layer is premultiplied, so its soft edges blend cleanly with the page. Desktop only. */
const BLUR_V = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const BLUR_F = `uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tex, vUv) * 0.227027;
  c += texture2D(tex, vUv + dir * 1.384615) * 0.316216; c += texture2D(tex, vUv - dir * 1.384615) * 0.316216;
  c += texture2D(tex, vUv + dir * 3.230769) * 0.070270; c += texture2D(tex, vUv - dir * 3.230769) * 0.070270;
  gl_FragColor = c;
}`;
function SoftFar({ spread = 0.55 }: { spread?: number }) {
  const { gl, scene, camera, size, viewport } = useThree();
  const kit = useMemo(() => {
    const opt = { type: HalfFloatType, depthBuffer: true };
    const a = new WebGLRenderTarget(1, 1, opt), b = new WebGLRenderTarget(1, 1, { type: HalfFloatType, depthBuffer: false });
    const blur = new ShaderMaterial({ uniforms: { tex: { value: null }, dir: { value: new Vector2() } }, vertexShader: BLUR_V, fragmentShader: BLUR_F, depthTest: false, depthWrite: false });
    const quadScene = new Scene(), quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quad = new Mesh(new PlaneGeometry(2, 2), blur); quad.frustumCulled = false; quadScene.add(quad);
    // composite: un-premultiply, tone-map and convert to the output colour space, then premultiply again —
    // converting premultiplied values directly would grey every semi-transparent pixel (the glasses)
    const comp = new ShaderMaterial({
      uniforms: { tex: { value: a.texture } }, vertexShader: BLUR_V, toneMapped: true, transparent: true,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tex; varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tex, vUv);
          gl_FragColor = vec4(c.a > 0.0001 ? c.rgb / c.a : vec3(0.0), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor = vec4(gl_FragColor.rgb * c.a, c.a);
        }`,
    });
    const compScene = new Scene(), compQuad = new Mesh(new PlaneGeometry(2, 2), comp);
    compQuad.position.z = -0.5; compQuad.frustumCulled = false; compScene.add(compQuad);
    return { a, b, blur, quad, quadScene, quadCam, comp, compScene };
  }, []);
  useEffect(() => () => { kit.a.dispose(); kit.b.dispose(); kit.blur.dispose(); kit.comp.dispose(); }, [kit]);
  useEffect(() => {
    const w = Math.max(1, Math.round(size.width * viewport.dpr)), h = Math.max(1, Math.round(size.height * viewport.dpr));
    kit.a.setSize(w, h); kit.b.setSize(w, h);
  }, [size, viewport.dpr, kit]);
  useFrame(() => {
    const far = scene.children.filter(c => c.userData.far), near = scene.children.filter(c => c.userData.near);
    // 1 · the far layer, alone, into a half-size target
    // shadows are computed once, in the full pass below, and reused here (recomputing them with half the
    // scene hidden lit the drinks differently)
    const au = gl.shadowMap.autoUpdate; gl.shadowMap.autoUpdate = false; gl.shadowMap.needsUpdate = false;
    near.forEach(o => { o.visible = false; });
    gl.setRenderTarget(kit.a); gl.setClearColor(0x000000, 0); gl.clear(); gl.render(scene, camera);
    near.forEach(o => { o.visible = true; });
    // 2 · blur it: horizontal into b, vertical back into a
    kit.blur.uniforms.tex.value = kit.a.texture; kit.blur.uniforms.dir.value.set(spread / kit.a.width, 0);
    gl.setRenderTarget(kit.b); gl.clear(); gl.render(kit.quadScene, kit.quadCam);
    kit.blur.uniforms.tex.value = kit.b.texture; kit.blur.uniforms.dir.value.set(0, spread / kit.a.height);
    gl.setRenderTarget(kit.a); gl.clear(); gl.render(kit.quadScene, kit.quadCam);
    // 3 · on screen: the soft layer, then the sharp scene over it (far objects still cast their shadows)
    const saved: [Material, boolean, boolean][] = [];
    far.forEach(o => o.traverse(m => { const mm = (m as Mesh).material; if (!mm) return; (Array.isArray(mm) ? mm : [mm]).forEach(x => { saved.push([x, x.colorWrite, x.depthWrite]); x.colorWrite = false; }); }));
    gl.setRenderTarget(null);
    const ac = gl.autoClear; gl.autoClear = false; gl.clear();
    gl.render(kit.compScene, kit.quadCam);
    gl.shadowMap.needsUpdate = true;
    gl.render(scene, camera);
    gl.autoClear = ac; gl.shadowMap.autoUpdate = au;
    saved.forEach(([x, c, d]) => { x.colorWrite = c; x.depthWrite = d; });
  }, 1);
  return null;
}

function Env() { const env = useRoomEnv(); return <Environment map={env} environmentIntensity={0.55} />; }

export default function ArchiveScene({ layout, open, onOpen, texts, still: stillProp, portal, children }: {
  layout: Layout; open: StillId | null; onOpen: (id: StillId | null) => void; portal?: MutableRefObject<HTMLElement>;
  texts: Record<StillId, { caption: string; story: string }>; still: boolean; children?: ReactNode;
}) {
  const L = LAYOUTS[layout];
  // tablets and phones: lighter (no soft-focus pass, smaller shadow map, lower resolution)
  const lite = layout === 'tall' || innerWidth <= 1100 || matchMedia('(pointer: coarse)').matches;
  // ?still=capture&only=<id>: one object alone on transparency, for scripts/capture-stills.mjs (the no-WebGL fallback)
  const q = new URLSearchParams(location.search);
  const capture = q.get('still') === 'capture' || q.get('still') === 'export';
  const exporting = q.get('still') === 'export';   // build step: scripts/export-models.mjs
  const only = q.get('only') as StillId | null;
  const still = stillProp || capture;
  useEffect(() => { if (capture) document.documentElement.classList.add('still-capture'); }, [capture]);
  const order = useMemo(() => STILL_IDS, []);
  return (
    <Canvas className="irl-canvas" frameloop="demand" shadows="variance" dpr={lite ? [1, 1.5] : [1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: capture }}
      onCreated={({ gl }) => { gl.toneMapping = NeutralToneMapping; gl.toneMappingExposure = 1.05; }}
      onPointerMissed={e => { if (!(e.target as Element | null)?.closest?.('.irl-cap')) onOpen(null); }}>   {/* captions live inside the canvas container: their clicks aren't misses */}
      <Camera layout={layout} />
      <Env />
      <hemisphereLight args={['#FFF6EA', '#C9BBA6', 0.55]} />
      <Sun still={still} lite={lite} />
      <directionalLight position={[3, 2, 4]} intensity={0.35} color="#E8EEFF" />
      {/* the table: invisible, it only catches shadows */}
      <mesh rotation-x={-Math.PI / 2} receiveShadow userData={{ near: true }}>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial transparent opacity={0.3} color="#2B2114" />
      </mesh>
      {order.filter(id => !capture || !only || id === only).map(id => <Thing key={id} capture={capture} source={exporting ? 'code' : 'glb'} id={id} place={L.places[id]} open={open === id} onOpen={onOpen} caption={texts[id].caption} story={texts[id].story} still={still} portal={portal} />)}
      <Idle still={still} open={open} />
      {/* depth of field (desktop only): the phone and the things around it stay sharp; only what sits well behind
          — the far edge of the drinks, the table falling away — softens a touch, like a photograph at f/4 */}
      {!lite && !capture && (
        <SoftFar />
      )}
      {exporting && <Exporter />}
      {children}
    </Canvas>
  );
}
