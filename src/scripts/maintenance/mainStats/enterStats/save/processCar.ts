import { STAR_KEYS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { findApprovedSource } from '@/scripts/maintenance/mainStats/enterStats/sources/approvedSources';
import { collectCarStats } from '@/scripts/maintenance/mainStats/enterStats/sources/collectCarStats';
import { compareSources } from '@/scripts/maintenance/mainStats/enterStats/sources/compareSources';
import { saveSources, saveStatsFiles } from '@/scripts/maintenance/mainStats/enterStats/save/saveCarStats';
import { readLevel, readStatsText, statsFileLevels } from '@/scripts/maintenance/mainStats/enterStats/save/statsFileText';
import { checkOrder, isFilled } from '@/scripts/maintenance/mainStats/enterStats/save/validateStats';
import type { CarReport, CarTarget, InputCar, LevelRows } from '@/types/scripts/maintenance/mainStats';

function readSavedRows(car: CarTarget): LevelRows {
  const rows: LevelRows = new Map();
  for (const [file, levels] of Object.entries(statsFileLevels(car.stars))) {
    const text = readStatsText(car.folder, file, levels);
    for (const level of levels) {
      const row = readLevel(text, level);
      if (row) rows.set(level, row);
    }
  }
  return rows;
}

export function processCar(input: InputCar, car: CarTarget, isDryRun: boolean): CarReport {
  const levels = ['stock', ...STAR_KEYS.slice(0, car.stars), 'gold'];
  const collected = collectCarStats(input, car.stars);
  const compared = compareSources(collected.sourceRows, input.use ? findApprovedSource(input.use) : null);
  const saved = readSavedRows(car);

  const order = checkOrder(levels, new Map([...saved, ...compared.rows]), compared.rows, car.stars);
  order.blocked.forEach((level) => compared.rows.delete(level));

  const failed = [...order.blocked, ...compared.conflicts.map((text) => text.split(':')[0])];
  const merged: LevelRows = new Map([...saved, ...compared.rows]);
  const missing = levels.filter((level) => !isFilled(merged.get(level)) && !failed.includes(level));
  const stats = saveStatsFiles(car, compared.rows, isDryRun);
  const sources = compared.rows.size ? saveSources(car, collected.sourceNames, isDryRun) : null;

  const problems = [
    ...compared.conflicts.map((text) => `CONFLICT ${text}`),
    ...order.problems.map((text) => `NOT SAVED ${text}`),
    ...(missing.length ? [`MISSING ${missing.join(', ')}`] : []),
  ];
  const warnings = [...collected.warnings, ...order.warnings].map((text) => `WARNING ${text}`);
  const finished = problems.length === 0;
  const details = [...stats.lines, ...(sources ? [sources.line] : []), ...compared.notes, ...warnings, ...problems];

  return {
    finished,
    changed: stats.changed || (sources?.changed ?? false),
    lines: [
      `${finished ? '✅' : '⚠️'} ${car.name} [${car.key}] (${car.stars} stars)`,
      ...details.map((line) => `   ${line}`),
      '',
    ],
  };
}