<script setup>
import { ArrowDown, ArrowUp, Minus, Swords, TrendingUp, Trophy } from 'lucide-vue-next';

const props = defineProps({
  player: {
    type: Object,
    required: true,
  },
});

const currentStreakValue = computed(() => props.player.currentStreak ?? 0);
const currentStreakDisplay = computed(() => Math.abs(currentStreakValue.value));
const currentStreakIcon = computed(() => {
  if (currentStreakValue.value > 0) {
    return ArrowUp;
  }

  if (currentStreakValue.value < 0) {
    return ArrowDown;
  }

  return Minus;
});
const currentStreakIconClass = computed(() => {
  if (currentStreakValue.value > 0) {
    return 'text-emerald-400';
  }

  if (currentStreakValue.value < 0) {
    return 'text-red-400';
  }

  return 'text-text-muted';
});
const currentStreakHint = computed(() => {
  if (currentStreakValue.value > 0) {
    return 'Current win streak';
  }

  if (currentStreakValue.value < 0) {
    return 'Current loss streak';
  }

  return 'No active streak';
});

const stats = computed(() => [
  {
    label: 'Ranked Elo',
    value: props.player.rankedElo ?? 'N/A',
    hint: props.player.ladderRank
      ? `Rank #${props.player.ladderRank}`
      : 'Current ladder strength',
    icon: Trophy,
  },
  {
    label: 'Win Rate',
    value: `${props.player.winRate}%`,
    hint: `${props.player.wins} wins / ${props.player.losses} losses (${props.player.gamesPlayed} total)`,
    icon: TrendingUp,
  },
  {
    label: 'LP Games This Week',
    value: props.player.lpGamesThisWeek ?? 'N/A',
    hint: 'Weekly ladder-point activity',
    icon: Swords,
  },
  {
    label: 'Current Streak',
    value: currentStreakDisplay.value,
    hint: currentStreakHint.value,
    icon: currentStreakIcon.value,
    iconClass: currentStreakIconClass.value,
    showValueIcon: true,
  },
]);
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
    <UiCard
      v-for="stat in stats"
      :key="stat.label"
      class="surface border-border/80 transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div class="mb-4 flex items-center justify-between">
        <p class="text-text-muted text-sm tracking-[0.24em] uppercase">
          {{ stat.label }}
        </p>
        <component :is="stat.icon" :class="['h-4 w-4', stat.iconClass ?? 'text-accent']" />
      </div>

      <p class="flex items-center gap-2 text-3xl font-semibold tracking-tight">
        <component
          :is="stat.icon"
          v-if="stat.showValueIcon && stat.value > 0"
          :class="['h-7 w-7', stat.iconClass]"
        />
        <span>{{ stat.value }}</span>
      </p>
      <p class="text-text-muted mt-2 text-sm">{{ stat.hint }}</p>
    </UiCard>

    <UiCard
      class="surface border-border/80 transition-transform duration-200 hover:-translate-y-0.5"
    >
      <div class="mb-4 flex items-center justify-between">
        <p class="text-text-muted text-sm tracking-[0.24em] uppercase">
          Overall Elo
        </p>
        <Trophy class="text-accent h-4 w-4" />
      </div>

      <div class="flex items-center gap-20">
        <p class="text-text-muted flex flex-col gap-2 text-sm">
          <span class="text-text text-2xl font-semibold tracking-tight">{{
            props.player.overallPeakEloThisSeason ?? 'N/A'
          }}</span>
          Season Peak
        </p>
        <p class="text-text-muted flex flex-col gap-2 text-sm">
          <span class="text-text text-2xl font-semibold tracking-tight">{{
            props.player.overallPeakElo ?? 'N/A'
          }}</span>
          Overall Peak
        </p>
      </div>
    </UiCard>
  </div>
</template>
