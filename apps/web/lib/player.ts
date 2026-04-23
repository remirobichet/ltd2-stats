export function calculateWinRate(wins: number, losses: number, gamesPlayed?: number | null) {
  const totalGames = gamesPlayed ?? wins + losses;

  if (!totalGames) {
    return 0;
  }

  return Number(((wins / totalGames) * 100).toFixed(1));
}
