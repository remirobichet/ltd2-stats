import { describe, expect, it } from 'vitest';

import {
  formatEloChange,
  formatGameDuration,
  formatGameResult,
  formatGameToken,
  formatHpPercent,
} from '~/lib/game';
import { calculateWinRate } from '~/lib/player';

describe('player helpers', () => {
  it('calculates win rate from wins and losses', () => {
    expect(calculateWinRate(120, 80)).toBe(60);
  });

  it('returns 0 when there are no games', () => {
    expect(calculateWinRate(0, 0, 0)).toBe(0);
  });
});

describe('game helpers', () => {
  it('formats match duration', () => {
    expect(formatGameDuration(2171)).toBe('36m 11s');
    expect(formatGameDuration(null)).toBe('N/A');
  });

  it('formats game results and elo changes', () => {
    expect(formatGameResult('won')).toBe('Win');
    expect(formatGameResult('lost')).toBe('Loss');
    expect(formatEloChange(12)).toBe('+12');
    expect(formatEloChange(-8)).toBe('-8');
  });

  it('normalizes Legion ids into labels', () => {
    expect(formatGameToken('aqua_spirit_unit_id')).toBe('Aqua Spirit');
    expect(formatGameToken('CashOut')).toBe('Cash Out');
  });

  it('formats king hp ratios', () => {
    expect(formatHpPercent(0.97)).toBe('97%');
    expect(formatHpPercent(null)).toBe('N/A');
  });
});
