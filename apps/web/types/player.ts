export interface PlayerProfile {
  playerName: string;
  displayName: string;
  externalPlayerId: string;
  avatarUrl: string | null;
  rankedElo: number | null;
  wins: number;
  losses: number;
  gamesPlayed: number;
  winRate: number;
  currentStreak: number | null;
  bestLegion: string | null;
  ladderRank: number | null;
  lastUpdatedAt: string;
  source: 'api' | 'cache';
}
