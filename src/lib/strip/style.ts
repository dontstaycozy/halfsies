import { OPTIONS } from './options';
import { STICKERS } from './stickers';
import type { Sticker, StripStyle, StyleKey } from './types';

export const DEFAULT_STYLE: StripStyle = {
  seconds: 5,
  colorMode: 'half',
  colorLeft: '#ffc7d6',
  colorRight: '#c3e1f8',
  pattern: 'plain',
  decoration: '',
  corners: 'square',
  greeting: '',
  caption: '',
  dateMode: 'one',
  dateFormat: 'dot',
  placeLeft: '',
  placeRight: '',
  filmDate: false,
  look: 'none',
  layout: 'strip',
  flip: false,
};

export const MAX_TEXT = { caption: 28, placeLeft: 16, placeRight: 16 } as const;
export const MAX_STICKERS = 60;

/** Settings also arrive from the other person's browser, so nothing is applied unchecked. */
export function isValidSetting(key: unknown, value: unknown): boolean {
  if (typeof key !== 'string' || !Object.hasOwn(DEFAULT_STYLE, key)) return false;
  if (typeof value !== typeof DEFAULT_STYLE[key as StyleKey]) return false;
  if (key in OPTIONS) return OPTIONS[key as keyof typeof OPTIONS].some((o) => o.value === value);
  if (key === 'colorLeft' || key === 'colorRight') return /^#[0-9a-f]{6}$/i.test(value as string);
  if (key in MAX_TEXT) return (value as string).length <= MAX_TEXT[key as keyof typeof MAX_TEXT];
  return true;
}

export function pickValidSettings(input: unknown): Partial<StripStyle> {
  if (typeof input !== 'object' || input === null) return {};
  return Object.fromEntries(Object.entries(input).filter(([key, value]) => isValidSetting(key, value)));
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Returns a clean copy with the position kept on the strip, or null when it isn't a sticker. */
export function toSticker(input: unknown): Sticker | null {
  if (typeof input !== 'object' || input === null) return null;
  const { id, kind, x, y, scale, rotation } = input as Sticker;
  if (typeof id !== 'string' || !id || id.length > 24) return null;
  if (typeof kind !== 'string' || !Object.hasOwn(STICKERS, kind)) return null;
  if (![x, y, scale, rotation].every(Number.isFinite) || scale < 0.3 || scale > 12) return null;
  return { id, kind, x: clamp(x, 0, 1), y: clamp(y, 0, 1), scale, rotation };
}
