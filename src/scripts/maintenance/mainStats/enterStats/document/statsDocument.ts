import { splitSourceNames } from '@/scripts/maintenance/mainStats/enterStats/sources/approvedSources';
import type { InputCar } from '@/types/scripts/maintenance/mainStats';

const GUIDE = [
  'MAIN STATS INPUT',
  '',
  '1. Put the normalizedKey after the three equals signs.',
  '2. Paste the stats under the site they came from (Overclock off, km/h).',
  '   Or type a row: rank, top speed, acceleration, handling, nitro.',
  '     stock: 1954 322 73 39.83 28.55',
  '   Row names match the JSON: stock, oneStar, twoStar, threeStar, fourStar, fiveStar, sixStar, gold',
  '   The top star is the No EIP row. gold is the site\'s highest star row.',
  '3. npm run enter:main-stats:dry  shows what will change.',
  '4. npm run enter:main-stats      saves it and clears the finished cars.',
  '',
  'Labels: [A9 Garage] [ASEC] [MEI] [asphalt9.info] [In game] [Nox Fury Patch Notes Video]',
  'Optional lines under the key:',
  '  sources: Asphalt Fandom Wiki, Discord',
  '  use: ASEC',
].join('\n');

const LABEL = /^\[([^\]]*[a-z][^\]]*)\]$/i;

export function emptyCarText(key: string): string {
  return [`=== ${key}`, 'sources:', '[A9 Garage]', '', '[ASEC]', ''].join('\n');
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