import { createCanvas } from '../media/canvas';
import type { StripStyle } from './types';

type Curve = [gamma: number, gain: number, lift: number];
interface Look {
  saturation: number;
  curves: [red: Curve, green: Curve, blue: Curve];
}
type LookName = Exclude<StripStyle['look'], 'none'>;

const LOOKS: Record<LookName, Look> = {
  milky: { saturation: 0.92, curves: [[0.78, 0.95, 12], [0.8, 0.95, 10], [0.8, 0.95, 12]] },
  blush: { saturation: 1.02, curves: [[0.78, 0.97, 12], [0.92, 0.94, 8], [0.86, 0.95, 12]] },
  film: { saturation: 0.82, curves: [[0.98, 0.93, 16], [0.96, 0.92, 14], [1.04, 0.82, 30]] },
  mono: { saturation: 0, curves: [[0.88, 0.98, 4], [0.88, 0.98, 4], [0.88, 0.98, 4]] },
};

const cache = new WeakMap<HTMLCanvasElement, Map<LookName, HTMLCanvasElement>>();

/** Filters pixels by hand because `ctx.filter` is missing in Safari. Results are cached per photo. */
export function applyLook(photo: HTMLCanvasElement, name: StripStyle['look']): HTMLCanvasElement {
  if (name === 'none') return photo;
  const done = cache.get(photo) ?? new Map<LookName, HTMLCanvasElement>();
  cache.set(photo, done);
  const cached = done.get(name);
  if (cached) return cached;

  const { saturation, curves } = LOOKS[name];
  const { canvas, context } = createCanvas(photo.width, photo.height);
  context.drawImage(photo, 0, 0);
  const image = context.getImageData(0, 0, photo.width, photo.height);
  const px = image.data;
  const tables = curves.map(([gamma, gain, lift]) =>
    Uint8ClampedArray.from({ length: 256 }, (_, i) => 255 * (i / 255) ** gamma * gain + lift),
  );
  for (let i = 0; i < px.length; i += 4) {
    const grey = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    for (let j = 0; j < 3; j++) {
      const level = grey + (px[i + j] - grey) * saturation;
      px[i + j] = tables[j][Math.max(0, Math.min(255, level)) | 0];
    }
  }
  context.putImageData(image, 0, 0);
  done.set(name, canvas);
  return canvas;
}
