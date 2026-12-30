import { expect, it } from 'vitest';
import { inviteMessage, newRoomCode, parseRoomCode } from './roomCode';

it('makes codes that parse back to themselves', () => {
  for (let i = 0; i < 200; i++) {
    const code = newRoomCode();
    expect(code).toMatch(/^[A-HJ-KM-NP-Z2-9]{6}$/);
    expect(parseRoomCode(code)).toBe(code);
  }
});

it('puts the link and the code on lines of their own', () => {
  const lines = inviteMessage('ABC234', 'https://booth.test/#ABC234').split('\n');
  expect(lines).toContain('https://booth.test/#ABC234');
  expect(lines).toContain('Or enter this code on the site: ABC234');
  expect(lines[0]).toBe('Meet me in the photobooth!');
});

it('forgives how people type', () => {
  expect(parseRoomCode(' abc-234 ')).toBe('ABC234');
  expect(parseRoomCode('abc23')).toBeNull();
  expect(parseRoomCode('')).toBeNull();
});
