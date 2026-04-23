import { describe, expect, it } from 'vitest';

import { calculateWinRate } from '~/lib/player';

describe('player helpers', () => {
  it('calculates win rate from wins and losses', () => {
    expect(calculateWinRate(120, 80)).toBe(60);
  });

  it('returns 0 when there are no games', () => {
    expect(calculateWinRate(0, 0, 0)).toBe(0);
  });
});
