import fs from 'fs';
import path from 'path';
import type { StarFile } from '@/types/scripts/maintenance/upgrades';

const DECIMAL_KEYS = ['topSpeed', 'acceleration', 'handling', 'nitro'];
const WHOLE_PARENTS = ['rankByStat', 'cardsAppliedByStat', 'uncommon', 'rare', 'epic'];

export function readJson<Data>(file: string): Data | null {
  return fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Data) : null;
}

export function readStarFiles<Entry>(folder: string): StarFile<Entry>[] {
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((name) => /^\dstar\.json$/.test(name))
    .sort()
    .map((name) => {
      const file = path.join(folder, name);
      return { file, star: Number(name[0]), entries: readJson<Entry[]>(file) ?? [], isChanged: false };
    });
}

function markDecimals(value: unknown, parent = ''): unknown {
  if (Array.isArray(value)) return value.map((item) => markDecimals(item));
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => {
      const hasDecimals = typeof item === 'number' && item !== 0 && DECIMAL_KEYS.includes(key) && !WHOLE_PARENTS.includes(parent);
      return [key, hasDecimals ? `#${item.toFixed(2)}` : markDecimals(item, key)];
    }),
  );
}

export function writeJson(file: string, data: unknown): void {
  const text = JSON.stringify(markDecimals(data), null, 2).replace(/"#([\d.]+)"/g, '$1');
  const usesWindowsLines = fs.readFileSync(file, 'utf8').includes('\r\n');
  fs.writeFileSync(file, usesWindowsLines ? text.replace(/\n/g, '\r\n') : text);
}

export function writeStarFile<Entry>({ file, entries }: StarFile<Entry>): void {
  writeJson(file, entries);
}