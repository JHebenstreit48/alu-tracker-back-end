import type { SeasonDoc } from '@/types/scripts/seasons';

export function getSeasonYears({ start, end, year }: SeasonDoc): string[] {
  if (!start || !end) return year ? [year] : [];

  const first = Number(start.slice(0, 4));
  const last = Number(end.slice(0, 4));

  return Array.from({ length: last - first + 1 }, (_, index) => String(first + index));
}