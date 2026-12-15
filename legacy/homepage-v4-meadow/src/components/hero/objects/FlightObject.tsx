import { useState } from 'react';
import { heroObjects } from '../../../content';
import { sfx } from '../../../lib/sound';
import { HeroObject } from '../ObjectCanvas';
import { useSvgIds } from './shared';

/* E. Flight — a miniature die-cast airplane floating over a dotted route, plus a kraft
 * luggage tag on a string. Hover (or tap): the plane noses forward along the route. */
function Plane() {
  const ids = useSvgIds('fuse', 'wing', 'tail', 'glass');
  return (
    <svg className="flight__plane" viewBox="0 0 200 120" aria-hidden="true">
      <defs>
        <linearGradient id={ids.fuse} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#ECEAF4" /><stop offset="1" stopColor="#B9B5CC" />
        </linearGradient>
        <linearGradient id={ids.wing} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F7F6FB" /><stop offset="1" stopColor="#C9C6D9" />
        </linearGradient>
        <linearGradient id={ids.tail} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A9AEFF" /><stop offset="1" stopColor="#5E64D6" />
        </linearGradient>
        <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5B6076" /><stop offset="1" stopColor="#1E1D2B" />
        </linearGradient>
      </defs>
      {/* far wing */}
      <path d="M96 52l40-30h12l-22 34z" fill="#C5C1D6" />
      {/* tail fin + stabiliser */}
      <path d="M30 56L16 20h12l26 32z" fill={`url(#${ids.tail})`} />
      <path d="M22 60l-12 6h16l12-4z" fill="#9C97B8" />
      {/* fuselage */}
      <path d="M24 56c10-8 40-12 100-10 26 1 46 4 56 10 6 4 6 10 0 13-12 6-34 8-60 8-38 0-74-4-92-10-8-3-10-8-4-11z" fill={`url(#${ids.fuse})`} />
      <path d="M40 66c30 4 80 6 132-2" stroke="#8C93F0" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* cockpit + windows */}
      <path d="M168 52c6 1 10 3 12 6h-14z" fill={`url(#${ids.glass})`} />
      <g fill="#4A4F66">{[60, 72, 84, 96, 108, 120, 132, 144].map(x => <rect key={x} x={x} y="53" width="5" height="4" rx="1.5" />)}</g>
      {/* near wing + engine */}
      <path d="M84 64l58 40h14l-30-42z" fill={`url(#${ids.wing})`} />
      <path d="M84 64l58 40" stroke="#fff" strokeWidth="1.2" />
      <rect x="112" y="78" width="22" height="9" rx="4.5" fill="#D9D6E6" stroke="#A9A5BC" strokeWidth=".6" />
      <ellipse cx="134" cy="82.5" rx="2" ry="4.5" fill="#3E3C49" />
      <path d="M40 56c26-4 70-6 120-4" stroke="#fff" strokeWidth="1.6" fill="none" opacity=".9" strokeLinecap="round" />
    </svg>
  );
}

export default function FlightObject() {
  const { note, tag } = heroObjects.flight;
  const [go, setGo] = useState(false);
  return (
    <HeroObject id="flight" order={3} depth={1.35} drift={[-120, -200]} spin={-10} from="left">
      <button type="button" className={`obj-btn flight${go ? ' is-go' : ''}`} aria-label="Miniature airplane. Send it on its way"
        onClick={() => { setGo(g => !g); sfx('whoosh'); }}>
        <svg className="flight__route" viewBox="0 0 320 130" aria-hidden="true">
          <path d="M4 120C60 118 92 70 150 64s110 8 160-30" fill="none" stroke="#6B6877" strokeOpacity=".55" strokeWidth="1.4" strokeDasharray="1 6" strokeLinecap="round" />
          <circle cx="4" cy="120" r="3.2" fill="#8C93F0" />
        </svg>
        <span className="flight__float"><Plane /></span>
        {/* kraft luggage tag on a string */}
        <span className="ltag" aria-hidden="true">
          <svg className="ltag__string" viewBox="0 0 60 40"><path d="M56 4C40 2 24 18 10 32" fill="none" stroke="#C9B68F" strokeWidth="1.4" /></svg>
          <span className="ltag__paper">
            <i className="ltag__hole" />
            <span className="ltag__route mono"><b>{tag.from}</b><span>→</span><b>{tag.to}</b></span>
            <span className="ltag__note hand">{note}</span>
          </span>
        </span>
      </button>
    </HeroObject>
  );
}
