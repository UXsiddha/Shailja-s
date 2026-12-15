import { sfx } from '../../../lib/sound';
import { HeroObject } from '../ObjectCanvas';
import { useSvgIds } from './shared';

/* D. Lamp — a small sculptural lamp: travertine base, a brass arc, an opal globe under a
 * tilted lilac ceramic cap. Click/tap pulls the cord: the globe lights and the whole site switches to warm
 * mode — parchment paper, brown ink, amber accents, a soft lamplight (state: store.warm, decision 0032). */
export default function LampObject({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const ids = useSvgIds('stone', 'brass', 'globeOff', 'globeOn', 'cap', 'halo', 'grain');
  return (
    <HeroObject id="lamp" order={6} depth={0.6} drift={[-40, -220]} spin={-4} from="top">
      <button type="button" className={`obj-btn lamp${on ? ' is-on' : ''}`} aria-pressed={on}
        aria-label={on ? 'Lamp, on — the page is in warm mode. Switch it off' : 'Lamp, off. Switch it on to warm the whole page'}
        onClick={() => { onToggle(); sfx('lamp'); }}>
        <svg className="lamp__svg" viewBox="0 0 190 300" aria-hidden="true">
          <defs>
            <linearGradient id={ids.stone} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F1E7D8" /><stop offset=".6" stopColor="#DCCDB7" /><stop offset="1" stopColor="#BFAE95" />
            </linearGradient>
            <linearGradient id={ids.brass} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8A6A2C" /><stop offset=".4" stopColor="#E9CB86" /><stop offset="1" stopColor="#9C7834" />
            </linearGradient>
            <radialGradient id={ids.globeOff} cx="36%" cy="32%" r="70%">
              <stop offset="0" stopColor="#FFFFFF" /><stop offset=".55" stopColor="#ECE9F3" /><stop offset="1" stopColor="#BDB8CC" />
            </radialGradient>
            <radialGradient id={ids.globeOn} cx="45%" cy="45%" r="60%">
              <stop offset="0" stopColor="#FFFDF2" /><stop offset=".5" stopColor="#FFF0C4" /><stop offset="1" stopColor="#FFC873" />
            </radialGradient>
            <linearGradient id={ids.cap} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#D9D6F6" /><stop offset=".5" stopColor="#B7B3EE" /><stop offset="1" stopColor="#7F79CF" />
            </linearGradient>
            <radialGradient id={ids.halo}><stop offset="0" stopColor="#FFD58A" stopOpacity=".75" /><stop offset=".45" stopColor="#FFD58A" stopOpacity=".22" /><stop offset="1" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
            <filter id={ids.grain} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" /><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .2  0 0 0 .25 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
          </defs>
          <circle className="lamp__halo" cx="104" cy="96" r="96" fill={`url(#${ids.halo})`} />
          {/* contact shadow, longer when lit */}
          <ellipse className="lamp__shadow" cx="88" cy="290" rx="64" ry="7" fill="#1E1D2B" opacity=".2" />
          {/* travertine base */}
          <path d="M40 262c0-8 6-12 14-12h68c8 0 14 4 14 12v18c0 6-4 10-10 10H50c-6 0-10-4-10-10z" fill={`url(#${ids.stone})`} />
          <path d="M40 262c0-8 6-12 14-12h68c8 0 14 4 14 12v18c0 6-4 10-10 10H50c-6 0-10-4-10-10z" filter={`url(#${ids.grain})`} />
          <path d="M50 262h76M48 272h80" stroke="#B9A88E" strokeOpacity=".5" strokeWidth=".8" strokeDasharray="6 3 14 4" />
          {/* brass arc */}
          <path d="M70 252C58 196 66 140 98 120" stroke={`url(#${ids.brass})`} strokeWidth="6" fill="none" strokeLinecap="round" />
          {/* opal globe */}
          <circle className="lamp__globe" cx="104" cy="100" r="40" fill={`url(#${on ? ids.globeOn : ids.globeOff})`} />
          <ellipse cx="90" cy="86" rx="10" ry="6" fill="#fff" opacity=".75" transform="rotate(-30 90 86)" />
          {/* tilted ceramic cap */}
          <path d="M58 92c4-34 36-54 70-44 22 7 34 26 32 46-34-14-70-14-102-2z" fill={`url(#${ids.cap})`} />
          <path d="M66 82c10-20 32-30 54-26" stroke="#fff" strokeOpacity=".6" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* pull cord */}
          <g className="lamp__cord">
            <path d="M150 92v52" stroke="#6B6877" strokeWidth="1.2" />
            <circle cx="150" cy="148" r="4.5" fill={`url(#${ids.brass})`} />
          </g>
        </svg>
        <span className="lamp__state mono" aria-hidden="true">{on ? 'on' : 'off'}</span>
      </button>
    </HeroObject>
  );
}
