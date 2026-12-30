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
