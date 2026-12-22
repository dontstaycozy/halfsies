import { expect, it } from 'vitest';
import { localMoment } from './date';

const moment = Date.UTC(2026, 11, 31, 20, 5);

it('shows each side their own date', () => {
  expect(localMoment(moment, 480)).toEqual({ date: '2027.01.01', time: '04:05', film: "'27 01 01" });
  expect(localMoment(moment, -300).date).toBe('2026.12.31');
});

it('supports every date format', () => {
  expect(localMoment(moment, 0, 'dmy').date).toBe('31 Dec 2026');
  expect(localMoment(moment, 0, 'mdy').date).toBe('Dec 31, 2026');
});
