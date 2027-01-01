import type { UpgradeCar } from '@/types/scripts/maintenance/upgrades';

const CLOSE_ENOUGH = 0.8;
const CLEAR_LEAD = 0.03;

function simplify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]/g, '');
}

function countChanges(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const swap = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);
      current.push(Math.min(previous[j] + 1, current[j - 1] + 1, swap));
    }
    previous = current;
  }
  return previous[b.length];
}

export function createCarMatcher(cars: UpgradeCar[]): (text: string) => UpgradeCar | null {
  const names = cars.map((car) => ({ car, name: simplify(car.name) }));
  const known = new Map<string, UpgradeCar | null>();

  const findCar = (text: string): UpgradeCar | null => {
    const exact = names.find((entry) => entry.name === text);
    if (exact) return exact.car;
    const [best, second] = names
      .map(({ car, name }) => ({ car, score: 1 - countChanges(text, name) / Math.max(text.length, name.length, 1) }))
      .sort((a, b) => b.score - a.score);
    if (!best || best.score < CLOSE_ENOUGH) return null;
    return !second || best.score - second.score >= CLEAR_LEAD ? best.car : null;
  };

  return (text) => {
    const simple = simplify(text);
    if (!known.has(simple)) known.set(simple, findCar(simple));
    return known.get(simple) ?? null;
  };
}