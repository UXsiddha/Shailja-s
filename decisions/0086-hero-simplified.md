# 0086 — Hero simplified: no blob or lens, three objects, a quieter atmosphere

**Context.** The brief: the hero feels cluttered. Simplify; don't redesign.
- Remove the blob-tracking interaction and its effects.
- Keep only 2–3 objects and remove butterflies and other distractions.
- Fix the muddy, banded background while keeping light-to-dark.
- Restore hierarchy (headline first, softer support line, simple CTAs).
- Give the headline breathing room, and keep objects at the edges, never over text, the nav or the buttons.

**Decision**
- **Removed:**
  - the cursor blob (0083) and the heading lens (0085), since both came from the "blob tracker" briefs; `HeroBlob.tsx` and `HeroLens.tsx` are deleted
  - Rio, the lamp, the tools stack and the green tea from the hero
- **Kept:** three real 3D renders of one kind: the Gwalior phone, the passport and peach iced tea.
  - They sit at the edges and float gently with slight depth parallax.
  - Checked by measuring their boxes against each text line, the buttons, the support text and the nav at 1440, 1280, 1024, 820, 390 and 360: no overlaps.
- **Butterflies.** They keep the rest of the page and fade out only while the hero is in view (`html[data-hero="in"]`).
- **Background** (`.hx-dusk`).
  - A soft light from above, then a long fall into a muted slate-blue near the bottom of the hero.
  - The gradient uses eased stops, so there are no visible bands, and real colours rather than grey darkening, so there is no mud. The peak is at .56 opacity.
  - It releases over the last 16% so the join with Work reads as haze. A 5% grain dithers it.
  - Night theme: a gentle deepening only. Warm mode: none.
- **Hierarchy.**
  - The headline is the same face and accent, at `clamp(50px, min(9.4vw, 16svh), 158px)` with leading 1 and tracking −.04em, and has more space above.
  - The support line is at ink 62% and 16–18.5px, balanced over two lines.
  - The buttons are unchanged.
- **Unchanged.** Navigation, theme toggle, typography system, Work and every other section.

**Note.** The lamp was the only trigger for warm mode. With it gone from the hero, warm mode has no way in (its styles remain).

**Previous hero.** `legacy/hero-v12-art-lens/`.
