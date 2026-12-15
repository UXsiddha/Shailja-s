import { useState } from 'react';
import { heroObjects } from '../../../content';
import { sfx } from '../../../lib/sound';
import { HeroObject } from '../ObjectCanvas';
import { useSvgIds } from './shared';

/* G. Gwalior distance sign — a miniature Indian highway sign: green retro-reflective face,
 * white border and lettering, bolts, two galvanised posts, a tuft of grass. Seen at a slight
 * angle (CSS 3D). Hover: it wobbles on its posts and a note appears. Tap toggles the note. */
export default function GwaliorSignObject() {
  const [name, dist] = heroObjects.sign.text;
  const ids = useSvgIds('face', 'sheen', 'post', 'grain', 'grass');
  const [note, setNote] = useState(false);
  return (
    <HeroObject id="sign" order={4} depth={1} drift={[200, -200]} spin={10} from="top">
      <button type="button" className={`obj-btn sign${note ? ' is-noted' : ''}`} aria-label={`Road sign reading ${name} ${dist}. ${heroObjects.sign.note}`}
        onClick={() => { setNote(n => !n); sfx('press'); }}>
        <span className="sign__body">
          <svg className="sign__svg" viewBox="0 0 280 250" aria-hidden="true">
            <defs>
              <linearGradient id={ids.face} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1F7A4D" /><stop offset="1" stopColor="#13623C" />
              </linearGradient>
              <linearGradient id={ids.sheen} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".35" stopColor="#fff" stopOpacity="0" /><stop offset=".7" stopColor="#fff" stopOpacity=".06" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={ids.post} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#8E8C98" /><stop offset=".4" stopColor="#E6E4EC" /><stop offset="1" stopColor="#7A7884" />
              </linearGradient>
              <linearGradient id={ids.grass} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8DB368" /><stop offset="1" stopColor="#4F7A3A" /></linearGradient>
              <filter id={ids.grain} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" /><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
            </defs>
            <ellipse cx="140" cy="242" rx="98" ry="6" fill="#1E1D2B" opacity=".16" />
            {/* posts */}
            <rect x="72" y="120" width="9" height="122" rx="2" fill={`url(#${ids.post})`} />
            <rect x="199" y="120" width="9" height="122" rx="2" fill={`url(#${ids.post})`} />
            {/* sign plate: edge (thickness) then face */}
            <rect x="12" y="16" width="256" height="122" rx="10" fill="#0B3F26" transform="translate(3 4)" />
            <rect x="12" y="16" width="256" height="122" rx="10" fill={`url(#${ids.face})`} />
            <rect x="12" y="16" width="256" height="122" rx="10" filter={`url(#${ids.grain})`} />
            <rect x="20" y="24" width="240" height="106" rx="6" fill="none" stroke="#F4F6F2" strokeWidth="3.5" />
            <text x="40" y="76" className="sign__name" fill="#F7F8F4" textLength="200" lengthAdjust="spacingAndGlyphs">{name}</text>
            <path d="M40 88h200" stroke="#F4F6F2" strokeOpacity=".35" strokeWidth="1" />
            <text x="240" y="118" textAnchor="end" className="sign__dist" fill="#F7F8F4">{dist}</text>
            <rect x="12" y="16" width="256" height="122" rx="10" fill={`url(#${ids.sheen})`} />
            {/* bolts */}
            <g fill="#C9CCC4" stroke="#5D6A62" strokeWidth=".6">
              <circle cx="76.5" cy="34" r="2.6" /><circle cx="76.5" cy="120" r="2.6" /><circle cx="203.5" cy="34" r="2.6" /><circle cx="203.5" cy="120" r="2.6" />
            </g>
            {/* grass tufts */}
            <path d="M58 242c2-12 6-18 10-22-2 8-2 14 0 22zm8 0c2-16 8-24 14-28-4 10-6 18-6 28zm10 0c0-8 2-12 6-16-2 6-2 10 0 16zM186 242c2-10 6-16 10-20-2 8-2 14 0 20zm8 0c2-14 6-20 12-24-4 8-4 16-4 24zm10 0c0-6 2-10 4-12-1 4-1 8 0 12z" fill={`url(#${ids.grass})`} />
          </svg>
        </span>
        <span className="obj-note obj-note--sign hand" aria-hidden="true">
          <svg viewBox="0 0 40 30" width="34" height="26"><path d="M36 4C26 6 14 14 8 26m0 0l-2-9m2 9l8-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          {heroObjects.sign.note}
        </span>
      </button>
    </HeroObject>
  );
}
