<script setup>
import { Crown, Shield, Swords, TrendingUp, Users } from 'lucide-vue-next';

import {
  formatCompactNumber,
  formatEloChange,
  formatGameToken,
  getGameTokenIconUrl,
  isWinningResult,
} from '~/lib/game';

const props = defineProps({
  player: {
    type: Object,
    required: true,
  },
  highlighted: {
    type: Boolean,
    default: false,
  },
});

const resultClass = computed(() =>
  isWinningResult(props.player.result)
    ? 'border-accent/40 bg-accent/15 text-accent'
    : 'border-danger/35 bg-danger/10 text-danger',
);

const eloChangeClass = computed(() => {
  if (props.player.eloChange === null || props.player.eloChange === 0) {
    return 'text-text-muted';
  }

  return props.player.eloChange > 0 ? 'text-accent' : 'text-danger';
});

const latestWorkers = computed(
  () => props.player.workersPerWave.at(-1) ?? props.player.workers,
);
const latestValue = computed(
  () => props.player.valuePerWave.at(-1) ?? props.player.value,
);

function getVisibleItems(items, limit = 5) {
  return items.slice(0, limit).map((item) => formatGameToken(item));
}

function getRemainingCount(items, limit = 5) {
  return Math.max(0, items.length - limit);
}

function hideBrokenImage(event) {
  event.currentTarget.hidden = true;
}
</script>

<template>
  <UiCard
    :class="
      highlighted
        ? 'surface border-accent/50 shadow-[0_24px_80px_rgba(101,214,166,0.16)]'
        : 'surface border-border/80'
    "
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <p class="text-sm uppercase tracking-[0.24em] text-text-muted">
          Slot {{ player.playerSlot ?? 'N/A' }} · {{ player.side }} side
        </p>
        <h3 class="mt-2 text-2xl font-semibold tracking-tight">{{ player.playerName }}</h3>
      </div>

      <UiBadge :class="resultClass">{{ formatGameToken(player.result) }}</UiBadge>
    </div>

    <div class="mt-5 flex flex-wrap gap-2">
      <UiBadge variant="secondary">
        <span
          v-if="getGameTokenIconUrl(player.legion, 'legion')"
          class="mr-2 flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded"
        >
          <img
            :src="getGameTokenIconUrl(player.legion, 'legion')"
            :alt="formatGameToken(player.legion)"
            class="h-full w-full object-contain"
            loading="lazy"
            @error="hideBrokenImage"
          >
        </span>
        <Shield v-else class="mr-2 h-3.5 w-3.5" />
        {{ formatGameToken(player.legion) }}
      </UiBadge>
      <UiBadge variant="secondary">
        <span
          v-if="getGameTokenIconUrl(player.chosenSpell)"
          class="mr-2 flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded"
        >
          <img
            :src="getGameTokenIconUrl(player.chosenSpell)"
            :alt="formatGameToken(player.chosenSpell)"
            class="h-full w-full object-contain"
            loading="lazy"
            @error="hideBrokenImage"
          >
        </span>
        <Crown v-else class="mr-2 h-3.5 w-3.5" />
        {{ formatGameToken(player.chosenSpell) }}
      </UiBadge>
      <UiBadge v-if="player.partySize" variant="secondary">
        <Users class="mr-2 h-3.5 w-3.5" />
        Party {{ player.partySize }}
      </UiBadge>
    </div>

    <div class="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
      <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
        <p class="text-text-muted">Value</p>
        <p class="mt-1 text-lg font-semibold tracking-tight">{{ formatCompactNumber(latestValue) }}</p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
        <p class="inline-flex items-center gap-1 text-text-muted">
          <Swords class="h-3.5 w-3.5" />
          Workers
        </p>
        <p class="mt-1 text-lg font-semibold tracking-tight">{{ formatCompactNumber(latestWorkers) }}</p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
        <p class="inline-flex items-center gap-1 text-text-muted">
          <TrendingUp class="h-3.5 w-3.5" />
          Elo
        </p>
        <p class="mt-1 text-lg font-semibold tracking-tight">
          {{ player.overallElo ?? player.classicElo ?? 'N/A' }}
          <span :class="eloChangeClass">{{ formatEloChange(player.eloChange) }}</span>
        </p>
      </div>
      <div class="rounded-2xl border border-white/10 bg-white/4 p-3">
        <p class="text-text-muted">Leaks</p>
        <p class="mt-1 text-lg font-semibold tracking-tight">
          {{ formatCompactNumber(player.leakValue) }}
        </p>
      </div>
    </div>

    <div class="mt-5 grid gap-4 text-sm lg:grid-cols-2">
      <div class="space-y-2">
        <p class="text-text-muted">Opening</p>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="fighter in getVisibleItems(player.firstWaveFighters.length ? player.firstWaveFighters : player.fighters)"
            :key="fighter"
            class="rounded-full border border-white/10 bg-white/4 px-2.5 py-1"
          >
            {{ fighter }}
          </span>
        </div>
      </div>

      <div class="space-y-2">
        <p class="text-text-muted">Roll</p>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="roll in getVisibleItems(player.rolls)"
            :key="roll"
            class="rounded-full border border-white/10 bg-white/4 px-2.5 py-1"
          >
            {{ roll }}
          </span>
          <span
            v-if="getRemainingCount(player.rolls)"
            class="rounded-full border border-white/10 bg-white/4 px-2.5 py-1 text-text-muted"
          >
            +{{ getRemainingCount(player.rolls) }} more
          </span>
        </div>
      </div>
    </div>
  </UiCard>
</template>
