import type { GameSummary } from '~/types/game';

export function usePlayerRecentGames(playerName: MaybeRefOrGetter<string>) {
  const config = useRuntimeConfig();
  const resolvedName = computed(() => decodeURIComponent(toValue(playerName)).trim());

  const state = useAsyncData<GameSummary[]>(
    () => `player-recent-games:${resolvedName.value}`,
    () => {
      if (!resolvedName.value) {
        return Promise.resolve([]);
      }

      return $fetch<GameSummary[]>(
        `${config.public.apiBaseUrl}/players/${encodeURIComponent(resolvedName.value)}/games`,
      );
    },
    {
      watch: [resolvedName],
      immediate: true,
      default: () => [],
    },
  );

  async function refreshRecentGames() {
    if (!resolvedName.value) {
      return;
    }

    const freshGames = await $fetch<GameSummary[]>(
      `${config.public.apiBaseUrl}/players/${encodeURIComponent(resolvedName.value)}/games/refresh`,
      {
        method: 'POST',
      },
    );

    state.data.value = freshGames;
  }

  return {
    ...state,
    refreshRecentGames,
  };
}
