# 0124: sticker preloader, no mono subtext, glass nav and sections, and Sunny the sunflower guide

**Date:** 2026-12-08
**Asked:**
- "have a preloader like this taking this as a refernce: https://motionsites.ai/design/sticker-type"
- (the hero's monospaced subtext) "remove any such text or typo style"
- "add a tiny tiny chatbot as well with a cute sunflowwer mascot, helping to to navigate the portoflio, also add nav bar and make glassporhic, also make other sections glassmorphic as well, have work section, experience about me and lets connect"

## Preloader (`Preloader.tsx`, `lib/stickers.ts`)
- **The reference's mechanics:** a counter to 100 on a warm off-white screen, stickers popping onto a ring round it as it climbs, then gathering into a row before the page shows.
- **Ours:**
  - a Playfair counter with "loading" in sage italic, and 14 die-cut stickers on a slowly turning ring;
  - at 100 they gather into a row and the screen lifts away upwards;
  - the hero starts typing as it lifts (`intro` promise in `lib/scroll.ts`), and the page is held still until then.
- **The stickers are our own drawings, nothing copied:**
  - real-looking sunflowers from the hero's own painter (`paintSunflower`, now exported from `garden.ts`);
  - a bud, leaves, a pencil, a pen nib, a code chip and a bulb;
  - a phone showing the Usage Summary screen;
  - a sticky note, a cursor and a swatch in the site's colours.

  Each has a white die-cut edge and a baked shadow.
- **Timing:** the count follows real loading (fonts and page) with a 1.9 s minimum, and stops waiting after 6 s.
- **Reduced motion:** no preloader.
- It shows on every load.

## Removed
- **The hero's two lines of DM Mono subtext.** DM Mono is gone from the site, and the cursor label on the work cards is now Inter. Saved in `legacy/hero-v0123-with-subtext/`.

## Glass (`sections.css` → Glass)
- **The wash:** a soft wash of sunflower gold, leaf and sage drifts slowly behind the page (`.wash`, transforms only). Glass needs something behind it to frost.
- **The panels:** translucent white, backdrop blur 22 px with saturate, a bright rim, a lit top edge and a soft float. The blur is never animated.
- **Fallbacks:** a solid panel under `prefers-reduced-transparency` and where `backdrop-filter` isn't supported.

## Sections
- **Nav** (`Nav.tsx`): a glass pill at the top with the name and Work, Experience, About me and Let's connect. The section in view is marked, and links glide there. It drops in after the preloader.
- **Work:** the 0123 panel, now glass.
- **Experience** (`Experience.tsx`): a glass panel of roles. Bajaj Finserv Health and its line come from existing copy; everything else is a dashed placeholder.
- **About me** (`About.tsx`): a glass panel with a `[Your photo]` frame, "Product designer at Bajaj Finserv Health", the two bio paragraphs from the previous site's About, the tools as glass chips, and the `[aside]` placeholder.
- **Let's connect** (`Ending.tsx`): a glass card replacing the sage "contact" block. The heading "let's connect" unsquashes on scroll, and email and LinkedIn are placeholder chips.

## Sunny (`Sunny.tsx`)
- **The mascot:** a tiny sunflower with a face (blinks, bobs, petals turning slowly) in the bottom right corner.
- **The chat:** click it for a small glass chat with a hello, chips for the four sections, and a box to type in.
- **How it answers:** it is scripted, with no AI and nothing sent anywhere. Typed words are matched to a section or project (`content.ts` → `guide.keys`), the answer is built from facts already on the site, and the page glides there; a project with a case study also opens it.
- **Keys and motion:** Escape closes it. Under reduced motion it sits still.

## Saved
- `legacy/site-v0124-before-glass/`
- `legacy/hero-v0123-with-subtext/`
