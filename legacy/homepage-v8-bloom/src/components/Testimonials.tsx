/* Words from people: one large editorial quote at a time. Placeholders until real
 * testimonials are supplied in content.ts — never invented. */
import { useState } from 'react';
import { testimonials } from '../content';
import { Accent, Ph } from './Work';

export default function Testimonials() {
  const items = testimonials.items;
  const [i, setI] = useState(0);
  const t = items[i];
  const initials = t.name.replace(/[[\]]/g, '').split(' ').map(s => s[0]).join('').slice(0, 2);
  return (
    <section className="section words" id="testimonials" aria-labelledby="words-title">
      <div className="wrap">
        <p className="label" data-reveal><span className="seed" aria-hidden="true" />{testimonials.label}</p>
        <h2 className="h2" id="words-title" data-reveal><Accent text={testimonials.heading} /></h2>
        <div data-reveal>
        <figure className="quote" key={i}>
          <span className="quote__mark" aria-hidden="true">“</span>
          <blockquote><p><Ph text={t.quote} /></p></blockquote>
          <figcaption className="quote__by">
            {t.portrait
              ? <img className="quote__face" src={t.portrait} alt="" />
              : <span className="quote__face quote__face--empty" aria-hidden="true">{initials}</span>}
            <span>
              <b><Ph text={t.name} /></b>
              <span><Ph text={t.designation} />, <Ph text={t.organisation} /></span>
            </span>
          </figcaption>
        </figure>
        </div>
        {items.length > 1 && (
          <div className="quote__pager" role="group" aria-label="Choose a testimonial">
            {items.map((_, k) => (
              <button key={k} type="button" className={k === i ? 'is-on' : ''} aria-pressed={k === i} onClick={() => setI(k)}>
                <span className="sr-only">Testimonial {k + 1}</span>
                <span aria-hidden="true">{String(k + 1).padStart(2, '0')}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
