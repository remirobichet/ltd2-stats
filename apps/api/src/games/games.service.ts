import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { PocketBaseService } from '../pocketbase/pocketbase.service.js';
import { PlayersService } from '../players/players.service.js';
import type {
  GameDetails,
  GamePlayerDetails,
  GameSummary,
  GameTeamSide,
} from './game.js';

type LegionMatch = Record<string, unknown>;

interface PocketBaseGameRecord {
  id: string;
  external_game_id: string;
  version: string | null;
  date: string | null;
  queue_type: string | null;
  ending_wave: number | null;
  game_length_seconds: number | null;
  game_elo: number | null;
  player_count: number | null;
  human_count: number | null;
  king_spell: string | null;
  left_king_final_hp: number | null;
  right_king_final_hp: number | null;
  spell_choices: unknown;
  players: unknown;
  raw_payload: Record<string, unknown>;
  last_synced_at: string;
}

interface PocketBasePlayerGameSummaryRecord {
  id: string;
  cache_key: string;
  player_id: string;
  player_name: string;
  game_id: string;
  date: string | null;
  summary: unknown;
  last_synced_at: string;
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (
    typeof value === 'string' &&
    value.trim() !== '' &&
    !Number.isNaN(Number(value))
  ) {
    return Number(value);
  }

  return null;
}

function isCacheFresh(lastSyncedAt: string, ttlMinutes: number) {
  const syncedAt = new Date(lastSyncedAt).getTime();

  if (Number.isNaN(syncedAt)) {
    return false;
  }

  return Date.now() - syncedAt < ttlMinutes * 60 * 1000;
}

function escapeFilterValue(value: string) {
  return value.replaceAll('"', '\\"');
}

function toObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object'
    ? (value as Record<string, unknown>)
    : null;
}

function toStringValue(value: unknown): string | null {
  if (typeof value === 'string') {
    const trimmedValue = value.trim();

    return trimmedValue || null;
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }

  return null;
}

function toBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value === 'string') {
    const normalizedValue = value.trim().toLowerCase();

    if (normalizedValue === 'true') {
      return true;
    }

    if (normalizedValue === 'false') {
      return false;
    }
  }

  return null;
}

function toObjectArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => toObject(item))
    .filter((item): item is Record<string, unknown> => item !== null);
}

function toStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => toStringArray(item));
  }

  const stringValue = toStringValue(value);

  if (!stringValue) {
    return [];
  }

  return stringValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toStringMatrix(value: unknown): string[][] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.map((item) => toStringArray(item));
}

function toNumberArray(value: unknown): number[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => toNumber(item))
    .filter((item): item is number => item !== null);
}

function getTeamSide(
  playerSlot: number | null,
  playerCount: number | null,
): GameTeamSide {
  if (!playerSlot || !playerCount) {
    return 'unknown';
  }

  return playerSlot <= Math.ceil(playerCount / 2) ? 'left' : 'right';
}

function toStoredTeamSide(value: unknown): GameTeamSide {
  if (value === 'left' || value === 'right' || value === 'unknown') {
    return value;
  }

  return 'unknown';
}

function normalizeLegionMatchesResponse(value: unknown): LegionMatch[] {
  if (Array.isArray(value)) {
    return toObjectArray(value);
  }

  const objectValue = toObject(value);

  if (!objectValue) {
    return [];
  }

  for (const key of ['results', 'items', 'data']) {
    const matches = toObjectArray(objectValue[key]);

    if (matches.length) {
      return matches;
    }
  }

  return [objectValue];
}

