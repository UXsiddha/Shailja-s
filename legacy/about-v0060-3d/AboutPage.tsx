import { lazy, Suspense, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { aboutPage as A } from '../content';
import { store } from '../lib/store';
import { scrollToEl } from '../lib/smooth';
import { motionTokens } from '../lib/tokens';
import { STILL_IDS, type StillId } from '../components/hero/still/state';

const ArchiveScene = lazy(() => import('../components/hero/still/ArchiveScene'));

/* /about — a personal corner of the portfolio (decision 0054), after the scrapbook spirit of eswaryakotha.com.
 *   1 · Shailja, IRL   (decision 0058) the intro top-left; the five belongings as one sunlit 3D still life,
 *                      captions beside each object, a click opens its small story
 *   2 · As a designer  a short editorial narrative + three margin notes (her lessons)
 *   4 · Say hello      an invitation that leads into the footer
 * Layout: one container (max 1440, padding 80 / 64 / 40 / 32 / 24 / 20) and a 12-column grid; no absolute
 * positioning for primary layout. Interactions are few: items tilt/lift on hover and reveal a line about
 * themselves on hover, focus or tap; sections fade up once. All copy lives in content.ts → aboutPage. */

const ease = motionTokens.ease as unknown as number[];
const rise: Variants = { hide: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };
const stagger: Variants = { hide: {}, show: { transition: { staggerChildren: 0.08 } } };
const inView = { initial: 'hide', whileInView: 'show', viewport: { once: true, amount: 0.2 } } as const;

/* the archive: one 3D still life (lazy). Without WebGL2 the five rendered stills stand in, same captions. */
function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } }
function useLayout() {
  const Q = '(max-width: 767px), (max-width: 1100px) and (orientation: portrait)';   // phones and portrait tablets: the vertical arrangement
  const q = () => (matchMedia(Q).matches ? 'tall' : 'wide') as 'tall' | 'wide';
  const [l, setL] = useState(q);
  useEffect(() => { const m = matchMedia(Q); const on = () => setL(q()); m.addEventListener('change', on); return () => m.removeEventListener('change', on); }, []);
  return l;
}
function Archive() {
  const T = A.archive;
  const [open, setOpen] = useState<StillId | null>(null);
  const [gl] = useState(webgl2);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const layout = useLayout();
  const sceneRef = useRef<HTMLDivElement>(null);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (
    <section className="ap__wrap irl" aria-labelledby="irl-title">
      <motion.div className="irl__text" initial="hide" animate="show" variants={stagger}>
        <motion.p className="ap__label" variants={rise}>{T.label}</motion.p>
        <motion.h1 id="irl-title" className="irl__title" variants={rise}>{T.headline.map((l, i) => <span key={i} className="irl__line">{l}</span>)}</motion.h1>
        <motion.p className="irl__support" variants={rise}>{T.support}</motion.p>
        <motion.p className="irl__hint mono" variants={rise} aria-hidden="true">{T.hint}</motion.p>
      </motion.div>
      <div ref={sceneRef} className={`irl__scene irl__scene--${layout}`} role="group" aria-label="Five things I carry: a phone, a passport, a photo of Rio, green tea and peach iced tea. Each caption opens a short story.">
        {gl ? (
          <Suspense fallback={null}>
            <ArchiveScene layout={layout} open={open} onOpen={setOpen} still={still} portal={sceneRef as MutableRefObject<HTMLElement>}
              texts={T.objects as Record<StillId, { caption: string; story: string }>} />
          </Suspense>
        ) : (
          <div className="irl-static">
            {STILL_IDS.map(id => (
              <figure key={id} className={`irl-static__o irl-static__o--${id}`}>
                <img src={`/assets/still/${id}.webp`} alt="" />
                <figcaption className="irl-cap">
                  <button type="button" className="irl-cap__btn" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}><span className="irl-cap__t hand">{T.objects[id].caption}</span></button>
                  <p className="irl-cap__story" hidden={open !== id}>{T.objects[id].story}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function AboutPage() {
  useEffect(() => { document.title = 'About — Shailja Sharma'; store.set({ chapter: 'about' }); return () => { document.title = 'Shailja Sharma — Product Designer'; }; }, []);
  return (
    <main className="ap" id="main">
      {/* 1 · Shailja, IRL */}
      <Archive />

      {/* 2 · as a designer */}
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

      {/* 3 · say hello — leads into the footer below */}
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
