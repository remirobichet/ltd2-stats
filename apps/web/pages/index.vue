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
  <section class="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
    <div class="space-y-6">
      <UiBadge>Legion TD 2 Analytics</UiBadge>
      <div class="space-y-4">
        <h1 class="max-w-3xl text-5xl font-semibold tracking-tight md:text-6xl">
          Search a player and open a clean Legion TD 2 profile in one step.
        </h1>
        <p class="max-w-2xl text-lg text-text-muted">
          This MVP uses a dedicated Nest API app to fetch the Swagger-documented Legion TD 2
          endpoints and keeps the browser app focused on the profile experience.
        </p>
      </div>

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
    </div>

    <UiCard class="surface border-border/80">
      <div class="space-y-6">
        <div>
          <p class="text-sm uppercase tracking-[0.24em] text-text-muted">Monorepo MVP</p>
          <h2 class="mt-3 text-2xl font-semibold tracking-tight">Web + API split</h2>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="text-sm text-text-muted">Nuxt SPA</p>
            <p class="mt-2 text-lg font-medium">Client-rendered profile UI</p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="text-sm text-text-muted">Nest API</p>
            <p class="mt-2 text-lg font-medium">Proxy for Legion Swagger endpoints</p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="text-sm text-text-muted">PocketBase cache</p>
            <p class="mt-2 text-lg font-medium">Optional cached player snapshots</p>
          </div>
          <div class="rounded-2xl border border-white/10 bg-white/4 p-4">
            <p class="text-sm text-text-muted">Future ready</p>
            <p class="mt-2 text-lg font-medium">Easy to add match history and analysis</p>
          </div>
        </div>
      </div>
    </UiCard>
  </section>
</template>
