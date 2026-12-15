/* Loads the owner's character rig (character-rig.js, 0133) on demand and starts it on a canvas.
 * Returns null when it can't run (no WebGL2, or it fails); the caller then shows the plain picture. */
import type { Rig } from './character-rig.d';
export type { Rig };
export async function startRig(canvas: HTMLCanvasElement, calm: boolean): Promise<Rig | null> {
  try {
    if (!window.CharacterRig) await import('./character-rig.js');
    return window.CharacterRig ? await window.CharacterRig(canvas, { calm, blink: true }) : null;
  } catch { return null; }
}
