import type { PSM } from 'tesseract.js';
import { cropText, cropWhiteText } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/cropText';
import { ROW_HEIGHT, STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import { LINE, RAW_LINE, type TextReader } from '@/scripts/maintenance/upgrades/readUpgrades/screens/createTextReader';
import {
  GAIN_LETTERS, parseRank, parseRankGain, parseStage, parseStatGain, parseValue,
  RANK_LETTERS, STAGE_LETTERS, VALUE_LETTERS,
} from '@/scripts/maintenance/upgrades/readUpgrades/screens/parseNumbers';
import type { Box, Picture, StageReading } from '@/types/scripts/maintenance/upgrades';

const NAME_BOXES: Box[] = [[455, 138, 1650, 186], [455, 186, 1650, 236]];
const STAGE_BOX: Box = [900, 455, 1125, 575];

async function readName(picture: Picture, reader: TextReader): Promise<string> {
  const lines: string[] = [];
  for (const box of NAME_BOXES) lines.push(await reader.read(await cropWhiteText(picture, box), ''));
  return lines.join(' ');
}

async function readStage(picture: Picture, reader: TextReader, rowTop: number): Promise<number | null> {
  const white = await cropWhiteText(picture, STAGE_BOX);
  const gray = await cropText(picture, STAGE_BOX);
  const small = await cropText(picture, [364, rowTop + 57, 408, rowTop + 87]);
  const attempts: [Buffer, PSM][] = [[white, LINE], [white, RAW_LINE], [gray, RAW_LINE], [gray, LINE], [small, LINE]];
  for (const [image, mode] of attempts) {
    const stage = parseStage(await reader.read(image, STAGE_LETTERS, mode));
    if (stage !== null) return stage;
  }
  return null;
}

export async function readStageScreen(
  picture: Picture,
  reader: TextReader,
  row: number,
  green: { left: number; right: number },
): Promise<StageReading> {
  const top = 352 + ROW_HEIGHT * row;
  const readBox = async (box: Box, letters: string): Promise<string> => reader.read(await cropText(picture, box), letters);

  return {
    kind: 'stage',
    nameText: await readName(picture, reader),
    stat: STATS[row],
    stage: await readStage(picture, reader, top),
    rank: parseRank(await readBox([green.right + 6, 212, green.right + 313, 264], RANK_LETTERS)),
    rankGain: parseRankGain(await readBox([green.left + 14, 185, green.right - 10, 255], GAIN_LETTERS)),
    statGain: parseStatGain(await readBox([608, top + 60, 692, top + 88], GAIN_LETTERS)),
    value: parseValue(await readBox([691, top + 30, 808, top + 92], VALUE_LETTERS)),
  };
}