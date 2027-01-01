import fs from 'fs';
import os from 'os';
import path from 'path';
import { PICTURES_DIR } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findPictures';
import { createTextReader, type TextReader } from '@/scripts/maintenance/upgrades/readUpgrades/screens/createTextReader';
import { readPicture } from '@/scripts/maintenance/upgrades/readUpgrades/screens/readPicture';
import type { PictureReading, Reading } from '@/types/scripts/maintenance/upgrades';

const SAVED_FILE = path.join(PICTURES_DIR, 'readings.json');
const SAVED_VERSION = 1;
const SAVE_EVERY = 25;

interface SavedReadings {
  version: number;
  readings: Record<string, Reading>;
}

function loadSaved(): Record<string, Reading> {
  if (!fs.existsSync(SAVED_FILE)) return {};
  try {
    const saved = JSON.parse(fs.readFileSync(SAVED_FILE, 'utf8')) as SavedReadings;
    return saved.version === SAVED_VERSION ? saved.readings : {};
  } catch {
    return {};
  }
}

function writeSaved(readings: Record<string, Reading>): void {
  fs.writeFileSync(SAVED_FILE, JSON.stringify({ version: SAVED_VERSION, readings }));
}

function savedName(file: string): string {
  const { size, mtimeMs } = fs.statSync(file);
  return `${path.basename(file)}|${size}|${Math.round(mtimeMs)}`;
}

async function readOne(file: string, reader: TextReader): Promise<Reading> {
  try {
    return await readPicture(file, reader);
  } catch (error) {
    return { kind: 'other', reason: `could not open: ${(error as Error).message}` };
  }
}

export async function readAllPictures(files: string[], readAgain: boolean): Promise<PictureReading[]> {
  const saved = loadSaved();
  const names = new Map(files.map((file) => [file, savedName(file)]));
  const waiting = files.filter((file) => readAgain || !saved[names.get(file)!]);
  console.log(`Pictures: ${files.length} · already read: ${files.length - waiting.length} · to read: ${waiting.length}`);

  let next = 0;
  let done = 0;
  const work = async (): Promise<void> => {
    const reader = await createTextReader();
    while (next < waiting.length) {
      const file = waiting[next++];
      saved[names.get(file)!] = await readOne(file, reader);
      done += 1;
      if (done % SAVE_EVERY === 0) {
        writeSaved(saved);
        console.log(`  ${done} of ${waiting.length}`);
      }
    }
    await reader.close();
  };

  const workers = Math.min(waiting.length, Math.max(1, Math.min(4, os.cpus().length - 1)));
  await Promise.all(Array.from({ length: workers }, work));
  if (waiting.length) writeSaved(saved);
  return files.map((file) => ({ file: path.basename(file), reading: saved[names.get(file)!] }));
}