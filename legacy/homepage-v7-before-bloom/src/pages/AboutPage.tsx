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
 *   1 · Shailja, IRL   (decision 0061) the intro, and an open journal: real paper, real tape, three prints and one
 *                      typed entry — each part of her story; a click on one opens its line. (The 3D still life of
 *                      0058/0060 is in legacy/about-v0060-3d; it still renders for ?still=capture|export tooling.)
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

/* The journal spread. Paper and tape are real CC0 scans (ambientCG Paper001 / Paper004, see decision 0061).
 * Photos: public/assets/journal/<id>.jpg; a missing photo shows as a marked empty print, never a stand-in image. */
type Entry = typeof A.journal.entries[number];
function Print({ e, open, onToggle, tape }: { e: Entry; open: boolean; onToggle: () => void; tape: number }) {
  const [missing, setMissing] = useState(false);
  const ph = /\[.*\]/.test(e.story);
  return (
    <figure className={`jr-item jr-item--${e.id} jr-item--${e.kind}${open ? ' is-open' : ''}`}>
      <button type="button" className="jr-item__hit" aria-expanded={open} aria-controls={`jr-story-${e.id}`} onClick={onToggle}>
        {e.kind === 'photo' ? (
          <span className="jr-print">
            <img className="jr-tape jr-tape--a" src={`/assets/journal/tape-${tape}.png`} alt="" aria-hidden="true" />
            {e.id === 'rio' && <img className="jr-tape jr-tape--b" src={`/assets/journal/tape-${(tape % 3) + 1}.png`} alt="" aria-hidden="true" />}
            <span className="jr-print__img">
              {!missing && 'src' in e && e.src
                ? <img src={e.src} alt={`Photograph: ${e.subject}`} loading="lazy" onError={() => setMissing(true)} />
                : <span className="jr-print__empty"><span>[Photo of {e.subject} — to supply]</span><span className="mono">{(('src' in e ? e.src : '') ?? '').replace('/assets/', 'assets/')}</span></span>}
            </span>
          </span>
        ) : (
          <span className="jr-note"><span className="jr-note__k">{e.caption}</span></span>
        )}
        {e.kind === 'photo' && <span className="jr-item__cap">{e.caption}</span>}
      </button>
      <p id={`jr-story-${e.id}`} className={`jr-item__story${ph ? ' is-ph' : ''}`} hidden={!open}>{e.story}</p>
    </figure>
  );
}
function Journal() {
  const T = A.archive, J = A.journal.entries;
  const [open, setOpen] = useState<string | null>(null);
  const toggle = (id: string) => setOpen(o => (o === id ? null : id));
  const by = (id: string) => J.find(e => e.id === id)!;
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  return (
    <section className="ap__wrap jr" aria-labelledby="jr-title">
      <div className="jr__text">
        <p className="ap__label">{T.label}</p>
        <h1 id="jr-title" className="jr__title">{T.headline.map((l, i) => <span key={i} className="jr__line">{l}</span>)}</h1>
        <p className="jr__support">{T.support}</p>
      </div>
      <div className="jr__book" role="group" aria-label="A journal spread: Rio, Gwalior, travels and tea. Each item opens a short note.">
        <div className="jr__page jr__page--l">
          <Print e={by('rio')} open={open === 'rio'} onToggle={() => toggle('rio')} tape={1} />
          <Print e={by('travel')} open={open === 'travel'} onToggle={() => toggle('travel')} tape={3} />
        </div>
        <div className="jr__page jr__page--r">
          <Print e={by('gwalior')} open={open === 'gwalior'} onToggle={() => toggle('gwalior')} tape={2} />
          <Print e={by('tea')} open={open === 'tea'} onToggle={() => toggle('tea')} tape={3} />
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  useEffect(() => { document.title = 'About — Shailja Sharma'; store.set({ chapter: 'about' }); return () => { document.title = 'Shailja Sharma — Product Designer'; }; }, []);
  return (
    <main className="ap" id="main">
      {/* 1 · Shailja, IRL */}
      {/^(capture|export)$/.test(new URLSearchParams(location.search).get('still') ?? '') ? <Archive /> : <Journal />}

      {/* 2 · as a designer */}
      <motion.section className="ap__wrap ap-craft" aria-labelledby="ap-craft-title" {...inView} variants={stagger}>
        <div className="ap-craft__main">
          <motion.p className="ap__label" variants={rise}>{A.craft.label}</motion.p>
          <motion.h2 id="ap-craft-title" className="ap__h2" variants={rise}>{A.craft.heading}</motion.h2>
          {A.craft.paragraphs.map((p, i) => <motion.p key={i} className="ap-craft__p" variants={rise}>{p}</motion.p>)}
        </div>
        <motion.aside className="ap-craft__notes" variants={rise} aria-label="Things I learnt making things">
          {A.craft.notes.map((n, i) => <p key={i} className={`ap-craft__note ap-craft__note--${i}`}>{n}</p>)}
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
