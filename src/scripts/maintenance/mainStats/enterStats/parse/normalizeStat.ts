import { STAT_FIELDS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import type { StatField, StatRow } from '@/types/scripts/maintenance/mainStats';

const LIMITS: Record<StatField, [number, number]> = {
  rank: [100, 9999],
  topSpeed: [200, 700],
  acceleration: [10, 150],
  handling: [10, 150],
  nitro: [10, 150],
};

function toStatText(field: StatField, value: string): string | null {
  if (field === 'rank') {
    const rank = value.replace(/[.,](?=\d{3}$)/, '');
    return /^\d+$/.test(rank) ? rank : null;
  }
  const match = /^(\d+)(?:\.(\d{0,2})0*)?$/.exec(value.replace(',', '.'));
  return match ? `${match[1]}.${(match[2] ?? '').padEnd(2, '0')}` : null;
}

function normalizeStat(field: StatField, value: string): string | null {
  const text = toStatText(field, value);
  if (text === null) return null;
  const [min, max] = LIMITS[field];
  return Number(text) >= min && Number(text) <= max ? text : null;
}

export function toStatRow(values: Partial<StatRow>): StatRow | string {
  const row: Partial<StatRow> = {};
  const problems: string[] = [];

  for (const field of STAT_FIELDS) {
    const value = values[field];
    const text = value === undefined ? null : normalizeStat(field, value);
    if (text === null) problems.push(`${field} ${value ?? 'missing'}`);
    else row[field] = text;
  }

  return problems.length ? problems.join(', ') : (row as StatRow);
}