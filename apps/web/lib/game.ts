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
  if (!value) {
    return 'N/A';
  }

  const cleanedValue = value
    .replace(/_(?:unit|powerup|ability)_id$/i, '')
    .replace(/_id$/i, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replaceAll('_', ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleanedValue) {
    return 'N/A';
  }

  return cleanedValue
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export function formatCompactNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return 'N/A';
  }

  return new Intl.NumberFormat().format(Math.round(value));
}
