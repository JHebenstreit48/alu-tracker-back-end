import path from 'path';
import { findWrongLayout } from '@/scripts/maintenance/upgrades/enterUpgrades/checkLayout';
import { fillImportDeltas } from '@/scripts/maintenance/upgrades/enterUpgrades/fillImportDeltas';
import { fillStageDeltas } from '@/scripts/maintenance/upgrades/enterUpgrades/fillStageDeltas';
import { checkMaxStar } from '@/scripts/maintenance/upgrades/enterUpgrades/checkMaxStar';
import { fillStageStats } from '@/scripts/maintenance/upgrades/enterUpgrades/fillStageStats';
import { fillUpgradeFiles } from '@/scripts/maintenance/upgrades/enterUpgrades/fillUpgradeFiles';
import { renameImportKeys } from '@/scripts/maintenance/upgrades/enterUpgrades/renameImportKeys';
import { readStarFiles, writeJson, writeStarFile } from '@/scripts/maintenance/upgrades/enterUpgrades/starFiles';
import type { CarResult, EnterOptions, EnterReport, ImportDelta, StageDelta, StageStats } from '@/types/scripts/maintenance/upgrades';

export function enterCar(result: CarResult, options: EnterOptions): string {
  const { folder, name, key } = result.car;
  const report: EnterReport = { filled: [], kept: [], notSaved: [] };
  const stageDeltas = readStarFiles<StageDelta>(path.join(folder, 'deltas', 'stages'));
  const importDeltas = readStarFiles<ImportDelta>(path.join(folder, 'deltas', 'imports'));
  const stageStats = readStarFiles<StageStats>(path.join(folder, 'stats', 'stages'));

  const missing = [
    stageDeltas.length === 0 && 'deltas/stages',
    importDeltas.length === 0 && 'deltas/imports',
    stageStats.length === 0 && 'stats/stages',
  ].filter(Boolean);
  if (missing.length) return [`❌ ${name} [${key}]`, `   This car has no files yet in: ${missing.join(', ')}`, ''].join('\n');

  renameImportKeys(importDeltas, report);
  const wrong = [
    ...findWrongLayout(folder, stageDeltas, ['stage', 'rankByStat', 'statByStat']),
    ...findWrongLayout(folder, importDeltas, ['stage', 'rarity', 'cardsAppliedByStat', 'statDeltaByStat']),
    ...findWrongLayout(folder, stageStats, ['stage', 'rank']),
  ];
  if (wrong.length) return [`❌ ${name} [${key}] · different file layout, nothing saved`, ...wrong.map((line) => `   ${line}`), ''].join('\n');

  fillStageDeltas(result, stageDeltas, options, report);
  fillImportDeltas(result, importDeltas, stageDeltas, options, report);
  fillStageStats(folder, stageDeltas, stageStats, options, report);
  const upgrades = fillUpgradeFiles(result, stageDeltas, options, report);
  const totals = checkMaxStar(folder, stageDeltas, importDeltas, upgrades);

  const changed = [...stageDeltas, ...importDeltas, ...stageStats, ...upgrades].filter((item) => item.isChanged);
  if (!options.isDryRun) {
    stageDeltas.filter((item) => item.isChanged).forEach(writeStarFile);
    importDeltas.filter((item) => item.isChanged).forEach(writeStarFile);
    stageStats.filter((item) => item.isChanged).forEach(writeStarFile);
    upgrades.filter((item) => item.isChanged).forEach(({ file, data }) => writeJson(file, data));
  }

  return [
    `${report.kept.length || report.notSaved.length ? '⚠️' : '✅'} ${name} [${key}] · ${changed.length} files ${options.isDryRun ? 'would change' : 'saved'}`,
    ...report.filled.map((line) => `   ${line}`),
    ...report.kept.map((line) => `   KEPT YOUR NUMBER ${line}`),
    ...report.notSaved.map((line) => `   NOT SAVED ${line}`),
    ...totals.map((line) => `   ${line}`),
    '',
  ].join('\n');
}