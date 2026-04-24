import { describe, expect, it } from 'vitest';

import {
  formatEloChange,
  formatGameDuration,
  formatGameResult,
  formatGameToken,
  formatHpPercent,
  getGameTokenIconUrl,
  parseGameBoardUnit,
} from '~/lib/game';
import {
  calculateLeakPercent,
  calculateMercenaryMythium,
  calculateReceivedMythium,
} from '~/lib/game-history';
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
    expect(formatGameToken('element_legion_id')).toBe('Element');
    expect(formatGameToken('fire_elemental_unit_id:0.5|6')).toBe(
      'Fire Elemental',
    );
  });

  it('parses build board entries with coordinates', () => {
    expect(parseGameBoardUnit('fire_elemental_unit_id:0.5|6', 2)).toEqual({
      id: 'fire_elemental_unit_id-2-0.5|6',
      token: 'fire_elemental_unit_id',
      x: 0.5,
      y: 6,
    });
    expect(parseGameBoardUnit('aqua_spirit_unit_id', 0)).toEqual({
      id: 'aqua_spirit_unit_id-0-unpositioned',
      token: 'aqua_spirit_unit_id',
      x: null,
      y: null,
    });
    expect(parseGameBoardUnit(null)).toBeNull();
  });

  it('calculates Drachbot-style weighted leak percentages', () => {
    const leaks = [
      ...Array.from({ length: 8 }, () => 'Legion Lord'),
      'Robo',
      'Hermit',
      'Shaman',
    ];

    expect(calculateLeakPercent(leaks, 21)).toBe(85);
  });

  it('calculates mercenary mythium from received mercenaries', () => {
    expect(calculateMercenaryMythium(['Robo', 'Hermit', 'Shaman'])).toBe(440);
  });

  it('adds opponent king upgrades to received mythium', () => {
    expect(
      calculateReceivedMythium(['Robo', 'Hermit'], ['Upgrade King Attack']),
    ).toBe(140);
  });

  it('builds Legion CDN icon urls from known game tokens', () => {
    expect(getGameTokenIconUrl('venture_powerup_id')).toBe(
      'https://cdn.legiontd2.com/Icons/Venture.png',
    );
    expect(getGameTokenIconUrl('Castle', 'legion')).toBe(
      'https://cdn.legiontd2.com/Icons/Items/Castle.png',
    );
    expect(getGameTokenIconUrl('None', 'legion')).toBeNull();
    expect(getGameTokenIconUrl(null)).toBeNull();
  });

  it('formats king hp ratios', () => {
    expect(formatHpPercent(0.97)).toBe('97%');
    expect(formatHpPercent(null)).toBe('N/A');
  });
});
