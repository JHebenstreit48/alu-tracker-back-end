import path from 'path';
import { readJson } from '@/scripts/maintenance/upgrades/enterUpgrades/starFiles';
import { STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import type {
  ImportCounts, ImportDelta, NumbersByStat, Rarity, StageDelta, StarFile, UpgradeFile,
} from '@/types/scripts/maintenance/upgrades';

const STAR_NAMES = ['oneStar', 'twoStar', 'threeStar', 'fourStar', 'fiveStar', 'sixStar'];
const ALLOWED = { rank: 5, topSpeed: 0.35, acceleration: 0.04, handling: 0.04, nitro: 0.04 };

type MainStats = NumbersByStat & { rank: number };

export function checkMaxStar(
  folder: string,
  stageFiles: StarFile<StageDelta>[],
  importFiles: StarFile<ImportDelta>[],
  upgrades: UpgradeFile[],
): string[] {
  const stock = readJson<{ stock: MainStats }>(path.join(folder, 'stats', 'stock.json'))?.stock;
  const maxStar = readJson<Record<string, MainStats>>(path.join(folder, 'stats', 'maxStar.json'));
  const counts = upgrades.find((item) => item.name === 'imports/requirements.json')?.data as ImportCounts | undefined;

  return stageFiles.slice(0, stageFiles.length - 1).flatMap(({ star, entries }) => {
    const start = star === 1 ? stock : maxStar?.[STAR_NAMES[star - 2]];
    const highest = maxStar?.[STAR_NAMES[star - 1]];
    const needed = Object.entries(counts?.incrementalByStage[String(Math.max(...entries.map((entry) => entry.stage)))] ?? {});
    const imports = importFiles.find((item) => item.star === star)?.entries ?? [];
    const hasStages = entries.every((entry) => STATS.every((stat) => entry.rankByStat[stat] && entry.statByStat[stat]));
    const isKnown = needed.some(([, numbers]) => STATS.some((stat) => numbers[stat] > 0));
    if (!start?.rank || !highest?.rank || !hasStages || !isKnown) return [];

    const total: MainStats = { ...start };
    for (const stat of STATS) {
      for (const entry of entries) {
        total.rank += entry.rankByStat[stat];
        total[stat] += entry.statByStat[stat];
      }
      for (const [rarity, numbers] of needed as [Rarity, NumbersByStat][]) {
        const gain = imports.find((item) => item.rarity === rarity);
        if (numbers[stat] > 0 && !gain?.statDeltaByStat[stat]) return [];
        total.rank += numbers[stat] * (gain?.cardsAppliedByStat[stat] ?? 0);
        total[stat] += numbers[stat] * (gain?.statDeltaByStat[stat] ?? 0);
      }
    }
    const wrong = (['rank', ...STATS] as const).filter((key) => Math.abs(total[key] - highest[key]) > ALLOWED[key] + 0.001);
    if (wrong.length === 0) return [`✅ ${star}★ adds up to your max stats`];
    return [`⚠️ ${star}★ does not add up: ${wrong.map((key) => `${key} ${total[key].toFixed(2)}, max ${highest[key]}`).join(' · ')}`];
  });
}