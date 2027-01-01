import sharp from 'sharp';
import type { Box, Picture } from '@/types/scripts/maintenance/upgrades';

const LAYOUT_WIDTH = 2576;
const LAYOUT_RATIO = 2622 / 1206;

export async function loadPicture(file: string): Promise<Picture> {
  const { data, info } = await sharp(file)
    .rotate()
    .toColourspace('srgb')
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { pixels: data, width: info.width, height: info.height, scale: info.width / LAYOUT_WIDTH };
}

export function hasPhoneLayout(picture: Picture): boolean {
  return Math.abs(picture.width / picture.height - LAYOUT_RATIO) < 0.03;
}

export function toPixels(picture: Picture, box: Box): { left: number; top: number; width: number; height: number } {
  const [left, top, right, bottom] = box.map((value) => Math.round(value * picture.scale));
  return { left, top, width: right - left, height: bottom - top };
}

export function readColor(picture: Picture, x: number, y: number): [number, number, number] {
  const index = (Math.round(y * picture.scale) * picture.width + Math.round(x * picture.scale)) * 3;
  return [picture.pixels[index], picture.pixels[index + 1], picture.pixels[index + 2]];
}