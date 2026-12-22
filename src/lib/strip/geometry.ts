import type { StripStyle } from './types';

/** One person's half of one photo, in strip pixels. */
export const HALF_WIDTH = 536;
export const PHOTO_HEIGHT = 720;
export const PHOTO_WIDTH = HALF_WIDTH * 2;

export interface StripGeometry {
  width: number;
  height: number;
  /** Where the caption area starts. */
  footerY: number;
  cells: { x: number; y: number }[];
}

const GEOMETRY: Record<StripStyle['layout'], StripGeometry> = {
  strip: {
    width: 1200,
    height: 3600,
    footerY: 3080,
    cells: [0, 1, 2, 3].map((i) => ({ x: 64, y: 80 + i * 760 })),
  },
  grid: {
    width: 2312,
    height: 1980,
    footerY: 1560,
    cells: [
      { x: 64, y: 80 },
      { x: 1176, y: 80 },
      { x: 64, y: 840 },
      { x: 1176, y: 840 },
    ],
  },
};

export const stripGeometry = (layout: StripStyle['layout']) => GEOMETRY[layout];

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Which parts of the strip make up each frame of the GIF: one photo above the caption area. */
export function gifFrames(layout: StripStyle['layout']): { photo: Box; footer: Box }[] {
  const { width, height, footerY, cells } = GEOMETRY[layout];
  const margin = layout === 'strip' ? { x: 64, y: 40 } : { x: 20, y: 20 };
  return cells.map(({ x, y }) => ({
    photo: {
      x: x - margin.x,
      y: y - margin.y,
      width: PHOTO_WIDTH + margin.x * 2,
      height: PHOTO_HEIGHT + margin.y * 2,
    },
    footer: { x: 0, y: footerY, width, height: height - footerY },
  }));
}
