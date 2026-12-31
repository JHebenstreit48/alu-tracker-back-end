export type StatField = 'rank' | 'topSpeed' | 'acceleration' | 'handling' | 'nitro';

export type StatRow = Record<StatField, string>;

export type LevelRows = Map<string, StatRow>;

export interface ParsedRows {
  rows: LevelRows;
  skipped: string[];
}

export interface InputBlock {
  label: string;
  lines: string[];
}

export interface InputCar {
  key: string;
  sources: string[];
  use: string | null;
  blocks: InputBlock[];
  text: string;
}

export interface SourceRows {
  source: string;
  rows: LevelRows;
}

export interface CollectedStats {
  sourceRows: SourceRows[];
  sourceNames: string[];
  warnings: string[];
}

export interface ComparedStats {
  rows: LevelRows;
  notes: string[];
  conflicts: string[];
}

export interface CarTarget {
  key: string;
  name: string;
  folder: string;
  stars: number;
  carClass: string;
  brand: string;
  letter: string;
  isComplete: boolean;
}

export interface CarFilters {
  keys: string[];
  class: string[];
  brand: string[];
  letter: string[];
  stars: string[];
}

export interface CarReport {
  finished: boolean;
  changed: boolean;
  lines: string[];
}