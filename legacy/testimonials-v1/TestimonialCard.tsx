import type { Testimonial } from '../content';
import { isPlaceholder } from '../content';

const ph = (x: string) => (isPlaceholder(x) ? 'ph' : '');

export function Avatar({ t, size = 44 }: { t: Testimonial; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size }} aria-hidden="true">
      {t.photo ? <img src={t.photo} alt="" /> : <span>{isPlaceholder(t.name) ? '?' : t.name[0]}</span>}
    </span>
  );
}

/* A selectable card in the testimonials list. */
export default function TestimonialCard({ t, i, active, onSelect }: { t: Testimonial; i: number; active: boolean; onSelect: () => void }) {
  return (
    <li>
      <button className={`tcard${active ? ' is-active' : ''}`} aria-pressed={active} onClick={onSelect} onMouseEnter={() => matchMedia('(hover: hover)').matches && onSelect()}>
        <span className="tcard__n mono">0{i + 1}</span>
        <Avatar t={t} />
        <span className="tcard__who">
          <b className={ph(t.name)}>{t.name}</b>
          <small><span className={ph(t.designation)}>{t.designation}</span> · <span className={ph(t.company)}>{t.company}</span></small>
          <small className={ph(t.relationship)}>{t.relationship}</small>
        </span>
      </button>
    </li>
  );
}
