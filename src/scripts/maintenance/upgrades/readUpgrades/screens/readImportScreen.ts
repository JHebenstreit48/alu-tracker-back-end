import { cropText, LESS_SLANT } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/cropText';
import type { TextReader } from '@/scripts/maintenance/upgrades/readUpgrades/screens/createTextReader';
import { GAIN_LETTERS, parseImportGains } from '@/scripts/maintenance/upgrades/readUpgrades/screens/parseNumbers';
import type { Box, Picture, Rarity, Reading, StatName } from '@/types/scripts/maintenance/upgrades';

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
  const text = await reader.read(await cropText(picture, GAINS_BOX, LESS_SLANT), GAIN_LETTERS);
  const secondText = await reader.read(await cropText(picture, GAINS_BOX), GAIN_LETTERS);
  const stat = LABELS.find(([pattern]) => pattern.test(label))?.[1];
  const gains = parseImportGains(text);
  const second = parseImportGains(secondText);
  if (!stat || !gains || !second) return { kind: 'other', reason: `${rarity} import not readable: "${label}" "${text}"` };
  if (gains.statGain !== second.statGain || gains.rankGain !== second.rankGain) {
    return { kind: 'other', reason: `${rarity} ${stat} import not clear: "${text}" or "${secondText}"` };
  }
  return { kind: 'import', rarity, stat, ...gains };
}