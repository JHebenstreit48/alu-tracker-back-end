import type { PSM } from 'tesseract.js';
import { cropText, cropWhiteText } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/cropText';
import { findPriceBox } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findCoin';
import { LINE, RAW_LINE, type TextReader } from '@/scripts/maintenance/upgrades/readUpgrades/screens/createTextReader';
import {
  GAIN_LETTERS, parsePrice, parseSlotTotal, parseXp, PRICE_LETTERS, SLOT_LETTERS,
} from '@/scripts/maintenance/upgrades/readUpgrades/screens/parseNumbers';
import type { Box, ImportSlots, Picture, Rarity } from '@/types/scripts/maintenance/upgrades';

const SLANTS = [0.1, 0.2, 0, 0.05];
const STAGE_XP_BOX: Box = [2130, 410, 2292, 456];
const SLOTS: [Rarity, number][] = [['uncommon', 977], ['rare', 1219], ['epic', 1461]];

const SLOT_ATTEMPTS: [slant: number, halfWidth: number, mode: PSM][] = [
  [0.2, 44, LINE],
  [0, 30, LINE],
  [0.1, 44, LINE],
  [0.3, 30, LINE],
  [0, 44, LINE],
  [0, 36, RAW_LINE],
];

async function readUntilSame(
  picture: Picture,
  reader: TextReader,
  box: Box,
  letters: string,
  parse: (text: string) => number | null,
): Promise<number | null> {
  const seen = new Set<number>();
  for (const slant of SLANTS) {
    const value = parse(await reader.read(await cropText(picture, box, slant), letters));
    if (value !== null && seen.has(value)) return value;
    if (value !== null) seen.add(value);
  }
  return null;
}

export async function readUpgradePrice(picture: Picture, reader: TextReader): Promise<{ price: number | null; xp: number | null }> {
  const box = findPriceBox(picture, 1900, 2240, 938);
  const price = box && (await readUntilSame(picture, reader, box, PRICE_LETTERS, parsePrice));
  return { price, xp: price && (await readUntilSame(picture, reader, STAGE_XP_BOX, GAIN_LETTERS, parseXp)) };
}

export async function readImportPrice(picture: Picture, reader: TextReader): Promise<number | null> {
  const box = findPriceBox(picture, 1420, 1800, 847);
  return box && readUntilSame(picture, reader, box, PRICE_LETTERS, parsePrice);
}

async function readSlotTotal(picture: Picture, reader: TextReader, center: number): Promise<number | null> {
  const white = await cropWhiteText(picture, [center - 44, 946, center + 44, 992]);
  const total = parseSlotTotal(await reader.read(white, SLOT_LETTERS));
  if (total !== null) return total;
  for (const [slant, halfWidth, mode] of SLOT_ATTEMPTS) {
    const image = await cropText(picture, [center - halfWidth, 950, center + halfWidth, 988], slant);
    const found = parseSlotTotal(await reader.read(image, SLOT_LETTERS, mode));
    if (found !== null) return found;
  }
  return null;
}

export async function readSlots(picture: Picture, reader: TextReader): Promise<ImportSlots> {
  const slots: ImportSlots = {};
  for (const [rarity, center] of SLOTS) {
    const total = await readSlotTotal(picture, reader, center);
    if (total !== null) slots[rarity] = total;
  }
  return slots;
}