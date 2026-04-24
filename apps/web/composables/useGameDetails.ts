import type { GameDetails } from '~/types/game';

export function useGameDetails(gameId: MaybeRefOrGetter<string>) {
  const config = useRuntimeConfig();
  const resolvedGameId = computed(() => decodeURIComponent(toValue(gameId)).trim());

  return useAsyncData<GameDetails | null>(
    () => `game-details:${resolvedGameId.value}`,
    () => {
      if (!resolvedGameId.value) {
        return Promise.resolve(null);
      }

      return $fetch<GameDetails>(
        `${config.public.apiBaseUrl}/games/${encodeURIComponent(resolvedGameId.value)}`,
      );
    },
    {
      watch: [resolvedGameId],
      immediate: true,
      default: () => null,
    },
  );
}
