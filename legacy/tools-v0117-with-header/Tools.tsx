/* Tool stack: the tools as tiles on a turning drum (a 3D ticker). Twenty-four tiles (the eight tools three times)
 * stand around a ring in CSS 3D, wider than the screen so the band runs edge to edge, tipped towards you a little; the ring turns slowly and the tiles on
 * the far side are hidden, so you see a band of tools rolling past. Hovering the band holds it still
 * and lifts the tile under the pointer. Logos: Simple Icons (CC0), white; a tool without an available
 * mark gets its initial instead.
 *
 * Screen readers get the plain list. Motion off: no drum, the tiles simply sit in a row. */
import { tools } from '../content';
import { TOOL_ICONS } from '../lib/toolIcons';
import { useMotionOff } from '../lib/motion';
import { SecLabel } from './bits';

function Tile({ name, icon }: { name: string; icon: string }) {
  return (
    <span className="tool">
      {icon && TOOL_ICONS[icon]
        ? <svg className="tool__ic" viewBox="0 0 24 24" aria-hidden="true"><path d={TOOL_ICONS[icon]} /></svg>
        : <span className="tool__ic tool__ic--letter" aria-hidden="true">{name[0]}</span>}
      <span className="tool__name">{name}</span>
    </span>
  );
}

export default function Tools() {
  const off = useMotionOff();
  const ring = [...tools.items, ...tools.items, ...tools.items];   // three rounds: a ring wide enough to run past both screen edges
  return (
    <section className="tools" id="tools" aria-labelledby="tools-title">
      <div className="wrap"><SecLabel n="" id="tools-title">{tools.label}</SecLabel></div>
      <ul className="sr-only">{tools.items.map(t => <li key={t.name}>{t.name}</li>)}</ul>
      {off ? (
        <div className="tools__row wrap" aria-hidden="true">{tools.items.map(t => <Tile key={t.name} {...t} />)}</div>
      ) : (
        <div className="drum" aria-hidden="true" data-reveal style={{ ['--n' as string]: ring.length }}>
          <div className="drum__tilt">
            <div className="drum__ring">
              {ring.map((t, i) => (
                <div key={i} className="drum__face" style={{ ['--i' as string]: i }}><Tile {...t} /></div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
