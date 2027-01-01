import fs from 'fs';
import path from 'path';
import { PICTURES_DIR } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findPictures';
import type { UpgradeCar } from '@/types/scripts/maintenance/upgrades';

const PICTURE_CARS_FILE = path.join(PICTURES_DIR, 'pictureCars.txt');

export function readPictureCars(cars: UpgradeCar[]): Map<number, UpgradeCar> {
  const pictureCars = new Map<number, UpgradeCar>();
  if (!fs.existsSync(PICTURE_CARS_FILE)) return pictureCars;

  for (const line of fs.readFileSync(PICTURE_CARS_FILE, 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue;
    const match = /^\s*(?:IMG_)?(\d+)(?:\.\w+)?\s*[=:]?\s*([a-z0-9_]+)\s*$/i.exec(line);
    const car = match ? cars.find((item) => item.key === match[2].toLowerCase()) : undefined;
    if (!match || !car) {
      console.log(`pictureCars.txt: cannot use "${line.trim()}", write it like 0184 = puritalia_berlinetta`);
      continue;
    }
    pictureCars.set(Number(match[1]), car);
  }
  return pictureCars;
}