import { useSyncExternalStore } from 'react';

/* Tiny global store (no extra dependency). */
export type Theme = 'day' | 'night';
type State = {
  theme: Theme;
  sound: boolean;
  chapter: string;
  /** false while the splash is up; entrances wait for it. */
  introDone: boolean;
  /** the lamp: on = the whole site switches to warm mode (decision 0032). Either lamp — hero or desk — flips it. */
  warm: boolean;
};

let state: State = { theme: 'day', sound: false, chapter: 'hello', introDone: false, warm: false };
const subs = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<State>) { state = { ...state, ...patch }; subs.forEach(f => f()); },
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
};

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(store.subscribe, () => sel(state), () => sel(state));
}
