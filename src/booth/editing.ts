import type { Design } from '@/lib/strip/options';
import { isValidSetting, MAX_STICKERS, toSticker } from '@/lib/strip/style';
import type { Sticker, StickerKind, StripStyle, StyleKey } from '@/lib/strip/types';
import { getBooth, setBooth } from './store';
import { send } from './transport';

/** Changes made here go to the other person; changes that came from them must not be echoed back. */
export type Origin = 'local' | 'remote';

export function changeSetting<K extends StyleKey>(key: K, value: StripStyle[K], origin: Origin = 'local') {
  if (!isValidSetting(key, value)) return;
  setBooth((s) => ({ style: { ...s.style, [key]: value }, saved: false }));
  if (origin === 'local') send({ type: 'setting', key, value });
}

export function applyDesign({ settings }: Design) {
  for (const [key, value] of Object.entries(settings)) changeSetting(key as StyleKey, value);
}

export function putSticker(input: Sticker, origin: Origin | 'silent' = 'local') {
  const sticker = toSticker(input);
  if (!sticker) return;
  const { stickers } = getBooth();
  const known = stickers.some((s) => s.id === sticker.id);
  if (!known && stickers.length >= MAX_STICKERS) return;
  setBooth({
    stickers: known ? stickers.map((s) => (s.id === sticker.id ? sticker : s)) : [...stickers, sticker],
    saved: false,
  });
  if (origin === 'local') send({ type: 'sticker', sticker });
}

export function removeSticker(id: string, origin: Origin = 'local') {
  setBooth((s) => ({
    stickers: s.stickers.filter((q) => q.id !== id),
    selectedId: s.selectedId === id ? null : s.selectedId,
    saved: false,
  }));
  if (origin === 'local') send({ type: 'sticker-removed', id });
}

export function addSticker(kind: StickerKind) {
  const id = Math.random().toString(36).slice(2, 12);
  putSticker({
    id,
    kind,
    x: 0.2 + Math.random() * 0.6,
    y: 0.15 + Math.random() * 0.6,
    scale: 2.4,
    rotation: (Math.random() - 0.5) * 0.5,
  });
  setBooth({ selectedId: id });
}

export type StickerAction = 'bigger' | 'smaller' | 'turn' | 'remove';
export function editSelectedSticker(action: StickerAction) {
  const { stickers, selectedId } = getBooth();
  const sticker = stickers.find((s) => s.id === selectedId);
  if (!sticker) return;
  if (action === 'bigger') putSticker({ ...sticker, scale: Math.min(9, sticker.scale * 1.18) });
  if (action === 'smaller') putSticker({ ...sticker, scale: Math.max(0.8, sticker.scale / 1.18) });
  if (action === 'turn') putSticker({ ...sticker, rotation: sticker.rotation + 0.26 });
  if (action === 'remove') removeSticker(sticker.id);
}
