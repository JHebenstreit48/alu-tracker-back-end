import type { EnterReport, ImportDelta, NumbersByStat, StarFile } from '@/types/scripts/maintenance/upgrades';

type OldImportDelta = Partial<ImportDelta> & { rankByStat?: NumbersByStat; statByStat?: NumbersByStat };

export function renameImportKeys(files: StarFile<ImportDelta>[], report: EnterReport): void {
  for (const starFile of files) {
    const isOld = (entry: OldImportDelta): boolean => Boolean(entry.rankByStat && entry.statByStat && !entry.cardsAppliedByStat);
    if (!Array.isArray(starFile.entries) || !starFile.entries.some(isOld)) continue;
    starFile.entries = starFile.entries.map((entry) => {
      if (!isOld(entry)) return entry;
      const { rankByStat, statByStat, ...rest } = entry as OldImportDelta;
      return { ...rest, cardsAppliedByStat: rankByStat, statDeltaByStat: statByStat } as ImportDelta;
    });
    starFile.isChanged = true;
    report.filled.push(`deltas/imports/${starFile.star}star.json: names changed to cardsAppliedByStat and statDeltaByStat`);
  }
}