# 0126: liquid glass, pixel Sunny and role icons, butterflies round the hero

**Date:** 2026-12-08
**Asked:**
- "on the homepage hero text i want butterflies to move aorund like this: https://motionsites.ai/design/organic-odyssey"
- "i need the masscot chat to be a pixel character, same goes for the hero section text: a product designer, vibe code and curious thinker icons"
- "have liquid glass sections instead of galssmorphic"

## Liquid glass (`lib/liquid.ts`, `sections.css` → Liquid glass)
- **The refraction:** each `.glass` element gets its own SVG displacement map, drawn for its size and corner radius. It bends the backdrop inwards in a band along the rim, like a thick lens, and is used in `backdrop-filter` (`url(#lgN) blur(1.2px) saturate brightness`).
- **The surface:** a light fill, a specular rim lit top left and bottom right, an inner glow and a float.
- **The dot grid:** a faint grid now sits on the page's wash, so the bending can be seen as panels scroll over it.
- **Other browsers:** Chromium only. Safari and Firefox keep a light frosted glass with the same rim.
- **Fallbacks:** reduced transparency gives solid panels.

## Pixel art (`Pixel.tsx`)
- **Sunny** is a 20 × 20 pixel sunflower with a face. It hops a pixel at a time and blinks in two frames.
- **The role icons** (pen nib, `</>`, bulb) are 12 × 12 pixel icons and still glitch (`Glitch.tsx`). Their idle motion is a one-pixel hop in steps.

## Butterflies (`lib/butterflies.ts`)
- **The reference** was a dark video whose butterflies weren't visible in captures, so the behaviour is our own: three or four butterflies (a monarch, a brimstone and a blue, drawn here) wander round the line of type with their wings flapping in perspective.
- **Landing:** every so often one lands on an open sunflower (`garden.ts` → `openHeads`), rests a few seconds slowly opening and closing its wings, then takes off.
- **The pointer:** a pointer coming close startles them away.
- **Timing:** they start once the line has typed and pause off screen. There are none under reduced motion.

## Saved
- `legacy/site-v0125-before-liquid/`
