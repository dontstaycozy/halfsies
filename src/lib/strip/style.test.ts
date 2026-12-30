import { describe, expect, it } from 'vitest';
import { DESIGNS, FESTIVE_DESIGNS, OPTIONS } from './options';
import { DEFAULT_STYLE, isValidSetting, pickValidSettings, toSticker } from './style';

describe('isValidSetting', () => {
  it('accepts the defaults and every ready-made design', () => {
    for (const settings of [DEFAULT_STYLE, ...[...DESIGNS, ...FESTIVE_DESIGNS].map((d) => d.settings)]) {
      for (const [key, value] of Object.entries(settings)) expect(isValidSetting(key, value), key).toBe(true);
    }
  });

  it.each([
    ['unknown', 1],
    ['__proto__', {}],
    ['seconds', 4],
    ['seconds', '3'],
    ['pattern', 'nope'],
    ['colorLeft', 'red'],
    ['caption', 'x'.repeat(29)],
    ['placeLeft', 'x'.repeat(17)],
    ['flip', 'yes'],
  ])('rejects %s = %j', (key, value) => expect(isValidSetting(key, value)).toBe(false));
});

it('greetings never name a year', () => {
  for (const { label } of OPTIONS.greeting) expect(label).not.toMatch(/\d/);
});

it('pickValidSettings keeps only the good parts', () => {
  expect(pickValidSettings({ look: 'film', layout: 'round', extra: 1 })).toEqual({ look: 'film' });
  expect(pickValidSettings(null)).toEqual({});
});

describe('toSticker', () => {
  const sticker = { id: 'a', kind: 'heart', x: 0.5, y: 0.5, scale: 2, rotation: 0 };
  it('keeps stickers on the strip and drops extra fields', () => {
    expect(toSticker({ ...sticker, x: 4, y: -1, extra: true })).toEqual({ ...sticker, x: 1, y: 0 });
  });
  it.each([null, { ...sticker, kind: 'toString' }, { ...sticker, x: NaN }, { ...sticker, scale: 99 }, { ...sticker, id: '' }])(
    'rejects %j',
    (bad) => expect(toSticker(bad)).toBeNull(),
  );
});
