import type { ShopDoc } from '@/types/scripts/shops';
import { getListArg } from '@/utils/scripts/shops';

function stopIfUnknown(label: string, wanted: string[], known: string[]): void {
  const unknown = wanted.filter((item) => !known.includes(item));
  if (!unknown.length) return;
  console.error(`❌ Unknown ${label}: ${unknown.join(', ')} (use ${known.join(', ')})`);
  process.exit(1);
}

export function selectShops(all: ShopDoc[]): { shops: ShopDoc[]; isSelected: boolean } {
  const ids = getListArg('id');
  const types = getListArg('type');

  stopIfUnknown('id', ids, all.map((shop) => shop.id));
  stopIfUnknown('type', types, [...new Set(all.map((shop) => shop.shopType as string))]);

  const shops = all
    .filter((shop) => !ids.length || ids.includes(shop.id))
    .filter((shop) => !types.length || types.includes(shop.shopType));

  return { shops, isSelected: ids.length > 0 || types.length > 0 };
}