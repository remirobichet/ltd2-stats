<script setup>
import { Flame, Shield, Swords, Target, TrendingUp, Trophy } from 'lucide-vue-next';

const props = defineProps({
  player: {
    type: Object,
    required: true,
  },
});

const stats = computed(() => [
  {
    label: 'Ranked Elo',
    value: props.player.rankedElo ?? 'N/A',
    hint: props.player.ladderRank ? `Rank #${props.player.ladderRank}` : 'Current ladder strength',
    icon: Trophy,
  },
  {
    label: 'Win Rate',
    value: `${props.player.winRate}%`,
    hint: `${props.player.wins} wins / ${props.player.losses} losses`,
    icon: TrendingUp,
  },
  {
    label: 'Games Played',
    value: props.player.gamesPlayed,
    hint: 'Tracked ranked summary',
    icon: Swords,
  },
  {
    label: 'Current Streak',
    value: props.player.currentStreak ?? 'N/A',
    hint: 'Recent performance streak',
    icon: Flame,
  },
  {
    label: 'Best Legion',
    value: props.player.bestLegion ?? 'Unknown',
    hint: 'Highest-performing style',
    icon: Shield,
  },
  {
    label: 'Profile Source',
    value: props.player.source,
    hint: 'Live API or cached PocketBase record',
    icon: Target,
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
        <p class="text-sm uppercase tracking-[0.24em] text-text-muted">{{ stat.label }}</p>
        <component :is="stat.icon" class="h-4 w-4 text-accent" />
      </div>

      <p class="text-3xl font-semibold tracking-tight">{{ stat.value }}</p>
      <p class="mt-2 text-sm text-text-muted">{{ stat.hint }}</p>
    </UiCard>
  </div>
</template>
