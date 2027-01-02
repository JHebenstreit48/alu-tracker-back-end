export type StatName = 'topSpeed' | 'acceleration' | 'handling' | 'nitro';

export type Rarity = 'uncommon' | 'rare' | 'epic';

export type Box = [left: number, top: number, right: number, bottom: number];

export interface Picture {
  pixels: Buffer;
  width: number;
  height: number;
  scale: number;
}

export type ImportSlots = Partial<Record<Rarity, number>>;

export interface StageReading {
  kind: 'stage';
  nameText: string;
  hasGain: boolean;
  stat: StatName;
  stage: number | null;
  rank: number | null;
  rankGain: number | null;
  statGain: number | null;
  value: number | null;
  price: number | null;
  xp: number | null;
  slots: ImportSlots;
}

export interface ImportReading {
  kind: 'import';
  rarity: Rarity;
  stat: StatName;
  rankGain: number;
  statGain: number;
  price: number | null;
  xp: number | null;
}

export interface OtherReading {
  kind: 'other';
  reason: string;
}

export type Reading = StageReading | ImportReading | OtherReading;

export interface PictureReading {
  file: string;
  reading: Reading;
}

export interface UpgradeCar {
  key: string;
  name: string;
  folder: string;
}

export interface Gain {
  statGain: number;
  rankGain: number;
  statChecked: boolean;
  rankChecked: boolean;
  files: string[];
  stages: number[];
}

export type GainsByStat = Partial<Record<StatName, Gain>>;

export interface CarResult {
  car: UpgradeCar;
  files: string[];
  stages: Map<number, GainsByStat>;
  imports: Map<Rarity, GainsByStat>;
  facts: Map<string, Map<number, string[]>>;
  problems: string[];
}

export interface UpgradeResults {
  cars: Map<string, CarResult>;
  unmatchedImports: string[];
  skipped: string[];
}