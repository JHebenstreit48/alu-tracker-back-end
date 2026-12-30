import type { ShopOfferGroup } from '@/types/scripts/shops/offerTypes';

export type ShopPrice = { amount: number; currency: string; region?: string; from?: boolean };

export type ShopReward = {
  type: string;
  name?: string;
  normalizedKey?: string;
  amount?: number;
  class?: string;
};

export type ShopItem = { reward: ShopReward; price?: ShopPrice; priceRises?: boolean };

export type ShopBundle = {
  name: string;
  price: ShopPrice;
  limit?: number;
  rewards?: ShopReward[];
};

export type CarPack = { car: string; price?: ShopPrice; unlocksAt?: number };

export type CurrencyPack = {
  amount: number;
  price: ShopPrice;
  bonusPercent?: number;
  firstPurchase?: number;
};

export type ShopTab = {
  id: string;
  seasonId?: string;
  order?: number;
  name: string;
  description?: string;
  link?: string;
  linkLabel?: string;
  temporary?: boolean;
  start?: string;
  end?: string;
};

export type ShopDoc = {
  id: string;
  shopType: 'main' | 'spotlight' | 'driveSyndicate';
  name: string;
  eventId?: string;
  start?: string;
  end?: string;
  currency?: string;
  refreshes?: { perDay: number; costs: number[]; currency: string };
  leftover?: { creditsPerToken: number; maxCredits: number };
  tips?: string[];
  tabs?: ShopTab[];
  offerGroups?: ShopOfferGroup[];
  items?: ShopItem[];
  bundles?: ShopBundle[];
  carPacks?: CarPack[];
  tokenPacks?: CurrencyPack[];
  coinPacks?: CurrencyPack[];
  creditPacks?: CurrencyPack[];
};