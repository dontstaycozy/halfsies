import { brightness, INK, inkOn } from './color';
import { localMoment } from './date';
import { HALF_WIDTH, PHOTO_HEIGHT, PHOTO_WIDTH, stripGeometry, type StripGeometry } from './geometry';
import { applyLook } from './looks';
import { OPTIONS } from './options';
import { drawSticker, stickerPaths } from './stickers';
import type { Side, StripData, StripStyle } from './types';

type Context = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
const CONFETTI = ['#f2557f', '#ffc83d', '#4fb6a8', '#8f7be8', '#5aa9e6'];

function paintPattern(c: Context, pattern: StripStyle['pattern'], x: number, w: number, h: number, base: string) {
  if (pattern === 'plain') return;
  c.save();
  c.beginPath();
  c.rect(x, 0, w, h);
  c.clip();

  const light = brightness(base);
  const pastel = light >= 0.4 && light <= 0.95;
  const softWhite = pattern === 'gingham' ? 0.42 : pattern === 'checker' ? 0.55 : 0.6;
  c.fillStyle = pastel
    ? `rgba(255,255,255,${softWhite})`
    : light > 0.95
      ? 'rgba(242,85,127,.16)'
      : 'rgba(255,255,255,.14)';

  if (pattern === 'gingham' || pattern === 'stripes') {
    for (let i = 0; i < w + 80; i += 80) c.fillRect(x - (x % 80) + i, 0, 40, h);
    if (pattern === 'gingham') for (let j = 0; j < h; j += 80) c.fillRect(x, j, w, 40);
  } else if (pattern === 'checker') {
    for (let j = 0, row = 0; j < h; j += 64, row++) {
      for (let i = -(x % 128) + (row % 2 ? 64 : 0); i < w + 64; i += 128) c.fillRect(x + i, j, 64, 64);
    }
  } else {
    for (let j = 20, row = 0; j < h; j += 64, row++) {
      for (let i = -(x % 96) + (row % 2 ? 48 : 0); i < w + 48; i += 96) paintMotif(c, pattern, x + i, j);
    }
  }
  c.restore();
}

function paintMotif(
  c: Context,
  motif: 'dots' | 'flowers' | 'hearts' | 'stars' | 'snow' | 'confetti',
  x: number,
  y: number,
) {
  if (motif === 'dots') {
    c.beginPath();
    c.arc(x, y, 13, 0, TAU);
    c.fill();
  } else if (motif === 'flowers') {
    for (let n = 0; n < 5; n++) {
      const angle = (n * TAU) / 5 - Math.PI / 2;
      c.beginPath();
      c.arc(x + 13 * Math.cos(angle), y + 13 * Math.sin(angle), 9, 0, TAU);
      c.fill();
    }
  } else if (motif === 'confetti') {
    // Looks thrown at random, but both people get exactly the same pieces.
    const seed = Math.abs(Math.round(x * 7 + y * 13));
    c.save();
    c.globalAlpha = 0.6;
    c.fillStyle = CONFETTI[seed % CONFETTI.length];
    c.translate(x + (seed % 23) - 11, y + (seed % 17) - 8);
    c.rotate(seed % 7);
    if (seed % 3) c.fillRect(-5, -10, 10, 20);
    else {
      c.beginPath();
      c.arc(0, 0, 8, 0, TAU);
      c.fill();
    }
    c.restore();
  } else {
    const shape = { stars: 'star', hearts: 'heart', snow: 'snowflake' } as const;
    c.save();
    c.translate(x - 19, y - 19);
    c.scale(0.38, 0.38);
    c.fill(stickerPaths(shape[motif]).shape);
    c.restore();
  }
}

/** Centred text that shrinks until it fits. */
function fitText(c: Context, text: string, x: number, y: number, size: number, maxWidth: number) {
  for (;;) {
    c.font = `${size}px Jua, sans-serif`;
    if (c.measureText(text).width <= maxWidth || size <= 24) break;
    size -= 4;
  }
  c.fillText(text, x, y);
}

function paintPhotos(c: Context, data: StripData, geometry: StripGeometry) {
  const { style, shots, takenAt, zones } = data;
  geometry.cells.forEach(({ x, y }, i) => {
    c.save();
    c.beginPath();
    if (style.corners === 'round') c.roundRect(x, y, PHOTO_WIDTH, PHOTO_HEIGHT, 54);
    else c.rect(x, y, PHOTO_WIDTH, PHOTO_HEIGHT);
    c.clip();
    for (const side of ['L', 'R'] as Side[]) {
      const shot = shots[i][side];
      const left = x + (side === 'R' ? HALF_WIDTH : 0);
      if (!shot) {
        c.fillStyle = 'rgba(255,255,255,.65)';
        c.fillRect(left, y, HALF_WIDTH, PHOTO_HEIGHT);
        continue;
      }
      c.save();
      c.translate(left, y);
      if (style.flip && shot.mirrored) {
        c.translate(HALF_WIDTH, 0);
        c.scale(-1, 1);
      }
      c.drawImage(applyLook(shot.canvas, style.look), 0, 0, HALF_WIDTH, PHOTO_HEIGHT);
      c.restore();
    }
    c.restore();

    if (style.filmDate) {
      c.save();
      c.font = '44px Jua, sans-serif';
      c.textAlign = 'right';
      c.textBaseline = 'alphabetic';
      c.shadowColor = 'rgba(255,90,20,.9)';
      c.shadowBlur = 12;
      c.fillStyle = '#ffb067';
      c.fillText(localMoment(takenAt, zones.L).film, x + PHOTO_WIDTH - 30, y + PHOTO_HEIGHT - 30);
      c.restore();
    }
  });
}

