import { useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cardImages, type Project } from '../content';
import { motionTokens } from '../lib/tokens';

/* A project in the gallery: a large glass panel floating in the sunset atmosphere — a clipped preview
 * on top (the real screens, staged per project), then context + status, a large title and the lede.
 * Fine pointers: the panel tilts a few degrees toward the pointer and a soft reflection follows it
 * (CSS variables + the independent `rotate` property, set in a rAF — no React state, and it never
 * fights framer-motion's entrance transform). Touch: a press scale only.
 * The whole card is a single link to the case study. Projects without one yet render
 * the same card without a link. Entrance: the preview arrives first, then the words. */

const STATUS = {
  live: { text: 'Case study', tone: 'live' },
  progress: { text: 'In progress', tone: 'wip' },
  soon: { text: 'Coming soon', tone: 'soon' },
} as const;

const ease = motionTokens.ease as unknown as number[];
// custom = column (0 | 1): side-by-side cards arriving together are staggered
export const cardVariants: Variants = {
  hide: { opacity: 0, y: 36, scale: 0.98 },
  show: (col: number = 0) => ({ opacity: 1, y: 0, scale: 1, transition: { duration: 0.8, ease, delay: col * 0.12, delayChildren: col * 0.12 + 0.1, staggerChildren: 0.14 } }),
};
// opacity + scale only, so the reveal runs on the compositor (an animated clip-path repainted every frame)
const preview: Variants = {
  hide: { opacity: 0, scale: 0.965 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.9, ease } },
};
const words: Variants = {
  hide: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};

/* Each project's preview is staged from its own screens. */
function Stage({ p }: { p: Project }) {
  const im = cardImages(p);
  const [a, b] = im.layers;
  if (p.id === 'pre') {
    // a web portal: the welcome page as a window, the dependants screen overlapping it
    return (
      <span className="wst wst--pre" aria-hidden="true">
        <span className="wst__win wst__win--main"><img src={im.main} alt="" loading="lazy" decoding="async" /></span>
        {b && <span className="wst__win wst__win--side"><img src={b} alt="" loading="lazy" decoding="async" /></span>}
      </span>
    );
  }
  if (p.id === 'util') {
    // a mobile app: three screens side by side, the middle one leading
    return (
      <span className="wst wst--util" aria-hidden="true">
        {a && <span className="wst__scr wst__scr--l"><img src={a} alt="" loading="lazy" decoding="async" /></span>}
        <span className="wst__scr wst__scr--c"><img src={im.main} alt="" loading="lazy" decoding="async" /></span>
        {b && <span className="wst__scr wst__scr--r"><img src={b} alt="" loading="lazy" decoding="async" /></span>}
      </span>
    );
  }
  if (im.main) {
    // a finished composition (e.g. the diabetes tracker mock-up) fills the panel
    return <span className="wst wst--cover" aria-hidden="true"><img src={im.main} alt="" loading="lazy" decoding="async" /></span>;
  }
  // no screens yet: the idea in one line, from the project's own description — not a fake screen
  return (
    <span className="wst wst--empty" aria-hidden="true">
      <span className="wst__track"><i>Upload</i><b /><b /><b /><i>Payout</i></span>
      <span className="wst__note mono">Screens coming with the case study</span>
    </span>
  );
}

const canTilt = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;

/** pointer tilt + glare: writes straight to the element's style, once per frame */
function useTilt() {
  const raf = useRef(0);
  const ok = useRef<boolean | null>(null);
  const onPointerMove = (e: RPointerEvent<HTMLElement>) => {
    if (ok.current === null) ok.current = canTilt();
    if (!ok.current) return;
    const el = e.currentTarget, x = e.clientX, y = e.clientY;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const nx = (x - r.left) / r.width * 2 - 1, ny = (y - r.top) / r.height * 2 - 1;
      const deg = Math.min(1, Math.hypot(nx, ny)) * 4.5;
      el.style.rotate = `${(-ny).toFixed(3)} ${nx.toFixed(3)} 0 ${deg.toFixed(2)}deg`;
      el.style.setProperty('--gx', `${((nx + 1) * 50).toFixed(1)}%`);
      el.style.setProperty('--gy', `${((ny + 1) * 50).toFixed(1)}%`);
    });
  };
  const onPointerLeave = (e: RPointerEvent<HTMLElement>) => {
    cancelAnimationFrame(raf.current);
    e.currentTarget.style.rotate = '';
  };
  return { onPointerMove, onPointerLeave };
}

function Body({ p, opening }: { p: Project; opening: boolean }) {
  const st = STATUS[p.status ?? (p.url ? 'live' : 'soon')];
  return (
    <>
      <span className="wcard__glare" aria-hidden="true" />
      <motion.span className="wcard__preview" variants={preview}>
        <span className="wcard__par" data-sfx-parallax="0.04"><span className="wcard__zoom"><Stage p={p} /></span></span>
        {p.url && <span className="wcard__cta" aria-hidden="true">{opening ? 'Opening…' : 'View case study'} <ArrowUpRight size={15} strokeWidth={2} /></span>}
      </motion.span>
      <motion.span className="wcard__info" variants={words}>
        <span className="wcard__meta">
          <span className="wcard__label">{p.cardLabel ?? p.tag}</span>
          <span className={`wcard__status wcard__status--${st.tone}`}><i aria-hidden="true" />{st.text}</span>
        </span>
        <span className="wcard__title">{p.title}</span>
        <span className="wcard__lede">{p.lede}</span>
      </motion.span>
    </>
  );
}

export default function WorkCard({ project: p, col = 0 }: { project: Project; col?: number }) {
  const [opening, setOpening] = useState(false);
  const tilt = useTilt();
  const common = { className: `wcard wcard--${p.tone}${p.url ? '' : ' is-static'}${opening ? ' is-opening' : ''}`, variants: cardVariants, custom: col, initial: 'hide', whileInView: 'show', viewport: { once: true, amount: 0.2 } };
  if (!p.url) {
    return <motion.article {...common} aria-label={`${p.title}. ${STATUS[p.status ?? 'soon'].text}.`}><Body p={p} opening={false} /></motion.article>;
  }
  return (
    <motion.a {...common} {...tilt} href={p.url} target="_blank" rel="noopener"
      aria-label={`${p.title}: ${p.lede} Opens the case study in a new tab.`}
      // feedback before the new tab takes focus; the link itself navigates normally (middle-click, ⌘-click too)
      onClick={() => { setOpening(true); window.setTimeout(() => setOpening(false), 1200); }}>
      <Body p={p} opening={opening} />
    </motion.a>
  );
}
