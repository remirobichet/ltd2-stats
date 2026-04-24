<script setup>
import { RefreshCw, Swords, Trophy } from 'lucide-vue-next';

defineProps({
  player: {
    type: Object,
    required: true,
  },
  loading: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['refresh']);
</script>

<template>
  <UiCard class="surface border-border/80">
    <div
      class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between"
    >
      <div class="flex items-start gap-4">
        <div
          class="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl bg-white/5 text-xl font-semibold"
        >
          <img
            v-if="player.avatarUrl"
            :src="player.avatarUrl"
            :alt="player.displayName"
            class="h-full w-full object-cover"
          />
          <span v-else>{{ player.displayName.slice(0, 2).toUpperCase() }}</span>
        </div>

        <div class="space-y-3">
          <div>
            <p class="text-text-muted text-sm tracking-[0.24em] uppercase">
              Player Profile
            </p>
            <h1 class="text-3xl font-semibold tracking-tight">
              {{ player.displayName }}
            </h1>
            <p class="text-text-muted text-sm">{{ player.playerName }}</p>
          </div>

          <div class="text-text-muted flex flex-wrap gap-3 text-sm">
            <UiBadge variant="secondary">
              <Trophy class="mr-2 h-3.5 w-3.5" />
              ELO {{ player.rankedElo ?? 'N/A' }}
            </UiBadge>

            <UiBadge variant="secondary">
              <Swords class="mr-2 h-3.5 w-3.5" />
              {{ player.gamesPlayed }} games
            </UiBadge>
          </div>
        </div>
      </div>

      <div class="flex flex-col items-start gap-3 lg:items-end">
        <UiButton
          :disabled="loading"
          class="cursor-pointer"
          @click="$emit('refresh')"
        >
          <RefreshCw
            class="mr-2 h-4 w-4"
            :class="{ 'animate-spin': loading }"
          />
          Refresh stats
        </UiButton>

        <p class="text-text-muted text-sm">
          Last synced {{ new Date(player.lastUpdatedAt).toLocaleString() }}
        </p>
      </div>
    </div>
  </UiCard>
</template>
