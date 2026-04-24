import { expect, test } from '@playwright/test';

test('searches for a player and opens the profile page', async ({ page }) => {
  const playerGame = {
    playerId: '12345',
    playerName: 'TestPlayer',
    playerSlot: 1,
    side: 'left',
    legion: 'Castle',
    result: 'won',
    workers: 107,
    value: 16910,
    overallElo: 2012,
    classicElo: 2500,
    eloChange: 12,
    chosenSpell: 'Venture',
    partySize: 2,
    stayedUntilEnd: true,
    leakValue: 349,
    leaksCaughtValue: 1266,
    mvpScore: 25615,
    fighters: ['Fire Elemental', 'Aqua Spirit'],
    mercenaries: ['Snail'],
    rolls: ['aqua_spirit_unit_id', 'golden_buckler_unit_id'],
    firstWaveFighters: ['Fire Elemental'],
    netWorthPerWave: [462, 564],
    valuePerWave: [200, 300],
    workersPerWave: [5, 7],
    incomePerWave: [6, 18],
    mercenariesSentPerWave: [['Snail']],
    mercenariesReceivedPerWave: [[]],
    opponentKingUpgradesPerWave: [[]],
    leaksPerWave: [[]],
    buildPerWave: [['fire_elemental_unit_id:0.5|6']],
  };
  const opponentGame = {
    ...playerGame,
    playerId: 'opponent-1',
    playerName: 'Opponent',
    playerSlot: 5,
    side: 'right',
    result: 'lost',
    eloChange: -12,
  };
  const gameSummary = {
    id: 'game-1',
    version: 'v12.01',
    date: '2026-04-24T03:25:00.000Z',
    queueType: 'Classic',
    endingWave: 21,
    gameLengthSeconds: 2171,
    gameElo: 1520,
    playerCount: 8,
    humanCount: 8,
    kingSpell: 'judgment_ability_id',
    leftKingFinalHp: 0.97,
    rightKingFinalHp: 0,
    leftKingHpPerWave: [1, 0.97],
    rightKingHpPerWave: [1, 0],
    player: playerGame,
  };

  await page.route('**/players/TestPlayer', async (route) => {
    await route.fulfill({
      json: {
        playerName: 'TestPlayer',
        displayName: 'TestPlayer',
        externalPlayerId: '12345',
        avatarUrl: null,
        rankedElo: 2012,
        wins: 120,
        losses: 80,
        gamesPlayed: 200,
        winRate: 60,
        currentStreak: 4,
        lpGamesThisWeek: 12,
        overallElo: 1515,
        overallPeakElo: 1565,
        overallPeakEloThisSeason: 1565,
        ladderRank: 88,
        lastUpdatedAt: new Date().toISOString(),
        source: 'api',
      },
    });
  });

  await page.route('**/players/TestPlayer/games', async (route) => {
    await route.fulfill({ json: [gameSummary] });
  });

  await page.route('**/games/game-1**', async (route) => {
    await route.fulfill({
      json: {
        ...gameSummary,
        spellChoices: ['venture_powerup_id', 'savior_powerup_id'],
        players: [playerGame, opponentGame],
      },
    });
  });

  await page.goto('/');
  await page.getByLabel('Legion TD 2 player name').fill('TestPlayer');
  await page.getByRole('button', { name: 'View profile' }).click();

  await expect(page).toHaveURL(/\/profile\/TestPlayer$/);
  await expect(page.getByRole('heading', { name: 'TestPlayer' })).toBeVisible();
  await expect(page.getByText('ELO 2012')).toBeVisible();
  await expect(page.getByText('60%')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Last 10 games' }),
  ).toBeVisible();
  await expect(page.getByText('Castle on wave 21')).toBeVisible();

  await page.getByRole('link', { name: /Open game Win/i }).click();

  await expect(page).toHaveURL(/\/games\/game-1\?player=12345$/);
  await expect(
    page.getByRole('heading', { name: 'Full match breakdown' }),
  ).toBeVisible();
  await expect(page.getByText('Win for TestPlayer')).toBeVisible();
  await expect(page.getByLabel('Game history board')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Wave 21' })).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'TestPlayer' }).first(),
  ).toBeVisible();
});
