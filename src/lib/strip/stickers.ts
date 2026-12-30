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
  tree: {
    fill: '#3f9160',
    shape: 'M50 10 72 38H63L81 61H70L88 84H12L30 61H19L37 38H28Z',
    detailFill: '#ffd65c',
    detail: 'M50 2l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1ZM43 84h14v11H43ZM42 44a4 4 0 1 0 .1 0ZM58 52a4 4 0 1 0 .1 0ZM36 66a4 4 0 1 0 .1 0ZM66 68a4 4 0 1 0 .1 0Z',
  },
  snowflake: {
    fill: '#7fbdeb',
    shape: 'M46 50 46 29 36 21 41 16 46 19 46 8 54 8 54 19 59 16 64 21 54 29 54 50ZM48 46.5 66.2 36 68.1 23.4 74.9 25.2 74.8 31 84.4 25.5 88.4 32.5 78.8 38 83.9 40.8 82.1 47.6 70.2 43 52 53.5ZM52 46.5 70.2 57 82.1 52.4 83.9 59.2 78.8 62 88.4 67.5 84.4 74.5 74.8 69 74.9 74.8 68.1 76.6 66.2 64 48 53.5ZM54 50 54 71 64 79 59 84 54 81 54 92 46 92 46 81 41 84 36 79 46 71 46 50ZM52 53.5 33.8 64 31.9 76.6 25.1 74.8 25.2 69 15.6 74.5 11.6 67.5 21.2 62 16.1 59.2 17.9 52.4 29.8 57 48 46.5ZM48 53.5 29.8 43 17.9 47.6 16.1 40.8 21.2 38 11.6 32.5 15.6 25.5 25.2 31 25.1 25.2 31.9 23.4 33.8 36 52 46.5Z',
    detailFill: '#e8f5ff',
    detail: 'M50 43a7 7 0 1 0 .1 0Z',
  },
  gift: {
    fill: '#e23a57',
    shape: 'M16 44h68v46H16ZM10 28h80v18H10Z',
    detailFill: '#ffd65c',
    detail: 'M44 28h12v62H44ZM50 29C42 8 22 6 23 18c1 9 15 11 27 11ZM50 29C58 8 78 6 77 18c-1 9-15 11-27 11Z',
  },
  cane: {
    fill: '#e23a57',
    shape: 'M58 94V38c0-13-20-13-20 0v6H22v-6C22 2 74 2 74 38v56Z',
    detailFill: '#ffffff',
    detail: 'M58 86 74 74v10L58 94ZM58 67 74 55v10L58 77ZM58 46 74 34v10L58 56ZM60 15 70 23 57 32 52 28ZM35 14 45 11 47 28 41 30ZM22 32 38 36v7L22 39Z',
  },
  santa: {
    fill: '#e23a57',
    shape: 'M14 72C18 38 36 16 60 16c17 0 27 12 30 30l-9 3C77 41 72 38 69 40l12 32Z',
    detailFill: '#fff4f7',
    detail: 'M16 67h66a9 9 0 0 1 0 19H16a9 9 0 0 1 0-19ZM86 42a10 10 0 1 0 .1 0Z',
  },
  firework: {
    fill: '#ffc83d',
    shape: 'M48 38 45 16 50 8 55 16 52 38ZM57.1 40.1 70.5 22.4 79.7 20.3 77.6 29.5 59.9 42.9ZM62 48 84 45 92 50 84 55 62 52ZM59.9 57.1 77.6 70.5 79.7 79.7 70.5 77.6 57.1 59.9ZM52 62 55 84 50 92 45 84 48 62ZM42.9 59.9 29.5 77.6 20.3 79.7 22.4 70.5 40.1 57.1ZM38 52 16 55 8 50 16 45 38 48ZM40.1 42.9 22.4 29.5 20.3 20.3 29.5 22.4 42.9 40.1Z',
    detailFill: '#f2557f',
    detail: 'M80.5 58.6a4 4 0 1 0 .1 0ZM62.6 76.5a4 4 0 1 0 .1 0ZM37.4 76.5a4 4 0 1 0 .1 0ZM19.5 58.6a4 4 0 1 0 .1 0ZM19.5 33.4a4 4 0 1 0 .1 0ZM37.4 15.5a4 4 0 1 0 .1 0ZM62.6 15.5a4 4 0 1 0 .1 0ZM80.5 33.4a4 4 0 1 0 .1 0ZM50 45a5 5 0 1 0 .1 0Z',
  },
  popper: {
    fill: '#9b7be0',
    shape: 'M10 92 32 40C46 44 58 56 62 70Z',
    detailFill: '#ffc83d',
    detail: 'M24 59 43 79 34 82 20 69ZM50 14l8 3-3 8-8-3ZM72 22a5 5 0 1 0 .1 0ZM84 46l8 4-4 8-8-4ZM56 36C54 26 66 26 64 16l5 1c2 13-9 12-8 20ZM66 54c8-8 12 2 20-4l3 4c-10 8-14-2-20 4Z',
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
