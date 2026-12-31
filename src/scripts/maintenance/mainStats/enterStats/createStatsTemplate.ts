import { maxStarKeys } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { findUnknownKeys, hasFilters, matchesFilters, readFilters } from '@/scripts/maintenance/mainStats/enterStats/document/carFilters';
import { emptyCarText, hasStats, readDocument } from '@/scripts/maintenance/mainStats/enterStats/document/statsDocument';
import { findCarTargets, readInputText, writeInputCars } from '@/scripts/maintenance/mainStats/enterStats/document/statsInputFile';

function main(): void {
  const filters = readFilters(process.argv.slice(2));
  const text = readInputText();
  if (text !== null && readDocument(text).some(hasStats)) {
    console.log('input/mainStats.txt still has stats in it, so nothing was changed.');
    console.log('Save them first with: npm run enter:main-stats');
    return;
  }
  if (!hasFilters(filters)) {
    writeInputCars([]);
    console.log('input/mainStats.txt is blank and ready');
    return;
  }

  const targets = findCarTargets();
  findUnknownKeys(filters, targets).forEach((key) => console.log(`Unknown key: ${key}`));
  const matches = [...targets.values()].filter((car) => matchesFilters(car, filters));
  const wanted = matches.filter((car) => !car.isComplete || filters.keys.includes(car.key));

  if (wanted.length === 0) {
    console.log(matches.length ? `All ${matches.length} matching cars are already complete.` : 'No cars match.');
    return;
  }
  writeInputCars(wanted.map((car) => emptyCarText(car.key, maxStarKeys(car.stars, car.carClass))));
  console.log(`Cars added to input/mainStats.txt: ${wanted.length} (${matches.length - wanted.length} complete cars skipped)`);
}

try {
  main();
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
}