function normalizeGameBase(match: LegionMatch): Omit<GameSummary, 'player'> {
  const leftKingHpPerWave = toNumberArray(match.leftKingPercentHp);
  const rightKingHpPerWave = toNumberArray(match.rightKingPercentHp);

  return {
    id: toStringValue(match._id) ?? toStringValue(match.id) ?? '',
    version: toStringValue(match.version),
    date: toStringValue(match.date),
    queueType: toStringValue(match.queueType),
    endingWave: toNumber(match.endingWave),
    gameLengthSeconds: toNumber(match.gameLength),
    gameElo: toNumber(match.gameElo),
    playerCount: toNumber(match.playerCount),
    humanCount: toNumber(match.humanCount),
    kingSpell: toStringValue(match.kingSpell),
    leftKingFinalHp: leftKingHpPerWave.length
      ? (leftKingHpPerWave[leftKingHpPerWave.length - 1] ?? null)
      : null,
    rightKingFinalHp: rightKingHpPerWave.length
      ? (rightKingHpPerWave[rightKingHpPerWave.length - 1] ?? null)
      : null,
    leftKingHpPerWave,
    rightKingHpPerWave,
  };
}

function normalizeGamePlayer(
  player: Record<string, unknown>,
  playerCount: number | null,
): GamePlayerDetails {
  const playerSlot = toNumber(player.playerSlot);

  return {
    playerId: toStringValue(player.playerId) ?? toStringValue(player.id) ?? '',
    playerName: toStringValue(player.playerName) ?? 'Unknown player',
    playerSlot,
    side: getTeamSide(playerSlot, playerCount),
    legion: toStringValue(player.legion),
    result: toStringValue(player.gameResult),
    workers: toNumber(player.workers),
    value: toNumber(player.value),
    overallElo: toNumber(player.overallElo),
    classicElo: toNumber(player.classicElo),
    eloChange: toNumber(player.eloChange),
    chosenSpell: toStringValue(player.chosenSpell),
    partySize: toNumber(player.partySize),
    stayedUntilEnd: toBoolean(player.stayedUntilEnd),
    leakValue: toNumber(player.leakValue),
    leaksCaughtValue: toNumber(player.leaksCaughtValue),
    mvpScore: toNumber(player.mvpScore),
    fighters: toStringArray(player.fighters),
    mercenaries: toStringArray(player.mercenaries),
    rolls: toStringArray(player.rolls),
    firstWaveFighters: toStringArray(player.firstWaveFighters),
    netWorthPerWave: toNumberArray(player.netWorthPerWave),
    valuePerWave: toNumberArray(player.valuePerWave),
    workersPerWave: toNumberArray(player.workersPerWave),
    incomePerWave: toNumberArray(player.incomePerWave),
    mercenariesSentPerWave: toStringMatrix(player.mercenariesSentPerWave),
    mercenariesReceivedPerWave: toStringMatrix(
      player.mercenariesReceivedPerWave,
    ),
    opponentKingUpgradesPerWave: toStringMatrix(
      player.opponentKingUpgradesPerWave,
    ),
    leaksPerWave: toStringMatrix(player.leaksPerWave),
    buildPerWave: toStringMatrix(player.buildPerWave),
  };
}

function getNormalizedGamePlayers(match: LegionMatch) {
  const base = normalizeGameBase(match);

  return toObjectArray(match.playersData).map((player) =>
    normalizeGamePlayer(player, base.playerCount),
  );
}

function findGamePlayer(players: GamePlayerDetails[], playerId: string) {
  const normalizedPlayerId = playerId.toLowerCase();

  return (
    players.find(
      (player) => player.playerId.toLowerCase() === normalizedPlayerId,
    ) ?? null
  );
}

function mapLegionMatchToSummary(
  match: LegionMatch,
  playerId: string,
): GameSummary {
  const base = normalizeGameBase(match);
  const players = getNormalizedGamePlayers(match);

  return {
    ...base,
    player: findGamePlayer(players, playerId),
  };
}

function mapLegionMatchToDetails(match: LegionMatch): GameDetails {
  const base = normalizeGameBase(match);

  return {
    ...base,
    spellChoices: toStringArray(match.spellChoices),
    players: getNormalizedGamePlayers(match),
  };
}

