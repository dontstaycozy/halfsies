import { HALF_WIDTH, PHOTO_HEIGHT } from '../strip/geometry';
import { canvasToBlob, createCanvas } from './canvas';

const RATIO = HALF_WIDTH / PHOTO_HEIGHT;
const MAX_HEIGHT = 1080;

/** Takes the middle of the current video frame, looking the same as the live view. */
export function grabFrame(video: HTMLVideoElement, mirrored: boolean): HTMLCanvasElement | null {
  const { videoWidth: w, videoHeight: h } = video;
  if (!w || !h) return null;
  const sourceWidth = Math.min(w, h * RATIO);
  const sourceHeight = sourceWidth / RATIO;
  const height = Math.min(MAX_HEIGHT, Math.max(PHOTO_HEIGHT, Math.round(sourceHeight)));
  const { canvas, context } = createCanvas(Math.round(height * RATIO), height);
  if (mirrored) {
    context.translate(canvas.width, 0);
    context.scale(-1, 1);
  }
  context.drawImage(
    video,
    (w - sourceWidth) / 2, (h - sourceHeight) / 2, sourceWidth, sourceHeight,
    0, 0, canvas.width, height,
  );
  return canvas;
}

export async function encodePhoto(canvas: HTMLCanvasElement): Promise<ArrayBuffer> {
  return (await canvasToBlob(canvas, 'image/jpeg', 0.92)).arrayBuffer();
}

/** Returns null when the bytes are not a picture. */
export async function decodePhoto(bytes: BlobPart): Promise<HTMLCanvasElement | null> {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const height = Math.min(MAX_HEIGHT, image.naturalHeight);
    const { canvas, context } = createCanvas(Math.round(height * RATIO), height);
    context.drawImage(image, 0, 0, canvas.width, height);
    return canvas;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
