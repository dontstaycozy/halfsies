import { createCanvas } from '../media/canvas';
import { INK } from './color';
import { HALF_WIDTH, PHOTO_HEIGHT } from './geometry';
import { stickerPaths } from './stickers';
import type { ShotPair, Side } from './types';

/** Draws the bunny (left, daytime) or the bear (right, night) in one of four poses. */
function drawBuddy(side: Side, pose: number): HTMLCanvasElement {
  const { canvas, context: c } = createCanvas(HALF_WIDTH, PHOTO_HEIGHT);
  const bear = side === 'R';
  const fur = bear ? '#b98563' : '#fffaf3';
  const shade = bear ? '#a06f50' : '#f1e2da';
  const line = bear ? '#4c2f22' : INK;
  const shirt = bear ? '#f4c65a' : '#f2809f';

  const oval = (x: number, y: number, rx: number, ry: number, rotation = 0) => {
    c.beginPath();
    c.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    c.fill();
  };
  const curve = (width: number, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number) => {
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(cx, cy, x1, y1);
    c.stroke();
  };

  if (bear) {
    c.translate(HALF_WIDTH, 0);
    c.scale(-1, 1);
  }

  // Room and window
  c.fillStyle = bear ? '#7d83c4' : '#ffe2ae';
  c.fillRect(0, 0, HALF_WIDTH, PHOTO_HEIGHT);
  c.fillStyle = bear ? '#6d73b5' : '#ffd792';
  c.fillRect(0, 560, HALF_WIDTH, 160);
  c.fillStyle = '#fff';
  c.beginPath();
  c.roundRect(34, 50, 178, 214, 20);
  c.fill();
  const sky = c.createLinearGradient(0, 62, 0, 252);
  sky.addColorStop(0, bear ? '#2c2f6b' : '#8fcdf5');
  sky.addColorStop(1, bear ? '#4d4f97' : '#d6effc');
  c.fillStyle = sky;
  c.beginPath();
  c.roundRect(46, 62, 154, 190, 12);
  c.fill();
  c.fillStyle = '#ffe06b';
  if (bear) {
    oval(140, 122, 30, 30);
    c.fillStyle = '#34377a';
    oval(154, 112, 27, 27);
    c.fillStyle = '#fff';
    oval(80, 100, 4, 4);
    oval(100, 190, 4, 4);
    oval(70, 220, 3, 3);
    oval(168, 210, 4, 4);
  } else {
    oval(142, 120, 30, 30);
    c.fillStyle = '#fff';
    oval(88, 206, 30, 14);
    oval(112, 196, 24, 18);
    oval(134, 208, 26, 12);
  }
  c.fillStyle = '#fff';
  c.fillRect(120, 62, 6, 190);

  // Body
  const shiftX = [20, 70, 0, 128][pose];
  c.translate(shiftX, [0, 0, 10, 12][pose]);
  c.fillStyle = shirt;
  c.beginPath();
  c.moveTo(120, 740);
  c.bezierCurveTo(120, 590, 200, 560, 286, 560);
  c.bezierCurveTo(372, 560, 452, 590, 452, 740);
  c.fill();

  // Head
  c.save();
  c.translate(286, 520);
  c.rotate([-0.04, 0.04, -0.1, 0.16][pose]);
  c.translate(-286, -520);
  c.fillStyle = fur;
  if (bear) {
    oval(170, 300, 46, 46);
    oval(402, 300, 46, 46);
    c.fillStyle = '#e8b9a0';
    oval(170, 302, 24, 24);
    oval(402, 302, 24, 24);
  } else {
    const flop = pose === 2 ? 0.5 : 0.14;
    oval(212, 196, 38, 112, -0.14);
    oval(356, 196, 38, 112, flop);
    c.fillStyle = '#ffc7d6';
    oval(214, 206, 17, 78, -0.14);
    oval(354, 206, 17, 78, flop);
  }
  c.fillStyle = shade;
  oval(286, 424, 170, 146);
  c.fillStyle = fur;
  oval(286, 414, 168, 140);
  c.fillStyle = bear ? '#e58f7c' : '#ffb3c5';
  oval(172, 456, 32, 20);
  oval(400, 456, 32, 20);

  // Face
  c.strokeStyle = c.fillStyle = line;
  const eye = (x: number, smiling: boolean) =>
    smiling ? curve(11, x - 24, 418, x, 388, x + 24, 418) : oval(x, 412, 14, 19);
  eye(222, pose === 1 || pose === 3);
  eye(350, pose !== 0);
  const openMouth = pose === 0 || pose === 2;
  if (openMouth) {
    c.fillStyle = '#fff';
    oval(227, 405, 5, 6);
    if (pose === 0) oval(355, 405, 5, 6);
  }
  c.fillStyle = line;
  oval(286, 444, 13, 9);
  if (openMouth) {
    c.beginPath();
    c.moveTo(258, 464);
    c.quadraticCurveTo(286, 520, 314, 464);
    c.closePath();
    c.fill();
    c.fillStyle = '#f2557f';
    oval(286, 486, 13, 8);
  } else {
    curve(8, 262, 464, 274, 482, 286, 464);
    curve(8, 286, 464, 298, 482, 310, 464);
  }
  c.restore();

  // Arms: a wave, half a heart that meets the other half, a peace sign
  c.strokeStyle = shirt;
  if (pose === 0) {
    curve(62, 420, 650, 500, 600, 470, 490);
    c.fillStyle = fur;
    oval(468, 470, 40, 42);
  } else if (pose === 1) {
    c.translate(-shiftX, 0);
    curve(62, 440, 660, 500, 640, 512, 580);
    c.save();
    c.fillStyle = '#f2557f';
    c.translate(HALF_WIDTH - 120, 316);
    c.scale(2.4, 2.4);
    c.fill(stickerPaths('heart').shape);
    c.restore();
    c.fillStyle = fur;
    oval(504, 540, 40, 38);
  } else if (pose === 2) {
    curve(62, 150, 650, 70, 610, 96, 520);
    c.strokeStyle = fur;
    curve(24, 84, 480, 74, 440, 66, 410);
    curve(24, 108, 480, 116, 440, 126, 412);
    c.fillStyle = fur;
    oval(96, 496, 40, 38);
  }
  return canvas;
}

let shots: ShotPair[] | undefined;
/** Stand-in photos for the front page and the design previews. */
export function buddyShots(): ShotPair[] {
  shots ??= [0, 1, 2, 3].map((pose) => ({
    L: { canvas: drawBuddy('L', pose), final: true, mirrored: true },
    R: { canvas: drawBuddy('R', pose), final: true, mirrored: true },
  }));
  return shots;
}
