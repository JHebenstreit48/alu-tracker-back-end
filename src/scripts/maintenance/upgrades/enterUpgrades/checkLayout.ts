import path from 'path';
import type { StarFile } from '@/types/scripts/maintenance/upgrades';

export function findWrongLayout<Entry extends object>(folder: string, files: StarFile<Entry>[], keys: string[]): string[] {
  return files.flatMap(({ file, entries }) => {
    const name = path.relative(folder, file).replace(/\\/g, '/');
    if (!Array.isArray(entries)) return [`${name}: is not a list, it has ${Object.keys(entries).join(', ')}`];
    return entries.flatMap((entry, index) => {
      const missing = keys.filter((key) => !(key in entry));
      return missing.length ? [`${name} entry ${index + 1}: no ${missing.join(', ')} (it has ${Object.keys(entry).join(', ')})`] : [];
    });
  });
}