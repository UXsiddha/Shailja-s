/* types for character-rig.js (the owner's character rig, 0133): it puts CharacterRig on window */
export type Rig = {
  expressions: string[]; moves: string[];
  express(n: 'smile' | 'laugh' | 'surprised' | 'wink' | 'skeptical' | 'thinking' | 'shy' | 'sad' | 'sleepy' | 'neutral'): void;
  move(n: 'nod' | 'shake' | 'shades' | 'groove' | 'talk' | 'peek'): void;
  lookAt(x: number, y: number): void;
  hit(x: number, y: number): 'shades' | 'nose' | 'cheek' | 'face' | 'hair' | 'shirt' | null;
  destroy(): void;
};
declare global { interface Window { CharacterRig?: (c: HTMLCanvasElement, opt?: { calm?: boolean; blink?: boolean; manual?: boolean }) => Promise<Rig>; } }
