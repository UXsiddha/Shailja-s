import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/* GSAP is registered once, here. Import { gsap, ScrollTrigger } from this module —
 * never from 'gsap' directly — so the plugin is always registered before use. */
gsap.registerPlugin(ScrollTrigger);

// the site's one curve, cubic-bezier(.22, 1, .36, 1), is closest to power3.out
gsap.defaults({ ease: 'power3.out', duration: 0.7 });

export { gsap, ScrollTrigger };
