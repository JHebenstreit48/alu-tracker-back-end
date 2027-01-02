import fs from 'fs';
import path from 'path';

export const PICTURES_DIR = path.resolve('input/screenshots');

const PHONE_PICTURE = /^IMG_E?(\d+)\.(png|jpe?g)$/i;

export interface PictureFilters {
  folder: string;
  from: number;
  to: number;
}

function readOption(args: string[], name: string): string {
  return args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3).trim() ?? '';
}

export function readPictureFilters(args: string[]): PictureFilters {
  const range = readOption(args, 'pictures');
  const match = /^(\d+)(?:-(\d+))?$/.exec(range);
  if (range && !match) throw new Error('Use --pictures=3285-3304');
  return {
    folder: readOption(args, 'folder'),
    from: match ? Number(match[1]) : 0,
    to: match ? Number(match[2] ?? match[1]) : Number.POSITIVE_INFINITY,
  };
}

export function pictureNumber(file: string): number {
  return Number(PHONE_PICTURE.exec(path.basename(file))?.[1] ?? -1);
}

function listFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const full = path.join(dir, item.name);
    return item.isDirectory() ? listFiles(full) : [full];
  });
}

export function findPictures(filters: PictureFilters): string[] {
  const dir = path.resolve(PICTURES_DIR, filters.folder);
  if (!fs.existsSync(dir)) throw new Error(`Folder not found: ${dir}`);
  return listFiles(dir)
    .filter((file) => {
      const number = pictureNumber(file);
      return number >= 0 && number >= filters.from && number <= filters.to;
    })
    .sort((a, b) => {
      const folders = path.dirname(a).localeCompare(path.dirname(b));
      return folders || pictureNumber(a) - pictureNumber(b) || a.localeCompare(b);
    });
}