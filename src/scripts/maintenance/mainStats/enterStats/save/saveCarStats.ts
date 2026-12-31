import fs from 'fs';
import path from 'path';
import { cleanText, readLevel, readStatsText, setLevel, statsFileLevels } from '@/scripts/maintenance/mainStats/enterStats/save/statsFileText';
import { updateCarSources } from '@/scripts/maintenance/mainStats/enterStats/sources/updateCarSources';
import { isFilled } from '@/scripts/maintenance/mainStats/enterStats/save/validateStats';
import type { CarTarget, LevelRows, StatRow } from '@/types/scripts/maintenance/mainStats';

const rowText = (row: StatRow): string => Object.values(row).join(' ');

function describeLevel(level: string, before: StatRow | null, after: StatRow): string {
  if (!isFilled(before)) return `${level}: ${rowText(after)}`;
  if (rowText(before) === rowText(after)) return `${level}: already saved`;
  return `${level}: ${rowText(after)}  REPLACES ${rowText(before)}`;
}

export function saveStatsFiles(car: CarTarget, rows: LevelRows, isDryRun: boolean): { lines: string[]; changed: boolean } {
  const lines: string[] = [];
  let changed = false;

  for (const [file, levels] of Object.entries(statsFileLevels(car.stars))) {
    const entered = levels.filter((level) => rows.has(level));
    if (entered.length === 0) continue;

    const original = readStatsText(car.folder, file, levels);
    let text = original;
    lines.push(file);
    for (const level of entered) {
      const row = rows.get(level) as StatRow;
      lines.push(`  ${describeLevel(level, readLevel(original, level), row)}`);
      text = setLevel(text, level, row);
    }

    text = cleanText(text);
    JSON.parse(text);
    if (text === original) continue;
    changed = true;
    if (isDryRun) continue;
    fs.mkdirSync(path.join(car.folder, 'stats'), { recursive: true });
    fs.writeFileSync(path.join(car.folder, 'stats', file), text, 'utf8');
  }

  return { lines, changed };
}

export function saveSources(car: CarTarget, names: string[], isDryRun: boolean): { line: string; changed: boolean } {
  const file = path.join(car.folder, 'car.json');
  const update = updateCarSources(fs.readFileSync(file, 'utf8'), names);
  if (!update.hasField) return { line: 'sources: WARNING no sources field in car.json', changed: false };
  if (update.added.length === 0) return { line: 'sources: nothing to add', changed: false };

  JSON.parse(update.text);
  if (!isDryRun) fs.writeFileSync(file, update.text, 'utf8');
  return { line: `sources: + ${update.added.join(', ')}`, changed: true };
}