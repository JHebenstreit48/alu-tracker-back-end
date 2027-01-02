import path from 'path';
import { countImports } from '@/scripts/maintenance/upgrades/enterUpgrades/countImports';
import { findLastStages, findPicturedStars } from '@/scripts/maintenance/upgrades/enterUpgrades/fillImportDeltas';
import { formatPictures, pickFact } from '@/scripts/maintenance/upgrades/enterUpgrades/pickFact';
import { readJson } from '@/scripts/maintenance/upgrades/enterUpgrades/starFiles';
import type {
  CarResult, EnterOptions, EnterReport, ImportCounts, ImportPrices, Rarity, StageDelta, StarFile, UpgradeFile, UpgradePrices,
} from '@/types/scripts/maintenance/upgrades';

const RARITIES: Rarity[] = ['uncommon', 'rare', 'epic'];

export function fillUpgradeFiles(
  result: CarResult,
  stageFiles: StarFile<StageDelta>[],
  options: EnterOptions,
  report: EnterReport,
): UpgradeFile[] {
  const lastStages = findLastStages(stageFiles);
  const files: UpgradeFile[] = [];
  const openFile = <Data>(name: string): { data: Data; item: UpgradeFile } | null => {
    const file = path.join(result.car.folder, 'upgrades', ...name.split('/'));
    const data = readJson<Data>(file);
    if (!data) return null;
    const item: UpgradeFile = { name, file, data, isChanged: false };
    files.push(item);
    return { data, item };
  };
  const fill = (item: UpgradeFile, target: Record<string, number>, key: string, label: string, fact: string): void => {
    const found = pickFact(result, fact, `upgrades/${item.name} ${label}`, report);
    if (!found || target[key] === found.value) return;
    const text = `upgrades/${item.name} ${label}`;
    if (target[key] && !options.replace) {
      report.kept.push(`${text}: file ${target[key]}, picture ${found.value} (${formatPictures(found.files)})`);
      return;
    }
    target[key] = found.value;
    item.isChanged = true;
    report.filled.push(`${text}: ${found.value} (${formatPictures(found.files)})`);
  };

  const counts = openFile<ImportCounts>('imports/requirements.json');
  if (counts) counts.item.isChanged = countImports(result, lastStages, counts.data, options, report);

  for (const [name, fact] of [['creditCosts.json', 'price'], ['garageLevelXp.json', 'xp']]) {
    const upgrades = openFile<UpgradePrices>(name);
    const imports = openFile<ImportPrices>(`imports/${name === 'creditCosts.json' ? 'costs.json' : name}`);
    const lastStage = Math.max(0, ...lastStages.values());
    for (let stage = 1; upgrades && stage <= lastStage; stage += 1) {
      fill(upgrades.item, upgrades.data.perUpgradeByStage, String(stage), `stage ${stage}`, `${fact} ${stage}`);
    }
    for (const rarity of imports ? RARITIES : []) {
      const pictured = findPicturedStars(result.imports.get(rarity) ?? {}, lastStages);
      for (const [star, stage] of lastStages) {
        const needed = Object.values(counts?.data.incrementalByStage[String(stage)]?.[rarity] ?? {}).some((count) => count > 0);
        if (!pictured.has(star) && !needed) continue;
        const prices = (imports!.data.perCardByStage[String(stage)] ??= {});
        fill(imports!.item, prices as Record<string, number>, rarity, `stage ${stage} ${rarity}`, `${fact} ${rarity}`);
      }
    }
  }
  return files;
}