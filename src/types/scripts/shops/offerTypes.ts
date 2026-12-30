import type { ShopPrice, ShopReward } from '@/types/scripts/shops/shopTypes';

export type ShopOffer = {
  name: string;
  price?: ShopPrice;
  access?: string;
  limit?: number;
  note?: string;
  rewards?: ShopReward[];
};

export type ShopOfferCar = { class: string; name: string; normalizedKey: string };

export type ShopOfferGroup = {
  id: string;
  tabId: string;
  seasonId?: string;
  title: string;
  seen?: string;
  end?: string;
  offers?: ShopOffer[];
  cars?: ShopOfferCar[];
};