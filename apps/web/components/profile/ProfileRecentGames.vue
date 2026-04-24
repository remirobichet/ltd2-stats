<script setup>
import { ArrowUpRight, CalendarDays, Clock, Swords, Trophy, Waves } from 'lucide-vue-next';

import {
  formatCompactNumber,
  formatEloChange,
  formatGameDate,
  formatGameDuration,
  formatGameResult,
  formatGameToken,
  getGameTokenIconUrl,
  isWinningResult,
} from '~/lib/game';

const props = defineProps({
  games: {
    type: Array,
    default: () => [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: null,
    default: null,
  },
});

const displayedGames = computed(() => props.games ?? []);

function getGameLink(game) {
  return {
    path: `/games/${encodeURIComponent(game.id)}`,
    query: game.player?.playerId ? { player: game.player.playerId } : undefined,
  };
}

function getResultClass(result) {
  return isWinningResult(result)
    ? 'border-accent/40 bg-accent/15 text-accent'
    : 'border-danger/35 bg-danger/10 text-danger';
}

function getEloChangeClass(value) {
  if (value === null || value === undefined || value === 0) {
    return 'text-text-muted';
  }

  return value > 0 ? 'text-accent' : 'text-danger';
}

function getCardLabel(game) {
  return `Open game ${formatGameResult(game.player?.result)} ${formatGameDate(game.date)}`;
}

function hideBrokenImage(event) {
  event.currentTarget.hidden = true;
}
</script>

<template>
  <section class="space-y-4">
    <div class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="text-sm uppercase tracking-[0.24em] text-text-muted">Match History</p>
        <h2 class="mt-2 text-2xl font-semibold tracking-tight">Last 10 games</h2>
      </div>

      <UiBadge v-if="displayedGames.length" variant="secondary">
        {{ displayedGames.length }} recent matches
      </UiBadge>
    </div>

    <div v-if="loading" class="grid gap-4 lg:grid-cols-2">
      <UiCard v-for="index in 4" :key="index" class="surface border-border/80">
        <div class="flex items-center justify-between">
          <UiSkeleton class="h-6 w-20 rounded-full" />
          <UiSkeleton class="h-4 w-28" />
        </div>
        <UiSkeleton class="mt-6 h-7 w-44" />
        <div class="mt-5 grid grid-cols-2 gap-3">
          <UiSkeleton v-for="stat in 4" :key="stat" class="h-12 rounded-2xl" />
        </div>
      </UiCard>
    </div>

    <UiCard v-else-if="error" class="surface border-danger/30">
      <p class="text-sm uppercase tracking-[0.24em] text-danger">Match history unavailable</p>
      <p class="mt-3 text-text-muted">
        The profile loaded, but recent games could not be fetched from the API.
      </p>
    </UiCard>

    <UiCard v-else-if="!displayedGames.length" class="surface border-border/80">
      <p class="text-sm uppercase tracking-[0.24em] text-text-muted">No games found</p>
      <p class="mt-3 text-text-muted">
        Legion returned no recent matches for this player in the current API window.
      </p>
    </UiCard>

    <div v-else class="grid gap-4 lg:grid-cols-2">
      <NuxtLink
        v-for="game in displayedGames"
        :key="game.id"
        :to="getGameLink(game)"
        :aria-label="getCardLabel(game)"
        class="group block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <UiCard
          class="surface h-full border-border/80 transition duration-300 group-hover:-translate-y-1 group-hover:border-accent/40 group-active:translate-y-0"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="flex flex-wrap items-center gap-2">
              <UiBadge :class="getResultClass(game.player?.result)">
                {{ formatGameResult(game.player?.result) }}
              </UiBadge>
              <UiBadge variant="secondary">{{ game.queueType ?? 'Unknown queue' }}</UiBadge>
            </div>

            <ArrowUpRight class="h-5 w-5 text-text-muted transition group-hover:text-accent" />
          </div>

          <div class="mt-5 space-y-2">
            <h3 class="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <img
                v-if="getGameTokenIconUrl(game.player?.legion, 'legion')"
                :src="getGameTokenIconUrl(game.player?.legion, 'legion')"
                :alt="formatGameToken(game.player?.legion)"
                class="h-8 w-8 rounded-lg object-contain"
                loading="lazy"
                @error="hideBrokenImage"
              >
              <span>{{ formatGameToken(game.player?.legion) }} on wave {{ game.endingWave ?? 'N/A' }}</span>
            </h3>
            <div class="flex flex-wrap gap-3 text-sm text-text-muted">
              <span class="inline-flex items-center gap-1.5">
                <CalendarDays class="h-4 w-4" />
                {{ formatGameDate(game.date) }}
              </span>
              <span class="inline-flex items-center gap-1.5">
                <Clock class="h-4 w-4" />
                {{ formatGameDuration(game.gameLengthSeconds) }}
              </span>
            </div>
          </div>

          <div class="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
              <p class="text-text-muted">Spell</p>
              <p class="mt-1 flex min-w-0 max-w-full items-center gap-2 font-medium">
                <span
                  v-if="getGameTokenIconUrl(game.player?.chosenSpell)"
                  class="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md"
                >
                  <img
                    :src="getGameTokenIconUrl(game.player?.chosenSpell)"
                    :alt="formatGameToken(game.player?.chosenSpell)"
                    class="h-full w-full object-contain"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                </span>
                <span class="min-w-0 truncate">{{ formatGameToken(game.player?.chosenSpell) }}</span>
              </p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
              <p class="text-text-muted">Value</p>
              <p class="mt-1 font-medium">{{ formatCompactNumber(game.player?.value) }}</p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
              <p class="inline-flex items-center gap-1 text-text-muted">
                <Swords class="h-3.5 w-3.5" />
                Workers
              </p>
              <p class="mt-1 font-medium">{{ formatCompactNumber(game.player?.workers) }}</p>
            </div>
            <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
              <p class="inline-flex items-center gap-1 text-text-muted">
                <Trophy class="h-3.5 w-3.5" />
                Elo
              </p>
              <p class="mt-1 font-medium">
                {{ game.player?.overallElo ?? game.gameElo ?? 'N/A' }}
                <span :class="getEloChangeClass(game.player?.eloChange)">
                  {{ formatEloChange(game.player?.eloChange) }}
                </span>
              </p>
            </div>
          </div>

          <div class="mt-4 flex items-center gap-2 text-sm text-text-muted">
            <Waves class="h-4 w-4" />
            <span>Game Elo {{ game.gameElo ?? 'N/A' }}</span>
          </div>
        </UiCard>
      </NuxtLink>
    </div>
  </section>
</template>
