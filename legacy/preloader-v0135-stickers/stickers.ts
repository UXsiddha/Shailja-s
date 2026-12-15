/* Our own stickers for the preloader (0135), after the sticker-type reference (motionsites.ai): small
 * glossy drawings with a white die-cut edge and a soft shadow, plus her face and the three project
 * screens as photo stickers. Nothing is taken from the reference; these are drawn here. Each SVG is
 * 100 × 100. */
const wrap = (body: string, defs = '') =>
  `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;

export const DRAWN: string[] = [
  // sun
  wrap(`<circle cx="50" cy="50" r="40" fill="#fff"/><g fill="url(#s1)">${Array.from({ length: 10 }, (_, i) => `<rect x="47" y="12" width="6" height="16" rx="3" transform="rotate(${i * 36} 50 50)"/>`).join('')}</g><circle cx="50" cy="50" r="19" fill="url(#s1)"/><ellipse cx="44" cy="43" rx="7" ry="4" fill="#fff" opacity=".55"/>`,
    `<radialGradient id="s1" cx=".4" cy=".35"><stop offset="0" stop-color="#FFE58A"/><stop offset="1" stop-color="#F7A928"/></radialGradient>`),
  // snowy mountain
  wrap(`<path d="M8 82 L40 26 L56 50 L66 38 L94 82Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="M8 82 L40 26 L56 50 L66 38 L94 82Z" fill="url(#m1)"/><path d="M40 26 L30 44 L37 41 L42 47 L47 39 Z" fill="#fff"/><path d="M66 38 L60 46 L65 45 L69 48 L72 45Z" fill="#fff"/>`,
    `<linearGradient id="m1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8FB4E8"/><stop offset="1" stop-color="#4E6FA8"/></linearGradient>`),
  // sparkle star
  wrap(`<path d="M50 6 C55 36 64 45 94 50 C64 55 55 64 50 94 C45 64 36 55 6 50 C36 45 45 36 50 6Z" fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round"/><path d="M50 6 C55 36 64 45 94 50 C64 55 55 64 50 94 C45 64 36 55 6 50 C36 45 45 36 50 6Z" fill="url(#st)"/>`,
    `<linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset="1" stop-color="#F2A93B"/></linearGradient>`),
  // pencil
  wrap(`<g transform="rotate(-38 50 50)"><rect x="18" y="38" width="62" height="24" rx="5" fill="#fff" stroke="#fff" stroke-width="10"/><rect x="26" y="38" width="50" height="24" fill="url(#pc)"/><rect x="18" y="38" width="10" height="24" rx="3" fill="#F29BA8"/><path d="M76 38 L92 50 L76 62Z" fill="#F3D3A7"/><path d="M86 46 L92 50 L86 54Z" fill="#2B2B33"/></g>`,
    `<linearGradient id="pc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD35A"/><stop offset="1" stop-color="#F3A51E"/></linearGradient>`),
  // heart
  wrap(`<path d="M50 86 C20 64 8 48 12 32 C16 16 38 12 50 28 C62 12 84 16 88 32 C92 48 80 64 50 86Z" fill="url(#ht)" stroke="#fff" stroke-width="8" stroke-linejoin="round"/><ellipse cx="32" cy="32" rx="8" ry="5" fill="#fff" opacity=".5" transform="rotate(-30 32 32)"/>`,
    `<radialGradient id="ht" cx=".35" cy=".3"><stop offset="0" stop-color="#FF8FA0"/><stop offset="1" stop-color="#E0445E"/></radialGradient>`),
  // cursor arrow
  wrap(`<path d="M24 12 L78 52 L52 56 L64 82 L54 87 L42 61 L24 78Z" fill="#2B2E3A" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>`),
  // snowflake
  wrap(`<circle cx="50" cy="50" r="40" fill="#fff"/><g stroke="#6F9BE0" stroke-width="6" stroke-linecap="round">${[0, 60, 120].map(a => `<line x1="50" y1="18" x2="50" y2="82" transform="rotate(${a} 50 50)"/>`).join('')}</g><g stroke="#6F9BE0" stroke-width="4" stroke-linecap="round" fill="none">${[0, 60, 120, 180, 240, 300].map(a => `<path d="M42 26 L50 32 L58 26" transform="rotate(${a} 50 50)"/>`).join('')}</g>`),
  // paper plane
  wrap(`<path d="M8 48 L92 14 L66 88 L50 60Z" fill="#fff" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><path d="M8 48 L92 14 L50 60Z" fill="#E9EEF8"/><path d="M50 60 L92 14 L66 88Z" fill="#C9D5EC"/>`),
];
