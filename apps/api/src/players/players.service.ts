import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import PocketBase from 'pocketbase';

import type {
  PlayerProfile,
  PocketBasePlayerRecord,
} from './player-profile.js';

type LegionPlayer = Record<string, unknown>;
type LegionStats = Record<string, unknown>;

const LEGION_CDN_BASE_URL = 'https://cdn.legiontd2.com/';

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

function calculateWinRate(
  wins: number,
  losses: number,
  gamesPlayed?: number | null,
) {
  const totalGames = gamesPlayed ?? wins + losses;

  if (!totalGames) {
    return 0;
  }

  return Number(((wins / totalGames) * 100).toFixed(1));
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

function normalizeLegionAssetUrl(value: unknown) {
  if (typeof value !== 'string') {
    return null;
  }

  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return null;
  }

  if (/^(?:[a-z]+:)?\/\//i.test(trimmedValue)) {
    return trimmedValue;
  }

  return `${LEGION_CDN_BASE_URL}${trimmedValue.replace(/^\/+/, '')}`;
}

function mapPocketBaseRecordToProfile(
  record: PocketBasePlayerRecord,
): PlayerProfile {
  return {
    playerName: record.player_name,
    displayName: record.display_name,
    externalPlayerId: record.external_player_id,
    avatarUrl: normalizeLegionAssetUrl(record.avatar_url),
    rankedElo: record.ranked_elo,
    wins: record.wins,
    losses: record.losses,
    gamesPlayed: record.games_played,
    winRate: record.win_rate,
    currentStreak: record.current_streak,
    bestLegion: record.best_legion,
    ladderRank: record.ladder_rank,
    lastUpdatedAt: record.last_synced_at,
    source: 'cache',
    rawPayload: record.raw_payload,
  };
}

function mapProfileToPocketBaseRecord(
  profile: PlayerProfile,
): Omit<PocketBasePlayerRecord, 'id'> {
  return {
    player_name: profile.playerName,
    display_name: profile.displayName,
    external_player_id: profile.externalPlayerId,
    avatar_url: profile.avatarUrl,
    ranked_elo: profile.rankedElo,
    wins: profile.wins,
    losses: profile.losses,
    games_played: profile.gamesPlayed,
    win_rate: profile.winRate,
    current_streak: profile.currentStreak,
    best_legion: profile.bestLegion,
    ladder_rank: profile.ladderRank,
    last_synced_at: profile.lastUpdatedAt,
    raw_payload: profile.rawPayload,
  };
}

@Injectable()
export class PlayersService {
  constructor(
    @Inject(ConfigService)
    private readonly configService: ConfigService,
  ) {}

  async getProfileByName(playerName: string, forceRefresh = false) {
    if (!playerName.trim()) {
      throw new NotFoundException('Player name is required');
    }

    if (!forceRefresh) {
      const cachedProfile = await this.getCachedProfile(playerName);

      if (cachedProfile) {
        return cachedProfile;
      }
    }

    const liveProfile = await this.fetchLiveProfile(playerName);
    await this.saveProfileToCache(liveProfile);

    return liveProfile;
  }

  private async fetchLiveProfile(playerName: string): Promise<PlayerProfile> {
    const apiKey = this.configService.get<string>('LEGION_API_KEY');
    const apiBaseUrl = this.configService.get<string>('LEGION_API_BASE_URL');

    if (!apiKey) {
      throw new InternalServerErrorException('LEGION_API_KEY is missing');
    }

    const player = await this.fetchLegion<LegionPlayer>(
      `${apiBaseUrl}/players/byName/${encodeURIComponent(playerName)}`,
      apiKey,
    );

    if (!player || typeof player !== 'object') {
      throw new NotFoundException(
        `No Legion TD 2 profile found for ${playerName}`,
      );
    }

    const playerId = String(player.id ?? player._id ?? player.playerId ?? '');

    if (!playerId) {
      throw new NotFoundException(`Player id missing for ${playerName}`);
    }

    const stats = await this.fetchLegion<LegionStats>(
      `${apiBaseUrl}/players/stats/${encodeURIComponent(playerId)}`,
      apiKey,
    );

    return this.normalizeProfile(playerName, player, stats);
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

  private normalizeProfile(
    requestedName: string,
    player: LegionPlayer,
    stats: LegionStats,
  ): PlayerProfile {
    const wins = toNumber(stats.wins) ?? 0;
    const losses = toNumber(stats.losses) ?? 0;
    const gamesPlayed = toNumber(stats.gamesPlayed) ?? wins + losses;
    const displayName = String(
      player.playerName ?? player.name ?? requestedName,
    );

    return {
      playerName: displayName,
      displayName,
      externalPlayerId: String(player.id ?? player._id ?? displayName),
      avatarUrl: normalizeLegionAssetUrl(player.avatarUrl),
      rankedElo:
        toNumber(stats.overallElo) ??
        toNumber(stats.ladderPoints) ??
        toNumber(player.overallElo),
      wins,
      losses,
      gamesPlayed,
      winRate: calculateWinRate(wins, losses, gamesPlayed),
      currentStreak: toNumber(stats.currentStreak) ?? null,
      bestLegion:
        typeof stats.bestLegion === 'string'
          ? stats.bestLegion
          : typeof stats.favoriteMastermind === 'string'
            ? stats.favoriteMastermind
            : null,
      ladderRank: toNumber(stats.ladderRank),
      lastUpdatedAt: new Date().toISOString(),
      source: 'api',
      rawPayload: {
        player,
        stats,
      },
    };
  }

  private async createPocketBaseClient() {
    const pocketbaseUrl = this.configService.get<string>('POCKETBASE_URL');

    if (!pocketbaseUrl) {
      return null;
    }

    const pb = new PocketBase(pocketbaseUrl);
    const email = this.configService.get<string>('POCKETBASE_SUPERUSER_EMAIL');
    const password = this.configService.get<string>(
      'POCKETBASE_SUPERUSER_PASSWORD',
    );

    if (email && password) {
      await pb.collection('_superusers').authWithPassword(email, password);
    }

    return pb;
  }

  private async getCachedProfile(playerName: string) {
    const pb = await this.createPocketBaseClient();

    if (!pb) {
      return null;
    }

    const ttlMinutes = Number(
      this.configService.get<string>('PROFILE_CACHE_TTL_MINUTES') || '720',
    );

    try {
      const record = await pb
        .collection('players')
        .getFirstListItem<PocketBasePlayerRecord>(
          `player_name = "${escapeFilterValue(playerName)}"`,
        );

      if (!isCacheFresh(record.last_synced_at, ttlMinutes)) {
        return null;
      }

      return mapPocketBaseRecordToProfile(record);
    } catch {
      return null;
    }
  }

  private async saveProfileToCache(profile: PlayerProfile) {
    const pb = await this.createPocketBaseClient();

    if (!pb) {
      return;
    }

    const payload = mapProfileToPocketBaseRecord(profile);

    try {
      const existing = await pb
        .collection('players')
        .getFirstListItem<PocketBasePlayerRecord>(
          `player_name = "${escapeFilterValue(profile.playerName)}"`,
        );

      await pb.collection('players').update(existing.id, payload);
    } catch {
      await pb.collection('players').create(payload);
    }
  }
}
