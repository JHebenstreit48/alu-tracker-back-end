import fs from 'fs';
import path from 'path';
import { STATS } from '@/scripts/maintenance/upgrades/readUpgrades/pictures/findMarkers';
import type { CarResult, GainsByStat, StatName } from '@/types/scripts/maintenance/upgrades';

type Numbers = Partial<Record<StatName, number>>;

interface SavedEntry {
  stage?: number;
  rarity?: string;
  rankByStat?: Numbers;
  statByStat?: Numbers;
  cardsAppliedByStat?: Numbers;
  statDeltaByStat?: Numbers;
}

function readEntries(folder: string): SavedEntry[] {
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((name) => name.endsWith('.json'))
    .flatMap((name) => JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8')) as SavedEntry[]);
}

function compareGains(gains: GainsByStat, ranks: Numbers = {}, stats: Numbers = {}): string {
  const found = STATS.filter((stat) => gains[stat]);
  const saved = found.filter((stat) => ranks[stat] || stats[stat]);
  if (saved.length === 0) return 'not in your files yet';
  const wrong = saved.filter((stat) => ranks[stat] !== gains[stat]!.rankGain || stats[stat] !== gains[stat]!.statGain);
  if (wrong.length) {
    return `DIFFERENT in your files: ${wrong.map((stat) => `${stat} ${stats[stat] ?? 0} / ${ranks[stat] ?? 0}`).join(', ')}`;
  }
  return saved.length === found.length ? 'matches your files' : 'partly in your files';
}

export function compareStages(result: CarResult): Map<number, string> {
  const entries = readEntries(path.join(result.car.folder, 'deltas', 'stages'));
  return new Map(
    [...result.stages].map(([stage, gains]) => {
      const entry = entries.find((item) => item.stage === stage);
      return [stage, compareGains(gains, entry?.rankByStat, entry?.statByStat)];
    }),
  );
}

export function compareImports(result: CarResult): Map<string, string> {
  const entries = readEntries(path.join(result.car.folder, 'deltas', 'imports'));
  return new Map(
    [...result.imports].map(([rarity, gains]) => {
      const entry = entries.find((item) => item.rarity === rarity && STATS.some((stat) => item.statDeltaByStat?.[stat]));
      return [rarity, compareGains(gains, entry?.cardsAppliedByStat, entry?.statDeltaByStat)];
    }),
  );
}