function normalizeStoredGamePlayer(
  player: Record<string, unknown>,
): GamePlayerDetails {
  return {
    playerId: toStringValue(player.playerId) ?? '',
    playerName: toStringValue(player.playerName) ?? 'Unknown player',
    playerSlot: toNumber(player.playerSlot),
    side: toStoredTeamSide(player.side),
    legion: toStringValue(player.legion),
    result: toStringValue(player.result),
    workers: toNumber(player.workers),
    value: toNumber(player.value),
    overallElo: toNumber(player.overallElo),
    classicElo: toNumber(player.classicElo),
    eloChange: toNumber(player.eloChange),
    chosenSpell: toStringValue(player.chosenSpell),
    partySize: toNumber(player.partySize),
    stayedUntilEnd: toBoolean(player.stayedUntilEnd),
    leakValue: toNumber(player.leakValue),
    leaksCaughtValue: toNumber(player.leaksCaughtValue),
    mvpScore: toNumber(player.mvpScore),
    fighters: toStringArray(player.fighters),
    mercenaries: toStringArray(player.mercenaries),
    rolls: toStringArray(player.rolls),
    firstWaveFighters: toStringArray(player.firstWaveFighters),
    netWorthPerWave: toNumberArray(player.netWorthPerWave),
    valuePerWave: toNumberArray(player.valuePerWave),
    workersPerWave: toNumberArray(player.workersPerWave),
    incomePerWave: toNumberArray(player.incomePerWave),
    mercenariesSentPerWave: toStringMatrix(player.mercenariesSentPerWave),
    mercenariesReceivedPerWave: toStringMatrix(
      player.mercenariesReceivedPerWave,
    ),
    opponentKingUpgradesPerWave: toStringMatrix(
      player.opponentKingUpgradesPerWave,
    ),
    leaksPerWave: toStringMatrix(player.leaksPerWave),
    buildPerWave: toStringMatrix(player.buildPerWave),
  };
}

function toStoredGamePlayers(value: unknown): GamePlayerDetails[] {
  return toObjectArray(value).map((player) =>
    normalizeStoredGamePlayer(player),
  );
}

function normalizeStoredGameSummary(
  value: unknown,
  fallbackGameId: string,
): GameSummary | null {
  const summary = toObject(value);

  if (!summary) {
    return null;
  }

  const player = toObject(summary.player);

  return {
    id: toStringValue(summary.id) ?? fallbackGameId,
    version: toStringValue(summary.version),
    date: toStringValue(summary.date),
    queueType: toStringValue(summary.queueType),
    endingWave: toNumber(summary.endingWave),
    gameLengthSeconds: toNumber(summary.gameLengthSeconds),
    gameElo: toNumber(summary.gameElo),
    playerCount: toNumber(summary.playerCount),
    humanCount: toNumber(summary.humanCount),
    kingSpell: toStringValue(summary.kingSpell),
    leftKingFinalHp: toNumber(summary.leftKingFinalHp),
    rightKingFinalHp: toNumber(summary.rightKingFinalHp),
    leftKingHpPerWave: toNumberArray(summary.leftKingHpPerWave),
    rightKingHpPerWave: toNumberArray(summary.rightKingHpPerWave),
    player: player ? normalizeStoredGamePlayer(player) : null,
  };
}

function mapGameRecordToDetails(record: PocketBaseGameRecord): GameDetails {
  return {
    id: record.external_game_id,
    version: record.version,
    date: record.date,
    queueType: record.queue_type,
    endingWave: record.ending_wave,
    gameLengthSeconds: record.game_length_seconds,
    gameElo: record.game_elo,
    playerCount: record.player_count,
    humanCount: record.human_count,
    kingSpell: record.king_spell,
    leftKingFinalHp: record.left_king_final_hp,
    rightKingFinalHp: record.right_king_final_hp,
    leftKingHpPerWave: toNumberArray(record.raw_payload?.leftKingPercentHp),
    rightKingHpPerWave: toNumberArray(record.raw_payload?.rightKingPercentHp),
    spellChoices: toStringArray(record.spell_choices),
    players: toStoredGamePlayers(record.players),
  };
}

