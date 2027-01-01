import fs from 'fs';
import path from 'path';
import { createWorker, type PSM } from 'tesseract.js';

const CACHE_DIR = path.resolve('node_modules/.cache');
const PICTURE_DPI = '70';

export const LINE = '7' as PSM;
export const RAW_LINE = '13' as PSM;

export interface TextReader {
  read(image: Buffer, letters: string, mode?: PSM): Promise<string>;
  close(): Promise<void>;
}

export async function createTextReader(): Promise<TextReader> {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const worker = await createWorker('eng', 1, { cachePath: CACHE_DIR });
  await worker.setParameters({ user_defined_dpi: PICTURE_DPI });
  return {
    async read(image, letters, mode = LINE) {
      await worker.setParameters({ tessedit_char_whitelist: letters, tessedit_pageseg_mode: mode });
      const { data } = await worker.recognize(image);
      return data.text.replace(/\s+/g, ' ').trim();
    },
    async close() {
      await worker.terminate();
    },
  };
}