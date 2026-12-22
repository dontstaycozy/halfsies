import type { StickerKind } from './types';

interface StickerArt {
  fill: string;
  shape: string;
  detailFill: string;
  detail: string;
}

/** Shapes are SVG paths drawn on a 100 by 100 box. */
export const STICKERS = {
  heart: {
    fill: '#f2557f',
    shape: 'M50 86C22 65 10 50 10 33 10 20 20 12 31 12c8 0 15 4 19 11 4-7 11-11 19-11 11 0 21 8 21 21 0 17-12 32-40 53Z',
    detailFill: '#ffc2d2',
    detail: 'M24 30c1-6 5-9 10-9-1 5-4 8-10 9Z',
  },
  bow: {
    fill: '#f58fb0',
    shape: 'M50 44C38 26 18 18 12 26c-4 8-4 28 0 38 6 8 26 2 38-12 12 14 32 20 38 12 4-10 4-30 0-38-6-8-26 0-38 18Z',
    detailFill: '#d9527e',
    detail: 'M41 40h18v18H41Z',
  },
  star: {
    fill: '#ffd65c',
    shape: 'M50 8l12 27 30 3-23 20 7 30-26-16-26 16 7-30L8 38l30-3Z',
    detailFill: '#fff3c4',
    detail: 'M36 45l9-3-4 10Z',
  },
  tulip: {
    fill: '#ff8c7a',
    shape: 'M50 62C32 62 24 48 26 18l14 12 10-18 10 18 14-12c2 30-6 44-24 44Z',
    detailFill: '#5fae7b',
    detail: 'M47 62h6v12c4-10 14-14 24-12-2 12-12 18-24 18v10h-6V80c-12 0-22-6-24-18 10-2 20 2 24 12Z',
  },
  cloud: {
    fill: '#ffffff',
    shape: 'M26 74C14 74 8 66 8 57s7-16 16-16c2-13 12-21 24-21 11 0 20 7 23 17 12 0 21 8 21 19 0 11-8 18-19 18Z',
    detailFill: '#9cc9ee',
    detail: 'M34 56a4 5 0 1 0 .1 0ZM60 56a4 5 0 1 0 .1 0Z',
  },
  moon: {
    fill: '#fff0a8',
    shape: 'M62 10C36 12 18 30 18 53c0 22 17 38 39 38 13 0 24-5 31-14-28 4-46-12-46-33 0-14 7-26 20-34Z',
    detailFill: '#f5c95b',
    detail: 'M34 60a5 5 0 1 0 .1 0Z',
  },
  cherry: {
    fill: '#e23a57',
    shape: 'M30 56a17 17 0 1 0 .1 0ZM70 50a17 17 0 1 0 .1 0Z',
    detailFill: '#4f9a63',
    detail: 'M29 58C32 36 44 20 62 10c4 12 8 26 9 42h-5c-1-12-4-22-7-31C46 30 37 42 34 58Z',
  },
  plane: {
    fill: '#c3e1f8',
    shape: 'M8 46 92 12 66 88 46 60Z',
    detailFill: '#7fb4dd',
    detail: 'M46 60 92 12 38 54 40 80Z',
  },
} satisfies Record<string, StickerArt>;

export const STICKER_KINDS = Object.keys(STICKERS) as StickerKind[];

const paths = new Map<StickerKind, { shape: Path2D; detail: Path2D }>();
export function stickerPaths(kind: StickerKind) {
  let found = paths.get(kind);
  if (!found) {
    found = { shape: new Path2D(STICKERS[kind].shape), detail: new Path2D(STICKERS[kind].detail) };
    paths.set(kind, found);
  }
  return found;
}

export function drawSticker(c: CanvasRenderingContext2D, kind: StickerKind) {
  const art = STICKERS[kind];
  const { shape, detail } = stickerPaths(kind);
  c.lineJoin = 'round';
  c.strokeStyle = '#fff';
  c.lineWidth = 11;
  c.stroke(shape);
  c.stroke(detail);
  if (kind === 'cloud') {
    // White on white needs an outline of its own.
    c.strokeStyle = '#9cc9ee';
    c.lineWidth = 3;
    c.stroke(shape);
  }
  c.fillStyle = art.fill;
  c.fill(shape);
  c.fillStyle = art.detailFill;
  c.fill(detail);
}
