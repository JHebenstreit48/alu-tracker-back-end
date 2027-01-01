import path from 'path';
import { emptyNumbers, fillGains } from '@/scripts/maintenance/upgrades/enterUpgrades/fillGains';
import { pickGains } from '@/scripts/maintenance/upgrades/enterUpgrades/pickGains';
import { readJson } from '@/scripts/maintenance/upgrades/enterUpgrades/starFiles';
import type { CarResult, EnterOptions, EnterReport, ImportDelta, Rarity, StarFile } from '@/types/scripts/maintenance/upgrades';

const RARITIES: Rarity[] = ['uncommon', 'rare', 'epic'];

type ImportCosts = { perCardByStage?: Record<string, Partial<Record<Rarity, number>>> };

export function fillImportDeltas(
  result: CarResult,
  files: StarFile<ImportDelta>[],
  options: EnterOptions,
  report: EnterReport,
): void {
  const costs = readJson<ImportCosts>(path.join(result.car.folder, 'upgrades', 'imports', 'costs.json'));
  for (const rarity of RARITIES) {
    const gains = result.imports.get(rarity);
    if (!gains) continue;
    const picked = pickGains(result, rarity, gains, report);
    let hasPlace = false;
    for (const starFile of files) {
      const stage = starFile.entries[0]?.stage;
      const stageCosts = costs?.perCardByStage?.[String(stage)];
      const saved = starFile.entries.find((item) => item.rarity === rarity);
      const isUsed = stageCosts && Object.keys(stageCosts).length ? rarity in stageCosts : saved !== undefined;
      if (stage === undefined || !isUsed) continue;
      hasPlace = true;
      const entry = saved ?? { stage, rarity, cardsAppliedByStat: emptyNumbers(), statDeltaByStat: emptyNumbers() };
      const label = `${starFile.star}★ ${rarity}`;
      if (!fillGains(label, picked, entry.cardsAppliedByStat, entry.statDeltaByStat, options, report)) continue;
      if (!saved) starFile.entries.push(entry);
      starFile.entries.sort((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity));
      starFile.isChanged = true;
    }
    if (!hasPlace) report.notSaved.push(`${rarity} imports: no star in costs.json or deltas/imports uses them`);
  }
}