import { OPTIONS } from '../strip/options';
import { isValidSetting, MAX_STICKERS, pickValidSettings, toSticker } from '../strip/style';
import type { Side, Sticker, StripStyle, StyleKey, ZonePair } from '../strip/types';

export interface Person {
  name: string;
  city: string;
  /** Minutes ahead of UTC. */
  zone: number;
}

/** One run of the shutter. Times are on the host's clock. */
export interface ShootPlan {
  id: string;
  startsAt: number;
  seconds: StripStyle['seconds'];
  cuts: number[];
  takenAt: number;
  zones: ZonePair;
}

/** Which photos someone already has, like `{ '0L': 'run id' }`, so only the missing ones are sent. */
export type HeldPhotos = Record<string, string>;

export type Message =
  /** Guest at the door. Nothing else is shared until the host answers `let-in`. */
  | { type: 'knock'; name: string; guest: string }
  /** The host is being asked. */
  | { type: 'wait' }
  | { type: 'let-in' }
  | { type: 'declined' }
  | { type: 'room-full' }
  /** First thing each side says once inside. */
  | { type: 'hello'; person: Person; mirrored: boolean; photos: HeldPhotos }
  /** Host lost its strip in a reload and asks the guest for it. */
  | { type: 'want-state' }
  | { type: 'state'; style: Partial<StripStyle>; stickers: Sticker[]; takenAt: number; zones: ZonePair }
  /** The JPEG travels next to this message as raw bytes. */
  | { type: 'photo'; cut: number; side: Side; mirrored: boolean; id?: string }
  /** The sender switched cameras. */
  | { type: 'camera'; mirrored: boolean }
  | { type: 'setting'; key: StyleKey; value: StripStyle[StyleKey] }
  | { type: 'sticker'; sticker: Sticker }
  | { type: 'sticker-removed'; id: string }
  /** Guest asks, host decides when it starts. */
  | { type: 'shoot-request'; cuts: number[] }
  | { type: 'shoot'; plan: ShootPlan }
  | { type: 'show-booth' }
  | { type: 'ping'; sentAt: number }
  | { type: 'pong'; sentAt: number; hostTime: number }
  | { type: 'bye' };

type Raw = Record<string, unknown>;
const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumber = (v: unknown): v is number => Number.isFinite(v);
const isId = (v: unknown): v is string => typeof v === 'string' && v.length > 0 && v.length <= 24;
const isCut = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < 4;
const text = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const zone = (v: unknown) => (isNumber(v) ? Math.max(-840, Math.min(840, v)) : 0);
const zones = (v: unknown): ZonePair => (isObject(v) ? { L: zone(v.L), R: zone(v.R) } : { L: 0, R: 0 });

function cuts(v: unknown): number[] | null {
  if (!Array.isArray(v) || !v.every(isCut)) return null;
  const unique = [...new Set(v)];
  return unique.length ? unique : null;
}

function plan(v: unknown): ShootPlan | null {
  if (!isObject(v)) return null;
  const which = cuts(v.cuts);
  const seconds = OPTIONS.seconds.find((o) => o.value === v.seconds)?.value;
  if (!which || !seconds || !isId(v.id) || !isNumber(v.startsAt) || !isNumber(v.takenAt)) return null;
  return { id: v.id, startsAt: v.startsAt, seconds, cuts: which, takenAt: v.takenAt, zones: zones(v.zones) };
}

function heldPhotos(v: unknown): HeldPhotos {
  if (!isObject(v)) return {};
  return Object.fromEntries(
    Object.entries(v).filter((entry): entry is [string, string] => /^[0-3][LR]$/.test(entry[0]) && isId(entry[1])),
  );
}

/** Turns whatever the other browser sent into a known message, or null. */
export function parseMessage(json: unknown): Message | null {
  let m: unknown;
  try {
    m = JSON.parse(String(json));
  } catch {
    return null;
  }
  if (!isObject(m)) return null;
  switch (m.type) {
    case 'knock':
      return { type: 'knock', name: text(m.name, 14).trim(), guest: text(m.guest, 40) };
    case 'hello': {
      if (!isObject(m.person)) return null;
      const { name, city, zone: z } = m.person;
      return {
        type: 'hello',
        person: { name: text(name, 14), city: text(city, 16), zone: zone(z) },
        mirrored: m.mirrored !== false,
        photos: heldPhotos(m.photos),
      };
    }
    case 'state': {
      if (!isNumber(m.takenAt) || !Array.isArray(m.stickers)) return null;
      const stickers = m.stickers.map(toSticker).filter((s) => s !== null).slice(0, MAX_STICKERS);
      return { type: 'state', style: pickValidSettings(m.style), stickers, takenAt: m.takenAt, zones: zones(m.zones) };
    }
    case 'photo':
      if (!isCut(m.cut) || (m.side !== 'L' && m.side !== 'R')) return null;
      return {
        type: 'photo',
        cut: m.cut,
        side: m.side,
        mirrored: m.mirrored !== false,
        id: isId(m.id) ? m.id : undefined,
      };
    case 'camera':
      return { type: 'camera', mirrored: m.mirrored !== false };
    case 'setting':
      if (!isValidSetting(m.key, m.value)) return null;
      return { type: 'setting', key: m.key as StyleKey, value: m.value as StripStyle[StyleKey] };
    case 'sticker': {
      const sticker = toSticker(m.sticker);
      return sticker && { type: 'sticker', sticker };
    }
    case 'sticker-removed':
      return isId(m.id) ? { type: 'sticker-removed', id: m.id } : null;
    case 'shoot-request': {
      const which = cuts(m.cuts);
      return which && { type: 'shoot-request', cuts: which };
    }
    case 'shoot': {
      const p = plan(m.plan);
      return p && { type: 'shoot', plan: p };
    }
    case 'ping':
      return isNumber(m.sentAt) ? { type: 'ping', sentAt: m.sentAt } : null;
    case 'pong':
      return isNumber(m.sentAt) && isNumber(m.hostTime)
        ? { type: 'pong', sentAt: m.sentAt, hostTime: m.hostTime }
        : null;
    case 'wait':
    case 'let-in':
    case 'declined':
    case 'room-full':
    case 'want-state':
    case 'show-booth':
    case 'bye':
      return { type: m.type };
    default:
      return null;
  }
}
