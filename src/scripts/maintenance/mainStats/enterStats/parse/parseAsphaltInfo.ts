import { toStatRow } from '@/scripts/maintenance/mainStats/enterStats/parse/normalizeStat';
import { starLevel } from '@/scripts/maintenance/mainStats/enterStats/parse/readRowHeader';
import type { ParsedRows } from '@/types/scripts/maintenance/mainStats';

const VALUE = /\d[\d.,]*|\?/g;
const STAT_LINE = /^(stock|[1-6])\s*(?:[★⭐🌟]\uFE0F?)?\s+(?=[\d?])/iu;

function readValues(text: string): string[] {
  return text.match(VALUE) ?? [];
}

function readRanks(lines: string[], stars: number): string[] {
  const start = lines.findIndex((line) => /^ranks\b/i.test(line));
  if (start < 0) return [];
  const values = readValues(lines.slice(start + 1).join(' ').replace(/[1-6]\s*[★⭐🌟]\uFE0F?/gu, ' '));
  return values.slice(-(stars + 1));
}

export function parseAsphaltInfo(rawLines: string[], stars: number): ParsedRows {
  const lines = rawLines.map((line) => line.trim());
  const ranks = readRanks(lines, stars);
  const result: ParsedRows = { rows: new Map(), skipped: [] };

  for (const line of lines) {
    if (/^ranks\b/i.test(line)) break;
    const start = STAT_LINE.exec(line);
    if (!start) continue;

    const count = start[1].toLowerCase() === 'stock' ? 0 : Number(start[1]);
    const level = count === 0 ? 'stock' : starLevel(count, stars);
    const [topSpeed, acceleration, handling, nitro] = readValues(line.slice(start[0].length));
    if (level === null || topSpeed === '?') continue;

    const row = toStatRow({ rank: ranks[count], topSpeed, acceleration, handling, nitro });
    if (typeof row === 'string') result.skipped.push(`${level} (${row})`);
    else result.rows.set(level, row);
  }

  return result;
}