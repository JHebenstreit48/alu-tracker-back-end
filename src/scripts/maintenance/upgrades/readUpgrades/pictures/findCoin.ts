import { readColor } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/loadPicture';
import type { Box, Picture } from '@/types/scripts/maintenance/upgrades';

const COIN_TOP_ROWS = [3, 5, 7];
const TEXT_TOP = 8;
const TEXT_BOTTOM = 56;
const COIN_GAP = 3;

export function findPriceBox(picture: Picture, left: number, right: number, coinTop: number): Box | null {
  let coinEnd = 0;
  for (let x = left; x <= right; x += 1) {
    const isCoin = COIN_TOP_ROWS.some((row) => readColor(picture, x, coinTop + row).every((level) => level < 90));
    if (isCoin) coinEnd = x;
  }
  return coinEnd ? [coinEnd + COIN_GAP, coinTop + TEXT_TOP, right, coinTop + TEXT_BOTTOM] : null;
}