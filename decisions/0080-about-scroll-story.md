# 0080 — About as a scroll story (after karolortyl.com/about)

**Context.** The brief: "how I would want the about page to come", with karolortyl.com/about as the reference.

The reference was captured in a real browser, scrolled through. It is a four-beat scroll story:
1. an arched, warped display line with a "keep scrolling" marquee
2. a full-bleed personal photo, the line continuing on torn black paper, and a halftone cut-out of the person
3. short statements lighting up one by one
4. "I believe…" lines set inside a cut-out photo scene, then contact

**User's choices**
- Rebuild About as the scroll story.
- Use Rio and the hero objects until real photos arrive.

**Decision** (`components/AboutStory.tsx`; copy in `content.ts` → `aboutPage.story`; styles in home.css "About as a scroll story")
1. **Opener.** "MORE THAN PIXELS" on an SVG `textPath` arc, in Libre Franklin 720.
   - The real text is in a visually hidden `h1`.
   - A "keep scrolling" marquee and an accent arrow sit below it.
2. **Collage.** Pinned and scrubbed by scroll.
   - The full-bleed photo slot fades in. Until `story.photo` is set, it is a marked placeholder.
   - "Curious by nature, / designer by choice." arrives on two strips of torn dark paper. The paper is fixed dark with off-white ink in both themes.
   - The Rio illustration and the mug pop in. They are `inert` copies, so there are no duplicate buttons and no warm-mode toggle.
3. **Statements.** Six of her own lines, each lit as it crosses the middle of the screen. The minimum opacity is .3.
4. **Beliefs.** Pinned. "I believe", then the three craft notes one per step, beside the lamp and Rio.
5. **Closing.** "Say hello." is unchanged.

**Copy.** Every line comes from copy already on the site.
- The opener and the torn-paper line are the page's two existing headlines. They are marked DRAFT in `content.ts` for approval.
- No biography was invented.

**Motion**
- Pinning is CSS sticky in `svh`-tall sections.
- Scrubbing uses framer `useScroll`, the same as ProjectShowcase, and works with Lenis.
- Reduced motion: no pinning or scrubbing; every beat shows in order.

**Kept and removed**
- `?still=capture|export` still renders the archive scene for `scripts/capture-stills.mjs`. This was checked.
- The journal and craft sections are removed. They are saved in `legacy/about-v0061-journal/`, and their CSS is left in place.
- The old sticker renders in `public/assets/about/` are no longer used here.

**Verified**
- Viewports: 1440×900 and 390×844.
- Themes: day and night, plus reduced motion.
- Eleven scroll positions per run.
- No horizontal overflow and no page errors.
