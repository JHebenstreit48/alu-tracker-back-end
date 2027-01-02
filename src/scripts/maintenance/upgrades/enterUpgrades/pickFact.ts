import type { CarResult, EnterReport } from '@/types/scripts/maintenance/upgrades';

const MOST_PICTURES = 4;

export interface Fact {
  value: number;
  files: string[];
}

export function formatPictures(files: string[]): string {
  const names = files.map((file) => file.replace(/\.\w+$/, ''));
  const more = names.length - MOST_PICTURES;
  return `${names.slice(0, MOST_PICTURES).join(', ')}${more > 0 ? ` and ${more} more` : ''}`;
}

export function pickFact(result: CarResult, name: string, label: string, report: EnterReport): Fact | null {
  const found = [...(result.facts.get(name) ?? [])]
    .map(([value, files]) => ({ value, files }))
    .sort((a, b) => b.files.length - a.files.length);
  if (found.length === 0) return null;
  const others = found.slice(1).reduce((total, fact) => total + fact.files.length, 0);
  if (others * 3 <= found[0].files.length) return found[0];
  const line = `${label}: pictures disagree, ${found.map(({ value, files }) => `${value} (${formatPictures(files)})`).join(' or ')}`;
  if (!report.notSaved.includes(line)) report.notSaved.push(line);
  return null;
}