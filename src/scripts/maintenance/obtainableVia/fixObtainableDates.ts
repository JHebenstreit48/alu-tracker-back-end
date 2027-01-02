import fs from 'fs';
import path from 'path';

import {
  readAllCarDates,
  writeMoves,
} from '@/scripts/maintenance/obtainableVia/obtainableDateFiles';

import { getGameDay } from '@/scripts/maintenance/obtainableVia/obtainableDateRules';

import {
  countMoves,
  formatLastMoved,
  formatMoves,
  formatOutOfDate,
  formatToConfirm,
} from '@/scripts/maintenance/obtainableVia/obtainableDatesReport';

const SEEDS_DIR = path.resolve(__dirname, '../../../seeds/cars');
const OUT_DIR = path.resolve(__dirname, '../../../../lists/obtainableVia');
const LIST = process.argv.includes('--list');
const DRY = process.argv.includes('--dry');

function writeFile(name: string, text: string): void {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, name), text, 'utf8');
  console.log(`Wrote lists/obtainableVia/${name}`);
}

function writeLists(gameDay: string): void {
  const cars = readAllCarDates(SEEDS_DIR, gameDay);
  writeFile('outOfDate.txt', formatOutOfDate(cars, gameDay));
  writeFile('toConfirm.txt', formatToConfirm(cars, gameDay));
}

function main(): void {
  const gameDay = getGameDay();
  const cars = readAllCarDates(SEEDS_DIR, gameDay);
  const outOfDate = cars.filter((car) => car.moves.length > 0);

  console.log(`Checked ${cars.length} cars · game day ${gameDay}`);
  console.log(`Out of date: ${countMoves(cars)}`);

  if (LIST) {
    writeLists(gameDay);
    return;
  }

  formatMoves(cars).forEach((line) => console.log(line));

  if (DRY) {
    console.log('\nDry run · nothing written');
    return;
  }

  outOfDate.forEach(writeMoves);
  console.log(`\nUpdated ${outOfDate.length} obtainableVia.json files`);
  if (outOfDate.length > 0) writeFile('lastMoved.txt', formatLastMoved(cars, gameDay));
  writeLists(gameDay);
}

main();