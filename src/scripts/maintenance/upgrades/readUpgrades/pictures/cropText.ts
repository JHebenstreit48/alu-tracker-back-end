import sharp from 'sharp';
import { toPixels } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/loadPicture';
import type { Box, Picture } from '@/types/scripts/maintenance/upgrades';

const SLANT = 0.2;
export const LESS_SLANT = 0.1;
const MARGIN = 30;
const WHITE_TEXT = 235;

function countLevels(gray: Buffer): number[] {
  const levels = new Array<number>(256).fill(0);
  for (const value of gray) levels[value] += 1;
  return levels;
}

function findMedian(levels: number[], total: number): number {
  let seen = 0;
  return levels.findIndex((count) => (seen += count) >= total / 2);
}

function findThreshold(levels: number[], total: number): number {
  const sum = levels.reduce((result, count, level) => result + count * level, 0);
  let darkCount = 0;
  let darkSum = 0;
  let best = 0;
  let threshold = 127;
  levels.forEach((count, level) => {
    darkCount += count;
    darkSum += count * level;
    const lightCount = total - darkCount;
    if (darkCount === 0 || lightCount === 0) return;
    const difference = darkSum / darkCount - (sum - darkSum) / lightCount;
    const spread = darkCount * lightCount * difference * difference;
    if (spread > best) {
      best = spread;
      threshold = level;
    }
  });
  return threshold;
}

async function finishCrop(gray: Buffer, width: number, height: number, background: number, slant: number): Promise<Buffer> {
  const straight = await sharp(gray, { raw: { width, height, channels: 1 } })
    .affine([[1, slant], [0, 1]], { background: { r: background, g: background, b: background } })
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const levels = countLevels(straight.data);
  const white = { r: 255, g: 255, b: 255 };
  return sharp(straight.data, { raw: { width: straight.info.width, height: straight.info.height, channels: 1 } })
    .threshold(findThreshold(levels, straight.data.length) + 1)
    .extend({ top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN, background: white })
    .png()
    .toBuffer();
}

export async function cropText(picture: Picture, box: Box, slant = SLANT): Promise<Buffer> {
  const area = toPixels(picture, box);
  const raw = { width: picture.width, height: picture.height, channels: 3 as const };
  const { data, info } = await sharp(picture.pixels, { raw })
    .extract(area)
    .greyscale()
    .resize({ width: area.width * 3, kernel: 'cubic' })
    .toColourspace('b-w')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const median = findMedian(countLevels(data), data.length);
  const isDark = median < 128;
  const gray = isDark ? data.map((value) => 255 - value) : data;
  return finishCrop(Buffer.from(gray), info.width, info.height, isDark ? 255 - median : median, slant);
}

export async function cropWhiteText(picture: Picture, box: Box): Promise<Buffer> {
  const area = toPixels(picture, box);
  const gray = Buffer.alloc(area.width * area.height, 255);
  for (let y = 0; y < area.height; y += 1) {
    for (let x = 0; x < area.width; x += 1) {
      const index = ((area.top + y) * picture.width + area.left + x) * 3;
      const lowest = Math.min(picture.pixels[index], picture.pixels[index + 1], picture.pixels[index + 2]);
      if (lowest > WHITE_TEXT) gray[y * area.width + x] = 0;
    }
  }
  return finishCrop(gray, area.width, area.height, 255, SLANT);
}