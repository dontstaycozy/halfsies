export const INK = '#3b2340';

/** Perceived brightness of a #rrggbb colour, from 0 to 1. */
export function brightness(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

export const inkOn = (background: string) => (brightness(background) < 0.5 ? '#fff' : INK);
