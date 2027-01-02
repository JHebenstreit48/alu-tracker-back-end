import { listPictures } from '@/scripts/maintenance/upgrades/enterUpgrades/fillGains';
import { STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import type { CarResult, EnterReport, Gain, GainsByStat, StatName } from '@/types/scripts/maintenance/upgrades';

function gainPerRank({ statGain, rankGain }: Gain, stat: StatName): [number, number] {
  const rounding = stat === 'topSpeed' ? 0.055 : 0.0055;
  return [(statGain - rounding) / (rankGain + 0.55), (statGain + rounding) / (rankGain - 0.55)];
}

function findOtherGains(result: CarResult, stat: StatName, gain: Gain): Gain[] {
  return [...result.stages.values(), ...result.imports.values()]
    .map((gains) => gains[stat])
    .filter((other): other is Gain => other !== undefined && other !== gain);
}

function fitsOtherGains(result: CarResult, stat: StatName, gain: Gain): boolean {
  const others = findOtherGains(result, stat, gain);
  const [low, high] = gainPerRank(gain, stat);
  const fitting = others.filter((other) => {
    const [otherLow, otherHigh] = gainPerRank(other, stat);
    return low <= otherHigh && high >= otherLow;
  });
  return others.length > 0 && fitting.length > others.length / 2;
}

export function pickGains(result: CarResult, level: string | number, gains: GainsByStat, report: EnterReport): GainsByStat {
  const label = typeof level === 'number' ? `stage ${level - 1} to ${level}` : level;
  const picked: GainsByStat = {};
  for (const stat of STATS) {
    const gain = gains[stat];
    if (!gain) continue;
    const text = `${label} ${stat} ${gain.statGain.toFixed(2)} / ${gain.rankGain} (${listPictures(gain)})`;
    const hasConflict = result.problems.some((problem) => problem.includes(`: ${level} ${stat} is `));
    const isProven = gain.rankChecked && gain.statChecked;
    if (hasConflict) report.notSaved.push(`${text}: two pictures disagree`);
    else if (!isProven && !fitsOtherGains(result, stat, gain)) report.notSaved.push(`${text}: does not fit the other numbers`);
    else picked[stat] = gain;
  }
  return picked;
}