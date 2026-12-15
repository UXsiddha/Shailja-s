import { prefersReducedMotion } from './spring';
import { navigate } from './router';

/** Jump to a homepage section — from any page. Native scrolling keeps users in control. */
export function goTo(id: string) {
  const onHome = (location.pathname.replace(/\/+$/, '') || '/') === '/';
  if (!onHome) { navigate('/', id === 'hello' ? undefined : id); return; }
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', id === 'hello' ? '/' : '#' + id);
}
