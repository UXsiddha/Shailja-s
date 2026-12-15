import { useState } from 'react';
import { heroObjects } from '../../../content';
import { sfx } from '../../../lib/sound';
import { HeroObject } from '../ObjectCanvas';
import { useSvgIds } from './shared';

/* C. Lighter — a small vintage brushed-steel lighter. Hover: lifts and turns.
 * Tap: the lid flips open, the wheel throws a brief spark and a small flame flickers. */
export default function LighterObject() {
  const ids = useSvgIds('steel', 'steelLid', 'edge', 'flame', 'glow');
  const [open, setOpen] = useState(false);
  return (
    <HeroObject id="lighter" order={7} depth={0.7} drift={[-80, 160]} spin={-14} from="bottom">
      <button type="button" className={`obj-btn lighter${open ? ' is-open' : ''}`} aria-pressed={open}
        aria-label={open ? 'Vintage lighter, lid open. Close it' : 'Vintage lighter. Flip the lid'}
        onClick={() => { setOpen(o => !o); sfx('tick'); }}>
        <svg className="lighter__svg" viewBox="0 0 90 150" aria-hidden="true">
          <defs>
            <linearGradient id={ids.steel} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8C8A96" /><stop offset=".18" stopColor="#E9E7EF" /><stop offset=".34" stopColor="#B9B7C4" />
              <stop offset=".6" stopColor="#F5F4F8" /><stop offset=".82" stopColor="#A3A1AE" /><stop offset="1" stopColor="#6F6D7A" />
            </linearGradient>
            <linearGradient id={ids.steelLid} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#9896A2" /><stop offset=".2" stopColor="#F1F0F5" /><stop offset=".5" stopColor="#C3C1CD" /><stop offset=".78" stopColor="#ECEBF1" /><stop offset="1" stopColor="#7C7A87" />
            </linearGradient>
            <linearGradient id={ids.edge} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".8" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <radialGradient id={ids.flame} cx="50%" cy="80%" r="70%">
              <stop offset="0" stopColor="#FFFFFF" /><stop offset=".25" stopColor="#FFE9A8" /><stop offset=".6" stopColor="#FFB04A" /><stop offset="1" stopColor="#F06A2A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={ids.glow}><stop offset="0" stopColor="#FFC56B" stopOpacity=".5" /><stop offset="1" stopColor="#FFC56B" stopOpacity="0" /></radialGradient>
          </defs>
          <ellipse cx="46" cy="144" rx="34" ry="5" fill="#1E1D2B" opacity=".18" />
          {/* flame + chimney (visible when open) */}
          <g className="lighter__inside">
            <circle cx="40" cy="30" r="26" fill={`url(#${ids.glow})`} />
            {/* a brief spark from the wheel as the lid opens */}
            <g className="lighter__sparks" stroke="#FFC56B" strokeWidth="1.6" strokeLinecap="round">
              <path d="M40 22l-12-12" /><path d="M42 20l0-16" /><path d="M46 22l12-12" /><path d="M36 28l-16-2" /><path d="M48 28l16-2" />
            </g>
            <path className="lighter__flame" d="M40 8c7 9 10 15 10 21 0 7-4 11-10 11s-10-4-10-11c0-6 4-12 10-21z" fill={`url(#${ids.flame})`} />
            <rect x="24" y="34" width="32" height="26" rx="2" fill={`url(#${ids.steel})`} />
            <g fill="#4C4A57" opacity=".65">{[30, 37, 44, 51].map(x => [39, 46, 53].map(y => <circle key={`${x}${y}`} cx={x - 1} cy={y} r="1.6" />))}</g>
          </g>
          {/* body */}
          <rect x="14" y="58" width="62" height="84" rx="7" fill={`url(#${ids.steel})`} />
          <rect x="14" y="58" width="62" height="84" rx="7" fill="none" stroke="#5E5C69" strokeOpacity=".5" />
          <path d="M20 66h50" stroke={`url(#${ids.edge})`} strokeWidth="2" />
          {/* engraved line motif */}
          <g stroke="#6A6875" strokeOpacity=".55" fill="none" strokeWidth=".9">
            <rect x="26" y="84" width="38" height="40" rx="3" />
            <path d="M45 90l3 8 8 .5-6 5 2 8-7-4.5-7 4.5 2-8-6-5 8-.5z" />
          </g>
          {/* lid, hinged on the right */}
          <g className="lighter__lid">
            <path d="M14 58V26c0-5 3-8 8-8h46c5 0 8 3 8 8v32z" fill={`url(#${ids.steelLid})`} />
            <path d="M14 58V26c0-5 3-8 8-8h46c5 0 8 3 8 8v32z" fill="none" stroke="#5E5C69" strokeOpacity=".5" />
            <path d="M20 24h50" stroke="#fff" strokeOpacity=".7" strokeWidth="1.5" />
          </g>
          <rect x="72" y="50" width="7" height="16" rx="2" fill="#8F8D99" />
          <path d="M14 58h62" stroke="#3E3C49" strokeOpacity=".55" strokeWidth="1.2" />
        </svg>
        <span className="obj-note obj-note--lighter hand" aria-hidden="true">{heroObjects.lighter.note}</span>
      </button>
    </HeroObject>
  );
}
