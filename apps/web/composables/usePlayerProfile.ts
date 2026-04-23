import type { PlayerProfile } from '~/types/player';

export function usePlayerProfile(playerName: MaybeRefOrGetter<string>) {
  const config = useRuntimeConfig();
  const resolvedName = computed(() => decodeURIComponent(toValue(playerName)).trim());

  const state = useAsyncData<PlayerProfile>(
    () => `player-profile:${resolvedName.value}`,
    () =>
      $fetch(`${config.public.apiBaseUrl}/players/${encodeURIComponent(resolvedName.value)}`),
    {
      watch: [resolvedName],
      immediate: true,
    },
  );

  async function refreshProfile() {
    if (!resolvedName.value) {
      return;
    }

    const freshProfile = await $fetch<PlayerProfile>(
      `${config.public.apiBaseUrl}/players/${encodeURIComponent(resolvedName.value)}/refresh`,
      {
        method: 'POST',
      },
    );

    state.data.value = freshProfile;
    await state.refresh();
  }

  return {
    ...state,
    refreshProfile,
  };
}
