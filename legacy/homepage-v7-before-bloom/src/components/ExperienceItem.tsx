import type { Stage } from '../content';
import { isPlaceholder } from '../content';

/* One numbered stage of the journey. Company / position / duration / achievements are editable in content.ts. */
export default function ExperienceItem({ s }: { s: Stage }) {
  const ph = (x: string) => (isPlaceholder(x) ? 'ph' : '');
  return (
    <div className="xp">
      <span className="xp__n" aria-hidden="true">{s.n}</span>
      <div className="xp__body">
        {s.note && <span className="xp__note hand" aria-hidden="true">{s.note}</span>}
        <h3 className="xp__title"><span className="sr-only">{s.n} — </span><span className={ph(s.title)}>{s.title}</span></h3>
        <p className={`xp__text ${ph(s.body)}`}>{s.body}</p>
        <p className="xp__meta mono">
          {[s.org, s.role, s.dates].filter(Boolean).map((x, i) => <span key={i} className={ph(x)}>{x}</span>)}
        </p>
        {s.achievements.length > 0 && <ul className="xp__ach">{s.achievements.map((a, i) => <li key={i}><span className={ph(a)}>{a}</span></li>)}</ul>}
      </div>
    </div>
  );
}
