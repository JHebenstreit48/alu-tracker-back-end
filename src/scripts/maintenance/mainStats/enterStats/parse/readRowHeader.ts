import { STAR_KEYS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';

export interface RowHeader {
  level: string | null;
  hasPlainNumbers: boolean;
  rest: string;
}

const NO_EIP = /^(?:max\W*)?(?:no\s*eips?|w\/o\s*epics)/i;
const ORDINAL = /^([1-6])\s*(?:st|nd|rd|th)(?![a-z])/i;
const STAR_ICONS = /^(?:[★⭐🌟]\uFE0F?\s*)+/u;

export function starLevel(count: number, stars: number): string | null {
  if (count > stars) return null;
  return count === stars ? 'gold' : STAR_KEYS[count - 1];
}

function nextLevel(previous: string | null, stars: number): string | null {
  if (previous === null) return 'stock';
  const order = ['stock', ...STAR_KEYS.slice(0, stars), 'gold'];
  return order[order.indexOf(previous) + 1] ?? null;
}

export function readRowHeader(line: string, stars: number, previous: string | null): RowHeader | null {
  const stock = /^stock\b/i.exec(line);
  if (stock) return { level: 'stock', hasPlainNumbers: true, rest: line.slice(stock[0].length) };

  const gold = /^gold\b/i.exec(line);
  if (gold) return { level: 'gold', hasPlainNumbers: true, rest: line.slice(gold[0].length) };

  const noEip = NO_EIP.exec(line);
  if (noEip) return { level: STAR_KEYS[stars - 1], hasPlainNumbers: true, rest: line.slice(noEip[0].length) };

  const ordinal = ORDINAL.exec(line);
  if (ordinal) {
    return { level: starLevel(Number(ordinal[1]), stars), hasPlainNumbers: true, rest: line.slice(ordinal[0].length) };
  }

  const icons = STAR_ICONS.exec(line);
  if (icons) {
    const count = (icons[0].match(/[★⭐🌟]/gu) ?? []).length;
    const rest = line.slice(icons[0].length);
    return { level: starLevel(count, stars), hasPlainNumbers: /^\[/.test(rest), rest };
  }

  if (/^\[\d+\]$/.test(line)) return { level: nextLevel(previous, stars), hasPlainNumbers: true, rest: line };
  return null;
}