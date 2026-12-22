import { expect, it } from 'vitest';
import { newRoomCode, parseRoomCode } from './roomCode';

it('makes codes that parse back to themselves', () => {
  for (let i = 0; i < 200; i++) {
    const code = newRoomCode();
    expect(code).toMatch(/^[A-HJ-KM-NP-Z2-9]{6}$/);
    expect(parseRoomCode(code)).toBe(code);
  }
});

it('forgives how people type', () => {
  expect(parseRoomCode(' abc-234 ')).toBe('ABC234');
  expect(parseRoomCode('abc23')).toBeNull();
  expect(parseRoomCode('')).toBeNull();
});
