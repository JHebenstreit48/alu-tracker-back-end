import type { CarResult, StageReading, StatName } from '@/types/scripts/maintenance/upgrades';

export interface LastScreen {
  result: CarResult;
  rank: number | null;
  stage: number | null;
  values: Partial<Record<StatName, number>>;
}

export function checkUpgrade(result: CarResult, screen: StageReading, rankChange: number | null, valueChange: number | null): void {
  const gain = screen.stage ? result.stages.get(screen.stage)?.[screen.stat] : undefined;
  if (!gain) return;
  if (rankChange === gain.rankGain) gain.rankChecked = true;
  if (valueChange !== null && Math.abs(valueChange - gain.statGain) < 0.011) gain.statChecked = true;
}

export function findRank(last: LastScreen | null, screen: StageReading): number | null {
  if (screen.rank !== null || !last || last.rank === null || !screen.stage) return screen.rank;
  const gain = last.result.stages.get(screen.stage)?.[screen.stat];
  return gain && !gain.rankChecked ? last.rank + gain.rankGain : null;
}