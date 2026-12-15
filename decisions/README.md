# Decisions

One file per design or engineering decision for the portfolio homepage, newest last.
Each says what was decided, why, and what it costs. Add a new file rather than
rewriting an old one; if a decision is reversed, write a new one and mark the old
one **Superseded by NNNN**.

| # | Decision | Date | Status |
|---|----------|------|--------|
| [0001](0001-hero-dom-svg-not-webgl.md) | Hero objects are DOM/SVG with CSS 3D, not a WebGL scene | 2026-11-16 | Accepted · amended by 0026 (WebGL meadow backdrop) |
| [0002](0002-centred-introduction.md) | Introduction sits at the visual centre; objects ring it | 2026-11-16 | Accepted |
| [0003](0003-floating-pill-navigation.md) | One floating pill nav: monogram · links · "Let's talk" | 2026-11-16 | Accepted |
| [0004](0004-work-as-pastel-canvases.md) | Work is a two-column grid of pastel canvases; detailed showcase removed from home | 2026-11-16 | Superseded by 0020 |
| [0005](0005-palette.md) | Warm off-white, near-black and four pastel surfaces | 2026-11-16 | Accepted |
| [0006](0006-fewer-objects-on-mobile.md) | Phones show Rio, flight, passport, Gwalior sign (+ tea) | 2026-11-16 | Superseded by 0031 |
| [0007](0007-no-invented-content.md) | No invented facts: placeholders are visibly marked | 2026-11-16 | Accepted |
| [0008](0008-projects-from-existing-portfolio.md) | Projects 03 Diabetes Care and 04 Claim Reimbursement added from the live site | 2026-11-16 | Accepted |
| [0009](0009-sections-from-existing-portfolio.md) | Clarity, How I work, About/Experience/Contact copy from the live site | 2026-11-16 | Accepted |
| [0010](0010-remove-ai-slop.md) | Remove generic AI-template tells (washes, grain, glass, glitch, pills, tilt, fake sketch) | 2026-11-16 | Accepted · glass + tilt reversed by 0026 |
| [0011](0011-splash-entrance-transitions.md) | Splash, gated hero entrance, masked heading reveals, screen wipes | 2026-11-16 | Accepted |
| [0012](0012-loader-experience-performance.md) | Real-progress loader, Clarity removed, vertical Experience, performance pass | 2026-11-16 | Accepted · partly superseded by 0015 |
| [0013](0013-mobile-hero-one-screen.md) | Phone hero fits one screen; object zones share the leftover height | 2026-11-18 | Accepted |
| [0014](0014-about-room-webgl.md) | About is a room: guest card + 3D shelf of stories (WebGL on About only) | 2026-11-18 | Superseded by 0019 |
| [0015](0015-gsap-scrolltrigger-scroll-motion.md) | GSAP ScrollTrigger drives scroll-linked motion via data attributes | 2026-11-18 | Accepted |
| [0016](0016-thinking-in-motion.md) | "Thinking in Motion": six live experiments inside Work | 2026-11-18 | Superseded by 0018 |
| [0017](0017-motion-review.md) | Motion review: one entrance per element, no title drift, loops pause off screen | 2026-11-18 | Accepted |
| [0018](0018-remove-thinking-in-motion.md) | Thinking in Motion removed (archived in legacy/motion-lab) | 2026-11-18 | Superseded by 0026 |
| [0019](0019-revert-about-page.md) | About page reverted to the notebook version (3D room archived) | 2026-11-18 | Superseded by 0023 |
| [0020](0020-work-editorial-gallery.md) | Work as an editorial gallery: grid lines, staged previews, italic titles | 2026-11-18 | Accepted |
| [0021](0021-simpler-home-about.md) | Homepage About simplified: heading, statement, facts, one link | 2026-11-18 | Superseded by 0026 |
| [0022](0022-hero-composition-motion.md) | Hero: composed frame, editorial type, choreographed entrance, idle life, drag lean, dot-matrix exit | 2026-11-18 | Accepted |
| [0023](0023-about-desk-journal.md) | About is a desk: paper-cut portrait, hero objects, a 3D page-turn journal | 2026-11-18 | Accepted |
| [0024](0024-hero-typographic-statement.md) | Hero: typographic statement that unfolds; six-tool stack pops out | 2026-11-18 | Accepted |
| [0025](0025-testimonials-paper-notes.md) | Testimonials: one note at a time on a stack of paper | 2026-11-18 | Accepted |
| [0026](0026-sunset-meadow-world.md) | One sunset-meadow world: OriginKit meadow hero, scroll atmosphere, selective glass, Motion + desk back on home | 2026-11-18 | Accepted · Motion part reversed by 0027 |
| [0027](0027-remove-thinking-in-motion-again.md) | Thinking in Motion removed from the homepage again (archived in legacy/motion-lab) | 2026-11-18 | Accepted |
| [0028](0028-about-world-interactions.md) | About world: passport/boarding pass split, tool cards, spotlight, loose note, email note, way on | 2026-11-18 | Accepted |
| [0029](0029-revert-sunset-meadow.md) | Reverted to the pre-meadow version (meadow kept in legacy/homepage-v4-meadow) | 2026-11-18 | Accepted |

