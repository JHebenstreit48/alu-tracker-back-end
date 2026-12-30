export type PassType = 'legend' | 'spotlight' | 'bonus';

export type RewardType =
  | 'blueprint'
  | 'epicImportPart'
  | 'wildCard'
  | 'currency'
  | 'boost'
  | 'pack'
  | 'discount'
  | 'emoticon'
  | 'decal';

export type Reward = {
  type: RewardType;
  name?: string;
  normalizedKey?: string;
  amount?: number;
  percent?: number;
  class?: string;
  stars?: number;
};

export type Tier = { tier: number; rewards: Reward[] };

export type Price = {
  platforms: string[];
  region: string;
  amount: number;
  currency: string;
  beforeTax?: boolean;
};

export type PassOption = {
  name: string;
  prices: Price[];
  benefits: string[];
  instantThroughTier?: number;
  guaranteedCars?: string[];
};

export type Track = { tiers: Tier[]; normal?: PassOption; ultimate?: PassOption };

export type Mission = { objective: string; points?: number; rank?: number; car?: string };

export type Episode = {
  episode: number;
  name?: string;
  unlocks?: string;
  completionRewards: Reward[];
  missions: Mission[];
};

export type PassDoc = {
  id: string;
  passType: PassType;
  name: string;
  seasonId?: string;
  start?: string;
  end?: string;
  mainCar?: string;
  tierPoints?: string;
  missionPoints?: string;
  tierCount?: number;
  tierPrices?: { tier: number; amount: number; currency: string }[];
  freeTrack?: Track;
  paidTrack?: Track;
  missions?: Episode[];
  prices?: Price[];
  durationDays?: number;
  benefits?: string[];
};