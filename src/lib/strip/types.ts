import type { OPTIONS } from './options';
import type { STICKERS } from './stickers';

/** Which half of the strip someone fills. The host is always on the left. */
export type Side = 'L' | 'R';
export type StickerKind = keyof typeof STICKERS;

type OptionValue<K extends keyof typeof OPTIONS> = (typeof OPTIONS)[K][number]['value'];

export interface StripStyle {
  seconds: OptionValue<'seconds'>;
  colorMode: OptionValue<'colorMode'>;
  colorLeft: string;
  colorRight: string;
  pattern: OptionValue<'pattern'>;
  decoration: OptionValue<'decoration'>;
  corners: OptionValue<'corners'>;
  greeting: OptionValue<'greeting'>;
  caption: string;
  dateMode: OptionValue<'dateMode'>;
  dateFormat: OptionValue<'dateFormat'>;
  placeLeft: string;
  placeRight: string;
  filmDate: boolean;
  look: OptionValue<'look'>;
  layout: OptionValue<'layout'>;
  flip: boolean;
}
export type StyleKey = keyof StripStyle;

/** x and y are fractions of the strip, so a sticker stays put in any layout. */
export interface Sticker {
  id: string;
  kind: StickerKind;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface Shot {
  canvas: HTMLCanvasElement;
  id?: string;
  /** False while this is only a frame of the partner's video, true once their real photo arrives. */
  final: boolean;
  /** Taken like a mirror. The "flip" setting turns only these around. */
  mirrored: boolean;
}
export type ShotPair = Partial<Record<Side, Shot>>;

/** Minutes ahead of UTC for each side. */
export type ZonePair = Record<Side, number>;

export interface StripData {
  style: StripStyle;
  shots: ShotPair[];
  stickers: Sticker[];
  takenAt: number;
  zones: ZonePair;
}
