import { cropText } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/cropText';
import type { TextReader } from '@/scripts/maintenance/upgrades/readUpgrades/screens/createTextReader';
import { GAIN_LETTERS, parseImportGains } from '@/scripts/maintenance/upgrades/readUpgrades/screens/parseNumbers';
import { readImportPrice } from '@/scripts/maintenance/upgrades/readUpgrades/screens/readPrices';
import type { Box, Picture, Rarity, Reading, StatName } from '@/types/scripts/maintenance/upgrades';

const FIRST_SLANTS = [0.1, 0.2, 0.15];
const EXTRA_SLANTS = [0, 0.05, 0.25];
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
  const readSlants = async (slants: number[]): Promise<void> => {
    for (const slant of slants) texts.push(await reader.read(await cropText(picture, GAINS_BOX, slant), GAIN_LETTERS));
  };
  const findReadings = () => texts.map(parseImportGains).filter((gains) => gains !== null);
  const countSame = (statGain: number, rankGain: number): number =>
    findReadings().filter((gains) => gains.statGain === statGain && gains.rankGain === rankGain).length;

  await readSlants(FIRST_SLANTS);
  const [first] = findReadings();
  const isSame = first && findReadings().length > 1 && countSame(first.statGain, first.rankGain) === findReadings().length;
  if (!isSame) await readSlants(EXTRA_SLANTS);

  const readings = findReadings();
  const best = isSame ? first : readings.find((gains) => countSame(gains.statGain, gains.rankGain) >= 5);
  if (!stat || readings.length < 2) return { kind: 'other', reason: `${rarity} import not readable: "${label}" "${texts.join('" or "')}"` };
  if (!best) return { kind: 'other', reason: `${rarity} ${stat} import not clear: "${[...new Set(texts)].join('" or "')}"` };

  const xpReadings = new Set(readings.map((gains) => gains.xp).filter((xp) => xp !== null));
  const xp = xpReadings.size === 1 ? [...xpReadings][0] : null;
  const { statGain, rankGain } = best;
  return { kind: 'import', rarity, stat, statGain, rankGain, xp, price: await readImportPrice(picture, reader) };
}