/* Where Shailja (the companion, Companion.tsx) should be and what she says (0134). The journey drives her
 * along the trail while it is on screen (`lead`); otherwise she docks at the side of whatever section you
 * are reading and talks about it. */
export type Face = 'smile' | 'laugh' | 'surprised' | 'wink' | 'skeptical' | 'thinking' | 'shy' | 'sad' | 'sleepy' | 'neutral';
type Lead = { x: number; y: number } | null;
const subs = new Set<(s: { say: string; face: Face; talk: number }) => void>();
export const companion = {
  lead: null as Lead,              // screen point she stands on (journey), or null to dock
  say: '', face: 'smile' as Face, talk: 0,
  tell(say: string, face: Face = 'smile') {
    if (say === this.say) return;
    this.say = say; this.face = face; this.talk++;
    subs.forEach(f => f({ say, face, talk: this.talk }));
  },
  on(f: (s: { say: string; face: Face; talk: number }) => void) { subs.add(f); return () => { subs.delete(f); }; },
};
