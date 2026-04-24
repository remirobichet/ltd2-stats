const LEGION_CDN_BASE_URL = 'https://cdn.legiontd2.com/';

export const GAME_BOARD_COLUMNS = 9;
export const GAME_BOARD_ROWS = 14;

export interface ParsedGameBoardUnit {
  id: string;
  token: string;
  x: number | null;
  y: number | null;
}

function cleanGameToken(value: string | null | undefined) {
  if (!value) {
    return null;
  }

  const tokenValue = value.split(':')[0]?.trim();

  if (!tokenValue) {
    return null;
  }

  const cleanedValue = tokenValue
    .replace(/_(?:unit|powerup|ability|legion)_id$/i, '')
    .replace(/_id$/i, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleanedValue || null;
}

export function formatGameDuration(seconds: number | null | undefined) {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) {
    return 'N/A';
  }

  const totalSeconds = Math.max(0, Math.round(seconds));
  const totalMinutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  if (totalMinutes >= 60) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours}h ${minutes}m`;
  }

  return `${totalMinutes}m ${remainingSeconds}s`;
}

export function formatGameDate(date: string | null | undefined) {
  if (!date) {
    return 'Unknown date';
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return 'Unknown date';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsedDate);
}

export function formatGameResult(result: string | null | undefined) {
  const normalizedResult = result?.toLowerCase();

  if (normalizedResult === 'won' || normalizedResult === 'win') {
    return 'Win';
  }

  if (normalizedResult === 'lost' || normalizedResult === 'loss') {
    return 'Loss';
  }

  return 'Unknown';
}

export function isWinningResult(result: string | null | undefined) {
  const normalizedResult = result?.toLowerCase();

  return normalizedResult === 'won' || normalizedResult === 'win';
}

export function formatEloChange(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A';
  }

  if (value > 0) {
    return `+${value}`;
  }

  return String(value);
}

export function formatHpPercent(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A';
  }

  const percentValue = value > 1 ? value : value * 100;

  return `${Math.round(percentValue)}%`;
}

export function formatGameToken(value: string | null | undefined) {
  const cleanedValue = cleanGameToken(value);

  if (!cleanedValue) {
    return 'N/A';
  }

  return cleanedValue
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function getGameTokenIconUrl(
  value: string | null | undefined,
  type: 'default' | 'legion' = 'default',
) {
  const cleanedValue = cleanGameToken(value);

  if (!cleanedValue) {
    return null;
  }

  if (cleanedValue.toLowerCase() === 'none') {
    return null;
  }

  const iconName = cleanedValue
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
  const iconPath = type === 'legion' ? 'Icons/Items' : 'Icons';

  return `${LEGION_CDN_BASE_URL}${iconPath}/${encodeURIComponent(iconName)}.png`;
}

export function formatCompactNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A';
  }

  return new Intl.NumberFormat().format(Math.round(value));
}

export function parseGameBoardUnit(
  value: string | null | undefined,
  index = 0,
): ParsedGameBoardUnit | null {
  if (!value) {
    return null;
  }

  const [rawToken, rawPosition] = value.split(':');
  const token = rawToken?.trim();

  if (!token) {
    return null;
  }

  const [rawX, rawY] = rawPosition?.split('|') ?? [];
  const x = Number(rawX);
  const y = Number(rawY);

  return {
    id: `${token}-${index}-${rawPosition ?? 'unpositioned'}`,
    token,
    x: Number.isFinite(x) ? x : null,
    y: Number.isFinite(y) ? y : null,
  };
}
