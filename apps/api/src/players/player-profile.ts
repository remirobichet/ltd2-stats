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
  rawPayload: Record<string, unknown>;
}

export interface PocketBasePlayerRecord {
  id: string;
  player_name: string;
  display_name: string;
  external_player_id: string;
  avatar_url: string | null;
  ranked_elo: number | null;
  wins: number;
  losses: number;
  games_played: number;
  win_rate: number;
  current_streak: number | null;
  best_legion: string | null;
  ladder_rank: number | null;
  last_synced_at: string;
  raw_payload: Record<string, unknown>;
}
