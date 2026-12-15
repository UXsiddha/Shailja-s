import { navigate } from './router';
import { scrollToEl, scrollToTop } from './smooth';

/** Jump to a homepage section — from any page. Eased by Lenis (lib/smooth), instant under reduced motion. */
export function goTo(id: string) {
  const onHome = (location.pathname.replace(/\/+$/, '') || '/') === '/';
  if (!onHome) { navigate('/', id === 'hello' ? undefined : id); return; }
  const el = document.getElementById(id);
  if (!el) return;
  if (id === 'hello') scrollToTop(); else scrollToEl(el);
  history.replaceState(null, '', id === 'hello' ? '/' : '#' + id);
}
