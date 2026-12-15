import { motion, type Variants } from 'framer-motion';
import { about, journal } from '../content';
import { isPlaceholder } from '../content';
import { motionTokens } from '../lib/tokens';

/* About (decision 0052) — simple, personal, a continuation of the hero.
 * Left: a small label, one headline and a short conversational introduction (the details grid was removed, 0053).
 * Right: a large paper-cut portrait (placeholder until a photo is set) with three of her hero objects.
 * Interactions are few: the portrait straightens and lifts on hover, the artefacts nudge, and the section
 * eases in once as it arrives. Used on the homepage and, as the page's h1, on /about.
 * Copy is verified (about.intro, about.facts, a lesson from the case studies); anything personal that isn't
 * known yet stays a visible [placeholder] in content.ts. */

const ease = motionTokens.ease as unknown as number[];
const col: Variants = { hide: {}, show: { transition: { staggerChildren: 0.09 } } };
const item: Variants = { hide: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };
const art: Variants = { hide: { opacity: 0, scale: 0.8, rotate: 0 }, show: (r: number) => ({ opacity: 1, scale: 1, rotate: r, transition: { type: 'spring', duration: 0.9, bounce: 0.35 } }) };
const ph = (s: string) => (isPlaceholder(s) ? ' ph' : '');


export default function AboutSection({ page = false }: { page?: boolean }) {
  const H = page ? 'h1' : 'h2';
  const portrait = journal.portrait.src;
  return (
    <section className={`ab${page ? ' ab--page' : ''}`} id={page ? undefined : 'about'} aria-labelledby="about-title" data-chapter="about">
      <motion.div className="wrap ab__grid" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.25 }} variants={col}>
        <div className="ab__text">
          <motion.p className="ab__label" variants={item}>{about.label}</motion.p>
          <motion.div variants={item}><H id="about-title" className="ab__title">{about.headline}</H></motion.div>
          <motion.p className="ab__lead" variants={item}>{journal.me.hello} {about.intro}</motion.p>
          <motion.p className={`ab__bio${ph(about.bio)}`} variants={item}>{about.bio}</motion.p>
        </div>

        <motion.div className="ab__visual" variants={item}>
          <figure className="ab__portrait" tabIndex={0} aria-label={portrait ? journal.portrait.alt : 'Portrait placeholder — photo to be added'}>
            <span className="ab__tape ab__tape--a" aria-hidden="true" /><span className="ab__tape ab__tape--b" aria-hidden="true" />
            <span className="ab__paper">
              {portrait ? <img src={portrait} alt={journal.portrait.alt} /> : (
                <span className="ab__empty" aria-hidden="true"><span className="mono">portrait.png</span><span>Your photo goes here</span></span>
              )}
            </span>
          </figure>
          {/* three of her things, from the hero */}
          <motion.img className="ab__art ab__art--rio" src="/assets/about/rio.webp" alt="Rio the Chihuahua" variants={art} custom={-6} draggable={false} />
          <motion.img className="ab__art ab__art--tea" src="/assets/about/tea.webp" alt="A glass of peach iced tea" variants={art} custom={5} draggable={false} />
          <motion.img className="ab__art ab__art--plane" src="/assets/about/plane.webp" alt="A miniature airplane" variants={art} custom={-4} draggable={false} />
        </motion.div>
      </motion.div>
    </section>
  );
}
