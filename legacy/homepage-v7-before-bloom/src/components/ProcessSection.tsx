import { process } from '../content';
import { Reveal } from '../ui/Chrome';
import { Words } from '../ui/Text';

/* How I work — four numbered steps in a row, separated by hairlines. Copy from the existing portfolio. */
export default function ProcessSection() {
  return (
    <section className="process wrap" id="process" aria-labelledby="process-title">
      <header className="process__head" data-sfx="rise">
        <div>
          <h2 id="process-title" className="process__title"><span className="block"><Words text={process.heading[0]} /></span><span className="block"><Words text={process.heading[1]} delay={0.08} /></span></h2>
        </div>
        <Reveal><p className="process__sub">{process.support}</p></Reveal>
      </header>
      <ol className="process__steps">
        {process.steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 0.08} className="step">
            <span className="step__n mono">0{i + 1}</span>
            <h3 className="step__title">{s.title}</h3>
            <p className="step__body">{s.body}</p>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
