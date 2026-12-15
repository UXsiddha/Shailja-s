/* Project covers: one studio family. Every cover is a tinted seamless sweep in the
 * project's own colour, soft key light from the upper left, a contact shadow on the
 * floor and a glass disc catching the light. Case studies with real screens show
 * them in device frames; projects without screens yet get an abstract interface
 * (no words, no names) until real screenshots are added in content.ts. */
import type { Project } from '../content';

function Bars({ rows }: { rows: (number | 'gap' | 'chip' | 'bubble-l' | 'bubble-r')[] }) {
  return (
    <div className="ui">
      {rows.map((r, i) =>
        r === 'gap' ? <i key={i} className="ui__gap" /> :
        r === 'chip' ? <i key={i} className="ui__chips"><b /><b /><b /></i> :
        r === 'bubble-l' ? <i key={i} className="ui__bubble ui__bubble--l"><b /><b /></i> :
        r === 'bubble-r' ? <i key={i} className="ui__bubble ui__bubble--r"><b /></i> :
        <i key={i} className="ui__bar" style={{ width: `${r}%` }} />)}
    </div>
  );
}

function Phone({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`dev-phone ${className}`}><div className="dev-phone__screen">{children}</div></div>;
}

export default function Cover({ p }: { p: Project }) {
  const c = p.cover;
  let scene: React.ReactNode;
  switch (c.kind) {
    case 'browser':
      scene = (
        <>
          <div className="dev-browser">
            <div className="dev-browser__bar"><i /><i /><i /></div>
            <img src={c.main} alt="" loading="lazy" decoding="async" />
          </div>
          {c.side && <div className="dev-card"><img src={c.side} alt="" loading="lazy" decoding="async" /></div>}
        </>
      );
      break;
    case 'phones':
      scene = (
        <>
          <Phone className="dev-phone--back"><img src={c.back} alt="" loading="lazy" decoding="async" /></Phone>
          <Phone className="dev-phone--front"><img src={c.front} alt="" loading="lazy" decoding="async" /></Phone>
        </>
      );
      break;
    case 'chat':
      scene = (
        <>
          <Phone className="dev-phone--solo">
            <div className="ui-chat">
              <Bars rows={[38, 'gap', 'bubble-l', 'bubble-r', 'bubble-l', 'chip', 'bubble-r', 'bubble-l']} />
              <i className="ui-chat__input" />
            </div>
          </Phone>
          <div className="glass-chip glass-chip--a"><i className="glass-chip__ic" /><Bars rows={[78, 52]} /></div>
          <div className="glass-chip glass-chip--b"><i className="glass-chip__ic glass-chip__ic--sage" /><Bars rows={[70, 44]} /></div>
        </>
      );
      break;
    case 'store':
      scene = (
        <>
          <div className="dev-tablet">
            <div className="ui-store">
              <i className="ui-store__hero" />
              <div className="ui-store__grid">{Array.from({ length: 6 }, (_, i) => <i key={i}><b /><Bars rows={[70, 40]} /></i>)}</div>
            </div>
          </div>
          <Phone className="dev-phone--side">
            <div className="ui-store ui-store--m">
              <i className="ui-store__hero" />
              <div className="ui-store__grid">{Array.from({ length: 4 }, (_, i) => <i key={i}><b /></i>)}</div>
            </div>
          </Phone>
        </>
      );
      break;
    case 'emr':
      scene = (
        <div className="dev-laptop">
          <div className="dev-laptop__lid">
            <div className="ui-emr">
              <div className="ui-emr__side"><Bars rows={[70, 55, 62, 'gap', 48, 58]} /></div>
              <div className="ui-emr__doc"><Bars rows={[44, 'gap', 92, 88, 95, 60, 'gap', 90, 84, 70]} /></div>
              <div className="ui-emr__ai"><i className="ui-emr__spark" /><Bars rows={[80, 64, 'gap', 72, 50]} /></div>
            </div>
          </div>
          <div className="dev-laptop__base" />
        </div>
      );
      break;
  }
  return (
    <figure className={`cover cover--${c.kind} tone-${p.tone}`}>
      <div className="cover__stage" role="img" aria-label={c.alt}>
        <div className="cover__light" />
        <div className="cover__disc" />
        <div className="cover__floor" />
        <div className="cover__scene">{scene}</div>
      </div>
    </figure>
  );
}
