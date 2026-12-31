import { CAR_CLASSES } from '@/scripts/diagnosing/mainStats/mainStatsCars';
import type { CarFilters, CarTarget } from '@/types/scripts/maintenance/mainStats';

const FILTER_NAMES = ['keys', 'class', 'brand', 'letter', 'stars'] as const;

const simplify = (text: string): string =>
  text
    .normalize('NFD')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '');

const splitValues = (text: string): string[] => text.split(',').map(simplify).filter(Boolean);

function readPlainValue(filters: CarFilters, value: string): void {
  const isClass = CAR_CLASSES.some((carClass) => carClass.toLowerCase() === value);
  filters[isClass ? 'class' : 'keys'].push(value);
}

export function readFilters(args: string[]): CarFilters {
  const filters: CarFilters = { keys: [], class: [], brand: [], letter: [], stars: [] };

  for (const arg of args.filter((value) => value !== '--dry')) {
    if (!arg.startsWith('--')) {
      splitValues(arg).forEach((value) => readPlainValue(filters, value));
      continue;
    }
    const [name, ...rest] = arg.slice(2).split('=');
    const filter = FILTER_NAMES.find((item) => item === name);
    const values = splitValues(rest.join('='));
    if (!filter || values.length === 0) {
      throw new Error(`Unknown filter ${arg}. Use --keys= --class= --brand= --letter= --stars=`);
    }
    filters[filter].push(...values);
  }

  return filters;
}

export const hasFilters = (filters: CarFilters): boolean => FILTER_NAMES.some((name) => filters[name].length > 0);

export function matchesFilters(car: CarTarget, filters: CarFilters): boolean {
  const values = { keys: car.key, class: car.carClass, brand: car.brand, letter: car.letter, stars: String(car.stars) };
  return FILTER_NAMES.every((name) => filters[name].length === 0 || filters[name].includes(simplify(values[name])));
}

export function findUnknownKeys(filters: CarFilters, cars: Map<string, CarTarget>): string[] {
  return filters.keys.filter((key) => !cars.has(key));
}