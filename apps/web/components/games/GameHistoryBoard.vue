<script setup>
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Shield,
  Waves,
} from 'lucide-vue-next';

import {
  GAME_BOARD_COLUMNS,
  GAME_BOARD_ROWS,
  formatCompactNumber,
  formatEloChange,
  formatGameToken,
  formatHpPercent,
  getGameTokenIconUrl,
  isWinningResult,
  parseGameBoardUnit,
} from '~/lib/game';
import {
  calculateReceivedMythium,
  formatLeakPercent,
} from '~/lib/game-history';

const props = defineProps({
  game: {
    type: Object,
    required: true,
  },
  highlightedPlayerId: {
    type: String,
    default: '',
  },
});

const boardCells = Array.from(
  { length: GAME_BOARD_COLUMNS * GAME_BOARD_ROWS },
  (_, index) => index,
);
const playerNameClasses = [
  'text-[#ff5353]',
  'text-[#3f8cff]',
  'text-[#fff100]',
  'text-[#22f0c5]',
];
const statIconUrls = {
  value: 'https://cdn.legiontd2.com/Icons/Value32.png',
  workers: 'https://cdn.legiontd2.com/Icons/Worker.png',
  income: 'https://cdn.legiontd2.com/Icons/Income.png',
  netWorth: 'https://cdn.legiontd2.com/Icons/Gold.png',
};
const selectedWave = ref(1);

const maxDataWave = computed(() =>
  Math.max(
    0,
    props.game.leftKingHpPerWave?.length ?? 0,
    props.game.rightKingHpPerWave?.length ?? 0,
    ...props.game.players.flatMap((player) => [
      player.netWorthPerWave?.length ?? 0,
      player.valuePerWave?.length ?? 0,
      player.workersPerWave?.length ?? 0,
      player.incomePerWave?.length ?? 0,
      player.mercenariesReceivedPerWave?.length ?? 0,
      player.opponentKingUpgradesPerWave?.length ?? 0,
      player.leaksPerWave?.length ?? 0,
      player.buildPerWave?.length ?? 0,
    ]),
  ),
);

const maxWave = computed(() =>
  Math.max(1, props.game.endingWave ?? 0, maxDataWave.value),
);

const selectedWaveIndex = computed(() => Math.max(0, selectedWave.value - 1));

const visiblePlayers = computed(() =>
  [...props.game.players].sort(
    (firstPlayer, secondPlayer) =>
      (firstPlayer.playerSlot ?? 99) - (secondPlayer.playerSlot ?? 99),
  ),
);

const playerPanels = computed(() =>
  visiblePlayers.value.map((player, playerIndex) => {
    const buildUnits = getPositionedUnits(
      getWaveArray(player.buildPerWave)
        .map((item, index) => parseGameBoardUnit(item, index))
        .filter(Boolean),
    );
    const mercenariesReceived = getWaveArray(player.mercenariesReceivedPerWave);
    const opponentKingUpgrades = getWaveArray(
      player.opponentKingUpgradesPerWave,
    );
    const leaks = getWaveArray(player.leaksPerWave);

    return {
      player,
      playerIndex,
      buildUnits,
      mercenariesReceived,
      opponentKingUpgrades,
      leaks,
      nameClass: playerNameClasses[playerIndex % playerNameClasses.length],
      stats: {
        value: getWaveNumber(player.valuePerWave, player.value),
        workers: getWaveNumber(player.workersPerWave, player.workers),
        income: getWaveNumber(player.incomePerWave, null),
        netWorth: getWaveNumber(player.netWorthPerWave, null),
      },
    };
  }),
);

const kingBars = computed(() => [
  {
    side: 'left',
    label: 'Left king',
    value: getWaveKingHp(
      props.game.leftKingHpPerWave,
      props.game.leftKingFinalHp,
    ),
  },
  {
    side: 'right',
    label: 'Right king',
    value: getWaveKingHp(
      props.game.rightKingHpPerWave,
      props.game.rightKingFinalHp,
    ),
  },
]);

watch(
  [() => props.game.id, () => props.highlightedPlayerId],
  () => {
    selectedWave.value = getInitialWave();
  },
  { immediate: true },
);

watch(maxWave, () => {
  selectedWave.value = clamp(selectedWave.value, 1, maxWave.value);
});

onMounted(() => {
  window.addEventListener('keydown', handleWaveKeyboardNavigation);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleWaveKeyboardNavigation);
});

