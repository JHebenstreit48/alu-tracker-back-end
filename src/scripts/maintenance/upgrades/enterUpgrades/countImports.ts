import { emptyNumbers } from '@/scripts/maintenance/upgrades/enterUpgrades/fillGains';
import { pickFact } from '@/scripts/maintenance/upgrades/enterUpgrades/pickFact';
import { STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import { slotFact } from '@/scripts/maintenance/upgrades/readUpgrades/results/saveFacts';
import type {
  CarResult, EnterOptions, EnterReport, ImportCounts, NumbersByStat, Rarity, StatName,
} from '@/types/scripts/maintenance/upgrades';

const RARITIES: Rarity[] = ['uncommon', 'rare', 'epic'];

type Totals = Partial<Record<StatName, number>>;

function findTotals(result: CarResult, from: number, until: number, rarity: Rarity, report: EnterReport): Totals {
  const totals: Totals = {};
  for (const stat of STATS) {
    for (let stage = from; stage < until && totals[stat] === undefined; stage += 1) {
      const fact = pickFact(result, slotFact(stage, rarity, stat), `import slots at stage ${stage}, ${rarity} ${stat}`, report);
      if (fact) totals[stat] = fact.value;
    }
  }
  return totals;
}

const isComplete = (totals: Totals): totals is NumbersByStat => STATS.every((stat) => totals[stat] !== undefined);

export function countImports(
  result: CarResult,
  lastStages: Map<number, number>,
  counts: ImportCounts,
  options: EnterOptions,
  report: EnterReport,
): boolean {
  let isChanged = false;
  let before: Partial<Record<Rarity, Totals>> = Object.fromEntries(RARITIES.map((rarity) => [rarity, emptyNumbers()]));
  const caps = [...lastStages.values()].sort((a, b) => a - b);
  caps.forEach((cap, index) => {
    const now: Partial<Record<Rarity, Totals>> = {};
    for (const rarity of RARITIES) now[rarity] = findTotals(result, cap, caps[index + 1] ?? cap + 1, rarity, report);
    for (const rarity of RARITIES) {
      const isUnused = isComplete(now.uncommon ?? {}) && Object.keys(now[rarity] ?? {}).length === 0;
      if (isUnused) now[rarity] = emptyNumbers();
      const total = now[rarity] ?? {};
      const previous = before[rarity] ?? {};
      if (Object.keys(total).length === 0 || isUnused) continue;
      const text = `upgrades/imports/requirements.json stage ${cap} ${rarity}`;
      if (!isComplete(total) || !isComplete(previous)) {
        report.notSaved.push(`${text}: ${isComplete(total) ? 'the star before it was not read' : 'not all four stats were read'}`);
        continue;
      }
      const added = emptyNumbers();
      for (const stat of STATS) added[stat] = total[stat] - previous[stat];
      if (STATS.every((stat) => added[stat] === 0)) continue;
      const entry = (counts.incrementalByStage[String(cap)] ??= {});
      const saved = entry[rarity];
      const line = `${text}: ${STATS.map((stat) => added[stat]).join(' ')}`;
      if (saved && STATS.every((stat) => saved[stat] === added[stat])) continue;
      if (saved && STATS.some((stat) => saved[stat]) && !options.replace) {
        report.kept.push(`${line}, file ${STATS.map((stat) => saved[stat]).join(' ')}`);
        continue;
      }
      entry[rarity] = added;
      isChanged = true;
      report.filled.push(`${line} (new at this star, total ${STATS.map((stat) => total[stat]).join(' ')})`);
    }
    before = now;
  });
  return isChanged;
}