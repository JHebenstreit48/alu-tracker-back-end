import type { Gain, ImportReading, PictureReading, StatName, UpgradeCar } from '@/types/scripts/maintenance/upgrades';

const MAX_PER_STAT = 5;

type Gains = Pick<Gain, 'statGain' | 'rankGain'>;

export type KnownGains = Map<string, Gains>;

const gainKey = (carKey: string, stat: StatName): string => `${carKey} ${stat}`;

export function findKnownGains(pictures: PictureReading[], matchCar: (text: string) => UpgradeCar | null): KnownGains {
  const known: KnownGains = new Map();
  for (const { reading } of pictures) {
    if (reading.kind !== 'stage' || reading.statGain === null || reading.rankGain === null) continue;
    const car = matchCar(reading.nameText);
    if (!car) continue;
    const key = gainKey(car.key, reading.stat);
    if (reading.rankGain > (known.get(key)?.rankGain ?? 0)) known.set(key, { statGain: reading.statGain, rankGain: reading.rankGain });
  }
  return known;
}

function gainPerRank({ statGain, rankGain }: Gains, stat: StatName): [number, number] {
  const rounding = stat === 'topSpeed' ? 0.055 : 0.0055;
  return [(statGain - rounding) / (rankGain + 0.55), (statGain + rounding) / (rankGain - 0.55)];
}

function belongsToCar(item: ImportReading, carKey: string, known: KnownGains): boolean | null {
  const gains = known.get(gainKey(carKey, item.stat));
  if (!gains) return null;
  const [lowest, highest] = gainPerRank(gains, item.stat);
  const [low, high] = gainPerRank(item, item.stat);
  return low <= highest && high >= lowest;
}

export function fitsCar(imports: ImportReading[], carKey: string, known: KnownGains): boolean {
  return imports.every((item) => belongsToCar(item, carKey, known) === true);
}

function findCounts(gains: number[], rankChange: number): number[][] {
  if (gains.length === 0) return rankChange === 0 ? [[]] : [];
  const [gain, ...rest] = gains;
  return Array.from({ length: MAX_PER_STAT + 1 }, (_, count) => count)
    .filter((count) => count * gain <= rankChange)
    .flatMap((count) => findCounts(rest, rankChange - count * gain).map((counts) => [count, ...counts]));
}

export function matchImports(
  imports: ImportReading[],
  carKey: string,
  known: KnownGains,
  rankChange: number | null,
  valueChange: { stat: StatName; amount: number } | null,
): boolean[] | null {
  const belongs = imports.map((item) => belongsToCar(item, carKey, known));
  if (belongs.includes(false)) return null;
  if (rankChange === null) return belongs.map(() => false);

  const counts = findCounts(imports.map((item) => item.rankGain), rankChange).filter((list) => {
    if (!valueChange) return true;
    const total = imports.reduce((sum, item, index) => sum + (item.stat === valueChange.stat ? item.statGain * list[index] : 0), 0);
    return Math.abs(total - valueChange.amount) < 0.11;
  });
  if (counts.length === 0) return null;
  return imports.map((_, index) => counts.every((list) => list[index] > 0));
}