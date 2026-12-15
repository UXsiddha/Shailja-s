# 0014 — About is a room: guest card + a 3D shelf of stories

- **Date:** 2026-11-18
- **Status:** Superseded by 0019 (reverted) (replaced the notebook/scrapbook About page; 0001 still holds for the hero)

## Context
Brief: an About page that feels like visiting Shailja's space — the welcome, guest card and
discovery play of muhraufan.com, and the warm 3D shelf room of juliamoresco.com.br — without copying
either. (muhraufan.com is blocked by the office web filter; it was studied from a text extraction.)

## Decision
- **Three levels.** Introduction (greeting, line, support, four small details, status line) with a
  postcard **guest card** beside it → **the shelf** (main experience) → earlier discoveries + closing.
- **WebGL here only.** react-three-fiber/drei (already installed) render the room; `AboutPage` is
  lazy-loaded, so the homepage bundle has no three.js (About chunk ≈ 234 KB gzip). `frameloop="demand"`:
  no frames are drawn while nothing moves.
- **Composition is ours, palette is the brief's:** deep warm brown, mustard. A long low bench, an arched
  niche (the lamp lives in it and lights it), an open box, a floating plank with frames and a trailing
  pothos, a corkboard. Desktop and phone have separate layout tables (`components/about/layout.ts`).
- **Objects are the hero's paper cut-outs** (`public/assets/about/*.webp`, captured from the hero
  SVGs) standing on the shelves, lit and shadowed by the room. Books, frames, cork notes and the plant
  are geometry (books and leaves are instanced: one draw call each).
- **One list drives everything:** `aboutPage.shelf` in `content.ts` feeds the scene, the "Everything on
  the shelf" list (the keyboard/screen-reader path), the counter, hints and earlier discoveries.
- **Interactions:** hover lifts + names the object; click moves the camera to it and opens its story
  (side panel on desktop, draggable bottom sheet on phones); Esc / ✕ / clicking empty space returns.
  Lamp toggles a real light; the plane flies one lap. Shuffle opens an undiscovered object (never moves
  things). Hints mark unopened objects. Discoveries persist in localStorage.
- **Guest card:** message, signature pad (Clear), from/to, Post it. **No backend**: notes are kept in the
  visitor's browser only, and the card says so before and after posting.
- **No invented content (0007):** stories reuse existing notes; everything else is a `[placeholder]`;
  frames show "photo to supply" slots.
- **Scroll:** native scroll + framer `useScroll` (the site's existing scroll system); the camera drifts
  slightly with scroll progress; the entrance runs once.

## Consequences
- Tea and the lighter are list-only on phones.
- Swiftshader-rendered screenshots verify layout; real-GPU frame timing still to be checked on a phone.
- To add an object: an entry in `aboutPage.shelf`, a cut-out in `public/assets/about/`, and a position
  in both layouts.
