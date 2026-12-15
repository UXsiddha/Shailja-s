/* Where Shailja (Character.tsx) stands (0135). The journey publishes the summit's place on screen each
 * frame; the preloader hands her over when the splash ends. Everything else she works out from the
 * section you are reading. Screen pixels: x is her centre, y the line her waist fades into, s her scale. */
export type Spot = { x: number; y: number; s: number };
export const character = {
  summit: null as Spot | null,      // set by Journey.tsx while the journey is on screen
  splash: false,                    // true from the preloader's hand-over until the intro ends
};
export type Face = 'smile' | 'laugh' | 'surprised' | 'wink' | 'skeptical' | 'thinking' | 'shy' | 'sad' | 'sleepy' | 'neutral';
