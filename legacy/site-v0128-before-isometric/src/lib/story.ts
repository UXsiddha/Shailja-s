/* A tiny message line from the page to Shailja's avatar (0127): sections and cards tell her what the
 * visitor is doing (hovering a project, the contact links) and she reacts and says something. */
import type { Avatar, Mood } from './avatar';

export type Cue =
  | { kind: 'card'; id: string; el: HTMLElement }
  | { kind: 'love'; el?: HTMLElement }
  | { kind: 'leave' }
  | { kind: 'mood'; mood: Mood; ms?: number; say?: string };

const subs = new Set<(c: Cue) => void>();
export const cue = (c: Cue) => subs.forEach(f => f(c));
export const onCue = (f: (c: Cue) => void) => { subs.add(f); return () => { subs.delete(f); }; };

/* Shailja's avatar, for the parts of the page that play with her (the hero's butterflies):
   her picture's box on screen, her controls, and how far she has gone into the corner (0 to 1) */
export const her: { el: HTMLElement | null; avatar: Avatar | null; docked: number } = { el: null, avatar: null, docked: 0 };
