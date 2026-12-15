/* Motion + layout tokens shared by JS (mirrors styles/tokens.css). */
const EASE = [0.22, 1, 0.36, 1] as const;   // == --ease
export const motionTokens = {
  ease: EASE,
  // plain UI motion is a tween on the one curve
  tween: {
    fast: { duration: 0.2, ease: EASE },    // == --dur-fast   hover / small swaps
    base: { duration: 0.4, ease: EASE },    // == --dur-base   menus, labels, page wipe
    enter: { duration: 0.7, ease: EASE },   // == --dur-enter  reveals, entrances
  },
  reveal: { y: 16, stagger: 0.04 },
  // one timing scale (seconds) — micro press · hover · modal · section reveal · scene
  timing: { micro: 0.2, hover: 0.3, modal: 0.4, reveal: 0.7, scene: 0.9 },
  // springs by duration + bounce, so they share the timing scale
  springs: { press: { type: 'spring', duration: 0.25, bounce: 0.3 }, ui: { type: 'spring', duration: 0.4, bounce: 0.15 }, settle: { type: 'spring', duration: 0.6, bounce: 0.25 } } as const,
  // gesture-driven motion keeps physics: our Spring(response, damping)
  feel: { ui: [0.3, 1], hover: [0.5, 1], throw: [0.45, 0.8] } as const,
};
export const breakpoints = { mobile: 760, tablet: 980, desktop: 1320 } as const;
