import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { Interactive } from './Interactive';
import { fx } from './fx';
import { Spring } from '../lib/spring';
import { sfx } from '../lib/sound';

/* Real-world scale (metres). Desk top surface sits at y = DESK_Y. */
export const DESK_Y = 0.74;

const mat = (color: string, roughness = 0.6, metalness = 0, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });

export const M = {
  desk: mat('#F5F0E8', 0.55),
  deskEdge: mat('#E6DED1', 0.6),
  leg: mat('#ECE6DB', 0.45, 0.1),
  shell: mat('#F3EFE8', 0.35, 0.05),
  bezel: mat('#1E1C2C', 0.4, 0.2),
  alu: mat('#C9C6D3', 0.3, 0.7),
  key: mat('#FBF9F5', 0.5),
  ink: mat('#2A2740', 0.45, 0.1),
  lilac: mat('#B7AEF0', 0.6),
  plum: mat('#3E3270', 0.7),
  mug: mat('#8C93F0', 0.35, 0, { }),
  coffee: mat('#3A2418', 0.25),
  pot: mat('#F4F0EA', 0.75),
  terra: mat('#D98C6A', 0.7),
  soil: mat('#4A3A2C', 0.95),
  leaf: mat('#5E8F6A', 0.55, 0, { side: THREE.DoubleSide }),
  leaf2: mat('#7BA982', 0.55, 0, { side: THREE.DoubleSide }),
  paper: mat('#FFFDF8', 0.8),
  noteY: mat('#F5E3A0', 0.85),
  noteP: mat('#F3C3D5', 0.85),
  book1: mat('#8C93F0', 0.7), book2: mat('#EDE6F7', 0.7), book3: mat('#2A2740', 0.7),
  lampBody: mat('#2A2740', 0.35, 0.3),
};

