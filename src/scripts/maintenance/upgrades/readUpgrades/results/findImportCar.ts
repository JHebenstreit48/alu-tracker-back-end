import { pictureNumber } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findPictures';
import { fitsCar, type KnownGains } from '@/scripts/maintenance/upgrades/readUpgrades/results/matchImports';
import type { CarResult, ImportReading } from '@/types/scripts/maintenance/upgrades';

export const CLOSE_PICTURES = 2;

export interface WaitingImport {
  file: string;
  reading: ImportReading;
}

interface Neighbor {
  result: CarResult;
  file: string;
}

export function findImportCar(
  waiting: WaitingImport[],
  previous: Neighbor | null,
  next: Neighbor | null,
  known: KnownGains,
): CarResult | null {
  const imports = waiting.map((item) => item.reading);
  const numbers = waiting.map((item) => pictureNumber(item.file));
  const isPossible = (neighbor: Neighbor | null, imported: number): neighbor is Neighbor => {
    if (!neighbor || Math.abs(pictureNumber(neighbor.file) - imported) > CLOSE_PICTURES) return false;
    return fitsCar(imports, neighbor.result.car.key, known);
  };

  const before = isPossible(previous, numbers[0]) ? previous.result : null;
  const after = isPossible(next, numbers[numbers.length - 1]) ? next.result : null;
  if (before && after && before !== after) return null;
  return before ?? after;
}