Template: copy `_template.md`.
| [0030](0030-hero-signature.md) | Hero: Shailja first — her name as a signature, role, one sentence, "currently" line | 2026-11-18 | Accepted |
| [0031](0031-hero-fit-section-transitions.md) | Hero objects fully in frame everywhere, bigger hero type, rise/lift/settle scroll transitions | 2026-11-18 | Accepted |
| [0032](0032-lamp-warm-mode.md) | The lamp switches the whole site to warm mode (palette, lamplight, colour crossfade) | 2026-11-18 | Accepted |
| [0033](0033-smooth-scroll.md) | Smooth scrolling with Lenis on GSAP's ticker; tighter scrubs; hero mask → transform | 2026-11-18 | Accepted |
| [0034](0034-playable-hero-text.md) | Playable hero text: lifting signature, drawn annotations, design-frame & terminal tags, untangle | 2026-11-18 | Accepted |
| [0035](0035-seamless-hero-to-work.md) | No seam between hero and Work: one shared paper + grid layer, wash overlays removed | 2026-11-18 | Accepted |
| [0036](0036-simple-tags-hover-pop.md) | Simple role pills, hover pop on everything in the hero, annotations write themselves in | 2026-11-18 | Accepted |
| [0037](0037-footer-draw-a-flower.md) | Footer: Let's connect + "draw me a little flower" canvas (local only, PNG download) | 2026-11-18 | Accepted |
| [0038](0038-lamp-light-breeze-chime-mug.md) | Lamp lights the whole hero; breeze with leaves, wind chime, green-tea mug | 2026-11-18 | Accepted |
| [0039](0039-hints-on-demand-natural-leaves.md) | Annotations appear on hover/focus/tap only; natural leaf flight, more leaves | 2026-11-18 | Accepted |
| [0040](0040-signature-loader.md) | Loader writes her signature with real progress; sheet lifts away (transform) | 2026-11-18 | Superseded by 0041 |
| [0041](0041-flight-loader-back-leaves-always.md) | Flight-route loader restored with transform-only motion; leaves drift with or without the lamp | 2026-11-18 | Accepted |
| [0042](0042-signature-hover-no-instructions.md) | Signature lifts as one piece on hover; all instruction text removed from the hero | 2026-11-19 | Accepted |
| [0043](0043-interactions-on-the-content.md) | No hints: name flourish, letters drift on hover, frame/code role pills, passport peek, tool tilt | 2026-11-19 | Accepted |
| [0044](0044-hero-type-alignment.md) | Hero introduction on one centre line: balanced name, equal pills, "hello" over the first letter | 2026-11-19 | Accepted |
| [0045](0045-footer-garden-island.md) | Footer garden: illustrated island, draw + Plant onto it (session only), flower gallery | 2026-11-19 | Accepted |
| [0046](0046-hero-composed-introduction.md) | Introduction composed: clamp()-based signature size, one rhythm unit, two-line statement, oval clear | 2026-11-19 | Accepted |
| [0047](0047-garden-world-planting-sequence.md) | Garden as a botanical world; taped pad; planting sequence (soil, stem, leaves, bloom); specimen gallery | 2026-11-19 | Accepted |
| [0048](0048-hero-editorial-left-aligned.md) | Hero introduction left-aligned and editorial: sans label, gradient signature, larger two-line description | 2026-11-19 | Accepted |
| [0049](0049-footer-three-columns.md) | Footer as one grid: contact · garden · card (30/42/28), two columns on tablet, stacked on phones | 2026-11-19 | Accepted |
| [0050](0050-hero-centred-larger-signature.md) | Hero centred again with a much larger signature; objects moved clear of the text | 2026-11-19 | Accepted |
| [0051](0051-hero-statement-typeset.md) | Hero statement as a two-line editorial line (≈43px); oval hugs "thoughtful", redraws on hover; Work subtext removed | 2026-11-19 | Accepted |
| [0052](0052-about-simplified.md) | About simplified: label, headline, short intro + details; paper-cut portrait with 3 artefacts; journal retired | 2026-11-19 | Accepted |
| [0053](0053-about-preview-homepage.md) | Homepage About is a short preview with "Get to know me →" to /about; details grid removed | 2026-11-19 | Accepted |
| [0054](0054-about-page-personal-corner.md) | /about as a personal corner: opening, "Outside the pixels" board, designer narrative, say hello; 1440 layout system | 2026-11-19 | Accepted |
| [0055](0055-sunlit-atmosphere-layer.md) | Sunlit atmosphere layer: drifting leaf shadows and proximity-shy butterflies, site-wide, additive | 2026-11-19 | Accepted |
| [0056](0056-hero-3d-still-life.md) | Hero objects become a 3D still life of five belongings (phone, green tea, passport, Rio print, peach tea): one lazy on-demand canvas, Views in the existing layout, rendered stills as fallback | 2026-11-19 | Accepted |
| [0057](0057-leaf-shadows-rework.md) | Leaf shadows reworked: one upper-left sun, botanical silhouettes, slow per-layer clocks, gentle breezes, px/vw sizing | 2026-11-19 | Accepted |
| [0058](0058-about-shailja-irl.md) | About becomes "Shailja, IRL": one sunlit 3D still life of five belongings with captions and click-to-open stories; wide and tall layouts | 2026-11-19 | Accepted |
| [0059](0059-homepage-typography-first.md) | Homepage redesign: Geist display, a typographic hero with inline interactive illustrations, minimal nav, masked line-by-line scroll reveals, restored Thinking in Motion | 2026-11-19 | Accepted |
| [0060](0060-about-glb-composition-dof.md) | About: objects exported to GLB and loaded at runtime, tighter overlapping composition, light depth of field on the furthest object, lighter tablet/phone scene | 2026-11-19 | Accepted |
| [0061](0061-direction-reset-journal.md) | Direction reset: no handwriting, no pastel washes, pills only on primary actions; About becomes a physical journal (real CC0 paper and tape scans, three prints, one typed entry) | 2026-11-19 | Accepted |
| [0062](0062-hero-editorial-serif.md) | Hero as an editorial introduction in Instrument Serif: grey pills, photo slot, case-study previews, one terminal label | 2026-11-20 | Reverted (0064) |
| [0063](0063-dappled-light-butterfly-flight.md) | Dappled light (far crown with sun flecks, per-leaf blur and density, light-grey multiply) and smooth curved butterfly flight with exits and glides, after aarya.wtf | 2026-11-20 | Reverted (0064) |
| [0064](0064-revert-living-shadows-trim.md) | Revert 0062/0063; leaf shadows visibly move, react to the pointer and fade through page/theme changes; Thinking in Motion and the footer garden removed | 2026-11-20 | Accepted |
| [0065](0065-background-light-behind-content.md) | Leaf shadows moved behind all content (z 0, transparent page), fewer/larger/very soft warm clusters, cream glow removed; butterflies with independent 3D wings | 2026-11-21 | Accepted |
| [0066](0066-scroll-sky-hero-deck.md) | A day passes as you scroll (sky canvas, ink follows it, night by the footer); project previews fly from the hero into Work — mechanics after varunkhandelwal.in, in Shailja's own look | 2026-11-25 | Accepted |
| [0067](0067-glass-nav-sky-sweep.md) | Always-on glass nav with a sliding glass pill; buttons sweep the current sky (gradient, sun glow, stars at night) on hover/focus | 2026-11-25 | Accepted |
| [0068](0068-remove-kind-words.md) | Kind words (testimonials) removed from the homepage; component archived, sky re-anchored | 2026-11-27 | Accepted |
| [0069](0069-work-glass-sheet.md) | Work after the reference's My work: glass sheet, Rio peeking over its edge, even 2-col grid of 4:3 previews, small titles, description rises over the screens on hover | 2026-11-27 | Accepted |
| [0070](0070-evening-starts-at-work.md) | Sky anchors moved earlier: the evening visibly begins with the Work scroll (Work 0.42, About 0.74, Experience 0.86) | 2026-11-27 | Accepted |
| [0071](0071-polish-pass-pinned-reel.md) | Polish pass (accent, specific headings, no filler badges, sans meta, tabular nums, loading states, claim tracker preview, embellishments off) + Work as a pinned scroll reel with velocity flux | 2026-11-27 | Accepted |
| [0072](0072-hero-poster-franklin.md) | Hero as a poster after HelloAsso (Franklin Gothic → Libre Franklin 900, left-aligned five-line headline, newspaper masthead rule, support + actions on one row) | 2026-11-27 | Accepted |
| [0073](0073-revert-polish-pass.md) | Checklist polish (0071) reverted; pinned reel and poster hero kept | 2026-11-27 | Accepted |
| [0074](0074-hero-mosaic-arrival.md) | Hero arrival after HelloAsso's motion: a pastel mosaic assembles over the headline and splits line by line to reveal it | 2026-11-27 | Accepted |
| [0075](0075-centred-poster-hero-work-grid-back.md) | Poster hero centred, support + actions centred under it; Work back to the glass two-column grid (pinned reel removed) | 2026-11-30 | Accepted |
| [0076](0076-no-masthead-clean-moon.md) | Hero masthead strip removed; moon redrawn as one clean SVG crescent (the canvas version overfilled a second circle) | 2026-11-30 | Accepted |
| [0077](0077-hero-art-direction.md) | Hero art direction: objects redrawn as one matte illustration language (no sticker borders/gloss), headline 720, softer token-mixed support line | 2026-11-30 | Accepted |
| [0078](0078-experience-card-fan.md) | Experience as a fan of three tilted cards over a centred heading (after hipuku.dev/experiments); hover/focus/tap brings a card forward and draws a doodle | 2026-11-30 | Accepted |
| [0079](0079-theme-transition-accent-roles.md) | Theme switch crossfades (sky eases through dusk); semantic accent tokens — periwinkle-blue lead, amber highlight — applied sparingly | 2026-11-30 | Accepted |
| [0080](0080-about-scroll-story.md) | About rebuilt as a scroll story after karolortyl.com/about: arched opener, pinned collage (photo slot, torn paper, Rio), statements lit one by one, "I believe" beat | 2026-11-30 | Accepted |
| [0081](0081-hero-back-to-centred-geist.md) | Hero reverted to the centred Geist hero from before the poster, with the original objects (poster, mosaic and art-direction pass removed) | 2026-12-01 | Accepted |
| [0082](0082-about-back-to-journal.md) | About reverted to the journal page (scroll story saved in legacy/about-v0080-story) | 2026-12-01 | Accepted |
| [0083](0083-hero-soft-light-blob.md) | Hero: a soft three-layer light that follows the pointer with spring lag, morphs, fades in/out; ambient on touch, still with reduced motion | 2026-12-01 | Accepted |
| [0084](0084-hero-art-directed-rezwanul.md) | Hero art-directed after rezwanul.com: "Part designer. Part builder. Full-time curious.", real 3D renders + working objects floating with depth parallax, light-to-dusk inside the hero | 2026-12-01 | Accepted |
| [0085](0085-hero-heading-lens.md) | Hero heading: a circular magnifying lens follows the pointer (1.22× copy masked to the circle, original masked out inside it); desktop pointer only | 2026-12-01 | Accepted |
| [0086](0086-hero-simplified.md) | Hero simplified: blob and lens removed, three real objects at the edges, no butterflies over the hero, a smooth slate-blue light-to-dusk background, softer support line | 2026-12-01 | Accepted |
| [0087](0087-hero-restored-geist.md) | Hero restored to the centred Geist sentence with inline dog/Figma/lamp/mug and butterflies; "thoughtful" in warm orange; soft deeper blue near the bottom | 2026-12-01 | Accepted |
| [0088](0088-hero-headline-bigger.md) | Hero headline a little bigger, capped by width (no 6th line) and by height (buttons always clear the resting previews) | 2026-12-01 | Accepted |
| [0089](0089-hero-uncover-reveal.md) | Hero entrance: each line uncovered through its masks (clip opens from the bottom, short lift, no fade), then support, then actions, objects last | 2026-12-01 | Accepted |
| [0090](0090-sunflower-field.md) | A pixel-mosaic sunflower field above the footer: hills, hazy far row, mid-field, tall near flowers; spring sway with travelling gusts and a pointer breeze | 2026-12-01 | Accepted |
| [0091](0091-hero-type-walton.md) | Hero headline in Instrument Serif capitals (stand-in for Walton's SerrifCompressed), tight leading, "thoughtful" in orange italic | 2026-12-01 | Accepted |
| [0092](0092-hero-type-reverted.md) | Hero type reverted to Geist (0091 serif removed) | 2026-12-01 | Accepted |
| [0093](0093-sunflower-field-fuller-windier.md) | Sunflower field: ~3× flowers in four depth rows; a continuous rolling breeze plus more frequent gusts | 2026-12-01 | Accepted |
| [0094](0094-sun-bigger-hero-entrance.md) | Sun larger/brighter with a wider halo; hero headline bigger on a wider column (height-capped so the buttons clear the previews); words rise fully through their masks line by line | 2026-12-01 | Accepted |
| [0095](0095-in-full-bloom.md) | IN FULL BLOOM: new site from scratch — particle sunflower, living sky, vandanar-style nav, sunflower field | 2026-12-02 | Accepted · supersedes the homepage decisions before it |
| [0096](0096-editorial-rebuild.md) | Editorial rebuild after vandanar.design: light only, big type, real-screen work cards; supersedes 0095 | 2026-12-02 | Accepted |
| [0097](0097-immersive-dusk-clouds.md) | Immersive cloud journey behind the whole page (ray-marched cloud sea, dusk → night with scroll, light type on dusk) and a cloudfolio-style hero: Anton name, typewriter roles | 2026-12-02 | Accepted |
| [0098](0098-dark-mode-switch-defined-clouds.md) | Dark-mode switch (sun → moon and stars) replaces the Motion switch; night sky with a moon; more defined clouds; the theme follows the clock (dark 5pm–6am) | 2026-12-03 | Accepted |
| [0099](0099-work-stacked-chapters.md) | Work section as stacked full-screen chapters after grail-app.com (tilt in, sink back); "More work" removed | 2026-12-03 | Accepted |
| [0100](0100-volumetric-clouds.md) | Volumetric clouds (animated 3D-noise erosion, vapour lighting, slower glide) replace the lit height field | 2026-12-03 | Accepted |
| [0101](0101-about-purana-qila-scrapbook.md) | About as a walk into Purana Qila (gate → doorway → inner wall) where a scrapbook opens; synthesised Raag Yaman with a music switch | 2026-12-03 | Partly superseded by 0102 (the drawings) |
| [0102](0102-about-photographs.md) | About uses real photographs (Commons, CC BY-SA, credited): gate → mosque through the real doorway → its arch; skies cut out under the live sky; a realistic scrapbook | 2026-12-03 | Refined by 0103 (the wall replaces the mosque and arch) |
| [0103](0103-about-page-wall-clouds.md) | About is its own page (/about) with the music; one entrance, then the wall where a richer scrapbook is set down and filled; clearer, unbroken clouds | 2026-12-04 | Refined by 0104 (clouds) and 0106 (the walk) |
| [0104](0104-clouds-clean-and-sharp.md) | Clouds without grain: two passes (the sky at native resolution up to 4K, the clouds offscreen), temporal supersampling, dynamic resolution | 2026-12-04 | Accepted |
| [0105](0105-boarding-loader.md) | Home opens from a plane's window seat: the shade lifts on the clouds and you fly through the window | 2026-12-04 | Accepted |
| [0106](0106-about-clouds-corridor.md) | About: the qila rises out of the clouds; through the gate, down the arched passage (the reference), to the wall and the scrapbook | 2026-12-04 | Accepted |
| [0107](0107-frontal-gate-smaller-name.md) | The qila straight on from its main gate (new photo); the hero name about 25% smaller | 2026-12-04 | Accepted |
| [0108](0108-fort-whole-above-clouds.md) | The whole fort, centred and never cropped, rising from a continuous cloud layer with clouds on its flanks | 2026-12-04 | Accepted |
| [0109](0109-scrapbook-travel-journal.md) | The scrapbook becomes a six-spread travel journal with page turns, keepsakes that open as memories, and one page at a time on phones | 2026-12-04 | Superseded by 0114 |
| [0110](0110-sunflower-about-no-qila.md) | About drops from the sky into a particle sunflower field; qila, scrapbook, music and loader removed; home About summary; glass CTAs (hero size change undone) | 2026-12-04 | Reverted by 0111 |
| [0111](0111-revert-sunflower.md) | Back to how it was before the sunflower About (loader, home page, qila and journal restored) | 2026-12-04 | Accepted |
| [0112](0112-footer-cloud-bank.md) | Footer ends on a starry navy night with a soft bank of cloud rising from below (our own render, after the reference) | 2026-12-04 | Accepted · cloud image replaced by 0115 |
| [0113](0113-about-sunflower-field-qila-board.md) | About: a particle sunflower field with Purana Qila gathering in it, and a grid-paper board with draggable stickers rising from the middle (qila walk, journal, music removed) | 2026-12-05 | Reverted by 0114 |
| [0114](0114-board-on-the-qila-wall.md) | Back to the clouds and qila walk; the grid-paper board with stickers replaces the scrapbook on the wall | 2026-12-05 | Accepted |
| [0115](0115-footer-sea-of-clouds-photo.md) | Footer cloud bank becomes a real sea of clouds (Commons photo, sky cut out, graded white and blue, credited) | 2026-12-07 | Accepted |
| [0116](0116-tool-stack-drum.md) | Tool stack on home as a turning 3D drum of tiles (Figma, Cursor, Claude, Claude Code, Miro, Notion, Framer, Antigravity) | 2026-12-07 | Accepted |
| [0117](0117-tool-drum-edge-to-edge.md) | Tool drum widened to run edge to edge (24 tiles, wider ring) | 2026-12-07 | Accepted |
| [0118](0118-no-numbered-labels-or-rules.md) | No numbered section labels, rules, divider lines or dashes; tool stack heading removed | 2026-12-07 | Accepted |
| [0119](0119-menu-no-numbers-or-rules.md) | Phone menu: no numbers, no separator lines | 2026-12-08 | Accepted |
| [0120](0120-restart-light-sunflower-hero.md) | Start from scratch: light theme after spencergabor.work, sunflower type-garden hero | 2026-12-08 | Accepted |
| [0121](0121-hero-letterbloom-type-and-motion.md) | Hero: Playfair lowercase line, the brief's glide/caret/boil/hairs, bigger sunflowers | 2026-12-08 | Accepted |
| [0122](0122-sections-after-spencergabor.md) | Glitch icons in the hero; featured carousel, screens grid, contact block and Lenis smooth scroll after spencergabor.work | 2026-12-08 | Carousel and grid superseded by 0123 |
| [0123](0123-real-sunflowers-and-work-panel.md) | Real-looking sunflowers and smoother garden motion; work section after varunkhandelwal.in; carousel, screens grid, uppercase labels and dashes removed | 2026-12-08 | Accepted |
| [0124](0124-preloader-glass-nav-sunny.md) | Sticker preloader; hero mono subtext removed; glass nav, Work, Experience, About me and Let’s connect over a drifting wash; Sunny the sunflower guide | 2026-12-08 | Preloader and glass superseded by 0129 |
| [0125](0125-stickers-on-homepage.md) | The preloader’s stickers fly on into the hero and stay there (floating, draggable) | 2026-12-08 | Superseded by 0129 |
| [0126](0126-liquid-glass-pixel-butterflies.md) | Liquid glass instead of frosted; pixel Sunny and pixel role icons; butterflies round the hero | 2026-12-08 | Superseded by 0129 |
| [0127](0127-avatar-storyteller.md) | Shailja’s avatar tells the story: a living WebGL portrait on a yellow hero stage (after “Pulse 3D”), then a chatting companion in the corner; the hero’s sunflowers and Sunny are removed | 2026-12-09 | Superseded by 0129 |
| [0128](0128-avatar-full-figure-sticky.md) | She stays a whole figure, standing at the left of every section (bottom right on narrow screens), and explains each section and project as you scroll | 2026-12-09 | Superseded by 0129 |
| [0129](0129-isometric-story.md) | A minimal isometric story: her picture as shared (no moving face), a clean white hero, a line drawn isometric world where she hops to each section, bending work pictures; preloader, glass, wash, butterflies, stickers and glitch icons removed | 2026-12-13 | Superseded by 0130 |
| [0130](0130-glass-immersive-about-book.md) | Change everything: glass on light after bikiron.in, drifting colour behind, the bend sheet for every nav move, scroll text reveals, a dark About book page (after howtotalktowhitekidsaboutracism.com) and a counter preloader; bending work pictures kept; isometric world removed | 2026-12-15 | Home superseded by 0132 |
| [0131](0131-experience-card-hand.md) | Experience as a hand of tilted, overlapping glass cards that fan out on scroll and straighten on hover (after sujitpradhan.com's "My Journey") | 2026-12-15 | Accepted |
| [0132](0132-light-pixel-world.md) | An immersive light pixel world after sanskritipamnani.vercel.app: pixel sky and grass, typed hello and sticker name, intro with colour chips, work two to a row, her at a pixel desk in the footer; preloader, bend, About book and card hand kept | 2026-12-15 | Home superseded by 0133 |
| [0133](0133-mountain-journey-rig-strip.md) | Home opens on a daylight mountain journey after oorjakapoor.com (her, live via the owner's character rig, at the summit; a star climbs past the stops); Work as the VEKTOR LAB curved strip with glass rim in light mode; footer on the far ranges | 2026-12-15 | Refined by 0134 |
| [0134](0134-snow-mountain-companion-glare.md) | Snow mountain and a sunlight glare (no colourful backgrounds), hero text from the start, her live pin walking the trail then following the sections, Work strip fixed (bigger cards, gentler glass, glare), published | 2026-12-15 | Refined by 0135 |
| [0135](0135-painted-mountain-character-sticker-preloader.md) | Shader-painted snow mountain with drifting cloud and spindrift; her whole live figure from splash to summit to each section; sticker preloader; smoother transitions; Work after oorjakapoor.com/work; pushed to UXsiddha/Shailja-s | 2026-12-15 | Hero reverted by 0137 |
| [0136](0136-character-motion-fixes.md) | Her motion fixed: smooth frame-rate independent glide, tap reactions that return, sleepy after 25s, no random moves; mountain unchanged | 2026-12-15 | Accepted (restored by 0138) |
| [0137](0137-back-to-0134-climb-better-acting.md) | Back to the 0134 mountain climb (faceted mountain, her live pin walking the trail with her lines); better acting: step bounce and lean, talk then nod, taps that return, sleepy idle; 0135 preloader, Work and transitions kept | 2026-12-15 | Accepted (restored by 0139) |
| [0138](0138-back-to-0136-whole-figure.md) | Back to the 0136 whole figure: painted mountain, her whole live figure from the preloader to the summit and then beside each section; 0137 saved in legacy | 2026-12-15 | Reverted by 0139 |
| [0139](0139-revert-0138.md) | Revert 0138: back to the 0137 climb (faceted mountain, her live pin walking the trail, better acting) | 2026-12-15 | Superseded by 0140 |
| [0140](0140-hero-and-preloader-as-published.md) | Hero and preloader exactly as published in 0134 (her pin walking the trail with the original acting; the dark counter preloader); 0135 Work and transitions kept | 2026-12-15 | Accepted |
