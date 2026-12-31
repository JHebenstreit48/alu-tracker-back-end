import { STAR_KEYS, STAT_FIELDS } from '@/scripts/diagnosing/mainStats/mainStatsChecks';
import { MAIN_SOURCES, PROOF_SOURCES } from '@/scripts/maintenance/mainStats/enterStats/sources/approvedSources';
import type { ComparedStats, SourceRows, StatRow } from '@/types/scripts/maintenance/mainStats';

interface Candidate {
  source: string;
  row: StatRow;
}

const isSame = (a: StatRow, b: StatRow): boolean => STAT_FIELDS.every((field) => a[field] === b[field]);

const allSame = (list: Candidate[]): boolean => list.every((item) => isSame(item.row, list[0].row));

function pickRow(candidates: Candidate[], use: string | null): Candidate | null {
  const chosen = candidates.find((item) => item.source === use);
  if (chosen) return chosen;

  const proof = candidates.filter((item) => PROOF_SOURCES.includes(item.source));
  if (proof.length) return allSame(proof) ? proof[0] : null;

  const main = candidates.filter((item) => MAIN_SOURCES.includes(item.source));
  const others = candidates.filter((item) => !MAIN_SOURCES.includes(item.source));
  if (main.length === 0) return allSame(others) ? others[0] : null;
  if (allSame(main)) return main[0];

  const backed = main.filter((item) => others.some((other) => isSame(other.row, item.row)));
  return backed.length === 1 ? backed[0] : null;
}

function describeDifferences(candidates: Candidate[]): string {
  return STAT_FIELDS.filter((field) => new Set(candidates.map((item) => item.row[field])).size > 1)
    .map((field) => `${field} ${candidates.map((item) => `${item.source} ${item.row[field]}`).join(' / ')}`)
    .join('; ');
}

export function compareSources(sourceRows: SourceRows[], use: string | null): ComparedStats {
  const result: ComparedStats = { rows: new Map(), notes: [], conflicts: [] };
  const single = new Map<string, string[]>();

  for (const level of ['stock', ...STAR_KEYS, 'gold']) {
    const candidates = sourceRows.flatMap(({ source, rows }) => {
      const row = rows.get(level);
      return row ? [{ source, row }] : [];
    });
    if (candidates.length === 0) continue;

    const picked = pickRow(candidates, use);
    if (!picked) {
      result.conflicts.push(`${level}: ${describeDifferences(candidates)}`);
      continue;
    }
    result.rows.set(level, picked.row);
    if (candidates.length === 1) single.set(picked.source, [...(single.get(picked.source) ?? []), level]);
    else if (!allSame(candidates)) {
      result.notes.push(`${level}: used ${picked.source} (${describeDifferences(candidates)})`);
    }
  }

  for (const [source, levels] of single) {
    const isEveryRow = levels.length === result.rows.size;
    if (!PROOF_SOURCES.includes(source)) result.notes.push(`single source: ${source} (${isEveryRow ? 'all rows' : levels.join(', ')})`);
  }
  return result;
}