/* About me on the home page (0132), after the reference's: a small heading, the first paragraph large and
 * lighting up word by word, her role under it, and a link into the About book (its own dark page,
 * AboutBook.tsx) through the bend sheet. Copy: content.ts → aboutGlass, glassHome, sectionLabels. */
import { aboutGlass, glassHome, sectionLabels } from '../content';
import { go } from '../lib/route';
import Title from './Title';
import Words from './Words';

export default function About() {
  return (
    <section className="sec abt" id="about" aria-labelledby="ab-title">
      <div className="sec__head"><Title id="ab-title" text={sectionLabels.about} /></div>
      <Words className="abt__bio" text={aboutGlass.bio[0]} />
      <p className="abt__role">{aboutGlass.role}</p>
      <a className="abt__more" href="/about" onClick={e => { e.preventDefault(); go({ to: '/about', label: glassHome.more }); }}>{glassHome.more} <span aria-hidden="true">→</span></a>
    </section>
  );
}