function getInitialWave() {
  if (Number.isFinite(props.game.endingWave) && props.game.endingWave > 0) {
    return clamp(Math.round(props.game.endingWave), 1, maxWave.value);
  }

  return maxDataWave.value || 1;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function goToPreviousWave() {
  selectedWave.value = clamp(selectedWave.value - 1, 1, maxWave.value);
}

function goToNextWave() {
  selectedWave.value = clamp(selectedWave.value + 1, 1, maxWave.value);
}

function handleWaveKeyboardNavigation(event) {
  if (event.defaultPrevented || isTypingTarget(event.target)) {
    return;
  }

  if (event.key === 'ArrowUp' || event.key === 'ArrowRight') {
    event.preventDefault();
    goToNextWave();
    return;
  }

  if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') {
    event.preventDefault();
    goToPreviousWave();
  }
}

function isTypingTarget(target) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  );
}

function getWaveArray(values) {
  if (!Array.isArray(values)) {
    return [];
  }

  return values[selectedWaveIndex.value] ?? [];
}

function getWaveNumber(values, fallback) {
  if (Array.isArray(values)) {
    const value = values[selectedWaveIndex.value];

    if (Number.isFinite(value)) {
      return value;
    }
  }

  return fallback;
}

function getWaveKingHp(values, fallback) {
  if (Array.isArray(values)) {
    const value = values[selectedWaveIndex.value];

    if (Number.isFinite(value)) {
      return value;
    }
  }

  return fallback;
}

function getPositionedUnits(units) {
  return units.map((unit, index) => ({
    ...unit,
    fallbackIndex: index,
  }));
}

function getUnitStyle(unit) {
  const cellWidth = 100 / GAME_BOARD_COLUMNS;
  const cellHeight = 100 / GAME_BOARD_ROWS;

  if (unit.x !== null && unit.y !== null) {
    return {
      left: `${clamp(unit.x - 0.5, 0, GAME_BOARD_COLUMNS - 1) * cellWidth}%`,
      top: `${clamp(GAME_BOARD_ROWS - unit.y - 0.5, 0, GAME_BOARD_ROWS - 1) * cellHeight}%`,
      width: `${cellWidth}%`,
      height: `${cellHeight}%`,
    };
  }

  return {
    left: `${(unit.fallbackIndex % GAME_BOARD_COLUMNS) * cellWidth}%`,
    top: `${Math.floor(unit.fallbackIndex / GAME_BOARD_COLUMNS) * cellHeight}%`,
    width: `${cellWidth}%`,
    height: `${cellHeight}%`,
  };
}

function getKingPercent(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 0;
  }

  const percentValue = value > 1 ? value : value * 100;

  return clamp(Math.round(percentValue), 0, 100);
}

function getKingBarStyle(value) {
  const percent = getKingPercent(value);

  return {
    width: `${percent}%`,
  };
}

function getTokenInitials(token) {
  return formatGameToken(token)
    .split(' ')
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('');
}

function formatStatNumber(value) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A';
  }

  if (Number.isInteger(value)) {
    return formatCompactNumber(value);
  }

  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits: 1,
  }).format(value);
}

function getPlayerFrameClass(panel) {
  if (panel.player.playerId === props.highlightedPlayerId) {
    return 'border-cyan-200/70 bg-cyan-200/10 shadow-[0_0_32px_rgba(103,232,249,0.16)]';
  }

  return 'border-white/10 bg-black/20';
}

function getResultClass(result) {
  return isWinningResult(result) ? 'text-emerald-300' : 'text-rose-300';
}

function getPlayerElo(player) {
  return player.overallElo ?? player.classicElo ?? 'N/A';
}

function shouldShowSpell(player) {
  return selectedWave.value > 10 && Boolean(player.chosenSpell);
}

function getReceivedMythiumLabel(mercenaries, kingUpgrades) {
  const mythium = calculateReceivedMythium(mercenaries, kingUpgrades);

  return mythium ? String(mythium) : '0';
}

function getLeakLabel(leaks) {
  if (!leaks.length) {
    return '0%';
  }

  return formatLeakPercent(leaks, selectedWave.value);
}

function hideBrokenImage(event) {
  event.currentTarget.hidden = true;
}
</script>

