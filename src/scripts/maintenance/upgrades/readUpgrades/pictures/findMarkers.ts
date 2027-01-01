import { readColor } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/loadPicture';
import type { Picture, Rarity, StatName } from '@/types/scripts/maintenance/upgrades';

export const STATS: StatName[] = ['topSpeed', 'acceleration', 'handling', 'nitro'];

export const ROW_HEIGHT = 133;

function range(from: number, to: number, step: number): number[] {
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);
}

export function findRankGainBox(picture: Picture): { left: number; right: number } | null {
  const rows = range(172, 264, 4);
  const columns = range(1500, 2340, 1).filter((x) => {
    const green = rows.filter((y) => {
      const [red, greenLevel, blue] = readColor(picture, x, y);
      return greenLevel > 220 && blue < 60 && red > 150;
    });
    return green.length > rows.length * 0.3;
  });
  if (columns.length < 80) return null;
  return { left: columns[0], right: columns[columns.length - 1] };
}

export function findSelectedRow(picture: Picture): number {
  return STATS.findIndex((_, index) =>
    [360, 470].every((y) => readColor(picture, 600, y + ROW_HEIGHT * index).every((level) => level > 230)),
  );
}

export function findImportRarity(picture: Picture): Rarity | null {
  const [red, green, blue] = readColor(picture, 1288, 190);
  const highest = Math.max(red, green, blue);
  if (highest < 140 || highest - Math.min(red, green, blue) < 60) return null;
  if (blue === highest) return red > green + 20 ? 'rare' : 'uncommon';
  return red === highest && blue < green ? 'epic' : null;
}

export function findRankEnd(picture: Picture): number {
  const hasNoOverclock = [2240, 2320].every((x) => readColor(picture, x, 176).every((level) => level > 230));
  return hasNoOverclock ? 2226 : 2122;
}

export function isStageEleven(picture: Picture): boolean {
  const columns = range(900, 1125, 1).filter((x) =>
    range(480, 555, 5).some((y) => readColor(picture, x, y).every((level) => level > 235)),
  );
  const width = columns.length ? columns[columns.length - 1] - columns[0] : 0;
  return width > 70 && width < 100;
}