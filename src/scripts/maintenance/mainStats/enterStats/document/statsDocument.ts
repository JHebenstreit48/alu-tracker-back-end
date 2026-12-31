import { STAR_KEYS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { splitSourceNames } from '@/scripts/maintenance/mainStats/enterStats/sources/approvedSources';
import type { InputCar } from '@/types/scripts/maintenance/mainStats';

const GUIDE = [
  'MAIN STATS INPUT',
  '',
  '1. Put the normalizedKey after the three equals signs.',
  '2. Fill in the rows up to the max stars of the car and leave the rest empty.',
  '   Order: rank, top speed, acceleration, handling, nitro (Overclock off, km/h).',
  '     stock: 1954, 322.0, 73.00, 39.83, 28.55   (commas are optional)',
  '   The top star is the No EIP row. gold is the highest star row on the site.',
  '   3 star Class D cars have no Epic Import Parts, so stop at twoStar and fill in gold.',
  '   Or paste the stats straight from the site under its label.',
  '3. npm run enter:main-stats:dry  shows what will change.',
  '4. npm run enter:main-stats      saves it and clears the finished cars.',
  '5. For more cars, copy a whole block from === down to the last gold row.',
  '',
  'Labels: [A9 Garage] [ASEC] [MEI] [asphalt9.info] [In game] [Nox Fury Patch Notes Video]',
  'Optional lines under the key:',
  '  sources: Asphalt Fandom Wiki, Discord',
  '  use: ASEC',
].join('\n');

const LABEL = /^\[([^\]]*[a-z][^\]]*)\]$/i;

const EMPTY_ROW = new RegExp(`^(stock|${STAR_KEYS.join('|')}|noEip|gold)\\s*:$`, 'i');

export function emptyCarText(key: string, starKeys: string[] = STAR_KEYS): string {
  const rows = ['stock', ...starKeys, 'gold'].map((name) => `${name}:`);
  return [`=== ${key}`, 'sources:', '[A9 Garage]', ...rows, '', '[ASEC]', ...rows].join('\n');
}

export function buildDocument(carTexts: string[]): string {
  const cars = carTexts.length ? carTexts : [emptyCarText('')];
  return [GUIDE, ...cars.map((text) => text.trimEnd())].join('\n\n');
}

function readCar(text: string): InputCar {
  const [first, ...lines] = text.split('\n');
  const car: InputCar = { key: first.replace(/^===/, '').trim(), sources: [], use: null, blocks: [], text };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (EMPTY_ROW.test(line)) continue;
    const setting = /^(sources|use)\s*:\s*(.*)$/i.exec(line);
    const label = LABEL.exec(line);
    if (setting && setting[1].toLowerCase() === 'use') car.use = setting[2].trim() || null;
    else if (setting) car.sources.push(...splitSourceNames(setting[2]));
    else if (label) car.blocks.push({ label: label[1].trim(), lines: [] });
    else if (line && car.blocks.length) car.blocks[car.blocks.length - 1].lines.push(line);
    else if (line) car.blocks.push({ label: '', lines: [line] });
  }

  return car;
}

export function readDocument(text: string): InputCar[] {
  return text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .split(/^(?====)/m)
    .filter((part) => part.startsWith('==='))
    .map(readCar);
}

export const hasStats = (car: InputCar): boolean => car.blocks.some((block) => block.lines.length > 0);