function mapGameDetailsToRecord(
  game: GameDetails,
  rawPayload: Record<string, unknown>,
): Omit<PocketBaseGameRecord, 'id'> {
  return {
    external_game_id: game.id,
    version: game.version,
    date: game.date,
    queue_type: game.queueType,
    ending_wave: game.endingWave,
    game_length_seconds: game.gameLengthSeconds,
    game_elo: game.gameElo,
    player_count: game.playerCount,
    human_count: game.humanCount,
    king_spell: game.kingSpell,
    left_king_final_hp: game.leftKingFinalHp,
    right_king_final_hp: game.rightKingFinalHp,
    spell_choices: game.spellChoices,
    players: game.players,
    raw_payload: rawPayload,
    last_synced_at: new Date().toISOString(),
  };
}

function getPlayerGameCacheKey(playerId: string, gameId: string) {
  return `${playerId}:${gameId}`;
}

function mapGameSummaryToRecord(
  summary: GameSummary,
  playerId: string,
  playerName: string,
): Omit<PocketBasePlayerGameSummaryRecord, 'id'> {
  return {
    cache_key: getPlayerGameCacheKey(playerId, summary.id),
    player_id: playerId,
    player_name: summary.player?.playerName ?? playerName,
    game_id: summary.id,
    date: summary.date,
    summary,
    last_synced_at: new Date().toISOString(),
  };
}

@Injectable()
export class GamesService {
  constructor(
    @Inject(ConfigService)
    private readonly configService: ConfigService,
    @Inject(PlayersService)
    private readonly playersService: PlayersService,
    @Inject(PocketBaseService)
    private readonly pocketBaseService: PocketBaseService,
  ) {}

  async getRecentGamesByPlayerName(playerName: string, forceRefresh = false) {
    const profile = await this.playersService.getProfileByName(playerName);

    return this.getRecentGamesByPlayerId(
      profile.externalPlayerId,
      profile.playerName,
      forceRefresh,
    );
  }

  async getGameById(gameId: string) {
    if (!gameId.trim()) {
      throw new NotFoundException('Game id is required');
    }

    const cachedGame = await this.getCachedGame(gameId);

    if (cachedGame) {
      return cachedGame;
    }

    const { apiBaseUrl, apiKey } = this.getLegionConfig();
    const match = await this.fetchLegion<unknown>(
      `${apiBaseUrl}/games/byId/${encodeURIComponent(gameId)}?includeDetails=true`,
      apiKey,
    );
    const matchObject = toObject(match);

    if (!matchObject) {
      throw new NotFoundException(`No Legion TD 2 game found for ${gameId}`);
    }

    const game = mapLegionMatchToDetails(matchObject);

    if (!game.id) {
      throw new NotFoundException(`No Legion TD 2 game found for ${gameId}`);
    }

    await this.saveGameToCache(game, matchObject);

    return game;
  }

  private async getRecentGamesByPlayerId(
    playerId: string,
    playerName: string,
    forceRefresh = false,
    limit = 10,
  ) {
    if (!playerId.trim()) {
      throw new NotFoundException('Player id is required');
    }

    const cachedSummaries = forceRefresh
      ? null
      : await this.getCachedPlayerGameSummaries(playerId, limit);

    if (cachedSummaries) {
      return cachedSummaries;
    }

    const { apiBaseUrl, apiKey } = this.getLegionConfig();
    const matches = await this.fetchLegion<unknown>(
      `${apiBaseUrl}/players/matchHistory/${encodeURIComponent(
        playerId,
      )}?limit=${limit}&offset=0&countResults=false`,
      apiKey,
    );

    const normalizedMatches = normalizeLegionMatchesResponse(matches).slice(
      0,
      limit,
    );
    const summaryPairs = normalizedMatches
      .map((match) => ({
        match,
        summary: mapLegionMatchToSummary(match, playerId),
      }))
      .filter(({ summary }) => summary.id);
    const summaries = summaryPairs.map(({ summary }) => summary);

    await Promise.allSettled(
      summaryPairs.map(async ({ match, summary }) => {
        const details = mapLegionMatchToDetails(match);

        if (details.id) {
          await this.saveGameToCache(details, match);
        }

        await this.savePlayerGameSummaryToCache(summary, playerId, playerName);
      }),
    );

    return summaries;
  }

