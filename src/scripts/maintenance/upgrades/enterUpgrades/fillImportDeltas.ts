import path from 'path';
import { emptyNumbers, fillGains } from '@/scripts/maintenance/upgrades/enterUpgrades/fillGains';
import { pickGains } from '@/scripts/maintenance/upgrades/enterUpgrades/pickGains';
import { readJson } from '@/scripts/maintenance/upgrades/enterUpgrades/starFiles';
import type { CarResult, EnterOptions, EnterReport, Gain, GainsByStat, ImportDelta, Rarity, StageDelta, StarFile } from '@/types/scripts/maintenance/upgrades';

const RARITIES: Rarity[] = ['uncommon', 'rare', 'epic'];

type ImportCosts = { perCardByStage?: Record<string, Partial<Record<Rarity, number>>> };

export function findLastStages(stageFiles: StarFile<StageDelta>[]): Map<number, number> {
  return new Map(stageFiles.map(({ star, entries }) => [star, Math.max(0, ...entries.map((entry) => entry.stage))]));
}

export function findPicturedStars(gains: GainsByStat, lastStages: Map<number, number>): Set<number | undefined> {
  const stages = Object.values(gains).flatMap((gain) => gain.stages);
  return new Set(stages.map((stage) => [...lastStages].find(([, lastStage]) => lastStage >= stage)?.[0]));
}

export function fillImportDeltas(
  result: CarResult,
  files: StarFile<ImportDelta>[],
  stageFiles: StarFile<StageDelta>[],
  options: EnterOptions,
  report: EnterReport,
): void {
  const costs = readJson<ImportCosts>(path.join(result.car.folder, 'upgrades', 'imports', 'costs.json'));
  const lastStages = findLastStages(stageFiles);
  for (const rarity of RARITIES) {
    const gains = result.imports.get(rarity);
    if (!gains) continue;
    const picked = pickGains(result, rarity, gains, report);
    const pictured = findPicturedStars(gains, lastStages);
    const places = files.filter(({ star }) => {
      const cost = costs?.perCardByStage?.[String(lastStages.get(star))]?.[rarity] ?? 0;
      return cost > 0 || pictured.has(star);
    });
    if (places.length === 0) report.notSaved.push(`${rarity} imports: cannot tell which star they belong to`);

    for (const starFile of places) {
      const saved = starFile.entries.find((item) => item.rarity === rarity);
      const entry = saved ?? {
        stage: lastStages.get(starFile.star) ?? 0,
        rarity,
        cardsAppliedByStat: emptyNumbers(),
        statDeltaByStat: emptyNumbers(),
      };
      const label = `${rarity} → deltas/imports/${starFile.star}star.json`;
      const note = (gain: Gain): string => {
        const isHere = findPicturedStars({ topSpeed: gain }, lastStages).has(starFile.star);
        return isHere || gain.stages.length === 0 ? '' : `, taken at stage ${gain.stages[0]}`;
      };
      if (!fillGains(label, picked, entry.cardsAppliedByStat, entry.statDeltaByStat, options, report, note)) continue;
      if (!saved) starFile.entries.push(entry);
      starFile.entries.sort((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity));
      starFile.isChanged = true;
    }
  }
}