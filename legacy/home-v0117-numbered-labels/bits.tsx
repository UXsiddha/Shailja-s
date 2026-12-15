import { isPlaceholder } from '../content';

/** renders placeholder text ([like this]) with the dashed placeholder style */
export function Ph({ text, as: Tag = 'span', className = '' }: { text: string; as?: 'span' | 'p' | 'dd'; className?: string }) {
  const ph = isPlaceholder(text);
  return <Tag className={`${className}${ph ? ' ph' : ''}`.trim() || undefined}>{text}</Tag>;
}

/** a big headline line that slides up out of a mask when revealed */
export function Line({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <span className={`line ${className}`} style={{ ['--d' as string]: `${delay}ms` }}>
      <span className="line__in">{children}</span>
    </span>
  );
}

export const Arrow = ({ dir = 'right' }: { dir?: 'right' | 'down' | 'up' | 'ne' }) => {
  const r = { right: 0, down: 90, up: -90, ne: -45 }[dir];
  return (
    <svg className="arrow" viewBox="0 0 16 16" aria-hidden="true" style={{ transform: `rotate(${r}deg)` }}>
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
};

/** a heading whose words blur, rise and sharpen in one after another when revealed
 *  (the reveal is triggered by the nearest [data-reveal] ancestor, or the element itself) */
export function Words({ text, delay = 0 }: { text: string; delay?: number }) {
  const words = text.split(' ');
  return (
    <span className="wrd" data-reveal>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className="wrd__w" style={{ ['--wi' as string]: i, ['--wd' as string]: `${delay}ms` }}>{w}{i < words.length - 1 ? ' ' : ''}</span>
        ))}
      </span>
    </span>
  );
}

/** the numbered label that opens each section: "01 — Work" */
export function SecLabel({ n, children, id }: { n: string; children: React.ReactNode; id?: string }) {
  return <p className="sec-label" id={id} data-reveal><span className="sec-label__n">{n}</span><span className="sec-label__rule" aria-hidden="true" />{children}</p>;
}
