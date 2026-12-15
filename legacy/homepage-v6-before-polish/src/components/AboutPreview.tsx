import { motion, type Variants } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { about, journal } from '../content';
import { navigate } from '../lib/router';
import { motionTokens } from '../lib/tokens';
import MaskText from '../ui/MaskText';

/* About, on the homepage (decisions 0053, 0059): a portrait on a soft peach surface, then the heading (rising line by
 * line), one sentence and a link to the About page. The portrait is a visible placeholder until a photo is supplied
 * (journal.portrait.src). Only the link is clickable. */
const ease = motionTokens.ease as unknown as number[];
const col: Variants = { hide: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } } };
const item: Variants = { hide: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };
const pic: Variants = { hide: { opacity: 0, scale: 0.96, y: 24 }, show: { opacity: 1, scale: 1, y: 0, transition: { duration: 1, ease } } };

export default function AboutPreview() {
  const p = about.preview;
  const src = journal.portrait.src;
  return (
    <section className="abp" id="about" data-tod="0.74" aria-labelledby="about-title" data-chapter="about">
      <motion.div className="wrap abp__grid" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.3 }} variants={col}>
        <motion.figure className="abp__pic" variants={pic}>
          {src ? <img src={src} alt={journal.portrait.alt} loading="lazy" /> : (
            <span className="abp__ph" aria-label="Portrait placeholder — photo to be added" role="img">
              <span className="mono">portrait.jpg</span><span>[Your photo here]</span>
            </span>
          )}
        </motion.figure>
        <div className="abp__text">
          <MaskText as="h2" id="about-title" className="abp__title" text={p.heading} />
          <motion.p className="abp__body" variants={item}>{p.body}</motion.p>
          <motion.a variants={item} className="abp__link" href="/about" onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); navigate('/about'); }}>
            {p.link} <ArrowRight size={18} aria-hidden="true" />
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}
