import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { testimonials, isPlaceholder } from '../content';
import { prefersReducedMotion } from '../lib/spring';
import MaskText from '../ui/MaskText';

/* Kind words (decision 0059) — one large quote at a time: the heading first, then the quote, then the person.
 * Previous / next (buttons, ← → on the stage, swipe) crossfade with a short rise. No autoplay. Only genuine
 * testimonials belong here: until they're supplied, [bracketed] placeholders show as such. (The paper-note version
 * is in git history / decision 0026.) */
const ph = (s: string) => (isPlaceholder(s) ? ' ph' : '');
const EASE = [0.22, 1, 0.36, 1] as const;

export default function TestimonialsSection() {
  const items = testimonials.items;
  const [i, setI] = useState(0);
  const go = (d: 1 | -1) => setI(k => (k + d + items.length) % items.length);
  const t = items[i];
  const reduced = prefersReducedMotion();
  let x0: number | null = null;
  return (
    <section className="kw2" id="words" data-tod="0.8" aria-labelledby="words-title" data-chapter="words">
      <div className="wrap kw2__wrap">
        <header className="kw2__head">
          <MaskText as="h2" id="words-title" className="kw2__title" text={testimonials.heading} />
          {items.some(x => isPlaceholder(x.quote)) && <p className="kw2__note mono">{testimonials.note}</p>}
        </header>
        <motion.div className="kw2__stage" tabIndex={0} role="group" aria-roledescription="carousel" aria-label="Testimonials. Use the left and right arrow keys to move between them."
          initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
          onKeyDown={e => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); }}
          onPointerDown={e => { x0 = e.clientX; }} onPointerUp={e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); }}>
          <span className="kw2__mark" aria-hidden="true">“</span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure key={i} className="kw2__fig" aria-label={`${i + 1} of ${items.length}`}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={reduced ? { opacity: 0 } : { opacity: 0, y: -12 }} transition={{ duration: 0.5, ease: EASE }}>
              <blockquote className={`kw2__q${ph(t.quote)}`}>{t.quote}</blockquote>
              <motion.figcaption className="kw2__who" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE, delay: 0.18 }}>
                <span className="kw2__face" aria-hidden="true">{t.photo ? <img src={t.photo} alt="" /> : <span className="mono">photo</span>}</span>
                <span className="kw2__id">
                  <b className={ph(t.name).trim()}>{t.name}</b>
                  <small><span className={ph(t.designation).trim()}>{t.designation}</span>{t.company && <> · <span className={ph(t.company).trim()}>{t.company}</span></>}</small>
                </span>
              </motion.figcaption>
            </motion.figure>
          </AnimatePresence>
        </motion.div>
        {items.length > 1 && (
          <div className="kw2__nav">
            <button type="button" className="kw2__btn" onClick={() => go(-1)} aria-label="Previous testimonial"><ArrowLeft size={18} /></button>
            <p className="kw2__count mono" aria-live="polite"><b>{String(i + 1).padStart(2, '0')}</b> / {String(items.length).padStart(2, '0')}</p>
            <button type="button" className="kw2__btn" onClick={() => go(1)} aria-label="Next testimonial"><ArrowRight size={18} /></button>
          </div>
        )}
      </div>
    </section>
  );
}
