import { STAR_KEYS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { findApprovedSource } from '@/scripts/maintenance/mainStats/enterStats/sources/approvedSources';
import { parseAsphaltInfo } from '@/scripts/maintenance/mainStats/enterStats/parse/parseAsphaltInfo';
import { parseStatRows } from '@/scripts/maintenance/mainStats/enterStats/parse/parseStatRows';
import type { CollectedStats, InputCar, LevelRows } from '@/types/scripts/maintenance/mainStats';

function removeUnknownLevels(rows: LevelRows, stars: number): string[] {
  const allowed = ['stock', ...STAR_KEYS.slice(0, stars), 'gold'];
  const unknown = [...rows.keys()].filter((level) => !allowed.includes(level));
  unknown.forEach((level) => rows.delete(level));
  return unknown;
}

function fillThreeStarCar(rows: LevelRows, stars: number): void {
  const gold = rows.get('gold');
  const topStar = rows.get('threeStar');
  if (stars !== 3) return;
  if (gold && !topStar) rows.set('threeStar', gold);
  if (topStar && !gold) rows.set('gold', topStar);
}

export function collectCarStats(car: InputCar, stars: number): CollectedStats {
  const result: CollectedStats = { sourceRows: [], sourceNames: [], warnings: [] };

  for (const block of car.blocks) {
    if (block.lines.length === 0) continue;
    const source = findApprovedSource(block.label);
    if (source === null) {
      result.warnings.push(`[${block.label || 'no label'}] is not an approved source, so its stats were skipped`);
      continue;
    }

    const parse = source === 'asphalt9.info' ? parseAsphaltInfo : parseStatRows;
    const { rows, skipped } = parse(block.lines, stars);
    const unknown = removeUnknownLevels(rows, stars);
    fillThreeStarCar(rows, stars);

    skipped.forEach((problem) => result.warnings.push(`${source} skipped ${problem}`));
    unknown.forEach((level) => result.warnings.push(`${source} skipped ${level} (this car has ${stars} stars)`));
    if (rows.size === 0) {
      result.warnings.push(`${source}: no complete rows found`);
      continue;
    }
    result.sourceRows.push({ source, rows });
    result.sourceNames.push(source);
  }

  for (const name of car.sources) {
    const source = findApprovedSource(name);
    if (source) result.sourceNames.push(source);
    else result.warnings.push(`source "${name}" is not on the approved list, so it was not added`);
  }

  result.sourceNames = [...new Set(result.sourceNames)];
  return result;
}