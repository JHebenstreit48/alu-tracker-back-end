import type { SeasonDoc } from '@/types/scripts/seasons';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

function checkDates(label: string, { start, end, year }: SeasonDoc): string[] {
  if (!start && !end) return year ? [] : [`${label}: needs dates, or a year if they are unknown`];
  if (!start || !end) return [`${label}: needs both a start and an end`];

  const problems: string[] = [];
  if (!DATE_FORMAT.test(start)) problems.push(`${label}: start must be YYYY-MM-DD`);
  if (!DATE_FORMAT.test(end)) problems.push(`${label}: end must be YYYY-MM-DD`);
  if (start > end) problems.push(`${label}: ends before it starts`);
  return problems;
}

export function validateSeasons(seasons: SeasonDoc[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();

  for (const season of seasons) {
    const label = season.id || season.name || '(no id)';

    if (!season.id) problems.push(`${label}: missing id`);
    if (!season.name) problems.push(`${label}: missing name`);
    if (seen.has(season.id)) problems.push(`${label}: id is used more than once`);
    seen.add(season.id);

    problems.push(...checkDates(label, season));
  }

  return problems;
}