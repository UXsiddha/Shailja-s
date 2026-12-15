import { useRef, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type { Group } from 'three';
import { Spring } from '../lib/spring';
import { store } from '../lib/store';
import { sfx } from '../lib/sound';

/* Wraps a 3D object so it behaves like a button:
 *  - hover: lifts slightly (critically damped spring), cursor + label
 *  - pointer-down: sinks immediately (feedback on press, not release)
 *  - release over the same object: commits the action
 * Every action here also has a visible DOM equivalent elsewhere. */
export const labels: Record<string, string> = {
  monitor: 'Monitor — selected work',
  notebook: 'Notebook — about me',
  lamp: 'Desk lamp — switch the light',
  headphones: 'Headphones — sound on / off',
  note: 'Sticky note — say hi',
  mug: 'Coffee — take a sip',
  plant: 'Plant — say hello',
  polaroid: 'Polaroid — about me',
};

type Props = {
  id: string;
  children: ReactNode;
  onActivate?: (e: ThreeEvent<PointerEvent>) => void;
  lift?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
};

export function Interactive({ id, children, onActivate, lift = 0.012, position, rotation }: Props) {
  const ref = useRef<Group>(null);
  const hover = useRef(new Spring(0, 0.3, 1));
  const press = useRef(new Spring(0, 0.16, 1));
  const down = useRef<{ x: number; y: number } | null>(null);

  useFrame((_, dt) => {
    const h = hover.current, p = press.current;
    const a = h.step(dt), b = p.step(dt), moving = a || b;
    if (!ref.current || (!moving && h.value === 0 && p.value === 0)) return;
    ref.current.position.y = (position?.[1] ?? 0) + lift * h.value - lift * 0.6 * p.value;
    const s = 1 + 0.02 * h.value - 0.03 * p.value;
    ref.current.scale.setScalar(s);
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    hover.current.set(1);
    store.set({ hovered: id });
    document.body.style.cursor = 'pointer';
    sfx('tick');
  };
  const out = () => {
    hover.current.set(0); press.current.set(0); down.current = null;
    if (store.get().hovered === id) store.set({ hovered: null });
    document.body.style.cursor = '';
  };

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      onPointerOver={over}
      onPointerOut={out}
      onPointerDown={e => { e.stopPropagation(); down.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY }; press.current.set(1); sfx('press'); }}
      onPointerUp={e => {
        e.stopPropagation(); press.current.set(0);
        const d = down.current; down.current = null;
        // a drag (look-around) is not a click: ~8px hysteresis
        if (d && Math.hypot(e.nativeEvent.clientX - d.x, e.nativeEvent.clientY - d.y) < 8) { store.discover(id); onActivate?.(e); }
      }}
    >
      {children}
    </group>
  );
}
