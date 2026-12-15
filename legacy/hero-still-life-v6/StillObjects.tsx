import { lazy, Suspense, useEffect, useState, type RefObject } from 'react';
import { HeroObject, Zone } from './ObjectCanvas';
import { canUse3D, stillState, wakeStill, STILL_IDS, type StillId } from './still/state';
import { sfx } from '../../lib/sound';
import { useStore } from '../../lib/store';

const StillLife = lazy(() => import('./still/StillLife'));

/* The five belongings in the hero (decision 0056). Each one is a slot in the existing object layout
 * (HeroObject: placement per breakpoint, scroll drift, entrance). On a desktop with a fine pointer the slots are
 * tracked by one lazy-loaded WebGL still life; everywhere else — touch, small screens, reduced motion, no WebGL —
 * the slot shows a still rendered from that same scene (public/assets/still/*.webp). */

type Def = { id: StillId; zone: 'above' | 'below'; label: string; order: number; drift: [number, number]; spin: number; from: 'top' | 'left' | 'right' | 'bottom' };
const DEFS: Def[] = [
  { id: 'green', zone: 'above', label: 'Green tea in a clear glass, on a cork coaster', order: 2, drift: [160, -120], spin: 4, from: 'right' },
  { id: 'passport', zone: 'above', label: 'An Indian passport', order: 3, drift: [200, -40], spin: -5, from: 'right' },
  { id: 'peach', zone: 'below', label: 'A glass of peach iced tea', order: 4, drift: [-200, 120], spin: -4, from: 'left' },
  { id: 'phone', zone: 'below', label: 'A phone in a case printed “GWALIOR 0 KMS AWAY”', order: 1, drift: [140, 160], spin: 5, from: 'bottom' },
  { id: 'photo', zone: 'below', label: 'A photograph of Rio, my dog', order: 5, drift: [40, 200], spin: 6, from: 'bottom' },
];

function Slot({ d, slot, live }: { d: Def; slot: RefObject<HTMLDivElement>; live: boolean }) {
  const s = stillState[d.id];
  const [poked, setPoked] = useState(false);
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    s.nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    s.ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    wakeStill();
  };
  return (
    <HeroObject id={`st-${d.id}`} order={d.order} depth={0.6} drift={d.drift} spin={d.spin} from={d.from} draggable={false}>
      <div ref={slot} className={`still still--${d.id}${poked ? ' is-poked' : ''}`}>
        <img className="still__img" src={`/assets/still/${d.id}.webp`} alt="" draggable={false} decoding="async" loading="lazy" style={live ? { visibility: 'hidden' } : undefined}
          onError={e => { e.currentTarget.style.visibility = 'hidden'; }} />
        <button type="button" className="still__hit" aria-label={d.label}
          onPointerEnter={e => { if (e.pointerType === 'mouse') { s.hover = true; move(e); } }}
          onPointerMove={e => { if (e.pointerType === 'mouse') move(e); }}
          onPointerLeave={() => { s.hover = false; s.nx = s.ny = 0; wakeStill(); }}
          onFocus={() => { s.hover = true; wakeStill(); }} onBlur={() => { s.hover = false; wakeStill(); }}
          onClick={() => { s.pokeAt = performance.now(); wakeStill(); sfx('pop'); setPoked(true); window.setTimeout(() => setPoked(false), 900); }} />
      </div>
    </HeroObject>
  );
}

export default function StillObjects({ hero, away, zone }: { hero: RefObject<HTMLElement>; away: boolean; zone: 'above' | 'below' }) {
  void hero;
  heroAway = away;
  const slots = useSlots();
  const live = useLive();
  return (
    <Zone name={zone}>
      {DEFS.filter(d => d.zone === zone).map(d => <Slot key={d.id} d={d} slot={slots[d.id]} live={live.ready} />)}
      {zone === 'below' && live.enabled && (
        <Suspense fallback={null}><StillLife slots={slots} away={away} onReady={live.done} /></Suspense>
      )}
    </Zone>
  );
}

/* slots and readiness are shared by both zones (module-level, created once) */
const slotRefs = Object.fromEntries(STILL_IDS.map(id => [id, { current: null }])) as unknown as Record<StillId, RefObject<HTMLDivElement>>;
function useSlots() { return slotRefs; }
const liveSubs = new Set<() => void>(); let liveReady = false; let heroAway = false;
function useLive() {
  const [enabled] = useState(canUse3D);
  const [ready, setReady] = useState(liveReady);
  const introDone = useStore(st => st.introDone);
  useEffect(() => { const f = () => setReady(true); liveSubs.add(f); return () => { liveSubs.delete(f); }; }, []);
  // the entrance and the pointer parallax move the slots; keep frames coming while they do
  useEffect(() => { if (introDone && enabled) wakeStill(3200); }, [introDone, enabled]);
  useEffect(() => {
    if (!enabled) return;
    const on = () => { if (!heroAway) wakeStill(900); };
    addEventListener('scroll', on, { passive: true }); addEventListener('pointermove', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('pointermove', on); removeEventListener('resize', on); };
  }, [enabled]);
  return { enabled, ready, done: () => { liveReady = true; liveSubs.forEach(f => f()); } };
}
