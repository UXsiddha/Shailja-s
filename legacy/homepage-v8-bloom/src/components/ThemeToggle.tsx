/* The yin-yang theme switch. The symbol turns half a revolution on each switch while
 * its two halves trade light (ivory/gold by day, midnight/moon-gold by night). */
import { setTheme, useTheme } from '../lib/theme';

export default function ThemeToggle({ className = '', label = false }: { className?: string; label?: boolean }) {
  const theme = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      className={`yy ${className}`}
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={e => {
        const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
        setTheme(dark ? 'light' : 'dark', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
    >
      <svg className="yy__mark" viewBox="0 0 40 40" aria-hidden="true">
        <g className="yy__spin">
          <circle cx="20" cy="20" r="18" className="yy__light" />
          <path className="yy__dark" d="M20 2 A18 18 0 0 1 20 38 A9 9 0 0 1 20 20 A9 9 0 0 0 20 2 Z" />
          <circle cx="20" cy="11" r="2.6" className="yy__dot yy__dot--d" />
          <circle cx="20" cy="29" r="2.6" className="yy__dot yy__dot--l" />
          <circle cx="20" cy="20" r="18" className="yy__ring" />
        </g>
      </svg>
      {label && <span className="yy__label">{dark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
