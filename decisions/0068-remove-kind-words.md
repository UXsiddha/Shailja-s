# 0068 — Kind words removed from the homepage

**Context.** The brief was "Kind words. remove this section completely".

**Decision.**
- The testimonials section is gone from the homepage. The order is now hero → Work → About preview → Experience → footer.
- `#words` is no longer tracked as a chapter.
- The component is archived in `legacy/testimonials-v2/TestimonialsSection.tsx`.
- The quotes data (`testimonials` in `content.ts`) and the `.kw2` styles are left in place, unused, so the section can come back.
- The sky (0066) lost its sunset anchor (`data-tod="0.8"` on Kind words). Experience now anchors at 0.7, so the sunset falls between Experience and the footer and night still arrives at the footer.
