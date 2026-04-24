<script setup>
import { ArrowLeft, CalendarDays, Clock, Crown, Shield, Trophy, Users, Waves } from 'lucide-vue-next';

import GamePlayerCard from '~/components/games/GamePlayerCard.vue';
import {
  formatGameDate,
  formatGameDuration,
  formatGameResult,
  formatGameToken,
  formatHpPercent,
  isWinningResult,
} from '~/lib/game';

const route = useRoute();
const gameId = computed(() => String(route.params.id ?? ''));
const highlightedPlayerId = computed(() => String(route.query.player ?? ''));

const { data: game, status, error } = useGameDetails(gameId);

const isLoading = computed(() => status.value === 'pending');
const selectedPlayer = computed(() => {
  if (!game.value || !highlightedPlayerId.value) {
    return null;
  }

  return (
    game.value.players.find(
      (player) => player.playerId === highlightedPlayerId.value,
    ) ?? null
  );
});
const backLink = computed(() =>
  selectedPlayer.value
    ? `/profile/${encodeURIComponent(selectedPlayer.value.playerName)}`
    : '/',
);
const leftPlayers = computed(() => getPlayersBySide('left'));
const rightPlayers = computed(() => getPlayersBySide('right'));
const unknownPlayers = computed(() => getPlayersBySide('unknown'));

function getPlayersBySide(side) {
  return game.value?.players.filter((player) => player.side === side) ?? [];
}

function isHighlighted(player) {
  return Boolean(highlightedPlayerId.value && player.playerId === highlightedPlayerId.value);
}

function didSideWin(side) {
  return game.value?.players.some(
    (player) => player.side === side && isWinningResult(player.result),
  );
}

function getResultClass(result) {
  return isWinningResult(result)
    ? 'border-accent/40 bg-accent/15 text-accent'
    : 'border-danger/35 bg-danger/10 text-danger';
}

function getSideResultClass(side) {
  return didSideWin(side)
    ? 'border-accent/40 bg-accent/15 text-accent'
    : 'border-danger/35 bg-danger/10 text-danger';
}
</script>

