import { canvasToBlob, createCanvas } from '@/lib/media/canvas';
import { encodeGif } from '@/lib/media/gif';
import { localMoment } from '@/lib/strip/date';
import { gifFrames, stripGeometry } from '@/lib/strip/geometry';
import { paintStrip } from '@/lib/strip/paint';
import { getBooth, say, setBooth } from './store';

const GIF_WIDTH = 600;
const GIF_FRAME_MS = 600;
const CANVAS_ERROR = "Couldn't make the picture. Close some other tabs and try again.";

/** The strip at full size, on a canvas that fits `copies` of it side by side. */
async function renderStrip(copies = 1) {
  const { style, shots, stickers, takenAt, zones } = getBooth();
  const texts = style.caption + style.placeLeft + style.placeRight;
  await document.fonts.load('112px Jua', `0123456789${texts}`).catch(() => undefined);

  const { width, height } = stripGeometry(style.layout);
  const { canvas, context } = createCanvas(width * copies, height);
  paintStrip(context, { style, shots, stickers, takenAt, zones });
  if (copies === 2) context.drawImage(canvas, 0, 0, width, height, width, 0, width, height);
  return canvas;
}

/** 'print' puts two strips side by side, which prints on 4×6 paper. */
export async function saveStrip(kind: 'strip' | 'print') {
  try {
    const canvas = await renderStrip(kind === 'print' ? 2 : 1);
    const blob = await canvasToBlob(canvas, 'image/png');
    const saved = await deliver(blob, kind === 'print' ? '-print.png' : '.png');
    if (saved) setBooth({ saved: true });
  } catch {
    say(CANVAS_ERROR);
  }
}

/** The four cuts one after another, each above the caption. */
export async function saveGif() {
  try {
    const strip = await renderStrip();
    const frames = gifFrames(getBooth().style.layout).map(({ photo, footer }) => {
      const scale = GIF_WIDTH / photo.width;
      const photoHeight = Math.round(photo.height * scale);
      const footerHeight = Math.round((footer.height * GIF_WIDTH) / footer.width);
      const { canvas, context } = createCanvas(GIF_WIDTH, photoHeight + footerHeight);
      context.imageSmoothingQuality = 'high';
      context.drawImage(strip, photo.x, photo.y, photo.width, photo.height, 0, 0, GIF_WIDTH, photoHeight);
      context.drawImage(
        strip,
        footer.x, footer.y, footer.width, footer.height,
        0, photoHeight, GIF_WIDTH, footerHeight,
      );
      return canvas;
    });
    await deliver(await encodeGif(frames, GIF_FRAME_MS), '.gif');
  } catch {
    say(CANVAS_ERROR);
  }
}

/** Shares or downloads the file. Returns false when they closed the share sheet. */
async function deliver(blob: Blob, ending: string): Promise<boolean> {
  const { takenAt, zones } = getBooth();
  const name = `halfsies-${localMoment(takenAt, zones.L).date.replaceAll('.', '-')}${ending}`;

  // On phones the share sheet is the only way into the photo library.
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false;
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
  say('Saved to your downloads.');
  return true;
}
