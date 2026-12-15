import type { ShelfId } from '../../content';

/* The room, as data. World units are metres; the wall is the plane z = 0, the floor y = 0.
 * Two compositions: desktop (wide) and phone (tall). Each places the same furniture
 * vocabulary — a long low bench, an arched niche, an open box, a floating plank and a
 * corkboard — and decides which objects appear. Positions of cut-outs are bottom-centre. */

export type V3 = [number, number, number];
/** centre x, centre y, centre z, width, height, depth */
export type Box = [number, number, number, number, number, number];
export type Shelf = { x0: number; x1: number; y: number; h: number; z: number; d: number; mode: 'upright' | 'mixed'; seed: number };

export type Layout = {
  camera: { fov: number; look: V3; fitW: number; fitH: number };
  boards: Box[];   // mustard
  backs: Box[];    // the darker mustard of back panels and plinths
  arch: { x: number; y: number; w: number; h: number; d: number; t: number };
  books: Shelf[];
  plant: V3;
  frames: { at: V3; w: number; h: number }[];
  cork: { at: V3; w: number; h: number };
  cuts: Partial<Record<ShelfId, { at: V3; h: number }>>;
  plane: { at: V3; h: number; loop: V3[] };
  lampLight: V3;
  /** focus point + size for the objects that are groups rather than single cut-outs */
  focus: Partial<Record<ShelfId, { at: V3; size: number }>>;
  items: ShelfId[];
};

/* --- desktop: one long bench, the niche right of centre, box + plank on the left, corkboard right --- */
const desktop: Layout = {
  camera: { fov: 30, look: [0, 1.32, 0], fitW: 5.9, fitH: 3.6 },
  boards: [
    [0, 0.695, 0.22, 4.7, 0.05, 0.44],        // bench top
    [0, 0.06, 0.22, 4.6, 0.05, 0.44],         // bench bottom
    [-2.275, 0.39, 0.22, 0.05, 0.61, 0.44], [2.275, 0.39, 0.22, 0.05, 0.61, 0.44],
    [-1.15, 0.39, 0.22, 0.04, 0.61, 0.42], [0, 0.39, 0.22, 0.04, 0.61, 0.42], [1.15, 0.39, 0.22, 0.04, 0.61, 0.42],
    // open box
    [-1.45, 1.425, 0.17, 0.9, 0.05, 0.34], [-1.45, 1.925, 0.17, 0.9, 0.05, 0.34],
    [-1.875, 1.675, 0.17, 0.05, 0.45, 0.34], [-1.025, 1.675, 0.17, 0.05, 0.45, 0.34],
    // floating plank
    [-1.425, 2.255, 0.13, 2.05, 0.05, 0.26],
  ],
  backs: [
    [0, 0.0175, 0.2, 4.5, 0.035, 0.36],       // plinth
    [0, 0.39, 0.012, 4.5, 0.61, 0.02],        // bench back
    [-1.45, 1.675, 0.012, 0.8, 0.45, 0.02],   // box back
  ],
  arch: { x: 0.55, y: 1.0, w: 1.05, h: 1.45, d: 0.34, t: 0.06 },
  books: [
    { x0: -2.24, x1: -1.18, y: 0.085, h: 0.585, z: 0.22, d: 0.4, mode: 'upright', seed: 3 },
    { x0: -1.12, x1: -0.03, y: 0.085, h: 0.585, z: 0.22, d: 0.4, mode: 'mixed', seed: 11 },
    { x0: 0.03, x1: 1.12, y: 0.085, h: 0.585, z: 0.22, d: 0.4, mode: 'upright', seed: 7 },
    { x0: 1.18, x1: 2.24, y: 0.085, h: 0.585, z: 0.22, d: 0.4, mode: 'mixed', seed: 19 },
    { x0: -0.98, x1: -0.5, y: 2.28, h: 0.36, z: 0.13, d: 0.24, mode: 'upright', seed: 5 },
  ],
  plant: [-2.28, 2.28, 0.13],
  frames: [{ at: [-1.9, 2.28, 0.12], w: 0.34, h: 0.42 }, { at: [-1.44, 2.28, 0.12], w: 0.27, h: 0.34 }],
  cork: { at: [1.95, 1.62, 0.03], w: 0.95, h: 0.7 },
  cuts: {
    rio: { at: [-1.72, 0.72, 0.22], h: 0.64 },
    tea: { at: [-0.98, 0.72, 0.24], h: 0.34 },
    tools: { at: [-0.32, 0.72, 0.26], h: 0.3 },
    sign: { at: [1.85, 0.72, 0.2], h: 0.58 },
    lighter: { at: [-1.17, 1.45, 0.2], h: 0.17 },
    passport: { at: [-1.55, 1.45, 0.2], h: 0.32 },
    lamp: { at: [0.55, 1.06, 0.17], h: 0.84 },
  },
  plane: {
    at: [1.42, 2.6, 0.3], h: 0.24,
    loop: [[1.42, 2.6, 0.3], [0.4, 2.95, 1.3], [-1.2, 2.75, 1.7], [-2.2, 2.05, 1.1], [-0.8, 1.7, 1.9], [0.9, 2.15, 1.5], [1.42, 2.6, 0.3]],
  },
  lampLight: [0.56, 1.64, 0.32],
  focus: {
    books: { at: [0, 0.4, 0.25], size: 0.95 },
    photos: { at: [-1.67, 2.48, 0.12], size: 0.55 },
    corkboard: { at: [1.95, 1.62, 0.03], size: 0.78 },
  },
  items: ['rio', 'passport', 'plane', 'sign', 'lamp', 'tools', 'books', 'photos', 'corkboard', 'tea', 'lighter'],
};

