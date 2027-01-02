import type { CarResult, GainsByStat, StatName, UpgradeCar } from '@/types/scripts/maintenance/upgrades';

export interface GainReading {
  stat: StatName;
  statGain: number | null;
  rankGain: number | null;
}

export function createCarResult(car: UpgradeCar): CarResult {
  return { car, files: [], stages: new Map(), imports: new Map(), facts: new Map(), problems: [] };
}

export function saveGain<Level extends string | number>(
  result: CarResult,
  levels: Map<Level, GainsByStat>,
  level: Level | null,
  reading: GainReading,
  file: string,
  isChecked: boolean,
  importStage: number | null = null,
): void {
  const { stat, statGain, rankGain } = reading;
  if (level === null || statGain === null || rankGain === null) {
    const unread = [level === null && 'stage', statGain === null && 'stat gain', rankGain === null && 'rank gain'];
    result.problems.push(`${file}: could not read the ${unread.filter(Boolean).join(' and ')} (${stat})`);
    return;
  }

  const stages = importStage === null ? [] : [importStage];
  const gains = levels.get(level) ?? {};
  levels.set(level, gains);
  const saved = gains[stat];
  if (!saved) {
    gains[stat] = { statGain, rankGain, statChecked: isChecked, rankChecked: isChecked, files: [file], stages };
    return;
  }
  if (saved.statGain === statGain && saved.rankGain === rankGain) {
    saved.statChecked ||= isChecked;
    saved.rankChecked ||= isChecked;
    saved.files.push(file);
    saved.stages.push(...stages);
    return;
  }
  result.problems.push(
    `${file}: ${level} ${stat} is ${statGain.toFixed(2)} / ${rankGain}, another picture says ${saved.statGain.toFixed(2)} / ${saved.rankGain}`,
  );
}