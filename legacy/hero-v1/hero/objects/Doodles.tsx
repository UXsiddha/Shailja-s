import { HeroObject } from '../ObjectCanvas';

/* Small decorative details — a strip of washi tape, a pressed sparkle, a postage-style
 * stamp. They add texture to the composition; only the stamp can be dragged. */
export function Tape() {
  return (
    <HeroObject id="tape" order={0} depth={0.4} drift={[40, -140]} draggable={false}>
      <span className="doodle tape-strip" aria-hidden="true" />
    </HeroObject>
  );
}

export function Spark() {
  return (
    <HeroObject id="spark" order={9} depth={1.2} drift={[100, -160]} spin={40} draggable={false}>
      <svg className="doodle spark" viewBox="0 0 40 40" aria-hidden="true">
        <path d="M20 2c1.5 10 8 16.5 18 18-10 1.5-16.5 8-18 18-1.5-10-8-16.5-18-18 10-1.5 16.5-8 18-18z" fill="#8C93F0" />
      </svg>
    </HeroObject>
  );
}

export function Postage() {
  return (
    <HeroObject id="postage" order={10} depth={0.55} drift={[-60, 200]} spin={-12}>
      <span className="doodle postage" aria-hidden="true">
        <span className="postage__inner">
          <svg viewBox="0 0 40 40"><circle cx="28" cy="12" r="6" fill="#F5E3A0" /><path d="M2 36l12-14 8 8 6-6 10 12z" fill="#8C93F0" /><path d="M2 36l12-14 6 6" fill="#4D53C4" /></svg>
          <span className="mono">₹5 · Post</span>
        </span>
      </span>
    </HeroObject>
  );
}
