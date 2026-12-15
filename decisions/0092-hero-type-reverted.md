# 0092 — Hero type reverted to Geist

**Context.** The brief: "revert typo".

**Decision.** The Walton-style serif (0091) is removed: Instrument Serif, the capitals and the italic accent. The hero headline is back to the Geist setting of 0088.
- Size: `clamp(40px, min(7.6vw, calc((100vh - 390px) / 4.8)), 110px)`, leading .96.
- "thoughtful" is in orange, upright.
- The Instrument Serif font load is removed.

**Verified.** The buttons clear the previews at six desktop sizes.
