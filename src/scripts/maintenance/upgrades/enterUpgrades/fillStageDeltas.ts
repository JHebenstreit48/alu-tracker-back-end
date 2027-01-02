import { fillGains } from '@/scripts/maintenance/upgrades/enterUpgrades/fillGains';
import { pickGains } from '@/scripts/maintenance/upgrades/enterUpgrades/pickGains';
import type { CarResult, EnterOptions, EnterReport, StageDelta, StarFile } from '@/types/scripts/maintenance/upgrades';

export function fillStageDeltas(
  result: CarResult,
  files: StarFile<StageDelta>[],
  options: EnterOptions,
  report: EnterReport,
): void {
  for (const [stage, gains] of [...result.stages].sort(([a], [b]) => a - b)) {
    const starFile = files.find((item) => item.entries.some((entry) => entry.stage === stage));
    const entry = starFile?.entries.find((item) => item.stage === stage);
    if (!starFile || !entry) {
      report.notSaved.push(`stage ${stage}: no place for it in deltas/stages`);
      continue;
    }
    const picked = pickGains(result, stage, gains, report);
    const label = `stage ${stage - 1} to ${stage} → deltas/stages/${starFile.star}star.json`;
    if (fillGains(label, picked, entry.rankByStat, entry.statByStat, options, report)) starFile.isChanged = true;
  }
}