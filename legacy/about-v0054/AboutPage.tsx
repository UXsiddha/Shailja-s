import { useEffect, useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { aboutPage as A, isPlaceholder, journal } from '../content';
import { store } from '../lib/store';
import { scrollToEl } from '../lib/smooth';
import { motionTokens } from '../lib/tokens';

/* /about — a personal corner of the portfolio (decision 0054), after the scrapbook spirit of eswaryakotha.com.
 *   1 · Opening        label, headline, a conversational intro, the paper-cut portrait
 *   2 · Outside the pixels   a curated collage of her own artefacts and photos, handwritten captions
 *   3 · As a designer  a short editorial narrative + three margin notes (her lessons)
 *   4 · Say hello      an invitation that leads into the footer
 * Layout: one container (max 1440, padding 80 / 64 / 40 / 32 / 24 / 20) and a 12-column grid; no absolute
 * positioning for primary layout. Interactions are few: items tilt/lift on hover and reveal a line about
 * themselves on hover, focus or tap; sections fade up once. All copy lives in content.ts → aboutPage. */

const ease = motionTokens.ease as unknown as number[];
const rise: Variants = { hide: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };
const stagger: Variants = { hide: {}, show: { transition: { staggerChildren: 0.08 } } };
const inView = { initial: 'hide', whileInView: 'show', viewport: { once: true, amount: 0.2 } } as const;
const ph = (s: string) => (/\[.*\]/.test(s) ? ' is-ph' : '');

function Item({ it }: { it: typeof A.playground.items[number] }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.figure variants={rise} className={`pg-item pg-item--${it.id} pg-item--${it.kind}${open ? ' is-open' : ''}`} tabIndex={0}
      onClick={() => setOpen(o => !o)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen(o => !o); } }}
      aria-label={`${it.caption.replace(/[[\]]/g, '')}${it.more ? `. ${it.more.replace(/[[\]]/g, '')}` : ''}`}>
      <span className="pg-item__visual">
        {it.kind === 'object' && <img src={it.img} alt="" loading="lazy" decoding="async" draggable={false} />}
        {it.kind === 'photo' && <span className="pg-photo" aria-hidden="true"><span className="pg-photo__img"><span className="mono">photo.jpg</span></span></span>}
        {it.kind === 'note' && <span className="pg-note" aria-hidden="true"><span className="pg-note__k">{it.caption}</span><span className={`pg-note__v${ph(it.more)}`}>{it.more}</span></span>}
      </span>
      {it.kind !== 'note' && <figcaption className={`pg-item__cap hand${ph(it.caption)}`}>{it.caption}</figcaption>}
      {it.more && it.kind !== 'note' && <span className={`pg-item__more${ph(it.more)}`} aria-hidden="true">{it.more}</span>}
    </motion.figure>
  );
}

export default function AboutPage() {
  useEffect(() => { document.title = 'About — Shailja Sharma'; store.set({ chapter: 'about' }); return () => { document.title = 'Shailja Sharma — Product Designer'; }; }, []);
  const portrait = journal.portrait.src;
  return (
    <main className="ap" id="main">
      {/* 1 · opening */}
      <motion.section className="ap__wrap ap-open" aria-labelledby="ap-title" {...inView} variants={stagger}>
        <div className="ap-open__text">
          <motion.p className="ap__label" variants={rise}>{A.label}</motion.p>
          <motion.h1 id="ap-title" className="ap-open__title" variants={rise}>{A.headline}</motion.h1>
          {A.intro.map((p, i) => <motion.p key={i} className={`ap-open__p${i ? ' ap-open__p--2' : ''}${isPlaceholder(p) ? ' is-ph' : ''}`} variants={rise}>{p}</motion.p>)}
        </div>
        <motion.figure className="ap-portrait" variants={rise} tabIndex={0} aria-label={portrait ? journal.portrait.alt : 'Portrait placeholder — photo to be added'}>
          <span className="ap-portrait__tape ap-portrait__tape--a" aria-hidden="true" /><span className="ap-portrait__tape ap-portrait__tape--b" aria-hidden="true" />
          <span className="ap-portrait__paper">
            {portrait ? <img src={portrait} alt={journal.portrait.alt} /> : <span className="ap-portrait__empty" aria-hidden="true"><span className="mono">portrait.png</span><span>Your photo goes here</span></span>}
          </span>
          <figcaption className="ap-portrait__cap hand" aria-hidden="true">that’s me ↖</figcaption>
        </motion.figure>
      </motion.section>

      {/* 2 · outside the pixels */}
      <section className="ap-play" aria-labelledby="ap-play-title">
        <motion.header className="ap__wrap ap-play__head" {...inView} variants={stagger}>
          <motion.h2 id="ap-play-title" className="ap__h2" variants={rise}>{A.playground.heading}</motion.h2>
          <motion.p className="ap-play__support" variants={rise}>{A.playground.support}</motion.p>
        </motion.header>
        <motion.div className="ap__wrap ap-play__board" {...inView} variants={stagger}>
          {A.playground.items.map(it => <Item key={it.id} it={it} />)}
        </motion.div>
      </section>

      {/* 3 · as a designer */}
      <motion.section className="ap__wrap ap-craft" aria-labelledby="ap-craft-title" {...inView} variants={stagger}>
        <div className="ap-craft__main">
          <motion.p className="ap__label" variants={rise}>{A.craft.label}</motion.p>
          <motion.h2 id="ap-craft-title" className="ap__h2" variants={rise}>{A.craft.heading}</motion.h2>
          {A.craft.paragraphs.map((p, i) => <motion.p key={i} className="ap-craft__p" variants={rise}>{p}</motion.p>)}
        </div>
        <motion.aside className="ap-craft__notes" variants={rise} aria-label="Things I learnt making things">
          {A.craft.notes.map((n, i) => <p key={i} className={`ap-craft__note hand ap-craft__note--${i}`}>“{n}”</p>)}
        </motion.aside>
      </motion.section>

      {/* 4 · say hello — leads into the footer below */}
      <motion.section className="ap__wrap ap-close" aria-labelledby="ap-close-title" {...inView} variants={stagger}>
        <motion.h2 id="ap-close-title" className="ap-close__title" variants={rise}>{A.closing.heading}</motion.h2>
        <motion.p className="ap-close__p" variants={rise}>{A.closing.body}</motion.p>
        <motion.button variants={rise} type="button" className="btn btn--dark btn--lg" onClick={() => scrollToEl(document.getElementById('contact'))}>
          {A.closing.cta} <ArrowDown size={16} aria-hidden="true" />
        </motion.button>
      </motion.section>
    </main>
  );
}
