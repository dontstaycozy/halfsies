import { applyPalette, GIFEncoder, quantize } from 'gifenc';

/** Builds a looping GIF. Frames must all be the same size. */
export async function encodeGif(frames: HTMLCanvasElement[], frameMs: number): Promise<Blob> {
  const gif = GIFEncoder();
  for (const frame of frames) {
    const { width, height } = frame;
    const { data } = frame.getContext('2d')!.getImageData(0, 0, width, height);
    const palette = quantize(data, 256);
    gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay: frameMs });
    // Let the page breathe between frames; each one takes a moment on a phone.
    await new Promise((resolve) => setTimeout(resolve));
  }
  gif.finish();
  return new Blob([gif.bytes()], { type: 'image/gif' });
}
