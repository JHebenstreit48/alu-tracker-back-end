import fs from 'fs';
import path from 'path';

import {
  readAllCarDates,
  writeMoves,
} from '@/scripts/maintenance/obtainableVia/obtainableDateFiles';

import { getGameDay } from '@/scripts/maintenance/obtainableVia/obtainableDateRules';

import {
  countMoves,
  formatMoves,
  formatReport,
} from '@/scripts/maintenance/obtainableVia/obtainableDatesReport';

const SEEDS_DIR = path.resolve(__dirname, '../../../seeds/cars');
const OUT_DIR = path.resolve(__dirname, '../../../../lists/obtainableVia');
const OUT_FILE = path.join(OUT_DIR, 'outOfDate.txt');
const LIST = process.argv.includes('--list');
const DRY = process.argv.includes('--dry');

function writeList(gameDay: string): void {
  const report = formatReport(readAllCarDates(SEEDS_DIR, gameDay), gameDay);
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, report, 'utf8');
  console.log('Wrote lists/obtainableVia/outOfDate.txt');
}

function main(): void {
  const gameDay = getGameDay();
  const cars = readAllCarDates(SEEDS_DIR, gameDay);

  console.log(`Checked ${cars.length} cars · game day ${gameDay}`);
  console.log(`Out of date: ${countMoves(cars)}`);

  if (LIST) {
    writeList(gameDay);
    return;
  }

  formatMoves(cars).forEach((line) => console.log(line));

  if (DRY) {
    console.log('\nDry run · nothing written');
    return;
  }

  const outOfDate = cars.filter((car) => car.moves.length > 0);
  outOfDate.forEach(writeMoves);
  console.log(`\nUpdated ${outOfDate.length} obtainableVia.json files`);
  writeList(gameDay);
}

main();