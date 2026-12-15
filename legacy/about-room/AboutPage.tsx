import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useDragControls, useInView, useScroll } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, Check, List, Shuffle, Sparkles, PenLine, X } from 'lucide-react';
import { aboutPage, isPlaceholder, type ShelfId, type ShelfStory } from '../content';
import { Words } from '../ui/Text';
import { goTo } from '../lib/nav';
import { store, useStore } from '../lib/store';
import { sfx } from '../lib/sound';
import { motionTokens } from '../lib/tokens';
import { prefersReducedMotion } from '../lib/spring';
import ShelfScene from '../components/about/ShelfScene';
import GuestCard, { type GuestCardHandle } from '../components/about/GuestCard';
import { discovery, useDiscovered } from '../components/about/discovery';
import { layouts, type LayoutName } from '../components/about/layout';
import '../styles/about.css';

/* About — a visit to Shailja's room.
 * 1. Introduction: who she is, a few small details, and a guest card to sign.
 * 2. The shelf: a 3D room where every object opens a story (or use the list).
 * 3. Earlier discoveries + closing. */

const A = aboutPage;
const ph = (s: string) => (isPlaceholder(s) ? ' ph' : '');
const byId = (id: ShelfId) => A.shelf.find(s => s.id === id)!;
const total = A.shelf.length;

function useLayoutName(): LayoutName {
  const q = '(max-width: 760px), (max-aspect-ratio: 9/10)';
  const get = () => (typeof window !== 'undefined' && window.matchMedia(q).matches ? 'phone' : 'desktop');
  const [name, setName] = useState<LayoutName>(get);
  useEffect(() => { const m = window.matchMedia(q); const f = () => setName(get()); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return name;
}

/* ------------------------------------------------------------------ 1 · introduction */
function Intro({ card }: { card: React.RefObject<GuestCardHandle> }) {
  const ready = useStore(s => s.introDone);
  const enter = (d: number) => ({ initial: { opacity: 0, y: 18 }, animate: ready ? { opacity: 1, y: 0 } : {}, transition: { ...motionTokens.tween.enter, delay: d } });
  return (
    <section className="ab-intro" id="about-intro" aria-labelledby="ab-title">
      <div className="wrap ab-intro__grid">
        <div className="ab-intro__text">
          <motion.p className="ab-status mono" {...enter(0.05)}>
            <span className="ab-status__dot" aria-hidden="true" />
            Based in <span className={ph(A.status.place)}>{A.status.place}</span>
            <span aria-hidden="true">·</span> Where it all began: {A.status.origin}
          </motion.p>
          <h1 id="ab-title" className="ab-title">{ready && <Words text={A.intro.greeting} inView={false} delay={0.1} />}</h1>
          <motion.p className="ab-line" {...enter(0.35)}>{A.intro.line}</motion.p>
          <motion.p className="ab-support" {...enter(0.45)}>{A.intro.support}</motion.p>
          <motion.dl className="ab-details" {...enter(0.55)}>
            {A.details.map(d => (
              <div key={d.label}><dt className="mono">{d.label}</dt><dd className={ph(d.value).trim()}>{d.value}</dd></div>
            ))}
          </motion.dl>
          <motion.button type="button" className="ab-enter" {...enter(0.65)} onClick={() => document.getElementById('shelf')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })}>
            Step inside <ArrowDown size={16} aria-hidden="true" />
          </motion.button>
        </div>
        <motion.div className="ab-card" initial={{ opacity: 0, y: 40, rotate: 2 }} animate={ready ? { opacity: 1, y: 0, rotate: -1.5 } : {}} transition={{ ...motionTokens.tween.enter, delay: 0.5 }}>
          <GuestCard ref={card} />
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ story panel */
function Story({ s, index, onClose, onStep, sheet, lampOn }: { s: ShelfStory; index: number; onClose: () => void; onStep: (d: 1 | -1) => void; sheet: 'side' | 'bottom'; lampOn: boolean }) {
  const head = useRef<HTMLHeadingElement>(null);
  const drag = useDragControls();   // the sheet drags from its handle only, so its content can scroll
  useEffect(() => { head.current?.focus({ preventScroll: true }); }, [s.id]);
  const motionProps = sheet === 'bottom'
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%', transition: { duration: 0.25, ease: [0.4, 0, 1, 1] } }, drag: 'y' as const, dragControls: drag, dragListener: false, dragConstraints: { top: 0, bottom: 0 }, dragElastic: { top: 0, bottom: 0.6 },
        onDragEnd: (_: unknown, i: { offset: { y: number }; velocity: { y: number } }) => { if (i.offset.y > 90 || i.velocity.y > 500) onClose(); } }
    : { initial: { opacity: 0, x: 24 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 16, transition: motionTokens.tween.fast } };
  return (
    <motion.aside className={`story story--${sheet}`} role="dialog" aria-modal="false" aria-labelledby="story-t" {...motionProps} transition={motionTokens.tween.base}>
      {sheet === 'bottom' && <span className="story__grab" aria-hidden="true" onPointerDown={e => drag.start(e)} />}
      <div className="story__top">
        <p className="story__k mono">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} · {s.kicker}</p>
        <button type="button" className="story__x" onClick={onClose} aria-label="Close and return to the shelf"><X size={18} /></button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={s.id} className="story__body" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={motionTokens.tween.fast}>
          <h3 id="story-t" ref={head} tabIndex={-1} className="story__t">{s.title}</h3>
          {s.id === 'lamp' && <p className="story__state mono">Lamp is {lampOn ? 'on' : 'off'}</p>}
          {s.image && sheet === 'side' && <img className="story__img" src={s.image} alt="" />}
          {s.body.map((b, i) => <p key={i} className={`story__p${ph(b)}`}>{b}</p>)}
          {s.quote && <blockquote className="story__q">“{s.quote}”</blockquote>}
          {s.items && <ul className="story__list">{s.items.map((it, i) => <li key={i}><b className={ph(it.name).trim()}>{it.name}</b><span className={ph(it.text).trim()}>{it.text}</span></li>)}</ul>}
          {s.slots && <div className="story__slots">{s.slots.map(sl => <figure key={sl}><span className="ph">{sl}</span></figure>)}</div>}
        </motion.div>
      </AnimatePresence>
      <div className="story__nav">
        <button type="button" className="story__step" onClick={() => onStep(-1)}><ArrowLeft size={15} aria-hidden="true" /> Previous</button>
        <button type="button" className="story__step" onClick={() => onStep(1)}>Next <ArrowRight size={15} aria-hidden="true" /></button>
      </div>
    </motion.aside>
  );
}

