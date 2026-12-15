import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { testimonials, isPlaceholder, type Testimonial } from '../content';
import { Words } from '../ui/Text';
import { prefersReducedMotion } from '../lib/spring';

/* Kind words — notes collected along the way. One note at a time on a small stack of paper:
 * the quote is the page, the person is a little paper cut-out under a handwritten "A note from".
 * Previous / next (buttons, ← →, swipe) slide the top note off and bring the next one forward.
 * No autoplay. Add testimonials in content.ts; [bracketed] fields render as visible placeholders. */

const ph = (s: string) => (isPlaceholder(s) ? ' ph' : '');
const EASE = [0.22, 1, 0.36, 1] as const;

function Cutout({ t }: { t: Testimonial }) {
  return (
    <span className="tn__cut" aria-hidden="true">
      <span className="tn__cut-paper">{t.photo ? <img src={t.photo} alt="" /> : <span className="tn__cut-empty mono">photo</span>}</span>
    </span>
  );
}

export default function TestimonialsSection() {
  const items = testimonials.items;
  const [[i, dir], set] = useState<[number, number]>([0, 1]);
  const go = (d: 1 | -1) => set(([k]) => [(k + d + items.length) % items.length, d]);
  const t = items[i];
  const reduced = useRef(prefersReducedMotion()).current;
  const start = useRef<number | null>(null);

  return (
    <section className="kw" id="words" aria-labelledby="words-title" data-chapter="words" data-atmos="d">
      <div className="wrap kw__wrap">
        <header className="kw__head">
          <h2 id="words-title" className="kw__title"><Words text={testimonials.heading} stagger={0.05} /></h2>
          <motion.p className="kw__sub" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}>
            {testimonials.support}
          </motion.p>
          {items.some(x => isPlaceholder(x.quote)) && <p className="kw__note mono">{testimonials.note}</p>}
        </header>

        <motion.div className="kw__stage" tabIndex={0} role="group" aria-label="Notes. Use the left and right arrow keys to move between them." initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
          onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
          onPointerDown={e => { start.current = e.clientX; }}
          onPointerUp={e => { if (start.current === null) return; const dx = e.clientX - start.current; start.current = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); }}>
          {/* the stack: the next two notes peek out behind the top one */}
          {items.length > 1 && <span className="kw__sheet kw__sheet--2" aria-hidden="true" />}
          {items.length > 2 && <span className="kw__sheet kw__sheet--3" aria-hidden="true" />}

          <AnimatePresence initial={false} custom={dir} mode="popLayout">
            <motion.figure key={i} className="tn" custom={dir} aria-roledescription="note" aria-label={`${i + 1} of ${items.length}`}
              variants={{
                in: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d > 0 ? 0 : -60, y: d > 0 ? 18 : 0, scale: d > 0 ? 0.97 : 1, rotate: d > 0 ? 1.5 : -4 }),
                at: { opacity: 1, x: 0, y: 0, scale: 1, rotate: -0.8 },
                out: (d: number) => (reduced ? { opacity: 0 } : { opacity: 0, x: d > 0 ? -90 : 30, y: d > 0 ? 0 : 18, rotate: d > 0 ? -5 : 1.5, transition: { duration: 0.45, ease: [0.4, 0, 1, 1] } }),
              }}
              initial="in" animate="at" exit="out" transition={{ duration: 0.7, ease: EASE }}>
              <span className="tn__tape" aria-hidden="true" />
              <span className="tn__mark" aria-hidden="true">“</span>
              <motion.blockquote className={`tn__q${ph(t.quote)}`} initial={{ opacity: 0, y: 14, clipPath: 'inset(0 0 100% 0)' }} animate={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}>
                {t.quote}
              </motion.blockquote>
              <motion.figcaption className="tn__who" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE, delay: 0.4 }}>
                <Cutout t={t} />
                <span className="tn__from hand">A note from</span>
                <span className="tn__id">
                  <b className={ph(t.name).trim()}>{t.name}</b>
                  <small><span className={ph(t.designation).trim()}>{t.designation}</span>{t.company && <> · <span className={ph(t.company).trim()}>{t.company}</span></>}</small>
                  {t.relationship && <small className={`tn__rel${ph(t.relationship)}`}>{t.relationship}</small>}
                </span>
              </motion.figcaption>
            </motion.figure>
          </AnimatePresence>
        </motion.div>

        {items.length > 1 && (
          <div className="kw__nav">
            <button type="button" className="kw__btn" onClick={() => go(-1)} aria-label="Previous note"><ArrowLeft size={18} /></button>
            <p className="kw__count mono" aria-live="polite"><b>{String(i + 1).padStart(2, '0')}</b> / {String(items.length).padStart(2, '0')}</p>
            <button type="button" className="kw__btn" onClick={() => go(1)} aria-label="Next note"><ArrowRight size={18} /></button>
          </div>
        )}
      </div>
    </section>
  );
}
