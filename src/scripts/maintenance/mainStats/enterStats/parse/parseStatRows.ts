import { STAR_KEYS, STAT_FIELDS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { toStatRow } from '@/scripts/maintenance/mainStats/enterStats/parse/normalizeStat';
import { readRowHeader } from '@/scripts/maintenance/mainStats/enterStats/parse/readRowHeader';
import type { ParsedRows, StatField, StatRow } from '@/types/scripts/maintenance/mainStats';

type DraftRow = Partial<StatRow>;

const TYPED_ROW = /^(stock|oneStar|twoStar|threeStar|fourStar|fiveStar|sixStar|noEip|gold)\s*:\s*(.*)$/i;
const NAMED_VALUE = /(rank|top\s?speed|acceleration|handling|nitro)\s*:\s*(\d+(?:[.,]\d+)*|\?)/gi;
const NUMBER = /\d+(?:[.,]\d+)*|\?/g;
const TYPED_NUMBER = /\d+(?:\.\d+)?|\?/g;

function toField(name: string): StatField {
  const lower = name.toLowerCase().replace(/\s/g, '');
  return STAT_FIELDS.find((field) => field.toLowerCase() === lower) ?? 'rank';
}

const isEmpty = (row: DraftRow | undefined): boolean => !row || Object.keys(row).length === 0;

function addNumbers(row: DraftRow, text: string): void {
  for (const [value] of text.matchAll(NUMBER)) {
    const field = STAT_FIELDS.find((name) => row[name] === undefined);
    if (field) row[field] = value;
  }
}

function readTypedRow(text: string): DraftRow | string {
  const values = text.match(TYPED_NUMBER) ?? [];
  if (values.length !== STAT_FIELDS.length) {
    return `${values.length} numbers, expected ${STAT_FIELDS.length}, use commas only between numbers`;
  }
  return Object.fromEntries(STAT_FIELDS.map((field, index) => [field, values[index]]));
}

function toTypedLevel(name: string, stars: number): string {
  if (name.toLowerCase() === 'noeip') return STAR_KEYS[stars - 1];
  return ['stock', 'gold', ...STAR_KEYS].find((level) => level.toLowerCase() === name.toLowerCase()) ?? name;
}

function finishRows(drafts: Map<string, DraftRow>, skipped: string[]): ParsedRows {
  const result: ParsedRows = { rows: new Map(), skipped };
  for (const [level, draft] of drafts) {
    if (isEmpty(draft)) continue;
    const row = toStatRow(draft);
    if (typeof row === 'string') result.skipped.push(`${level} (${row})`);
    else result.rows.set(level, row);
  }
  return result;
}

export function parseStatRows(lines: string[], stars: number): ParsedRows {
  const drafts = new Map<string, DraftRow>();
  const skipped: string[] = [];
  let level: string | null = null;
  let current: DraftRow | null = null;
  let hasPlainNumbers = false;

  for (const rawLine of lines) {
    const line = rawLine.replace(/\([^)]*\)|✓|✔|confirmed/gi, ' ').trim();
    const typed = TYPED_ROW.exec(line);
    if (typed) {
      const typedLevel = toTypedLevel(typed[1], stars);
      const row = readTypedRow(typed[2]);
      if (typeof row === 'string') skipped.push(`${typedLevel} (${row})`);
      else drafts.set(typedLevel, row);
      current = null;
      continue;
    }

    const header = readRowHeader(line, stars, level);
    const isStockWaiting = level === 'stock' && current !== null && isEmpty(current);
    if (header && !(isStockWaiting && !header.hasPlainNumbers)) {
      level = header.level;
      hasPlainNumbers = header.hasPlainNumbers;
      current = level !== null && isEmpty(drafts.get(level)) ? {} : null;
      if (level !== null && current) drafts.set(level, current);
    }
    if (!current) continue;

    const named = [...line.matchAll(NAMED_VALUE)];
    for (const [, name, value] of named) current[toField(name)] ??= value;
    if (!named.length && hasPlainNumbers) addNumbers(current, header ? header.rest : line);
  }

  return finishRows(drafts, skipped);
}