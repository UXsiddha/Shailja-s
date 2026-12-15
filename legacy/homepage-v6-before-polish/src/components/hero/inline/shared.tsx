import { useId } from 'react';

/** Unique, CSS-safe ids for SVG gradients/filters (several SVGs share a page). */
export function useSvgIds<T extends string>(...names: T[]) {
  const base = useId().replace(/[^a-zA-Z0-9]/g, '');
  return Object.fromEntries(names.map(n => [n, `${n}-${base}`])) as Record<T, string>;
}

/** Paper-cutout border: dilate the artwork's silhouette, fill it white, lay the art on top.
 *  `edge` adds the faint grey line a scissor-cut paper edge catches. */
export function CutoutFilter({ id, r = 6 }: { id: string; r?: number }) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius={r} result="grow" />
      <feGaussianBlur in="grow" stdDeviation=".6" result="soft" />
      <feComponentTransfer in="soft" result="solid"><feFuncA type="discrete" tableValues="0 1" /></feComponentTransfer>
      <feFlood floodColor="#FFFDF8" />
      <feComposite in2="solid" operator="in" result="paper" />
      <feMorphology in="solid" operator="dilate" radius=".7" result="edgeGrow" />
      <feFlood floodColor="#1E1D2B" floodOpacity=".1" />
      <feComposite in2="edgeGrow" operator="in" result="edge" />
      <feMerge><feMergeNode in="edge" /><feMergeNode in="paper" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  );
}

/** Fine paper/fur grain used as an overlay inside artwork. */
export function GrainFilter({ id, freq = 0.9, opacity = 0.18 }: { id: string; freq?: number; opacity?: number }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves="3" stitchTiles="stitch" />
      <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${opacity} 0`} />
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
  );
}
