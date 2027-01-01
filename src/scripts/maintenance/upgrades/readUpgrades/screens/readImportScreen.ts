import { cropText, LESS_SLANT } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/cropText';
import type { TextReader } from '@/scripts/maintenance/upgrades/readUpgrades/screens/createTextReader';
import { GAIN_LETTERS, parseImportGains } from '@/scripts/maintenance/upgrades/readUpgrades/screens/parseNumbers';
import type { Box, Picture, Rarity, Reading, StatName } from '@/types/scripts/maintenance/upgrades';

const MIDDLE_SLANT = 0.15;
const LABEL_BOX: Box = [760, 682, 1700, 720];
const GAINS_BOX: Box = [840, 728, 1700, 788];

const LABELS: [RegExp, StatName][] = [
  [/SPEED/i, 'topSpeed'],
  [/ACCEL/i, 'acceleration'],
  [/HANDL/i, 'handling'],
  [/NITR/i, 'nitro'],
];

export async function readImportScreen(picture: Picture, reader: TextReader, rarity: Rarity): Promise<Reading> {
  const label = await reader.read(await cropText(picture, LABEL_BOX), '');
  const stat = LABELS.find(([pattern]) => pattern.test(label))?.[1];
  const texts: string[] = [];
  for (const slant of [LESS_SLANT, undefined, MIDDLE_SLANT]) {
    texts.push(await reader.read(await cropText(picture, GAINS_BOX, slant), GAIN_LETTERS));
  }

  const readings = texts.map(parseImportGains).filter((gains) => gains !== null);
  const [first] = readings;
  const isSame = readings.every((gains) => gains.statGain === first.statGain && gains.rankGain === first.rankGain);
  if (!stat || readings.length < 2) return { kind: 'other', reason: `${rarity} import not readable: "${label}" "${texts.join('" or "')}"` };
  if (!isSame) return { kind: 'other', reason: `${rarity} ${stat} import not clear: "${texts.join('" or "')}"` };
  return { kind: 'import', rarity, stat, ...first };
}