/* ---------------------------------------------------------------- desk */
export function Desk({ simple = false }: { simple?: boolean }) {
  return (
    <group>
      <RoundedBox args={[1.56, 0.035, 0.74]} radius={0.012} smoothness={3} position={[0, DESK_Y - 0.0175, 0]} castShadow receiveShadow material={M.desk} />
      {/* slim apron + legs */}
      <mesh position={[0, DESK_Y - 0.06, -0.3]} material={M.deskEdge} castShadow><boxGeometry args={[1.4, 0.05, 0.02]} /></mesh>
      {!simple && [[-0.72, -0.31], [0.72, -0.31], [-0.72, 0.31], [0.72, 0.31]].map(([x, z], i) => (
        <mesh key={i} position={[x, (DESK_Y - 0.035) / 2, z]} material={M.leg} castShadow receiveShadow>
          <cylinderGeometry args={[0.016, 0.014, DESK_Y - 0.035, 16]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------- monitor */
export const SCREEN = { w: 0.72, h: 0.45, y: DESK_Y + 0.37, z: -0.16 };

export function MonitorBody() {
  return (
    <group>
      <RoundedBox args={[SCREEN.w + 0.036, SCREEN.h + 0.058, 0.022]} radius={0.012} smoothness={3} position={[0, SCREEN.y - 0.014, SCREEN.z - 0.012]} material={M.shell} castShadow />
      <RoundedBox args={[SCREEN.w + 0.016, SCREEN.h + 0.016, 0.004]} radius={0.004} smoothness={2} position={[0, SCREEN.y, SCREEN.z - 0.0005]} material={M.bezel} />
      <RoundedBox args={[0.24, 0.14, 0.03]} radius={0.014} smoothness={3} position={[0, SCREEN.y - 0.02, SCREEN.z - 0.035]} material={M.shell} castShadow />
      <mesh position={[0, DESK_Y + 0.13, SCREEN.z - 0.05]} rotation={[-0.1, 0, 0]} material={M.alu} castShadow>
        <boxGeometry args={[0.056, 0.28, 0.012]} />
      </mesh>
      <RoundedBox args={[0.24, 0.008, 0.17]} radius={0.004} smoothness={2} position={[0, DESK_Y + 0.004, SCREEN.z - 0.04]} material={M.alu} castShadow receiveShadow />
    </group>
  );
}

/* -------------------------------------------------- keyboard & mouse */
export function Keyboard() {
  const keys = useMemo(() => {
    const g = new THREE.BoxGeometry(0.017, 0.006, 0.017);
    const m = new THREE.InstancedMesh(g, M.key, 15 * 5);
    const o = new THREE.Object3D(); let i = 0;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 15; c++) {
      o.position.set(-0.133 + c * 0.019, 0.011, -0.038 + r * 0.019); o.updateMatrix(); m.setMatrixAt(i++, o.matrix);
    }
    m.castShadow = true; return m;
  }, []);
  return (
    <group position={[0, DESK_Y, 0.14]} rotation={[0, 0.02, 0]} scale={1.16}>
      <RoundedBox args={[0.31, 0.01, 0.11]} radius={0.004} smoothness={2} position={[0, 0.005, 0]} material={M.shell} castShadow receiveShadow />
      <primitive object={keys} />
    </group>
  );
}
export function Mouse() {
  return (
    <mesh position={[0.3, DESK_Y + 0.011, 0.15]} scale={[1, 0.42, 1.65]} material={M.key} castShadow>
      <sphereGeometry args={[0.03, 32, 16]} />
    </mesh>
  );
}

/* ------------------------------------------------------------ desk lamp */
export function Lamp({ onToggle }: { onToggle: () => void }) {
  const spot = useRef<THREE.SpotLight>(null);
  const bulb = useRef<THREE.MeshStandardMaterial>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  useEffect(() => { if (spot.current) spot.current.target = target; }, [target]);
  useFrame(() => {
    const n = fx.night;
    if (spot.current) spot.current.intensity = n * 9;
    if (bulb.current) bulb.current.emissiveIntensity = 0.2 + n * 3;
  });
  // Articulated arm: base → arm 1 (leans right) → arm 2 (reaches over the desk) → shade pointing down.
  // World angles: arm1 −0.35 rad, arm2 −1.25 rad, shade +0.35 rad (opening tilted toward the desk).
  return (
    <Interactive id="lamp" position={[-0.68, DESK_Y, -0.14]} rotation={[0, -1.05, 0]} onActivate={() => { sfx('lamp'); onToggle(); }} lift={0.006}>
      <mesh material={M.lampBody} position={[0, 0.007, 0]} castShadow receiveShadow><cylinderGeometry args={[0.055, 0.06, 0.014, 40]} /></mesh>
      <group position={[0, 0.014, 0]} rotation={[0, 0, -0.35]}>
        <mesh material={M.lampBody} position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.0065, 0.0065, 0.24, 12]} /></mesh>
        <mesh material={M.lilac} position={[0, 0.24, 0]}><sphereGeometry args={[0.013, 16, 12]} /></mesh>
        <group position={[0, 0.24, 0]} rotation={[0, 0, -0.9]}>
          <mesh material={M.lampBody} position={[0, 0.1, 0]} castShadow><cylinderGeometry args={[0.006, 0.006, 0.2, 12]} /></mesh>
          <group position={[0, 0.2, 0]} rotation={[0, 0, 1.6]}>
            <mesh material={M.lilac} position={[0, 0.0, 0]}><sphereGeometry args={[0.011, 12, 10]} /></mesh>
            <mesh material={M.lampBody} position={[0, -0.03, 0]} castShadow>
              <coneGeometry args={[0.05, 0.08, 40, 1, true]} />
            </mesh>
            <mesh position={[0, -0.05, 0]}>
              <sphereGeometry args={[0.018, 20, 14]} />
              <meshStandardMaterial ref={bulb} color="#FFF4DA" emissive="#FFD9A0" emissiveIntensity={0.2} toneMapped={false} />
            </mesh>
            <spotLight ref={spot} position={[0, -0.05, 0]} angle={0.75} penumbra={0.9} distance={2.4} decay={1.6} color="#FFD8A8" intensity={0} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
          </group>
        </group>
      </group>
      <primitive object={target} position={[0.3, 0, 0.3]} />
    </Interactive>
  );
}

/* --------------------------------------------------------- mug + steam */
function steamTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function Mug() {
  const tex = useMemo(steamTexture, []);
  const puffs = useRef<THREE.Sprite[]>([]);
  const boost = useRef(new Spring(0, 0.8, 1));
  useFrame(({ clock }, dt) => {
    boost.current.step(dt);
    const t = clock.elapsedTime;
    puffs.current.forEach((s, i) => {
      if (!s) return;
      const k = ((t * 0.18 + i / 4) % 1);
      s.position.set(Math.sin(t * 0.9 + i * 2) * 0.01 * (1 + k), 0.1 + k * 0.16, 0);
      const sc = 0.03 + k * 0.06; s.scale.set(sc, sc * 1.4, 1);
      (s.material as THREE.SpriteMaterial).opacity = Math.sin(k * Math.PI) * (0.22 + boost.current.value * 0.5);
    });
  });
  return (
    <Interactive id="mug" position={[0.54, DESK_Y, 0.08]} onActivate={() => { sfx('sip'); boost.current.set(1); setTimeout(() => boost.current.set(0), 600); }}>
      <mesh material={M.mug} position={[0, 0.045, 0]} castShadow receiveShadow><cylinderGeometry args={[0.038, 0.034, 0.09, 40]} /></mesh>
      <mesh material={M.mug} position={[0.043, 0.048, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><torusGeometry args={[0.022, 0.0065, 12, 28]} /></mesh>
      <mesh material={M.coffee} position={[0, 0.084, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.034, 32]} /></mesh>
      {[0, 1, 2, 3].map(i => (
        <sprite key={i} ref={el => { if (el) puffs.current[i] = el; }}>
          <spriteMaterial map={tex} transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
    </Interactive>
  );
}

/* --------------------------------------------------------------- plants */
function Leaves({ count, len, spread, material }: { count: number; len: number; spread: number; material: THREE.Material }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    a: (i / count) * Math.PI * 2 + (i % 2) * 0.3, tilt: spread * (0.6 + (i % 3) * 0.25), l: len * (0.75 + ((i * 7) % 5) * 0.08),
  })), [count, len, spread]);
  return (
    <>
      {items.map((it, i) => (
        <group key={i} rotation={[0, it.a, 0]}>
          <group rotation={[it.tilt, 0, 0]}>
            <mesh material={material} position={[0, it.l, 0]} scale={[0.016, it.l, 0.004]} castShadow>
              <sphereGeometry args={[1, 12, 10]} />
            </mesh>
          </group>
        </group>
      ))}
    </>
  );
}
export function Plant({ position, small = false, scale = 1 }: { position: [number, number, number]; small?: boolean; scale?: number }) {
  const sway = useRef<THREE.Group>(null);
  const wig = useRef(new Spring(0, 0.5, 0.35)); // a tap is a physical nudge → it may wobble
  useFrame((_, dt) => { wig.current.step(dt); if (sway.current) sway.current.rotation.z = wig.current.value * 0.25; });
  const potH = small ? 0.07 : 0.1, r = small ? 0.04 : 0.055;
  return (
    <Interactive id="plant" position={position} onActivate={() => { sfx('pop'); wig.current.set(0, 6); }}>
      <group scale={scale}>
      <mesh material={small ? M.terra : M.pot} position={[0, potH / 2, 0]} castShadow receiveShadow><cylinderGeometry args={[r, r * 0.8, potH, 32]} /></mesh>
      <mesh material={M.soil} position={[0, potH - 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r * 0.92, 24]} /></mesh>
      <group ref={sway} position={[0, potH - 0.005, 0]}>
        <Leaves count={small ? 7 : 9} len={small ? 0.05 : 0.09} spread={small ? 0.9 : 0.42} material={small ? M.leaf2 : M.leaf} />
      </group>
      </group>
    </Interactive>
  );
}

/* -------------------------------------------------- notebook + pencils */
export function Notebook({ onOpen }: { onOpen: () => void }) {
  return (
    <Interactive id="notebook" position={[-0.36, DESK_Y, 0.17]} rotation={[0, 0.28, 0]} onActivate={onOpen}>
      <RoundedBox args={[0.16, 0.016, 0.22]} radius={0.004} smoothness={2} position={[0, 0.008, 0]} material={M.plum} castShadow receiveShadow />
      <mesh material={M.paper} position={[0.002, 0.008, 0]}><boxGeometry args={[0.152, 0.012, 0.212]} /></mesh>
      <mesh material={M.lilac} position={[0.055, 0.0165, 0]}><boxGeometry args={[0.008, 0.001, 0.222]} /></mesh>
      <mesh material={M.ink} position={[-0.02, 0.022, 0.01]} rotation={[Math.PI / 2, 0, 0.35]} castShadow><cylinderGeometry args={[0.0035, 0.0035, 0.14, 10]} /></mesh>
    </Interactive>
  );
}
export function PencilCup() {
  const pencils = [['#8C93F0', 0.0, 0.0], ['#F5E3A0', 0.012, 0.15], ['#2A2740', -0.01, -0.12], ['#F3C3D5', 0.006, -0.25]] as const;
  return (
    <group position={[0.47, DESK_Y, -0.27]}>
      <mesh material={M.shell} position={[0, 0.045, 0]} castShadow receiveShadow><cylinderGeometry args={[0.03, 0.03, 0.09, 32, 1, true]} /></mesh>
      {pencils.map(([c, x, r], i) => (
        <mesh key={i} position={[x, 0.09, 0]} rotation={[0, 0, r]} castShadow>
          <cylinderGeometry args={[0.004, 0.004, 0.15, 8]} /><meshStandardMaterial color={c} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------- headphones */
export function Headphones({ onToggle }: { onToggle: () => void }) {
  return (
    <Interactive id="headphones" position={[0.64, DESK_Y + 0.068, -0.23]} rotation={[0, -0.35, 0]} onActivate={onToggle}>
      <mesh material={M.ink} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.075, 0.009, 12, 40, Math.PI]} />
      </mesh>
      {[-1, 1].map(s => (
        <group key={s} position={[s * 0.075, 0.02, 0]}>
          <mesh material={M.ink} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.032, 0.032, 0.03, 32]} /></mesh>
          <mesh material={M.lilac} position={[-s * 0.017, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.026, 0.026, 0.006, 32]} /></mesh>
        </group>
      ))}
    </Interactive>
  );
}

/* ------------------------------------------------- notes & polaroid */
function noteTexture(lines: string[], bg: string) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const g = c.getContext('2d')!; g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#2A2740'; g.font = '600 42px "Caveat", "Archivo", cursive';
  lines.forEach((l, i) => g.fillText(l, 22, 72 + i * 50));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function Notes({ onContact }: { onContact: () => void }) {
  const [a, b] = useMemo(() => [noteTexture(['who is it', 'for?'], '#F5E3A0'), noteTexture(['say hi', '→'], '#F3C3D5')], []);
  useEffect(() => { document.fonts?.ready.then(() => { a.needsUpdate = true; b.needsUpdate = true; }); }, [a, b]);
  return (
    <group>
      {/* stuck to the monitor bezel edge */}
      <mesh position={[SCREEN.w / 2 - 0.02, SCREEN.y + SCREEN.h / 2 - 0.05, SCREEN.z + 0.003]} rotation={[0, 0, -0.08]}>
        <planeGeometry args={[0.065, 0.065]} /><meshStandardMaterial map={a} roughness={0.9} />
      </mesh>
      <Interactive id="note" position={[-0.14, DESK_Y + 0.0015, 0.27]} onActivate={onContact} lift={0.008}>
        <mesh rotation={[-Math.PI / 2, 0, 0.18]} receiveShadow castShadow>
          <planeGeometry args={[0.075, 0.075]} /><meshStandardMaterial map={b} roughness={0.9} />
        </mesh>
      </Interactive>
    </group>
  );
}
function polaroidTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 300;
  const g = c.getContext('2d')!; g.fillStyle = '#FFFDF8'; g.fillRect(0, 0, 256, 300);
  const gr = g.createLinearGradient(0, 16, 0, 236); gr.addColorStop(0, '#B9B4F2'); gr.addColorStop(1, '#F1C9D9');
  g.fillStyle = gr; g.fillRect(16, 16, 224, 220);
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(128, 110, 34, 0, 7); g.fill();
  g.beginPath(); g.ellipse(128, 236, 70, 64, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#555'; g.font = '500 24px "Archivo", system-ui, sans-serif'; g.fillText('hello!', 92, 276);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function Polaroid({ onOpen }: { onOpen: () => void }) {
  const t = useMemo(polaroidTexture, []);
  return (
    <Interactive id="polaroid" position={[-0.62, DESK_Y, 0.24]} rotation={[0, 0.5, 0]} onActivate={onOpen} lift={0.01}>
      <mesh position={[0, 0.045, 0]} rotation={[-0.35, 0, 0]} castShadow>
        <boxGeometry args={[0.075, 0.088, 0.002]} />
        <meshStandardMaterial attach="material-0" color="#FFFDF8" /><meshStandardMaterial attach="material-1" color="#FFFDF8" />
        <meshStandardMaterial attach="material-2" color="#FFFDF8" /><meshStandardMaterial attach="material-3" color="#FFFDF8" />
        <meshStandardMaterial attach="material-4" map={t} roughness={0.7} /><meshStandardMaterial attach="material-5" color="#FFFDF8" />
      </mesh>
      <mesh position={[0, 0.006, -0.012]} material={M.ink}><boxGeometry args={[0.03, 0.012, 0.03]} /></mesh>
    </Interactive>
  );
}

/* ---------------------------------------------------------------- books */
export function Books() {
  const stack = [[M.book1, 0.026, 0.2, 0.05], [M.book2, 0.022, 0.19, -0.04], [M.book3, 0.02, 0.18, 0.1]] as const;
  let y = 0;
  return (
    <group position={[0.64, DESK_Y, -0.24]}>
      {stack.map(([m, h, w, r], i) => {
        const el = <RoundedBox key={i} args={[w, h, 0.14]} radius={0.003} smoothness={2} position={[0, y + h / 2, 0]} rotation={[0, r, 0]} material={m} castShadow receiveShadow />;
        y += h; return el;
      })}
    </group>
  );
}
