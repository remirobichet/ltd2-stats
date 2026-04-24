export type GameTeamSide = 'left' | 'right' | 'unknown';

export interface GamePlayerDetails {
  playerId: string;
  playerName: string;
  playerSlot: number | null;
  side: GameTeamSide;
  legion: string | null;
  result: string | null;
  workers: number | null;
  value: number | null;
  overallElo: number | null;
  classicElo: number | null;
  eloChange: number | null;
  chosenSpell: string | null;
  partySize: number | null;
  stayedUntilEnd: boolean | null;
  leakValue: number | null;
  leaksCaughtValue: number | null;
  mvpScore: number | null;
  fighters: string[];
  mercenaries: string[];
  rolls: string[];
  firstWaveFighters: string[];
  netWorthPerWave: number[];
  valuePerWave: number[];
  workersPerWave: number[];
  incomePerWave: number[];
  mercenariesSentPerWave: string[][];
  mercenariesReceivedPerWave: string[][];
  opponentKingUpgradesPerWave: string[][];
  leaksPerWave: string[][];
  buildPerWave: string[][];
}

export interface GameSummary {
  id: string;
  version: string | null;
  date: string | null;
  queueType: string | null;
  endingWave: number | null;
  gameLengthSeconds: number | null;
  gameElo: number | null;
  playerCount: number | null;
  humanCount: number | null;
  kingSpell: string | null;
  leftKingFinalHp: number | null;
  rightKingFinalHp: number | null;
  leftKingHpPerWave: number[];
  rightKingHpPerWave: number[];
  player: GamePlayerDetails | null;
}

export interface GameDetails extends Omit<GameSummary, 'player'> {
  spellChoices: string[];
  players: GamePlayerDetails[];
}
