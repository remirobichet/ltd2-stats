import { useStorage } from '@vueuse/core';

export function usePlayerSearch() {
  const lastPlayerName = useStorage('ltd2:last-player-name', '');

  function submitPlayerSearch(name: string) {
    const trimmedName = name.trim();

    if (!trimmedName) {
      return null;
    }

    lastPlayerName.value = trimmedName;

    return navigateTo(`/profile/${encodeURIComponent(trimmedName)}`);
  }

  return {
    lastPlayerName,
    submitPlayerSearch,
  };
}
