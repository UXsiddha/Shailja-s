/* A tiny message line from the page to Shailja (0127; her picture, unchanged, since 0129): sections and
 * cards tell her what the visitor is doing (hovering a project, the contact links) and she leans that
 * way and says something. */

export type Cue =
  | { kind: 'card'; id: string; el: HTMLElement }
  | { kind: 'love'; el?: HTMLElement }
  | { kind: 'leave' }
  | { kind: 'say'; text: string };

const subs = new Set<(c: Cue) => void>();
export const cue = (c: Cue) => subs.forEach(f => f(c));
export const onCue = (f: (c: Cue) => void) => { subs.add(f); return () => { subs.delete(f); }; };

/* Shailja on the page (0129): her picture's box, for the parts of the page that need to know where she is */
export const her: { el: HTMLElement | null } = { el: null };