  private async getCachedGame(gameId: string) {
    const pb = await this.pocketBaseService.createClient();

    if (!pb) {
      return null;
    }

    try {
      const record = await pb
        .collection('games')
        .getFirstListItem<PocketBaseGameRecord>(
          `external_game_id = "${escapeFilterValue(gameId)}"`,
        );

      return mapGameRecordToDetails(record);
    } catch {
      return null;
    }
  }

  private async getCachedPlayerGameSummaries(playerId: string, limit: number) {
    const pb = await this.pocketBaseService.createClient();

    if (!pb) {
      return null;
    }

    const ttlMinutes = Number(
      this.configService.get<string>('GAME_HISTORY_CACHE_TTL_MINUTES') || '60',
    );

    try {
      const records = await pb
        .collection('player_game_summaries')
        .getList<PocketBasePlayerGameSummaryRecord>(1, limit, {
          filter: `player_id = "${escapeFilterValue(playerId)}"`,
          sort: '-date',
        });

      if (!records.items.length) {
        return null;
      }

      if (
        records.items.some(
          (record) => !isCacheFresh(record.last_synced_at, ttlMinutes),
        )
      ) {
        return null;
      }

      const summaries = records.items
        .map((record) =>
          normalizeStoredGameSummary(record.summary, record.game_id),
        )
        .filter((summary): summary is GameSummary => summary !== null);

      return summaries.length ? summaries : null;
    } catch {
      return null;
    }
  }

  private async saveGameToCache(
    game: GameDetails,
    rawPayload: Record<string, unknown>,
  ) {
    const pb = await this.pocketBaseService.createClient();

    if (!pb) {
      return;
    }

    const payload = mapGameDetailsToRecord(game, rawPayload);

    try {
      const existing = await pb
        .collection('games')
        .getFirstListItem<PocketBaseGameRecord>(
          `external_game_id = "${escapeFilterValue(game.id)}"`,
        );

      await pb.collection('games').update(existing.id, payload);
    } catch {
      try {
        await pb.collection('games').create(payload);
      } catch {
        // Cache writes should never block a live Legion response.
      }
    }
  }

  private async savePlayerGameSummaryToCache(
    summary: GameSummary,
    playerId: string,
    playerName: string,
  ) {
    const pb = await this.pocketBaseService.createClient();

    if (!pb) {
      return;
    }
    const payload = mapGameSummaryToRecord(summary, playerId, playerName);

    try {
      const existing = await pb
        .collection('player_game_summaries')
        .getFirstListItem<PocketBasePlayerGameSummaryRecord>(
          `cache_key = "${escapeFilterValue(payload.cache_key)}"`,
        );

      await pb.collection('player_game_summaries').update(existing.id, payload);
    } catch {
      try {
        await pb.collection('player_game_summaries').create(payload);
      } catch {
        // Cache writes should never block a live Legion response.
      }
    }
  }

  private getLegionConfig() {
    const apiKey = this.configService.get<string>('LEGION_API_KEY');
    const apiBaseUrl = this.configService.get<string>('LEGION_API_BASE_URL');

    if (!apiKey) {
      throw new InternalServerErrorException('LEGION_API_KEY is missing');
    }

    if (!apiBaseUrl) {
      throw new InternalServerErrorException('LEGION_API_BASE_URL is missing');
    }

    return { apiBaseUrl, apiKey };
  }

  private async fetchLegion<T>(url: string, apiKey: string): Promise<T> {
    const response = await fetch(url, {
      headers: {
        'x-api-key': apiKey,
      },
    });

    if (!response.ok) {
      throw new InternalServerErrorException(
        `Legion API request failed with ${response.status}`,
      );
    }

    return (await response.json()) as T;
  }
}
