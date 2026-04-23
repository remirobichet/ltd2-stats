import { expect, test } from '@playwright/test';

test('searches for a player and opens the profile page', async ({ page }) => {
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

  await page.goto('/');
  await page.getByLabel('Legion TD 2 player name').fill('TestPlayer');
  await page.getByRole('button', { name: 'View profile' }).click();

  await expect(page).toHaveURL(/\/profile\/TestPlayer$/);
  await expect(page.getByRole('heading', { name: 'TestPlayer' })).toBeVisible();
  await expect(page.getByText('ELO 2012')).toBeVisible();
  await expect(page.getByText('60%')).toBeVisible();
});