/* --- phone: the same pieces stacked tall; tea and the lighter stay in the list only --- */
const phone: Layout = {
  camera: { fov: 38, look: [0, 2.02, 0], fitW: 2.6, fitH: 4.6 },
  boards: [
    [0, 0.695, 0.22, 2.38, 0.05, 0.44],
    [0, 0.06, 0.22, 2.3, 0.05, 0.44],
    [-1.125, 0.39, 0.22, 0.05, 0.61, 0.44], [1.125, 0.39, 0.22, 0.05, 0.61, 0.44],
    [0, 0.39, 0.22, 0.04, 0.61, 0.42],
    [-0.6, 1.475, 0.17, 0.85, 0.05, 0.34], [-0.6, 1.925, 0.17, 0.85, 0.05, 0.34],
    [-1.0, 1.7, 0.17, 0.05, 0.4, 0.34], [-0.2, 1.7, 0.17, 0.05, 0.4, 0.34],
    [-0.2, 3.105, 0.13, 2.1, 0.05, 0.26],
  ],
  backs: [
    [0, 0.0175, 0.2, 2.2, 0.035, 0.36],
    [0, 0.39, 0.012, 2.2, 0.61, 0.02],
    [-0.6, 1.7, 0.012, 0.75, 0.4, 0.02],
  ],
  arch: { x: 0.56, y: 1.3, w: 0.85, h: 1.25, d: 0.32, t: 0.055 },
  books: [
    { x0: -1.09, x1: -0.03, y: 0.085, h: 0.585, z: 0.22, d: 0.4, mode: 'upright', seed: 3 },
    { x0: 0.03, x1: 1.09, y: 0.085, h: 0.585, z: 0.22, d: 0.4, mode: 'mixed', seed: 11 },
  ],
  plant: [0.72, 3.13, 0.13],
  frames: [{ at: [-0.95, 3.13, 0.12], w: 0.3, h: 0.37 }, { at: [-0.54, 3.13, 0.12], w: 0.24, h: 0.3 }],
  cork: { at: [-0.6, 2.42, 0.03], w: 0.85, h: 0.6 },
  cuts: {
    rio: { at: [-0.58, 0.72, 0.22], h: 0.6 },
    sign: { at: [0.6, 0.72, 0.2], h: 0.48 },
    passport: { at: [-0.62, 1.5, 0.2], h: 0.28 },
    lamp: { at: [0.56, 1.355, 0.16], h: 0.72 },
    tools: { at: [0.08, 3.13, 0.2], h: 0.24 },
  },
  plane: {
    at: [0.4, 3.62, 0.3], h: 0.22,
    loop: [[0.4, 3.62, 0.3], [-0.6, 3.85, 1.2], [-0.95, 2.9, 1.9], [0.2, 2.25, 2.3], [0.85, 3.05, 1.5], [0.4, 3.62, 0.3]],
  },
  lampLight: [0.57, 1.84, 0.3],
  focus: {
    books: { at: [0, 0.4, 0.25], size: 0.95 },
    photos: { at: [-0.75, 3.3, 0.12], size: 0.5 },
    corkboard: { at: [-0.6, 2.42, 0.03], size: 0.62 },
  },
  items: ['rio', 'passport', 'plane', 'sign', 'lamp', 'tools', 'books', 'photos', 'corkboard'],
};

export const layouts = { desktop, phone };
export type LayoutName = keyof typeof layouts;

/** pixel size of each cut-out image, for its aspect ratio */
export const cutSize: Record<string, [number, number]> = {
  rio: [312, 404], tea: [182, 264], lighter: [102, 162], lamp: [202, 312], passport: [321, 250],
  sign: [292, 262], tools: [332, 162], plane: [202, 152],
};
