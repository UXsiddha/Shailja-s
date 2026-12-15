import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { testimonials, isPlaceholder } from '../content';
import { Reveal } from '../ui/Chrome';
import { Words } from '../ui/Text';
import { motionTokens } from '../lib/tokens';
import TestimonialCard, { Avatar } from './TestimonialCard';

/* One large featured quote + a list to choose from. Add testimonials in content.ts. */
export default function TestimonialsSection() {
  const [i, setI] = useState(0);
  const t = testimonials.items[i];
  return (
    <section className="words" id="words" aria-labelledby="words-title" data-chapter="words">
      <div className="wrap">
        <header className="words__head">
          <h2 id="words-title" className="display"><Words text={testimonials.heading} /></h2>
          <p className="words__note mono">{testimonials.note}</p>
        </header>
        <div className="words__grid">
          <Reveal className="feature">
            <span className="feature__mark" aria-hidden="true">“</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.figure key={i} className="feature__fig" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={motionTokens.tween.base}>
                <blockquote className={isPlaceholder(t.quote) ? 'feature__q ph' : 'feature__q'}>{t.quote}</blockquote>
                <figcaption className="feature__who"><Avatar t={t} size={56} /><span><b>{t.name}</b><small>{t.designation} · {t.company}</small></span></figcaption>
              </motion.figure>
            </AnimatePresence>
          </Reveal>
          <ul className="tlist" aria-label="Choose a testimonial">
            {testimonials.items.map((x, k) => <TestimonialCard key={k} t={x} i={k} active={k === i} onSelect={() => setI(k)} />)}
          </ul>
        </div>
      </div>
    </section>
  );
}
