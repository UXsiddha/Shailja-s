import { useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cardImages, type Project } from '../content';
import { motionTokens } from '../lib/tokens';

/* A project in the gallery: a clipped preview panel on top (the real screens, staged
 * per project), then one quiet line of context + status and a large title.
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
export function Stage({ p }: { p: Project }) {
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

/* a card whose preview flies in from the hero (HeroDeck, decision 0066): the card itself doesn't move or scale on
 * entrance, so the flying preview lands exactly on its slot; only the words still arrive */
const deckCard: Variants = {
  hide: { opacity: 1 },
  show: { opacity: 1, transition: { delayChildren: 0.1, staggerChildren: 0.14 } },
};

function Body({ p, opening, decked }: { p: Project; opening: boolean; decked: boolean }) {
  const st = STATUS[p.status ?? (p.url ? 'live' : 'soon')];
  return (
    <>
      <motion.span className="wcard__preview" variants={decked ? undefined : preview} data-deck-slot={decked ? p.id : undefined}>
        <span className="wcard__par" data-sfx-parallax={decked ? undefined : '0.04'}><span className="wcard__zoom"><Stage p={p} /></span></span>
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

export default function WorkCard({ project: p, col = 0, decked = false }: { project: Project; col?: number; decked?: boolean }) {
  const [opening, setOpening] = useState(false);
  const common = { className: `wcard wcard--${p.tone}${p.url ? '' : ' is-static'}${opening ? ' is-opening' : ''}`, variants: decked ? deckCard : cardVariants, custom: col, initial: 'hide', whileInView: 'show', viewport: { once: true, amount: 0.2 } };
  if (!p.url) {
    return <motion.article {...common} aria-label={`${p.title}. ${STATUS[p.status ?? 'soon'].text}.`}><Body p={p} opening={false} decked={decked} /></motion.article>;
  }
  return (
    <motion.a {...common} href={p.url} target="_blank" rel="noopener"
      aria-label={`${p.title}: ${p.lede} Opens the case study in a new tab.`}
      // feedback before the new tab takes focus; the link itself navigates normally (middle-click, ⌘-click too)
      onClick={() => { setOpening(true); window.setTimeout(() => setOpening(false), 1200); }}>
      <Body p={p} opening={opening} decked={decked} />
    </motion.a>
  );
}
