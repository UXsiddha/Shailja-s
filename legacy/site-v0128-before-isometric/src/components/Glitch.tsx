/* A small pixel icon (0126; line icons in 0122) that glitches now and then: three copies of it, the ink one on top and a
 * sunflower-yellow and a blue copy under it. Every few seconds, for a fraction of a second, the
 * copies jump sideways in clipped slices (translate + clip-path in steps, no filters), and the icon
 * has its own small idle motion in between. Decorative only (aria-hidden); still under reduced motion. */
import { ICON_PAL, PixelArt, PIXEL_ICONS } from './Pixel';

export default function Glitch({ icon, i = 0 }: { icon: string; i?: number }) {
  // pixel icons since 0126
  const svg = (cls: string) => <PixelArt className={cls} rows={PIXEL_ICONS[icon]} pal={ICON_PAL} />;
  return (
    <span className={`gl gl--${icon}`} style={{ ['--d' as string]: `${i * 1.15}s` }} aria-hidden="true">
      {svg('gl__b')}{svg('gl__a')}{svg('gl__main')}
    </span>
  );
}
