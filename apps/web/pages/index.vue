<script setup lang="ts">
import { Search } from 'lucide-vue-next';

const playerName = ref('');
const { lastPlayerName, submitPlayerSearch } = usePlayerSearch();

playerName.value = lastPlayerName.value;

function onSubmit() {
  return submitPlayerSearch(playerName.value);
}
</script>

<template>
  <section class="mx-auto max-w-3xl">
    <UiCard class="surface border-border/80">
      <form class="space-y-4" @submit.prevent="onSubmit">
        <label class="block text-sm uppercase tracking-[0.24em] text-text-muted" for="player-name">
          Legion TD 2 player name
        </label>

        <div class="flex flex-col gap-3 sm:flex-row">
          <UiInput
            id="player-name"
            v-model="playerName"
            placeholder="Enter a player name"
            class="flex-1"
          />

          <UiButton size="lg" type="submit" class="sm:min-w-44">
            <Search class="mr-2 h-4 w-4" />
            View profile
          </UiButton>
        </div>

        <p class="text-sm text-text-muted">
          The last searched name stays saved locally on this device.
        </p>
      </form>
    </UiCard>
  </section>
</template>
