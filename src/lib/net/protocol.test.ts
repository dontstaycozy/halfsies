import { describe, expect, it } from 'vitest';
import { parseMessage } from './protocol';

const parse = (message: unknown) => parseMessage(JSON.stringify(message));

describe('parseMessage', () => {
  it('ignores anything that is not a known message', () => {
    for (const bad of ['{', 'null', '[]', '{"type":"nope"}', undefined]) expect(parseMessage(bad)).toBeNull();
  });

  it('trims names and clamps time zones', () => {
    const photos = { '0L': 'run', '9L': 'run', '1R': 5 };
    expect(parse({ type: 'hello', person: { name: 'x'.repeat(50), city: 5, zone: 99999 }, photos })).toEqual({
      type: 'hello',
      person: { name: 'x'.repeat(14), city: '', zone: 840 },
      mirrored: true,
      photos: { '0L': 'run' },
    });
  });

  it('keeps a knock short and plain', () => {
    expect(parse({ type: 'knock', name: ` ${'x'.repeat(50)}`, guest: 'g'.repeat(99) })).toEqual({
      type: 'knock',
      name: 'x'.repeat(13),
      guest: 'g'.repeat(40),
    });
    expect(parse({ type: 'knock', name: {} })).toEqual({ type: 'knock', name: '', guest: '' });
    expect(parse({ type: 'let-in', extra: 1 })).toEqual({ type: 'let-in' });
  });

  it('checks a shoot plan', () => {
    const plan = { id: 'r1', startsAt: 1, seconds: 3, cuts: [0, 0, 2], takenAt: 1, zones: { L: 60 } };
    expect(parse({ type: 'shoot', plan })).toEqual({
      type: 'shoot',
      plan: { ...plan, cuts: [0, 2], zones: { L: 60, R: 0 } },
    });
    expect(parse({ type: 'shoot', plan: { ...plan, cuts: [7] } })).toBeNull();
    expect(parse({ type: 'shoot', plan: { ...plan, seconds: 9999 } })).toBeNull();
    expect(parse({ type: 'shoot' })).toBeNull();
  });

  it('drops bad settings and stickers from a full state', () => {
    const state = { type: 'state', style: { look: 'film', seconds: -1 }, stickers: [{ id: 1 }], takenAt: 5 };
    expect(parse(state)).toEqual({
      type: 'state',
      style: { look: 'film' },
      stickers: [],
      takenAt: 5,
      zones: { L: 0, R: 0 },
    });
  });

  it('refuses photos for cuts that do not exist', () => {
    expect(parse({ type: 'photo', cut: 4, side: 'L' })).toBeNull();
    expect(parse({ type: 'photo', cut: 0, side: 'X' })).toBeNull();
    expect(parse({ type: 'photo', cut: 0, side: 'R', id: 'a', mirrored: false })).toEqual({
      type: 'photo',
      cut: 0,
      side: 'R',
      id: 'a',
      mirrored: false,
    });
  });
});