/* ------------------------------------------------------------------ 2 · the shelf */
function Room({ onNote }: { onNote: () => void }) {
  const layout = useLayoutName();
  const sheet = layout === 'phone' ? 'bottom' : 'side';
  const ref = useRef<HTMLElement>(null); const stage = useRef<HTMLDivElement>(null);
  const ready = useStore(s => s.introDone);
  const inView = useInView(stage, { once: true, amount: 0.35 });
  const started = ready && inView;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const seen = useDiscovered();
  const [selected, setSelected] = useState<ShelfId | null>(null);
  const [hints, setHints] = useState(false);
  const [list, setList] = useState(false);
  const [lampOn, setLampOn] = useState(false);
  const [flightKey, setFlightKey] = useState(0);
  const [reduced] = useState(prefersReducedMotion);

  const select = useCallback((id: ShelfId) => {
    sfx('tick'); discovery.mark(id); setList(false);
    if (id === 'lamp') setLampOn(v => (selected === 'lamp' ? !v : true));
    if (id === 'plane') setFlightKey(k => k + 1);
    setSelected(id);
  }, [selected]);
  const close = useCallback(() => setSelected(null), []);
  const step = (d: 1 | -1) => { const i = A.shelf.findIndex(s => s.id === selected); select(A.shelf[(i + d + total) % total].id); };
  const shuffle = () => {
    const pool = A.shelf.filter(s => !seen.includes(s.id) && s.id !== selected);
    const from = pool.length ? pool : A.shelf.filter(s => s.id !== selected);
    select(from[Math.floor(Math.random() * from.length)].id);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { if (list) setList(false); else if (selected) close(); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [selected, list, close]);

  const inLayout = layouts[layout].items;
  return (
    <section ref={ref} className="room" id="shelf" aria-labelledby="room-t">
      <motion.header className="room__head wrap" initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={motionTokens.tween.enter}>
        <h2 id="room-t" className="room__t">{A.room.title}</h2>
        <p className="room__s">{A.room.support}</p>
      </motion.header>

      <div ref={stage} className={`room__stage${started ? ' is-on' : ''}${selected ? ' is-focus' : ''}`}>
        <ShelfScene layout={layout} started={started} selected={selected} seen={seen} hints={hints} lampOn={lampOn} flightKey={flightKey}
          reduced={reduced} sheet={sheet} scroll={scrollYProgress} onSelect={select} onMiss={() => { if (selected) close(); }} />
        <p className="sr-only">An illustrated room with a mustard shelf and {total} objects. Use “Everything on the shelf” to open each one.</p>

        <motion.div className="room__bar" initial={{ opacity: 0, y: 10 }} animate={started ? { opacity: 1, y: 0 } : {}} transition={{ ...motionTokens.tween.enter, delay: 0.9 }}>
          <p className="room__count mono" aria-live="polite"><b>{seen.length}</b> / {total} discovered</p>
          <div className="room__tools">
            <button type="button" className="rt" aria-pressed={hints} onClick={() => setHints(h => !h)}><Sparkles size={15} aria-hidden="true" /> Hints</button>
            <button type="button" className="rt" onClick={shuffle}><Shuffle size={15} aria-hidden="true" /> Shuffle</button>
            <button type="button" className="rt" aria-expanded={list} aria-controls="shelf-list" onClick={() => setList(l => !l)}><List size={15} aria-hidden="true" /> <span className="rt__long">Everything on the shelf</span><span className="rt__short">List</span></button>
            <button type="button" className="rt" onClick={onNote}><PenLine size={15} aria-hidden="true" /> <span className="rt__long">Leave a note</span><span className="rt__short">Note</span></button>
          </div>
        </motion.div>

        <AnimatePresence>
          {list && (
            <motion.nav id="shelf-list" className="shelf-list" aria-label="Everything on the shelf" initial={{ opacity: 0, y: 12, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.98, transition: motionTokens.tween.fast }} transition={motionTokens.tween.base}>
              <p className="shelf-list__h mono">Everything on the shelf</p>
              <ul>{A.shelf.map((s, i) => (
                <li key={s.id}><button type="button" onClick={() => select(s.id)}>
                  <span className="mono">{String(i + 1).padStart(2, '0')}</span>{s.label}
                  {!inLayout.includes(s.id) && <em className="mono">list only</em>}
                  {seen.includes(s.id) && <Check size={15} aria-label="discovered" />}
                </button></li>
              ))}</ul>
            </motion.nav>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selected && <Story key="story" s={byId(selected)} index={A.shelf.findIndex(s => s.id === selected)} onClose={close} onStep={step} sheet={sheet} lampOn={lampOn} />}
        </AnimatePresence>
      </div>

      <div className="wrap found" aria-live="polite">
        {seen.length > 0 ? (
          <>
            <p className="found__h mono">Earlier discoveries</p>
            <ul className="found__list">
              {seen.map(id => <li key={id}><button type="button" onClick={() => { select(id); stage.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); }}>{byId(id).label}</button></li>)}
            </ul>
            {seen.length === total ? <p className="found__done hand">You’ve found everything. Thanks for looking around.</p>
              : <button type="button" className="found__reset mono" onClick={() => discovery.reset()}>Start over</button>}
          </>
        ) : <p className="found__h mono">Nothing discovered yet — try Rio first.</p>}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ 3 · closing */
function Closing() {
  return (
    <section className="ab-close" aria-label="Closing">
      <div className="wrap">
        <h2 className="ab-close__t"><Words text={A.closing} /></h2>
        <div className="ab-close__cta">
          <button className="btn btn--lg ab-btn-light" onClick={() => goTo('journey')}>Continue to my experience <ArrowRight size={16} /></button>
          <button className="btn btn--lg ab-btn-ghost" onClick={() => goTo('work')}>Back to the work</button>
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  const card = useRef<GuestCardHandle>(null);
  useEffect(() => { document.title = 'About — Shailja Sharma'; store.set({ chapter: 'about' }); return () => { document.title = 'Shailja Sharma — Product Designer'; }; }, []);
  const note = () => {
    document.getElementById('guestbook')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => card.current?.focus(), prefersReducedMotion() ? 0 : 500);
  };
  return (
    <main className="about-page" id="main">
      <Intro card={card} />
      <Room onNote={note} />
      <Closing />
    </main>
  );
}
