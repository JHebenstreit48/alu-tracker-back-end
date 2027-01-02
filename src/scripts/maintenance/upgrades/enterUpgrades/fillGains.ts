import { STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import type { EnterOptions, EnterReport, Gain, GainsByStat, NumbersByStat } from '@/types/scripts/maintenance/upgrades';

export function emptyNumbers(): NumbersByStat {
  return { topSpeed: 0, acceleration: 0, handling: 0, nitro: 0 };
}

export function listPictures(gain: Gain): string {
  return gain.files.map((file) => file.replace(/\.\w+$/, '')).join(', ');
}

export function fillGains(
  label: string,
  gains: GainsByStat,
  ranks: NumbersByStat,
  stats: NumbersByStat,
  options: EnterOptions,
  report: EnterReport,
  note: (gain: Gain) => string = () => '',
): boolean {
  const filled: string[] = [];
  for (const stat of STATS) {
    const gain = gains[stat];
    if (!gain || (ranks[stat] === gain.rankGain && stats[stat] === gain.statGain)) continue;
    if ((ranks[stat] || stats[stat]) && !options.replace) {
      report.kept.push(`${label} ${stat}: file ${stats[stat].toFixed(2)} / ${ranks[stat]}, picture ${gain.statGain.toFixed(2)} / ${gain.rankGain} (${listPictures(gain)})`);
      continue;
    }
    ranks[stat] = gain.rankGain;
    stats[stat] = gain.statGain;
    filled.push(`      ${stat} ${gain.statGain.toFixed(2)} / ${gain.rankGain} (${listPictures(gain)}${note(gain)})`);
  }
  if (filled.length) report.filled.push(label, ...filled);
  return filled.length > 0;
}