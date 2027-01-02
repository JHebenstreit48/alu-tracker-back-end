import type { Rarity, StatName } from '@/types/scripts/maintenance/upgrades/readUpgradesTypes';

export type NumbersByStat = Record<StatName, number>;

export interface StageDelta {
  stage: number;
  rankByStat: NumbersByStat;
  statByStat: NumbersByStat;
}

export interface ImportDelta {
  stage: number;
  rarity: Rarity;
  cardsAppliedByStat: NumbersByStat;
  statDeltaByStat: NumbersByStat;
}

export interface StageStats extends NumbersByStat {
  stage: number;
  rank: number;
}

export interface StarFile<Entry> {
  file: string;
  star: number;
  entries: Entry[];
  isChanged: boolean;
}

export type RarityNumbers = Partial<Record<Rarity, number>>;

export interface ImportPrices {
  perCardByStage: Record<string, RarityNumbers>;
}

export interface UpgradePrices {
  perUpgradeByStage: Record<string, number>;
}

export interface ImportCounts {
  incrementalByStage: Record<string, Partial<Record<Rarity, NumbersByStat>>>;
}

export interface EnterOptions {
  isDryRun: boolean;
  replace: boolean;
}

export interface EnterReport {
  filled: string[];
  kept: string[];
  notSaved: string[];
}

export interface UpgradeFile {
  name: string;
  file: string;
  data: unknown;
  isChanged: boolean;
}