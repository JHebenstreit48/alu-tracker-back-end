import type { StatsTextResult } from '@/types/scripts/maintenance/mainStats';

const STAT_PATTERN = /("(\w+)"\s*:\s*)(\{|-?[\d.]+)/g;

function toWholeNumber(value: string): string | null {
  const match = /^(\d+)(?:\.0*)?$/.exec(value);
  return match ? match[1] : null;
}

function toTwoDecimals(value: string): string | null {
  const match = /^(\d+)(?:\.(\d{0,2})0*)?$/.exec(value);
  return match ? `${match[1]}.${(match[2] ?? '').padEnd(2, '0')}` : null;
}

export function formatStatsText(text: string): StatsTextResult {
  const changes: string[] = [];
  const problems: string[] = [];
  let section = '';

  const fixedText = text.replace(STAT_PATTERN, (whole: string, start: string, field: string, value: string) => {
    if (value === '{') {
      section = field;
      return whole;
    }
    if (value === '0') return whole;

    const fixed = field === 'rank' ? toWholeNumber(value) : toTwoDecimals(value);
    if (fixed === null) {
      problems.push(`${section} ${field} ${value}`);
      return whole;
    }
    if (fixed !== value) changes.push(`${section} ${field} ${value} -> ${fixed}`);
    return `${start}${fixed}`;
  });

  return { text: fixedText, changes, problems };
}