import { expect, it } from 'vitest';
import { ClockSync } from './clock';

it('trusts the fastest round trip', () => {
  const clock = new ClockSync();
  clock.sample(1000, 1200, 6100);
  expect(clock.offset).toBe(5000);
  clock.sample(2000, 2040, 7030);
  expect(clock.offset).toBe(5010);
  clock.sample(3000, 3900, 9999);
  expect(clock.offset).toBe(5010);
});
