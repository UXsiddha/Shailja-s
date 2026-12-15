/* A small icon that glitches now and then: three copies of one line icon, the ink one on top and a
 * sunflower-yellow and a blue copy under it. Every few seconds, for a fraction of a second, the
 * copies jump sideways in clipped slices (translate + clip-path in steps, no filters), and the icon
 * has its own small idle motion in between. Decorative only (aria-hidden); still under reduced motion. */
const ICONS: Record<string, JSX.Element> = {
  // the pen tool: a nib with its anchor point
  design: (<><path d="M12 2.5v6.5" /><path d="M6.5 13.2 12 9l5.5 4.2L12 21.5z" /><circle cx="12" cy="14.4" r="1.6" /><path d="M3 9h3M18 9h3" /></>),
  // code: angle brackets and a slash
  code: (<><path d="M8 7 3 12l5 5" /><path d="m16 7 5 5-5 5" /><path d="M14 4.5 10 19.5" /></>),
  // a thought: a bulb with rays
  think: (<><path d="M12 5.5a5 5 0 0 0-3.2 8.8c.7.6 1 1.3 1 2.2h4.4c0-.9.3-1.6 1-2.2A5 5 0 0 0 12 5.5z" /><path d="M10 19h4M10.8 21.5h2.4" /><g className="gl__rays"><path d="M12 1.5v1.6M4.2 4.7l1.1 1.1M19.8 4.7l-1.1 1.1M2 11.5h1.6M20.4 11.5H22" /></g></>),
};

export default function Glitch({ icon, i = 0 }: { icon: string; i?: number }) {
  const svg = (cls: string) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" strokeLinejoin="miter">{ICONS[icon]}</svg>
  );
  return (
    <span className={`gl gl--${icon}`} style={{ ['--d' as string]: `${i * 1.15}s` }} aria-hidden="true">
      {svg('gl__b')}{svg('gl__a')}{svg('gl__main')}
    </span>
  );
}
