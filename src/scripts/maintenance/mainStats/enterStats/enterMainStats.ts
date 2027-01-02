import { findUnknownKeys, hasFilters, matchesFilters, readFilters } from '@/scripts/maintenance/mainStats/enterStats/document/carFilters';
import { processCar } from '@/scripts/maintenance/mainStats/enterStats/save/processCar';
import { emptyCarText, hasStats, readDocument } from '@/scripts/maintenance/mainStats/enterStats/document/statsDocument';
import { backUpInput, findCarTargets, readInputText, writeInputCars } from '@/scripts/maintenance/mainStats/enterStats/document/statsInputFile';
import type { CarReport, CarTarget, InputCar } from '@/types/scripts/maintenance/mainStats';

const DRY_RUN = process.argv.includes('--dry');

function failedReport(input: InputCar, reason: string): CarReport {
  return { finished: false, changed: false, lines: [`⚠️ ${input.key || 'no key'}`, `   NOT SAVED ${reason}`, ''] };
}

function runCar(input: InputCar, targets: Map<string, CarTarget>, seen: Set<string>): CarReport {
  if (!input.key) return failedReport(input, 'add the normalizedKey after ===');
  if (seen.has(input.key)) return failedReport(input, 'this key is listed twice, keep one');
  seen.add(input.key);

  const car = targets.get(input.key);
  if (!car) return failedReport(input, 'unknown normalizedKey');
  if (car.stars < 3 || car.stars > 6) return failedReport(input, 'car.json has no valid star count');
  try {
    return processCar(input, car, DRY_RUN);
  } catch (error) {
    return failedReport(input, (error as Error).message);
  }
}

function main(): void {
  const filters = readFilters(process.argv.slice(2));
  console.log(`MAIN STATS ENTRY · ${DRY_RUN ? 'DRY RUN (nothing written)' : 'SAVING'}\n`);
  const text = readInputText();
  if (text === null) {
    writeInputCars([]);
    console.log('Created input/mainStats.txt. Fill it in, then run this again.');
    return;
  }

  const cars = readDocument(text);
  const targets = findCarTargets();
  findUnknownKeys(filters, targets).forEach((key) => console.log(`Unknown key: ${key}`));
  const ready = cars.filter((car) => {
    const target = targets.get(car.key);
    return hasStats(car) && (!hasFilters(filters) || (target !== undefined && matchesFilters(target, filters)));
  });
  if (ready.length === 0) {
    console.log(`No ${hasFilters(filters) ? 'matching cars with ' : ''}stats found in input/mainStats.txt.`);
    return;
  }

  const seen = new Set<string>();
  const reports = new Map(ready.map((car) => [car, runCar(car, targets, seen)]));
  const list = [...reports.values()];
  const finished = list.filter((report) => report.finished).length;
  list.forEach((report) => console.log(report.lines.join('\n')));
  console.log(`Cars with stats: ${ready.length} · complete: ${finished} · need attention: ${ready.length - finished}`);

  if (DRY_RUN) {
    console.log('To save: npm run enter:main-stats');
    return;
  }

  const left = cars.filter((car) => !reports.get(car)?.finished && (car.key || hasStats(car)));
  if (finished || list.some((report) => report.changed)) console.log(`Backup: ${backUpInput(text)}`);
  writeInputCars([...left.map((car) => car.text), emptyCarText('')]);
  console.log(left.length ? `Cars left in input/mainStats.txt: ${left.length}` : 'input/mainStats.txt is reset');
  console.log('Update the lists: npm run list:main-stats');

  const savedKeys = [...reports].filter(([, report]) => report.finished && report.changed).map(([car]) => car.key);
  if (finished < ready.length) console.log('Do not seed yet: fix the cars marked ⚠️ first, they are still in input/mainStats.txt');
  if (savedKeys.length) console.log(`Ready to seed: npm run seed:cars:selected -- --keys=${savedKeys.join(',')}`);
}

try {
  main();
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}