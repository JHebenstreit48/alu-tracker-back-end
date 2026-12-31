import { STAT_FIELDS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import type { LevelRows, StatRow } from '@/types/scripts/maintenance/mainStats';

export interface OrderCheck {
  blocked: string[];
  problems: string[];
  warnings: string[];
}

export const isFilled = (row: StatRow | null | undefined): row is StatRow =>
  !!row && STAT_FIELDS.every((field) => Number(row[field]) !== 0);

export function checkOrder(levels: string[], merged: LevelRows, entered: LevelRows, stars: number): OrderCheck {
  const result: OrderCheck = { blocked: [], problems: [], warnings: [] };
  const filled = levels.filter((level) => isFilled(merged.get(level)));

  filled.slice(1).forEach((level, index) => {
    const previous = filled[index];
    if (!entered.has(level) && !entered.has(previous)) return;
    const low = merged.get(previous) as StatRow;
    const high = merged.get(level) as StatRow;
    const mayMatch = stars === 3 && level === 'gold';
    const isRankWrong = mayMatch ? Number(high.rank) < Number(low.rank) : Number(high.rank) <= Number(low.rank);

    if (isRankWrong) {
      result.problems.push(`rank order: ${previous} ${low.rank}, ${level} ${high.rank}`);
      result.blocked.push(...[previous, level].filter((name) => entered.has(name)));
    } else if (Number(high.topSpeed) < Number(low.topSpeed)) {
      result.warnings.push(`topSpeed drops: ${previous} ${low.topSpeed}, ${level} ${high.topSpeed}`);
    }
  });

  return result;
}