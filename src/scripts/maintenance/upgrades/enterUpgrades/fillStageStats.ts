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
      const text = [current.rank, ...STATS.map((stat) => current[stat].toFixed(2))].join(', ');
      if (highest?.rank && current.rank > highest.rank) {
        report.notSaved.push(`stats of stage ${delta.stage}: ${text} is above the ${starFile.star}★ max rank ${highest.rank}`);
        break;
      }
      const index = starFile.entries.findIndex((item) => item.stage === delta.stage);
      const saved = starFile.entries[index];
      if (saved?.rank && !options.replace) {
        const isClose = Math.abs(saved.rank - current.rank) <= 2;
        if (!isClose) report.kept.push(`stats of stage ${delta.stage}: file rank ${saved.rank}, calculated ${text}`);
        continue;
      }
      if (saved && saved.rank === current.rank && STATS.every((stat) => saved[stat] === current[stat])) continue;
      const { rank, topSpeed, acceleration, handling, nitro } = current;
      const entry: StageStats = { stage: delta.stage, rank, topSpeed, acceleration, handling, nitro };
      starFile.entries.splice(saved ? index : starFile.entries.length, saved ? 1 : 0, entry);
      starFile.entries.sort((a, b) => a.stage - b.stage);
      report.filled.push(`CALCULATED stats of stage ${delta.stage} → stats/stages/${starFile.star}star.json`, `      ${text}`);
      starFile.isChanged = true;
    }
  }
}