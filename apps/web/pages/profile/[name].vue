<script setup lang="ts">
const route = useRoute();
const playerName = computed(() => String(route.params.name ?? ''));

const { data: player, status, error, refreshProfile } = usePlayerProfile(playerName);
const {
  data: recentGames,
  status: recentGamesStatus,
  error: recentGamesError,
  refreshRecentGames,
} = usePlayerRecentGames(playerName);

const isLoading = computed(() => status.value === 'pending');
const areRecentGamesLoading = computed(() => recentGamesStatus.value === 'pending');

async function refreshProfileData() {
  await Promise.all([refreshProfile(), refreshRecentGames()]);
}
</script>

<template>
  <section class="space-y-6">
    <div class="flex items-center justify-between gap-4">
      <div>
        <p class="text-sm uppercase tracking-[0.24em] text-text-muted">Profile</p>
        <h1 class="text-2xl font-semibold tracking-tight">Player overview</h1>
      </div>

      <NuxtLink to="/" class="text-sm text-text-muted transition hover:text-text">Back to search</NuxtLink>
    </div>

    <template v-if="isLoading">
      <ProfileSkeleton />
      <ProfileRecentGames :loading="true" />
    </template>

    <UiCard v-else-if="error" class="surface border-danger/30">
      <p class="text-sm uppercase tracking-[0.24em] text-danger">Lookup failed</p>
      <h2 class="mt-3 text-2xl font-semibold tracking-tight">
        {{ error.statusMessage || 'Unable to load this player profile.' }}
      </h2>
      <p class="mt-3 max-w-2xl text-text-muted">
        Check the player name, your root `.env`, and the Nest API app if you expect live profile
        lookups to work.
      </p>
    </UiCard>

    <template v-else-if="player">
      <ProfileHeader :player="player" :loading="isLoading" @refresh="refreshProfileData" />
      <ProfileStatsGrid :player="player" />
      <ProfileRecentGames
        :games="recentGames"
        :loading="areRecentGamesLoading"
        :error="recentGamesError"
      />
    </template>
  </section>
</template>
