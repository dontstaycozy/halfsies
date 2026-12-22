import { expect, it } from 'vitest';
import { gifFrames, stripGeometry } from './geometry';

it.each(['strip', 'grid'] as const)('keeps every GIF frame of the %s inside the picture and the same size', (layout) => {
  const { width, footerY } = stripGeometry(layout);
  const frames = gifFrames(layout);
  expect(frames).toHaveLength(4);
  for (const { photo } of frames) {
    expect(photo.x).toBeGreaterThanOrEqual(0);
    expect(photo.y).toBeGreaterThanOrEqual(0);
    expect(photo.x + photo.width).toBeLessThanOrEqual(width);
    expect(photo.y + photo.height).toBeLessThanOrEqual(footerY + 40);
    expect([photo.width, photo.height]).toEqual([frames[0].photo.width, frames[0].photo.height]);
  }
});