<template>
  <section
    class="overflow-hidden rounded-[2rem] border border-cyan-100/20 bg-[#070910] shadow-[0_28px_90px_rgba(0,0,0,0.52)] focus-visible:ring-2 focus-visible:ring-cyan-200/70 focus-visible:outline-none"
    tabindex="0"
    aria-label="Game history board"
    @keydown.up.prevent="goToNextWave"
    @keydown.left.prevent="goToPreviousWave"
    @keydown.down.prevent="goToPreviousWave"
    @keydown.right.prevent="goToNextWave"
  >
    <div
      class="relative overflow-hidden border-b border-cyan-100/15 bg-[linear-gradient(135deg,rgba(75,79,123,0.86),rgba(27,31,49,0.98)_42%,rgba(8,11,19,0.98))] px-4 py-4 sm:px-6"
    >
      <div
        class="pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(135deg,rgba(255,255,255,0.18)_0,rgba(255,255,255,0.18)_1px,transparent_1px,transparent_5px)] opacity-30"
      />
      <div
        class="relative grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
      >
        <div class="rounded-xl border border-white/10 bg-black/25 p-3">
          <div
            class="mb-2 flex items-center justify-between gap-3 text-xs font-semibold text-slate-200"
          >
            <span class="inline-flex items-center gap-2">
              <Shield class="h-4 w-4 text-cyan-200" />
              {{ kingBars[0].label }}
            </span>
            <span class="text-white tabular-nums">{{
              formatHpPercent(kingBars[0].value)
            }}</span>
          </div>
          <div
            class="h-3 overflow-hidden rounded-sm border border-black/50 bg-black/50"
          >
            <div
              class="h-full bg-[linear-gradient(90deg,#d7f95f,#5fe56f)] shadow-[0_0_16px_rgba(215,249,95,0.45)]"
              :style="getKingBarStyle(kingBars[0].value)"
            />
          </div>
        </div>

        <div class="flex flex-col flex-wrap items-center gap-4">
          <div>
            <h2
              class="text-3xl font-black tracking-tight text-white sm:text-4xl"
            >
              Wave {{ selectedWave }}
            </h2>
          </div>

          <div
            class="flex items-center overflow-hidden rounded-xl border border-white/10 bg-black/30"
          >
            <button
              type="button"
              class="inline-flex h-10 w-11 items-center justify-center text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
              :disabled="selectedWave <= 1"
              aria-label="Previous wave"
              @click="goToPreviousWave"
            >
              <ChevronLeft class="h-5 w-5" />
            </button>
            <div
              class="border-x border-white/10 px-4 text-sm font-semibold text-white tabular-nums"
            >
              {{ selectedWave }} / {{ maxWave }}
            </div>
            <button
              type="button"
              class="inline-flex h-10 w-11 items-center justify-center text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
              :disabled="selectedWave >= maxWave"
              aria-label="Next wave"
              @click="goToNextWave"
            >
              <ChevronRight class="h-5 w-5" />
            </button>
          </div>
        </div>

        <div class="rounded-xl border border-white/10 bg-black/25 p-3">
          <div
            class="mb-2 flex items-center justify-between gap-3 text-xs font-semibold text-slate-200"
          >
            <span class="inline-flex items-center gap-2">
              <Shield class="h-4 w-4 text-cyan-200" />
              {{ kingBars[1].label }}
            </span>
            <span class="text-white tabular-nums">{{
              formatHpPercent(kingBars[1].value)
            }}</span>
          </div>
          <div
            class="h-3 overflow-hidden rounded-sm border border-black/50 bg-black/50"
          >
            <div
              class="h-full bg-[linear-gradient(90deg,#d7f95f,#5fe56f)] shadow-[0_0_16px_rgba(215,249,95,0.45)]"
              :style="getKingBarStyle(kingBars[1].value)"
            />
          </div>
        </div>
      </div>
    </div>

    <div class="overflow-x-auto lg:overflow-x-visible">
      <div class="min-w-[48rem] lg:min-w-0">
        <div class="flex border-b border-cyan-100/15 bg-[#202b2f]">
          <article
            v-for="panel in playerPanels"
            :key="panel.player.playerId"
            class="min-w-[10.5rem] flex-1 basis-0 border-l border-cyan-100/15 px-2 py-2"
          >
            <div
              class="rounded-lg border p-2.5"
              :class="getPlayerFrameClass(panel)"
            >
              <div class="flex min-w-0 items-center gap-1.5">
                <span
                  class="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded bg-black/35"
                  :title="formatGameToken(panel.player.legion)"
                >
                  <!-- prettier-ignore -->
                  <img
                    v-if="getGameTokenIconUrl(panel.player.legion, 'legion')"
                    :src="getGameTokenIconUrl(panel.player.legion, 'legion')"
                    :alt="formatGameToken(panel.player.legion)"
                    class="h-full w-full object-contain"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span v-else class="text-[0.5rem] font-black text-cyan-100">
                    {{ getTokenInitials(panel.player.legion) }}
                  </span>
                </span>
                <h3
                  class="min-w-0 flex-1 truncate text-sm font-black"
                  :class="panel.nameClass"
                >
                  {{ panel.player.playerName }}
                </h3>
                <span
                  class="shrink-0 text-[0.65rem] font-bold tabular-nums"
                  :class="getResultClass(panel.player.result)"
                >
                  {{ getPlayerElo(panel.player) }} ({{
                    formatEloChange(panel.player.eloChange)
                  }})
                </span>
              </div>

              <div class="mt-2 flex h-6 items-center gap-1 overflow-hidden">
                <span
                  v-for="roll in panel.player.rolls"
                  :key="roll"
                  class="flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded bg-black/35"
                  :title="formatGameToken(roll)"
                >
                  <!-- prettier-ignore -->
                  <img
                    v-if="getGameTokenIconUrl(roll)"
                    :src="getGameTokenIconUrl(roll)"
                    :alt="formatGameToken(roll)"
                    class="h-full w-full object-cover"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span v-else class="text-[0.5rem] font-black text-slate-100">
                    {{ getTokenInitials(roll) }}
                  </span>
                </span>
                <span
                  v-if="shouldShowSpell(panel.player)"
                  class="ml-auto flex h-5 w-5 shrink-0 items-center justify-center overflow-hidden rounded border border-yellow-200/40 bg-black/35"
                  :title="formatGameToken(panel.player.chosenSpell)"
                >
                  <!-- prettier-ignore -->
                  <img
                    v-if="getGameTokenIconUrl(panel.player.chosenSpell)"
                    :src="getGameTokenIconUrl(panel.player.chosenSpell)"
                    :alt="formatGameToken(panel.player.chosenSpell)"
                    class="h-full w-full object-cover"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span v-else class="text-[0.5rem] font-black text-yellow-100">
                    {{ getTokenInitials(panel.player.chosenSpell) }}
                  </span>
                </span>
              </div>

              <div
                class="mt-2 grid grid-cols-4 gap-1 text-[0.66rem] font-bold text-slate-100 tabular-nums"
              >
                <span class="flex min-w-0 items-center gap-0.5">
                  <!-- prettier-ignore -->
                  <img
                    :src="statIconUrls.value"
                    alt="Fighter value"
                    class="h-3.5 w-3.5 shrink-0 object-contain"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span class="truncate">{{
                    formatStatNumber(panel.stats.value)
                  }}</span>
                </span>
                <span class="flex min-w-0 items-center gap-0.5">
                  <!-- prettier-ignore -->
                  <img
                    :src="statIconUrls.workers"
                    alt="Workers"
                    class="h-3.5 w-3.5 shrink-0 object-contain"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span class="truncate">{{
                    formatStatNumber(panel.stats.workers)
                  }}</span>
                </span>
                <span class="flex min-w-0 items-center gap-0.5">
                  <!-- prettier-ignore -->
                  <img
                    :src="statIconUrls.income"
                    alt="Income"
                    class="h-3.5 w-3.5 shrink-0 object-contain"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span class="truncate">{{
                    formatStatNumber(panel.stats.income)
                  }}</span>
                </span>
                <span class="flex min-w-0 items-center gap-0.5">
                  <!-- prettier-ignore -->
                  <img
                    :src="statIconUrls.netWorth"
                    alt="Net worth"
                    class="h-3.5 w-3.5 shrink-0 object-contain"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span class="truncate">{{
                    formatStatNumber(panel.stats.netWorth)
                  }}</span>
                </span>
              </div>
            </div>
          </article>
        </div>

        <div class="flex bg-black/78">
          <article
            v-for="panel in playerPanels"
            :key="`${panel.player.playerId}-board`"
            class="min-w-[10.5rem] flex-1 basis-0 overflow-hidden border-l border-cyan-100/15 p-2"
          >
            <div
              class="relative mx-auto grid aspect-[9/14] h-auto max-h-[22rem] w-full [grid-template-columns:repeat(9,minmax(0,1fr))] [grid-template-rows:repeat(14,minmax(0,1fr))] overflow-hidden border border-white/15 bg-[radial-gradient(circle_at_50%_35%,rgba(73,85,112,0.28),transparent_36%),linear-gradient(180deg,rgba(13,16,25,0.92),rgba(2,3,6,0.96))]"
            >
              <span
                v-for="cell in boardCells"
                :key="cell"
                class="border-r border-b border-white/10"
              />

              <div
                v-if="!panel.buildUnits.length"
                class="absolute inset-0 flex items-center justify-center px-5 text-center text-xs font-semibold tracking-[0.18em] text-slate-500 uppercase"
              >
                No build data
              </div>

              <div
                v-for="unit in panel.buildUnits"
                :key="unit.id"
                class="absolute z-10 flex items-center justify-center overflow-hidden border border-cyan-100/30 bg-slate-950/80 shadow-[0_0_14px_rgba(0,0,0,0.7)]"
                :style="getUnitStyle(unit)"
                :title="formatGameToken(unit.token)"
              >
                <!-- prettier-ignore -->
                <img
                  v-if="getGameTokenIconUrl(unit.token)"
                  :src="getGameTokenIconUrl(unit.token)"
                  :alt="formatGameToken(unit.token)"
                  class="h-full w-full object-cover"
                  loading="lazy"
                  @error="hideBrokenImage"
                >
                <span v-else class="text-[0.55rem] font-black text-cyan-100">
                  {{ getTokenInitials(unit.token) }}
                </span>
              </div>
            </div>
          </article>
        </div>

        <div class="flex h-16 bg-teal-900/70">
          <article
            v-for="panel in playerPanels"
            :key="`${panel.player.playerId}-mercenaries`"
            class="min-w-[10.5rem] flex-1 basis-0 overflow-hidden border-l border-cyan-100/15 px-2 py-3"
          >
            <div class="flex h-10 items-center gap-1 overflow-hidden">
              <span
                class="w-8 shrink-0 text-sm font-black text-cyan-100 tabular-nums"
              >
                {{
                  getReceivedMythiumLabel(
                    panel.mercenariesReceived,
                    panel.opponentKingUpgrades,
                  )
                }}
              </span>
              <div class="flex flex-wrap gap-y-1 overflow-hidden pl-2">
                <span
                  v-for="(mercenary, index) in [
                    ...panel.mercenariesReceived,
                    ...panel.opponentKingUpgrades,
                  ]"
                  :key="`${mercenary}-${index}`"
                  class="-ml-2 flex h-6 w-6 items-center justify-center overflow-hidden rounded border border-cyan-100/30 bg-black/45 first:ml-0"
                  :title="formatGameToken(mercenary)"
                >
                  <!-- prettier-ignore -->
                  <img
                    v-if="getGameTokenIconUrl(mercenary)"
                    :src="getGameTokenIconUrl(mercenary)"
                    :alt="formatGameToken(mercenary)"
                    class="h-full w-full object-cover"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span v-else class="text-[0.55rem] font-black text-cyan-100">
                    {{ getTokenInitials(mercenary) }}
                  </span>
                </span>
              </div>
            </div>
          </article>
        </div>

        <div class="flex h-20 bg-rose-950/70">
          <article
            v-for="panel in playerPanels"
            :key="`${panel.player.playerId}-leaks`"
            class="min-w-[10.5rem] flex-1 basis-0 overflow-hidden border-l border-cyan-100/15 px-2 py-3"
          >
            <div class="flex h-14 items-center gap-1 overflow-hidden">
              <span
                class="w-8 shrink-0 text-sm font-black text-yellow-300 tabular-nums"
              >
                {{ getLeakLabel(panel.leaks) }}
              </span>
              <div class="flex flex-wrap gap-y-1 overflow-hidden pl-2">
                <span
                  v-for="(leak, index) in panel.leaks"
                  :key="`${leak}-${index}`"
                  class="-ml-2 flex h-6 w-6 items-center justify-center overflow-hidden rounded border border-rose-100/30 bg-black/45 first:ml-0"
                  :title="formatGameToken(leak)"
                >
                  <!-- prettier-ignore -->
                  <img
                    v-if="getGameTokenIconUrl(leak)"
                    :src="getGameTokenIconUrl(leak)"
                    :alt="formatGameToken(leak)"
                    class="h-full w-full object-cover"
                    loading="lazy"
                    @error="hideBrokenImage"
                  >
                  <span v-else class="text-[0.55rem] font-black text-rose-100">
                    {{ getTokenInitials(leak) }}
                  </span>
                </span>
              </div>
            </div>
          </article>
        </div>

        <div
          class="flex items-center justify-center gap-2 border-t border-cyan-100/15 bg-black/85 px-4 py-3 text-xs font-bold text-white"
        >
          <Waves class="h-4 w-4 text-cyan-200" />
          <span
            >Use arrow keys or the wave controls to inspect the match
            history.</span
          >
          <Crown class="h-4 w-4 text-yellow-200" />
        </div>
      </div>
    </div>
  </section>
</template>
