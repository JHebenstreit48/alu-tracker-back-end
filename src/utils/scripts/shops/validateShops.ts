import type { ShopDoc } from '@/types/scripts/shops';
import { validateOffers } from '@/utils/scripts/shops/validateOffers';

const SHOP_TYPES = ['main', 'spotlight', 'driveSyndicate'];

function findRepeats(ids: string[]): string[] {
  return ids.filter((id, index) => ids.indexOf(id) !== index);
}

function checkShop(shop: ShopDoc): string[] {
  const label = shop.id || shop.name || '(no id)';
  const problems: string[] = [];

  if (!shop.id) problems.push(`${label}: missing id`);
  if (!shop.name) problems.push(`${label}: missing name`);
  if (!SHOP_TYPES.includes(shop.shopType)) {
    problems.push(`${label}: unknown shopType "${shop.shopType}"`);
  }
  if (shop.shopType !== 'main' && !shop.eventId) problems.push(`${label}: missing eventId`);
  if (shop.start && shop.end && shop.start > shop.end) {
    problems.push(`${label}: ends before it starts`);
  }

  const packs = [
    ...(shop.tokenPacks ?? []),
    ...(shop.coinPacks ?? []),
    ...(shop.creditPacks ?? []),
  ];
  if (packs.some((pack) => !(pack.amount > 0) || !(pack.price?.amount > 0))) {
    problems.push(`${label}: a currency pack has no amount or price`);
  }

  const repeats = findRepeats((shop.tabs ?? []).map((tab) => tab.id));
  repeats.forEach((id) => problems.push(`${label}: tab "${id}" is listed more than once`));

  return [...problems, ...validateOffers(shop)];
}

export function validateShops(shops: ShopDoc[]): string[] {
  const repeats = findRepeats(shops.map((shop) => shop.id));

  return [
    ...shops.flatMap(checkShop),
    ...repeats.map((id) => `${id}: id is used more than once`),
  ];
}