import fs from 'fs';
import path from 'path';
import { maxStarKeys, STAT_FIELDS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { formatStatsText } from '@/scripts/maintenance/mainStats/formatStatsText';
import type { CarTarget, StatRow } from '@/types/scripts/maintenance/mainStats';

const EMPTY_ROW: StatRow = { rank: '0', topSpeed: '0', acceleration: '0', handling: '0', nitro: '0' };

export function statsFileLevels(car: CarTarget): Record<string, string[]> {
  return { 'stock.json': ['stock'], 'maxStar.json': maxStarKeys(car.stars, car.carClass), 'gold.json': ['gold'] };
}

const levelPattern = (level: string): RegExp => new RegExp(`"${level}"\\s*:\\s*\\{[^{}]*\\}`);

function levelText(level: string, row: StatRow): string {
  const fields = STAT_FIELDS.map((field) => `    "${field}": ${row[field]}`);
  return `"${level}": {\n${fields.join(',\n')}\n  }`;
}

export function readStatsText(folder: string, file: string, levels: string[]): string {
  const full = path.join(folder, 'stats', file);
  if (fs.existsSync(full)) return fs.readFileSync(full, 'utf8');
  return `{\n${levels.map((level) => `  ${levelText(level, EMPTY_ROW)}`).join(',\n')}\n}`;
}

export function readLevel(text: string, level: string): StatRow | null {
  const section = levelPattern(level).exec(formatStatsText(text).text);
  if (!section) return null;
  const row = { ...EMPTY_ROW };
  for (const field of STAT_FIELDS) {
    row[field] = new RegExp(`"${field}"\\s*:\\s*(-?[\\d.]+)`).exec(section[0])?.[1] ?? '0';
  }
  return row;
}

export function setLevel(text: string, level: string, row: StatRow): string {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const block = levelText(level, row).replace(/\n/g, eol);
  if (levelPattern(level).test(text)) return text.replace(levelPattern(level), () => block);
  const end = text.lastIndexOf('}');
  const before = text.slice(0, end).trimEnd();
  const comma = before.endsWith('{') ? '' : ',';
  return `${before}${comma}${eol}  ${block}${eol}${text.slice(end)}`;
}

export const cleanText = (text: string): string => formatStatsText(text).text;