import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, X } from 'lucide-react';
import { journal } from '../../content';
import { sfx } from '../../lib/sound';
import { usePages, type Page } from './JournalPages';

/* The journal — a real book made of leaves that turn in 3D.
 * Desktop: two-page spreads. Leaf 0 is the cover (front) with the contents on its back;
 * leaf k carries page 2k-1 on its front and page 2k on its back. At spread n, leaves < n are
 * turned (rotateY −180° around the spine), so the left page is the back of leaf n−1 and the
 * right page is the front of leaf n. Phones: one page at a time, turning over the spine.
 * Turn with the arrows, the contents index, clicking a page's outer half, ← / → keys, or a swipe. */

export type JournalHandle = { openAt: (chapter: number) => void };

const chapterSpread = (pages: Page[], chapter: number) => {
  const i = pages.findIndex(p => p.chapter === chapter);
  return i < 0 ? 1 : Math.floor(i / 2) + 1;
};

function Cover() {
  return (
    <div className="cover">
      <span className="cover__ribbon" aria-hidden="true" />
      <p className="cover__title hand">Shailja’s journal</p>
      <div className="cover__collage" aria-hidden="true">
        <img className="cc cc--pp" src="/assets/about/passport.webp" alt="" />
        <img className="cc cc--plane" src="/assets/about/plane.webp" alt="" />
        <img className="cc cc--tea" src="/assets/about/tea.webp" alt="" />
        <span className="cc cc--stamp"><span className="mono">GWL</span><i /></span>
        <span className="cc cc--tape" />
        <img className="cc cc--rio" src="/assets/about/rio.webp" alt="" />
      </div>
      <p className="cover__sub mono">notes · places · things I love</p>
    </div>
  );
}

function useSingle() {
  const q = '(max-width: 820px)';
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => { const mq = matchMedia(q); const f = () => setM(mq.matches); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, []);
  return m;
}

