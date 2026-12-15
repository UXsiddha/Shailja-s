import { sfx } from '../../../lib/sound';
import { HeroObject } from './Inline';
import { GrainFilter, useSvgIds } from './shared';

/* D. Lamp — a small sculptural lamp: travertine base, a brass arc, an opal globe under a
 * tilted lilac ceramic cap. Click/tap pulls the cord: the globe lights and the whole site switches to warm
 * mode — parchment paper, brown ink, amber accents, a soft lamplight (state: store.warm, decision 0032). */
export default function LampObject({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  const ids = useSvgIds('halo', 'grain', 'globeClip', 'lamp');
  return (
    <HeroObject id="lamp" order={6} depth={0.6} drift={[-40, -220]} spin={-4} from="top">
      <button type="button" className={`obj-btn lamp${on ? ' is-on' : ''}`} aria-pressed={on}
        aria-label={on ? 'Lamp, on — the page is in warm mode. Switch it off' : 'Lamp, off. Switch it on to warm the whole page'}
        onClick={() => { onToggle(); sfx('lamp'); }}>
        <svg className="lamp__svg" viewBox="0 0 190 300" aria-hidden="true">
          {/* 0077: matte travertine, a fine brass arc, an opal globe and a glazed lilac cap; flat tones, one shade each */}
          <defs>
            <radialGradient id={ids.halo}><stop offset="0" stopColor="#FFD58A" stopOpacity=".6" /><stop offset=".45" stopColor="#FFD58A" stopOpacity=".18" /><stop offset="1" stopColor="#FFD58A" stopOpacity="0" /></radialGradient>
            <GrainFilter id={ids.grain} freq={1.4} opacity={0.22} />
            <clipPath id={ids.globeClip}><circle cx="104" cy="100" r="40" /></clipPath>
          </defs>
          <circle className="lamp__halo" cx="104" cy="96" r="96" fill={`url(#${ids.halo})`} />
          {/* contact shadow */}
          <ellipse className="lamp__shadow" cx="88" cy="291" rx="60" ry="5.5" fill="#1E1D2B" opacity=".16" />
          <g id={ids.lamp}>
            {/* travertine base, its right side in shade */}
            <path d="M40 262c0-8 6-12 14-12h68c8 0 14 4 14 12v18c0 6-4 10-10 10H50c-6 0-10-4-10-10z" fill="#E2D6C2" />
            <path d="M112 250h10c8 0 14 4 14 12v18c0 6-4 10-10 10h-12c4-12 4-28-2-40z" fill="#CDBEA5" />
            <path d="M48 263h40M60 274h56" stroke="#BFAE92" strokeOpacity=".7" strokeWidth=".8" strokeDasharray="5 3 12 4" />
            {/* brass arc */}
            <path d="M70 252C58 196 66 140 98 120" stroke="#B8924A" strokeWidth="5" fill="none" strokeLinecap="round" />
            {/* opal globe: a lighter disc offset up-left over a darker one, so the lower right falls into shade */}
            <circle className="lamp__globe" cx="104" cy="100" r="40" fill={on ? '#FFDB94' : '#DCD8E4'} />
            <g clipPath={`url(#${ids.globeClip})`}>
              <circle cx="96" cy="92" r="40" fill={on ? '#FFF3D6' : '#F4F2F7'} />
            </g>
            {/* tilted ceramic cap, the underside a step darker */}
            <path d="M58 92c4-34 36-54 70-44 22 7 34 26 32 46-34-14-70-14-102-2z" fill="#B3AEE6" />
            <path d="M58 92c32-12 68-12 102 2-1-6-3-11-6-16-30-8-62-6-92 4-2 3-3 6-4 10z" fill="#9893D6" />
          </g>
          <use href={`#${ids.lamp}`} filter={`url(#${ids.grain})`} />
          {/* pull cord */}
          <g className="lamp__cord">
            <path d="M150 92v52" stroke="#6B6877" strokeWidth="1.2" />
            <circle cx="150" cy="148" r="4" fill="#B8924A" />
          </g>
        </svg>
      </button>
    </HeroObject>
  );
}