function paintDecorations(c: Context, style: StripStyle, { width, footerY }: StripGeometry) {
  if (!style.decoration) return;
  const y = footerY + 76;
  const spots =
    style.layout === 'grid'
      ? [[1156, 820, 1.9, 0.1], [70, 820, 1.5, -0.2], [width - 70, 820, 1.5, 0.2]]
      : [[76, 820, 1.7, -0.2], [width - 76, 1580, 1.7, 0.2], [76, 2340, 1.7, -0.15]];
  for (const [cx, cy, scale, rotation] of [...spots, [112, y, 1.7, -0.18], [width - 112, y, 1.7, 0.18]]) {
    c.save();
    c.translate(cx, cy);
    c.rotate(rotation);
    c.scale(scale, scale);
    c.translate(-50, -50);
    drawSticker(c, style.decoration);
    c.restore();
  }
}

function paintFooter(c: Context, data: StripData, geometry: StripGeometry, right: string) {
  const { style, takenAt, zones } = data;
  const { width, height, footerY } = geometry;
  const left = style.colorLeft;
  const footer = height - footerY;
  c.textAlign = 'center';
  c.textBaseline = 'middle';

  // Centred text crosses both halves, so each half gets ink that reads on its own colour.
  const acrossBothHalves = (paintText: () => void) => {
    for (const [background, x] of [[left, 0], [right, width / 2]] as const) {
      c.save();
      c.beginPath();
      c.rect(x, footerY, width / 2, footer);
      c.clip();
      c.fillStyle = inkOn(background);
      paintText();
      c.restore();
    }
  };

  // A greeting takes the big top line and moves the caption below it.
  const greeting = style.greeting && OPTIONS.greeting.find((o) => o.value === style.greeting)?.label;
  const lines = [greeting, style.caption].filter((line) => !!line) as string[];
  const dated = style.dateMode !== 'off';
  const heights = lines.length === 2 ? (dated ? [0.23, 0.48] : [0.36, 0.66]) : [dated ? 0.36 : 0.5];
  const room = width - (style.decoration ? 470 : 150);
  lines.forEach((line, i) => {
    const y = footerY + footer * heights[i];
    acrossBothHalves(() => fitText(c, line, width / 2, y, i === 0 ? 112 : 80, room));
  });
  const dateY = footerY + footer * [0.5, 0.66, 0.71][lines.length];
  if (style.dateMode === 'one') {
    const { date } = localMoment(takenAt, zones.L, style.dateFormat);
    acrossBothHalves(() => fitText(c, date, width / 2, dateY, 66, width - 150));
  } else if (style.dateMode === 'both') {
    for (const [side, background, x, place] of [
      ['L', left, width * 0.27, style.placeLeft],
      ['R', right, width * 0.73, style.placeRight],
    ] as const) {
      const moment = localMoment(takenAt, zones[side], style.dateFormat);
      c.fillStyle = inkOn(background);
      fitText(c, `${place} ${moment.time}`.trim(), x, dateY, 58, width * 0.42);
      fitText(c, moment.date, x, dateY + 66, 46, width * 0.42);
    }
  }
}

function paintStickers(c: Context, data: StripData, { width, height }: StripGeometry, selectedId?: string | null) {
  for (const sticker of data.stickers) {
    c.save();
    c.translate(sticker.x * width, sticker.y * height);
    c.rotate(sticker.rotation);
    c.scale(sticker.scale, sticker.scale);
    c.translate(-50, -50);
    drawSticker(c, sticker.kind);
    if (sticker.id === selectedId) {
      c.strokeStyle = INK;
      c.lineWidth = 2.4;
      c.setLineDash([6, 5]);
      c.strokeRect(-6, -6, 112, 112);
    }
    c.restore();
  }
}

/** Draws the whole strip at full size. Scale the context first for previews. */
export function paintStrip(c: Context, data: StripData, selectedId?: string | null) {
  const { style } = data;
  const geometry = stripGeometry(style.layout);
  const { width, height } = geometry;
  const right = style.colorMode === 'half' ? style.colorRight : style.colorLeft;

  for (const [color, x] of [[style.colorLeft, 0], [right, width / 2]] as const) {
    c.fillStyle = color;
    c.fillRect(x, 0, width / 2, height);
    paintPattern(c, style.pattern, x, width / 2, height, color);
  }
  paintPhotos(c, data, geometry);
  paintDecorations(c, style, geometry);
  paintFooter(c, data, geometry, right);
  paintStickers(c, data, geometry, selectedId);
}