const Journal = forwardRef<JournalHandle, { onOpenChange?: (open: boolean) => void }>(function Journal({ onOpenChange }, ref) {
  const single = useSingle();
  const [spread, setSpread] = useState(0);        // desktop: 0 = closed … max
  const [page, setPage] = useState(-1);           // phone: −1 = cover, 0…n−1 = pages
  const [dir, setDir] = useState(1);
  const close = useCallback(() => { setSpread(0); setPage(-1); sfx('tick'); }, []);
  const pages = usePages(close);
  const leaves = Math.ceil((pages.length + 1) / 2);          // cover + pages, two sides per leaf
  const maxSpread = leaves - 1;
  const open = single ? page >= 0 : spread > 0;
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => { onOpenChange?.(open); }, [open, onOpenChange]);

  const go = useCallback((d: 1 | -1) => {
    setDir(d); sfx('tick');
    if (single) setPage(p => Math.max(-1, Math.min(pages.length - 1, p + d)));
    else setSpread(s => Math.max(0, Math.min(maxSpread, s + d)));
  }, [single, pages.length, maxSpread]);
  const toChapter = useCallback((c: number) => {
    const s = chapterSpread(pages, c);
    if (single) { const i = pages.findIndex(p => p.chapter === c); setDir(1); setPage(Math.max(0, i)); }
    else { setDir(s > spread ? 1 : -1); setSpread(s); }
    sfx('tick');
  }, [pages, single, spread]);
  useImperativeHandle(ref, () => ({ openAt: (c: number) => { toChapter(c); root.current?.focus({ preventScroll: true }); } }), [toChapter]);

  // keys + swipe
  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    if (e.key === 'Escape' && open) { e.preventDefault(); close(); }
  };
  const start = useRef<number | null>(null);
  const onDown = (e: React.PointerEvent) => { if (!(e.target as HTMLElement).closest('input, textarea, button, a')) start.current = e.clientX; };
  const onUp = (e: React.PointerEvent) => {
    if (start.current === null) return; const dx = e.clientX - start.current; start.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };
  // click the outer half of a page to turn it
  const onPageClick = (side: 'l' | 'r') => (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('input, textarea, button, a, label')) return;
    go(side === 'r' ? 1 : -1);
  };

  const currentChapter = single ? (page >= 0 ? pages[page].chapter : -2) : (spread > 0 ? pages[Math.min(pages.length - 1, spread * 2 - 1)].chapter : -2);

  return (
    <div className={`journal${open ? ' is-open' : ''}${single ? ' is-single' : ''}`}>
      <div ref={root} className="journal__book" tabIndex={-1} role="group" aria-roledescription="journal"
        aria-label={open ? 'Shailja’s journal, open. Use the arrow keys to turn pages.' : 'Shailja’s journal, closed'}
        onKeyDown={onKey} onPointerDown={onDown} onPointerUp={onUp}>
        {single ? (
          <div className="sp" style={{ perspective: 1600 }}>
            <AnimatePresence initial={false} custom={dir} mode="popLayout">
              <motion.div key={page} className={`sp__page${page < 0 ? ' sp__page--cover' : ''}`} custom={dir}
                variants={{ in: (d: number) => (d > 0 ? { rotateY: 0, opacity: 1, zIndex: 1 } : { rotateY: -100, opacity: 0, zIndex: 2 }),
                            at: { rotateY: 0, opacity: 1, zIndex: 2 },
                            out: (d: number) => (d > 0 ? { rotateY: -100, opacity: 0, zIndex: 3 } : { rotateY: 0, opacity: 0, zIndex: 1 }) }}
                initial="in" animate="at" exit="out" transition={{ duration: 0.6, ease: [0.645, 0.045, 0.355, 1] }}
                onClick={page < 0 ? () => go(1) : undefined}>
                {page < 0 ? <Cover /> : <div className="leaf__face-inner">{pages[page].body}</div>}
              </motion.div>
            </AnimatePresence>
          </div>
        ) : (
          <div className="bk" style={{ ['--n' as string]: leaves }}>
            {Array.from({ length: leaves }, (_, i) => {
              const turned = i < spread;
              const front = i === 0 ? null : pages[2 * i - 1];
              const back = pages[2 * i];
              return (
                <div key={i} className={`leaf${turned ? ' is-turned' : ''}${i === 0 ? ' leaf--cover' : ''}`}
                  style={{ zIndex: turned ? i + 1 : leaves - i }}>
                  <div className={`leaf__face leaf__front${i === spread ? ' is-visible' : ''}`} onClick={i === 0 ? () => go(1) : onPageClick('r')}
                    aria-hidden={i !== spread}>
                    {i === 0 ? <Cover /> : front && <div className="leaf__face-inner">{front.body}</div>}
                  </div>
                  <div className={`leaf__face leaf__back${i === spread - 1 ? ' is-visible' : ''}`} onClick={onPageClick('l')} aria-hidden={i !== spread - 1}>
                    {back ? <div className="leaf__face-inner">{back.body}</div> : <div className="leaf__endpaper" />}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* controls */}
      <div className="journal__bar">
        {!open ? (
          <button type="button" className="journal__open" onClick={() => go(1)}><BookOpen size={16} aria-hidden="true" /> Open the journal</button>
        ) : (
          <>
            <button type="button" className="jb" onClick={() => go(-1)} aria-label="Previous page"><ArrowLeft size={16} /></button>
            <nav className="journal__toc" aria-label="Chapters">
              {journal.chapters.map((c, i) => (
                <button key={c.n} type="button" className={currentChapter === i ? 'is-on' : ''} aria-current={currentChapter === i ? 'true' : undefined} onClick={() => toChapter(i)} title={c.title}>{c.n}</button>
              ))}
              <button type="button" className={currentChapter === 5 ? 'is-on' : ''} onClick={() => toChapter(5)} title="Leave a note">✎</button>
            </nav>
            <button type="button" className="jb" onClick={() => go(1)} aria-label="Next page" disabled={single ? page >= pages.length - 1 : spread >= maxSpread}><ArrowRight size={16} /></button>
            <button type="button" className="jb jb--x" onClick={close} aria-label="Close the journal"><X size={16} /></button>
          </>
        )}
      </div>
      <p className="journal__invite hand" aria-hidden={open}>{journal.invite}</p>
    </div>
  );
});

export default Journal;
