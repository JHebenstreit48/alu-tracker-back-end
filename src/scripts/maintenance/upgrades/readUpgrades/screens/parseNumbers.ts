const DIGITS = '0123456789';

export const RANK_LETTERS = `${DIGITS},/`;
export const GAIN_LETTERS = `+.,${DIGITS}`;
export const VALUE_LETTERS = `${DIGITS}.`;
export const STAGE_LETTERS = DIGITS;

const MAX_STAGE = 13;

export function parseRank(text: string): number | null {
  const match = /^(\d{1,2}),?(\d{3})\/\d{1,2},?\d{3}$/.exec(text.replace(/\s/g, ''));
  return match ? Number(match[1] + match[2]) : null;
}

export function parseRankGain(text: string): number | null {
  const match = /^\+?(\d{1,3})$/.exec(text.replace(/\s/g, ''));
  return match && Number(match[1]) > 0 ? Number(match[1]) : null;
}

export function parseStatGain(text: string): number | null {
  const match = /^\+?(\d{1,2}\.\d{2})$/.exec(text.replace(/\s/g, ''));
  return match && Number(match[1]) > 0 ? Number(match[1]) : null;
}

export function parseValue(text: string): number | null {
  const clean = text.replace(/\s/g, '').replace(/^\.+|\.+$/g, '');
  return /^(\d{3}\.\d|\d{2}\.\d{2})$/.test(clean) ? Number(clean) : null;
}

export function parseStage(text: string): number | null {
  return /^\d{2}$/.test(text) && Number(text) <= MAX_STAGE ? Number(text) : null;
}

export function parseImportGains(text: string): { statGain: number; rankGain: number } | null {
  const match = /^\+?(\d{1,2}\.\d{2})\s*\+\s*(\d{1,3})\s*\+/.exec(text);
  return match ? { statGain: Number(match[1]), rankGain: Number(match[2]) } : null;
}