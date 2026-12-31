import type { MainStatsCar } from '@/scripts/diagnosing/mainStats/mainStatsCars';
import { readLevel } from '@/scripts/maintenance/mainStats/enterStats/save/statsFileText';

const EXTRA_STAR = /,\s*"threeStar"\s*:\s*\{[^{}]*\}/;

export const hasExtraStar = (car: MainStatsCar): boolean =>
  car.carClass === 'D' && car.result.details.includes('maxStar unexpected key: threeStar');

export function removeExtraStar(maxStarText: string, goldText: string): string | null {
  const threeStar = Object.values(readLevel(maxStarText, 'threeStar') ?? {});
  const gold = Object.values(readLevel(goldText, 'gold') ?? {});
  const isEmpty = threeStar.every((value) => Number(value) === 0);
  const isSameAsGold = threeStar.join() === gold.join();
  return isEmpty || isSameAsGold ? maxStarText.replace(EXTRA_STAR, '') : null;
}