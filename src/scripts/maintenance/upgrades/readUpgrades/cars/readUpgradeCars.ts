import fs from 'fs';
import path from 'path';
import type { UpgradeCar } from '@/types/scripts/maintenance/upgrades';

const CARS_DIR = path.resolve('src/seeds/cars');

function findCarFolders(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  if (entries.some((entry) => entry.isFile() && entry.name === 'car.json')) return [dir];
  return entries.filter((entry) => entry.isDirectory()).flatMap((entry) => findCarFolders(path.join(dir, entry.name)));
}

export function readUpgradeCars(): UpgradeCar[] {
  return findCarFolders(CARS_DIR).flatMap((folder) => {
    const car = JSON.parse(fs.readFileSync(path.join(folder, 'car.json'), 'utf8')) as Record<string, unknown>;
    if (typeof car.normalizedKey !== 'string') return [];
    return [{ key: car.normalizedKey, name: `${car.brand} ${car.model}`, folder }];
  });
}