import path from 'path';
import { emptyNumbers, fillGains } from '@/scripts/maintenance/upgrades/enterUpgrades/fillGains';
import { pickGains } from '@/scripts/maintenance/upgrades/enterUpgrades/pickGains';
import { readJson } from '@/scripts/maintenance/upgrades/enterUpgrades/starFiles';
import type { CarResult, EnterOptions, EnterReport, GainsByStat, ImportDelta, Rarity, StarFile } from '@/types/scripts/maintenance/upgrades';

const RARITIES: Rarity[] = ['uncommon', 'rare', 'epic'];

type ImportCosts = { perCardByStage?: Record<string, Partial<Record<Rarity, number>>> };

function wasPictured(gains: GainsByStat, files: StarFile<ImportDelta>[], starFile: StarFile<ImportDelta>): boolean {
  const stages = Object.values(gains).flatMap((gain) => gain.stages);
  return stages.some((stage) => files.find((item) => (item.entries[0]?.stage ?? 0) >= stage) === starFile);
}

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
    const places = files.filter((item) => {
      const cost = costs?.perCardByStage?.[String(item.entries[0]?.stage)]?.[rarity] ?? 0;
      return item.entries.length > 0 && (cost > 0 || wasPictured(gains, files, item));
    });
    if (places.length === 0) report.notSaved.push(`${rarity} imports: cannot tell which star they belong to`);

    for (const starFile of places) {
      const saved = starFile.entries.find((item) => item.rarity === rarity);
      const entry = saved ?? {
        stage: starFile.entries[0].stage,
        rarity,
        cardsAppliedByStat: emptyNumbers(),
        statDeltaByStat: emptyNumbers(),
      };
      const label = `${rarity} → deltas/imports/${starFile.star}star.json`;
      if (!fillGains(label, picked, entry.cardsAppliedByStat, entry.statDeltaByStat, options, report)) continue;
      if (!saved) starFile.entries.push(entry);
      starFile.entries.sort((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity));
      starFile.isChanged = true;
    }
  }
}