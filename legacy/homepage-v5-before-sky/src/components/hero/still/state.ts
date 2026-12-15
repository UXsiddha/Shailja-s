/* Shared, mutable state between the DOM slots (main bundle) and the lazy 3D still life.
 * Slots write pointer/hover state; the 3D scene reads it every frame it renders. No React state. */
export type StillId = 'phone' | 'green' | 'passport' | 'photo' | 'peach';
export const STILL_IDS: StillId[] = ['phone', 'green', 'passport', 'photo', 'peach'];

export type StillObjState = { hover: boolean; held: boolean; nx: number; ny: number; idleAt: number; pokeAt: number };
export const stillState: Record<StillId, StillObjState> = Object.fromEntries(
  STILL_IDS.map(id => [id, { hover: false, held: false, nx: 0, ny: 0, idleAt: -1e9, pokeAt: -1e9 }]),
) as Record<StillId, StillObjState>;

let wakeFn: (() => void) | null = null;
let until = 0, raf = 0;
export const setStillWake = (fn: (() => void) | null) => { wakeFn = fn; };
/** ask the (on-demand) 3D canvas to render, now and for `ms` more milliseconds */
export function wakeStill(ms = 0) {
  if (!wakeFn) return;
  wakeFn();
  until = Math.max(until, performance.now() + ms);
  if (ms && !raf) {
    const loop = () => { wakeFn?.(); raf = performance.now() < until ? requestAnimationFrame(loop) : 0; };
    raf = requestAnimationFrame(loop);
  }
}

export function canUse3D() {
  if (typeof window === 'undefined') return false;
  if (new URLSearchParams(location.search).get('still') === 'static') return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches || innerWidth <= 760) return false;
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}
