import fs from 'fs';
import path from 'path';
import { isFormatOnly } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { isComplete, readMainStatsCars, type MainStatsCar } from '@/scripts/diagnosing/mainStats/mainStatsCars';
import { formatStatsText } from '@/scripts/maintenance/mainStats/formatStatsText';
import { hasExtraStar, removeExtraStar } from '@/scripts/maintenance/mainStats/removeExtraStar';
import type { CarFix } from '@/types/scripts/maintenance/mainStats';

const SEEDS_DIR = path.resolve(__dirname, '../../../seeds/cars');
const STATS_FILES = ['stock.json', 'maxStar.json', 'gold.json'];
const DRY_RUN = process.argv.includes('--dry');

const statsPath = (car: MainStatsCar, file: string): string => path.join(SEEDS_DIR, car.folder, 'stats', file);

function trimMaxStar(car: MainStatsCar, text: string): string | null {
  const goldFile = statsPath(car, 'gold.json');
  if (!hasExtraStar(car) || !fs.existsSync(goldFile)) return text;
  return removeExtraStar(text, fs.readFileSync(goldFile, 'utf8'));
}

function fixCar(car: MainStatsCar): CarFix {
  const total: CarFix = { changes: 0, problems: 0 };
  console.log(`${car.name} [${car.key ?? 'no normalizedKey'}]`);

  for (const file of STATS_FILES) {
    const full = statsPath(car, file);
    if (!fs.existsSync(full)) continue;
    const original = fs.readFileSync(full, 'utf8');
    const trimmed = file === 'maxStar.json' ? trimMaxStar(car, original) : original;
    const result = formatStatsText(trimmed ?? original);
    if (trimmed === null) result.problems.push('threeStar is different from gold');
    else if (trimmed !== original) result.changes.push('removed threeStar (gold is the 3 star row)');

    result.changes.forEach((change) => console.log(`  ${file}: ${change}`));
    result.problems.forEach((problem) => console.log(`  ${file}: CHECK BY HAND ${problem}`));

    if (!DRY_RUN && result.changes.length) fs.writeFileSync(full, result.text, 'utf8');
    total.changes += result.changes.length;
    total.problems += result.problems.length;
  }

  console.log('');
  return total;
}

function printSavedSummary(fixedFolders: Set<string>): void {
  const cars = readMainStatsCars(SEEDS_DIR).filter((car) => fixedFolders.has(car.folder));
  const failed = cars.filter((car) => !isComplete(car));

  console.log(`Now complete: ${cars.length - failed.length} of ${cars.length}`);
  failed.forEach((car) => console.log(`  Still incomplete: ${car.name} (${car.result.details.join('; ')})`));
  console.log('Update the lists: npm run list:main-stats');
}

function main(): void {
  const cars = readMainStatsCars(SEEDS_DIR).filter((car) => isFormatOnly(car.result) || hasExtraStar(car));
  console.log(`MAIN STATS FIXER · ${DRY_RUN ? 'DRY RUN (nothing written)' : 'SAVING'}\n`);

  if (cars.length === 0) {
    console.log('Nothing to fix.');
    return;
  }

  const fixes = cars.map(fixCar);
  const changes = fixes.reduce((sum, fix) => sum + fix.changes, 0);
  const problems = fixes.reduce((sum, fix) => sum + fix.problems, 0);

  console.log(`Cars to fix: ${cars.length}`);
  console.log(`Changes ${DRY_RUN ? 'to make' : 'made'}: ${changes}`);
  if (problems) console.log(`To check by hand: ${problems}`);

  if (DRY_RUN) console.log('To save: npm run fix:main-stats');
  else printSavedSummary(new Set(cars.map((car) => car.folder)));
}

main();