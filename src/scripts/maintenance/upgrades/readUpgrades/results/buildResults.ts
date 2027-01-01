import { pictureNumber } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findPictures';
import { checkUpgrade, findRank, type LastScreen } from '@/scripts/maintenance/upgrades/readUpgrades/results/checkUpgrade';
import { findKnownGains, matchImports } from '@/scripts/maintenance/upgrades/readUpgrades/results/matchImports';
import { createCarResult, saveGain } from '@/scripts/maintenance/upgrades/readUpgrades/results/saveGain';
import type { CarResult, ImportReading, PictureReading, UpgradeCar, UpgradeResults } from '@/types/scripts/maintenance/upgrades';

interface WaitingImport {
  file: string;
  reading: ImportReading;
}

function findCarResult(results: UpgradeResults, car: UpgradeCar, file: string): CarResult {
  const result = results.cars.get(car.key) ?? createCarResult(car);
  results.cars.set(car.key, result);
  result.files.push(file);
  return result;
}

export function buildResults(
  pictures: PictureReading[],
  matchCar: (text: string) => UpgradeCar | null,
  pictureCars: Map<number, UpgradeCar>,
): UpgradeResults {
  const known = findKnownGains(pictures, matchCar);
  const results: UpgradeResults = { cars: new Map(), unmatchedImports: [], skipped: [] };
  let last = null as LastScreen | null;
  let waiting: WaitingImport[] = [];
  const dropWaiting = (): void => {
    results.unmatchedImports.push(...waiting.map(({ file, reading }) => `${file}: ${reading.rarity} ${reading.stat}`));
    waiting = [];
  };

  for (const { file, reading } of pictures) {
    const namedCar = pictureCars.get(pictureNumber(file));
    if (reading.kind === 'import' && namedCar) {
      const result = findCarResult(results, namedCar, file);
      saveGain(result, result.imports, reading.rarity, reading, file, false);
      continue;
    }
    if (reading.kind === 'import') {
      waiting.push({ file, reading });
      continue;
    }
    const car = reading.kind === 'stage' ? matchCar(reading.nameText) : null;
    if (reading.kind === 'other' || !car) {
      results.skipped.push(`${file}: ${reading.kind === 'other' ? reading.reason : `car not recognized "${reading.nameText}"`}`);
      continue;
    }

    const result = findCarResult(results, car, file);
    if (last?.result !== result) {
      dropWaiting();
      last = null;
    }

    const rank = findRank(waiting.length ? null : last, reading);
    const before: number | undefined = last?.values[reading.stat];
    const valueChange = before !== undefined && reading.value !== null ? reading.value - before : null;
    const rankChange: number | null = last && last.rank !== null && rank !== null ? rank - last.rank : null;

    const imports = waiting.map((item) => item.reading);
    const change = valueChange === null ? null : { stat: reading.stat, amount: valueChange };
    const matched = last && imports.length ? matchImports(imports, car.key, known, rankChange, change) : null;

    if (matched) {
      waiting.forEach((item, index) => {
        result.files.push(item.file);
        saveGain(result, result.imports, item.reading.rarity, item.reading, item.file, matched[index]);
      });
      waiting = [];
    } else {
      dropWaiting();
      checkUpgrade(result, reading, rankChange, valueChange);
    }

    if (reading.hasGain) saveGain(result, result.stages, reading.stage === null ? null : reading.stage + 1, reading, file, false);
    const values: LastScreen['values'] = { ...last?.values, ...(reading.value === null ? {} : { [reading.stat]: reading.value }) };
    last = { result, rank, values };
  }
  dropWaiting();
  return results;
}