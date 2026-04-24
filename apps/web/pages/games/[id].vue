<script setup>
import { ArrowLeft } from 'lucide-vue-next';

import GameHistoryBoard from '~/components/games/GameHistoryBoard.vue';
import { formatGameResult, isWinningResult } from '~/lib/game';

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

function getResultClass(result) {
  return isWinningResult(result)
    ? 'border-accent/40 bg-accent/15 text-accent'
    : 'border-danger/35 bg-danger/10 text-danger';
}
</script>

<template>
  <section class="space-y-6">
    <div
      class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div class="min-w-0">
        <p class="text-text-muted text-sm tracking-[0.24em] uppercase">
          Game Details
        </p>
        <h1 class="text-2xl font-semibold tracking-tight">
          Full match breakdown
        </h1>
        <div v-if="game" class="mt-3 flex flex-wrap gap-2">
          <UiBadge variant="secondary">{{
            game.queueType ?? 'Unknown queue'
          }}</UiBadge>
          <UiBadge v-if="game.version" variant="secondary">{{
            game.version
          }}</UiBadge>
          <UiBadge
            v-if="selectedPlayer"
            :class="getResultClass(selectedPlayer.result)"
          >
            {{ formatGameResult(selectedPlayer.result) }} for
            {{ selectedPlayer.playerName }}
          </UiBadge>
        </div>
      </div>

      <NuxtLink
        :to="backLink"
        class="text-text-muted hover:text-text inline-flex items-center text-sm transition"
      >
        <ArrowLeft class="mr-2 h-4 w-4" />
        {{ selectedPlayer ? 'Back to profile' : 'Back to search' }}
      </NuxtLink>
    </div>

    <div v-if="isLoading" class="space-y-6">
      <UiSkeleton class="h-[34rem] rounded-[2rem]" />
    </div>

    <UiCard v-else-if="error" class="surface border-danger/30">
      <p class="text-danger text-sm tracking-[0.24em] uppercase">
        Game lookup failed
      </p>
      <h2 class="mt-3 text-2xl font-semibold tracking-tight">
        Unable to load this game.
      </h2>
      <p class="text-text-muted mt-3 max-w-2xl">
        The match may be outside the Legion API window, or the API request
        failed.
      </p>
    </UiCard>

    <template v-else-if="game">
      <GameHistoryBoard
        :game="game"
        :highlighted-player-id="highlightedPlayerId"
      />
    </template>
  </section>
</template>
