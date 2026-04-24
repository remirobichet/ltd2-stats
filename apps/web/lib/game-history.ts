import { formatGameToken } from '~/lib/game';

export const waveLeakValues = [
  72, 84, 90, 96, 108, 114, 100, 132, 144, 150, 156, 168, 180, 192, 204, 216,
  228, 252, 276, 300, 360,
];

export const creepLeakValues: Record<string, number> = {
  crab: 6,
  wale: 7,
  hopper: 5,
  'flying chicken': 8,
  scorpion: 9,
  'scorpion king': 36,
  rocko: 19,
  sludge: 10,
  blob: 2,
  kobra: 11,
  carapace: 12,
  granddaddy: 50,
  'quill shooter': 13,
  mantis: 14,
  'drill golem': 30,
  'killer slug': 16,
  quadrapus: 17,
  'giant quadrapus': 68,
  cardinal: 12,
  'metal dragon': 19,
  'wale chief': 42,
  'dire toad': 23,
  maccabeus: 126,
  'legion lord': 30,
  'legion king': 120,
};

export const incomeMercenaryMythiumCosts: Record<string, number> = {
  snail: 20,
  'giant snail': 20,
  lizard: 40,
  'dragon turtle': 40,
  fiend: 60,
  dino: 80,
  cannoneer: 100,
  drake: 120,
};

export const powerMercenaryMythiumCosts: Record<string, number> = {
  robo: 40,
  brute: 60,
  hermit: 80,
  imp: 100,
  'safety mole': 120,
  'pack leader': 160,
  mimic: 160,
  'honey bear': 180,
  witch: 200,
  ogre: 200,
  'ghost knight': 240,
  'four eyes': 240,
  centaur: 280,
  shaman: 320,
  'siege ram': 320,
  needler: 360,
  kraken: 400,
  froggo: 10,
};

export function getNormalizedHistoryToken(token: string | null | undefined) {
  return formatGameToken(token).toLowerCase();
}

export function getMercenaryMythiumCost(mercenary: string | null | undefined) {
  const normalizedMercenary = getNormalizedHistoryToken(mercenary);

  return (
    incomeMercenaryMythiumCosts[normalizedMercenary] ??
    powerMercenaryMythiumCosts[normalizedMercenary] ??
    0
  );
}

export function calculateMercenaryMythium(mercenaries: string[]) {
  return mercenaries.reduce(
    (total, mercenary) => total + getMercenaryMythiumCost(mercenary),
    0,
  );
}

export function calculateReceivedMythium(
  mercenaries: string[],
  kingUpgrades: string[],
) {
  return calculateMercenaryMythium(mercenaries) + kingUpgrades.length * 20;
}

export function calculateLeakPercent(leaks: string[], wave: number) {
  if (!leaks.length) {
    return 0;
  }

  const waveValue = waveLeakValues[wave - 1];

  if (!waveValue) {
    return 0;
  }

  const leakedValue = leaks.reduce(
    (total, leak) => total + getLeakValue(leak),
    0,
  );

  return Math.round((leakedValue / waveValue) * 1000) / 10;
}

export function formatLeakPercent(leaks: string[], wave: number) {
  const leakPercent = calculateLeakPercent(leaks, wave);

  return `${Math.round(leakPercent)}%`;
}

function getLeakValue(leak: string) {
  const normalizedLeak = getNormalizedHistoryToken(leak);
  const creepValue = creepLeakValues[normalizedLeak];

  if (creepValue !== undefined) {
    return creepValue;
  }

  const incomeMercenaryCost = incomeMercenaryMythiumCosts[normalizedLeak];

  if (incomeMercenaryCost !== undefined) {
    return (incomeMercenaryCost / 20) * 2;
  }

  const powerMercenaryCost = powerMercenaryMythiumCosts[normalizedLeak];

  if (powerMercenaryCost !== undefined) {
    return normalizedLeak === 'imp'
      ? (powerMercenaryCost / 20) * 1.5
      : (powerMercenaryCost / 20) * 3;
  }

  return 0;
}
