import fs from 'fs';
import path from 'path';
import { readJson } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { isComplete, readMainStatsCars } from '@/scripts/diagnosing/mainStats/mainStatsCars';
import { buildDocument } from '@/scripts/maintenance/mainStats/enterStats/document/statsDocument';
import type { CarTarget } from '@/types/scripts/maintenance/mainStats';

const ROOT_DIR = path.resolve(__dirname, '../../../../../..');
const INPUT_DIR = path.join(ROOT_DIR, 'input');

export const SEEDS_DIR = path.join(ROOT_DIR, 'src/seeds/cars');
export const INPUT_FILE = path.join(INPUT_DIR, 'mainStats.txt');

export function readInputText(): string | null {
  return fs.existsSync(INPUT_FILE) ? fs.readFileSync(INPUT_FILE, 'utf8') : null;
}

export function writeInputCars(carTexts: string[]): void {
  fs.mkdirSync(INPUT_DIR, { recursive: true });
  fs.writeFileSync(INPUT_FILE, buildDocument(carTexts), 'utf8');
}

export function backUpInput(text: string): string {
  const folder = path.join(INPUT_DIR, 'history');
  const name = `mainStats-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.txt`;
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, name), text, 'utf8');
  return `input/history/${name}`;
}

export function findCarTargets(): Map<string, CarTarget> {
  const targets = new Map<string, CarTarget>();
  for (const car of readMainStatsCars(SEEDS_DIR)) {
    if (car.key === null) continue;
    const folder = path.join(SEEDS_DIR, car.folder);
    const stars = Number(readJson(path.join(folder, 'car.json'))?.stars ?? 0);
    const [, letter = '', brand = ''] = car.folder.split(/[\\/]/);
    const { key, name, carClass } = car;
    targets.set(key, { key, name, folder, stars, carClass, brand, letter, isComplete: isComplete(car) });
  }
  return targets;
}