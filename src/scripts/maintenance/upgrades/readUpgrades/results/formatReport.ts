import { STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import { compareImports, compareStages } from '@/scripts/maintenance/upgrades/readUpgrades/results/compareWithFiles';
import type { CarResult, GainsByStat, Rarity, UpgradeResults } from '@/types/scripts/maintenance/upgrades';

const RARITIES: Rarity[] = ['uncommon', 'rare', 'epic'];

function formatGains(label: string, gains: GainsByStat, comparison = ''): string[] {
  const stats = STATS.map((stat) => gains[stat]?.statGain.toFixed(2) ?? '?').join(', ');
  const ranks = STATS.map((stat) => gains[stat]?.rankGain ?? '?').join(', ');
  const missing = STATS.filter((stat) => !gains[stat]);
  const unchecked = STATS.filter((stat) => gains[stat] && !(gains[stat].rankChecked && gains[stat].statChecked));
  const notes = [
    missing.length && `no picture: ${missing.join(', ')}`,
    unchecked.length === STATS.length ? 'math not checked' : unchecked.length && `math not checked: ${unchecked.join(', ')}`,
    !unchecked.length && !missing.length && 'math checked',
    comparison,
  ];
  return [`   ${label}: ${stats} | rank ${ranks}`, `      ${notes.filter(Boolean).join(' · ')}`];
}

function formatCar(result: CarResult): string[] {
  const stages = compareStages(result);
  const imports = compareImports(result);
  const isDifferent = [...stages.values(), ...imports.values()].some((text) => text.startsWith('DIFFERENT'));
  return [
    `${result.problems.length || isDifferent ? '⚠️' : '✅'} ${result.car.name} [${result.car.key}] · ${result.files.length} pictures`,
    ...[...result.stages].sort(([a], [b]) => a - b).flatMap(([stage, gains]) => formatGains(`stage ${stage}`, gains, stages.get(stage))),
    ...RARITIES.flatMap((rarity) => {
      const gains = result.imports.get(rarity);
      return gains ? formatGains(rarity, gains, imports.get(rarity)) : [];
    }),
    ...result.problems.map((problem) => `   CHECK ${problem}`),
    '',
  ];
}

export function formatReport(results: UpgradeResults): string {
  const cars = [...results.cars.values()].sort((a, b) => a.car.name.localeCompare(b.car.name));
  const list = (title: string, lines: string[]): string[] => (lines.length ? [`${title}: ${lines.length}`, ...lines.map((line) => `   ${line}`), ''] : []);
  return [
    ...cars.flatMap(formatCar),
    ...list('Import screens without a car', results.unmatchedImports),
    ...list('Skipped pictures', results.skipped),
    `Cars: ${cars.length} · pictures used: ${cars.reduce((total, car) => total + car.files.length, 0)}`,
  ].join('\n');
}