# 0082 — About reverted to the journal page

**Context.** The brief: "revert the about page as well".

**Decision.** `/about` is the page from before 0080 again: the "Shailja, IRL" intro with the journal spread, the craft section and "Say hello", restored from `legacy/about-v0061-journal/AboutPage.tsx`.

**Removed:** `AboutStory.tsx`, the story styles and `aboutPage.story`. They are saved in `legacy/about-v0080-story/` (the component, `story.css` and `content-story.ts`).

**Kept.** `?still=capture|export` still renders the archive scene.

**Verified.** At 1440 and 390: the journal renders, with no overflow and no errors.
