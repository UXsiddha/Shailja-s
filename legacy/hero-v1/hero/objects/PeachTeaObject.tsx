import { useState } from 'react';
import { heroObjects } from '../../../content';
import { sfx } from '../../../lib/sound';
import { HeroObject } from '../ObjectCanvas';
import { useSvgIds } from './shared';

/* B. Peach iced tea — an editorial product shot of a glass: transparent tumbler,
 * peach tea, ice, peach slices, condensation. Hover: the ice bobs and the surface
 * tilts. Tap: a stir (ice clinks round). */
export default function PeachTeaObject() {
  const ids = useSvgIds('tea', 'glass', 'rim', 'ice', 'peach', 'peachIn', 'clip', 'shadow', 'blur', 'straw');
  const [stir, setStir] = useState(0);
  return (
    <HeroObject id="tea" order={5} depth={0.9} drift={[220, 140]} spin={-6} from="right">
      <button type="button" className={`obj-btn tea${stir % 2 ? ' is-stir-a' : stir ? ' is-stir-b' : ''}`} aria-label="A glass of peach iced tea. Give it a stir"
        onClick={() => { setStir(s => s + 1); sfx('sip'); }}>
        <svg className="tea__svg" viewBox="0 0 170 250" aria-hidden="true">
          <defs>
            <linearGradient id={ids.tea} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#F9C28F" stopOpacity=".86" /><stop offset=".55" stopColor="#F09A62" stopOpacity=".9" /><stop offset="1" stopColor="#D9733F" stopOpacity=".95" />
            </linearGradient>
            <linearGradient id={ids.glass} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".12" stopColor="#fff" stopOpacity=".1" /><stop offset=".7" stopColor="#fff" stopOpacity=".04" /><stop offset=".9" stopColor="#fff" stopOpacity=".4" /><stop offset="1" stopColor="#fff" stopOpacity=".12" />
            </linearGradient>
            <linearGradient id={ids.ice} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".85" /><stop offset=".5" stopColor="#FFF4EA" stopOpacity=".35" /><stop offset="1" stopColor="#fff" stopOpacity=".6" />
            </linearGradient>
            <radialGradient id={ids.peach} cx="50%" cy="100%" r="100%">
              <stop offset="0" stopColor="#FFE3A3" /><stop offset=".45" stopColor="#FFC27A" /><stop offset=".8" stopColor="#F28A55" /><stop offset="1" stopColor="#D5553A" />
            </radialGradient>
            <linearGradient id={ids.straw} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#B7B3EE" /><stop offset=".5" stopColor="#E4E1F7" /><stop offset="1" stopColor="#9C97E4" />
            </linearGradient>
            <radialGradient id={ids.shadow} cx="50%" cy="50%" r="50%">
              <stop offset="0" stopColor="#B4532A" stopOpacity=".32" /><stop offset=".6" stopColor="#1E1D2B" stopOpacity=".12" /><stop offset="1" stopColor="#1E1D2B" stopOpacity="0" />
            </radialGradient>
            <clipPath id={ids.clip}><path d="M33 52h104l-10 172c-1 9-6 13-15 13H58c-9 0-14-4-15-13z" /></clipPath>
            <filter id={ids.blur}><feGaussianBlur stdDeviation="1.2" /></filter>
          </defs>
          {/* cast shadow with a peach caustic */}
          <ellipse cx="92" cy="240" rx="70" ry="9" fill={`url(#${ids.shadow})`} />
          {/* straw behind the rim */}
          <g className="tea__straw"><rect x="104" y="4" width="9" height="170" rx="4.5" fill={`url(#${ids.straw})`} transform="rotate(12 108 90)" /></g>
          <g clipPath={`url(#${ids.clip})`}>
            <g className="tea__liquid">
              <path d="M20 92q65-9 130 0v160H20z" fill={`url(#${ids.tea})`} />
              <path d="M20 92q65-9 130 0" stroke="#FFE7C9" strokeOpacity=".7" strokeWidth="2" fill="none" />
            </g>
            {/* peach slice inside the glass */}
            <path d="M52 196c8-26 42-32 62-12-22-4-44 0-62 12z" fill={`url(#${ids.peach})`} opacity=".9" />
            <g className="tea__ice">
              <rect className="ice ice--1" x="48" y="74" width="34" height="32" rx="7" fill={`url(#${ids.ice})`} stroke="#fff" strokeOpacity=".7" transform="rotate(-14 65 90)" />
              <rect className="ice ice--2" x="84" y="80" width="32" height="30" rx="7" fill={`url(#${ids.ice})`} stroke="#fff" strokeOpacity=".7" transform="rotate(18 100 95)" />
              <rect className="ice ice--3" x="60" y="112" width="30" height="28" rx="6" fill={`url(#${ids.ice})`} stroke="#fff" strokeOpacity=".5" opacity=".75" transform="rotate(8 75 126)" />
              <rect className="ice ice--4" x="96" y="124" width="26" height="24" rx="6" fill={`url(#${ids.ice})`} stroke="#fff" strokeOpacity=".45" opacity=".6" transform="rotate(-22 109 136)" />
            </g>
            {/* bubbles */}
            <g fill="#fff" opacity=".55"><circle cx="60" cy="170" r="1.6" /><circle cx="104" cy="182" r="1.2" /><circle cx="86" cy="208" r="1.8" /><circle cx="72" cy="150" r="1" /><circle cx="116" cy="160" r="1.4" /></g>
          </g>
          {/* glass walls + heavy base */}
          <path d="M33 52h104l-10 172c-1 9-6 13-15 13H58c-9 0-14-4-15-13z" fill={`url(#${ids.glass})`} stroke="#fff" strokeOpacity=".75" strokeWidth="1.4" />
          <path d="M45 222c10 6 70 6 80 0l-1 6c-1 6-5 9-12 9H58c-7 0-11-3-12-9z" fill="#fff" opacity=".35" />
          <ellipse cx="85" cy="52" rx="52" ry="6" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.6" />
          <path d="M40 62l8 150" stroke="#fff" strokeOpacity=".75" strokeWidth="4" strokeLinecap="round" filter={`url(#${ids.blur})`} />
          <path d="M126 70l-5 120" stroke="#fff" strokeOpacity=".4" strokeWidth="2" strokeLinecap="round" />
          {/* condensation */}
          <g className="tea__drops" fill="#fff">
            {[[52, 120, 2.2], [58, 150, 1.6], [47, 175, 2.6], [64, 200, 1.4], [110, 140, 2], [118, 172, 1.7], [104, 205, 2.4], [92, 128, 1.2], [74, 186, 1.5], [122, 110, 1.3], [55, 96, 1.1], [100, 100, 1.2]].map(([x, y, r], i) => (
              <g key={i}><circle cx={x} cy={y} r={r} opacity=".7" /><circle cx={x + r * 0.3} cy={y + r * 0.35} r={r * 0.55} fill="#C2632F" opacity=".25" /></g>
            ))}
            <path d="M47 178c0 10 1 18 2 26" stroke="#fff" strokeOpacity=".55" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <path d="M104 208c0 6 0 10 1 16" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2" fill="none" strokeLinecap="round" />
          </g>
          {/* peach wedge hooked on the rim */}
          <g className="tea__wedge">
            <path d="M20 50c6-30 44-44 70-26-10 2-18 8-22 16-14-8-34-4-48 10z" fill={`url(#${ids.peach})`} />
            <path d="M24 46c10-14 30-18 44-8" stroke="#FFF1C9" strokeOpacity=".7" strokeWidth="1.4" fill="none" />
            <path d="M68 40c3 4 3 10 0 16" stroke="#C04B30" strokeOpacity=".4" strokeWidth="2" fill="none" />
          </g>
        </svg>
        <span className="obj-note obj-note--tea hand" aria-hidden="true">{heroObjects.tea.note}</span>
      </button>
    </HeroObject>
  );
}