<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p class="text-sm uppercase tracking-[0.24em] text-text-muted">Game Details</p>
        <h1 class="text-2xl font-semibold tracking-tight">Full match breakdown</h1>
      </div>

      <NuxtLink
        :to="backLink"
        class="inline-flex items-center text-sm text-text-muted transition hover:text-text"
      >
        <ArrowLeft class="mr-2 h-4 w-4" />
        {{ selectedPlayer ? 'Back to profile' : 'Back to search' }}
      </NuxtLink>
    </div>

    <div v-if="isLoading" class="space-y-6">
      <UiCard class="surface border-border/80">
        <UiSkeleton class="h-4 w-32" />
        <UiSkeleton class="mt-4 h-10 w-72" />
        <div class="mt-6 grid gap-3 md:grid-cols-4">
          <UiSkeleton v-for="index in 4" :key="index" class="h-20 rounded-2xl" />
        </div>
      </UiCard>
      <div class="grid gap-4 xl:grid-cols-2">
        <UiCard v-for="index in 4" :key="index" class="surface border-border/80">
          <UiSkeleton class="h-8 w-44" />
          <UiSkeleton class="mt-6 h-24 rounded-2xl" />
        </UiCard>
      </div>
    </div>

    <UiCard v-else-if="error" class="surface border-danger/30">
      <p class="text-sm uppercase tracking-[0.24em] text-danger">Game lookup failed</p>
      <h2 class="mt-3 text-2xl font-semibold tracking-tight">
        Unable to load this game.
      </h2>
      <p class="mt-3 max-w-2xl text-text-muted">
        The match may be outside the Legion API window, or the API request failed.
      </p>
    </UiCard>

    <template v-else-if="game">
      <UiCard class="surface border-border/80">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div class="flex flex-wrap gap-2">
              <UiBadge variant="secondary">{{ game.queueType ?? 'Unknown queue' }}</UiBadge>
              <UiBadge v-if="game.version" variant="secondary">{{ game.version }}</UiBadge>
              <UiBadge v-if="selectedPlayer" :class="getResultClass(selectedPlayer.result)">
                {{ formatGameResult(selectedPlayer.result) }} for {{ selectedPlayer.playerName }}
              </UiBadge>
            </div>

            <h2 class="mt-4 text-3xl font-semibold tracking-tight">
              Wave {{ game.endingWave ?? 'N/A' }} · {{ formatGameDuration(game.gameLengthSeconds) }}
            </h2>
            <p class="mt-2 break-all text-sm text-text-muted">{{ game.id }}</p>
          </div>

          <div class="text-sm text-text-muted">
            <CalendarDays class="mr-2 inline h-4 w-4" />
            {{ formatGameDate(game.date) }}
          </div>
        </div>

        <div class="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="inline-flex items-center gap-2 text-sm text-text-muted">
              <Trophy class="h-4 w-4" />
              Game Elo
            </p>
            <p class="mt-2 text-2xl font-semibold tracking-tight">{{ game.gameElo ?? 'N/A' }}</p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="inline-flex items-center gap-2 text-sm text-text-muted">
              <Users class="h-4 w-4" />
              Players
            </p>
            <p class="mt-2 text-2xl font-semibold tracking-tight">
              {{ game.humanCount ?? game.playerCount ?? 'N/A' }}
            </p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="inline-flex items-center gap-2 text-sm text-text-muted">
              <Shield class="h-4 w-4" />
              Left king
            </p>
            <p class="mt-2 text-2xl font-semibold tracking-tight">
              {{ formatHpPercent(game.leftKingFinalHp) }}
            </p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="inline-flex items-center gap-2 text-sm text-text-muted">
              <Shield class="h-4 w-4" />
              Right king
            </p>
            <p class="mt-2 text-2xl font-semibold tracking-tight">
              {{ formatHpPercent(game.rightKingFinalHp) }}
            </p>
          </div>
        </div>
      </UiCard>

      <GamePlayerCard v-if="selectedPlayer" :player="selectedPlayer" highlighted />

      <UiCard v-if="game.spellChoices.length || game.kingSpell" class="surface border-border/80">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p class="text-sm uppercase tracking-[0.24em] text-text-muted">Legion Spells</p>
            <h2 class="mt-2 text-2xl font-semibold tracking-tight">
              {{ formatGameToken(game.kingSpell) }} king spell
            </h2>
          </div>

          <div class="flex flex-wrap gap-2">
            <UiBadge v-for="spell in game.spellChoices" :key="spell" variant="secondary">
              <Crown class="mr-2 h-3.5 w-3.5" />
              {{ formatGameToken(spell) }}
            </UiBadge>
          </div>
        </div>
      </UiCard>

      <div class="grid gap-6 xl:grid-cols-2">
        <section class="space-y-4">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-xl font-semibold tracking-tight">Left side</h2>
            <UiBadge :class="getSideResultClass('left')">
              {{ didSideWin('left') ? 'Won' : 'Lost' }}
            </UiBadge>
          </div>
          <GamePlayerCard
            v-for="player in leftPlayers"
            :key="player.playerId"
            :player="player"
            :highlighted="isHighlighted(player)"
          />
        </section>

        <section class="space-y-4">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-xl font-semibold tracking-tight">Right side</h2>
            <UiBadge :class="getSideResultClass('right')">
              {{ didSideWin('right') ? 'Won' : 'Lost' }}
            </UiBadge>
          </div>
          <GamePlayerCard
            v-for="player in rightPlayers"
            :key="player.playerId"
            :player="player"
            :highlighted="isHighlighted(player)"
          />
        </section>
      </div>

      <section v-if="unknownPlayers.length" class="space-y-4">
        <h2 class="text-xl font-semibold tracking-tight">Unassigned slots</h2>
        <div class="grid gap-4 xl:grid-cols-2">
          <GamePlayerCard
            v-for="player in unknownPlayers"
            :key="player.playerId"
            :player="player"
            :highlighted="isHighlighted(player)"
          />
        </div>
      </section>

      <div class="flex items-center gap-2 text-sm text-text-muted">
        <Clock class="h-4 w-4" />
        <span>Detailed wave arrays are normalized in the API response for future charts.</span>
        <Waves class="h-4 w-4" />
      </div>
    </template>
  </section>
</template>
