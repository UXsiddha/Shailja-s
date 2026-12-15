import type { ReactNode } from 'react';

/* The hero's illustrations live inside the headline (decision 0059), so they no longer need the old object canvas
 * (placement, drift, drag). This shim keeps the archived object files' API: <HeroObject id=…> becomes a fixed,
 * em-sized inline box. Every reaction inside it is a transform or an overlay, so the words never move. */
type Props = { id: string; children: ReactNode; [k: string]: unknown };
export function HeroObject({ id, children }: Props) {
  return <span className={`ill ill--${id}`}>{children}</span>;
}
