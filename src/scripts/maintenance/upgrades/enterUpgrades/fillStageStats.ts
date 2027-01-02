import path from 'path';
import { STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import { readJson } from '@/scripts/maintenance/upgrades/enterUpgrades/starFiles';
import type { EnterOptions, EnterReport, NumbersByStat, StageDelta, StageStats, StarFile } from '@/types/scripts/maintenance/upgrades';

const STAR_NAMES = ['oneStar', 'twoStar', 'threeStar', 'fourStar', 'fiveStar', 'sixStar'];

type MainStats = NumbersByStat & { rank: number };

function addStage(start: MainStats, delta: StageDelta): MainStats {
  const next = { ...start, rank: start.rank + STATS.reduce((sum, stat) => sum + delta.rankByStat[stat], 0) };
  for (const stat of STATS) next[stat] = Number((start[stat] + delta.statByStat[stat]).toFixed(2));
  return next;
}

export function fillStageStats(
  folder: string,
  deltas: StarFile<StageDelta>[],
  files: StarFile<StageStats>[],
  options: EnterOptions,
  report: EnterReport,
): void {
  const stock = readJson<{ stock: MainStats }>(path.join(folder, 'stats', 'stock.json'))?.stock;
  const maxStar = readJson<Record<string, MainStats>>(path.join(folder, 'stats', 'maxStar.json'));
  for (const starFile of files) {
    const start = starFile.star === 1 ? stock : maxStar?.[STAR_NAMES[starFile.star - 2]];
    const highest = maxStar?.[STAR_NAMES[starFile.star - 1]];
    const starDeltas = deltas.find((item) => item.star === starFile.star)?.entries ?? [];
    if (!start?.rank) {
      report.notSaved.push(`stats of ${starFile.star}★ stages: ${starFile.star === 1 ? 'stock.json' : `maxStar.json ${starFile.star - 1}★`} is empty`);
      continue;
    }

    let current: MainStats = start;
    for (const delta of [...starDeltas].sort((a, b) => a.stage - b.stage)) {
      if (STATS.some((stat) => !delta.rankByStat[stat] || !delta.statByStat[stat])) break;
      current = addStage(current, delta);
      const entry = starFile.entries.find((item) => item.stage === delta.stage);
      if (!entry) break;
      const text = [current.rank, ...STATS.map((stat) => current[stat].toFixed(2))].join(', ');
      if (highest?.rank && current.rank > highest.rank) {
        report.notSaved.push(`stats of stage ${delta.stage}: ${text} is above the ${starFile.star}★ max rank ${highest.rank}`);
        break;
      }
      if (entry.rank && !options.replace) continue;
      if (entry.rank === current.rank && STATS.every((stat) => entry[stat] === current[stat])) continue;
      Object.assign(entry, { rank: current.rank }, Object.fromEntries(STATS.map((stat) => [stat, current[stat]])));
      report.filled.push(`stats of stage ${delta.stage} → stats/stages/${starFile.star}star.json`, `      ${text}`);
      starFile.isChanged = true;
    }
  }
}